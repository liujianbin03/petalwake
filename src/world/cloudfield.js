// The weather behind the local clouds (cloudvolume.js) and their shadows (cloudShadow() in
// shaders/common.js). A cloud is a cell - a flattened ellipse on the ground plan with its own base
// and top - and the cells are summed into a weather map that the shaders and the CPU side both read.
//
// Weather map: a two-layer 512x512 RGBA8 array over 16384 m square. Its axes follow the wind: u runs
// downwind, v across it, with the origin at the world origin at time 0. The map slides along u with
// the weather and wraps, so a cell rides one wind line for ever and the clouds over the island come
// round again every 16384 m / 11 m/s, about 25 minutes. (A map square to the world would not do that:
// the wind is diagonal, and every time a cell left the square it would come back in on another line.)
// Layer 0 is the drifting weather; layer 1 holds the few cells anchored to the land (the cap on Mount
// Wren, two banks off the south beach) and stays put. Channels:
//   R  coverage, 0..1
//   G  cloud base, metres / 4
//   B  cloud top, metres / 4
//   A  the shade the texel is in: the coverage of the cloud that stands between it and the sun
//      (the sun the island was baked with), smeared along the light and blurred like a real shadow
// The map does not thin out at its edges; the clouds fade over a ring round the island instead,
// measured where you are when you sample (cloudRing() in the shaders, ring() here), so that the ring
// stays over the island while the weather slides through it.
// 3D noise, 64^3 RGBA8, tileable on every axis:
//   R  value-noise billows (3 octaves)   G  finer value noise (3 octaves)
//   B  Worley cells (round cauliflower)  A  Worley cells at half the size
//
// CloudField.densityAt() is the CPU mirror of the density the volume shader marches through; the
// constants live in DENSITY and are injected into the GLSL, so the two agree by construction.
import * as THREE from 'three';
import { U } from '../core/ctx.js';

export const CLOUD_MAP_SIZE = 16384;     // metres per tile of the weather map, along the wind and across it
export const CLOUD_MIN_H = 40;           // the slab of air the volume pass marches in
export const CLOUD_MAX_H = 900;
const MAP_N = 512;                       // texels per side: 32 m
const NOISE_N = 64;
const HALF = CLOUD_MAP_SIZE / 2;
const TEX = CLOUD_MAP_SIZE / MAP_N;
const CLOUD_WIND_SPEED = 11;             // m/s: the weather slides downwind at this speed
const FADE_R0 = 6200, FADE_R1 = 6800;    // the ring, round the island, over which coverage thins out (leaves the horizon to the baked deck)
const SUN_ISLAND = [-0.5104, 0.5592, -0.6533];   // the sun the island was baked with (terrain meta)
// where the shadow bake looks for the cumulus, their turrets and the low banks (metres)
const H_MID = 380, H_HIGH = 640, H_LOW = 110;

// How cloud density follows coverage, height and noise. Shared by the shader (CLOUD_SHAPE_GLSL) and
// the CPU twin (CloudField._shape), so the two agree by construction. Lengths in metres.
// How much of the direct sun the ground keeps where no cloud stands between it and the sun. Not 1: the
// fbm shade this replaced never gave the ground more than about 0.5..0.85 of it, and the island was
// lit and coloured to that, so a clear sky keeps the same level and cloud only takes it down from there.
export const SHADE_SUN = 0.82;
export const DENSITY = {
  billow: 700,         // metres per tile of the billow noise (value, and two sizes of Worley)
  detail: 180,         // metres per tile of the detail noise
  rise: 0.006,         // billow tiles per second the clouds rise through the noise: a slow churn, not a slide
  lean: 120,           // how far the top of a cloud leans downwind (its shape is sampled along that slope)
  base: 18,            // metres over which the flat base fills in
  crown: 0.55,         // height fraction at which the top starts to round off
  tower0: 0.50, tower1: 1.12,          // where the slow billow is low / high, the cloud reaches this share of its height
  edge0: 0.15, edge1: 1.05,           // coverage threshold, high enough that the core is broken up as well
  billowErode: 0.85, detailErode: 0.35,
  top0: 0.30, top1: 0.75, topK: 0.60, // the top is chewed away by the small billows between these height fractions
  dens0: 0.45, densK: 0.85,
  low0: 160, low1: 260,               // clouds thinner than this (over the range) are treated as banks ...
  lowErode: 1.10, lowDetail: 0.55, lowDens: 0.75,   // ... torn at the rim, flat on top, and thinner
};
const f = (v) => v.toFixed(4);

/**
 * GLSL twin of CloudField._shape(), for the volume pass. Needs uCloudNoise3 (sampler3D), uCloudXform
 * (for the wind the clouds lean on) and uTime where it is used. cloudShapeLight() is the same cloud
 * without its detail: one noise fetch instead of two, for the light march and for distant samples.
 */
export const CLOUD_SHAPE_GLSL = /* glsl */`
const float C_BILLOW = ${f(DENSITY.billow)};
const float C_DETAIL = ${f(DENSITY.detail)};
const float C_RISE = ${f(DENSITY.rise)};
const float C_LEAN = ${f(DENSITY.lean)};
const float C_BASE = ${f(DENSITY.base)};
const float C_CROWN = ${f(DENSITY.crown)};
const float C_TOWER0 = ${f(DENSITY.tower0)}, C_TOWER1 = ${f(DENSITY.tower1)};
const float C_EDGE0 = ${f(DENSITY.edge0)}, C_EDGE1 = ${f(DENSITY.edge1)};
const float C_BILLOW_ERODE = ${f(DENSITY.billowErode)}, C_DETAIL_ERODE = ${f(DENSITY.detailErode)};
const float C_TOP0 = ${f(DENSITY.top0)}, C_TOP1 = ${f(DENSITY.top1)}, C_TOPK = ${f(DENSITY.topK)};
const float C_DENS0 = ${f(DENSITY.dens0)}, C_DENSK = ${f(DENSITY.densK)};
const float C_LOW0 = ${f(DENSITY.low0)}, C_LOW1 = ${f(DENSITY.low1)};
const float C_LOW_ERODE = ${f(DENSITY.lowErode)}, C_LOW_DETAIL = ${f(DENSITY.lowDetail)}, C_LOW_DENS = ${f(DENSITY.lowDens)};

float cloudShape(vec3 p, float cov, float base, float top){
  float thick = max(top - base, 1.0);
  float bank = 1.0 - smoothstep(C_LOW0, C_LOW1, thick);
  // the shape is read along a slope: the top of the cloud leans downwind
  float hf0 = clamp((p.y - base) / thick, 0.0, 1.0);
  vec2 wind = normalize(uCloudXform.xy);
  vec3 q = vec3(p.x + wind.x * C_LEAN * hf0, p.y, p.z + wind.y * C_LEAN * hf0);
  vec4 n = texture(uCloudNoise3, q / C_BILLOW + vec3(0.0, uTime * C_RISE, 0.0));
  // towers: where the slow billow stands high, the cloud reaches further up
  float hf = (p.y - base) / max(base + thick * mix(C_TOWER0, C_TOWER1, n.r) - base, 1.0);
  // flat base, rounded top
  float profile = smoothstep(0.0, C_BASE, p.y - base) * (1.0 - smoothstep(C_CROWN, 1.0, hf));
  float detail = texture(uCloudNoise3, q / C_DETAIL).g;
  // the billows eat into the outline and the detail frays it; a bank is torn to shreds at the rim
  float erode = mix(C_BILLOW_ERODE, C_LOW_ERODE, bank), fray = mix(C_DETAIL_ERODE, C_LOW_DETAIL, bank);
  float edge = smoothstep(C_EDGE0, C_EDGE1, cov + (n.b - 0.5) * erode + (detail - 0.5) * fray);
  // cauliflower: the small billows chew the top away
  float topErode = smoothstep(C_TOP0, C_TOP1, hf);
  float dens = edge * profile * (C_DENS0 + C_DENSK * n.b) * (1.0 - C_TOPK * topErode * (1.0 - n.a));
  return max(dens * mix(1.0, C_LOW_DENS, bank), 0.0);
}
float cloudShapeLight(vec3 p, float cov, float base, float top){
  // the same cloud without the detail (no second fetch and no frayed rim): used for the light march
  // and for clouds far enough that the steps outgrow the detail anyway
  float thick = max(top - base, 1.0);
  vec4 n = texture(uCloudNoise3, p / C_BILLOW + vec3(0.0, uTime * C_RISE, 0.0));
  float hf = (p.y - base) / max(base + thick * mix(C_TOWER0, C_TOWER1, n.r) - base, 1.0);
  float profile = smoothstep(0.0, C_BASE, p.y - base) * (1.0 - smoothstep(C_CROWN, 1.0, hf));
  float edge = smoothstep(C_EDGE0, C_EDGE1, cov + (n.b - 0.5) * C_BILLOW_ERODE);
  float topErode = smoothstep(C_TOP0, C_TOP1, hf);
  return max(edge * profile * (C_DENS0 + C_DENSK * n.b) * (1.0 - C_TOPK * topErode * (1.0 - n.a)), 0.0);
}
`;

// -------------------------------------------------------------------------------------- helpers
export function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
/** How much of the weather is left at a world position: 1 over the island, 0 past the ring. */
const ring = (x, z) => 1 - smooth(FADE_R0, FADE_R1, Math.hypot(x, z));

/** Periodic value noise over a P x P lattice, evaluated at lattice coordinates (both axes wrap). */
function latticeNoise(lat, P) {
  return (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const tx = x - ix, ty = y - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const x0 = mod(ix, P), x1 = mod(ix + 1, P), y0 = mod(iy, P), y1 = mod(iy + 1, P);
    const a = lat[y0 * P + x0], b = lat[y0 * P + x1], c = lat[y1 * P + x0], d = lat[y1 * P + x1];
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  };
}

// ----------------------------------------------------------------------------- the cloud cells
// Cells are laid down by hand where the composition matters (a cap on the mountain, banks of low
// cloud off the coasts that you can fly through at a skim, a few cumulus round the island) and laid
// out on the wind by seed elsewhere (CloudField._layout). base / top are metres above sea; rx / rz
// are the ellipse's radii; x / z is where the cell stands at time 0.
const HERO = [
  // the cap: anchored to the summit, so it does not drift off with the weather. The peak stands 57 m into its base
  { kind: 'cap', anchor: true, x: 930, z: -20, rx: 330, rz: 430, rot: 0.0, base: 420, top: 640, soft: 0.42, warp: 60, strength: 1.0 },
  // two low banks that sit off the south beach: thin, flat, torn at the edges
  { kind: 'low', anchor: true, x: 1050, z: 1750, rx: 480, rz: 320, rot: 0.5, base: 60, top: 190, soft: 0.55, warp: 210, strength: 1.0 },
  { kind: 'low', anchor: true, x: -980, z: 1230, rx: 340, rz: 240, rot: -0.2, base: 60, top: 190, soft: 0.55, warp: 160, strength: 0.85 },
  // low banks on the wind lines that pass the island by: over the sea, off the west, east and south-west coasts
  { kind: 'low', x: -2560, z: 600, rx: 370, rz: 330, rot: 0.3, base: 70, top: 200, soft: 0.55, warp: 130, strength: 1.0 },
  { kind: 'low', x: 1950, z: -2175, rx: 420, rz: 300, rot: -0.4, base: 90, top: 220, soft: 0.55, warp: 190, strength: 0.95 },
  { kind: 'low', x: 2970, z: 460, rx: 380, rz: 300, rot: 0.6, base: 110, top: 230, soft: 0.55, warp: 180, strength: 0.9 },
  { kind: 'low', x: -2130, z: 1975, rx: 400, rz: 300, rot: 0.1, base: 100, top: 230, soft: 0.55, warp: 180, strength: 0.9 },
  // cumulus over the island's west and centre, and one off the east coast
  { kind: 'cumulus', x: -1350, z: 250, rx: 380, rz: 300, rot: 0.4, base: 330, top: 760, soft: 0.4, warp: 260, strength: 1.0 },
  { kind: 'cumulus', x: 450, z: 1750, rx: 420, rz: 330, rot: -0.3, base: 380, top: 820, soft: 0.4, warp: 270, strength: 1.05 },
  { kind: 'cumulus', x: -1200, z: -1400, rx: 350, rz: 280, rot: 0.2, base: 300, top: 690, soft: 0.4, warp: 240, strength: 0.95 },
  { kind: 'cumulus', x: -500, z: 200, rx: 320, rz: 250, rot: 0.7, base: 420, top: 780, soft: 0.4, warp: 230, strength: 0.9 },
  { kind: 'cumulus', x: 2050, z: -500, rx: 380, rz: 300, rot: 0.0, base: 400, top: 780, soft: 0.4, warp: 250, strength: 0.95 },
];
const SLOTS = 7;                       // drifting clouds: three wind lines cross the island, seven clouds in file on each
const LANE_SPACING = 1500;             // metres between those lines, across the wind
const SIDE_SLOTS = 4;                  // and four on each flank, where the lines only pass by
const LOW_SHARE = 0.25;                // of the flank clouds, how many are low banks over the sea

export class CloudField {
  constructor({ seed = 20261203, sun = SUN_ISLAND, windSpeed = CLOUD_WIND_SPEED, terrain = null } = {}) {
    this.seed = seed;
    this.windSpeed = windSpeed;
    this.time = 0;
    this.size = CLOUD_MAP_SIZE;
    this.wind = { x: U.uWind.value.x, z: U.uWind.value.y };   // unit vector the weather moves along: the map's u axis
    this._warp = this._makeWarp(seed);
    this._w0 = [0, 0, 0, 0];
    this._w1 = [0, 0, 0, 0];
    this._n = [0, 0, 0, 0];
    this._n2 = [0, 0, 0, 0];
    this.cellList = this._layout(mulberry32(seed), terrain);

    // ---- weather maps: one buffer, layer 0 drifting, layer 1 anchored
    const layer = MAP_N * MAP_N * 4;
    const map = new Uint8Array(layer * 2);
    this.mapData = map.subarray(0, layer);
    this.anchorData = map.subarray(layer);
    this._raster(this.cellList.filter((c) => !c.anchor), this.mapData);
    this._raster(this.cellList.filter((c) => c.anchor), this.anchorData);
    // ground shift per metre of height, toward the sun
    const sy = Math.max(sun[1], 0.18);
    this.sunOff = { x: sun[0] / sy, z: sun[2] / sy };
    this._bakeShade(this.mapData, this.sunOff.x, this.sunOff.z, true);
    this._bakeShade(this.anchorData, this.sunOff.x, this.sunOff.z, false);
    // the anchored cells' footprint: the only place the shaders need to look at layer 1
    const an = this.cellList.filter((c) => c.anchor);
    const x0 = Math.min(...an.map((c) => c.x - c.rx)), x1 = Math.max(...an.map((c) => c.x + c.rx));
    const z0 = Math.min(...an.map((c) => c.z - c.rz)), z1 = Math.max(...an.map((c) => c.z + c.rz));
    this.bound = an.length ? { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: 0.5 * Math.hypot(x1 - x0, z1 - z0) } : { x: 0, z: 0, r: 0 };

    // ---- 3D noise
    this.noiseData = this._noise(mulberry32(seed ^ 0x9e3779b9));

    // ---- textures (data, not colour: no colour space)
    const tex = new THREE.DataArrayTexture(map, MAP_N, MAP_N, 2);
    tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true; tex.anisotropy = 4;
    tex.needsUpdate = true;
    this.map = tex;
    const n3 = new THREE.Data3DTexture(this.noiseData, NOISE_N, NOISE_N, NOISE_N);
    n3.format = THREE.RGBAFormat; n3.type = THREE.UnsignedByteType;
    n3.wrapS = n3.wrapT = n3.wrapR = THREE.RepeatWrapping;
    n3.minFilter = n3.magFilter = THREE.LinearFilter;
    n3.needsUpdate = true;
    this.noise3 = n3;
    this.update(0);
  }

  /** Every cell, for the debug hooks and for flying the broom into a chosen cloud. */
  cells() { return this.cellList; }

  // -------------------------------------------------------------------- wind and map coordinates
  /** A world position in map coordinates at time t: u downwind, v across the wind (metres). */
  toMap(x, z, t = this.time) {
    const w = this.wind, a = this.windSpeed * t;
    return { u: x * w.x + z * w.z - a, v: x * w.z - z * w.x };
  }
  /** A map position back in the world at time t. */
  toWorld(u, v, t = this.time) {
    const w = this.wind, a = this.windSpeed * t;
    return { x: (u + a) * w.x + v * w.z, z: (u + a) * w.z - v * w.x };
  }
  /** Where a cell stands in the world now (cells carry their map position in u / v; anchored ones never move). */
  cellAt(c, t = this.time) {
    const p = c.anchor ? this.toWorld(c.u, c.v, 0) : this.toWorld(c.u, c.v, t);
    return { x: p.x, z: p.z, base: c.base, top: c.top, rx: c.rx, rz: c.rz, kind: c.kind };
  }
  /** How far the weather has been carried downwind by time t (metres, in world xz). */
  driftAt(t) {
    const w = this.wind;
    return { x: w.x * this.windSpeed * t, z: w.z * this.windSpeed * t };
  }
  /** Keep the shared uniform in step with the time (call once a step). */
  update(time) {
    this.time = time;
    U.uCloudXform.value.set(this.wind.x / CLOUD_MAP_SIZE, this.wind.z / CLOUD_MAP_SIZE, mod(-this.windSpeed * time / CLOUD_MAP_SIZE, 1), 0.5);
  }

  // ---------------------------------------------------------------------------- layout
  /** Where the cells stand. Given the terrain, clouds keep clear of the towns and the high ground. */
  _layout(rnd, terrain) {
    const T = terrain, L = CLOUD_MAP_SIZE, w = this.wind;
    // every cell carries its place on the wind: u downwind of where it stands, v across
    const cells = HERO.map((c) => ({ ...c, u: c.x * w.x + c.z * w.z, v: c.x * w.z - c.z * w.x }));
    // how far out a cell's outline can wander
    const reach = (c) => Math.max(c.rx, c.rz) + c.warp;
    /**
     * The highest ground a cell flies over on its wind line. The line is the cell's whole path: it
     * comes round every period, so the line matters and the spot on it does not.
     */
    const peakAlong = (c) => {
      let m = -1e9;
      const R = Math.max(c.rx, c.rz) * 0.5;
      for (let s = -HALF; s <= HALF; s += 150) for (const o of [-R, 0, R]) {
        const a = c.u + s, v = c.v + o;
        m = Math.max(m, T.heightAt(a * w.x + v * w.z, a * w.z - v * w.x));
      }
      return m;
    };
    const towns = T ? (T.meta.towns || []).filter((t) => t.r < 600).map((t) => ({ ...t, v: t.x * w.z - t.z * w.x })) : [];
    const problems = (c, placed) => {
      const why = [];
      if (c.top > CLOUD_MAX_H - 40) why.push(`top ${c.top} m is above the ceiling`);
      if (c.base >= 220 && c.top - c.base < 200) why.push(`is only ${c.top - c.base} m thick`);
      if (!T || c.anchor) return why;
      const peak = peakAlong(c);
      if (peak > c.base - 30) why.push(`flies over ${peak.toFixed(0)} m ground with a base of ${c.base} m`);
      for (const t of towns) {
        // a low bank keeps well clear of a town's roofs and its landing approaches, all along its line
        if (c.base < 220 && Math.abs(t.v - c.v) < t.r + 380 + reach(c) * 0.5) why.push(`drifts low over ${t.id}'s approaches`);
        // a cumulus may pass over a town, it just does not start on one
        if (placed && Math.hypot(c.x - t.x, c.z - t.z) < t.r + 150) why.push(`starts over ${t.id}`);
      }
      return why;
    };
    for (const c of cells) { const why = problems(c, true); if (why.length) console.warn(`[cloudfield] the hand-placed cloud at ${c.x}, ${c.z} ${why.join('; ')}`); }
    // A cell is only ever seen if its wind line passes within the ring; it only ever crosses the
    // island if the line crosses the island. Find the island's extent across the wind.
    const half = T ? T.meta.world / 2 : HALF;
    let v0 = 1e9, v1 = -1e9;
    for (let x = -half; x <= half; x += 120) for (let z = -half; z <= half; z += 120) {
      if (T.heightAt(x, z) < 20) continue;
      const v = x * w.z - z * w.x;
      if (v < v0) v0 = v;
      if (v > v1) v1 = v;
    }
    const corridor = (v0 + v1) / 2, width = (v1 - v0) / 2;
    this.corridor = { centre: corridor, width };
    /**
     * The drifting clouds are laid out on the wind. The line a cloud is on decides where it passes;
     * its place along the line only decides when, and comes round every period. Three lines cross
     * the island with seven clouds in file on each, the files staggered so that one line's pause
     * falls while another's clouds arrive; further out the lines pass by, and those skies get the
     * rest (and the low banks, which must stay over the sea).
     */
    const nHero = cells.length;
    const tooClose = (c, toHeroes) => cells.some((o, i) => {
      if (!toHeroes && i < nHero) return false;
      // keep the clouds apart; along the wind the map wraps
      const du = Math.abs(o.u - c.u), dv = Math.abs(o.v - c.v);
      return Math.hypot(Math.min(du, L - du), dv) < 0.72 * (Math.max(c.rx, c.rz) + Math.max(o.rx, o.rz));
    });
    const make = (v, u, low, lift) => {
      const rx = Math.round((low ? 240 : 190) + rnd() * 190);
      let base = low ? Math.round(60 + rnd() * 70) : Math.round(270 + rnd() * 160);
      const c = {
        kind: low ? 'low' : 'cumulus', u: Math.round(u), v: Math.round(v),
        rx, rz: Math.round(rx * (0.6 + rnd() * 0.6)), rot: +(rnd() * 3.1416).toFixed(3),
        base, top: 0, soft: low ? 0.55 : 0.35, warp: Math.round(140 + rnd() * 140), strength: 1,
      };
      c.x = Math.round(c.u * w.x + c.v * w.z); c.z = Math.round(c.u * w.z - c.v * w.x);
      // a line that crosses high ground gets a cloud that clears it instead of being skipped
      if (lift) base = Math.max(base, Math.round(peakAlong(c) + 40));
      c.base = base;
      c.top = low ? base + Math.round(110 + rnd() * 70) : Math.min(base + Math.round(260 + rnd() * 320), 830);
      return c;
    };
    /**
     * One cloud somewhere in a stretch of a wind line. The hand-placed clouds only stand in the way
     * at the start, so after a while of trying it is enough to keep off the other drifting ones.
     */
    const put = (v, u, span, allowLow, lift) => {
      for (let k = 0; k < 600; k++) {
        const c = make(v + (rnd() - 0.5) * 300, u + (rnd() - 0.5) * span, allowLow && rnd() < LOW_SHARE, lift);
        if (problems(c).length || tooClose(c, k < 300)) continue;
        cells.push(c);
        return true;
      }
      return false;
    };
    const slot = L / SLOTS, missed = [];
    [LANE_SPACING, 0, -LANE_SPACING].forEach((lane, i) => {
      // a small wobble along the line only: the files have to stay staggered
      for (let s = 0; s < SLOTS; s++) if (!put(corridor + lane, -HALF + (s + 0.5 + i / 3) * slot, 800, false, true)) missed.push(`lane ${i} cloud ${s}`);
    });
    for (const side of [-1, 1]) {
      const from = corridor + side * (width + 300), to = side * (FADE_R1 - 500);
      for (let s = 0; s < SIDE_SLOTS; s++) if (!put(from + (to - from) * rnd(), -HALF + (s + 0.5) * L / SIDE_SLOTS, L / SIDE_SLOTS, true, false)) missed.push(`flank ${side} cloud ${s}`);
    }
    if (missed.length) console.warn(`[cloudfield] no room for ${missed.join(', ')}`);
    return cells;
  }

  /** Low-frequency periodic noise that pushes the cells' outlines about (tileable, so the map still repeats). */
  _makeWarp(seed) {
    const rnd = mulberry32(seed ^ 0x51ed27);
    const lat = (P) => Float32Array.from({ length: P * P }, rnd);
    const n1 = latticeNoise(lat(5), 5), n2 = latticeNoise(lat(11), 11);
    const k = 5 / CLOUD_MAP_SIZE;
    return (u, v, amp, out) => {
      out[0] = (n1(u * k, v * k) - 0.5 + 0.5 * (n2(u * k * 2.2 + 3.1, v * k * 2.2 - 1.7) - 0.5)) * 2 * amp;
      out[1] = (n1(u * k + 7.3, v * k + 2.9) - 0.5 + 0.5 * (n2(u * k * 2.2 - 4.4, v * k * 2.2 + 5.2) - 0.5)) * 2 * amp;
    };
  }

  // ---------------------------------------------------------------------------- maps
  /** Sum the cells into coverage and heights, in map coordinates. */
  _raster(cells, data) {
    const N = MAP_N, n = N * N;
    const field = new Float32Array(n), baseA = new Float32Array(n), topA = new Float32Array(n), wA = new Float32Array(n);
    const warp = this._warp, o = [0, 0];
    for (const c of cells) {
      const cs = Math.cos(c.rot), sn = Math.sin(c.rot);
      const ex = Math.hypot(c.rx * cs, c.rz * sn), ez = Math.hypot(c.rx * sn, c.rz * cs);
      const pad = c.warp + TEX * 2;
      const i0 = Math.floor((c.u - ex - pad + HALF) / TEX), i1 = Math.ceil((c.u + ex + pad + HALF) / TEX);
      const j0 = Math.floor((c.v - ez - pad + HALF) / TEX), j1 = Math.ceil((c.v + ez + pad + HALF) / TEX);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const tu = (i + 0.5) * TEX - HALF, tv = (j + 0.5) * TEX - HALF;
        warp(tu, tv, c.warp, o);
        const du = tu + o[0] - c.u, dv = tv + o[1] - c.v;
        const lu = (cs * du + sn * dv) / c.rx, lv = (-sn * du + cs * dv) / c.rz;
        const d = Math.hypot(lu, lv);
        if (d > 1.5) continue;
        const k = mod(j, N) * N + mod(i, N);
        const w = d >= 1 ? 0 : c.strength * (1 - smooth(1 - c.soft, 1, d));
        field[k] += w;
        // heights reach past the outline, so bilinear filtering never mixes an empty texel into a cloud's edge
        const hw = w + 0.02;
        baseA[k] += hw * c.base; topA[k] += hw * c.top; wA[k] += hw;
      }
    }
    for (let k = 0; k < n; k++) {
      const w = wA[k];
      data[k * 4] = Math.round(smooth(0.16, 0.62, field[k]) * 255);
      data[k * 4 + 1] = w > 0 ? Math.round(baseA[k] / w / 4) : 0;
      data[k * 4 + 2] = w > 0 ? Math.round(topA[k] / w / 4) : 0;
    }
  }

  /**
   * Fill the shade channel: for every texel, the cloud that stands between it and the sun, found by
   * stepping toward the sun at the heights clouds keep. A cloud shades a smear of ground (its top
   * throws further than its base), so three heights are read and blended, then the result is blurred.
   * The stepping is done in world terms and read back in map coordinates.
   */
  _bakeShade(data, sx, sz, wrap) {
    const N = MAP_N, w = this.wind;
    // the step toward the sun, per metre of height, in map coordinates
    const du = sx * w.x + sz * w.z, dv = sx * w.z - sz * w.x;
    const tex = (u, v, ch) => {
      let i0 = Math.floor((u + HALF) / TEX - 0.5), j0 = Math.floor((v + HALF) / TEX - 0.5);
      const tx = (u + HALF) / TEX - 0.5 - i0, ty = (v + HALF) / TEX - 0.5 - j0;
      let i1, j1;
      if (wrap) { i0 = mod(i0, N); j0 = mod(j0, N); i1 = mod(i0 + 1, N); j1 = mod(j0 + 1, N); }
      else { i0 = Math.min(N - 2, Math.max(0, i0)); j0 = Math.min(N - 2, Math.max(0, j0)); i1 = i0 + 1; j1 = j0 + 1; }
      const a = data[(j0 * N + i0) * 4 + ch], b = data[(j0 * N + i1) * 4 + ch], c = data[(j1 * N + i0) * 4 + ch], d = data[(j1 * N + i1) * 4 + ch];
      return ((a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty) / 255;
    };
    const shade = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = (i + 0.5) * TEX - HALF, v = (j + 0.5) * TEX - HALF;
      let b = 0, t = 0, found = false;
      for (const h of [H_MID, H_HIGH, H_LOW]) {
        if (tex(u + du * h, v + dv * h, 0) > 0.02) { b = tex(u + du * h, v + dv * h, 1) * 1020; t = tex(u + du * h, v + dv * h, 2) * 1020; found = true; break; }
      }
      if (!found) continue;
      const m = (b + t) / 2, e = (t - b) * 0.15;
      shade[j * N + i] = 0.5 * tex(u + du * m, v + dv * m, 0) + 0.25 * tex(u + du * (b + e), v + dv * (b + e), 0) + 0.25 * tex(u + du * (t - e), v + dv * (t - e), 0);
    }
    // a soft edge: a 3-tap blur along each axis
    const tmp = new Float32Array(N * N);
    const at = (arr, i, j) => (wrap ? arr[mod(j, N) * N + mod(i, N)] : arr[Math.min(N - 1, Math.max(0, j)) * N + Math.min(N - 1, Math.max(0, i))]);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) tmp[j * N + i] = 0.25 * at(shade, i - 1, j) + 0.5 * shade[j * N + i] + 0.25 * at(shade, i + 1, j);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) shade[j * N + i] = 0.25 * at(tmp, i, j - 1) + 0.5 * tmp[j * N + i] + 0.25 * at(tmp, i, j + 1);
    for (let k = 0; k < N * N; k++) data[k * 4 + 3] = Math.round(Math.min(1, shade[k]) * 255);
  }

  // ---------------------------------------------------------------------------- 3D noise
  _noise(rnd) {
    const N = NOISE_N, n3 = N * N * N;
    const lat = (P) => Float32Array.from({ length: P * P * P }, rnd);
    // value noise over a P^3 lattice, both ends of every axis meeting (tileable)
    const value = (latt, P, x, y, z) => {
      const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
      const tx = x - ix, ty = y - iy, tz = z - iz;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), sz = tz * tz * (3 - 2 * tz);
      const X0 = mod(ix, P), X1 = mod(ix + 1, P), Y0 = mod(iy, P), Y1 = mod(iy + 1, P), Z0 = mod(iz, P), Z1 = mod(iz + 1, P);
      const p = Z0 * P * P + Y0 * P, q = Z1 * P * P + Y0 * P, s = Z0 * P * P + Y1 * P, u = Z1 * P * P + Y1 * P;
      const a = latt[p + X0], b = latt[p + X1], c = latt[q + X0], d = latt[q + X1], e = latt[s + X0], g = latt[s + X1], h = latt[u + X0], k = latt[u + X1];
      const ab = a + (b - a) * sx, cd = c + (d - c) * sx, ef = e + (g - e) * sx, gh = h + (k - h) * sx;
      return (ab + (cd - ab) * sy) * (1 - sz) + (ef + (gh - ef) * sy) * sz;
    };
    // cellular: one feature point per cell of a P^3 lattice; the value is 1 - distance to the nearest
    const cellular = (P) => {
      const feat = Float32Array.from({ length: P * P * P * 3 }, rnd);
      return (x, y, z) => {
        const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
        const fx = x - ix, fy = y - iy, fz = z - iz;
        let best = 9;
        for (let dz = 0; dz <= 1; dz++) for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) {
          const c = ((mod(iz + dz, P) * P + mod(iy + dy, P)) * P + mod(ix + dx, P)) * 3;
          const ex = dx + feat[c] - fx, ey = dy + feat[c + 1] - fy, ez = dz + feat[c + 2] - fz;
          const d = ex * ex + ey * ey + ez * ez;
          if (d < best) best = d;
        }
        return 1 - Math.sqrt(best);
      };
    };
    const l4 = lat(4), l8 = lat(8), l16 = lat(16), m8 = lat(8), m16 = lat(16), m32 = lat(32);
    const worley = cellular(6), worleyFine = cellular(12);
    const raw = [new Float32Array(n3), new Float32Array(n3), new Float32Array(n3), new Float32Array(n3)];
    let k = 0;
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, k++) {
      const u = x / N, v = y / N, w = z / N;
      raw[0][k] = 0.54 * value(l4, 4, u * 4, v * 4, w * 4) + 0.30 * value(l8, 8, u * 8 + 1.7, v * 8 - 2.3, w * 8 + 0.9) + 0.16 * value(l16, 16, u * 16 - 3.1, v * 16 + 4.2, w * 16 + 2.6);
      raw[1][k] = 0.5 * value(m8, 8, u * 8 - 5.3, v * 8 + 1.1, w * 8 + 3.7) + 0.3 * value(m16, 16, u * 16 + 2.9, v * 16 - 6.1, w * 16 + 0.4) + 0.2 * value(m32, 32, u * 32 - 1.3, v * 32 + 7.7, w * 32 - 2.2);
      raw[2][k] = worley(u * 6 + 0.31, v * 6 + 0.17, w * 6 + 0.53);
      raw[3][k] = worleyFine(u * 12 + 0.11, v * 12 + 0.43, w * 12 + 0.29);
    }
    // stretch each channel over the full 0..255
    const out = new Uint8Array(n3 * 4);
    for (let ch = 0; ch < 4; ch++) {
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i < n3; i++) { const v = raw[ch][i]; if (v < lo) lo = v; if (v > hi) hi = v; }
      for (let i = 0; i < n3; i++) out[i * 4 + ch] = Math.round(((raw[ch][i] - lo) / (hi - lo)) * 255);
    }
    return out;
  }

  // ---------------------------------------------------------------------------- queries
  /** Trilinear lookup of the 3D noise at tile coordinates (wrapping on every axis). out gets [r, g, b, a]. */
  noiseAt(x, y, z, out) {
    const N = NOISE_N, d = this.noiseData;
    let ix = Math.floor(x * N), iy = Math.floor(y * N), iz = Math.floor(z * N);
    const tx = x * N - ix, ty = y * N - iy, tz = z * N - iz;
    ix = mod(ix, N); iy = mod(iy, N); iz = mod(iz, N);
    const ix1 = (ix + 1) % N, iy1 = (iy + 1) % N, iz1 = (iz + 1) % N;
    const i = (iz * N + iy) * N + ix, i1 = (iz * N + iy) * N + ix1, j = (iz * N + iy1) * N + ix, j1 = (iz * N + iy1) * N + ix1;
    const k = (iz1 * N + iy) * N + ix, k1 = (iz1 * N + iy) * N + ix1, l = (iz1 * N + iy1) * N + ix, l1 = (iz1 * N + iy1) * N + ix1;
    for (let c = 0; c < 4; c++) {
      const a = d[i * 4 + c], b = d[i1 * 4 + c], e = d[j * 4 + c], g = d[j1 * 4 + c], h = d[k * 4 + c], m = d[k1 * 4 + c], n = d[l * 4 + c], o = d[l1 * 4 + c];
      const ab = a + (b - a) * tx, cd = e + (g - e) * tx, ef = h + (m - h) * tx, gh = n + (o - n) * tx;
      out[c] = ((ab + (cd - ab) * ty) * (1 - tz) + (ef + (gh - ef) * ty) * tz) / 255;
    }
    return out;
  }

  /** Bilinear lookup of one weather layer at a map position (metres; wraps on both axes). */
  _layer(data, u, v, out) {
    const N = MAP_N;
    let i0 = Math.floor((u + HALF) / TEX - 0.5), j0 = Math.floor((v + HALF) / TEX - 0.5);
    const tx = (u + HALF) / TEX - 0.5 - i0, ty = (v + HALF) / TEX - 0.5 - j0;
    i0 = mod(i0, N); j0 = mod(j0, N);
    const i1 = (i0 + 1) % N, j1 = (j0 + 1) % N;
    for (let c = 0; c < 4; c++) {
      const a = data[(j0 * N + i0) * 4 + c], b = data[(j0 * N + i1) * 4 + c], e = data[(j1 * N + i0) * 4 + c], d = data[(j1 * N + i1) * 4 + c];
      out[c] = ((a + (b - a) * tx) * (1 - ty) + (e + (d - e) * tx) * ty) / 255;
    }
    return out;
  }

  /**
   * The weather at a world position: { coverage, base, top, shade } (heights in metres). The same
   * lookup as cloudWeather() in the shaders: the drifting layer read where the map has got to, the
   * anchored one where it stands, and the ring round the island taken off the coverage.
   */
  sample(x, z, t = this.time) {
    const m = this.toMap(x, z, t), r = ring(x, z);
    this._layer(this.mapData, m.u, m.v, this._w0);
    this._layer(this.anchorData, m.u + this.windSpeed * t, m.v, this._w1);
    const w = this._w1[0] > this._w0[0] * r ? this._w1 : this._w0;
    // the cloud that throws the shade stands up-sun of the ground it falls on, about cloud-middle height
    const so = this.sunOff;
    const sh = this._w0[3] * ring(x + so.x * H_MID, z + so.z * H_MID);
    return { coverage: w[0] * (w === this._w1 ? 1 : r), base: w[1] * 1020, top: w[2] * 1020, shade: Math.max(sh, this._w1[3]) };
  }

  /** The same cloudShadow() returns in the shaders (without its small edge break-up), 1 in the sun. */
  shadowAt(x, z, t = this.time) {
    const s = this.sample(x, z, t).shade;
    return SHADE_SUN - U.uCloudShade.value.x * smooth(0.10, 0.62, s);
  }

  /** CPU twin of the shader's density: 0..1, what the broom is flying through at (x, y, z). */
  densityAt(x, y, z, t = this.time) {
    const w = this.sample(x, z, t);
    if (w.coverage < 0.004) return 0;
    const hf = (y - w.base) / Math.max(w.top - w.base, 1);
    if (hf <= 0 || hf >= 1) return 0;
    return this._shape(x, y, z, t, w.coverage, w.base, w.top);
  }

  /** The same arithmetic as cloudShape() in CLOUD_SHAPE_GLSL, line for line. */
  _shape(x, y, z, t, cov, base, top) {
    const D = DENSITY, w = this.wind;
    const thick = Math.max(top - base, 1), bank = 1 - smooth(D.low0, D.low1, thick);
    const hf0 = Math.min(1, Math.max(0, (y - base) / thick));
    const qx = x + w.x * D.lean * hf0, qz = z + w.z * D.lean * hf0;
    const n = this.noiseAt(qx / D.billow, y / D.billow + t * D.rise, qz / D.billow, this._n);
    const hf = (y - base) / Math.max(base + thick * (D.tower0 + (D.tower1 - D.tower0) * n[0]) - base, 1);
    const profile = smooth(0, D.base, y - base) * (1 - smooth(D.crown, 1, hf));
    const detail = this.noiseAt(qx / D.detail, y / D.detail, qz / D.detail, this._n2)[1];
    const erode = D.billowErode + (D.lowErode - D.billowErode) * bank, fray = D.detailErode + (D.lowDetail - D.detailErode) * bank;
    const edge = smooth(D.edge0, D.edge1, cov + (n[2] - 0.5) * erode + (detail - 0.5) * fray);
    const topErode = smooth(D.top0, D.top1, hf);
    return Math.max(edge * profile * (D.dens0 + D.densK * n[2]) * (1 - D.topK * topErode * (1 - n[3])) * (1 + (D.lowDens - 1) * bank), 0);
  }
}

export function makeCloudField(opts) {
  return new CloudField(opts);
}
