// Full-island hand-painted nautical chart, interactive layers, custom jade waypoint beam,
// fast-travel ("Ride the Wind"), and optional HUD minimap.
//
// Exports:
//   - IslandMap: main controller (mounted as game.map / window.PW.map)
//   - Pure helpers for unit verification: MAP_CONFIG, MAP_LANDMARKS, worldToMapPx, mapPxToWorld,
//     createLayerState, createWaypointState, computeSafeTeleport, skySplinterCloudCenter
import * as THREE from 'three';
import { World, shared } from '../core/ctx.js';
import { t as say, tr, lang } from '../i18n/index.js';
import { far } from '../game/hud.js';
import { ERRAND_TYPES, L } from '../game/errands.js';
import { TRIAL_ROUTES } from '../game/trials.js';
import { SPEEDS } from '../player/flight.js';

export const MAP_CONFIG = {
  BAKE_SIZE: 1024,
  WORLD_SIZE: 6144,
  MIN_ZOOM: 0.85,
  MAX_ZOOM: 4.5,
  INIT_ZOOM: 1.15,
  INIT_CENTER_X: 0,
  INIT_CENTER_Z: 30,
  TRAIL_STEP: 18,             // m between recorded flight breadcrumbs
  TRAIL_MAX: 1200,            // cap on breadcrumb points
  WAYPOINT_ARRIVE_DIST: 45,   // m horizontal distance to gently dissolve custom beacon
  TELEPORT_OFFSET: 65,        // m standoff from destination
  TELEPORT_CLEARANCE: 20,     // m minimum clearance above terrain & rooftops (>= 18 m)
  SPLINTER_RADIUS: 260,       // m fuzzy sensing nebula radius when sky_splinter is equipped
  MINIMAP_KEY: 'petalwake.minimap.v1',
  MINIMAP_RADIUS_M: 760,      // m world radius shown inside circular HUD minimap
};

const ROUTE_COLORS = [
  { id: 0, stroke: '#35b8b4', glow: 'rgba(53, 184, 180, 0.42)', fill: '#6de3dc' },  // Hollowmere fjord teal
  { id: 1, stroke: '#e8963c', glow: 'rgba(232, 150, 60, 0.42)', fill: '#ffd080' },  // Mount Wren warm amber
  { id: 2, stroke: '#df6c98', glow: 'rgba(223, 108, 152, 0.42)', fill: '#ffa9cb' }, // Lace Bay blossom pink
];

// Carefully positioned island regions & landmarks (verified against baked heightfield)
export const MAP_LANDMARKS = [
  { key: 'Larkhaven',        x: -70,   z: 1058,  tier: 'town',   minZoom: 0.8 },
  { key: 'Cairnwick',        x: 176,   z: -1182, tier: 'town',   minZoom: 0.8 },
  { key: "Wren's Crown",     x: 923,   z: 35,    tier: 'peak',   minZoom: 0.8 },
  { key: 'Mount Wren',       x: 1120,  z: -245,  tier: 'region', minZoom: 0.8 },
  { key: 'Hollowmere Sound', x: -460,  z: -1010, tier: 'water',  minZoom: 0.8 },
  { key: 'Lace Bay',         x: 320,   z: 1520,  tier: 'water',  minZoom: 0.8 },
  { key: 'The Sisters',      x: -760,  z: -1620, tier: 'water',  minZoom: 0.8 },
  { key: 'The Shale Coast',  x: 1120,  z: -1460, tier: 'water',  minZoom: 0.8 },
  { key: 'Lantern Head',     x: -1420, z: -940,  tier: 'region', minZoom: 0.8 },
  { key: 'Cosmos Down',      x: 240,   z: -670,  tier: 'region', minZoom: 0.8 },
  { key: 'The Westbowl',     x: -1240, z: -160,  tier: 'region', minZoom: 0.8 },
  { key: 'Southmeadow',      x: -440,  z: 420,   tier: 'region', minZoom: 0.8 },
  { key: 'Longstrand',       x: -1150, z: 480,   tier: 'region', minZoom: 0.85 },
  { key: 'The Open Blue',    x: -1900, z: 1460,  tier: 'sea',    minZoom: 0.8 },
  { key: 'map.waterfall',    x: -188,  z: -470,  tier: 'detail', minZoom: 1.35 },
  { key: 'map.lighthouse',   x: -1654, z: -1375, tier: 'detail', minZoom: 1.35 },
];

const DEFAULT_LAYERS = {
  pads: true,
  seeds: true,
  places: true,
  windrings: true,
  trails: true,
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const smoothstep = (a, b, x) => {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const isZh = () => String(lang || '').toLowerCase().startsWith('zh');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rgbFromLinear = (c) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 1) ** (1 / 2.2) * 255)).join(' ')})`;

// ========================================================================= PURE HELPERS
/** Convert world (x, z) metres to baked map pixel coordinates [0..size]. */
export function worldToMapPx(x, z, worldSize = MAP_CONFIG.WORLD_SIZE, mapSize = MAP_CONFIG.BAKE_SIZE) {
  const half = worldSize * 0.5;
  return {
    px: ((x + half) / worldSize) * mapSize,
    py: ((z + half) / worldSize) * mapSize,
  };
}

/** Convert baked map pixel coordinates [0..size] back to world (x, z) metres. */
export function mapPxToWorld(px, py, worldSize = MAP_CONFIG.WORLD_SIZE, mapSize = MAP_CONFIG.BAKE_SIZE) {
  const half = worldSize * 0.5;
  return {
    x: (px / mapSize) * worldSize - half,
    z: (py / mapSize) * worldSize - half,
  };
}

/** Create & manage layer visibility toggles. */
export function createLayerState(initial = {}) {
  const state = { ...DEFAULT_LAYERS };
  for (const k of Object.keys(DEFAULT_LAYERS)) {
    if (typeof initial[k] === 'boolean') state[k] = initial[k];
  }
  return {
    state,
    toggle(key, force) {
      if (!(key in state)) return false;
      state[key] = typeof force === 'boolean' ? force : !state[key];
      return state[key];
    },
    isOn(key) {
      return !!state[key];
    },
    snapshot() {
      return { ...state };
    },
  };
}

/** Pure state machine for the custom jade waypoint beacon. */
export function createWaypointState(arriveDist = MAP_CONFIG.WAYPOINT_ARRIVE_DIST) {
  let wp = null;
  return {
    get value() { return wp; },
    set(x, z, label = '', y = 0) {
      if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
      wp = { x, z, y: Number.isFinite(y) ? y : 0, label: label || '', setAt: Date.now() };
      return wp;
    },
    clear() {
      const had = !!wp;
      wp = null;
      return had;
    },
    /** Returns { arrived, dist, waypoint } when checked against rider horizontal position. */
    checkArrival(rx, rz) {
      if (!wp) return { arrived: false, dist: Infinity, waypoint: null };
      const dist = Math.hypot(wp.x - rx, wp.z - rz);
      if (dist < arriveDist) {
        const hit = wp;
        wp = null;
        return { arrived: true, dist, waypoint: hit };
      }
      return { arrived: false, dist, waypoint: wp };
    },
  };
}

/** Deterministic string hash -> 0..1 float (for off-center Sky Splinter nebula). */
function hashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h >>> 0) / 4294967296;
}

/** Compute deterministic off-center sensing nebula centre for an undiscovered place (never reveals exact center). */
export function skySplinterCloudCenter(id, x, z, radius = MAP_CONFIG.SPLINTER_RADIUS) {
  const a = hashStr(`${id}:ang`) * Math.PI * 2;
  const frac = 0.28 + hashStr(`${id}:off`) * 0.28; // 28%..56% of radius (~73..145m off-center)
  return {
    x: x + Math.cos(a) * radius * frac,
    z: z + Math.sin(a) * radius * frac,
    radius,
  };
}

/**
 * Compute a safe airborne spawn point ~offset metres beside a target, facing directly toward it,
 * strictly clearing both terrain and rooftops by at least `minClearance` (>= 18 m).
 */
export function computeSafeTeleport(
  tx,
  tz,
  terrainHeightAt,
  solidHeightAt = null,
  {
    targetY = null,
    fromX = null,
    fromZ = null,
    preferredBearingRad = null,
    offset = MAP_CONFIG.TELEPORT_OFFSET,
    minClearance = MAP_CONFIG.TELEPORT_CLEARANCE,
    worldHalf = MAP_CONFIG.WORLD_SIZE * 0.5 - 120,
  } = {},
) {
  const safeH = (x, z) => {
    const th = Number(terrainHeightAt?.(x, z)) || 0;
    const sh = typeof solidHeightAt === 'function' ? Number(solidHeightAt(x, z)) : -1e9;
    return Math.max(th, Number.isFinite(sh) ? sh : -1e9, 0);
  };
  const groundAt = (x, z) => Math.max(Number(terrainHeightAt?.(x, z)) || 0, 0);

  // Preferred bearing from target -> spawn (either caller hint or back toward rider)
  let baseAng = 0;
  if (Number.isFinite(preferredBearingRad)) {
    baseAng = preferredBearingRad;
  } else if (Number.isFinite(fromX) && Number.isFinite(fromZ) && Math.hypot(fromX - tx, fromZ - tz) > 8) {
    baseAng = Math.atan2(fromX - tx, -(fromZ - tz));
  } else {
    baseAng = Math.PI; // default: stand south of target looking north
  }

  const destFloor = safeH(tx, tz);
  const destY = Number.isFinite(targetY) ? Math.max(targetY, destFloor) : destFloor;

  let best = null;
  const SAMPLES = 12;
  for (let i = 0; i < SAMPLES; i++) {
    const step = i === 0 ? 0 : (i % 2 === 1 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI * 2 / SAMPLES);
    const a = baseAng + step;
    const sx = clamp(tx + Math.sin(a) * offset, -worldHalf, worldHalf);
    const sz = clamp(tz - Math.cos(a) * offset, -worldHalf, worldHalf);

    // Sample local footprint (center + 4 surrounding points at 14m) & midpoint toward target
    let localPeak = safeH(sx, sz);
    const R = 14;
    for (let k = 0; k < 4; k++) {
      const ka = k * Math.PI * 0.5;
      localPeak = Math.max(localPeak, safeH(sx + Math.cos(ka) * R, sz + Math.sin(ka) * R));
    }
    const midPeak = Math.max(
      safeH(lerp(sx, tx, 0.35), lerp(sz, tz, 0.35)),
      safeH(lerp(sx, tx, 0.65), lerp(sz, tz, 0.65)),
    );
    const maxObstacle = Math.max(localPeak, midPeak);
    const spawnY = Math.max(maxObstacle + minClearance, destY + 12);
    const climbNeeded = Math.max(0, maxObstacle - destFloor);
    const anglePenalty = Math.abs(Math.atan2(Math.sin(step), Math.cos(step))) * 14;
    const score = climbNeeded + anglePenalty;

    if (!best || score < best.score) {
      best = { sx, sz, spawnY, localPeak, maxObstacle, score };
    }
  }

  const surf = groundAt(best.sx, best.sz);
  const agl = Math.max(best.spawnY - surf, minClearance);
  const yawRad = Math.atan2(tx - best.sx, -(tz - best.sz));
  const yawDeg = ((yawRad * 180) / Math.PI + 360) % 360;

  return {
    x: best.sx,
    z: best.sz,
    y: surf + agl,
    agl,
    yawDeg,
    clearance: surf + agl - best.maxObstacle,
  };
}

/** 8-way compass label from dx, dz (where -z = N, +x = E). */
function compassDir(dx, dz) {
  const deg = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
  const idx = Math.round(deg / 45) % 8;
  const zh = ['正北', '东北', '正东', '东南', '正南', '西南', '正西', '西北'];
  const en = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return isZh() ? zh[idx] : en[idx];
}

// ========================================================================= WATERCOLOUR NOISE
function hash2(ix, iy) {
  let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function smoothNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
}

// Flower species watercolour washes (matched to common.js SP1..SP4)
function flowerWashRGB(species) {
  if (species < 0.42) return [242, 134, 178];      // pink cosmos
  if (species < 0.60) return [250, 242, 206];      // cream daisy
  if (species < 0.78) return [166, 140, 224];      // lavender
  if (species < 0.90) return [246, 204, 86];       // goldenrod
  return [234, 114, 96];                           // coral poppy
}

// ========================================================================= 3D JADE WAYPOINT BEACON
function buildWaypointBeacon(overlay) {
  if (!overlay) return null;
  const group = new THREE.Group();
  group.visible = false;

  const quad = new THREE.BufferGeometry();
  quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
  quad.setIndex([0, 1, 2, 1, 3, 2]);

  const uPos = { value: new THREE.Vector3() };
  const uAlpha = { value: 0 };

  // Tall graceful vertical jade shaft facing the camera
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { ...shared('uTime', 'uCamPos'), uPos, uAlpha },
    vertexShader: /* glsl */`
      precision highp float;
      uniform vec3 uPos;
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vec3 toCam = cameraPosition - uPos;
        vDist = length(toCam);
        vec3 up = vec3(0.0, 1.0, 0.0);
        vec3 side = normalize(cross(up, vec3(toCam.x, 0.0, toCam.z) + vec3(0.0001, 0.0, 0.0)));
        float y = position.y * 0.5 + 0.5;
        float w = mix(2.2, 0.9, y) + vDist * 0.0062;
        vec3 P = uPos + side * position.x * w + up * y * 280.0;
        vUv = vec2(position.x, y);
        gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      precision highp float;
      uniform float uTime;
      uniform float uAlpha;
      varying vec2 vUv;
      varying float vDist;
      void main() {
        if (uAlpha < 0.005) discard;
        float x = abs(vUv.x);
        float y = clamp(vUv.y, 0.0, 1.0);
        float core = pow(max(1.0 - x, 0.0), 3.6);
        float halo = pow(max(1.0 - x, 0.0), 1.6) * 0.34;
        float up = pow(1.0 - y, 1.45) * smoothstep(0.0, 0.025, y);
        float shimmer = 0.72 + 0.28 * sin(y * 18.0 - uTime * 2.6);
        float nearFade = smoothstep(22.0, 75.0, vDist);
        float v = (core + halo) * up * shimmer * uAlpha * (0.28 + 0.72 * nearFade);
        vec3 col = mix(vec3(0.28, 0.92, 0.84), vec3(0.76, 1.0, 0.95), core);
        gl_FragColor = vec4(col * v * 1.15, clamp(v * 0.52, 0.0, 0.82));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  const beamMesh = new THREE.Mesh(quad, beamMat);
  beamMesh.frustumCulled = false;
  beamMesh.renderOrder = 51;

  // Soft glowing crown halo floating gently above the anchor
  const orbMat = new THREE.ShaderMaterial({
    uniforms: { ...shared('uTime'), uPos, uAlpha },
    vertexShader: /* glsl */`
      precision highp float;
      uniform vec3 uPos;
      uniform float uTime;
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vec3 c = uPos + vec3(0.0, 14.0 + sin(uTime * 1.9) * 1.4, 0.0);
        vec4 mv = viewMatrix * vec4(c, 1.0);
        vDist = -mv.z;
        float sz = (3.4 + min(max(vDist, 0.0), 1600.0) * 0.011);
        mv.xy += position.xy * sz;
        vUv = position.xy;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      precision highp float;
      uniform float uTime;
      uniform float uAlpha;
      varying vec2 vUv;
      varying float vDist;
      void main() {
        if (uAlpha < 0.005) discard;
        float r = length(vUv);
        if (r > 1.0) discard;
        float core = exp(-r * r * 18.0) * 1.4;
        float ring = exp(-pow((r - 0.54) * 9.5, 2.0)) * 0.72;
        float a = atan(vUv.y, vUv.x) - uTime * 0.8;
        float rays = pow(abs(cos(a * 2.0)), 14.0) * exp(-r * 3.0) * 0.65;
        float v = (core + ring + rays) * (1.0 - smoothstep(0.76, 1.0, r)) * uAlpha * smoothstep(8.0, 28.0, vDist);
        vec3 col = mix(vec3(0.32, 0.94, 0.86), vec3(0.92, 1.0, 0.98), core * 0.65);
        gl_FragColor = vec4(col * v * 1.35, clamp(v * 0.55, 0.0, 0.86));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  const orbMesh = new THREE.Mesh(quad, orbMat);
  orbMesh.frustumCulled = false;
  orbMesh.renderOrder = 52;

  group.add(beamMesh, orbMesh);
  overlay.add(group);
  return { group, uPos, uAlpha, beamMat, orbMat };
}

// ========================================================================= MAIN CLASS
export class IslandMap {
  constructor(game, { toggleBtn = null } = {}) {
    this.game = game;
    this.toggleBtn = toggleBtn;
    this.open = false;

    this.worldSize = game.terrain?.meta?.world || World.size || MAP_CONFIG.WORLD_SIZE;
    this.worldHalf = this.worldSize * 0.5;
    this.bakeSize = MAP_CONFIG.BAKE_SIZE;

    // Camera (pan/zoom in world coordinates)
    this.cx = MAP_CONFIG.INIT_CENTER_X;
    this.cz = MAP_CONFIG.INIT_CENTER_Z;
    this.zoom = MAP_CONFIG.INIT_ZOOM;
    this.targetCx = this.cx;
    this.targetCz = this.cz;
    this.targetZoom = this.zoom;

    // Interactive state
    this.layers = createLayerState();
    this.waypoint = createWaypointState();
    this.trails = []; // array of [x, z] or null (segment break after fast-travel)
    this._lastTrailX = null;
    this._lastTrailZ = null;
    this.hovered = null;
    this.selected = null;
    this._hitItems = []; // interactive screen-space targets rebuilt on render
    this._animTime = 0;
    this._raf = 0;
    this._lastFrame = 0;

    // Pointer / touch drag state
    this._drag = false;
    this._dragMoved = false;
    this._dragStartX = 0;
    this._dragStartY = 0;
    this._dragLastX = 0;
    this._dragLastY = 0;
    this._pinchDist = 0;
    this._mouseX = -999;
    this._mouseY = -999;

    // Minimap state (default off, persisted)
    this.minimapOn = this._loadMinimapPref();
    this._minimapAcc = 0;

    // Offscreen baked chart state
    this.baseCanvas = null;
    this._bakeState = null; // incremental baking state
    this.baked = false;
    this._bakeProgress = 0;

    // 3D jade waypoint beacon in pipeline.overlay
    this._beacon = buildWaypointBeacon(game.pipeline?.overlay);
    this._beaconAlpha = 0;

    // Build DOM & bind interactions
    this._initDom();
    this._bindEvents();
    this._syncMinimapVisibility();
    this._schedulePrebake();

    game.map = this;
  }

  // ------------------------------------------------------------------ persistence
  _loadMinimapPref() {
    try {
      return localStorage.getItem(MAP_CONFIG.MINIMAP_KEY) === '1';
    } catch {
      return false;
    }
  }

  _saveMinimapPref(on) {
    try {
      localStorage.setItem(MAP_CONFIG.MINIMAP_KEY, on ? '1' : '0');
    } catch { /* ignore private storage failure */ }
  }

  // ------------------------------------------------------------------ DOM creation
  _initDom() {
    if (typeof document === 'undefined') return;

    // 1. Full-island chart overlay
    const root = document.createElement('div');
    root.id = 'islandMap';
    root.className = 'pw-map-overlay';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', say('map.chartTitle'));

    root.innerHTML = `
      <div class="pw-map-frame">
        <div class="pw-map-top">
          <div class="pw-map-title-block">
            <span class="pw-map-kicker">${esc(say('map.kicker'))}</span>
            <h2 class="pw-map-heading">${esc(say('map.chartTitle'))}</h2>
          </div>
          <div class="pw-map-stats" id="pwMapStats"></div>
          <button type="button" class="pw-map-close" id="pwMapClose" title="${esc(say('map.close'))}" aria-label="${esc(say('map.close'))}">×</button>
        </div>

        <div class="pw-map-stage" id="pwMapStage">
          <canvas class="pw-map-canvas" id="pwMapCanvas"></canvas>
          <div class="pw-map-baking" id="pwMapBaking" hidden>
            <div class="pw-map-baking-card">
              <span class="pw-map-baking-dot"></span>
              <span class="pw-map-baking-label">${esc(say('map.baking'))}</span>
              <div class="pw-map-baking-bar"><div class="pw-map-baking-fill" id="pwMapBakeFill"></div></div>
            </div>
          </div>

          <div class="pw-map-controls" aria-label="Map navigation">
            <button type="button" class="pw-map-ctrl" data-act="center" title="${esc(say('map.center'))}">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="10" cy="10" r="4.5"/><path d="M10 2.5v2.5M10 15v2.5M2.5 10H5M15 10h2.5"/></svg>
              <span>${esc(say('map.centerShort'))}</span>
            </button>
            <button type="button" class="pw-map-ctrl" data-act="reset" title="${esc(say('map.reset'))}">
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a6 6 0 1 1 1.7 4.2"/><polyline points="4 6 4 10 8 10"/></svg>
              <span>${esc(say('map.resetShort'))}</span>
            </button>
            <div class="pw-map-zoom-group">
              <button type="button" class="pw-map-ctrl icon-only" data-act="zoomIn" title="${esc(say('map.zoomIn'))}">+</button>
              <button type="button" class="pw-map-ctrl icon-only" data-act="zoomOut" title="${esc(say('map.zoomOut'))}">−</button>
            </div>
          </div>

          <div class="pw-map-tooltip" id="pwMapTooltip" hidden></div>
          <div class="pw-map-popover" id="pwMapPopover" hidden></div>
        </div>

        <div class="pw-map-bottom">
          <div class="pw-map-legend" id="pwMapLegend">
            <button type="button" class="pw-map-pill active" data-layer="pads"><i class="dot dot-pad"></i><span>${esc(say('map.layer.pads'))}</span></button>
            <button type="button" class="pw-map-pill active" data-layer="seeds"><i class="dot dot-seed"></i><span>${esc(say('map.layer.seeds'))}</span></button>
            <button type="button" class="pw-map-pill active" data-layer="places"><i class="dot dot-place"></i><span>${esc(say('map.layer.places'))}</span></button>
            <button type="button" class="pw-map-pill active" data-layer="windrings"><i class="dot dot-ring"></i><span>${esc(say('map.layer.windrings'))}</span></button>
            <button type="button" class="pw-map-pill active" data-layer="trails"><i class="dot dot-trail"></i><span>${esc(say('map.layer.trails'))}</span></button>
          </div>
          <div class="pw-map-foot-right">
            <button type="button" class="pw-map-pill pw-map-mini-toggle" id="pwMapMiniToggle" aria-pressed="false">
              <i class="dot dot-jade"></i><span>${esc(say('map.minimap'))}</span><kbd>N</kbd>
            </button>
            <span class="pw-map-hint">${say('map.footerHint')}</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    this.root = root;
    this.frameEl = root.querySelector('.pw-map-frame');
    this.stageEl = root.querySelector('#pwMapStage');
    this.canvas = root.querySelector('#pwMapCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.statsEl = root.querySelector('#pwMapStats');
    this.bakingEl = root.querySelector('#pwMapBaking');
    this.bakeFillEl = root.querySelector('#pwMapBakeFill');
    this.tooltipEl = root.querySelector('#pwMapTooltip');
    this.popoverEl = root.querySelector('#pwMapPopover');
    this.legendEl = root.querySelector('#pwMapLegend');
    this.miniToggleEl = root.querySelector('#pwMapMiniToggle');

    // 2. Circular HUD minimap (mounted inside #hud so #hud.quiet automatically fades it)
    const hudHost = document.getElementById('hud') || document.body;
    const mini = document.createElement('div');
    mini.id = 'pwMinimap';
    mini.className = 'pw-minimap';
    mini.hidden = true;
    mini.innerHTML = `
      <div class="pw-minimap-ring">
        <canvas class="pw-minimap-canvas" id="pwMinimapCanvas"></canvas>
        <span class="pw-minimap-n" aria-hidden="true">N</span>
      </div>
      <div class="pw-minimap-readout" id="pwMinimapReadout"></div>
    `;
    hudHost.appendChild(mini);
    this.miniEl = mini;
    this.miniCanvas = mini.querySelector('#pwMinimapCanvas');
    this.miniCtx = this.miniCanvas.getContext('2d');
    this.miniReadoutEl = mini.querySelector('#pwMinimapReadout');
  }

  // ------------------------------------------------------------------ events & mutual exclusion
  canOpen() {
    if (!this.game.ready || this.game.state !== 'play' || this.game.photoMode) return false;
    const title = document.getElementById('title');
    return !title || getComputedStyle(title).visibility === 'hidden';
  }

  _bindEvents() {
    if (typeof window === 'undefined') return;

    this.toggleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.open || this.canOpen()) this.toggle();
    });

    this.root?.addEventListener('click', (e) => {
      if (e.target === this.root) this.toggle(false);
    });
    this.root?.querySelector('#pwMapClose')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle(false);
    });

    // Global keyboard shortcuts: Tab (full map), Esc (close map), N (minimap toggle), map-local shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Tab') {
        if (this.open || this.game.state === 'play') {
          e.preventDefault();
          if (!e.repeat && (this.open || this.canOpen())) this.toggle();
        }
        return;
      }
      if (e.repeat) return;

      if (e.code === 'Escape' && this.open) {
        e.preventDefault();
        if (this.selected) this._clearSelection();
        else this.toggle(false);
        return;
      }
      if (e.code === 'KeyN') {
        if (this.game.state === 'play' && !this.game.photoMode && !this.game.places?.journal?.open) {
          e.preventDefault();
          this.toggleMinimap();
        }
        return;
      }
      if (this.open) {
        if (e.code === 'KeyC' || e.code === 'Home') {
          e.preventDefault();
          this.centerOnRider();
        } else if (e.code === 'KeyR' || e.code === 'Digit0') {
          e.preventDefault();
          this.resetView();
        } else if (e.code === 'Equal' || e.code === 'NumpadAdd') {
          e.preventDefault();
          this._zoomBy(1.28);
        } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
          e.preventDefault();
          this._zoomBy(1 / 1.28);
        }
      }
    });

    // Controls: center, reset, zoom +/-
    this.root?.querySelector('.pw-map-controls')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === 'center') this.centerOnRider();
      else if (act === 'reset') this.resetView();
      else if (act === 'zoomIn') this._zoomBy(1.32);
      else if (act === 'zoomOut') this._zoomBy(1 / 1.32);
    });

    // Legend toggles
    this.legendEl?.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-layer]');
      if (!pill) return;
      e.stopPropagation();
      const key = pill.dataset.layer;
      const on = this.layers.toggle(key);
      pill.classList.toggle('active', on);
      pill.setAttribute('aria-pressed', String(on));
      if (this.selected && this.selected.layer === key && !on) this._clearSelection();
    });

    // Minimap toggle inside map modal
    this.miniToggleEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMinimap();
    });

    // Popover action buttons
    this.popoverEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target.closest('[data-pop-act]');
      if (!btn || !this.selected) return;
      const act = btn.dataset.popAct;
      if (act === 'close') {
        this._clearSelection();
      } else if (act === 'nav') {
        const s = this.selected;
        this.setWaypoint(s.x, s.z, s.title);
        this._clearSelection();
      } else if (act === 'clearWp') {
        this.clearWaypoint(true);
        this._clearSelection();
      } else if (act === 'warp') {
        this.fastTravelTo(this.selected);
      }
    });

    // Canvas mouse/wheel/touch interactions
    const c = this.canvas;
    if (!c) return;

    c.addEventListener('wheel', (e) => {
      if (!this.open) return;
      e.preventDefault();
      const rect = c.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const factor = Math.exp(-e.deltaY * 0.00145);
      this._zoomAt(sx, sy, factor);
    }, { passive: false });

    c.addEventListener('mousedown', (e) => {
      if (!this.open) return;
      if (e.button === 0) {
        this._drag = true;
        this._dragMoved = false;
        this._dragStartX = this._dragLastX = e.clientX;
        this._dragStartY = this._dragLastY = e.clientY;
        c.classList.add('dragging');
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.open) return;
      const rect = c.getBoundingClientRect();
      this._mouseX = e.clientX - rect.left;
      this._mouseY = e.clientY - rect.top;
      if (this._drag) {
        const dx = e.clientX - this._dragLastX;
        const dy = e.clientY - this._dragLastY;
        this._dragLastX = e.clientX;
        this._dragLastY = e.clientY;
        if (Math.hypot(e.clientX - this._dragStartX, e.clientY - this._dragStartY) > 5) {
          this._dragMoved = true;
        }
        const mpp = this._metresPerCssPx(rect.width, rect.height, this.zoom);
        this.cx = this.targetCx = clamp(this.cx - dx * mpp, -this.worldHalf * 0.88, this.worldHalf * 0.88);
        this.cz = this.targetCz = clamp(this.cz - dy * mpp, -this.worldHalf * 0.88, this.worldHalf * 0.88);
        if (this.selected) this._positionPopover();
        this._hideTooltip();
        return;
      }
      this._updateHover(this._mouseX, this._mouseY);
    });

    window.addEventListener('mouseup', (e) => {
      if (!this._drag) return;
      this._drag = false;
      c.classList.remove('dragging');
      if (!this.open || e.button !== 0 || this._dragMoved) return;
      const rect = c.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      if (sx >= 0 && sy >= 0 && sx <= rect.width && sy <= rect.height) {
        this._handleCanvasClick(sx, sy);
      }
    });

    c.addEventListener('mouseleave', () => {
      this._mouseX = -999;
      this._mouseY = -999;
      this.hovered = null;
      this._hideTooltip();
    });

    c.addEventListener('contextmenu', (e) => {
      if (!this.open) return;
      e.preventDefault();
      const rect = c.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const hit = this._hitTest(sx, sy);
      if (hit && hit.kind === 'waypoint') {
        this.clearWaypoint(true);
        if (this.selected?.kind === 'waypoint') this._clearSelection();
        return;
      }
      const w = this._screenToWorld(sx, sy, rect.width, rect.height);
      this.setWaypoint(w.x, w.z);
      this._clearSelection();
    });

    // Touch pan & two-finger pinch zoom
    c.addEventListener('touchstart', (e) => {
      if (!this.open) return;
      if (e.touches.length === 1) {
        this._drag = true;
        this._dragMoved = false;
        this._dragStartX = this._dragLastX = e.touches[0].clientX;
        this._dragStartY = this._dragLastY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        this._drag = false;
        this._pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
      }
    }, { passive: true });

    c.addEventListener('touchmove', (e) => {
      if (!this.open) return;
      const rect = c.getBoundingClientRect();
      if (e.touches.length === 1 && this._drag) {
        e.preventDefault();
        const tx = e.touches[0].clientX, ty = e.touches[0].clientY;
        const dx = tx - this._dragLastX, dy = ty - this._dragLastY;
        this._dragLastX = tx;
        this._dragLastY = ty;
        if (Math.hypot(tx - this._dragStartX, ty - this._dragStartY) > 6) this._dragMoved = true;
        const mpp = this._metresPerCssPx(rect.width, rect.height, this.zoom);
        this.cx = this.targetCx = clamp(this.cx - dx * mpp, -this.worldHalf * 0.88, this.worldHalf * 0.88);
        this.cz = this.targetCz = clamp(this.cz - dy * mpp, -this.worldHalf * 0.88, this.worldHalf * 0.88);
        if (this.selected) this._positionPopover();
      } else if (e.touches.length === 2 && this._pinchDist > 1) {
        e.preventDefault();
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        const mx = (e.touches[0].clientX + e.touches[1].clientX) * 0.5 - rect.left;
        const my = (e.touches[0].clientY + e.touches[1].clientY) * 0.5 - rect.top;
        this._zoomAt(mx, my, d / Math.max(this._pinchDist, 1));
        this._pinchDist = d;
      }
    }, { passive: false });

    c.addEventListener('touchend', (e) => {
      if (!this.open) return;
      if (this._drag && !this._dragMoved && e.changedTouches.length === 1) {
        const rect = c.getBoundingClientRect();
        this._handleCanvasClick(e.changedTouches[0].clientX - rect.left, e.changedTouches[0].clientY - rect.top);
      }
      this._drag = false;
      this._pinchDist = 0;
    });

    window.addEventListener('resize', () => {
      if (this.open) {
        this._resizeCanvas();
        if (this.selected) this._positionPopover();
      }
    });
  }

  // ------------------------------------------------------------------ open / close
  toggle(on = !this.open) {
    if (on === this.open) return this.open;
    if (on) {
      if (!this.canOpen()) return false;
      // Strict mutual exclusion with Journal: close journal cleanly before opening chart
      if (this.game.places?.journal?.open) {
        this.game.places.journal.toggle(false);
      }
      if (document.pointerLockElement) {
        try { document.exitPointerLock?.(); } catch {}
      }
      this.open = true;
      this.game.paused = true;
      if (this.game.input) {
        this.game.input.keys.clear();
        this.game.input.pressed.clear();
        this.game.input.stickX = 0;
        this.game.input.stickY = 0;
        this.game.input.mouseBoost = false;
        this.game.input.mouseBrake = false;
      }
      this.selected = null;
      this.hovered = null;
      this._hideTooltip();
      if (this.popoverEl) this.popoverEl.hidden = true;
      this._refreshStats();
      this._syncMinimapVisibility();
      this.toggleBtn?.classList.add('active');
      this.toggleBtn?.setAttribute('aria-pressed', 'true');
      document.body.classList.add('map-active');

      this.root.hidden = false;
      void this.root.offsetWidth;
      this.root.classList.add('show');
      this._resizeCanvas();
      this._ensureBakeStarted();
      this._startModalLoop();
      return true;
    }

    // Close map
    this.open = false;
    this._drag = false;
    this._clearSelection();
    this._hideTooltip();
    this.root.classList.remove('show');
    this.toggleBtn?.classList.remove('active');
    this.toggleBtn?.setAttribute('aria-pressed', 'false');
    document.body.classList.remove('map-active');
    this._syncMinimapVisibility();
    this._stopModalLoop();
    setTimeout(() => { if (!this.open && this.root) this.root.hidden = true; }, 320);

    if (this.game.input) {
      this.game.input.keys.clear();
      this.game.input.pressed.clear();
    }
    if (!this.game.photoMode && !this.game.places?.journal?.open) {
      this.game.paused = false;
    }
    return false;
  }

  toggleMinimap(force) {
    const next = typeof force === 'boolean' ? force : !this.minimapOn;
    if (next === this.minimapOn) return this.minimapOn;
    this.minimapOn = next;
    this._saveMinimapPref(next);
    this._syncMinimapVisibility();
    if (next) {
      this._ensureBakeStarted();
      this._drawMinimap();
    }
    this.game.toast?.(say(next ? 'map.minimapOn' : 'map.minimapOff'));
    return this.minimapOn;
  }

  _syncMinimapVisibility() {
    if (this.miniToggleEl) {
      this.miniToggleEl.classList.toggle('active', this.minimapOn);
      this.miniToggleEl.setAttribute('aria-pressed', String(this.minimapOn));
    }
    if (!this.miniEl) return;
    const show = this.minimapOn && !this.open && this.game.state === 'play' && !this.game.photoMode;
    this.miniEl.hidden = !show;
  }

  // ------------------------------------------------------------------ view helpers
  centerOnRider(zoom = Math.max(this.targetZoom, 2.0)) {
    const p = this.game.flight?.pos;
    if (!p) return;
    this.targetCx = clamp(p.x, -this.worldHalf * 0.88, this.worldHalf * 0.88);
    this.targetCz = clamp(p.z, -this.worldHalf * 0.88, this.worldHalf * 0.88);
    this.targetZoom = clamp(zoom, MAP_CONFIG.MIN_ZOOM, MAP_CONFIG.MAX_ZOOM);
  }

  resetView() {
    this.targetCx = MAP_CONFIG.INIT_CENTER_X;
    this.targetCz = MAP_CONFIG.INIT_CENTER_Z;
    this.targetZoom = MAP_CONFIG.INIT_ZOOM;
  }

  _zoomBy(factor) {
    const rect = this.canvas?.getBoundingClientRect();
    if (!rect) return;
    this._zoomAt(rect.width * 0.5, rect.height * 0.5, factor);
  }

  _zoomAt(sx, sy, factor) {
    const rect = this.canvas?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const before = this._screenToWorld(sx, sy, rect.width, rect.height, this.targetCx, this.targetCz, this.targetZoom);
    const nextZoom = clamp(this.targetZoom * factor, MAP_CONFIG.MIN_ZOOM, MAP_CONFIG.MAX_ZOOM);
    const nextMpp = this._metresPerCssPx(rect.width, rect.height, nextZoom);
    const nx = before.x - (sx - rect.width * 0.5) * nextMpp;
    const nz = before.z - (sy - rect.height * 0.5) * nextMpp;
    this.targetZoom = nextZoom;
    this.targetCx = clamp(nx, -this.worldHalf * 0.88, this.worldHalf * 0.88);
    this.targetCz = clamp(nz, -this.worldHalf * 0.88, this.worldHalf * 0.88);
  }

  _metresPerCssPx(cssW, cssH, zoom = this.zoom) {
    const baseSpan = Math.min(cssW, cssH) || 1;
    return this.worldSize / (baseSpan * zoom);
  }

  _worldToScreen(wx, wz, cssW, cssH, cx = this.cx, cz = this.cz, zoom = this.zoom) {
    const mpp = this._metresPerCssPx(cssW, cssH, zoom);
    return {
      x: cssW * 0.5 + (wx - cx) / mpp,
      y: cssH * 0.5 + (wz - cz) / mpp,
    };
  }

  _screenToWorld(sx, sy, cssW, cssH, cx = this.cx, cz = this.cz, zoom = this.zoom) {
    const mpp = this._metresPerCssPx(cssW, cssH, zoom);
    return {
      x: cx + (sx - cssW * 0.5) * mpp,
      z: cz + (sy - cssH * 0.5) * mpp,
    };
  }

  // ------------------------------------------------------------------ custom waypoint & fast-travel
  setWaypoint(x, z, label = '') {
    const T = this.game.terrain;
    const h = Math.max(T ? T.heightAt(x, z) : 0, 0);
    const wp = this.waypoint.set(x, z, label, h);
    if (wp && this._beacon) {
      this._beacon.uPos.value.set(wp.x, wp.y, wp.z);
      this._beacon.group.visible = true;
    }
    this.game.toast?.(label ? say('map.waypointSetNamed', { name: label }) : say('map.waypointSet'));
    return wp;
  }

  clearWaypoint(notify = false) {
    const had = this.waypoint.clear();
    if (had && notify) this.game.toast?.(say('map.waypointCleared'));
    return had;
  }

  fastTravelTo(target) {
    if (!target) return false;
    const g = this.game;
    const T = g.terrain;
    if (!T || !g.flight) return false;

    // 1. Close map cleanly first so game.paused resumes
    this.toggle(false);

    // 2. Safely exit walk mode or tower landing sequence back into active flight
    if (g.walk?.active) {
      g.walk.abortToFlight();
    }
    if (g.gameplay?.landing?.busy) {
      g.gameplay.landing.abort();
    }
    if (g.chase?.cine) {
      g.chase.cine.on = false;
      g.chase.cine.k = 0;
    }

    // 3. Determine optimal standoff direction (for wind-ring starts, spawn ahead of gate 0 facing straight in!)
    let preferredBearingRad;
    if (target.kind === 'windring' && target.ringDir) {
      preferredBearingRad = Math.atan2(-target.ringDir.x, target.ringDir.z);
    }

    const solidHeightAt = g.flight.solid && typeof g.flight.solid.heightAt === 'function'
      ? (x, z) => g.flight.solid.heightAt(x, z)
      : (g.town && typeof g.town.heightAt === 'function' ? (x, z) => g.town.heightAt(x, z) : null);

    const dest = computeSafeTeleport(target.x, target.z, (x, z) => T.heightAt(x, z), solidHeightAt, {
      targetY: target.y,
      fromX: g.flight.pos.x,
      fromZ: g.flight.pos.z,
      preferredBearingRad,
      worldHalf: this.worldHalf - 120,
    });

    // Preload hidden place assets when fast-traveling to a discovered place
    if (target.kind === 'place' && target.placeId) {
      g.places?.ensure?.(target.placeId)?.catch?.(() => {});
    }

    // Insert a trail segment break so breadcrumbs never stretch a straight line across the island
    if (this.trails.length && this.trails[this.trails.length - 1] !== null) {
      this.trails.push(null);
    }
    this._lastTrailX = dest.x;
    this._lastTrailZ = dest.z;

    g.fly(dest.x, dest.z, dest.agl, dest.yawDeg, SPEEDS.CRUISE, 0);
    g.input?.pressed?.clear();
    g.sound?.whoosh?.(0.72, true);
    g.toast?.(say('map.warped', { name: target.title || say('map.waypoint') }));
    return true;
  }

  // ------------------------------------------------------------------ offscreen watercolour baking
  _schedulePrebake() {
    if (typeof document === 'undefined' || !this.game.terrain) return;
    const kick = () => this._ensureBakeStarted(true);
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(kick, { timeout: 2200 });
    } else {
      setTimeout(kick, 1400);
    }
  }

  _ensureBakeStarted(gentle = false) {
    if (this.baked || this._bakeState || typeof document === 'undefined' || !this.game.terrain) return;
    const S = this.bakeSize;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = S;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(S, S);

    // Pre-sample 1024x1024 height grid + land/sea distance field (very fast: ~12ms total across chunks)
    this.baseCanvas = canvas;
    this._bakeState = {
      phase: 0, // 0: height sampling, 1: shore dist, 2: watercolour shading, 3: vectors (river/towns/rhumb)
      row: 0,
      S,
      ctx,
      img,
      H: new Float32Array(S * S),
      seaDist: new Uint8Array(S * S),
      gentle,
      timer: 0,
    };
    this._pumpBake();
  }

  _pumpBake() {
    const st = this._bakeState;
    if (!st || this.baked) return;

    const batchRows = this.open ? 128 : (st.gentle ? 32 : 64);
    this._stepBake(batchRows);

    if (this.baked) {
      if (this.bakingEl) this.bakingEl.hidden = true;
      if (this.minimapOn) this._drawMinimap();
      return;
    }

    if (this.open && this.bakingEl) {
      this.bakingEl.hidden = false;
      if (this.bakeFillEl) this.bakeFillEl.style.width = `${Math.round(this._bakeProgress * 100)}%`;
    }

    const next = () => this._pumpBake();
    if (this.open) {
      st.timer = requestAnimationFrame(next);
    } else if (typeof requestIdleCallback === 'function') {
      st.timer = requestIdleCallback(next, { timeout: 120 });
    } else {
      st.timer = setTimeout(next, 24);
    }
  }

  _stepBake(rowsPerChunk) {
    const st = this._bakeState;
    const T = this.game.terrain;
    const S = st.S;
    const worldSize = this.worldSize;
    const half = this.worldHalf;
    const stepM = worldSize / S;

    // Phase 0: Sample heightfield onto S x S grid
    if (st.phase === 0) {
      const yEnd = Math.min(S, st.row + rowsPerChunk * 2);
      const H = st.H;
      const seaDist = st.seaDist;
      for (let py = st.row; py < yEnd; py++) {
        const wz = (py + 0.5) * stepM - half;
        const off = py * S;
        for (let px = 0; px < S; px++) {
          const wx = (px + 0.5) * stepM - half;
          const h = T.heightAt(wx, wz);
          H[off + px] = h;
          seaDist[off + px] = h > 0.05 ? 0 : 255;
        }
      }
      st.row = yEnd;
      this._bakeProgress = (st.row / S) * 0.25;
      if (st.row >= S) {
        st.phase = 1;
        st.row = 0;
      }
      return;
    }

    // Phase 1: Fast 2-pass Chamfer distance transform in sea pixels for crisp hand-drawn coastline ripples
    if (st.phase === 1) {
      const D = st.seaDist;
      // Forward pass
      for (let y = 0; y < S; y++) {
        const row = y * S;
        for (let x = 0; x < S; x++) {
          let v = D[row + x];
          if (v === 0) continue;
          if (x > 0 && D[row + x - 1] + 2 < v) v = D[row + x - 1] + 2;
          if (y > 0) {
            const up = row - S;
            if (D[up + x] + 2 < v) v = D[up + x] + 2;
            if (x > 0 && D[up + x - 1] + 3 < v) v = D[up + x - 1] + 3;
            if (x + 1 < S && D[up + x + 1] + 3 < v) v = D[up + x + 1] + 3;
          }
          D[row + x] = v > 255 ? 255 : v;
        }
      }
      // Backward pass
      for (let y = S - 1; y >= 0; y--) {
        const row = y * S;
        for (let x = S - 1; x >= 0; x--) {
          let v = D[row + x];
          if (v === 0) continue;
          if (x + 1 < S && D[row + x + 1] + 2 < v) v = D[row + x + 1] + 2;
          if (y + 1 < S) {
            const dn = row + S;
            if (D[dn + x] + 2 < v) v = D[dn + x] + 2;
            if (x + 1 < S && D[dn + x + 1] + 3 < v) v = D[dn + x + 1] + 3;
            if (x > 0 && D[dn + x - 1] + 3 < v) v = D[dn + x - 1] + 3;
          }
          D[row + x] = v > 255 ? 255 : v;
        }
      }
      st.phase = 2;
      st.row = 0;
      this._bakeProgress = 0.35;
      return;
    }

    // Phase 2: Ghibli watercolour parchment terrain shading, hillshade, contour lines & flower washes
    if (st.phase === 2) {
      const yEnd = Math.min(S, st.row + rowsPerChunk);
      const data = st.img.data;
      const H = st.H;
      const D = st.seaDist;
      const sp = [0, 0, 0, 0];

      // Sun direction from meta.sun, gently lifted for soft parchment legibility
      const sunRaw = T.meta?.sun || [-0.51, 0.56, -0.65];
      let sx = sunRaw[0], sy = Math.max(sunRaw[1], 0.62), sz = sunRaw[2];
      const sl = Math.hypot(sx, sy, sz) || 1;
      sx /= sl; sy /= sl; sz /= sl;
      const span2 = stepM * 2.0;

      for (let py = st.row; py < yEnd; py++) {
        const wz = (py + 0.5) * stepM - half;
        const row = py * S;
        const pyPrev = py > 0 ? py - 1 : 0;
        const pyNext = py + 1 < S ? py + 1 : S - 1;
        const vy = (py / S) * 2 - 1;

        for (let px = 0; px < S; px++) {
          const idx = row + px;
          const h = H[idx];
          const wx = (px + 0.5) * stepM - half;
          const vx = (px / S) * 2 - 1;

          // Subtle cold-press watercolour paper grain
          const grain = (smoothNoise(px * 0.14, py * 0.14) * 0.62 + smoothNoise(px * 0.43 + 17, py * 0.43 + 9) * 0.38 - 0.5);
          const wash = (smoothNoise(px * 0.025 + 5, py * 0.025 + 11) - 0.5);
          const vig = clamp(1.0 - (vx * vx + vy * vy) * 0.13, 0.80, 1.02);

          let r, g, b;

          if (h <= 0.05) {
            // ---- Sea: warm Ghibli cerulean / turquoise shallows + double coastline ripple lines
            const distPx = D[idx] * 0.5; // chamfer units / 2 ~= pixels from shore
            const shallow = Math.exp(-distPx / 20.0);
            const depthK = smoothstep(-2.0, -34.0, h);

            // Deep watercolour nautical blue -> lagoon jade shallows -> warm creamy coastal edge
            r = lerp(136, 98, depthK);
            g = lerp(188, 146, depthK);
            b = lerp(196, 174, depthK);

            // Turquoise cove / lagoon bloom near shore
            r = lerp(r, 158, shallow * 0.62);
            g = lerp(g, 208, shallow * 0.65);
            b = lerp(b, 206, shallow * 0.52);

            // Paper watercolour wash variation over open sea
            const seaMod = wash * 11 + grain * 7;
            r += seaMod * 0.7;
            g += seaMod * 0.9;
            b += seaMod;

            // Coastal shore foam wash right against land (0.5..2.5 px)
            if (distPx < 3.0) {
              const foam = 1.0 - smoothstep(0.6, 2.8, distPx);
              r = lerp(r, 232, foam * 0.52);
              g = lerp(g, 238, foam * 0.52);
              b = lerp(b, 226, foam * 0.45);
            }
            // Hand-drawn double coastline ripple lines (~5.5 px and ~11.5 px offshore)
            const rip1 = Math.exp(-Math.pow((distPx - 5.6) / 0.85, 2));
            const rip2 = Math.exp(-Math.pow((distPx - 11.4) / 0.95, 2));
            const ripAmt = rip1 * 0.34 + rip2 * 0.18;
            if (ripAmt > 0.01) {
              r = lerp(r, 236, ripAmt);
              g = lerp(g, 244, ripAmt);
              b = lerp(b, 238, ripAmt);
            }
          } else {
            // ---- Land: watercolour parchment hypsometric ramp + hillshade + flower washes + contours
            const pxPrev = px > 0 ? px - 1 : 0;
            const pxNext = px + 1 < S ? px + 1 : S - 1;
            const hl = H[row + pxPrev], hr = H[row + pxNext];
            const hd = H[pyPrev * S + px], hu = H[pyNext * S + px];

            const nx = hl - hr, ny = span2, nz = hd - hu;
            const nl = Math.hypot(nx, ny, nz) || 1;
            const ux = nx / nl, uy = ny / nl, uz = nz / nl;
            const slope = 1.0 - uy;

            // Elevation palette: beach sand -> sunny meadow -> woodland hills -> alpine moss -> pale limestone peak
            if (h < 5.5) {
              const u = smoothstep(0.2, 5.5, h);
              r = lerp(234, 188, u);
              g = lerp(219, 205, u);
              b = lerp(176, 138, u);
            } else if (h < 90) {
              const u = smoothstep(5.5, 90, h);
              r = lerp(188, 146, u);
              g = lerp(205, 178, u);
              b = lerp(138, 114, u);
            } else if (h < 220) {
              const u = smoothstep(90, 220, h);
              r = lerp(146, 166, u);
              g = lerp(178, 168, u);
              b = lerp(114, 130, u);
            } else if (h < 350) {
              const u = smoothstep(220, 350, h);
              r = lerp(166, 204, u);
              g = lerp(168, 193, u);
              b = lerp(130, 168, u);
            } else {
              const u = smoothstep(350, 475, h);
              r = lerp(204, 234, u);
              g = lerp(193, 226, u);
              b = lerp(168, 206, u);
            }

            // Warm painterly meadow mottling
            r += wash * 14 + grain * 8;
            g += wash * 12 + grain * 7;
            b += wash * 7 + grain * 5;

            // Steep coastal / fjord / mountain cliffs -> warm ochre sandstone & slate wash
            const cliffK = smoothstep(0.18, 0.48, slope);
            if (cliffK > 0.01) {
              r = lerp(r, 174, cliffK * 0.65);
              g = lerp(g, 158, cliffK * 0.65);
              b = lerp(b, 136, cliffK * 0.60);
            }

            // Real flower-field watercolour tints from terrain splat
            T.splatAt(wx, wz, sp);
            const flowerAmt = sp[0] * sp[3] * (1.0 - cliffK) * smoothstep(3.0, 10.0, h);
            if (flowerAmt > 0.14) {
              const fw = flowerWashRGB(sp[1]);
              const k = clamp((flowerAmt - 0.12) * 0.62, 0, 0.56);
              r = lerp(r, fw[0], k);
              g = lerp(g, fw[1], k);
              b = lerp(b, fw[2], k);
            }

            // Soft Ghibli hillshade: sunlit golden warmth vs cool blue-violet shadow
            const ndl = ux * sx + uy * sy + uz * sz;
            const shade = clamp(ndl * 1.18 + 0.14, 0.28, 1.24);
            const coolShadow = clamp((0.76 - shade) * 0.42, 0, 0.24);
            r = r * (0.64 + 0.44 * shade) - coolShadow * 16;
            g = g * (0.66 + 0.41 * shade) - coolShadow * 6;
            b = b * (0.72 + 0.34 * shade) + coolShadow * 20;

            // Elegant topographic contour lines (40m fine, 120m major)
            const c40 = Math.floor(h / 40);
            const c120 = Math.floor(h / 120);
            const hrVal = H[row + pxNext], hdVal = H[pyNext * S + px];
            const majorCross = (hrVal > 0.05 && Math.floor(hrVal / 120) !== c120) || (hdVal > 0.05 && Math.floor(hdVal / 120) !== c120);
            const minorCross = !majorCross && ((hrVal > 0.05 && Math.floor(hrVal / 40) !== c40) || (hdVal > 0.05 && Math.floor(hdVal / 40) !== c40));
            if (majorCross) {
              r = lerp(r, 76, 0.44);
              g = lerp(g, 60, 0.44);
              b = lerp(b, 44, 0.44);
            } else if (minorCross) {
              r = lerp(r, 84, 0.20);
              g = lerp(g, 70, 0.20);
              b = lerp(b, 52, 0.20);
            }

            // Crisp warm sepia-ink shoreline stroke where land meets sea
            const touchesSea = (hl <= 0.05) || (hr <= 0.05) || (hd <= 0.05) || (hu <= 0.05);
            if (touchesSea) {
              r = lerp(r, 72, 0.62);
              g = lerp(g, 62, 0.62);
              b = lerp(b, 52, 0.62);
            }
          }

          // Warm parchment tint & soft chart vignette
          const o = idx * 4;
          data[o]     = clamp(Math.round(r * vig * 1.02 + 4), 0, 255);
          data[o + 1] = clamp(Math.round(g * vig * 1.00 + 2), 0, 255);
          data[o + 2] = clamp(Math.round(b * vig * 0.96), 0, 255);
          data[o + 3] = 255;
        }
      }

      st.row = yEnd;
      this._bakeProgress = 0.35 + (st.row / S) * 0.58;
      if (st.row >= S) {
        st.ctx.putImageData(st.img, 0, 0);
        st.phase = 3;
      }
      return;
    }

    // Phase 3: Draw fine nautical rhumb grid, river + waterfall, town building footprints & lighthouse
    if (st.phase === 3) {
      this._bakeVectorDetails(st.ctx, S);
      this.baked = true;
      this._bakeProgress = 1;
      this._bakeState = null;
    }
  }

  _bakeVectorDetails(ctx, S) {
    const T = this.game.terrain;
    const meta = T?.meta || {};
    const toPx = (wx, wz) => worldToMapPx(wx, wz, this.worldSize, S);

    ctx.save();

    // 1. Delicate antique nautical graticule & rhumb rays (barely-there elegance over sea & land)
    ctx.strokeStyle = 'rgba(72, 62, 48, 0.09)';
    ctx.lineWidth = 0.75;
    const step = S / 8;
    ctx.beginPath();
    for (let i = 1; i < 8; i++) {
      ctx.moveTo(i * step, 0); ctx.lineTo(i * step, S);
      ctx.moveTo(0, i * step); ctx.lineTo(S, i * step);
    }
    ctx.stroke();

    // Faint compass rose rhumb lines radiating from sea corner hubs
    const hubs = [[S * 0.14, S * 0.84], [S * 0.86, S * 0.18]];
    ctx.strokeStyle = 'rgba(248, 240, 222, 0.11)';
    ctx.lineWidth = 0.65;
    for (const [hx, hy] of hubs) {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + Math.cos(a) * S * 1.4, hy + Math.sin(a) * S * 1.4);
      }
      ctx.stroke();
    }

    // 2. Winding mountain river & 100m fjord waterfall
    const river = meta.river;
    if (Array.isArray(river) && river.length > 2) {
      const lip = Math.min(river.length - 1, meta.riverLip || river.length - 1);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Soft bank halo
      ctx.beginPath();
      for (let i = 0; i <= lip; i++) {
        const p = toPx(river[i][0], river[i][1]);
        if (i === 0) ctx.moveTo(p.px, p.py);
        else ctx.lineTo(p.px, p.py);
      }
      ctx.strokeStyle = 'rgba(84, 152, 184, 0.42)';
      ctx.lineWidth = 4.6;
      ctx.stroke();

      // Luminous azure stream
      ctx.strokeStyle = '#6ec2dd';
      ctx.lineWidth = 2.3;
      ctx.stroke();

      // Delicate cream-white water highlights
      ctx.strokeStyle = 'rgba(232, 249, 255, 0.65)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Waterfall crest & plunge foam icon
      const fallTop = this.game.river?.fall?.top;
      const fx = fallTop ? fallTop.x : river[lip][0];
      const fz = fallTop ? fallTop.z : river[lip][1];
      const fp = toPx(fx, fz);
      const grad = ctx.createRadialGradient(fp.px, fp.py, 0.5, fp.px, fp.py, 7.5);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.5, 'rgba(182, 238, 252, 0.68)');
      grad.addColorStop(1, 'rgba(140, 212, 236, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fp.px, fp.py, 7.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(58, 126, 158, 0.72)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(fp.px, fp.py, 3.6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Town terracotta building footprints (Larkhaven, Cairnwick, meadow cottages)
    const buildings = this.game.town?.buildings;
    if (Array.isArray(buildings) && buildings.length) {
      for (const b of buildings) {
        if (!b || b.kind === 'prop' || !Array.isArray(b.pos)) continue;
        const p = toPx(b.pos[0], b.pos[2]);
        const isMajor = b.kind === 'townhall' || b.kind === 'guildhall' || b.kind === 'chapel' || b.kind === 'library' || b.kind === 'manor';
        const isTower = b.kind === 'tower' || b.kind === 'lighthouse' || b.kind === 'tower-house' || b.kind === 'windmill';
        const w = isMajor ? 3.4 : isTower ? 2.1 : 2.5;
        const h = isMajor ? 2.5 : isTower ? 2.1 : 1.75;
        const yaw = ((b.yaw || 0) * Math.PI) / 180;

        ctx.save();
        ctx.translate(p.px, p.py);
        ctx.rotate(yaw);
        ctx.fillStyle = isTower ? '#b85c48' : isMajor ? '#c8684e' : '#d28466';
        ctx.strokeStyle = 'rgba(72, 46, 36, 0.65)';
        ctx.lineWidth = 0.45;
        ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
        ctx.restore();
      }
    }

    // 4. Antique lighthouse symbol at Lantern Head
    if (Array.isArray(meta.lighthouse)) {
      const lp = toPx(meta.lighthouse[0], meta.lighthouse[1]);
      ctx.fillStyle = '#fff5df';
      ctx.strokeStyle = '#6b4d3a';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(lp.px, lp.py, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d96b48';
      ctx.beginPath();
      ctx.arc(lp.px, lp.py, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ------------------------------------------------------------------ modal render loop
  _resizeCanvas() {
    if (!this.canvas || !this.stageEl) return;
    const rect = this.stageEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  _startModalLoop() {
    if (this._raf) return;
    this._lastFrame = performance.now();
    const loop = (now) => {
      if (!this.open) { this._raf = 0; return; }
      const dt = Math.min((now - this._lastFrame) / 1000 || 0.016, 0.05);
      this._lastFrame = now;
      this._animTime += dt;

      // Smooth damped pan & zoom
      const k = 1 - Math.exp(-dt * 12);
      this.cx += (this.targetCx - this.cx) * k;
      this.cz += (this.targetCz - this.cz) * k;
      this.zoom += (this.targetZoom - this.zoom) * k;

      this._drawFullMap();
      if (this.selected && (Math.abs(this.targetCx - this.cx) > 0.2 || Math.abs(this.targetZoom - this.zoom) > 0.001)) {
        this._positionPopover();
      }
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  _stopModalLoop() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  }

  // ------------------------------------------------------------------ stats bar
  _refreshStats() {
    if (!this.statsEl) return;
    const seeds = this.game.seeds;
    const places = this.game.places;
    const courier = this.game.gameplay?.courier || this.game.courier;

    const seedGot = seeds?.count ?? 0;
    const seedTotal = seeds?.total ?? 0;
    const placeGot = places?.count ?? 0;
    const placeTotal = places?.total ?? 0;
    const delivered = courier?.count ?? 0;
    const seals = courier?.seals ?? 0;

    this.statsEl.innerHTML = `
      <span class="pw-stat" title="${esc(say('map.stat.seeds'))}"><i class="dot dot-seed"></i><b>${seedGot}</b><small>/${seedTotal}</small></span>
      <span class="pw-stat" title="${esc(say('map.stat.places'))}"><i class="dot dot-place"></i><b>${placeGot}</b><small>/${placeTotal}</small></span>
      <span class="pw-stat" title="${esc(say('map.stat.deliveries'))}"><i class="dot dot-parcel"></i><b>${delivered}</b></span>
      <span class="pw-stat" title="${esc(say('map.stat.seals'))}"><i class="dot dot-seal"></i><b>${seals}</b></span>
    `;
  }

  // ------------------------------------------------------------------ full map drawing
  _drawFullMap() {
    const ctx = this.ctx;
    const c = this.canvas;
    if (!ctx || !c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = c.width / dpr;
    const cssH = c.height / dpr;
    if (cssW < 10 || cssH < 10) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Nautical deep-sea backdrop (covers margins when zoomed out to 0.85x)
    const bgGrad = ctx.createRadialGradient(cssW * 0.5, cssH * 0.45, cssW * 0.1, cssW * 0.5, cssH * 0.5, Math.max(cssW, cssH) * 0.72);
    bgGrad.addColorStop(0, '#6c9db6');
    bgGrad.addColorStop(1, '#4c7591');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cssW, cssH);

    // 2. Blit cached 1024x1024 watercolour chart
    const topLeft = this._worldToScreen(-this.worldHalf, -this.worldHalf, cssW, cssH);
    const botRight = this._worldToScreen(this.worldHalf, this.worldHalf, cssW, cssH);
    const mapW = botRight.x - topLeft.x;
    const mapH = botRight.y - topLeft.y;
    if (this.baked && this.baseCanvas) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.baseCanvas, topLeft.x, topLeft.y, mapW, mapH);
    }

    // Subtle vintage frame border around the 6144m chart sheet
    ctx.strokeStyle = 'rgba(246, 236, 212, 0.32)';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(topLeft.x, topLeft.y, mapW, mapH);

    const hitItems = [];
    const t = this._animTime;
    const mpp = this._metresPerCssPx(cssW, cssH, this.zoom);
    const riderPos = this.game.flight?.pos || { x: 0, y: 0, z: 0 };
    const riderYaw = this.game.flight?.yaw || 0;

    // 3. Bilingual region & landmark typography (with screen-space anti-overlap)
    this._drawLandmarks(ctx, cssW, cssH);

    // 4. Flight breadcrumb trail
    if (this.layers.isOn('trails') && this.trails.length >= 2) {
      this._drawTrail(ctx, cssW, cssH, riderPos);
    }

    // 5. Three wind-ring trial courses
    if (this.layers.isOn('windrings')) {
      this._drawWindRoutes(ctx, cssW, cssH, hitItems, t);
    }

    // 6. Sky Splinter fuzzy sensing nebulae for undiscovered places (only when equipped)
    if (this.layers.isOn('places') && this.game.charms?.isEquipped?.('sky_splinter')) {
      this._drawSplinterNebulae(ctx, cssW, cssH, mpp, hitItems, t);
    }

    // 7. Wind seeds (38)
    if (this.layers.isOn('seeds')) {
      this._drawSeeds(ctx, cssW, cssH, hitItems, t);
    }

    // 8. Landing pads (35) + active courier destination beacon & gold guide line
    this._drawPadsAndCourier(ctx, cssW, cssH, hitItems, riderPos, t);

    // 9. Discovered hidden places & treasures (12)
    if (this.layers.isOn('places')) {
      this._drawDiscoveredPlaces(ctx, cssW, cssH, hitItems, t);
    }

    // 10. Custom jade waypoint + guide line from rider
    if (this.waypoint.value) {
      this._drawWaypoint(ctx, cssW, cssH, hitItems, riderPos, t);
    }

    // 11. Rider position, heading pointer & soft sight-cone
    this._drawRider(ctx, cssW, cssH, riderPos, riderYaw);

    // 12. Corner decorations: antique compass rose & live dynamic scale bar
    this._drawCompassRose(ctx, 56, cssH - 58, 30);
    this._drawScaleBar(ctx, cssW - 26, cssH - 22, mpp);

    ctx.restore();
    this._hitItems = hitItems;
  }

  _drawLandmarks(ctx, cssW, cssH) {
    const placed = [];
    const zh = isZh();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const lm of MAP_LANDMARKS) {
      if (this.zoom < lm.minZoom) continue;
      const p = this._worldToScreen(lm.x, lm.z, cssW, cssH);
      if (p.x < -80 || p.x > cssW + 80 || p.y < -40 || p.y > cssH + 40) continue;

      const label = lm.key.startsWith('map.') ? say(lm.key) : tr(lm.key);
      let font, fill, halo, offsetY = 0;
      if (lm.tier === 'town') {
        font = `${zh ? '600 13.5px' : '600 13px'} "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif`;
        fill = '#382219';
        halo = 'rgba(255, 248, 232, 0.90)';
        offsetY = -16;
      } else if (lm.tier === 'peak') {
        font = `${zh ? '600 12.5px' : 'italic 600 12.5px'} "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif`;
        fill = '#3f2e22';
        halo = 'rgba(255, 248, 234, 0.88)';
        offsetY = -12;
      } else if (lm.tier === 'water' || lm.tier === 'sea') {
        font = `${zh ? '500 11.5px' : 'italic 500 11.5px'} "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif`;
        fill = lm.tier === 'sea' ? 'rgba(240, 248, 252, 0.78)' : 'rgba(236, 248, 252, 0.90)';
        halo = 'rgba(32, 64, 86, 0.56)';
      } else if (lm.tier === 'detail') {
        font = `500 10.5px "Karla", "PingFang SC", "Noto Sans SC", sans-serif`;
        fill = '#4a3a2c';
        halo = 'rgba(255, 250, 238, 0.85)';
        offsetY = 12;
      } else {
        font = `500 11.5px "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif`;
        fill = 'rgba(58, 46, 33, 0.84)';
        halo = 'rgba(248, 241, 224, 0.82)';
      }

      ctx.font = font;
      const w = ctx.measureText(label).width + 12;
      const h = 17;
      const x = p.x;
      const y = p.y + offsetY;

      // Skip lower-priority label if it collides with an already-placed one
      let overlap = false;
      for (const b of placed) {
        if (Math.abs(x - b.x) < (w + b.w) * 0.5 && Math.abs(y - b.y) < (h + b.h) * 0.5) {
          overlap = true;
          break;
        }
      }
      if (overlap) continue;
      placed.push({ x, y, w, h });

      // Peak triangle accent for Wren's Crown
      if (lm.tier === 'peak') {
        ctx.fillStyle = '#5c4230';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 4.5);
        ctx.lineTo(p.x + 4, p.y + 3);
        ctx.lineTo(p.x - 4, p.y + 3);
        ctx.closePath();
        ctx.fill();
      }

      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = halo;
      ctx.strokeText(label, x, y);
      ctx.fillStyle = fill;
      ctx.fillText(label, x, y);
    }
    ctx.restore();
  }

  _drawTrail(ctx, cssW, cssH, riderPos) {
    const pts = this.trails;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 2.0;
    ctx.strokeStyle = 'rgba(255, 232, 166, 0.72)';
    ctx.shadowColor = 'rgba(255, 211, 107, 0.45)';
    ctx.shadowBlur = 4;

    ctx.beginPath();
    let drawing = false;
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      if (!pt) {
        drawing = false;
        continue;
      }
      const s = this._worldToScreen(pt[0], pt[1], cssW, cssH);
      if (!drawing) {
        ctx.moveTo(s.x, s.y);
        drawing = true;
      } else {
        ctx.lineTo(s.x, s.y);
      }
    }
    if (drawing && riderPos) {
      const sr = this._worldToScreen(riderPos.x, riderPos.z, cssW, cssH);
      ctx.lineTo(sr.x, sr.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawWindRoutes(ctx, cssW, cssH, hitItems, t) {
    const rings = this.game.windrings?.rings;
    if (!Array.isArray(rings) || !rings.length) return;

    const groups = new Map();
    for (const r of rings) {
      if (!groups.has(r.route)) groups.set(r.route, []);
      groups.get(r.route).push(r);
    }

    const trials = this.game.trials || this.game.gameplay?.trials;

    for (const [rid, list] of groups.entries()) {
      list.sort((a, b) => (a.routeIdx ?? 0) - (b.routeIdx ?? 0));
      const pal = ROUTE_COLORS[rid % ROUTE_COLORS.length];
      const pts = list.map((r) => this._worldToScreen(r.pos.x, r.pos.z, cssW, cssH));

      // Flowing dashed route curve
      ctx.save();
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = pal.glow;
      ctx.lineWidth = 4.6;
      ctx.stroke();

      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -t * 14;
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.setLineDash([]);

      // Intermediate ring beads
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        const isLast = i === pts.length - 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isLast ? 4.0 : 2.6, 0, Math.PI * 2);
        ctx.fillStyle = isLast ? '#fff8ec' : pal.fill;
        ctx.fill();
        ctx.strokeStyle = pal.stroke;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Prominent start gate emblem (clickable & hoverable)
      const first = list[0];
      const sp = pts[0];
      const pulse = 1 + 0.08 * Math.sin(t * 2.8 + rid);
      const isHov = this.hovered?.id === `route:${rid}`;
      const isSel = this.selected?.id === `route:${rid}`;
      const rad = (isHov || isSel ? 9.5 : 7.8) * pulse;

      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rad + 3, 0, Math.PI * 2);
      ctx.fillStyle = pal.glow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(18, 30, 48, 0.85)';
      ctx.fill();
      ctx.strokeStyle = pal.fill;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Inner directional chevron along start gate forward axis
      const dirAng = Math.atan2(first.dir.x, -first.dir.z);
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(dirAng);
      ctx.fillStyle = '#fff9ea';
      ctx.beginPath();
      ctx.moveTo(0, -4.2);
      ctx.lineTo(3.4, 3.0);
      ctx.lineTo(0, 1.3);
      ctx.lineTo(-3.4, 3.0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.restore();

      const meta = TRIAL_ROUTES.find((m) => m.id === rid);
      const routeName = trials?.routeName ? trials.routeName(rid) : (meta ? (isZh() ? meta.zh : meta.en) : `${say('map.route')} ${rid + 1}`);
      const rec = trials?.records?.[String(rid)] || null;
      const bestStr = rec ? `${rec.bestTime.toFixed(1)}s` : say('map.noRecord');

      hitItems.push({
        id: `route:${rid}`,
        kind: 'windring',
        layer: 'windrings',
        clickable: true,
        sx: sp.x,
        sy: sp.y,
        hitR: 13,
        x: first.pos.x,
        y: first.pos.y,
        z: first.pos.z,
        ringDir: first.dir,
        title: routeName,
        badge: say('map.tag.windring'),
        badgeColor: pal.fill,
        sub: `${say('map.bestTime')}: ${bestStr} · ${list.length} ${say('map.gates')}`,
        desc: say('map.windringDesc'),
      });
    }
  }

  _drawSplinterNebulae(ctx, cssW, cssH, mpp, hitItems, t) {
    const places = this.game.places?.list;
    if (!Array.isArray(places)) return;

    ctx.save();
    for (const pl of places) {
      if (!pl.treasure || pl.treasure.found) continue;
      const cloud = skySplinterCloudCenter(pl.id, pl.treasure.pos.x, pl.treasure.pos.z, MAP_CONFIG.SPLINTER_RADIUS);
      const p = this._worldToScreen(cloud.x, cloud.z, cssW, cssH);
      const rPx = cloud.radius / mpp;
      if (p.x + rPx < 0 || p.x - rPx > cssW || p.y + rPx < 0 || p.y - rPx > cssH) continue;

      // Ethereal silver-blue celestial nebula wash
      const grad = ctx.createRadialGradient(p.x, p.y, rPx * 0.08, p.x, p.y, rPx);
      grad.addColorStop(0, 'rgba(130, 212, 255, 0.24)');
      grad.addColorStop(0.58, 'rgba(138, 198, 255, 0.14)');
      grad.addColorStop(1, 'rgba(138, 198, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rPx, 0, Math.PI * 2);
      ctx.fill();

      // Slowly rotating dotted celestial ring
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(t * 0.12 + hashStr(pl.id) * 6.28);
      ctx.setLineDash([4, 7]);
      ctx.strokeStyle = 'rgba(182, 232, 255, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, rPx * 0.86, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny drifting stardust specks inside nebula
      ctx.fillStyle = 'rgba(232, 248, 255, 0.72)';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + hashStr(`${pl.id}:${i}`) * 2;
        const rr = rPx * (0.22 + (i % 3) * 0.22);
        const twinkle = 0.45 + 0.55 * Math.sin(t * 2.2 + i * 1.9);
        ctx.globalAlpha = twinkle * 0.75;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      hitItems.push({
        id: `nebula:${pl.id}`,
        kind: 'nebula',
        layer: 'places',
        clickable: false, // never allows warping to exact secret or leaking coords
        sx: p.x,
        sy: p.y,
        hitR: Math.max(14, rPx * 0.55),
        x: cloud.x,
        z: cloud.z,
        title: say('map.splinterZone'),
        badge: tr('The Sky Splinter'),
        badgeColor: '#9ee6ff',
        sub: say('map.splinterHint'),
        hideDist: true,
      });
    }
    ctx.restore();
  }

  _drawSeeds(ctx, cssW, cssH, hitItems, t) {
    const items = this.game.seeds?.items;
    if (!Array.isArray(items)) return;

    ctx.save();
    for (let i = 0; i < items.length; i++) {
      const s = items[i];
      const p = this._worldToScreen(s.x, s.z, cssW, cssH);
      if (p.x < -16 || p.x > cssW + 16 || p.y < -16 || p.y > cssH + 16) continue;

      if (s.got) {
        ctx.fillStyle = 'rgba(132, 130, 122, 0.42)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const pulse = 0.82 + 0.22 * Math.sin(t * 3.1 + i * 0.9);
        const gr = ctx.createRadialGradient(p.x, p.y, 0.4, p.x, p.y, 7.5 * pulse);
        gr.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
        gr.addColorStop(0.45, 'rgba(255, 206, 92, 0.72)');
        gr.addColorStop(1, 'rgba(255, 186, 62, 0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7.5 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point star glint
        ctx.fillStyle = '#fff9df';
        const r = 3.2 * pulse;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - r);
        ctx.lineTo(p.x + r * 0.34, p.y - r * 0.34);
        ctx.lineTo(p.x + r, p.y);
        ctx.lineTo(p.x + r * 0.34, p.y + r * 0.34);
        ctx.lineTo(p.x, p.y + r);
        ctx.lineTo(p.x - r * 0.34, p.y + r * 0.34);
        ctx.lineTo(p.x - r, p.y);
        ctx.lineTo(p.x - r * 0.34, p.y - r * 0.34);
        ctx.closePath();
        ctx.fill();
      }

      hitItems.push({
        id: `seed:${i}`,
        kind: 'seed',
        layer: 'seeds',
        clickable: false,
        sx: p.x,
        sy: p.y,
        hitR: 8,
        x: s.x,
        z: s.z,
        title: say('map.seedTitle'),
        badge: s.got ? say('map.seedCollected') : say('map.seedDrifting'),
        badgeColor: s.got ? '#b4b2a8' : '#ffd36b',
        sub: say(`map.seedKind.${s.kind}`),
      });
    }
    ctx.restore();
  }

  _drawPadsAndCourier(ctx, cssW, cssH, hitItems, riderPos, t) {
    const pads = this.game.gameplay?.open?.length ? this.game.gameplay.open : (this.game.town?.pads || []);
    const courier = this.game.gameplay?.courier || this.game.courier;
    const targetPad = courier?.target || null;
    const showAllPads = this.layers.isOn('pads');

    // Gold dashed courier route line from rider to current delivery target
    if (targetPad && riderPos) {
      const sp = this._worldToScreen(riderPos.x, riderPos.z, cssW, cssH);
      const tp = this._worldToScreen(targetPad.pos.x, targetPad.pos.z, cssW, cssH);
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -t * 16;
      ctx.strokeStyle = 'rgba(255, 214, 108, 0.78)';
      ctx.lineWidth = 2.0;
      ctx.shadowColor = 'rgba(255, 200, 82, 0.55)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(tp.x, tp.y);
      ctx.stroke();
      ctx.restore();
    }

    const padScale = clamp(0.82 + (this.zoom - 1) * 0.16, 0.78, 1.25);

    ctx.save();
    for (const pad of pads) {
      const isTarget = pad === targetPad;
      if (!showAllPads && !isTarget) continue;

      const p = this._worldToScreen(pad.pos.x, pad.pos.z, cssW, cssH);
      if (p.x < -24 || p.x > cssW + 24 || p.y < -24 || p.y > cssH + 24) continue;

      const id = `pad:${pad.id}`;
      const isHov = this.hovered?.id === id;
      const isSel = this.selected?.id === id;

      if (isTarget) {
        // Pulsing golden delivery beacon
        const wave = (t * 0.85) % 1;
        const rPulse = 8 + wave * 18;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rPulse, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 214, 107, ${(1 - wave) * 0.85})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 14);
        glow.addColorStop(0, 'rgba(255, 240, 178, 0.95)');
        glow.addColorStop(0.5, 'rgba(255, 198, 78, 0.55)');
        glow.addColorStop(1, 'rgba(255, 198, 78, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
        ctx.fill();

        // Golden tower crest
        this._drawTowerGlyph(ctx, p.x, p.y, (isHov || isSel ? 7.6 : 6.6), '#ffd76d', '#4a290b');
      } else {
        const sz = (isHov || isSel ? 5.6 : 4.2) * padScale;
        this._drawTowerGlyph(ctx, p.x, p.y, sz, isHov || isSel ? '#fff3d6' : '#f4dfb8', '#523426');
      }

      const name = tr(pad.name);
      const spot = tr(pad.spot);
      const town = tr(pad.town);
      let badge = town || say('map.tag.pad');
      let badgeColor = '#f4dfb8';
      let sub = spot && spot !== name ? spot : town;
      let extra = '';

      if (isTarget && courier) {
        const e = courier.errand;
        const cfg = e ? (ERRAND_TYPES[e.type] || ERRAND_TYPES.letter) : ERRAND_TYPES.letter;
        badge = `${cfg.icon} ${L(cfg.badge)}`;
        badgeColor = cfg.color || '#ffd36b';
        const st = courier._statusView?.(false);
        sub = e?.item ? `${e.item} · ${town}` : sub;
        if (st?.text) extra = st.text;
      }

      hitItems.push({
        id,
        kind: isTarget ? 'courier' : 'pad',
        layer: 'pads',
        clickable: true,
        sx: p.x,
        sy: p.y,
        hitR: isTarget ? 13 : Math.max(8.5, 9 * padScale),
        x: pad.pos.x,
        y: pad.pos.y,
        z: pad.pos.z,
        title: name,
        badge,
        badgeColor,
        sub,
        desc: extra || (spot && spot !== name ? `${town} · ${spot}` : town),
      });
    }
    ctx.restore();
  }

  _drawTowerGlyph(ctx, x, y, r, fill, stroke) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    // Petite tower silhouette: pointed roof over square body
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.15);
    ctx.lineTo(r * 0.92, -r * 0.15);
    ctx.lineTo(r * 0.66, -r * 0.15);
    ctx.lineTo(r * 0.66, r * 0.92);
    ctx.lineTo(-r * 0.66, r * 0.92);
    ctx.lineTo(-r * 0.66, -r * 0.15);
    ctx.lineTo(-r * 0.92, -r * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawDiscoveredPlaces(ctx, cssW, cssH, hitItems, t) {
    const places = this.game.places?.list;
    if (!Array.isArray(places)) return;

    ctx.save();
    for (const pl of places) {
      const trs = pl.treasure;
      if (!trs || !trs.found) continue; // strict spoiler protection: undiscovered places stay hidden!

      const p = this._worldToScreen(pl.pos.x, pl.pos.z, cssW, cssH);
      if (p.x < -20 || p.x > cssW + 20 || p.y < -20 || p.y > cssH + 20) continue;

      const id = `place:${pl.id}`;
      const isHov = this.hovered?.id === id;
      const isSel = this.selected?.id === id;
      const gemCss = rgbFromLinear(trs.tint || [1.0, 0.86, 0.62]);
      const r = (isHov || isSel ? 7.8 : 6.2) * (1 + 0.05 * Math.sin(t * 2.5 + trs.phase));

      // Soft jewel aura
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 2.2);
      g.addColorStop(0, gemCss);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = 0.52;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Faceted diamond gem
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = gemCss;
      ctx.strokeStyle = '#2d1c30';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.82, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.82, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner specular highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.56);
      ctx.lineTo(r * 0.34, -r * 0.06);
      ctx.lineTo(0, r * 0.16);
      ctx.lineTo(-r * 0.34, -r * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const lore = tr(trs.def.lore) || '';
      hitItems.push({
        id,
        kind: 'place',
        layer: 'places',
        placeId: pl.id,
        clickable: true,
        sx: p.x,
        sy: p.y,
        hitR: 12,
        x: pl.pos.x,
        y: pl.pos.y,
        z: pl.pos.z,
        title: tr(pl.def.name),
        badge: tr(trs.def.name),
        badgeColor: gemCss,
        sub: lore.length > 52 ? `${lore.slice(0, 52)}…` : lore,
        desc: lore,
      });
    }
    ctx.restore();
  }

  _drawWaypoint(ctx, cssW, cssH, hitItems, riderPos, t) {
    const wp = this.waypoint.value;
    if (!wp) return;
    const p = this._worldToScreen(wp.x, wp.z, cssW, cssH);

    // Soft jade guiding line from rider
    if (riderPos) {
      const rp = this._worldToScreen(riderPos.x, riderPos.z, cssW, cssH);
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.lineDashOffset = -t * 14;
      ctx.strokeStyle = 'rgba(92, 232, 212, 0.82)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(rp.x, rp.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    const wave = (t * 0.75) % 1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7 + wave * 15, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(92, 236, 218, ${(1 - wave) * 0.85})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Jade teardrop / wind-vane marker
    ctx.translate(p.x, p.y);
    ctx.fillStyle = '#4de2cc';
    ctx.strokeStyle = '#113a38';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.bezierCurveTo(-9, -6, -9, -18, 0, -20);
    ctx.bezierCurveTo(9, -18, 9, -6, 0, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ebfffc';
    ctx.beginPath();
    ctx.arc(0, -11.5, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const alt = Math.round(Math.max(this.game.terrain?.heightAt(wp.x, wp.z) || 0, 0));
    hitItems.push({
      id: 'waypoint:custom',
      kind: 'waypoint',
      layer: 'waypoint',
      clickable: true,
      sx: p.x,
      sy: p.y - 8,
      hitR: 15,
      x: wp.x,
      y: wp.y,
      z: wp.z,
      title: wp.label || say('map.waypoint'),
      badge: say('map.tag.waypoint'),
      badgeColor: '#66f0dc',
      sub: `${say('map.elevation')} ${alt} m`,
      desc: say('map.waypointDesc'),
    });
  }

  _drawRider(ctx, cssW, cssH, pos, yaw) {
    const p = this._worldToScreen(pos.x, pos.z, cssW, cssH);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(yaw);

    // Soft field-of-view cone pointing forward (-Y in canvas after rotating by yaw)
    const cone = ctx.createRadialGradient(0, 0, 2, 0, 0, 38);
    cone.addColorStop(0, 'rgba(255, 246, 214, 0.42)');
    cone.addColorStop(0.65, 'rgba(255, 224, 152, 0.16)');
    cone.addColorStop(1, 'rgba(255, 224, 152, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 38, -Math.PI * 0.5 - 0.54, -Math.PI * 0.5 + 0.54);
    ctx.closePath();
    ctx.fill();

    // Warm halo behind pointer
    const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
    halo.addColorStop(0, 'rgba(255, 232, 168, 0.82)');
    halo.addColorStop(1, 'rgba(255, 190, 120, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Ghibli crimson-gold directional arrowhead
    ctx.fillStyle = '#fff9ee';
    ctx.strokeStyle = '#3a1b24';
    ctx.lineWidth = 1.9;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -10.5);
    ctx.lineTo(7.4, 7.6);
    ctx.lineTo(0, 3.8);
    ctx.lineTo(-7.4, 7.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner sakura-coral ribbon accent
    ctx.fillStyle = '#f26a8d';
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(3.5, 4.2);
    ctx.lineTo(0, 2.0);
    ctx.lineTo(-3.5, 4.2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  _drawCompassRose(ctx, cx, cy, R) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer filigree ring
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(18, 34, 52, 0.42)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 206, 0.52)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, R - 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 240, 206, 0.25)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Minor diagonal rays
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i + 0.5) * Math.PI * 0.5);
      ctx.fillStyle = 'rgba(255, 240, 212, 0.42)';
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.62);
      ctx.lineTo(2.6, 0);
      ctx.lineTo(0, R * 0.62);
      ctx.lineTo(-2.6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Cardinal 4-point nautical star (North highlighted warm gold)
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.88);
      ctx.lineTo(4.2, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = i === 0 ? '#ffd876' : 'rgba(255, 246, 226, 0.92)';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -R * 0.88);
      ctx.lineTo(-4.2, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = i === 0 ? '#d69738' : 'rgba(182, 168, 146, 0.78)';
      ctx.fill();
      ctx.restore();
    }

    // Cardinal 'N'
    ctx.font = '600 10px "Fraunces", Georgia, serif';
    ctx.fillStyle = '#ffe294';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 0, -R - 9);
    ctx.restore();
  }

  _drawScaleBar(ctx, rightX, bottomY, mpp) {
    // Pick a clean round scale length near ~95 CSS pixels
    const nice = [100, 200, 250, 500, 1000, 1500, 2000];
    const idealM = mpp * 96;
    let chosen = nice[0];
    for (const v of nice) {
      if (Math.abs(v - idealM) < Math.abs(chosen - idealM)) chosen = v;
    }
    const barW = chosen / mpp;
    const x0 = rightX - barW;

    ctx.save();
    // Subtle dark-glass backing pill
    ctx.fillStyle = 'rgba(14, 28, 44, 0.48)';
    ctx.strokeStyle = 'rgba(255, 244, 218, 0.24)';
    ctx.lineWidth = 1;
    const padX = 10;
    const bx = x0 - padX, by = bottomY - 22, bw = barW + padX * 2, bh = 28;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(bx, by, bw, bh, 8);
    else ctx.rect(bx, by, bw, bh);
    ctx.fill();
    ctx.stroke();

    // Checkerboard nautical scale bar
    const yLine = bottomY - 5;
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(x0, yLine - 3, barW * 0.5, 3);
    ctx.fillStyle = 'rgba(255, 211, 107, 0.85)';
    ctx.fillRect(x0 + barW * 0.5, yLine - 3, barW * 0.5, 3);
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, yLine - 6); ctx.lineTo(x0, yLine);
    ctx.moveTo(x0 + barW * 0.5, yLine - 5); ctx.lineTo(x0 + barW * 0.5, yLine);
    ctx.moveTo(x0 + barW, yLine - 6); ctx.lineTo(x0 + barW, yLine);
    ctx.stroke();

    ctx.font = '600 10.5px "Karla", "PingFang SC", sans-serif';
    ctx.fillStyle = '#fff6e4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(chosen >= 1000 ? `${chosen / 1000} km` : `${chosen} m`, x0 + barW * 0.5, yLine - 5);
    ctx.restore();
  }

  // ------------------------------------------------------------------ hit testing, tooltip & popover
  _hitTest(sx, sy) {
    // Search in reverse draw order so top icons win; prefer clickable items over large sensing nebulae
    let best = null;
    let bestScore = Infinity;
    for (let i = this._hitItems.length - 1; i >= 0; i--) {
      const it = this._hitItems[i];
      const d = Math.hypot(it.sx - sx, it.sy - sy);
      if (d > it.hitR) continue;
      const priority = it.kind === 'waypoint' ? -30 : it.kind === 'courier' ? -20 : it.kind === 'place' ? -12 : it.kind === 'windring' ? -10 : it.kind === 'pad' ? -5 : it.kind === 'nebula' ? 50 : 0;
      const score = d + priority;
      if (score < bestScore) {
        bestScore = score;
        best = it;
      }
    }
    return best;
  }

  _updateHover(sx, sy) {
    const hit = this._hitTest(sx, sy);
    this.hovered = hit;
    if (this.canvas) {
      this.canvas.style.cursor = hit?.clickable ? 'pointer' : 'grab';
    }
    if (!hit || (this.selected && this.selected.id === hit.id)) {
      this._hideTooltip();
      return;
    }
    this._showTooltip(hit, sx, sy);
  }

  _showTooltip(item, sx, sy) {
    if (!this.tooltipEl || !this.stageEl) return;
    const rp = this.game.flight?.pos;
    let distHtml = '';
    if (!item.hideDist && rp) {
      const dx = item.x - rp.x, dz = item.z - rp.z;
      const d = Math.hypot(dx, dz);
      distHtml = `<span class="pw-tt-dist">${esc(compassDir(dx, dz))} · ${esc(far(d))}</span>`;
    }
    this.tooltipEl.innerHTML = `
      <div class="pw-tt-head">
        <span class="pw-tt-title">${esc(item.title)}</span>
        ${item.badge ? `<span class="pw-tt-badge" style="--bcol:${esc(item.badgeColor || '#ffd36b')}">${esc(item.badge)}</span>` : ''}
      </div>
      ${item.sub ? `<p class="pw-tt-sub">${esc(item.sub)}</p>` : ''}
      <div class="pw-tt-foot">${distHtml}${item.clickable ? `<span class="pw-tt-act">${esc(say('map.clickAction'))}</span>` : ''}</div>
    `;
    this.tooltipEl.hidden = false;

    const rect = this.stageEl.getBoundingClientRect();
    const tw = this.tooltipEl.offsetWidth || 200;
    const th = this.tooltipEl.offsetHeight || 64;
    let x = sx + 16;
    let y = sy - th * 0.5;
    if (x + tw > rect.width - 14) x = sx - tw - 16;
    x = clamp(x, 12, Math.max(12, rect.width - tw - 12));
    y = clamp(y, 12, Math.max(12, rect.height - th - 12));
    this.tooltipEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  _hideTooltip() {
    if (this.tooltipEl) this.tooltipEl.hidden = true;
  }

  _handleCanvasClick(sx, sy) {
    const hit = this._hitTest(sx, sy);
    if (hit && hit.clickable) {
      this._selectItem(hit);
      return;
    }
    if (this.selected) {
      this._clearSelection();
      return;
    }
    // Clicked empty sea/land: place or move custom jade waypoint (click close to existing waypoint clears it)
    const rect = this.canvas.getBoundingClientRect();
    const w = this._screenToWorld(sx, sy, rect.width, rect.height);
    if (this.waypoint.value) {
      const wpScr = this._worldToScreen(this.waypoint.value.x, this.waypoint.value.z, rect.width, rect.height);
      if (Math.hypot(wpScr.x - sx, wpScr.y - sy) < 20) {
        this.clearWaypoint(true);
        return;
      }
    }
    this.setWaypoint(w.x, w.z);
  }

  _selectItem(item) {
    this.selected = item;
    this._hideTooltip();
    if (!this.popoverEl) return;

    const rp = this.game.flight?.pos || { x: 0, z: 0 };
    const dx = item.x - rp.x, dz = item.z - rp.z;
    const dist = Math.hypot(dx, dz);
    const isWp = item.kind === 'waypoint';

    this.popoverEl.innerHTML = `
      <div class="pw-pop-head">
        <div>
          <span class="pw-pop-badge" style="--bcol:${esc(item.badgeColor || '#ffd36b')}">${esc(item.badge || '')}</span>
          <h3 class="pw-pop-title">${esc(item.title)}</h3>
        </div>
        <button type="button" class="pw-pop-x" data-pop-act="close" aria-label="${esc(say('map.close'))}">×</button>
      </div>
      ${item.desc ? `<p class="pw-pop-desc">${esc(item.desc)}</p>` : ''}
      <div class="pw-pop-meta">${esc(say('map.distanceLabel'))} · <b>${esc(compassDir(dx, dz))} ${esc(far(dist))}</b></div>
      <div class="pw-pop-actions">
        <button type="button" class="pw-pop-btn secondary" data-pop-act="${isWp ? 'clearWp' : 'nav'}">${esc(say(isWp ? 'map.clearWaypoint' : 'map.setNav'))}</button>
        <button type="button" class="pw-pop-btn primary" data-pop-act="warp">${esc(say('map.rideWind'))}</button>
      </div>
    `;
    this.popoverEl.hidden = false;
    this._positionPopover();
  }

  _positionPopover() {
    if (!this.popoverEl || !this.selected || !this.stageEl) return;
    const rect = this.stageEl.getBoundingClientRect();
    const s = this._worldToScreen(this.selected.x, this.selected.z, rect.width, rect.height);
    const pw = this.popoverEl.offsetWidth || 250;
    const ph = this.popoverEl.offsetHeight || 150;
    let x = s.x + 18;
    let y = s.y - ph * 0.5;
    if (x + pw > rect.width - 14) x = s.x - pw - 18;
    x = clamp(x, 14, Math.max(14, rect.width - pw - 14));
    y = clamp(y, 14, Math.max(14, rect.height - ph - 14));
    this.popoverEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  _clearSelection() {
    this.selected = null;
    if (this.popoverEl) this.popoverEl.hidden = true;
  }

  // ------------------------------------------------------------------ circular HUD minimap
  _drawMinimap() {
    if (!this.miniEl || this.miniEl.hidden || !this.miniCanvas || !this.miniCtx) return;
    const g = this.game;
    const f = g.flight;
    if (!f) return;

    const rect = this.miniCanvas.getBoundingClientRect();
    const cssSize = Math.round(rect.width) || 148;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pxSize = Math.round(cssSize * dpr);
    if (this.miniCanvas.width !== pxSize || this.miniCanvas.height !== pxSize) {
      this.miniCanvas.width = this.miniCanvas.height = pxSize;
    }

    const ctx = this.miniCtx;
    const R = cssSize * 0.5;
    const worldRadius = MAP_CONFIG.MINIMAP_RADIUS_M;
    const scale = R / worldRadius; // css px per metre
    const rx = f.pos.x, rz = f.pos.z;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssSize, cssSize);

    // Circular clip
    ctx.beginPath();
    ctx.arc(R, R, R, 0, Math.PI * 2);
    ctx.clip();

    // Sea fallback
    ctx.fillStyle = '#537f9c';
    ctx.fillRect(0, 0, cssSize, cssSize);

    // Baked watercolour chart placed in world-anchored coords (safe on Safari even near map edges)
    if (this.baked && this.baseCanvas) {
      const dx = R + (-this.worldHalf - rx) * scale;
      const dy = R + (-this.worldHalf - rz) * scale;
      const dw = this.worldSize * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.baseCanvas, dx, dy, dw, dw);
    }

    const toMini = (wx, wz) => ({
      x: R + (wx - rx) * scale,
      y: R + (wz - rz) * scale,
    });

    // Subtle flight trail
    if (this.trails.length >= 2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 232, 168, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      let on = false;
      const start = Math.max(0, this.trails.length - 120);
      for (let i = start; i < this.trails.length; i++) {
        const pt = this.trails[i];
        if (!pt) { on = false; continue; }
        const p = toMini(pt[0], pt[1]);
        if (!on) { ctx.moveTo(p.x, p.y); on = true; } else ctx.lineTo(p.x, p.y);
      }
      if (on) ctx.lineTo(R, R);
      ctx.stroke();
      ctx.restore();
    }

    // Nearby uncollected wind seeds
    const seeds = g.seeds?.items;
    if (Array.isArray(seeds)) {
      ctx.fillStyle = '#ffd978';
      for (const s of seeds) {
        if (s.got) continue;
        const dx = s.x - rx, dz = s.z - rz;
        if (dx * dx + dz * dz > worldRadius * worldRadius) continue;
        const p = toMini(s.x, s.z);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Nearby landing pads
    const pads = g.gameplay?.open || g.town?.pads || [];
    const courierTarget = (g.gameplay?.courier || g.courier)?.target || null;
    for (const pad of pads) {
      if (pad === courierTarget) continue;
      const dx = pad.pos.x - rx, dz = pad.pos.z - rz;
      if (dx * dx + dz * dz > worldRadius * worldRadius) continue;
      const p = toMini(pad.pos.x, pad.pos.z);
      ctx.fillStyle = 'rgba(250, 230, 192, 0.88)';
      ctx.strokeStyle = 'rgba(72, 46, 32, 0.72)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Nearby discovered treasures
    const places = g.places?.list;
    if (Array.isArray(places)) {
      for (const pl of places) {
        if (!pl.treasure?.found) continue;
        const dx = pl.pos.x - rx, dz = pl.pos.z - rz;
        if (dx * dx + dz * dz > worldRadius * worldRadius) continue;
        const p = toMini(pl.pos.x, pl.pos.z);
        ctx.fillStyle = rgbFromLinear(pl.treasure.tint || [1, 0.86, 0.62]);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI * 0.25);
        ctx.fillRect(-2.5, -2.5, 5, 5);
        ctx.restore();
      }
    }

    // Edge-clamped markers helper (for courier target & custom jade waypoint)
    const drawTargetMarker = (tx, tz, fill, ringCol) => {
      const dx = tx - rx, dz = tz - rz;
      const dist = Math.hypot(dx, dz);
      const p = toMini(tx, tz);
      const edgeR = R - 8;
      if (dist * scale <= edgeR) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = ringCol;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = '#1b2733';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        const ang = Math.atan2(dx, -dz);
        const ex = R + Math.sin(ang) * edgeR;
        const ey = R - Math.cos(ang) * edgeR;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(ang);
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#14202b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -5.5);
        ctx.lineTo(4.2, 3.5);
        ctx.lineTo(-4.2, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      return dist;
    };

    let readout = '';
    if (courierTarget) {
      const d = drawTargetMarker(courierTarget.pos.x, courierTarget.pos.z, '#ffd36b', 'rgba(255, 211, 107, 0.36)');
      readout = `✦ ${far(d)}`;
    }
    const wp = this.waypoint.value;
    if (wp) {
      const d = drawTargetMarker(wp.x, wp.z, '#52ebd4', 'rgba(82, 235, 212, 0.38)');
      readout = `◈ ${far(d)}`;
    }

    // Center rider arrow & soft sight wedge
    ctx.save();
    ctx.translate(R, R);
    ctx.rotate(f.yaw || 0);
    const cone = ctx.createRadialGradient(0, 0, 1, 0, 0, 26);
    cone.addColorStop(0, 'rgba(255, 246, 218, 0.42)');
    cone.addColorStop(1, 'rgba(255, 246, 218, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 26, -Math.PI * 0.5 - 0.52, -Math.PI * 0.5 + 0.52);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff9ee';
    ctx.strokeStyle = '#381a24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -7.2);
    ctx.lineTo(5.2, 5.2);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-5.2, 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inner glass rim shade
    const inner = ctx.createRadialGradient(R, R, R * 0.72, R, R, R);
    inner.addColorStop(0, 'rgba(0, 0, 0, 0)');
    inner.addColorStop(1, 'rgba(8, 20, 36, 0.34)');
    ctx.fillStyle = inner;
    ctx.fillRect(0, 0, cssSize, cssSize);

    ctx.restore();

    if (this.miniReadoutEl) {
      this.miniReadoutEl.textContent = readout;
      this.miniReadoutEl.hidden = !readout;
    }
  }

  // ------------------------------------------------------------------ per-step runtime update
  update(dt) {
    if (!(dt > 0)) return;
    const g = this.game;
    const f = g.flight;

    // Sync minimap visibility on title -> play transition
    this._syncMinimapVisibility();

    if (g.state === 'play' && f) {
      // 1. Sample flight breadcrumbs every ~18 m
      const px = f.pos.x, pz = f.pos.z;
      if (this._lastTrailX === null) {
        this._lastTrailX = px;
        this._lastTrailZ = pz;
        this.trails.push([px, pz]);
      } else if (Math.hypot(px - this._lastTrailX, pz - this._lastTrailZ) >= MAP_CONFIG.TRAIL_STEP) {
        this._lastTrailX = px;
        this._lastTrailZ = pz;
        this.trails.push([px, pz]);
        if (this.trails.length > MAP_CONFIG.TRAIL_MAX) {
          this.trails.splice(0, this.trails.length - MAP_CONFIG.TRAIL_MAX);
        }
      }

      // 2. Check custom jade waypoint arrival (< 45 m auto-dissolves gently)
      const chk = this.waypoint.checkArrival(px, pz);
      if (chk.arrived) {
        g.sound?.chime?.(5);
        g.toast?.(chk.waypoint.label ? say('map.waypointArrivedNamed', { name: chk.waypoint.label }) : say('map.waypointArrived'));
      }
    }

    // 3. Smoothly fade 3D jade beacon in/out
    if (this._beacon) {
      const want = this.waypoint.value ? 1 : 0;
      const rate = want ? 3.5 : 2.8;
      this._beaconAlpha += (want - this._beaconAlpha) * (1 - Math.exp(-rate * dt));
      if (this._beaconAlpha < 0.005 && !want) {
        this._beaconAlpha = 0;
        this._beacon.group.visible = false;
      } else {
        this._beacon.group.visible = true;
        this._beacon.uAlpha.value = this._beaconAlpha;
      }
    }

    // 4. Refresh HUD minimap at ~20 Hz when active
    if (this.minimapOn && !this.open && g.state === 'play' && !g.photoMode) {
      this._minimapAcc += dt;
      if (this._minimapAcc >= 0.05) {
        this._minimapAcc = 0;
        this._drawMinimap();
      }
    }
  }

  // ------------------------------------------------------------------ debug snapshot (PW.map.state())
  state() {
    return {
      open: this.open,
      baked: this.baked,
      bakeProgress: +this._bakeProgress.toFixed(2),
      minimapOn: this.minimapOn,
      zoom: +this.zoom.toFixed(2),
      center: [+this.cx.toFixed(1), +this.cz.toFixed(1)],
      trailPoints: this.trails.length,
      layers: this.layers.snapshot(),
      waypoint: this.waypoint.value ? { x: +this.waypoint.value.x.toFixed(1), z: +this.waypoint.value.z.toFixed(1), label: this.waypoint.value.label } : null,
    };
  }
}
