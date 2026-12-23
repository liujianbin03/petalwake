// Unified stylized anime / Breath-of-the-Wild tree assets & shaders:
//   - 1024x1024 4x2 painterly foliage atlas (broadleaf A/B, pine needles, fir bough, cypress scale,
//     5-petal blossom, 5-lobed ember maple, mangrove glossy leaf) with 12-pass RGB edge dilation.
//   - 256x256x4 seamless DataArrayTexture bark library (chestnut/oak, coastal pine/fir, cherry/maple,
//     weathered mangrove).
//   - True 3D crossed curved leaf-cluster geometry with transferred spherical crown normals (zero
//     camera-facing billboards, zero seam flips on backfaces).
//   - Soft hidden interior cores broken up by grazing-angle noise to block sky pinholes cleanly.
//   - Optional 3D animated decor mesh (apples & warm glowing hanging paper lanterns).
//   - Shared GLSL wind sway + broom wake thrashing + 5 weather modes + optional town shadow sampling.
//   - Alpha-tested shadow depth materials for crisp dappled tree shadows in Town.bakeShadows().
import * as THREE from 'three';
import { shared } from '../core/ctx.js';
import { NOISE, NOISE_TEX, ATMOSPHERE, CLOUD_SHADOW, TERRAIN_LOOKUP, WIND, SHADOW, TOWN_SHADOW } from '../shaders/common.js';
import { SKY_UNIFORMS } from './sky.js';

// ---------------------------------------------------------------------------------- deterministic PRNG
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashCoord(x, z, salt = 0) {
  let h = Math.imul(Math.round(x * 13.37) ^ 0x9E3779B9, 0x85EBCA6B);
  h = Math.imul(h ^ Math.round(z * 17.73) ^ salt, 0xC2B2AE35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ---------------------------------------------------------------------------------- alpha-edge dilation
function dilateEdges(imgData, passes = 12) {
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
          if (cur[ni + 3] < 24) continue;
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
          nxt[i + 3] = 25;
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

// ---------------------------------------------------------------------------------- brush primitives
function drawOvateLeaf(ctx, x, y, len, wid, ang, luma, tipGlow, bump, alpha = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const grad = ctx.createLinearGradient(-len * 0.45, 0, len * 0.55, 0);
  const r0 = Math.round(Math.max(0, Math.min(255, luma * 0.78 * 255)));
  const r1 = Math.round(Math.max(0, Math.min(255, luma * 1.06 * 255)));
  const g0 = Math.round(Math.max(0, Math.min(255, tipGlow * 0.72 * 255)));
  const g1 = Math.round(Math.max(0, Math.min(255, Math.min(1, tipGlow * 1.15) * 255)));
  const b0 = Math.round(Math.max(0, Math.min(255, bump * 255)));
  grad.addColorStop(0, `rgba(${r0},${g0},${b0},${alpha})`);
  grad.addColorStop(0.62, `rgba(${r1},${g1},${b0},${alpha})`);
  grad.addColorStop(1, `rgba(${Math.min(255, r1 + 14)},${Math.min(255, g1 + 20)},${Math.min(255, b0 + 16)},${alpha})`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.50, 0);
  ctx.bezierCurveTo(-len * 0.22, -wid * 0.92, len * 0.24, -wid * 0.80, len * 0.56, 0);
  ctx.bezierCurveTo(len * 0.24, wid * 0.80, -len * 0.22, wid * 0.92, -len * 0.50, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(${Math.min(255, r1 + 26)},${Math.min(255, g1 + 24)},${Math.min(255, b0 + 22)},${alpha * 0.34})`;
  ctx.lineWidth = Math.max(1.0, wid * 0.13);
  ctx.beginPath();
  ctx.moveTo(-len * 0.36, 0);
  ctx.quadraticCurveTo(0, -wid * 0.08, len * 0.40, 0);
  ctx.stroke();
  ctx.restore();
}

function drawNeedle(ctx, x, y, len, wid, ang, luma, tipGlow, bump) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const r0 = Math.round(Math.max(0, Math.min(255, luma * 0.72 * 255)));
  const r1 = Math.round(Math.max(0, Math.min(255, luma * 1.12 * 255)));
  const g0 = Math.round(Math.max(0, Math.min(255, tipGlow * 0.55 * 255)));
  const g1 = Math.round(Math.max(0, Math.min(255, Math.min(1, tipGlow * 1.2) * 255)));
  const b0 = Math.round(Math.max(0, Math.min(255, bump * 255)));
  const grad = ctx.createLinearGradient(0, 0, len, 0);
  grad.addColorStop(0, `rgba(${r0},${g0},${b0},1.0)`);
  grad.addColorStop(0.7, `rgba(${r1},${g1},${b0},1.0)`);
  grad.addColorStop(1, `rgba(${Math.min(255, r1 + 18)},${Math.min(255, g1 + 22)},${Math.min(255, b0 + 18)},0.96)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -wid * 0.45);
  ctx.quadraticCurveTo(len * 0.48, -wid * 0.58, len, 0);
  ctx.quadraticCurveTo(len * 0.48, wid * 0.58, -len * 0.08, wid * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBlossom(ctx, x, y, rad, rot, luma) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    const pr = rad * (0.92 + (p % 2) * 0.12);
    const grad = ctx.createRadialGradient(pr * 0.42, 0, pr * 0.05, pr * 0.52, 0, pr * 0.58);
    const rHi = Math.round(Math.min(255, luma * 255));
    const rLo = Math.round(Math.min(255, luma * 0.80 * 255));
    grad.addColorStop(0, `rgba(${rHi},248,14,1.0)`);
    grad.addColorStop(0.72, `rgba(${rLo},214,10,1.0)`);
    grad.addColorStop(1, `rgba(${rLo},182,8,0.96)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(pr * 0.24, -pr * 0.48, pr * 0.84, -pr * 0.46, pr * 0.98, -pr * 0.10);
    ctx.quadraticCurveTo(pr * 0.86, 0, pr * 0.98, pr * 0.10);
    ctx.bezierCurveTo(pr * 0.84, pr * 0.46, pr * 0.24, pr * 0.48, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Honey-gold stamen core encoded in B channel (> 0.65)
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, rad * 0.28);
  core.addColorStop(0, 'rgba(244,196,255,1.0)');
  core.addColorStop(0.62, 'rgba(220,174,212,0.94)');
  core.addColorStop(1, 'rgba(215,170,20,0.0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMapleLeaf(ctx, x, y, rad, rot, luma, tipGlow, bump) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const grad = ctx.createRadialGradient(0, 0, rad * 0.08, 0, 0, rad);
  const r0 = Math.round(Math.max(0, Math.min(255, luma * 0.72 * 255)));
  const r1 = Math.round(Math.max(0, Math.min(255, luma * 1.08 * 255)));
  const g0 = Math.round(Math.max(0, Math.min(255, tipGlow * 0.55 * 255)));
  const g1 = Math.round(Math.max(0, Math.min(255, Math.min(1, tipGlow * 1.2) * 255)));
  const b0 = Math.round(Math.max(0, Math.min(255, bump * 255)));
  grad.addColorStop(0, `rgba(${r0},${g0},${b0},1.0)`);
  grad.addColorStop(0.65, `rgba(${r1},${g1},${b0},1.0)`);
  grad.addColorStop(1, `rgba(${Math.min(255, r1 + 16)},${Math.min(255, g1 + 24)},${Math.min(255, b0 + 14)},1.0)`);
  ctx.fillStyle = grad;

  // 5-lobed palmate Japanese maple silhouette
  const lobes = [
    [-Math.PI * 0.5, 1.00, 0.26],
    [-Math.PI * 0.22, 0.84, 0.22],
    [-Math.PI * 0.78, 0.84, 0.22],
    [Math.PI * 0.06, 0.58, 0.18],
    [Math.PI * 0.94, 0.58, 0.18],
  ];
  ctx.beginPath();
  ctx.moveTo(0, rad * 0.14);
  const sorted = lobes.slice().sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < sorted.length; i++) {
    const [ang, len, spread] = sorted[i];
    const tx = Math.cos(ang) * rad * len;
    const ty = Math.sin(ang) * rad * len;
    const lx = Math.cos(ang - spread) * rad * 0.34;
    const ly = Math.sin(ang - spread) * rad * 0.34;
    const rx = Math.cos(ang + spread) * rad * 0.34;
    const ry = Math.sin(ang + spread) * rad * 0.34;
    ctx.quadraticCurveTo(lx, ly, tx, ty);
    ctx.quadraticCurveTo(rx, ry, Math.cos(ang + spread * 1.4) * rad * 0.22, Math.sin(ang + spread * 1.4) * rad * 0.22);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------------- 1024x1024 4x2 foliage atlas
// Cells (col, row) with col in 0..3, row in 0..1:
//   0: broadleaf cluster A (dense rounded meadow oak/linden)
//   1: broadleaf cluster B (airy serrated orchard/apple spray)
//   2: coastal pine needle fans (radiating hand-painted pine tufts)
//   3: alpine fir tiered needle spray (dense pointed spruce bough fan)
//   4: cypress upward flame-scale tufts
//   5: cherry/hawthorn 5-petal blossom bouquet
//   6: 5-lobed ember maple cluster
//   7: mangrove glossy elliptical leaf bouquet
function cellRect(cell) {
  const col = cell & 3;
  const row = (cell >> 2) & 1;
  return {
    ox: col * 256,
    oy: row * 256,
    u0: col * 0.25 + 0.004,
    v0: row * 0.50 + 0.008,
    u1: (col + 1) * 0.25 - 0.004,
    v1: (row + 1) * 0.50 - 0.008,
  };
}

function createLeafAtlas() {
  const W = 1024, H = 512, Q = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, W, H);

  const clipCell = (cell) => {
    const { ox, oy } = cellRect(cell);
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 3, oy + 3, Q - 6, Q - 6);
    ctx.clip();
    return { cx: ox + Q * 0.5, cy: oy + Q * 0.5, ox, oy };
  };

  // Cells 0 & 1: Broadleaf clusters A & B (finer, richer painterly brush leaves — no paddle blobs)
  const broadConfigs = [
    { cell: 0, seed: 101, lobes: 7, count: 64, size: 0.72, widMul: 0.94 },
    { cell: 1, seed: 207, lobes: 8, count: 68, size: 0.68, widMul: 0.84 },
  ];
  for (const cfg of broadConfigs) {
    const rnd = mulberry32(cfg.seed);
    const { cx, cy } = clipCell(cfg.cell);
    // Plush dark interior bed
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + (rnd() - 0.5) * 0.55;
      const r = 4 + rnd() * 48;
      drawOvateLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, (34 + rnd() * 16) * cfg.size, (15 + rnd() * 7) * cfg.size * cfg.widMul, a + (rnd() - 0.5) * 0.85, 0.46 + rnd() * 0.16, 0.20 + rnd() * 0.20, 0.34 + rnd() * 0.2);
    }
    // Organic irregular sub-tufts
    for (let l = 0; l < cfg.lobes; l++) {
      const la = (l / cfg.lobes) * Math.PI * 2 + (rnd() - 0.5) * 0.52;
      const lr = 28 + rnd() * 34;
      const lcx = cx + Math.cos(la) * lr, lcy = cy + Math.sin(la) * lr;
      const subN = Math.round(cfg.count / cfg.lobes);
      for (let j = 0; j < subN; j++) {
        const a = la + (rnd() - 0.5) * 2.4;
        const r = 4 + rnd() * 36;
        const lx = lcx + Math.cos(a) * r, ly = lcy + Math.sin(a) * r;
        const dist = Math.hypot(lx - cx, ly - cy);
        if (dist > Q * 0.43) continue;
        const outer = Math.min(1, dist / (Q * 0.41));
        drawOvateLeaf(ctx, lx, ly, (25 + rnd() * 18) * cfg.size, (11.5 + rnd() * 6.0) * cfg.size * cfg.widMul, a + (rnd() - 0.5) * 0.65, 0.62 + outer * 0.28 + (rnd() - 0.5) * 0.12, 0.42 + outer * 0.48, 0.48 + outer * 0.38);
      }
    }
    // Fine serrated outer foliage tips
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + (rnd() - 0.5) * 0.36;
      const r = 56 + rnd() * 44;
      drawOvateLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, (19 + rnd() * 12) * cfg.size, (8.2 + rnd() * 4.2) * cfg.size * cfg.widMul, a + (rnd() - 0.5) * 0.55, 0.78 + rnd() * 0.22, 0.68 + rnd() * 0.32, 0.64 + rnd() * 0.32);
    }
    // Sunlit crown highlights
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2, r = rnd() * 42;
      drawOvateLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, (21 + rnd() * 11) * cfg.size, (9.5 + rnd() * 4.5) * cfg.size * cfg.widMul, a + (rnd() - 0.5) * 0.5, 0.86 + rnd() * 0.14, 0.82 + rnd() * 0.18, 0.78 + rnd() * 0.2);
    }
    ctx.restore();
  }

  // Cell 2: Coastal Pine — asymmetric layered feathery needle sprays (NO radial sea-urchin discs!)
  {
    const rnd = mulberry32(319);
    const { cx, cy } = clipCell(2);
    // Irregular plush interior foliage mass so canopies feel sculptural & never pinhole-thin
    for (let i = 0; i < 34; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.72) * 58;
      const bx = cx + Math.cos(a) * r * (0.95 + (rnd() - 0.5) * 0.25);
      const by = cy + Math.sin(a) * r * (0.88 + (rnd() - 0.5) * 0.25);
      const sprayA = a + (rnd() - 0.5) * 1.4;
      for (let m = 0; m < 4; m++) {
        drawNeedle(ctx, bx + (rnd() - 0.5) * 8, by + (rnd() - 0.5) * 8, 22 + rnd() * 16, 5.2 + rnd() * 2.8, sprayA + (m - 1.5) * 0.34, 0.44 + rnd() * 0.18, 0.20 + rnd() * 0.18, 0.34 + rnd() * 0.18);
      }
    }
    // 11 organic overlapping pine bough pads placed asymmetrically with sweeping curved short needles
    for (let p = 0; p < 11; p++) {
      const pa = rnd() * Math.PI * 2;
      const pr = 14 + rnd() * 64;
      const px = cx + Math.cos(pa) * pr;
      const py = cy + Math.sin(pa) * pr * 0.88;
      const boughAng = pa + (rnd() - 0.5) * 1.1;
      const distNorm = Math.min(1, pr / 82);
      const nNeedles = 9 + Math.floor(rnd() * 6);
      for (let n = 0; n < nNeedles; n++) {
        const u = n / (nNeedles - 1) - 0.5;
        const nx = px + Math.cos(boughAng + Math.PI * 0.5) * u * 16 + (rnd() - 0.5) * 10;
        const ny = py + Math.sin(boughAng + Math.PI * 0.5) * u * 16 + (rnd() - 0.5) * 10;
        if (Math.hypot(nx - cx, ny - cy) > Q * 0.40) continue;
        const na = boughAng + u * 1.15 + (rnd() - 0.5) * 0.45;
        const len = 18 + rnd() * 18;
        const wid = 4.2 + rnd() * 2.4;
        const luma = 0.58 + distNorm * 0.28 + (rnd() - 0.5) * 0.14;
        drawNeedle(ctx, nx, ny, len, wid, na, luma, 0.48 + distNorm * 0.42 + rnd() * 0.12, 0.52 + distNorm * 0.36);
      }
    }
    // Soft outer feathery pine tufts for an organic silhouette
    for (let i = 0; i < 38; i++) {
      const a = (i / 38) * Math.PI * 2 + (rnd() - 0.5) * 0.38;
      const r = 52 + rnd() * 38;
      const bx = cx + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      const dir = a + (rnd() - 0.5) * 0.9;
      for (let k = 0; k < 3; k++) {
        drawNeedle(ctx, bx, by, 16 + rnd() * 14, 3.8 + rnd() * 2.0, dir + (k - 1) * 0.42, 0.74 + rnd() * 0.22, 0.68 + rnd() * 0.30, 0.66 + rnd() * 0.30);
      }
    }
    ctx.restore();
  }

  // Cell 3: Alpine Fir / Spruce — crisp fine asymmetric drooping bough sprays
  {
    const rnd = mulberry32(421);
    const { cx, cy } = clipCell(3);
    for (let row = 0; row < 6; row++) {
      const ry = cy - 68 + row * 26 + (rnd() - 0.5) * 6;
      const span = 24 + row * 16;
      const nSub = 6 + row * 2;
      for (let k = 0; k < nSub; k++) {
        const u = nSub > 1 ? k / (nSub - 1) - 0.5 : 0;
        const bx = cx + u * span * 2.0 + (rnd() - 0.5) * 14;
        const by = ry + Math.abs(u) * 12 + (rnd() - 0.5) * 9;
        const baseAng = Math.PI * 0.5 + u * 1.55 + (rnd() - 0.5) * 0.35;
        for (let m = 0; m < 5; m++) {
          const ma = baseAng + (m / 4 - 0.5) * 1.05;
          const dist = Math.hypot(bx - cx, by - cy);
          const outer = Math.min(1, dist / 96);
          drawNeedle(ctx, bx, by, 20 + rnd() * 16, 4.6 + rnd() * 2.2, ma, 0.48 + outer * 0.36 + rnd() * 0.14, 0.34 + outer * 0.58, 0.40 + outer * 0.48);
        }
      }
    }
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2 + (rnd() - 0.5) * 0.32;
      const r = 40 + rnd() * 34;
      drawNeedle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 22 + rnd() * 14, 4.4 + rnd() * 2.2, a + (rnd() - 0.5) * 0.6, 0.72 + rnd() * 0.24, 0.64 + rnd() * 0.32, 0.60 + rnd() * 0.36);
    }
    ctx.restore();
  }

  // Cell 4: Cypress upward flame-scale tufts
  {
    const rnd = mulberry32(557);
    const { cx, cy } = clipCell(4);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const r = 8 + rnd() * 44;
      const ang = -Math.PI * 0.5 + (Math.cos(a)) * 0.42 + (rnd() - 0.5) * 0.24;
      drawOvateLeaf(ctx, cx + Math.cos(a) * r * 0.76, cy + Math.sin(a) * r * 1.05, 42 + rnd() * 20, 12 + rnd() * 6, ang, 0.52 + rnd() * 0.18, 0.30 + rnd() * 0.24, 0.42 + rnd() * 0.24);
    }
    for (let i = 0; i < 42; i++) {
      const t = rnd();
      const ang = -Math.PI * 0.5 + (rnd() - 0.5) * 0.72;
      const yOff = (t - 0.5) * 165;
      const maxX = Math.sin(t * Math.PI) * 68;
      const lx = cx + (rnd() - 0.5) * 2 * maxX;
      const ly = cy + yOff;
      const outer = Math.min(1, Math.abs(lx - cx) / Math.max(maxX, 12));
      drawOvateLeaf(ctx, lx, ly, 30 + rnd() * 18, 8.5 + rnd() * 4.5, ang, 0.66 + outer * 0.26 + rnd() * 0.1, 0.48 + outer * 0.46, 0.56 + outer * 0.38);
    }
    for (let i = 0; i < 16; i++) {
      const lx = cx + (rnd() - 0.5) * 48;
      const ly = cy - 45 - rnd() * 52;
      drawNeedle(ctx, lx, ly, 26 + rnd() * 14, 7 + rnd() * 3, -Math.PI * 0.5 + (rnd() - 0.5) * 0.5, 0.84 + rnd() * 0.16, 0.80 + rnd() * 0.2, 0.76 + rnd() * 0.22);
    }
    ctx.restore();
  }

  // Cell 5: Delicate 5-petal blossom bouquet
  {
    const rnd = mulberry32(433);
    const { cx, cy } = clipCell(5);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rnd() * 0.4;
      const r = 8 + rnd() * 48;
      drawBlossom(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 20 + rnd() * 9, rnd() * Math.PI * 2, 0.68 + rnd() * 0.16);
    }
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
      const r = 52 + rnd() * 38;
      drawBlossom(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 15 + rnd() * 8.5, rnd() * Math.PI * 2, 0.82 + rnd() * 0.16);
    }
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + rnd() * 0.5;
      const r = 6 + rnd() * 34;
      drawBlossom(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 17 + rnd() * 7.5, rnd() * Math.PI * 2, 0.92 + rnd() * 0.08);
    }
    ctx.restore();
  }

  // Cell 6: 5-lobed ember maple leaf cluster
  {
    const rnd = mulberry32(683);
    const { cx, cy } = clipCell(6);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + rnd() * 0.4;
      const r = 8 + rnd() * 44;
      drawMapleLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 32 + rnd() * 14, rnd() * Math.PI * 2, 0.54 + rnd() * 0.16, 0.25 + rnd() * 0.2, 0.4 + rnd() * 0.2);
    }
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
      const r = 46 + rnd() * 38;
      drawMapleLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 24 + rnd() * 12, a + (rnd() - 0.5) * 0.7, 0.72 + rnd() * 0.22, 0.62 + rnd() * 0.34, 0.58 + rnd() * 0.36);
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.5;
      const r = rnd() * 36;
      drawMapleLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 26 + rnd() * 10, rnd() * Math.PI * 2, 0.86 + rnd() * 0.14, 0.82 + rnd() * 0.18, 0.76 + rnd() * 0.24);
    }
    ctx.restore();
  }

  // Cell 7: Mangrove glossy tropical elliptical leaf cluster
  {
    const rnd = mulberry32(811);
    const { cx, cy } = clipCell(7);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
      const r = 10 + rnd() * 44;
      drawOvateLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 46 + rnd() * 18, 17 + rnd() * 7, a + (rnd() - 0.5) * 0.6, 0.52 + rnd() * 0.16, 0.28 + rnd() * 0.22, 0.42 + rnd() * 0.24);
    }
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + (rnd() - 0.5) * 0.28;
      const r = 48 + rnd() * 36;
      drawOvateLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 38 + rnd() * 16, 13.5 + rnd() * 5.5, a + (rnd() - 0.5) * 0.4, 0.70 + rnd() * 0.26, 0.58 + rnd() * 0.40, 0.62 + rnd() * 0.34);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + rnd() * 0.4;
      const r = rnd() * 34;
      drawOvateLeaf(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 34 + rnd() * 14, 13 + rnd() * 4, a, 0.86 + rnd() * 0.14, 0.80 + rnd() * 0.2, 0.82 + rnd() * 0.18);
    }
    ctx.restore();
  }

  const img = ctx.getImageData(0, 0, W, H);
  dilateEdges(img, 12);
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = false;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------------- 256x256x4 seamless bark DataArrayTexture
function paintBarkCanvas(seed, baseHex, lightRGB, darkRGB, fleckRGB, lenticels = false, scaly = false) {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rnd = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);

  // Tileable vertical gouache ridges
  const strokes = scaly ? 220 : 175;
  for (let i = 0; i < strokes; i++) {
    const x = rnd() * S, y = rnd() * S;
    const h = scaly ? (22 + rnd() * 46) : (44 + rnd() * 96);
    const w = scaly ? (3.5 + rnd() * 8.0) : (1.8 + rnd() * 5.2);
    const isLight = rnd() > 0.46;
    const rgb = isLight ? lightRGB : darkRGB;
    const a = (isLight ? 0.14 : 0.16) + rnd() * 0.16;
    ctx.strokeStyle = `rgba(${rgb[0] + Math.round((rnd() - 0.5) * 18)},${rgb[1] + Math.round((rnd() - 0.5) * 14)},${rgb[2] + Math.round((rnd() - 0.5) * 12)},${a})`;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    const bend = (rnd() - 0.5) * (scaly ? 6 : 10);
    for (let dy = -S; dy <= S; dy += S) {
      for (let dx = -S; dx <= S; dx += S) {
        if (x + dx < -24 || x + dx > S + 24 || y + dy + h < -24 || y + dy > S + 24) continue;
        ctx.beginPath();
        ctx.moveTo(x + dx, y + dy);
        ctx.quadraticCurveTo(x + dx + bend, y + dy + h * 0.5, x + dx + bend * 0.3, y + dy + h);
        ctx.stroke();
      }
    }
  }

  // Lichen / lenticel horizontal accents
  const flecks = lenticels ? 120 : 62;
  for (let i = 0; i < flecks; i++) {
    const x = rnd() * S, y = rnd() * S;
    const w = lenticels ? (10 + rnd() * 24) : (5 + rnd() * 14);
    const h = lenticels ? (1.2 + rnd() * 2.1) : (1.4 + rnd() * 3.0);
    const useDark = rnd() < 0.36;
    const rgb = useDark ? darkRGB : fleckRGB;
    ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${0.11 + rnd() * 0.14})`;
    for (let dx = -S; dx <= S; dx += S) {
      if (x + dx < -28 || x + dx > S + 28) continue;
      ctx.fillRect(x + dx, y, w, h);
    }
  }

  return ctx.getImageData(0, 0, S, S).data;
}

function createBarkArray() {
  const S = 256;
  const layers = [
    // 0: warm chestnut / oak
    paintBarkCanvas(701, '#8d6d53', [162, 130, 100], [96, 72, 54], [178, 156, 130], false, false),
    // 1: coastal pine / alpine fir scaly redwood-grey
    paintBarkCanvas(719, '#7f6250', [156, 120, 94], [84, 60, 48], [160, 146, 132], false, true),
    // 2: cherry / ember maple warm dark umber with pale horizontal lenticels
    paintBarkCanvas(733, '#6e4e44', [142, 104, 88], [72, 48, 42], [178, 150, 134], true, false),
    // 3: weathered silver-ash mangrove bark
    paintBarkCanvas(751, '#8b8375', [166, 158, 140], [92, 86, 76], [186, 180, 162], false, true),
  ];
  const data = new Uint8Array(S * S * 4 * layers.length);
  for (let i = 0; i < layers.length; i++) {
    data.set(layers[i], i * S * S * 4);
  }
  const tex = new THREE.DataArrayTexture(data, S, S, layers.length);
  tex.format = THREE.RGBAFormat;
  tex.type = THREE.UnsignedByteType;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------------- Catmull-Rom spline tubes
export function evalSpline(pts, t, out) {
  const n = pts.length - 1;
  const f = Math.max(0, Math.min(n - 1e-6, t * n));
  const i = Math.floor(f);
  const u = f - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const u2 = u * u, u3 = u2 * u;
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

export function appendSplineTube(acc, pts, {
  rings = 10, sides = 8, flareRoot = false, rootLobes = 5, twist = 0,
  uvScale = 0.60, swayBase = 0, swayTop = 1, swayRefH = 5.5, capTop = true, barkLayer = 0,
  aoBase = 0.72, aoTop = 0.96,
} = {}) {
  const baseVert = acc.pos.length / 3;
  const p = [0, 0, 0, 0], pA = [0, 0, 0, 0], pB = [0, 0, 0, 0];
  const prevT = new THREE.Vector3(0, 1, 0);
  const curT = new THREE.Vector3();
  const right = new THREE.Vector3(1, 0, 0);
  const fwd = new THREE.Vector3(0, 0, 1);
  const q = new THREE.Quaternion();
  let arc = 0, lastX = 0, lastY = 0, lastZ = 0;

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
    const baseR = Math.max(0.022, p[3]);
    const sway = Math.max(0, Math.min(1.2, swayBase + (swayTop - swayBase) * t)) * Math.max(0, Math.min(1.15, Math.max(0, y) / swayRefH));
    const rootMask = flareRoot ? Math.max(0, 1 - (y + 0.95) / 2.1) : 0;
    const rootFlare = rootMask * rootMask;
    const tw = twist * t;

    for (let si = 0; si <= sides; si++) {
      const u = si / sides;
      const ang = u * Math.PI * 2 + tw;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const lobe = flareRoot ? (1.0 + rootFlare * (0.50 + 0.36 * Math.cos(ang * rootLobes + 0.4))) : 1.0;
      const knot = 1.0 + 0.045 * Math.sin(ang * 3 + arc * 1.6);
      const r = baseR * lobe * knot;

      const ox = (right.x * ca + fwd.x * sa) * r;
      const oy = (right.y * ca + fwd.y * sa) * r;
      const oz = (right.z * ca + fwd.z * sa) * r;
      acc.pos.push(p[0] + ox, p[1] + oy, p[2] + oz);
      const nl = Math.hypot(ox, oy, oz) || 1;
      acc.nrm.push(ox / nl, oy / nl, oz / nl);
      acc.uv.push(u * Math.max(1, Math.round(baseR * 6)), arc * uvScale);
      const ao = flareRoot
        ? (aoBase + (aoTop - aoBase) * Math.min(1, Math.max(0, (y + 0.2) / 2.0)))
        : (0.80 + 0.20 * t);
      acc.wind.push(sway, ao, barkLayer);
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
    const sway = Math.max(0, Math.min(1.2, swayTop)) * Math.max(0, Math.min(1.15, Math.max(0, p[1]) / swayRefH));
    acc.wind.push(sway, 0.96, barkLayer);
    const topStart = baseVert + rings * stride;
    for (let si = 0; si < sides; si++) {
      acc.idx.push(topStart + si, topStart + si + 1, tipIdx);
    }
  }
}

// ---------------------------------------------------------------------------------- 3D crossed curved leaf-cluster builder
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _up = new THREE.Vector3(0, 1, 0);

/**
 * Append a static 3D crossed curved leaf-cluster unit (2 or 3 intersecting slightly arched 2x1 cards)
 * oriented organically outward from the cloud puff. All vertices carry the transferred spherical crown
 * normal so intersecting cards blend seamlessly with zero hard shading creases.
 */
function appendCrossedCluster(fol, {
  px, py, pz, nx, ny, nz,
  size, cell, planes = 2, bow = 0.22,
  ao, hNorm, phase, sway, paletteSlot, leafJitter, blossomMask, rnd,
}) {
  const { u0, v0, u1, v1 } = cellRect(cell);
  const um = (u0 + u1) * 0.5;

  // Orthonormal basis aligned with outward cloud puff normal
  _vA.set(nx, ny, nz).normalize();
  const ref = Math.abs(_vA.y) < 0.88 ? _up : new THREE.Vector3(1, 0, 0);
  _vB.crossVectors(ref, _vA).normalize(); // tangent U
  _vC.crossVectors(_vA, _vB).normalize(); // tangent V

  const baseSpin = rnd() * Math.PI * 2;
  const tilt = (rnd() - 0.5) * 0.48;

  for (let pi = 0; pi < planes; pi++) {
    // Rotate each card around the outward normal (~75-90 deg apart for 2 planes, ~60 deg for 3)
    const spin = baseSpin + (pi / planes) * Math.PI + (rnd() - 0.5) * 0.28;
    _q1.setFromAxisAngle(_vA, spin);

    // Card local axes: right (width), up (height along tilted plane), faceN (arched normal)
    const right = _vB.clone().applyQuaternion(_q1);
    const upBase = _vC.clone().applyQuaternion(_q1);

    // Pitch plane cleanly across tangent & upright angles so canopies feel full from BOTH horizon AND top-down flight!
    const pitch = pi === 0
      ? (0.14 + rnd() * 0.40)
      : pi === 1
        ? (0.82 + rnd() * 0.62) * (rnd() < 0.5 ? 1 : -1)
        : (0.48 + rnd() * 0.52) * (rnd() < 0.5 ? 1 : -1);
    _q2.setFromAxisAngle(right, pitch + tilt * 0.4);
    const cardUp = upBase.clone().applyQuaternion(_q2).normalize();
    const cardN = new THREE.Vector3().crossVectors(right, cardUp).normalize();

    const hw = size * (0.94 + rnd() * 0.16);
    const hh = size * (0.86 + rnd() * 0.20);
    const dome = size * bow * (pi % 2 === 0 ? 1 : -0.8);

    // 3x2 curved grid (6 vertices, 4 triangles) — smooth subtle saucer curvature without flat plane edges
    const baseV = fol.pos.length / 3;
    const cols = [-1, 0, 1];
    const rows = [-1, 1];
    const us = [u0, um, u1];
    const vs = [v1, v0];

    for (let ry = 0; ry < 2; ry++) {
      const sy = rows[ry];
      for (let cx = 0; cx < 3; cx++) {
        const sx = cols[cx];
        const curve = (1.0 - sx * sx) * dome + (sy > 0 ? dome * 0.12 : -dome * 0.18);
        const vx = px + right.x * (sx * hw) + cardUp.x * (sy * hh) + cardN.x * curve;
        const vy = py + right.y * (sx * hw) + cardUp.y * (sy * hh) + cardN.y * curve;
        const vz = pz + right.z * (sx * hw) + cardUp.z * (sy * hh) + cardN.z * curve;
        fol.pos.push(vx, vy, vz);
        fol.nrm.push(nx, ny, nz); // transferred spherical crown normal!
        fol.geomN.push(cardN.x, cardN.y, cardN.z);
        fol.uv.push(us[cx], vs[ry]);
        fol.meta.push(ao, hNorm, phase, sway);
        fol.style.push(0.0, paletteSlot, leafJitter, blossomMask);
      }
    }
    // Two quads: (0,1,4,3) and (1,2,5,4)
    fol.idx.push(
      baseV + 0, baseV + 1, baseV + 4, baseV + 0, baseV + 4, baseV + 3,
      baseV + 1, baseV + 2, baseV + 5, baseV + 1, baseV + 5, baseV + 4,
    );
  }
}

// ---------------------------------------------------------------------------------- 3D decor builders (apples & lanterns)
function appendApple(dec, x, y, z, radius, tint, sway, phase) {
  const geo = new THREE.SphereGeometry(radius, 7, 5);
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const baseV = dec.pos.length / 3;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    // Slight classic apple dimple top/bottom
    const rXZ = Math.hypot(px, pz) / Math.max(radius, 1e-4);
    const squish = py > 0 ? (0.86 + 0.14 * rXZ) : (0.90 + 0.10 * rXZ);
    dec.pos.push(x + px, y + py * squish, z + pz);
    dec.nrm.push(nrm.getX(i), nrm.getY(i), nrm.getZ(i));
    dec.wind.push(sway, 1.0);
    dec.info.push(0.0, tint, phase, 0.0); // kind=0 (apple)
  }
  const idx = geo.index;
  for (let i = 0; i < idx.count; i++) dec.idx.push(baseV + idx.getX(i));
  geo.dispose();
}

function appendLantern(dec, attachX, attachY, attachZ, cordLen, scale, sway, phase) {
  const lx = attachX;
  const ly = attachY - cordLen;
  const lz = attachZ;
  const addGeo = (geo, oy, kind, tint, glow) => {
    const pos = geo.attributes.position;
    const nrm = geo.attributes.normal;
    const baseV = dec.pos.length / 3;
    for (let i = 0; i < pos.count; i++) {
      dec.pos.push(lx + pos.getX(i), ly + oy + pos.getY(i), lz + pos.getZ(i));
      dec.nrm.push(nrm.getX(i), nrm.getY(i), nrm.getZ(i));
      dec.wind.push(sway, 1.0);
      dec.info.push(kind, tint, phase, glow);
    }
    const idx = geo.index;
    if (idx) {
      for (let i = 0; i < idx.count; i++) dec.idx.push(baseV + idx.getX(i));
    } else {
      for (let i = 0; i < pos.count; i++) dec.idx.push(baseV + i);
    }
    geo.dispose();
  };

  // Thin suspension cord
  if (cordLen > 0.05) {
    addGeo(new THREE.CylinderGeometry(0.016 * scale, 0.016 * scale, cordLen, 5, 1), cordLen * 0.5, 2.0, 0.2, 0.0);
  }
  // Wooden/bronze top cap & bottom ring
  addGeo(new THREE.CylinderGeometry(0.08 * scale, 0.22 * scale, 0.14 * scale, 7, 1), 0.26 * scale, 2.0, 0.4, 0.0);
  addGeo(new THREE.CylinderGeometry(0.14 * scale, 0.10 * scale, 0.10 * scale, 7, 1), -0.34 * scale, 2.0, 0.4, 0.0);
  // Warm glowing paper lantern body (kind = 1.0)
  const body = new THREE.SphereGeometry(0.28 * scale, 9, 7);
  body.scale(0.95, 1.18, 0.95);
  addGeo(body, -0.04 * scale, 1.0, 0.5 + (phase % 0.5), 1.0);
}

// ---------------------------------------------------------------------------------- complete variant builder
/**
 * Build one complete procedural tree variant:
 *   - barkGeo: trunk + multi-level boughs + optional prop/buttress roots
 *   - foliageGeo: soft noise-dappled inner cores + 3D crossed curved leaf clusters with transferred normals
 *   - decorGeo: optional 3D apples or hanging lanterns sharing branch sway weights
 *   - slabs & trunkSlabsCount: collision / terrain clearance discs
 */
export function buildTreeVariant(spec) {
  const rnd = mulberry32(spec.seed);
  const barkLayer = spec.barkLayer ?? 0;
  const swayRefH = spec.swayRefH ?? 5.5;

  // 1. Bark geometry
  const bark = { pos: [], nrm: [], uv: [], wind: [], idx: [] };
  if (spec.trunk) {
    appendSplineTube(bark, spec.trunk, {
      rings: spec.trunkRings || 13,
      sides: spec.trunkSides || 10,
      flareRoot: spec.flareRoot !== false,
      rootLobes: spec.rootLobes || 5,
      twist: spec.trunkTwist || 0,
      uvScale: spec.uvScale ?? 0.55,
      swayBase: 0.0,
      swayTop: spec.trunkSwayTop ?? 0.88,
      swayRefH,
      capTop: true,
      barkLayer,
    });
  }
  for (const rt of spec.roots || []) {
    appendSplineTube(bark, rt.pts, {
      rings: rt.rings || 5,
      sides: rt.sides || 5,
      flareRoot: false,
      uvScale: 0.70,
      swayBase: 0.0,
      swayTop: 0.0,
      swayRefH,
      capTop: true,
      barkLayer: rt.barkLayer ?? barkLayer,
      aoBase: 0.64,
      aoTop: 0.86,
    });
  }
  for (const br of spec.branches || []) {
    appendSplineTube(bark, br.pts, {
      rings: br.rings || 7,
      sides: br.sides || 6,
      flareRoot: !!br.flareRoot,
      rootLobes: br.rootLobes || 4,
      twist: br.twist || 0,
      uvScale: br.uvScale ?? 0.65,
      swayBase: br.sway0 ?? 0.35,
      swayTop: br.sway1 ?? 0.98,
      swayRefH,
      capTop: br.capTop !== false,
      barkLayer: br.barkLayer ?? barkLayer,
      aoBase: br.aoBase ?? 0.72,
      aoTop: br.aoTop ?? 0.96,
    });
  }
  const barkGeo = new THREE.BufferGeometry();
  barkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bark.pos), 3));
  barkGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(bark.nrm), 3));
  barkGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bark.uv), 2));
  barkGeo.setAttribute('aWind', new THREE.BufferAttribute(new Float32Array(bark.wind), 3));
  barkGeo.setIndex(bark.idx);
  barkGeo.computeBoundingBox();
  barkGeo.computeBoundingSphere();

  // 2. Macro canopy center for unified BotW spherical lighting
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

  // 3. Foliage geometry (soft inner shadow cores + 3D crossed curved leaf clusters)
  const fol = { pos: [], nrm: [], geomN: [], uv: [], meta: [], style: [], idx: [] };
  const defaultCell = spec.leafCell ?? 0;
  const defaultPalette = spec.palette ?? 0;

  // 3a. Soft inner shadow cores
  const coreBase = new THREE.IcosahedronGeometry(1, 1);
  const cPos = coreBase.attributes.position;
  for (const cl of spec.clouds) {
    const startV = fol.pos.length / 3;
    const cs = cl.coreScale ?? spec.coreScale ?? 0.56;
    const pal = cl.palette ?? defaultPalette;
    for (let i = 0; i < cPos.count; i++) {
      const ux = cPos.getX(i), uy = cPos.getY(i), uz = cPos.getZ(i);
      const bump = 1.0 + 0.12 * Math.sin(ux * 4.3 + cl.x * 2.1) * Math.cos(uz * 3.9 - cl.z * 1.7) + 0.08 * Math.sin(uy * 5.1);
      const vx = cl.x + ux * cl.rx * cs * bump;
      const vy = cl.y + uy * cl.ry * cs * bump;
      const vz = cl.z + uz * cl.rz * cs * bump;
      fol.pos.push(vx, vy, vz);

      const lnx = ux / Math.max(cl.rx, 0.2), lny = uy / Math.max(cl.ry, 0.2), lnz = uz / Math.max(cl.rz, 0.2);
      const lLen = Math.hypot(lnx, lny, lnz) || 1;
      const mnx = vx - mcx, mny = (vy - mcy) * 1.15, mnz = vz - mcz;
      const mLen = Math.hypot(mnx, mny, mnz) || 1;
      let nx = (lnx / lLen) * 0.58 + (mnx / mLen) * 0.42;
      let ny = (lny / lLen) * 0.58 + (mny / mLen) * 0.42;
      let nz = (lnz / lLen) * 0.58 + (mnz / mLen) * 0.42;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      fol.nrm.push(nx / nLen, ny / nLen, nz / nLen);
      fol.geomN.push(ux, uy, uz);
      fol.uv.push(Math.atan2(uz, ux) * 0.3183 + 0.5, uy * 0.5 + 0.5);
      const hNorm = Math.max(0, Math.min(1, (vy - minCrownY) / crownSpanY));
      const sway = Math.max(0, Math.min(1.2, Math.max(0, vy) / swayRefH));
      fol.meta.push(0.42 + 0.18 * Math.max(0, uy), hNorm, rnd() * 6.283, sway);
      fol.style.push(1.0, pal, 0.0, 0.0); // isCore = 1.0
    }
    const cIdx = coreBase.index;
    if (cIdx) {
      for (let i = 0; i < cIdx.count; i++) fol.idx.push(startV + cIdx.getX(i));
    } else {
      for (let i = 0; i < cPos.count; i++) fol.idx.push(startV + i);
    }
  }
  coreBase.dispose();

  // 3b. True 3D crossed curved leaf clusters over each canopy cloud
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let ci = 0; ci < spec.clouds.length; ci++) {
    const cl = spec.clouds[ci];
    const count = cl.clusters ?? cl.cards ?? 30;
    const pal = cl.palette ?? defaultPalette;
    const cells = cl.cells || spec.leafCells || [defaultCell];
    const flatBottom = cl.flatBottom ?? spec.flatBottom ?? 0.0; // >0 flattens underside for pine cloud pads
    const planesBase = cl.planes ?? spec.planes ?? 2;

    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      let yUnit = 1.0 - t * (1.88 - flatBottom * 0.25);
      if (flatBottom > 0 && yUnit < -0.35) yUnit = -0.35 + (yUnit + 0.35) * (1.0 - flatBottom * 0.65);
      const ringR = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
      const theta = golden * i + ci * 2.13 + (rnd() - 0.5) * 0.44;
      const ux = Math.cos(theta) * ringR;
      const uy = yUnit;
      const uz = Math.sin(theta) * ringR;

      const isOuter = (i % 3) !== 0;
      const radial = isOuter ? (0.82 + rnd() * 0.23) : (0.64 + rnd() * 0.20);
      const px = cl.x + ux * cl.rx * radial + (rnd() - 0.5) * 0.12;
      const py = cl.y + uy * cl.ry * radial + (rnd() - 0.5) * 0.09;
      const pz = cl.z + uz * cl.rz * radial + (rnd() - 0.5) * 0.12;

      // Transferred spherical crown normal: 55% local cloud + 35% macro canopy + 10% organic jitter
      const lnx = ux / Math.max(cl.rx, 0.25);
      const lny = uy / Math.max(cl.ry, 0.25);
      const lnz = uz / Math.max(cl.rz, 0.25);
      const lLen = Math.hypot(lnx, lny, lnz) || 1;
      const mnx = px - mcx;
      const mny = (py - mcy) * 1.15;
      const mnz = pz - mcz;
      const mLen = Math.hypot(mnx, mny, mnz) || 1;
      let nx = (lnx / lLen) * 0.55 + (mnx / mLen) * 0.35 + (rnd() - 0.5) * 0.18;
      let ny = (lny / lLen) * 0.55 + (mny / mLen) * 0.35 + (rnd() - 0.5) * 0.15;
      let nz = (lnz / lLen) * 0.55 + (mnz / mLen) * 0.35 + (rnd() - 0.5) * 0.18;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen; ny /= nLen; nz /= nLen;

      const cloudMeanR = (cl.rx + cl.ry + cl.rz) / 3;
      const sizeBase = cl.clusterSize ?? spec.clusterSize ?? 0.68;
      const size = sizeBase * (0.80 + rnd() * 0.40) * (0.68 + 0.24 * cloudMeanR) * (isOuter ? 0.94 : 1.08);
      const cell = cells[i % cells.length];
      const planes = isOuter && i % 4 === 0 ? Math.min(3, planesBase + 1) : planesBase;

      // Blossom eligibility: either permanently on blossom trees or toggled via instance iTree.y
      const blossomChance = cl.blossomProb ?? spec.blossomProb ?? 0.0;
      const permanentBlossom = blossomChance > 0 && rnd() < blossomChance;
      const blossomCandidate = permanentBlossom
        ? 1.0
        : ((isOuter && uy > -0.22 && rnd() < 0.58) || (!isOuter && uy > 0.28 && rnd() < 0.26) ? 0.5 : 0.0);

      const ao = Math.max(0.45, Math.min(1.0, 0.52 + 0.34 * ((radial - 0.58) / 0.46) + 0.18 * Math.max(0, ny)));
      const hNorm = Math.max(0, Math.min(1, (py - minCrownY) / crownSpanY));
      const phase = rnd() * 6.28318;
      const sway = Math.max(0, Math.min(1.25, Math.max(0, py) / swayRefH));

      appendCrossedCluster(fol, {
        px, py, pz, nx, ny, nz,
        size, cell, planes,
        bow: cl.bow ?? spec.bow ?? 0.22,
        ao, hNorm, phase, sway,
        paletteSlot: pal,
        leafJitter: (rnd() - 0.5) * 0.16,
        blossomMask: blossomCandidate,
        rnd,
      });
    }
  }

  const foliageGeo = new THREE.BufferGeometry();
  foliageGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(fol.pos), 3));
  foliageGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(fol.nrm), 3));
  foliageGeo.setAttribute('aGeomN', new THREE.BufferAttribute(new Float32Array(fol.geomN), 3));
  foliageGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(fol.uv), 2));
  foliageGeo.setAttribute('aLeafMeta', new THREE.BufferAttribute(new Float32Array(fol.meta), 4));
  foliageGeo.setAttribute('aLeafStyle', new THREE.BufferAttribute(new Float32Array(fol.style), 4));
  foliageGeo.setIndex(fol.idx);
  foliageGeo.computeBoundingBox();
  foliageGeo.computeBoundingSphere();
  foliageGeo.boundingSphere.radius += 1.6;

  // 4. Optional 3D decor geometry (apples & hanging warm paper lanterns)
  let decorGeo = null;
  if ((spec.apples && spec.apples.length) || (spec.lanterns && spec.lanterns.length)) {
    const dec = { pos: [], nrm: [], wind: [], info: [], idx: [] };
    for (const ap of spec.apples || []) {
      const sway = Math.max(0, Math.min(1.2, Math.max(0, ap.y) / swayRefH));
      appendApple(dec, ap.x, ap.y, ap.z, ap.r ?? 0.10, ap.tint ?? 0.2, sway, rnd() * 6.283);
    }
    for (const lt of spec.lanterns || []) {
      const sway = Math.max(0, Math.min(1.1, Math.max(0, lt.y) / swayRefH)) * (lt.swayMul ?? 0.65);
      appendLantern(dec, lt.x, lt.y, lt.z, lt.cord ?? 0.55, lt.scale ?? 1.0, sway, rnd() * 6.283);
    }
    decorGeo = new THREE.BufferGeometry();
    decorGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dec.pos), 3));
    decorGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(dec.nrm), 3));
    decorGeo.setAttribute('aWind', new THREE.BufferAttribute(new Float32Array(dec.wind), 2));
    decorGeo.setAttribute('aDecor', new THREE.BufferAttribute(new Float32Array(dec.info), 4));
    decorGeo.setIndex(dec.idx);
    decorGeo.computeBoundingBox();
    decorGeo.computeBoundingSphere();
    decorGeo.boundingSphere.radius += 0.8;
  }

  // 5. Collision & terrain-clearance slabs
  const slabs = [];
  if (spec.trunk) {
    const trunkSteps = 4;
    const p = [0, 0, 0, 0];
    for (let i = 0; i < trunkSteps; i++) {
      const t0 = 0.14 + (i / trunkSteps) * 0.74;
      const t1 = 0.14 + ((i + 1) / trunkSteps) * 0.74;
      evalSpline(spec.trunk, 0.5 * (t0 + t1), p);
      const pLo = evalSpline(spec.trunk, t0, [0, 0, 0, 0]);
      const pHi = evalSpline(spec.trunk, t1, [0, 0, 0, 0]);
      slabs.push([p[0], p[2], Math.max(0.28, p[3] * 1.15), Math.max(0, pLo[1]), pHi[1]]);
    }
  } else if (spec.baseSlabs) {
    for (const s of spec.baseSlabs) slabs.push(s);
  }
  const trunkSlabsCount = slabs.length;
  let maxRadius = 0;
  for (const cl of spec.clouds) {
    const r = Math.max(cl.rx, cl.rz) + 0.35;
    slabs.push([cl.x, cl.z, r, cl.y - cl.ry - 0.3, cl.y + cl.ry + 0.35]);
    const ext = Math.hypot(cl.x, cl.z) + r;
    if (ext > maxRadius) maxRadius = ext;
  }

  return {
    id: spec.id,
    barkGeo,
    foliageGeo,
    decorGeo,
    slabs,
    trunkSlabsCount,
    leanX: mcx,
    leanZ: mcz,
    height: maxCrownY + 0.6,
    radius: maxRadius,
    palette: defaultPalette,
    blossomChance: spec.blossomChance ?? 0.0,
    isWaterTree: !!spec.isWaterTree,
  };
}

// ---------------------------------------------------------------------------------- shared GLSL
const TREE_SWAY_GLSL = /* glsl */`
vec3 treeMacroWind(vec3 foot, vec3 worldP, float swayW, float treePhase, float time, out float gust) {
  gust = windGust(foot.xz, time);
  vec3 wd = vec3(uWind.x, 0.0, uWind.y);
  vec3 wp = vec3(-wd.z, 0.0, wd.x);
  float ph = dot(foot.xz, vec2(0.31, 0.19)) + treePhase * 6.28318;
  float sway = (0.075 + 0.30 * gust) * (0.62 + 0.38 * sin(time * 1.65 + ph)) * swayW * uWind.z;
  float crossSway = sin(time * 1.15 + ph * 1.6) * (0.065 + 0.085 * gust) * swayW * uWind.z;
  vec3 disp = wd * sway + wp * crossSway;
  vec4 wk = wakeAt(worldP.xz);
  disp.xz += wk.xy * 0.42 * swayW;
  disp.y += min(wk.z, 1.0) * 0.14 * swayW;
  return disp;
}
`;

// ---------------------------------------------------------------------------------- bark shaders
const BARK_VERT = /* glsl */`
precision highp float;
attribute vec3 aWind;        // x = sway weight, y = bark AO, z = bark texture layer (0..3)
#ifdef USE_INSTANCING
attribute vec4 iTree;        // x = hue shift, y = blossom flag, z = warmth tone, w = phase
#endif
uniform float uTime;
${NOISE_TEX}
${WIND}
${TREE_SWAY_GLSL}
varying vec3 vWorld;
varying vec3 vN;
varying vec2 vUv;
varying vec4 vInfo;          // x = height above root, y = bark AO, z = warmth tone, w = bark layer
void main() {
  #ifdef USE_INSTANCING
    mat4 M = modelMatrix * instanceMatrix;
    vec4 treeAttr = iTree;
  #else
    mat4 M = modelMatrix;
    vec4 treeAttr = vec4(0.5, 0.0, 0.45, 0.3);
  #endif
  vec3 foot = M[3].xyz;
  vec4 wp = M * vec4(position, 1.0);
  float gust = 0.0;
  wp.xyz += treeMacroWind(foot, wp.xyz, aWind.x, treeAttr.w, uTime, gust);
  vWorld = wp.xyz;
  mat3 R = mat3(M);
  vN = normalize(R * normal);
  vUv = uv;
  vInfo = vec4(wp.y - foot.y, aWind.y, treeAttr.z, aWind.z);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const BARK_FRAG = /* glsl */`
precision highp float;
precision highp sampler2DArray;
uniform float uTime;
uniform sampler2DArray tBarkArr;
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
#ifdef USE_TOWN_SHADOW
${TOWN_SHADOW}
#endif
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uCamPos - vWorld);

  float layer = clamp(floor(vInfo.w + 0.5), 0.0, 3.0);
  vec3 barkTex = texture(tBarkArr, vec3(vUv, layer)).rgb;
  vec3 warmTint = mix(vec3(1.10, 0.96, 0.86), vec3(1.04, 1.02, 0.98), vInfo.z);
  vec3 alb = barkTex * warmTint;

  // Soft meadow moss climbing trunk base (or dark wet tide-moss on mangrove roots near sea level)
  float mossNoise = ntex(vWorld.xz * 3.8 + vWorld.y * 2.2).r;
  float mossMask = (1.0 - smoothstep(0.05, 1.35, vInfo.x)) * smoothstep(0.26, 0.72, mossNoise + N.y * 0.35) * (1.0 - uWeather.x * 0.75);
  vec3 mossCol = layer > 2.5 ? vec3(0.075, 0.165, 0.085) : vec3(0.155, 0.275, 0.085);
  alb = mix(alb, mossCol, mossMask * 0.62);

  // Subtle wet darkening right near water surface (mangrove prop roots)
  float wetBand = (1.0 - smoothstep(-0.1, 0.95, vWorld.y)) * step(2.5, layer);
  alb *= mix(1.0, 0.66, wetBand);

  // Snow settling on upper boughs & root shoulders in winter
  float snowN = ntex(vWorld.xz * 2.5 + vWorld.y * 1.4).r;
  float barkSnow = uWeather.x * smoothstep(0.32, 0.76, N.y + (snowN - 0.5) * 0.25) * 0.86;
  alb = mix(alb, vec3(0.88, 0.93, 0.99), barkSnow);

  vec3 sunsetDir = normalize(vec3(uSunDir.x, 0.18, uSunDir.z));
  vec3 lightDir = normalize(mix(mix(uSunDir, sunsetDir, uEnvFX.x), uMoonDir, uWeather.y));

  vec4 light = texture(uLightTex, worldUV(vWorld.xz));
  vec2 upSun = normalize(uSunDir.xz) * (3.0 + max(vInfo.x, 0.0) * 0.45);
  float bakedDay = max(texture(uLightTex, worldUV(vWorld.xz + upSun)).r, smoothstep(2.5, 9.0, vInfo.x) * light.r);
  float baked = mix(bakedDay, 0.58 + 0.42 * bakedDay, uWeather.y);
  float tShd = 1.0;
  #ifdef USE_TOWN_SHADOW
    tShd = townShadow(vWorld, N);
  #endif
  float sunVis = baked * cloudShadow(vWorld.xz, uTime) * riderShadow(vWorld) * tShd;

  float ndl = dot(N, lightDir);
  float dif = saturate(ndl * 0.72 + 0.28);
  float footAO = mix(0.68, 1.0, smoothstep(-0.15, 1.35, vInfo.x)) * vInfo.y;
  vec3 amb = mix(uAmbGround * vec3(1.12, 1.08, 0.96), uAmbSky * vec3(1.04, 1.08, 1.16), N.y * 0.5 + 0.5) * footAO * 1.24;
  amb += uSunColor * vec3(0.16, 0.22, 0.08) * 0.26 * saturate(0.65 - N.y * 0.65) * light.g * footAO * (1.0 - uWeather.y * 0.6);

  vec3 col = alb * (uSunColor * dif * sunVis * 0.88 + amb);
  float rim = pow(1.0 - saturate(dot(N, V)), 2.8) * saturate(dot(N, lightDir) * 0.5 + 0.5);
  vec3 rimTint = mix(vec3(0.95, 0.82, 0.58) * 0.16, vec3(0.45, 0.64, 1.0) * 0.34, uWeather.y);
  rimTint = mix(rimTint, vec3(1.15, 0.58, 0.25) * 0.38, uEnvFX.x);
  col += alb * rimTint * rim * (0.4 + 0.6 * sunVis);

  col = applyAtmosphere(col, vWorld);
  gl_FragColor = vec4(col, 1.0);
}
`;

// ---------------------------------------------------------------------------------- 3D crossed foliage shaders
const FOLIAGE_VERT = /* glsl */`
precision highp float;
attribute vec3 aGeomN;       // true geometric normal (used ONLY to dissolve inner cores at grazing angles)
attribute vec4 aLeafMeta;    // x = radial AO, y = crown height 0..1, z = flutter phase, w = sway weight
attribute vec4 aLeafStyle;   // x = isCore, y = paletteSlot (0..5), z = hue jitter, w = blossomMask (0 / 0.5 / 1.0)
#ifdef USE_INSTANCING
attribute vec4 iTree;        // x = hue shift, y = tree blossom strength, z = blossom/warmth tone, w = tree phase
#endif
uniform float uTime;
${NOISE_TEX}
${WIND}
${TREE_SWAY_GLSL}
varying vec3 vWorld;
varying vec3 vN;             // transferred spherical crown normal — NEVER flipped on backface!
varying vec3 vGeomN;
varying vec2 vUv;
varying vec4 vMeta;          // x = radial AO, y = crown height, z = paletteSlot, w = isCore
varying vec4 vTree;          // x = hue shift, y = blossom tone, z = blossomWeight, w = height above foot

void main() {
  #ifdef USE_INSTANCING
    mat4 M = modelMatrix * instanceMatrix;
    vec4 treeAttr = iTree;
  #else
    mat4 M = modelMatrix;
    vec4 treeAttr = vec4(0.5, 0.0, 0.45, 0.3);
  #endif
  vec3 foot = M[3].xyz;
  float instScale = length(M[0].xyz);
  vec4 wp = M * vec4(position, 1.0);
  float gust = 0.0;
  wp.xyz += treeMacroWind(foot, wp.xyz, aLeafMeta.w, treeAttr.w, uTime, gust);

  float isCore = aLeafStyle.x;
  vec2 uvOut = uv;
  float isBlossom = 0.0;

  if (isCore < 0.5) {
    // Organic breeze & wake flutter on 3D crossed leaf clusters (keeps cluster volume crisp, never detaches)
    vec4 wk = wakeAt(wp.xz);
    float fltAmp = (0.018 + 0.056 * gust + 0.13 * min(wk.z, 1.0)) * instScale;
    float ph = aLeafMeta.z + uTime * (4.4 + 2.3 * gust);
    wp.xyz += vec3(
      sin(ph + wp.x * 1.9),
      sin(ph * 1.29 + wp.z * 2.1) * 0.65,
      cos(ph * 0.93 + wp.y * 1.7)
    ) * fltAmp;

    // Blossom switch: permanent blossom cards (1.0) or blossom-tree instance toggle (0.5 + iTree.y > 0.5)
    if (aLeafStyle.w > 0.85) {
      isBlossom = 1.0;
    } else if (aLeafStyle.w > 0.25 && treeAttr.y > 0.5) {
      isBlossom = 1.0;
      // Remap any atlas cell UV into blossom cell 5 (col=1, row=1 -> [0.254..0.496, 0.508..0.992])
      vec2 sub = clamp(vec2(fract(uv.x * 4.0), fract(uv.y * 2.0)), 0.016, 0.984);
      uvOut = vec2(0.25, 0.50) + sub * vec2(0.25, 0.50);
    }
  }

  mat3 R = mat3(M);
  vWorld = wp.xyz;
  vN = normalize(R * normal);
  vGeomN = normalize(R * aGeomN);
  vUv = uvOut;
  vMeta = vec4(aLeafMeta.x, aLeafMeta.y, aLeafStyle.y, isCore);
  vTree = vec4(clamp(treeAttr.x + aLeafStyle.z, 0.0, 1.0), treeAttr.z, isBlossom, wp.y - foot.y);
  gl_Position = projectionMatrix * viewMatrix * wp;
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
varying vec4 vMeta;          // x = radial AO, y = crown height, z = paletteSlot, w = isCore
varying vec4 vTree;          // x = hue shift, y = tone, z = isBlossom, w = height above foot
${NOISE}
${NOISE_TEX}
${ATMOSPHERE}
${CLOUD_SHADOW}
${TERRAIN_LOOKUP}
${SHADOW}
#ifdef USE_TOWN_SHADOW
${TOWN_SHADOW}
#endif

void main() {
  vec3 V = normalize(uCamPos - vWorld);
  // Transferred spherical crown normal: NEVER flip for backfaces, keeping 3D crossed clusters seamless!
  vec3 N = normalize(vN);
  float isCore = vMeta.w;
  float isBlossom = vTree.z;
  float pal = vMeta.z;

  float alpha = 1.0;
  float leafLuma = 0.62;
  float tipGlow = 0.30;
  float detailB = 0.45;

  if (isCore > 0.5) {
    // Dissolve hidden interior core silhouette with grazing angle + 3D noise
    float ndv = abs(dot(normalize(vGeomN), V));
    float dn = ntex(vWorld.xz * 4.2 + vWorld.y * 3.6).r;
    float edge = smoothstep(0.14, 0.48, ndv) + (dn - 0.5) * 0.54;
    if (edge < 0.36) discard;
    alpha = clamp((edge - 0.36) / 0.24, 0.0, 1.0);
    leafLuma = 0.46 + 0.18 * dn;
    tipGlow = 0.16;
    detailB = dn;
  } else {
    vec4 tex = texture(tLeaf, vUv);
    float dist = distance(uCamPos, vWorld);
    float mipBoost = 1.0 + smoothstep(32.0, 290.0, dist) * 0.46;
    float rawA = tex.a * mipBoost;
    float cutoff = 0.36;
    if (rawA < cutoff) discard;
    float fw = max(fwidth(rawA) * 1.15, 0.04);
    alpha = clamp((rawA - cutoff) / max(fw * 1.6, 0.16), 0.0, 1.0);
    leafLuma = tex.r;
    tipGlow = tex.g;
    detailB = tex.b;
  }

  vec3 sunsetDir = normalize(vec3(uSunDir.x, 0.16, uSunDir.z));
  vec3 lightDir = normalize(mix(mix(uSunDir, sunsetDir, uEnvFX.x), uMoonDir, uWeather.y));

  vec4 light = texture(uLightTex, worldUV(vWorld.xz));
  vec2 upSun = normalize(uSunDir.xz) * (3.4 + max(vTree.w, 0.0) * 0.5);
  float bakedDay = max(texture(uLightTex, worldUV(vWorld.xz + upSun)).r, smoothstep(2.8, 10.0, vTree.w) * light.r);
  float baked = mix(bakedDay, 0.56 + 0.44 * bakedDay, uWeather.y);
  float tShd = 1.0;
  #ifdef USE_TOWN_SHADOW
    tShd = townShadow(vWorld, N);
  #endif
  float sunVis = baked * cloudShadow(vWorld.xz, uTime) * riderShadow(vWorld) * tShd;

  float ndl = dot(N, lightDir);
  // Painterly brushwork modulation breaks up smooth shading into sculptural BotW leaf planes
  float brush = (leafLuma - 0.72) * 0.38 + (tipGlow - 0.5) * 0.18;
  float litRaw = ndl * 0.78 + 0.22 + brush + (vMeta.y - 0.46) * 0.18;
  float litShade = smoothstep(-0.28, 0.76, litRaw);
  float litSun = smoothstep(-0.18, 0.72, litRaw) * sunVis;
  float bandMid = smoothstep(0.10, 0.56, litShade * 0.42 + litSun * 0.68);
  float bandHi  = smoothstep(0.46, 0.92, litSun * (0.72 + 0.36 * tipGlow) + vMeta.y * 0.14);

  // ---- 6 curated BotW linear-space 3-band palettes
  vec3 cShd, cMid, cSun;
  float h = vTree.x;
  if (isBlossom > 0.5 || (pal > 2.5 && pal < 3.5)) {
    // 3: Cherry / Blossom pink-white
    float bt = vTree.y;
    cShd = mix(vec3(0.32, 0.15, 0.28), vec3(0.34, 0.25, 0.34), bt);
    cMid = mix(vec3(0.64, 0.29, 0.42), vec3(0.68, 0.48, 0.52), bt);
    cSun = mix(vec3(0.76, 0.49, 0.60), vec3(0.80, 0.68, 0.68), bt);
  } else if (pal > 3.5 && pal < 4.5) {
    // 4: Ember Maple fiery vermilion -> amber-gold tips
    cShd = mix(vec3(0.19, 0.032, 0.052), vec3(0.24, 0.045, 0.035), h);
    cMid = mix(vec3(0.56, 0.088, 0.032), vec3(0.66, 0.165, 0.030), h);
    cSun = mix(vec3(0.82, 0.295, 0.042), vec3(0.92, 0.455, 0.068), h);
  } else if (pal > 4.5) {
    // 5: Mangrove rich emerald-teal tropical leaves
    cShd = vec3(0.030, 0.132, 0.118);
    cMid = mix(vec3(0.082, 0.285, 0.072), vec3(0.112, 0.320, 0.068), h);
    cSun = mix(vec3(0.215, 0.425, 0.082), vec3(0.285, 0.460, 0.095), h);
  } else if (pal > 1.5) {
    // 2: Alpine Fir deep cool spruce-blue green (with subtle sage-pine variation)
    cShd = mix(vec3(0.024, 0.098, 0.132), vec3(0.032, 0.118, 0.125), h);
    cMid = mix(vec3(0.052, 0.188, 0.128), vec3(0.088, 0.242, 0.116), h);
    cSun = mix(vec3(0.128, 0.305, 0.138), vec3(0.205, 0.372, 0.118), h);
  } else if (pal > 0.5) {
    // 1: Coastal Sea Pine crisp jade-pine -> sunlit sea-green
    cShd = mix(vec3(0.030, 0.122, 0.148), vec3(0.042, 0.148, 0.134), h);
    cMid = mix(vec3(0.070, 0.242, 0.120), vec3(0.126, 0.306, 0.096), h);
    cSun = mix(vec3(0.172, 0.368, 0.116), vec3(0.268, 0.432, 0.100), h);
  } else {
    // 0: Fresh Meadow Broadleaf / Orchard / Linden (wider spring chartreuse -> rich emerald -> deep jade span)
    vec3 shA = vec3(0.042, 0.156, 0.148), mdA = vec3(0.112, 0.306, 0.076), snA = vec3(0.258, 0.432, 0.074);
    vec3 shB = vec3(0.068, 0.186, 0.110), mdB = vec3(0.205, 0.362, 0.058), snB = vec3(0.410, 0.495, 0.078);
    cShd = mix(shA, shB, h);
    cMid = mix(mdA, mdB, h);
    cSun = mix(snA, snB, h);
  }

  // Calm sunny lime-yellow highlights on snowy/moonlit nights so canopies never glow neon
  float isGreen = (isBlossom < 0.5 && (pal < 2.5 || pal > 4.5)) ? 1.0 : 0.0;
  float coolPalette = saturate(uWeather.y * 0.90 + uWeather.x * 0.52) * isGreen;
  cSun = mix(cSun, mix(cMid, vec3(0.098, 0.238, 0.220), 0.65), coolPalette);
  cMid = mix(cMid, vec3(0.065, 0.190, 0.186), (uWeather.y * 0.58 + uWeather.x * 0.22) * isGreen);

  vec3 alb = mix(cShd, cMid, bandMid);
  alb = mix(alb, cSun, bandHi);

  if (isBlossom > 0.5) {
    float stamen = smoothstep(0.42, 0.82, detailB);
    alb = mix(alb, vec3(0.86, 0.58, 0.14), stamen * 0.82);
    alb *= mix(0.84, 1.06, smoothstep(0.58, 1.0, leafLuma));
  } else {
    alb *= mix(0.75, 1.18, smoothstep(0.45, 0.98, leafLuma));
  }
  alb = mix(alb, cShd * 0.90 + cMid * 0.20, isCore * 0.72);

  // Fluffy winter snow cap over upper domes (leaves evergreen/blossom/maple undersides visible!)
  float snowK = uWeather.x;
  float canopySnow = 0.0;
  if (snowK > 0.005) {
    float sn = ntex(vWorld.xz * 1.45 + vWorld.y * 0.85).r;
    float topCap = smoothstep(-0.04, 0.54, N.y + (vMeta.y - 0.42) * 0.46 + (sn - 0.5) * 0.28);
    canopySnow = snowK * topCap * mix(0.94, 0.48, isCore) * (0.80 + 0.20 * tipGlow);
    vec3 snowCol = mix(vec3(0.76, 0.85, 0.96), vec3(0.94, 0.97, 1.00), smoothstep(0.25, 0.85, leafLuma * 0.6 + sn * 0.4));
    alb = mix(alb, snowCol, canopySnow * 0.93);
  }

  float ao = mix(0.64, 1.0, vMeta.x);
  float wrapDif = saturate(ndl * 0.52 + 0.48);
  vec3 ambSky = uAmbSky * mix(vec3(1.02, 1.08, 1.16), vec3(1.18, 1.24, 1.38), uWeather.y);
  vec3 ambGnd = uAmbGround * mix(vec3(1.08, 1.14, 0.96), vec3(1.12, 1.20, 1.35), uWeather.y);
  vec3 amb = mix(ambGnd, ambSky, N.y * 0.5 + 0.5) * ao * mix(1.18, 1.42, uWeather.y);
  amb += uSunColor * vec3(0.18, 0.26, 0.09) * 0.28 * saturate(0.62 - N.y * 0.62) * light.g * ao * (1.0 - uWeather.y * 0.7) * (1.0 - canopySnow * 0.7);

  vec3 col = alb * (uSunColor * wrapDif * sunVis * mix(0.84, 0.72, isCore) + amb);

  // Luminous subsurface translucency & rim backlight (golden-lime / cherry-pink / ember-orange / winter silver)
  float backView = pow(saturate(dot(V, -lightDir) * 0.5 + 0.5), 2.3);
  float edgeRim = pow(1.0 - saturate(abs(dot(N, V))), 2.1);
  float outerMask = smoothstep(0.42, 0.94, vMeta.x) * (1.0 - isCore * 0.85);
  vec3 sssTint = isBlossom > 0.5
    ? vec3(1.00, 0.76, 0.84)
    : (pal > 3.5 && pal < 4.5)
      ? vec3(1.15, 0.52, 0.14)
      : mix(vec3(0.56, 0.84, 0.18), vec3(0.76, 0.86, 0.98), canopySnow * 0.85);

  float sssPower = (0.14 + 0.62 * backView + 0.30 * edgeRim * saturate(ndl * 0.5 + 0.5)) * outerMask * sunVis * (1.0 - uWeather.y);
  col += alb * uSunColor * sssTint * sssPower * mix(1.0, 1.38, uEnvFX.x);

  if (uEnvFX.x > 0.01) {
    float sunsetEdge = smoothstep(0.08, 0.82, ndl * 0.65 + 0.35) * (0.40 + 0.60 * edgeRim) * outerMask * sunVis;
    col += mix(vec3(1.32, 0.60, 0.22), vec3(1.28, 0.78, 0.65), isBlossom) * alb * sunsetEdge * 0.68 * uEnvFX.x;
  }

  if (uWeather.y > 0.01) {
    float moonRim = (0.28 + 0.72 * edgeRim) * saturate(ndl * 0.55 + 0.55) * outerMask;
    vec3 moonGlow = mix(vec3(0.32, 0.56, 0.96), vec3(0.68, 0.82, 1.05), max(canopySnow, isBlossom * 0.6));
    col += (alb * 0.85 + vec3(0.03, 0.06, 0.10)) * moonGlow * moonRim * 0.58 * uWeather.y;
    if (uEnvFX.y > 0.05) {
      float aur = smoothstep(0.1, 0.75, N.y) * smoothstep(0.2, 0.9, -N.z * 0.5 + 0.5) * uEnvFX.y * (0.45 + 0.55 * canopySnow);
      col += vec3(0.04, 0.20, 0.18) * alb * aur * 0.75;
    }
  }

  col = applyAtmosphere(col, vWorld);
  gl_FragColor = vec4(col, alpha);
}
`;

// ---------------------------------------------------------------------------------- 3D decor shaders (apples & lanterns)
const DECOR_VERT = /* glsl */`
precision highp float;
attribute vec2 aWind;        // x = sway, y = ao
attribute vec4 aDecor;       // x = kind (0 apple, 1 lantern glow, 2 wood/cord), y = tint, z = phase, w = glow
#ifdef USE_INSTANCING
attribute vec4 iTree;
#endif
uniform float uTime;
${NOISE_TEX}
${WIND}
${TREE_SWAY_GLSL}
varying vec3 vWorld;
varying vec3 vN;
varying vec4 vDecor;
void main() {
  #ifdef USE_INSTANCING
    mat4 M = modelMatrix * instanceMatrix;
    float treePhase = iTree.w;
  #else
    mat4 M = modelMatrix;
    float treePhase = 0.3;
  #endif
  vec3 foot = M[3].xyz;
  vec4 wp = M * vec4(position, 1.0);
  float gust = 0.0;
  wp.xyz += treeMacroWind(foot, wp.xyz, aWind.x, treePhase, uTime, gust);
  vWorld = wp.xyz;
  vN = normalize(mat3(M) * normal);
  vDecor = aDecor;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const DECOR_FRAG = /* glsl */`
precision highp float;
uniform float uTime;
varying vec3 vWorld;
varying vec3 vN;
varying vec4 vDecor;
${NOISE}
${ATMOSPHERE}
${CLOUD_SHADOW}
${TERRAIN_LOOKUP}
${SHADOW}
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uCamPos - vWorld);
  float kind = vDecor.x;
  float tint = vDecor.y;
  float ph = vDecor.z;
  vec3 col;

  if (kind > 0.5 && kind < 1.5) {
    // Warm glowing paper lantern (gentle breathing shimmer, luminous at dusk & night)
    float breath = 0.90 + 0.10 * sin(uTime * 2.4 + ph * 3.0);
    vec3 warm = mix(vec3(1.0, 0.58, 0.18), vec3(1.0, 0.80, 0.42), tint);
    float core = 0.55 + 0.45 * pow(saturate(dot(N, V)), 0.7);
    float boost = mix(1.35, 3.85, saturate(uWeather.y * 0.95 + uEnvFX.x * 0.55));
    col = warm * core * boost * breath;
  } else if (kind >= 1.5) {
    // Dark wood lantern cap / suspension cord
    vec3 amb = mix(uAmbGround, uAmbSky, N.y * 0.5 + 0.5);
    col = vec3(0.11, 0.08, 0.06) * (uSunColor * saturate(dot(N, uSunDir) * 0.6 + 0.4) + amb * 1.2);
  } else {
    // Glossy crisp apple (crimson -> sunlit scarlet -> golden-honey varieties)
    vec3 aCol = tint < 0.62
      ? mix(vec3(0.52, 0.042, 0.032), vec3(0.76, 0.10, 0.04), tint / 0.62)
      : mix(vec3(0.78, 0.34, 0.045), vec3(0.86, 0.58, 0.08), (tint - 0.62) / 0.38);
    float ndl = saturate(dot(N, uSunDir) * 0.65 + 0.35);
    vec3 amb = mix(uAmbGround, uAmbSky, N.y * 0.5 + 0.5) * 1.2;
    vec3 H = normalize(uSunDir + V);
    float spec = pow(saturate(dot(N, H)), 24.0) * 0.35 * (1.0 - uWeather.y);
    col = aCol * (uSunColor * ndl * 0.92 + amb) + uSunColor * spec;
  }
  col = applyAtmosphere(col, vWorld);
  gl_FragColor = vec4(col, 1.0);
}
`;

// ---------------------------------------------------------------------------------- shadow depth shaders (Town.bakeShadows)
const SHADOW_BARK_VERT = /* glsl */`
void main() {
  #ifdef USE_INSTANCING
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  #else
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  #endif
}
`;
const SHADOW_BARK_FRAG = /* glsl */`void main() { gl_FragColor = vec4(1.0); }`;

const SHADOW_FOLIAGE_VERT = /* glsl */`
attribute vec4 aLeafStyle;
varying vec2 vUv;
varying float vCore;
void main() {
  vUv = uv;
  vCore = aLeafStyle.x;
  #ifdef USE_INSTANCING
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  #else
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  #endif
}
`;
const SHADOW_FOLIAGE_FRAG = /* glsl */`
precision highp float;
uniform sampler2D tLeaf;
varying vec2 vUv;
varying float vCore;
void main() {
  if (vCore < 0.5) {
    if (texture2D(tLeaf, vUv).a < 0.38) discard;
  }
  gl_FragColor = vec4(1.0);
}
`;

// ---------------------------------------------------------------------------------- singleton resource manager
let _res = null;

export function getTreeResources() {
  if (_res) return _res;
  const leafAtlas = createLeafAtlas();
  const barkArr = createBarkArray();

  const commonUniforms = shared(
    ...SKY_UNIFORMS,
    'uTime', 'uLightTex', 'uHeightTex', 'uSplatTex', 'uWorld',
    'uNoiseTex', 'uWind', 'uWakeTex', 'uWake',
    'uShadowTex', 'uShadowMat', 'uShadowOn',
  );
  const townShadowUniforms = shared('uTownSh0', 'uTownSh1', 'uTownShM0', 'uTownShM1', 'uTownShP');

  const mkBark = (isTown) => new THREE.ShaderMaterial({
    uniforms: { ...commonUniforms, ...(isTown ? townShadowUniforms : {}), tBarkArr: { value: barkArr } },
    defines: isTown ? { USE_TOWN_SHADOW: '' } : {},
    vertexShader: BARK_VERT,
    fragmentShader: BARK_FRAG,
  });

  const mkFoliage = (isTown) => new THREE.ShaderMaterial({
    uniforms: { ...commonUniforms, ...(isTown ? townShadowUniforms : {}), tLeaf: { value: leafAtlas } },
    defines: isTown ? { USE_TOWN_SHADOW: '' } : {},
    vertexShader: FOLIAGE_VERT,
    fragmentShader: FOLIAGE_FRAG,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    transparent: false,
    depthWrite: true,
  });

  const decorMat = new THREE.ShaderMaterial({
    uniforms: { ...commonUniforms },
    vertexShader: DECOR_VERT,
    fragmentShader: DECOR_FRAG,
  });

  const shadowBarkMat = new THREE.ShaderMaterial({
    vertexShader: SHADOW_BARK_VERT,
    fragmentShader: SHADOW_BARK_FRAG,
    side: THREE.DoubleSide,
  });

  const shadowFoliageMat = new THREE.ShaderMaterial({
    uniforms: { tLeaf: { value: leafAtlas } },
    vertexShader: SHADOW_FOLIAGE_VERT,
    fragmentShader: SHADOW_FOLIAGE_FRAG,
    side: THREE.DoubleSide,
  });

  _res = {
    leafAtlas,
    barkArr,
    barkMat: mkBark(false),
    foliageMat: mkFoliage(false),
    townBarkMat: mkBark(true),
    townFoliageMat: mkFoliage(true),
    decorMat,
    shadowBarkMat,
    shadowFoliageMat,
  };
  return _res;
}
