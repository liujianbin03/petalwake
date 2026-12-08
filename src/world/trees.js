// Procedural Studio-Ghibli painterly trees:
//   - Three graceful coastal/meadow silhouettes (broadleaf, windswept coastal, tiered blossom/meadow)
//     built entirely in JS with smooth tapering spline trunks, buttress root skirts, forked boughs,
//     soft inner foliage shadow cores, and camera-facing painted leaf-cluster cards.
//   - Spherical crown normals transfer clean painterly light/shadow planes across each canopy cloud
//     (sunlit yellow-green -> fresh meadow emerald -> clean cool teal-sky shadow + warm backlit rim).
//   - Procedural Canvas textures with alpha-edge color dilation (zero dark fringes at any mip level):
//       1) 512x512 2x2 painterly foliage atlas (3 varied leaf clusters + 1 delicate 5-petal blossom cluster)
//       2) 256x256 warm chestnut/ash hand-painted bark texture
//   - Full wind sway + leaf flutter + broom wake thrashing + 5 weather modes (clear, sunset, snow,
//     night, snow_night) + terrain-aware seating & collision disc generation.
import * as THREE from 'three';
import { shared } from '../core/ctx.js';
import { NOISE, NOISE_TEX, ATMOSPHERE, CLOUD_SHADOW, TERRAIN_LOOKUP, WIND, SHADOW } from '../shaders/common.js';
import { SKY_UNIFORMS } from './sky.js';

const BATCH_SIZE = 1024;
const WIND_MARGIN = 2.6;
const MAX_DIST = 1150;

// ---------------------------------------------------------------------------------- deterministic PRNG
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashCoord(x, z, salt = 0) {
  let h = Math.imul(Math.round(x * 13.37) ^ 0x9E3779B9, 0x85EBCA6B);
  h = Math.imul(h ^ Math.round(z * 17.73) ^ salt, 0xC2B2AE35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ---------------------------------------------------------------------------------- procedural textures
/**
 * Dilate RGB values from opaque pixels outward into transparent regions so linear filtering and
 * mipmap generation never bleed black into painted foliage edges.
 */
function dilateEdges(imgData, passes = 8) {
  const { width: W, height: H, data } = imgData;
  const cur = new Uint8ClampedArray(data);
  const nxt = new Uint8ClampedArray(data);
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (let p = 0; p < passes; p++) {
    let changed = false;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (cur[i + 3] >= 24) continue;
        let r = 0, g = 0, b = 0, wsum = 0;
        for (let d = 0; d < dirs.length; d++) {
          const nx = x + dirs[d][0], ny = y + dirs[d][1];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const ni = (ny * W + nx) * 4;
          const na = cur[ni + 3];
          if (na < 24) continue;
          const w = d < 4 ? 1.0 : 0.65;
          r += cur[ni] * w;
          g += cur[ni + 1] * w;
          b += cur[ni + 2] * w;
          wsum += w;
        }
        if (wsum > 0) {
          nxt[i] = Math.round(r / wsum);
          nxt[i + 1] = Math.round(g / wsum);
          nxt[i + 2] = Math.round(b / wsum);
          nxt[i + 3] = 25; // mark filled for next dilation wave (restored from original alpha below)
          changed = true;
        }
      }
    }
    cur.set(nxt);
    if (!changed) break;
  }
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 24) {
      data[i] = cur[i];
      data[i + 1] = cur[i + 1];
      data[i + 2] = cur[i + 2];
    }
  }
}

/** Paint one hand-drawn pointed ovate leaf stroke in grayscale-encoded RGBA channels. */
function drawPaintedLeaf(ctx, x, y, len, wid, ang, luma, tipGlow, bump, alpha = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const grad = ctx.createLinearGradient(-len * 0.45, 0, len * 0.55, 0);
  const r0 = Math.round(Math.max(0, Math.min(255, luma * 0.78 * 255)));
  const r1 = Math.round(Math.max(0, Math.min(255, luma * 1.04 * 255)));
  const g0 = Math.round(Math.max(0, Math.min(255, tipGlow * 0.72 * 255)));
  const g1 = Math.round(Math.max(0, Math.min(255, Math.min(1, tipGlow * 1.15) * 255)));
  const b0 = Math.round(Math.max(0, Math.min(255, bump * 255)));
  grad.addColorStop(0, `rgba(${r0},${g0},${b0},${alpha})`);
  grad.addColorStop(0.65, `rgba(${r1},${g1},${b0},${alpha})`);
  grad.addColorStop(1, `rgba(${Math.min(255, r1 + 14)},${Math.min(255, g1 + 18)},${Math.min(255, b0 + 14)},${alpha})`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.52, 0);
  ctx.bezierCurveTo(-len * 0.24, -wid * 0.92, len * 0.22, -wid * 0.78, len * 0.56, 0);
  ctx.bezierCurveTo(len * 0.22, wid * 0.78, -len * 0.24, wid * 0.92, -len * 0.52, 0);
  ctx.closePath();
  ctx.fill();

  // Subtle sunlit midrib stroke so close-ups read as hand-painted brushwork
  ctx.strokeStyle = `rgba(${Math.min(255, r1 + 22)},${Math.min(255, g1 + 22)},${Math.min(255, b0 + 20)},${alpha * 0.32})`;
  ctx.lineWidth = Math.max(1.0, wid * 0.14);
  ctx.beginPath();
  ctx.moveTo(-len * 0.36, 0);
  ctx.quadraticCurveTo(0, -wid * 0.08, len * 0.38, 0);
  ctx.stroke();
  ctx.restore();
}

/** Paint a delicate 5-petal blossom (cherry/hawthorn) into the blossom quadrant of the atlas. */
function drawPaintedBlossom(ctx, x, y, rad, rot, luma) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    const pr = rad * (0.92 + (p % 2) * 0.12);
    const grad = ctx.createRadialGradient(pr * 0.42, 0, pr * 0.06, pr * 0.50, 0, pr * 0.56);
    const rHi = Math.round(Math.min(255, luma * 255));
    const rLo = Math.round(Math.min(255, luma * 0.80 * 255));
    // R = petal value, G = outer petal whiteness/softness, B = stamen core mask (0 on petals)
    grad.addColorStop(0, `rgba(${rHi},246,16,1.0)`);
    grad.addColorStop(0.75, `rgba(${rLo},210,10,1.0)`);
    grad.addColorStop(1, `rgba(${rLo},175,8,0.96)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(pr * 0.25, -pr * 0.48, pr * 0.85, -pr * 0.46, pr * 0.98, -pr * 0.08);
    ctx.quadraticCurveTo(pr * 0.88, 0, pr * 0.98, pr * 0.08);
    ctx.bezierCurveTo(pr * 0.85, pr * 0.46, pr * 0.25, pr * 0.48, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Warm honey stamen centre encoded in B channel (> 0.65)
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, rad * 0.30);
  core.addColorStop(0, 'rgba(240,190,255,1.0)');
  core.addColorStop(0.65, 'rgba(215,170,210,0.92)');
  core.addColorStop(1, 'rgba(215,170,20,0.0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.30, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 512x512 RGBA 2x2 atlas:
 *   cells (0,0), (1,0), (0,1): three distinct hand-painted leafy spray clusters
 *   cell  (1,1):               blossom bouquet (5-petal spring flowers framed by tiny tender leaves)
 */
function createLeafClusterAtlas() {
  const S = 512, Q = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, S, S);

  // Three varied painterly leaf-cluster silhouettes (fine, airy Ghibli leaf brushwork — never oversized paddles)
  const cellConfigs = [
    { ox: 0, oy: 0, seed: 101, lobes: 6, count: 44, size: 0.80 },
    { ox: Q, oy: 0, seed: 207, lobes: 7, count: 48, size: 0.76 },
    { ox: 0, oy: Q, seed: 319, lobes: 5, count: 42, size: 0.83 },
  ];

  for (const cfg of cellConfigs) {
    const rnd = mulberry32(cfg.seed);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cfg.ox + 3, cfg.oy + 3, Q - 6, Q - 6);
    ctx.clip();

    const cx = cfg.ox + Q * 0.5;
    const cy = cfg.oy + Q * 0.5;

    // 1. Deeper interior leaves (plush cushion so no pinholes break the silhouette)
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + (rnd() - 0.5) * 0.55;
      const r = (6 + rnd() * 44) * (0.85 + 0.15 * cfg.size);
      const lx = cx + Math.cos(a) * r;
      const ly = cy + Math.sin(a) * r;
      const len = (36 + rnd() * 20) * cfg.size;
      const wid = (16 + rnd() * 9) * cfg.size;
      drawPaintedLeaf(ctx, lx, ly, len, wid, a + (rnd() - 0.5) * 0.85, 0.52 + rnd() * 0.15, 0.24 + rnd() * 0.22, 0.35 + rnd() * 0.2, 1.0);
    }

    // 2. Mid-layer overlapping brush leaves grouped into lively organic sub-tufts
    for (let l = 0; l < cfg.lobes; l++) {
      const la = (l / cfg.lobes) * Math.PI * 2 + (rnd() - 0.5) * 0.45;
      const lr = 34 + rnd() * 30;
      const lcx = cx + Math.cos(la) * lr;
      const lcy = cy + Math.sin(la) * lr;
      const subN = Math.round(cfg.count / cfg.lobes);
      for (let j = 0; j < subN; j++) {
        const a = la + (rnd() - 0.5) * 2.2;
        const r = 6 + rnd() * 34;
        const lx = lcx + Math.cos(a) * r;
        const ly = lcy + Math.sin(a) * r;
        const dist = Math.hypot(lx - cx, ly - cy);
        if (dist > Q * 0.41) continue;
        const len = (28 + rnd() * 20) * cfg.size;
        const wid = (12.5 + rnd() * 7.5) * cfg.size;
        const outer = Math.min(1, dist / (Q * 0.39));
        drawPaintedLeaf(ctx, lx, ly, len, wid, a + (rnd() - 0.5) * 0.55, 0.66 + outer * 0.24 + (rnd() - 0.5) * 0.12, 0.45 + outer * 0.45, 0.50 + outer * 0.36, 1.0);
      }
    }

    // 3. Outer delicate leaf-tips creating crisp Ghibli serrated canopy edges
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + (rnd() - 0.5) * 0.30;
      const r = 60 + rnd() * 38;
      const lx = cx + Math.cos(a) * r;
      const ly = cy + Math.sin(a) * r;
      const len = (21 + rnd() * 15) * cfg.size;
      const wid = (8.8 + rnd() * 5.8) * cfg.size;
      const luma = 0.78 + rnd() * 0.20;
      drawPaintedLeaf(ctx, lx, ly, len, wid, a + (rnd() - 0.5) * 0.48, luma, 0.70 + rnd() * 0.30, 0.66 + rnd() * 0.30, 1.0);
    }

    // 4. Center sunlit hero leaf accents
    for (let i = 0; i < 11; i++) {
      const a = rnd() * Math.PI * 2;
      const r = rnd() * 40;
      const lx = cx + Math.cos(a) * r;
      const ly = cy + Math.sin(a) * r;
      drawPaintedLeaf(ctx, lx, ly, (22 + rnd() * 14) * cfg.size, (10.5 + rnd() * 5.5) * cfg.size, a, 0.86 + rnd() * 0.14, 0.82 + rnd() * 0.18, 0.80 + rnd() * 0.18, 1.0);
    }
    ctx.restore();
  }

  // Cell (1, 1): delicate hand-painted spring blossom bouquet (abundant petite 5-petal flowers)
  {
    const rnd = mulberry32(433);
    const ox = Q, oy = Q;
    const cx = ox + Q * 0.5, cy = oy + Q * 0.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 3, oy + 3, Q - 6, Q - 6);
    ctx.clip();

    // Inner soft petal bed
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + rnd() * 0.4;
      const r = 8 + rnd() * 46;
      drawPaintedBlossom(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 18 + rnd() * 9, rnd() * Math.PI * 2, 0.68 + rnd() * 0.16);
    }
    // Outer scalloped floral rim
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + (rnd() - 0.5) * 0.30;
      const r = 54 + rnd() * 38;
      drawPaintedBlossom(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 14 + rnd() * 8.5, rnd() * Math.PI * 2, 0.82 + rnd() * 0.16);
    }
    // Front hero blossoms
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.5;
      const r = 6 + rnd() * 32;
      drawPaintedBlossom(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 16 + rnd() * 7.5, rnd() * Math.PI * 2, 0.92 + rnd() * 0.08);
    }
    ctx.restore();
  }

  // Dilate RGB into transparent pixels to guarantee zero dark fringes at every mip level
  const img = ctx.getImageData(0, 0, S, S);
  dilateEdges(img, 10);
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace; // linear-encoded masks (R=luma, G=tip/petal, B=bump/stamen, A=alpha)
  tex.flipY = false;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 256x256 seamless warm chestnut / weathered ash-oak painterly bark texture.
 * Warm mid-light values (never charred black!) so trunks stay inviting in day, sunset, snow and night.
 */
function createBarkTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const rnd = mulberry32(777);

  // Warm light-chestnut base
  ctx.fillStyle = '#8b6c54';
  ctx.fillRect(0, 0, S, S);

  // Tileable painterly vertical bark ridges & warm crevices (soft, cohesive gouache grain)
  for (let i = 0; i < 170; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const h = 44 + rnd() * 96;
    const w = 1.8 + rnd() * 5.2;
    const isLight = rnd() > 0.48;
    const shade = isLight
      ? `rgba(${156 + Math.round(rnd() * 20)},${126 + Math.round(rnd() * 16)},${98 + Math.round(rnd() * 14)},${0.13 + rnd() * 0.15})`
      : `rgba(${98 + Math.round(rnd() * 20)},${74 + Math.round(rnd() * 15)},${56 + Math.round(rnd() * 12)},${0.15 + rnd() * 0.18})`;
    ctx.strokeStyle = shade;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    const bend = (rnd() - 0.5) * 9;
    for (let dy = -S; dy <= S; dy += S) {
      for (let dx = -S; dx <= S; dx += S) {
        if (x + dx < -20 || x + dx > S + 20 || y + dy + h < -20 || y + dy > S + 20) continue;
        ctx.beginPath();
        ctx.moveTo(x + dx, y + dy);
        ctx.quadraticCurveTo(x + dx + bend, y + dy + h * 0.5, x + dx + bend * 0.35, y + dy + h);
        ctx.stroke();
      }
    }
  }

  // Gentle pale ash/lichen painterly patches & subtle horizontal cherry-like lenticels
  for (let i = 0; i < 65; i++) {
    const x = rnd() * S, y = rnd() * S;
    const w = 5 + rnd() * 13, h = 1.2 + rnd() * 2.0;
    ctx.fillStyle = rnd() > 0.4
      ? `rgba(170,148,124,${0.09 + rnd() * 0.11})`
      : `rgba(92,72,56,${0.12 + rnd() * 0.13})`;
    for (let dx = -S; dx <= S; dx += S) {
      if (x + dx < -20 || x + dx > S + 20) continue;
      ctx.fillRect(x + dx, y, w, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------------- spline trunk & bough builder
function evalSpline(pts, t, out) {
  const n = pts.length - 1;
  const f = Math.max(0, Math.min(n - 1e-6, t * n));
  const i = Math.floor(f);
  const u = f - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const u2 = u * u, u3 = u2 * u;
  // Catmull-Rom
  for (let k = 0; k < 4; k++) {
    out[k] = 0.5 * (
      (2 * p1[k]) +
      (-p0[k] + p2[k]) * u +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3
    );
  }
  return out;
}

function appendSplineTube(acc, pts, { rings = 10, sides = 8, flareRoot = false, rootLobes = 5, uvScale = 0.65, swayBase = 0, swayTop = 1, capTop = true }) {
  const baseVert = acc.pos.length / 3;
  const p = [0, 0, 0, 0], pA = [0, 0, 0, 0], pB = [0, 0, 0, 0];
  const prevT = new THREE.Vector3(0, 1, 0);
  const curT = new THREE.Vector3();
  const right = new THREE.Vector3(1, 0, 0);
  const fwd = new THREE.Vector3(0, 0, 1);
  const q = new THREE.Quaternion();
  let arc = 0;
  let lastX = 0, lastY = 0, lastZ = 0;

  for (let ri = 0; ri <= rings; ri++) {
    const t = ri / rings;
    evalSpline(pts, t, p);
    evalSpline(pts, Math.max(0, t - 0.02), pA);
    evalSpline(pts, Math.min(1, t + 0.02), pB);
    curT.set(pB[0] - pA[0], pB[1] - pA[1], pB[2] - pA[2]).normalize();
    if (ri === 0) {
      const ref = Math.abs(curT.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      right.crossVectors(ref, curT).normalize();
      fwd.crossVectors(curT, right).normalize();
      prevT.copy(curT);
    } else {
      arc += Math.hypot(p[0] - lastX, p[1] - lastY, p[2] - lastZ);
      q.setFromUnitVectors(prevT, curT);
      right.applyQuaternion(q).normalize();
      fwd.crossVectors(curT, right).normalize();
      prevT.copy(curT);
    }
    lastX = p[0]; lastY = p[1]; lastZ = p[2];

    const y = p[1];
    const baseR = Math.max(0.025, p[3]);
    // Smooth height-coupled sway matching foliage canopy so branches never detach in wind
    const sway = Math.max(0, Math.min(1.15, swayBase + (swayTop - swayBase) * t)) * Math.max(0, Math.min(1, y / 5.5));
    const rootMask = flareRoot ? Math.max(0, 1 - (y + 0.85) / 1.95) : 0;
    const rootFlare = rootMask * rootMask;

    for (let si = 0; si <= sides; si++) {
      const u = si / sides;
      const ang = u * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      // Natural buttress root flutes spreading smoothly into the meadow soil
      const lobe = flareRoot ? (1.0 + rootFlare * (0.48 + 0.34 * Math.cos(ang * rootLobes + 0.4))) : 1.0;
      const organic = 1.0 + 0.045 * Math.sin(ang * 3 + arc * 1.4);
      const r = baseR * lobe * organic;

      const ox = (right.x * ca + fwd.x * sa) * r;
      const oy = (right.y * ca + fwd.y * sa) * r;
      const oz = (right.z * ca + fwd.z * sa) * r;
      acc.pos.push(p[0] + ox, p[1] + oy, p[2] + oz);

      const nl = Math.hypot(ox, oy, oz) || 1;
      acc.nrm.push(ox / nl, oy / nl, oz / nl);
      acc.uv.push(u * Math.max(1, Math.round(baseR * 6)), arc * uvScale);
      // Bark AO: softly shaded inside root crevices & branch forks, lighter up high
      const ao = flareRoot ? (0.72 + 0.28 * Math.min(1, Math.max(0, (y + 0.2) / 1.8))) : (0.82 + 0.18 * t);
      acc.wind.push(sway, ao);
    }
  }

  const stride = sides + 1;
  for (let ri = 0; ri < rings; ri++) {
    for (let si = 0; si < sides; si++) {
      const a = baseVert + ri * stride + si;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      acc.idx.push(a, b, c, b, d, c);
    }
  }
  if (capTop) {
    evalSpline(pts, 1, p);
    const tipIdx = acc.pos.length / 3;
    acc.pos.push(p[0], p[1], p[2]);
    acc.nrm.push(curT.x, curT.y, curT.z);
    acc.uv.push(0.5, arc * uvScale);
    const sway = Math.max(0, Math.min(1.15, swayTop)) * Math.max(0, Math.min(1, p[1] / 5.5));
    acc.wind.push(sway, 0.95);
    const topStart = baseVert + rings * stride;
    for (let si = 0; si < sides; si++) {
      acc.idx.push(topStart + si, topStart + si + 1, tipIdx);
    }
  }
}

// ---------------------------------------------------------------------------------- canopy cloud builder
/**
 * Build one complete tree variant:
 *   - barkGeo: smooth multi-branch organic wood geometry (with underground root skirt y = -0.85..0)
 *   - foliageGeo: soft inner foliage shadow cores + dense Fibonacci-distributed soft-billboard leaf cards
 *                 with spherical crown normals & optional spring blossom slots
 *   - slabs: accurate collision & clearance discs [lx, lz, r, y0, y1]
 *   - trunkSlabsCount: index where canopy slabs start (for slope clearance checks)
 */
function buildTreeVariant(spec) {
  const rnd = mulberry32(spec.seed);

  // ---- 1. Bark geometry (trunk + primary boughs + secondary twigs reaching into every cloud)
  const bark = { pos: [], nrm: [], uv: [], wind: [], idx: [] };
  appendSplineTube(bark, spec.trunk, {
    rings: 13, sides: 10, flareRoot: true, rootLobes: spec.rootLobes || 5,
    uvScale: 0.55, swayBase: 0.0, swayTop: 0.92, capTop: true,
  });
  for (const br of spec.branches) {
    appendSplineTube(bark, br.pts, {
      rings: br.rings || 7, sides: br.sides || 6, flareRoot: false,
      uvScale: 0.65, swayBase: br.sway0 ?? 0.35, swayTop: br.sway1 ?? 0.98, capTop: true,
    });
  }
  const barkGeo = new THREE.BufferGeometry();
  barkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bark.pos), 3));
  barkGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(bark.nrm), 3));
  barkGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bark.uv), 2));
  barkGeo.setAttribute('aWind', new THREE.BufferAttribute(new Float32Array(bark.wind), 2));
  barkGeo.setIndex(bark.idx);
  barkGeo.computeBoundingBox();
  barkGeo.computeBoundingSphere();

  // ---- 2. Compute macro canopy center & bounds for clean Ghibli unified spherical lighting
  let mcx = 0, mcy = 0, mcz = 0, wTotal = 0;
  let minCrownY = 1e9, maxCrownY = -1e9;
  for (const cl of spec.clouds) {
    const vol = cl.rx * cl.ry * cl.rz;
    mcx += cl.x * vol; mcy += cl.y * vol; mcz += cl.z * vol;
    wTotal += vol;
    if (cl.y - cl.ry < minCrownY) minCrownY = cl.y - cl.ry;
    if (cl.y + cl.ry > maxCrownY) maxCrownY = cl.y + cl.ry;
  }
  mcx /= wTotal; mcy /= wTotal; mcz /= wTotal;
  const crownSpanY = Math.max(1.0, maxCrownY - minCrownY);

  // ---- 3. Foliage geometry (soft inner cores + dense painted leaf-cluster cards)
  const fol = { pos: [], nrm: [], uv: [], corner: [], info: [], idx: [] };

  // 3a. Soft inner shadow cores (tucked at ~55% of cloud radius; jagged-faded at grazing angles in shader
  //     so they never read as hard spheres, only deepen interior shade and prevent sky-pinhole gaps)
  const coreBase = new THREE.IcosahedronGeometry(1, 1);
  const cPos = coreBase.attributes.position;
  for (const cl of spec.clouds) {
    const startV = fol.pos.length / 3;
    const coreScale = cl.coreScale ?? 0.56;
    for (let i = 0; i < cPos.count; i++) {
      const ux = cPos.getX(i), uy = cPos.getY(i), uz = cPos.getZ(i);
      // Gentle organic lumpiness
      const bump = 1.0 + 0.11 * Math.sin(ux * 4.3 + cl.x * 2.1) * Math.cos(uz * 3.9 - cl.z * 1.7) + 0.07 * Math.sin(uy * 5.1);
      const vx = cl.x + ux * cl.rx * coreScale * bump;
      const vy = cl.y + uy * cl.ry * coreScale * bump;
      const vz = cl.z + uz * cl.rz * coreScale * bump;
      fol.pos.push(vx, vy, vz);

      // Blended local + macro spherical normal
      const lnx = ux / Math.max(cl.rx, 0.2), lny = uy / Math.max(cl.ry, 0.2), lnz = uz / Math.max(cl.rz, 0.2);
      const lLen = Math.hypot(lnx, lny, lnz) || 1;
      const mnx = vx - mcx, mny = (vy - mcy) * 1.15, mnz = vz - mcz;
      const mLen = Math.hypot(mnx, mny, mnz) || 1;
      let nx = (lnx / lLen) * 0.58 + (mnx / mLen) * 0.42;
      let ny = (lny / lLen) * 0.58 + (mny / mLen) * 0.42;
      let nz = (lnz / lLen) * 0.58 + (mnz / mLen) * 0.42;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      fol.nrm.push(nx / nLen, ny / nLen, nz / nLen);

      // UV doesn't sample atlas cutout for core, store spherical coords for subtle dappled shading
      fol.uv.push(Math.atan2(uz, ux) * 0.3183 + 0.5, uy * 0.5 + 0.5);
      // corner.w = -1 flags soft inner core vertex (no billboard expansion)
      fol.corner.push(0, 0, 0, -1.0);
      const hNorm = Math.max(0, Math.min(1, (vy - minCrownY) / crownSpanY));
      const sway = Math.max(0, Math.min(1.2, vy / 5.5));
      fol.info.push(0.42 + 0.18 * Math.max(0, uy), hNorm, rnd() * 6.283, sway);
    }
    const cIdx = coreBase.index;
    if (cIdx) {
      for (let i = 0; i < cIdx.count; i++) fol.idx.push(startV + cIdx.getX(i));
    } else {
      for (let i = 0; i < cPos.count; i++) fol.idx.push(startV + i);
    }
  }
  coreBase.dispose();

  // 3b. Painted camera-facing leaf-cluster cards distributed over each canopy cloud
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let ci = 0; ci < spec.clouds.length; ci++) {
    const cl = spec.clouds[ci];
    const count = cl.cards;
    for (let i = 0; i < count; i++) {
      // Fibonacci hemisphere-biased distribution (fuller crown dome, slightly airy underneath so branches peek out)
      const t = (i + 0.5) / count;
      const yUnit = 1.0 - t * 1.88; // +1.0 top down to -0.88 underside
      const ringR = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
      const theta = golden * i + ci * 2.13 + (rnd() - 0.5) * 0.42;
      const ux = Math.cos(theta) * ringR;
      const uy = yUnit;
      const uz = Math.sin(theta) * ringR;

      // Two layered shells: plush inner cushion (0.64..0.82) + fluffy outer painted rim (0.82..1.04)
      const isOuter = (i % 3) !== 0;
      const radial = isOuter ? (0.82 + rnd() * 0.22) : (0.62 + rnd() * 0.20);
      const px = cl.x + ux * cl.rx * radial + (rnd() - 0.5) * 0.14;
      const py = cl.y + uy * cl.ry * radial + (rnd() - 0.5) * 0.10;
      const pz = cl.z + uz * cl.rz * radial + (rnd() - 0.5) * 0.14;

      // Spherical crown normal: blend local cloud puff normal (60%) + whole-canopy macro normal (40%) + tiny jitter
      const lnx = ux / Math.max(cl.rx, 0.25);
      const lny = uy / Math.max(cl.ry, 0.25);
      const lnz = uz / Math.max(cl.rz, 0.25);
      const lLen = Math.hypot(lnx, lny, lnz) || 1;
      const mnx = px - mcx;
      const mny = (py - mcy) * 1.15;
      const mnz = pz - mcz;
      const mLen = Math.hypot(mnx, mny, mnz) || 1;
      let nx = (lnx / lLen) * 0.60 + (mnx / mLen) * 0.40 + (rnd() - 0.5) * 0.16;
      let ny = (lny / lLen) * 0.60 + (mny / mLen) * 0.40 + (rnd() - 0.5) * 0.14;
      let nz = (lnz / lLen) * 0.60 + (mnz / mLen) * 0.40 + (rnd() - 0.5) * 0.16;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen; ny /= nLen; nz /= nLen;

      // Card half-size proportional to cloud scale (larger inside for fullness, livelier varied clusters outside)
      const cloudMeanR = (cl.rx + cl.ry + cl.rz) / 3;
      const cardR = (cl.cardSize ?? 0.72) * (0.78 + rnd() * 0.42) * (0.72 + 0.22 * cloudMeanR) * (isOuter ? 0.96 : 1.10);
      const rot = rnd() * Math.PI * 2;

      // Pick one of the 3 green leaf-cluster atlas cells (0, 1, 2)
      const cell = i % 3;
      const u0 = (cell === 1 ? 0.5 : 0.0) + 0.008;
      const v0 = (cell === 2 ? 0.5 : 0.0) + 0.008;
      const u1 = u0 + 0.484;
      const v1 = v0 + 0.484;

      // Upper & outer cards can bloom into soft spring blossom clusters on blossom-flagged trees (~42% of cards)
      const blossomCandidate = (isOuter && uy > -0.22 && rnd() < 0.56) || (!isOuter && uy > 0.28 && rnd() < 0.24);
      const blossomFlag = blossomCandidate ? (0.7 + rnd() * 0.3) : 0.0;

      // Radial AO: deeper inside the cloud is gently cooler/richer, outer sunlit crown tips pop cleanly
      const ao = Math.max(0.45, Math.min(1.0, 0.52 + 0.34 * ((radial - 0.58) / 0.46) + 0.18 * Math.max(0, ny)));
      const hNorm = Math.max(0, Math.min(1, (py - minCrownY) / crownSpanY));
      const phase = rnd() * 6.28318;
      const sway = Math.max(0, Math.min(1.25, py / 5.5));

      const baseV = fol.pos.length / 3;
      const corners = [
        [-cardR, -cardR, u0, v1],
        [ cardR, -cardR, u1, v1],
        [ cardR,  cardR, u1, v0],
        [-cardR,  cardR, u0, v0],
      ];
      for (let k = 0; k < 4; k++) {
        fol.pos.push(px, py, pz);
        fol.nrm.push(nx, ny, nz);
        fol.uv.push(corners[k][2], corners[k][3]);
        fol.corner.push(corners[k][0], corners[k][1], rot, blossomFlag);
        fol.info.push(ao, hNorm, phase, sway);
      }
      fol.idx.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
    }
  }

  const foliageGeo = new THREE.BufferGeometry();
  foliageGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(fol.pos), 3));
  foliageGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(fol.nrm), 3));
  foliageGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(fol.uv), 2));
  foliageGeo.setAttribute('aCorner', new THREE.BufferAttribute(new Float32Array(fol.corner), 4));
  foliageGeo.setAttribute('aLeafInfo', new THREE.BufferAttribute(new Float32Array(fol.info), 4));
  foliageGeo.setIndex(fol.idx);
  foliageGeo.computeBoundingBox();
  foliageGeo.computeBoundingSphere();
  // Pad bounding sphere by max leaf-card half-size so frustum culling never clips outer cards
  foliageGeo.boundingSphere.radius += 1.4;

  // ---- 4. Collision & slope-clearance slabs: [lx, lz, r, y0, y1]
  const slabs = [];
  // Trunk discs from ground up to crown fork
  const trunkSteps = 4;
  const p = [0, 0, 0, 0];
  for (let i = 0; i < trunkSteps; i++) {
    const t0 = 0.16 + (i / trunkSteps) * 0.72;
    const t1 = 0.16 + ((i + 1) / trunkSteps) * 0.72;
    evalSpline(spec.trunk, 0.5 * (t0 + t1), p);
    const pLo = evalSpline(spec.trunk, t0, [0, 0, 0, 0]);
    const pHi = evalSpline(spec.trunk, t1, [0, 0, 0, 0]);
    slabs.push([p[0], p[2], Math.max(0.32, p[3] * 1.15), Math.max(0, pLo[1]), pHi[1]]);
  }
  const trunkSlabsCount = slabs.length;
  // Canopy cloud discs (used both for broom collision and strict terrain clearance)
  let maxRadius = 0;
  for (const cl of spec.clouds) {
    const r = Math.max(cl.rx, cl.rz) + 0.35;
    const y0 = cl.y - cl.ry - 0.32;
    const y1 = cl.y + cl.ry + 0.35;
    slabs.push([cl.x, cl.z, r, y0, y1]);
    const ext = Math.hypot(cl.x, cl.z) + r;
    if (ext > maxRadius) maxRadius = ext;
  }

  return {
    id: spec.id,
    barkGeo,
    foliageGeo,
    slabs,
    trunkSlabsCount,
    leanX: mcx,
    leanZ: mcz,
    height: maxCrownY + 0.6,
    radius: maxRadius,
    blossomChance: spec.blossomChance,
  };
}

// ---------------------------------------------------------------------------------- three Ghibli silhouettes
function createVariants() {
  // Variant A: Broadleaf Meadow Tree — wide, spreading Totoro-style oak/camphor silhouette
  // (gentle 7-9 deg breeze lean, staggered organic curved boughs, sculptural wide-wing cloud profile).
  const variantA = buildTreeVariant({
    id: 'broadleaf',
    seed: 1001,
    rootLobes: 5,
    blossomChance: 0.12,
    trunk: [
      [0.08, -0.88,  0.02, 0.64],
      [0.02,  0.00,  0.00, 0.43],
      [-0.08, 1.10,  0.05, 0.34],
      [-0.26, 2.25,  0.09, 0.28],
      [-0.46, 3.45,  0.04, 0.21],
      [-0.56, 4.65, -0.04, 0.13],
      [-0.45, 5.65, -0.06, 0.06],
    ],
    branches: [
      // Staggered organic primary boughs with graceful upward sweep (never stiff radial spokes)
      { pts: [[-0.24, 2.20, 0.08, 0.22], [-0.95, 2.95, 0.30, 0.16], [-1.98, 3.72, 0.48, 0.10], [-2.85, 4.35, 0.62, 0.04]], sway0: 0.40, sway1: 0.96 },
      { pts: [[-1.12, 3.05, 0.34, 0.11], [-1.62, 3.60, 1.20, 0.07], [-2.05, 4.08, 1.82, 0.04]], sway0: 0.55, sway1: 0.96 },
      { pts: [[-0.36, 2.85, 0.06, 0.20], [0.46, 3.55, -0.22, 0.14], [1.48, 4.18, -0.52, 0.09], [2.42, 4.68, -0.68, 0.04]], sway0: 0.48, sway1: 0.96 },
      { pts: [[0.62, 3.64, -0.26, 0.10], [1.28, 4.15, 0.65, 0.06], [1.72, 4.55, 1.38, 0.04]], sway0: 0.58, sway1: 0.98 },
      { pts: [[-0.42, 3.25, 0.06, 0.17], [-0.36, 3.98, 1.05, 0.11], [-0.30, 4.65, 2.02, 0.05]], sway0: 0.54, sway1: 0.98 },
      { pts: [[-0.48, 3.65, 0.00, 0.16], [-0.98, 4.35, -1.02, 0.10], [-1.45, 4.95, -1.92, 0.05]], sway0: 0.58, sway1: 1.00 },
      { pts: [[-0.54, 4.50, -0.03, 0.13], [-0.04, 5.28, 0.22, 0.08], [0.55, 5.95, 0.36, 0.04]], sway0: 0.72, sway1: 1.05 },
    ],
    clouds: [
      { x: -0.28, y: 6.32, z:  0.00, rx: 2.38, ry: 1.40, rz: 2.18, cards: 74, cardSize: 0.68 }, // Broad main upper cloud
      { x: -2.68, y: 4.82, z:  0.56, rx: 1.92, ry: 1.14, rz: 1.72, cards: 58, cardSize: 0.64 }, // Wide downwind wing
      { x:  2.22, y: 5.02, z: -0.58, rx: 1.88, ry: 1.15, rz: 1.68, cards: 56, cardSize: 0.64 }, // Wide sunlit right wing
      { x: -0.24, y: 4.88, z:  1.95, rx: 1.66, ry: 1.10, rz: 1.56, cards: 50, cardSize: 0.62 }, // Front shoulder puff
      { x: -1.25, y: 5.15, z: -1.82, rx: 1.68, ry: 1.12, rz: 1.58, cards: 50, cardSize: 0.62 }, // Rear shoulder puff
      { x:  1.56, y: 4.65, z:  1.38, rx: 1.38, ry: 0.95, rz: 1.32, cards: 42, cardSize: 0.58 }, // Asymmetric lower terrace
      { x: -1.92, y: 4.38, z:  1.72, rx: 1.32, ry: 0.90, rz: 1.26, cards: 40, cardSize: 0.56 }, // Breezy side feather
    ],
  });

  // Variant B: Windswept Coastal Tree — poetic 16-18 deg curved sea-breeze arch with clearly terraced,
  // horizontally streaming flat-bottom cloud decks & airy gaps between layers.
  const variantB = buildTreeVariant({
    id: 'windswept',
    seed: 2027,
    rootLobes: 5,
    blossomChance: 0.10,
    trunk: [
      [ 0.18, -0.88,  0.00, 0.64],
      [ 0.04,  0.00,  0.00, 0.43],
      [-0.28,  1.08,  0.04, 0.35],
      [-0.82,  2.18,  0.10, 0.28],
      [-1.48,  3.28,  0.12, 0.21],
      [-2.16,  4.32,  0.08, 0.13],
      [-2.75,  5.18,  0.04, 0.06],
    ],
    branches: [
      { pts: [[-1.02, 2.55, 0.10, 0.20], [-2.12, 3.22, 0.36, 0.14], [-3.35, 3.85, 0.52, 0.08], [-4.15, 4.22, 0.58, 0.04]], sway0: 0.46, sway1: 1.02 },
      { pts: [[-0.68, 2.28, 0.06, 0.17], [0.16, 3.10, -0.28, 0.11], [0.95, 3.88, -0.58, 0.06]], sway0: 0.42, sway1: 0.92 },
      { pts: [[-1.40, 3.22, 0.12, 0.16], [-2.05, 3.80, 1.18, 0.10], [-2.72, 4.32, 1.98, 0.05]], sway0: 0.55, sway1: 0.98 },
      { pts: [[-1.56, 3.45, 0.08, 0.16], [-2.22, 4.10, -0.96, 0.10], [-2.88, 4.68, -1.78, 0.05]], sway0: 0.58, sway1: 1.02 },
      { pts: [[-2.08, 4.25, 0.08, 0.13], [-1.52, 5.08, -0.15, 0.08], [-0.92, 5.78, -0.25, 0.04]], sway0: 0.72, sway1: 1.08 },
    ],
    clouds: [
      { x: -1.68, y: 6.02, z: -0.08, rx: 2.55, ry: 1.15, rz: 1.95, cards: 72, cardSize: 0.66 }, // Streaming upper terrace
      { x: -3.88, y: 4.65, z:  0.48, rx: 2.08, ry: 0.96, rz: 1.56, cards: 58, cardSize: 0.62 }, // Far leeward wind-tail
      { x: -2.55, y: 4.58, z:  1.88, rx: 1.66, ry: 0.90, rz: 1.44, cards: 48, cardSize: 0.60 }, // Front leeward deck
      { x: -2.72, y: 4.95, z: -1.68, rx: 1.70, ry: 0.94, rz: 1.46, cards: 50, cardSize: 0.60 }, // Rear leeward deck
      { x:  0.88, y: 4.48, z: -0.52, rx: 1.52, ry: 0.92, rz: 1.38, cards: 46, cardSize: 0.58 }, // Windward counterbalance puff
      { x: -0.35, y: 5.32, z:  0.96, rx: 1.52, ry: 0.95, rz: 1.38, cards: 46, cardSize: 0.60 }, // Mid-upper step
    ],
  });

  // Variant C: Tiered Umbrella / Meadow Blossom Tree — tall, slender, poetic double-tier parasol
  // with a clear horizontal silhouette notch between lower wide canopy wings and graceful upper crown.
  const variantC = buildTreeVariant({
    id: 'tiered',
    seed: 3049,
    rootLobes: 5,
    blossomChance: 0.38,
    trunk: [
      [-0.04, -0.88, -0.02, 0.56],
      [ 0.00,  0.00,  0.00, 0.37],
      [ 0.08,  1.32, -0.02, 0.30],
      [-0.04,  2.70,  0.04, 0.24],
      [-0.18,  4.10,  0.06, 0.19],
      [-0.24,  5.50,  0.02, 0.12],
      [-0.14,  6.78, -0.02, 0.06],
    ],
    branches: [
      // Lower parasol tier (gracefully arched wide-spreading branches)
      { pts: [[-0.06, 2.90, 0.04, 0.17], [-1.02, 3.55, 0.58, 0.11], [-2.18, 4.18, 1.08, 0.05]], sway0: 0.46, sway1: 0.94 },
      { pts: [[-0.10, 3.25, 0.04, 0.17], [0.98, 3.82, 0.52, 0.11], [2.05, 4.35, 0.96, 0.05]], sway0: 0.48, sway1: 0.94 },
      { pts: [[-0.12, 3.48, 0.04, 0.16], [0.08, 4.08, -1.12, 0.10], [0.22, 4.62, -2.08, 0.05]], sway0: 0.50, sway1: 0.96 },
      // Upper parasol tier (high rising crown arms)
      { pts: [[-0.21, 5.05, 0.04, 0.14], [-0.90, 5.82, -0.46, 0.09], [-1.52, 6.48, -0.86, 0.04]], sway0: 0.72, sway1: 1.06 },
      { pts: [[-0.22, 5.20, 0.03, 0.14], [0.60, 5.95, -0.24, 0.09], [1.28, 6.56, -0.40, 0.04]], sway0: 0.74, sway1: 1.08 },
      { pts: [[-0.21, 5.45, 0.03, 0.12], [-0.14, 6.24, 0.72, 0.07], [-0.08, 6.82, 1.25, 0.04]], sway0: 0.78, sway1: 1.10 },
    ],
    clouds: [
      // Upper parasol tier (slender airy crown)
      { x: -0.14, y: 7.52, z:  0.00, rx: 1.98, ry: 1.28, rz: 1.88, cards: 66, cardSize: 0.64 },
      { x: -1.42, y: 6.72, z: -0.78, rx: 1.42, ry: 0.96, rz: 1.36, cards: 46, cardSize: 0.58 },
      { x:  1.24, y: 6.76, z: -0.34, rx: 1.38, ry: 0.94, rz: 1.32, cards: 44, cardSize: 0.58 },
      { x: -0.08, y: 6.90, z:  1.16, rx: 1.32, ry: 0.90, rz: 1.28, cards: 42, cardSize: 0.56 },
      // Lower parasol tier (broad horizontal floating wings with clear visual tier gap)
      { x: -2.18, y: 4.55, z:  1.05, rx: 1.66, ry: 0.92, rz: 1.52, cards: 52, cardSize: 0.58 },
      { x:  2.02, y: 4.66, z:  0.92, rx: 1.64, ry: 0.90, rz: 1.50, cards: 52, cardSize: 0.58 },
      { x:  0.22, y: 4.82, z: -2.02, rx: 1.68, ry: 0.94, rz: 1.52, cards: 52, cardSize: 0.58 },
    ],
  });

  return [variantA, variantB, variantC];
}

// ---------------------------------------------------------------------------------- terrain seating & clearance
function crownClearance(terrain, variant, x, y, z, yaw, s) {
  const c = Math.cos(yaw), sn = Math.sin(yaw);
  let minC = 1e9;
  for (let si = variant.trunkSlabsCount; si < variant.slabs.length; si++) {
    const [lx, lz, r, y0] = variant.slabs[si];
    const d = r * 0.82;
    for (let k = 0; k < 5; k++) {
      const ox = k === 1 ? d : k === 2 ? -d : 0;
      const oz = k === 3 ? d : k === 4 ? -d : 0;
      const wx = ((lx + ox) * c + (lz + oz) * sn) * s + x;
      const wz = (-(lx + ox) * sn + (lz + oz) * c) * s + z;
      const clr = (y + y0 * s) - terrain.heightAt(wx, wz);
      if (clr < minC) minC = clr;
    }
  }
  return minC;
}

function seatTree(terrain, variant, x, oldY, z, oldYaw, s) {
  if (!terrain) return { x, y: oldY, z, yaw: oldYaw, s, minClearance: 3.0, footGap: -0.5, slope: 0 };

  const gh = terrain.heightAt(x, z);
  const rFoot = 0.85 * s;
  let hMin = gh, hMax = gh;
  for (let k = 0; k < 8; k++) {
    const ang = k * (Math.PI / 4);
    const hk = terrain.heightAt(x + Math.cos(ang) * rFoot, z + Math.sin(ang) * rFoot);
    if (hk < hMin) hMin = hk;
    if (hk > hMax) hMax = hk;
  }
  const gx = (terrain.heightAt(x + 2, z) - terrain.heightAt(x - 2, z)) * 0.25;
  const gz = (terrain.heightAt(x, z + 2) - terrain.heightAt(x, z - 2)) * 0.25;
  const slope = Math.hypot(gx, gz);

  // Trunk root skirt extends down to local y = -0.88 (world y - 0.88*s).
  // Seat root flare snugly into the downhill side of steep slopes without burying flat trees.
  const downhillDrop = gh - hMin;
  const sink = Math.min(0.42 * s, Math.max(0.08 * s, downhillDrop * 0.55 + 0.06 * s));
  let y = gh - sink;

  // Steer leaning crowns gracefully away from rising slopes so lowest leaves stay comfortably airborne
  const leanLen = Math.hypot(variant.leanX, variant.leanZ);
  const ldx = leanLen > 0.05 ? variant.leanX / leanLen : -1;
  const ldz = leanLen > 0.05 ? variant.leanZ / leanLen : 0;
  const uphillOf = (yaw) => {
    const c = Math.cos(yaw), sn = Math.sin(yaw);
    const wx = ldx * c + ldz * sn;
    const wz = -ldx * sn + ldz * c;
    return gx * wx + gz * wz;
  };

  let bestYaw = oldYaw;
  let bestClr = crownClearance(terrain, variant, x, y, z, oldYaw, s);
  if (uphillOf(oldYaw) > 0.06 || bestClr < 2.2) {
    let bestScore = -1e9;
    for (let deg = -180; deg <= 175; deg += 5) {
      const cand = oldYaw + deg * (Math.PI / 180);
      const clr = crownClearance(terrain, variant, x, y, z, cand, s);
      const up = uphillOf(cand);
      const turnPenalty = Math.abs(deg) * 0.008;
      const score = Math.min(clr, 3.6) * 2.4 - Math.max(0, up - 0.02) * 8.0 - turnPenalty;
      if (score > bestScore) {
        bestScore = score;
        bestYaw = cand;
        bestClr = clr;
      }
    }
  }

  // Safety guard for extreme cliff-edge slopes: gently lift only within underground skirt margin
  if (bestClr < 1.55) {
    const maxSafeY = hMin + 0.62 * s; // keeps root skirt bottom (y - 0.88*s) at least 0.26*s underground
    const lift = Math.min(1.65 - bestClr, Math.max(0, maxSafeY - y));
    y += lift;
    bestClr += lift;
  }

  // Downhill root-skirt bottom minus lowest terrain around trunk foot (negative = firmly embedded)
  const footGap = (y - 0.88 * s) - hMin;
  return { x, y, z, yaw: bestYaw, s, minClearance: bestClr, footGap, slope };
}

// ---------------------------------------------------------------------------------- shared GLSL wind helper
const TREE_SWAY_GLSL = /* glsl */`
vec3 treeMacroWind(vec3 foot, vec3 worldP, float swayW, float treePhase, float time, out float gust) {
  gust = windGust(foot.xz, time);
  vec3 wd = vec3(uWind.x, 0.0, uWind.y);
  vec3 wp = vec3(-wd.z, 0.0, wd.x);
  float ph = dot(foot.xz, vec2(0.31, 0.19)) + treePhase * 6.28318;
  float sway = (0.09 + 0.34 * gust) * (0.62 + 0.38 * sin(time * 1.65 + ph)) * swayW * uWind.z;
  float crossSway = sin(time * 1.15 + ph * 1.6) * (0.08 + 0.09 * gust) * swayW * uWind.z;
  vec3 disp = wd * sway + wp * crossSway;
  // Broom slipstream thrashes branches and crown
  vec4 wk = wakeAt(worldP.xz);
  disp.xz += wk.xy * 0.42 * swayW;
  disp.y += min(wk.z, 1.0) * 0.14 * swayW;
  return disp;
}
`;

// ---------------------------------------------------------------------------------- bark shaders
const BARK_VERT = /* glsl */`
precision highp float;
attribute vec2 aWind;        // x = sway weight, y = bark AO
attribute vec4 iTree;        // x = foliage hue, y = blossom weight, z = bark/blossom tint, w = phase
uniform float uTime;
${NOISE_TEX}
${WIND}
${TREE_SWAY_GLSL}
varying vec3 vWorld;
varying vec3 vN;
varying vec2 vUv;
varying vec4 vInfo;          // x = height above root, y = bark AO, z = bark tint, w = gust
void main() {
  mat4 M = modelMatrix * instanceMatrix;
  vec3 foot = M[3].xyz;
  vec4 wp = M * vec4(position, 1.0);
  float gust = 0.0;
  wp.xyz += treeMacroWind(foot, wp.xyz, aWind.x, iTree.w, uTime, gust);
  vWorld = wp.xyz;
  mat3 R = mat3(M);
  vN = normalize(R * normal);
  vUv = uv;
  vInfo = vec4(wp.y - foot.y, aWind.y, iTree.z, gust);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const BARK_FRAG = /* glsl */`
precision highp float;
uniform float uTime;
uniform sampler2D tBark;
varying vec3 vWorld;
varying vec3 vN;
varying vec2 vUv;
varying vec4 vInfo;
${NOISE}
${NOISE_TEX}
${ATMOSPHERE}
${CLOUD_SHADOW}
${TERRAIN_LOOKUP}
${SHADOW}
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uCamPos - vWorld);

  // Warm Ghibli chestnut / ash-oak bark with subtle per-tree warmth variation (never muddy/black)
  vec3 barkTex = texture(tBark, vUv).rgb;
  vec3 warmChestnut = vec3(1.12, 0.96, 0.84);
  vec3 paleAshOak   = vec3(1.06, 1.02, 0.95);
  vec3 alb = barkTex * mix(warmChestnut, paleAshOak, vInfo.z);

  // Subtle upward-facing meadow moss softly climbing the trunk base & root flare
  float mossNoise = ntex(vWorld.xz * 3.8 + vWorld.y * 2.2).r;
  float mossMask = (1.0 - smoothstep(0.05, 1.25, vInfo.x)) * smoothstep(0.28, 0.72, mossNoise + N.y * 0.35) * (1.0 - uWeather.x * 0.75);
  alb = mix(alb, vec3(0.16, 0.28, 0.085), mossMask * 0.58);

  // Soft snow dusting along upward-facing boughs and root ledges in winter
  float snowN = ntex(vWorld.xz * 2.5 + vWorld.y * 1.4).r;
  float barkSnow = uWeather.x * smoothstep(0.32, 0.76, N.y + (snowN - 0.5) * 0.25) * 0.85;
  alb = mix(alb, vec3(0.88, 0.93, 0.99), barkSnow);

  // Active light direction tracks afternoon sun -> low golden sunset -> poetic full moon at night
  vec3 sunsetDir = normalize(vec3(uSunDir.x, 0.18, uSunDir.z));
  vec3 lightDir = normalize(mix(mix(uSunDir, sunsetDir, uEnvFX.x), uMoonDir, uWeather.y));

  vec4 light = texture(uLightTex, worldUV(vWorld.xz));
  vec2 upSun = normalize(uSunDir.xz) * (3.2 + max(vInfo.x, 0.0) * 0.5);
  float bakedDay = max(texture(uLightTex, worldUV(vWorld.xz + upSun)).r, smoothstep(2.5, 9.0, vInfo.x) * light.r);
  float baked = mix(bakedDay, 0.58 + 0.42 * bakedDay, uWeather.y);
  float sunVis = baked * cloudShadow(vWorld.xz, uTime) * riderShadow(vWorld);

  float ndl = dot(N, lightDir);
  float dif = saturate(ndl * 0.72 + 0.28);
  // Warm painterly shadow tint (soft plum/blue-brown instead of dull charcoal)
  float footAO = mix(0.68, 1.0, smoothstep(-0.15, 1.35, vInfo.x)) * vInfo.y;
  vec3 amb = mix(uAmbGround * vec3(1.12, 1.08, 0.96), uAmbSky * vec3(1.04, 1.08, 1.15), N.y * 0.5 + 0.5) * footAO * 1.24;
  // Sunlit meadow bounce warming the underside of boughs
  amb += uSunColor * vec3(0.16, 0.22, 0.08) * 0.26 * saturate(0.65 - N.y * 0.65) * light.g * footAO * (1.0 - uWeather.y * 0.6);

  vec3 col = alb * (uSunColor * dif * sunVis * 0.88 + amb);
  // Subtle rim catchlight at sunset & moonlit nights so trunks stay crisp and dimensional
  float rim = pow(1.0 - saturate(dot(N, V)), 2.8) * saturate(dot(N, lightDir) * 0.5 + 0.5);
  vec3 rimTint = mix(vec3(0.95, 0.82, 0.58) * 0.16, vec3(0.45, 0.64, 1.0) * 0.34, uWeather.y);
  rimTint = mix(rimTint, vec3(1.15, 0.58, 0.25) * 0.36, uEnvFX.x);
  col += alb * rimTint * rim * (0.4 + 0.6 * sunVis);

  col = applyAtmosphere(col, vWorld);
  gl_FragColor = vec4(col, 1.0);
}
`;

// ---------------------------------------------------------------------------------- Ghibli foliage shaders
const FOLIAGE_VERT = /* glsl */`
precision highp float;
attribute vec4 aCorner;      // xy = billboard local offset (m), z = roll angle, w = <0 core / 0 green / >0 blossom slot
attribute vec4 aLeafInfo;    // x = radial AO, y = normalized crown height, z = card flutter phase, w = sway weight
attribute vec4 iTree;        // x = green palette hue, y = tree blossom strength, z = blossom/warmth tone, w = tree phase
uniform float uTime;
uniform vec3 uCamPos;
${NOISE_TEX}
${WIND}
${TREE_SWAY_GLSL}
varying vec3 vWorld;
varying vec3 vN;             // painterly spherical crown normal (+ gentle per-card dome)
varying vec3 vGeomN;         // geometric normal for soft inner-core silhouette break-up
varying vec2 vUv;
varying vec2 vLocal;         // -1..1 card coords (0,0 on core)
varying vec4 vMeta;          // x = radial AO, y = crown height 0..1, z = blossom flag, w = isCore (1 core, 0 card)
varying vec4 vTree;          // x = green hue, y = blossom tone, z = gust, w = height above foot

void main() {
  mat4 M = modelMatrix * instanceMatrix;
  vec3 foot = M[3].xyz;
  // Uniform instance scale extracted from first column of M
  float instScale = length(M[0].xyz);
  vec3 worldCenter = (M * vec4(position, 1.0)).xyz;
  float gust = 0.0;
  vec3 swayDisp = treeMacroWind(foot, worldCenter, aLeafInfo.w, iTree.w, uTime, gust);
  worldCenter += swayDisp;

  float isCore = aCorner.w < -0.5 ? 1.0 : 0.0;
  mat3 R = mat3(M);
  vec3 sphN = normalize(R * normal);

  vec3 wp = worldCenter;
  vec2 uvOut = uv;
  vec2 localCoord = vec2(0.0);
  float isBlossom = 0.0;

  if (isCore < 0.5) {
    // Independent lively leaf-cluster flutter in wind gusts & broom slipstream
    vec4 wk = wakeAt(worldCenter.xz);
    float fltAmp = (0.022 + 0.068 * gust + 0.14 * min(wk.z, 1.0)) * instScale;
    float ph = aLeafInfo.z + uTime * (4.6 + 2.4 * gust);
    vec3 flutter = vec3(
      sin(ph + worldCenter.x * 1.9),
      sin(ph * 1.27 + worldCenter.z * 2.1) * 0.65,
      cos(ph * 0.91 + worldCenter.y * 1.7)
    );
    worldCenter += flutter * fltAmp;

    // Soft camera-aligned leaf-cluster card so no thin edge / cross-card seam ever shows from any angle
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp    = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 toCam    = normalize(uCamPos - worldCenter);

    float roll = aCorner.z + sin(uTime * (2.6 + gust * 2.2) + aLeafInfo.z) * (0.045 + 0.08 * gust + 0.16 * min(wk.z, 1.0));
    float cr = cos(roll), sr = sin(roll);
    vec2 off = vec2(aCorner.x * cr - aCorner.y * sr, aCorner.x * sr + aCorner.y * cr) * instScale;
    localCoord = sign(aCorner.xy);

    // Push outer leaf cards gently toward camera by ~24% of radius to prevent branch/card plane intersections
    float cardRad = max(abs(aCorner.x), abs(aCorner.y)) * instScale;
    float popOut = cardRad * (0.16 + 0.18 * aLeafInfo.x);
    wp = worldCenter + camRight * off.x + camUp * off.y + toCam * popOut;

    // Add gentle per-card dome curvature on top of spherical crown normal for plush hand-painted volume
    vec3 localDome = camRight * localCoord.x + camUp * localCoord.y;
    sphN = normalize(sphN + localDome * 0.22);

    // Switch designated upper/outer cards on blossom trees to the 5-petal blossom quadrant (1, 1)
    if (iTree.y > 0.5 && aCorner.w > 0.35) {
      isBlossom = 1.0;
      // Remap cell UV into bottom-right quadrant [0.508..0.992, 0.508..0.992]
      vec2 sub = clamp((fract(uv * 2.0) - 0.016) / 0.968, 0.0, 1.0);
      uvOut = vec2(0.508, 0.508) + sub * 0.484;
    }
  } else {
    // Inner core gets slight dappled breathe with gusts
    wp = worldCenter;
  }

  vWorld = wp;
  vN = sphN;
  vGeomN = normalize(R * normal);
  vUv = uvOut;
  vLocal = localCoord;
  vMeta = vec4(aLeafInfo.x, aLeafInfo.y, isBlossom, isCore);
  vTree = vec4(iTree.x, iTree.z, gust, wp.y - foot.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`;

const FOLIAGE_FRAG = /* glsl */`
precision highp float;
uniform float uTime;
uniform sampler2D tLeaf;
varying vec3 vWorld;
varying vec3 vN;
varying vec3 vGeomN;
varying vec2 vUv;
varying vec2 vLocal;
varying vec4 vMeta;          // x = radial AO, y = crown height, z = blossom, w = isCore
varying vec4 vTree;          // x = green hue, y = blossom tone, z = gust, w = height above foot
${NOISE}
${NOISE_TEX}
${ATMOSPHERE}
${CLOUD_SHADOW}
${TERRAIN_LOOKUP}
${SHADOW}

void main() {
  vec3 V = normalize(uCamPos - vWorld);
  vec3 N = normalize(vN);
  float isCore = vMeta.w;
  float isBlossom = vMeta.z;

  float alpha = 1.0;
  float leafLuma = 0.62;
  float tipGlow = 0.30;
  float detailB = 0.45;

  if (isCore > 0.5) {
    // Soft inner foliage shadow core: dapple-clip its silhouette edge so no smooth sphere ever peeks out
    float ndv = abs(dot(normalize(vGeomN), V));
    float dn = ntex(vWorld.xz * 4.5 + vWorld.y * 3.8).r;
    float edge = smoothstep(0.14, 0.46, ndv) + (dn - 0.5) * 0.52;
    if (edge < 0.36) discard;
    alpha = clamp((edge - 0.36) / 0.24, 0.0, 1.0);
    leafLuma = 0.46 + 0.18 * dn;
    tipGlow = 0.18;
    detailB = dn;
  } else {
    vec4 tex = texture(tLeaf, vUv);
    // Preserve silhouette fullness at distance (compensate mipmap alpha averaging)
    float dist = distance(uCamPos, vWorld);
    float mipBoost = 1.0 + smoothstep(28.0, 260.0, dist) * 0.42;
    float rawA = tex.a * mipBoost;
    float cutoff = 0.36;
    if (rawA < cutoff) discard;
    float fw = max(fwidth(rawA) * 1.15, 0.04);
    alpha = clamp((rawA - cutoff) / max(fw * 1.6, 0.16), 0.0, 1.0);
    leafLuma = tex.r;
    tipGlow = tex.g;
    detailB = tex.b;
  }

  // ---- Active directional light: afternoon sun -> low warm sunset -> full moon at night
  vec3 sunsetDir = normalize(vec3(uSunDir.x, 0.16, uSunDir.z));
  vec3 lightDir = normalize(mix(mix(uSunDir, sunsetDir, uEnvFX.x), uMoonDir, uWeather.y));

  vec4 light = texture(uLightTex, worldUV(vWorld.xz));
  vec2 upSun = normalize(uSunDir.xz) * (3.6 + max(vTree.w, 0.0) * 0.55);
  float bakedDay = max(texture(uLightTex, worldUV(vWorld.xz + upSun)).r, smoothstep(3.0, 10.5, vTree.w) * light.r);
  // Prevent daytime mountain shadows from blacking out moonlit canopies at night
  float baked = mix(bakedDay, 0.56 + 0.44 * bakedDay, uWeather.y);
  float sunVis = baked * cloudShadow(vWorld.xz, uTime) * riderShadow(vWorld);

  float ndl = dot(N, lightDir);
  // Subtle painterly brushwork modulation breaks up smooth spherical gradients into lively leaf clusters
  float brush = (leafLuma - 0.72) * 0.38 + (tipGlow - 0.5) * 0.16;
  float litRaw = ndl * 0.76 + 0.24 + brush + (vMeta.y - 0.45) * 0.16;
  float litShade = smoothstep(-0.28, 0.78, litRaw);
  float litSun = smoothstep(-0.18, 0.72, litRaw) * sunVis;
  // Slightly step-softened Ghibli color ramp (clean shadow / mid / sunlit value planes)
  float ghibliMid = smoothstep(0.10, 0.58, litShade * 0.42 + litSun * 0.68);
  float ghibliHi  = smoothstep(0.46, 0.94, litSun * (0.72 + 0.35 * tipGlow) + vMeta.y * 0.14);

  // ---- 3-band Ghibli painterly foliage palette (linear space, rich gouache saturation with zero sun blowout)
  float h = vTree.x;
  vec3 shadowA = vec3(0.048, 0.165, 0.145); // clean airy cool-teal shadow
  vec3 midA    = vec3(0.125, 0.315, 0.072); // vivid fresh meadow emerald
  vec3 sunA    = vec3(0.275, 0.435, 0.076); // rich sunlit yellow-green (no chalky washout)

  vec3 shadowB = vec3(0.062, 0.175, 0.122); // warm sage-teal shadow
  vec3 midB    = vec3(0.172, 0.340, 0.068); // warm spring-sun leaf green
  vec3 sunB    = vec3(0.350, 0.455, 0.088); // luminous golden-chartreuse tips

  vec3 shadowC = vec3(0.040, 0.148, 0.158); // deep breezy coastal pine-teal shadow
  vec3 midC    = vec3(0.095, 0.275, 0.105); // rich cool jade-emerald
  vec3 sunC    = vec3(0.205, 0.390, 0.115); // crisp sea-breeze sunlit green

  vec3 cShd, cMid, cSun;
  if (h < 0.5) {
    float f = h * 2.0;
    cShd = mix(shadowA, shadowB, f);
    cMid = mix(midA, midB, f);
    cSun = mix(sunA, sunB, f);
  } else {
    float f = (h - 0.5) * 2.0;
    cShd = mix(shadowB, shadowC, f);
    cMid = mix(midB, midC, f);
    cSun = mix(sunB, sunC, f);
  }

  // On snowy days & moonlit nights, calm the sunny lime-yellow highlight into cool winter pine-teal
  // so moonlight never turns a snow-night canopy neon daytime yellow-green!
  float coolPalette = saturate(uWeather.y * 0.92 + uWeather.x * 0.55);
  cSun = mix(cSun, mix(cMid, vec3(0.105, 0.245, 0.225), 0.65), coolPalette);
  cMid = mix(cMid, vec3(0.068, 0.195, 0.190), uWeather.y * 0.60 + uWeather.x * 0.22);

  vec3 alb = mix(cShd, cMid, ghibliMid);
  alb = mix(alb, cSun, ghibliHi);
  // Fine painted leaf-by-leaf depth contrast inside each cluster
  alb *= mix(0.76, 1.16, smoothstep(0.45, 0.98, leafLuma));
  // Soft inner core stays gently shaded as cool interior canopy depth
  alb = mix(alb, cShd * 0.92 + cMid * 0.22, isCore * 0.72);

  // ---- Delicate pink-white / cream-blossom canopy clusters (echoing the cosmos meadow without ACES blowout)
  if (isBlossom > 0.5) {
    float bTone = vTree.y;
    vec3 bShd = mix(vec3(0.32, 0.16, 0.29), vec3(0.34, 0.26, 0.34), bTone);
    vec3 bMid = mix(vec3(0.62, 0.29, 0.42), vec3(0.66, 0.48, 0.50), bTone);
    vec3 bSun = mix(vec3(0.74, 0.48, 0.58), vec3(0.78, 0.66, 0.65), bTone);
    vec3 bCol = mix(bShd, bMid, ghibliMid);
    bCol = mix(bCol, bSun, ghibliHi * 0.80 + tipGlow * 0.14);
    // Warm honey-gold flower stamen hearts
    float stamen = smoothstep(0.42, 0.82, detailB);
    bCol = mix(bCol, vec3(0.86, 0.58, 0.14), stamen * 0.82);
    alb = bCol * mix(0.84, 1.06, smoothstep(0.60, 1.0, leafLuma));
  }

  // ---- Fluffy winter snow blankets settling naturally over canopy domes & shoulders (snow & snow_night)
  float snowK = uWeather.x;
  float canopySnow = 0.0;
  if (snowK > 0.005) {
    float sn = ntex(vWorld.xz * 1.45 + vWorld.y * 0.85).r;
    float topCap = smoothstep(-0.04, 0.56, N.y + (vMeta.y - 0.42) * 0.48 + (sn - 0.5) * 0.28);
    // Keep cool winter pine undersides peeking out so snow trees feel layered, never solid white balls
    canopySnow = snowK * topCap * mix(0.94, 0.50, isCore) * (0.80 + 0.20 * tipGlow);
    vec3 snowCol = mix(vec3(0.76, 0.85, 0.96), vec3(0.94, 0.97, 1.00), smoothstep(0.25, 0.85, leafLuma * 0.6 + sn * 0.4));
    alb = mix(alb, snowCol, canopySnow * 0.93);
  }

  // ---- Lighting integration: directional + airy sky/meadow bounce + subsurface translucency
  float ao = mix(0.64, 1.0, vMeta.x);
  float wrapDif = saturate(ndl * 0.52 + 0.48);
  vec3 ambSky = uAmbSky * mix(vec3(1.02, 1.08, 1.16), vec3(1.18, 1.24, 1.38), uWeather.y);
  vec3 ambGnd = uAmbGround * mix(vec3(1.08, 1.14, 0.96), vec3(1.12, 1.20, 1.35), uWeather.y);
  vec3 amb = mix(ambGnd, ambSky, N.y * 0.5 + 0.5) * ao * mix(1.18, 1.42, uWeather.y);

  // Warm meadow bounce reflected gently into underside leaves
  amb += uSunColor * vec3(0.18, 0.26, 0.09) * 0.28 * saturate(0.62 - N.y * 0.62) * light.g * ao * (1.0 - uWeather.y * 0.7) * (1.0 - canopySnow * 0.7);

  vec3 col = alb * (uSunColor * wrapDif * sunVis * mix(0.84, 0.72, isCore) + amb);

  // Subsurface translucency & rim backlight: golden-lime sunlight pouring through thin outer leaves,
  // fiery apricot-gold glow at sunset, and luminous silver-blue moonlight rim on starry/snowy nights!
  float backView = pow(saturate(dot(V, -lightDir) * 0.5 + 0.5), 2.4);
  float edgeRim = pow(1.0 - saturate(abs(dot(N, V))), 2.1);
  float outerMask = smoothstep(0.45, 0.95, vMeta.x) * (1.0 - isCore * 0.85);
  vec3 sssTint = isBlossom > 0.5
    ? vec3(1.00, 0.76, 0.84)
    : mix(vec3(0.56, 0.82, 0.16), vec3(0.76, 0.86, 0.98), canopySnow * 0.85);

  // Daylight & sunset translucent sun-bleed
  float dayMask = 1.0 - uWeather.y;
  float sssPower = (0.14 + 0.58 * backView + 0.28 * edgeRim * saturate(ndl * 0.5 + 0.5)) * outerMask * sunVis * dayMask;
  col += alb * uSunColor * sssTint * sssPower * mix(1.0, 1.38, uEnvFX.x);

  // Extra sunset warm peach-gold rim light along sunlit cloud edges
  if (uEnvFX.x > 0.01) {
    float sunsetEdge = smoothstep(0.08, 0.82, ndl * 0.65 + 0.35) * (0.40 + 0.60 * edgeRim) * outerMask * sunVis;
    col += mix(vec3(1.32, 0.60, 0.22), vec3(1.28, 0.78, 0.65), isBlossom) * alb * sunsetEdge * 0.68 * uEnvFX.x;
  }

  // Serene moonlit silver-azure contour glow & subtle aurora shimmer at night (keeps night trees airy, never black)
  if (uWeather.y > 0.01) {
    float moonRim = (0.28 + 0.72 * edgeRim) * saturate(ndl * 0.55 + 0.55) * outerMask;
    vec3 moonGlow = mix(vec3(0.32, 0.56, 0.96), vec3(0.68, 0.82, 1.05), max(canopySnow, isBlossom * 0.6));
    col += (alb * 0.85 + vec3(0.03, 0.06, 0.10)) * moonGlow * moonRim * 0.58 * uWeather.y;
    // Gentle aurora emerald tint kissing snow-topped north-facing crowns on snowy nights
    if (uEnvFX.y > 0.05) {
      float aur = smoothstep(0.1, 0.75, N.y) * smoothstep(0.2, 0.9, -N.z * 0.5 + 0.5) * uEnvFX.y * (0.45 + 0.55 * canopySnow);
      col += vec3(0.04, 0.20, 0.18) * alb * aur * 0.75;
    }
  }

  col = applyAtmosphere(col, vWorld);
  gl_FragColor = vec4(col, alpha);
}
`;

// ---------------------------------------------------------------------------------- public builder
/**
 * Build instanced Ghibli trees for all placements in props.json.tree, seating each tree cleanly on
 * the terrain, registering collision discs via `addDisc`, and returning spatial batches for Props.
 */
export function buildGhibliTrees(list, terrain, addDisc) {
  const group = new THREE.Group();
  group.name = 'ghibli-trees';
  const batches = [];
  const diagnostics = [];

  const leafAtlas = createLeafClusterAtlas();
  const barkTex = createBarkTexture();
  const variants = createVariants();

  const sharedUniforms = shared(
    ...SKY_UNIFORMS,
    'uTime', 'uLightTex', 'uHeightTex', 'uSplatTex', 'uWorld',
    'uNoiseTex', 'uWind', 'uWakeTex', 'uWake',
    'uShadowTex', 'uShadowMat', 'uShadowOn',
  );

  const barkMat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms, tBark: { value: barkTex } },
    vertexShader: BARK_VERT,
    fragmentShader: BARK_FRAG,
  });

  const foliageMat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms, tLeaf: { value: leafAtlas } },
    vertexShader: FOLIAGE_VERT,
    fragmentShader: FOLIAGE_FRAG,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    transparent: false,
    depthWrite: true,
  });

  // Group placements by (spatial cell, variant index) for tight culling and minimal draw calls
  const buckets = new Map();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const sc = new THREE.Vector3();

  for (let idx = 0; idx < list.length; idx++) {
    const [rx, ry, rz, ryaw, rs] = list[idx];
    const hVar = hashCoord(rx, rz, 17);
    const hCol = hashCoord(rx, rz, 53);
    const hBlossom = hashCoord(rx + idx * 7.13, rz - idx * 11.71, 313);
    const hTone = hashCoord(rx, rz, 149);
    const hPhase = hashCoord(rx, rz, 211);

    // Deterministic silhouette selection (~40% broadleaf A, ~30% windswept B, ~30% tiered C)
    // On steep slopes (>18 deg), gently favor the higher-clearance broadleaf/tiered silhouettes
    let varIdx = hVar < 0.40 ? 0 : hVar < 0.70 ? 1 : 2;
    let variant = variants[varIdx];
    let seated = seatTree(terrain, variant, rx, ry, rz, ryaw, rs);
    if (seated.slope > 0.34 && varIdx === 1 && seated.minClearance < 1.8) {
      varIdx = 2;
      variant = variants[varIdx];
      seated = seatTree(terrain, variant, rx, ry, rz, ryaw, rs);
    }

    // ~24% of trees across the island bloom with soft pink-white / cream meadow blossoms
    const isBlossom = hBlossom < variant.blossomChance ? 1.0 : 0.0;

    // Slight natural height/width organic variation (kept subtle so collision slabs stay exact)
    const s = seated.s;
    const { x, y, z, yaw } = seated;
    q.setFromAxisAngle(up, yaw);
    const matrix = new THREE.Matrix4().compose(p.set(x, y, z), q, sc.set(s, s, s));

    const bx = Math.floor(x / BATCH_SIZE);
    const bz = Math.floor(z / BATCH_SIZE);
    const key = `${bx},${bz}:${varIdx}`;
    let bucket = buckets.get(key);
    if (!bucket) buckets.set(key, (bucket = { varIdx, items: [] }));
    bucket.items.push({ matrix, attrs: [hCol, isBlossom, hTone, hPhase] });

    // Register collision discs matching the new trunk & canopy clouds
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    for (let si = 0; si < variant.slabs.length; si++) {
      const [lx, lz, r, y0, y1] = variant.slabs[si];
      const isCrown = si >= variant.trunkSlabsCount;
      addDisc({
        x: (lx * cs + lz * sn) * s + x,
        z: (-lx * sn + lz * cs) * s + z,
        r: r * s * (isCrown ? 0.62 : 0.95),
        y0: y + y0 * s,
        y1: y + y1 * s,
      });
    }

    diagnostics.push({
      index: idx,
      variant: variant.id,
      blossom: isBlossom > 0.5,
      x: +x.toFixed(2),
      y: +y.toFixed(2),
      z: +z.toFixed(2),
      yaw: +yaw.toFixed(3),
      scale: +s.toFixed(3),
      slopeDeg: +(Math.atan(seated.slope) * 180 / Math.PI).toFixed(1),
      minClearance: +seated.minClearance.toFixed(2),
      footGap: +seated.footGap.toFixed(2),
    });
  }

  const shareGeo = (src, instAttr) => {
    const g = new THREE.BufferGeometry();
    for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    if (src.index) g.setIndex(src.index);
    g.boundingBox = src.boundingBox;
    g.boundingSphere = src.boundingSphere;
    g.setAttribute('iTree', instAttr);
    return g;
  };

  for (const { varIdx, items } of buckets.values()) {
    const v = variants[varIdx];
    const n = items.length;
    const attrData = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      attrData.set(items[i].attrs, i * 4);
    }
    const instAttr = new THREE.InstancedBufferAttribute(attrData, 4);

    // Zero-copy shared vertex buffers per batch, each batch carrying its own per-instance iTree attribute
    const bGeo = shareGeo(v.barkGeo, instAttr);
    const bMesh = new THREE.InstancedMesh(bGeo, barkMat, n);

    const fGeo = shareGeo(v.foliageGeo, instAttr);
    const fMesh = new THREE.InstancedMesh(fGeo, foliageMat, n);

    for (let i = 0; i < n; i++) {
      bMesh.setMatrixAt(i, items[i].matrix);
      fMesh.setMatrixAt(i, items[i].matrix);
    }
    bMesh.instanceMatrix.needsUpdate = true;
    fMesh.instanceMatrix.needsUpdate = true;
    bMesh.computeBoundingSphere();
    fMesh.computeBoundingSphere();
    bMesh.boundingSphere.radius += WIND_MARGIN;
    fMesh.boundingSphere.radius += WIND_MARGIN + 1.4;

    bMesh.renderOrder = 54;
    fMesh.renderOrder = 56;
    group.add(bMesh, fMesh);
    batches.push({ mesh: bMesh, sphere: bMesh.boundingSphere, maxDist: MAX_DIST });
    batches.push({ mesh: fMesh, sphere: fMesh.boundingSphere, maxDist: MAX_DIST });
  }

  return { group, batches, diagnostics, count: list.length };
}
