// Unified procedural anime / Breath-of-the-Wild tree library for Petalwake:
//   1. 12 distinct ecological island variants (53 placements from props.json) with 55m anti-clone
//      deduplication, full 360° organic orientation, individual non-uniform scale & slight natural tilt:
//        oak_grand, oak_arch_l, oak_twin,
//        pine_wind_r, pine_wind_l, pine_tall,
//        fir_spire, fir_broad,
//        blossom_tier, blossom_dome,
//        tiered_cloud, grove_golden
//   2. Multi-variant town & orchard trees (113 placements stripped cleanly from assets/town/*.bin):
//        4 p_tree_apple variants (with 3D crimson & golden apples), 3 p_tree_pine variants,
//        3 p_tree_cypress variants, 1 grand p_tree_bench linden
//   3. 4 bespoke landmark hero trees (replacing GLBs in src/world/places.js):
//        wish_pine:pine, kettle_pools:emberleaf, lantern_roots:mangrove, blossom_sister:blossom_tree
import * as THREE from 'three';
import {
  mulberry32,
  hashCoord,
  buildTreeVariant,
  getTreeResources,
} from './tree-assets.js';

const BATCH_SIZE = 1024;
const WIND_MARGIN = 2.6;
const MAX_DIST = 1250;

/** Generate 3-4 organic surface-hugging exposed root splines flaring outward into the soil. */
function makeSurfaceRoots(seed, count = 4, rStart = 0.28, rSpread = 1.45, yTop = 0.28, yEnd = -0.82) {
  const rnd = mulberry32(seed);
  const roots = [];
  const baseA = rnd() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const a = baseA + (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.45;
    const sp = rSpread * (0.82 + rnd() * 0.42);
    const ca = Math.cos(a), sa = Math.sin(a);
    const bend = (rnd() - 0.5) * 0.35;
    const pa = -sa * bend, pb = ca * bend;
    roots.push({
      pts: [
        [ca * rStart * 0.55, yTop, sa * rStart * 0.55, rStart * 0.68],
        [ca * sp * 0.48 + pa, yTop * 0.20, sa * sp * 0.48 + pb, rStart * 0.44],
        [ca * sp * 0.85, -0.22, sa * sp * 0.85, rStart * 0.26],
        [ca * sp, yEnd, sa * sp, rStart * 0.14],
      ],
      rings: 5,
      sides: 5,
    });
  }
  return roots;
}

/** Build an organic, asymmetric crooked trunk + staggered multi-tier boughs + clouds + surface roots. */
function makeOrganicBroadleaf({
  id, seed, leanX = 0, leanZ = 0, height = 7.2, trunkR = 0.44, spread = 3.2,
  barkLayer = 0, leafCells = [0, 1], palette = 0, blossomProb = 0, blossomChance = 0.14,
  flatBottom = 0.18, tiers = 7, twinFork = false,
}) {
  const rnd = mulberry32(seed);
  const trunk = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t === 0 ? -0.95 : (t - 0.08) * height * 0.88;
    const curve = Math.pow(Math.max(0, t), 1.35);
    const wigX = Math.sin(t * Math.PI * 1.8 + seed * 0.3) * 0.24 * t;
    const wigZ = Math.cos(t * Math.PI * 1.5 + seed * 0.7) * 0.20 * t;
    const r = i === 0 ? trunkR * 1.48 : trunkR * (1.0 - t * 0.76) * (i === 1 ? 1.02 : 1.0);
    trunk.push([leanX * curve + wigX, y, leanZ * curve + wigZ, Math.max(0.06, r)]);
  }

  const branches = [];
  const clouds = [];

  if (twinFork) {
    // Sculptural forked secondary leader rising opposite the main trunk curve
    const fk = trunk[2];
    const dirA = rnd() * Math.PI * 2;
    const fx1 = fk[0] + Math.cos(dirA) * spread * 0.42;
    const fz1 = fk[2] + Math.sin(dirA) * spread * 0.42;
    const fx2 = fk[0] + Math.cos(dirA) * spread * 0.78;
    const fz2 = fk[2] + Math.sin(dirA) * spread * 0.78;
    branches.push({
      pts: [
        [fk[0], fk[1], fk[2], trunkR * 0.56],
        [fx1 * 0.65 + fk[0] * 0.35, fk[1] + height * 0.26, fz1 * 0.65 + fk[2] * 0.35, trunkR * 0.40],
        [fx1, fk[1] + height * 0.48, fz1, trunkR * 0.26],
        [fx2, fk[1] + height * 0.64, fz2, trunkR * 0.12],
      ],
      rings: 7, sides: 6, sway0: 0.35, sway1: 0.96,
    });
    clouds.push({
      x: fx2, y: fk[1] + height * 0.68, z: fz2,
      rx: spread * 0.58, ry: height * 0.16, rz: spread * 0.54,
      clusters: 44, clusterSize: 0.56,
    });
  }

  // Asymmetric primary limbs emerging at staggered heights with organic bend & secondary twigs
  const startA = rnd() * Math.PI * 2;
  for (let i = 0; i < tiers; i++) {
    const frac = i / Math.max(1, tiers - 1);
    const ti = Math.min(trunk.length - 2, 2 + Math.floor(frac * (trunk.length - 3)));
    const base = trunk[ti];
    const ang = startA + i * 2.39996 + (rnd() - 0.5) * 0.48; // golden angle spacing = zero radial spokes
    const reach = spread * (0.58 + (1 - frac) * 0.44) * (0.86 + rnd() * 0.28);
    const rise = height * (0.14 + rnd() * 0.16) * (0.85 + frac * 0.35);
    const mx = base[0] + Math.cos(ang + (rnd() - 0.5) * 0.3) * reach * 0.52;
    const mz = base[2] + Math.sin(ang + (rnd() - 0.5) * 0.3) * reach * 0.52;
    const ex = base[0] + Math.cos(ang) * reach;
    const ez = base[2] + Math.sin(ang) * reach;
    const ey = base[1] + rise;

    branches.push({
      pts: [
        [base[0], base[1], base[2], Math.max(0.09, base[3] * 0.72)],
        [mx, base[1] + rise * 0.58, mz, Math.max(0.06, base[3] * 0.48)],
        [ex, ey, ez, 0.045],
      ],
      rings: 6, sides: 5, sway0: 0.36 + frac * 0.25, sway1: 0.94 + frac * 0.12,
    });

    // Occasional delicate secondary twig fork for rich silhouette depth
    if (i < tiers - 2 && rnd() < 0.75) {
      const sa = ang + (rnd() < 0.5 ? 0.65 : -0.65) + (rnd() - 0.5) * 0.25;
      const sr = reach * 0.42;
      branches.push({
        pts: [
          [mx, base[1] + rise * 0.58, mz, 0.07],
          [mx + Math.cos(sa) * sr, ey + 0.32 + rnd() * 0.4, mz + Math.sin(sa) * sr, 0.032],
        ],
        rings: 4, sides: 4, sway0: 0.50, sway1: 0.98,
      });
    }

    const rCloud = (1.18 + (1 - frac) * 0.48) * (0.86 + rnd() * 0.28) * (spread / 3.0);
    clouds.push({
      x: ex, y: ey + 0.48 + rnd() * 0.22, z: ez,
      rx: rCloud * (0.94 + rnd() * 0.20),
      ry: rCloud * (0.56 + rnd() * 0.16),
      rz: rCloud * (0.90 + rnd() * 0.20),
      clusters: Math.round(32 + rCloud * 12),
      clusterSize: 0.50 + Math.min(0.10, rCloud * 0.04),
    });
  }

  // Broad upper crown puff uniting the silhouette
  const top = trunk[trunk.length - 1];
  clouds.push({
    x: top[0] + (rnd() - 0.5) * 0.35,
    y: top[1] + 0.62,
    z: top[2] + (rnd() - 0.5) * 0.35,
    rx: spread * 0.68,
    ry: height * 0.18,
    rz: spread * 0.64,
    clusters: 56,
    clusterSize: 0.56,
  });

  // 2 small irregular side accent tufts for lively anime brushwork edges
  for (let k = 0; k < 2; k++) {
    const a = startA + k * 3.1 + rnd() * 1.2;
    const d = spread * (0.78 + rnd() * 0.22);
    clouds.push({
      x: leanX * 0.6 + Math.cos(a) * d,
      y: height * (0.56 + rnd() * 0.18),
      z: leanZ * 0.6 + Math.sin(a) * d,
      rx: 1.08 + rnd() * 0.26,
      ry: 0.72 + rnd() * 0.18,
      rz: 1.02 + rnd() * 0.24,
      clusters: 26,
      clusterSize: 0.48,
    });
  }

  return buildTreeVariant({
    id,
    seed,
    barkLayer,
    leafCells,
    palette,
    rootLobes: 5 + (seed % 2),
    blossomProb,
    blossomChance,
    planes: 2,
    bow: 0.24,
    flatBottom,
    trunk,
    roots: makeSurfaceRoots(seed + 91, 4, trunkR * 0.72, 1.38 + spread * 0.12),
    branches,
    clouds,
  });
}

// ---------------------------------------------------------------------------------- 12 distinct island variants
function createIslandVariants() {
  // 0. oak_grand — stately broad meadow oak with gentle natural lean
  const oakGrand = makeOrganicBroadleaf({
    id: 'oak_grand', seed: 1001, leanX: -0.45, leanZ: 0.18, height: 7.4, trunkR: 0.46, spread: 3.35,
    barkLayer: 0, leafCells: [0, 1], palette: 0, blossomChance: 0.14, tiers: 7,
  });
  // 1. oak_arch_l — graceful curving oak sweeping left/forward
  const oakArchL = makeOrganicBroadleaf({
    id: 'oak_arch_l', seed: 1087, leanX: 1.15, leanZ: -0.65, height: 6.9, trunkR: 0.42, spread: 3.10,
    barkLayer: 0, leafCells: [1, 0], palette: 0, blossomChance: 0.18, tiers: 6, flatBottom: 0.28,
  });
  // 2. oak_twin — sculptural double-trunked heritage meadow tree
  const oakTwin = makeOrganicBroadleaf({
    id: 'oak_twin', seed: 1171, leanX: -0.82, leanZ: -0.35, height: 7.8, trunkR: 0.45, spread: 3.05,
    barkLayer: 0, leafCells: [0, 1], palette: 0, blossomChance: 0.10, tiers: 6, twinFork: true,
  });

  // 3. pine_wind_r — coastal sea pine arching right with feathery layered needle decks
  const pineWindR = buildTreeVariant({
    id: 'pine_wind_r',
    seed: 2027,
    barkLayer: 1,
    leafCells: [2],
    palette: 1,
    rootLobes: 5,
    planes: 2,
    bow: 0.18,
    flatBottom: 0.65,
    trunk: [
      [ 0.15, -0.95,  0.00, 0.56],
      [ 0.02,  0.00,  0.00, 0.40],
      [-0.32,  1.18,  0.08, 0.32],
      [-0.92,  2.38,  0.14, 0.26],
      [-1.62,  3.56,  0.06, 0.19],
      [-2.28,  4.68, -0.02, 0.12],
      [-2.82,  5.52, -0.06, 0.06],
    ],
    roots: makeSurfaceRoots(2099, 4, 0.34, 1.55),
    branches: [
      { pts: [[-1.02, 2.65, 0.12, 0.19], [-2.22, 3.36, 0.42, 0.13], [-3.58, 3.92, 0.62, 0.07]], rings: 6, sides: 5, sway0: 0.44, sway1: 1.00 },
      { pts: [[-0.65, 2.28, 0.08, 0.16], [0.35, 3.12, -0.34, 0.10], [1.18, 3.88, -0.68, 0.055]], rings: 6, sides: 5, sway0: 0.38, sway1: 0.88 },
      { pts: [[-1.48, 3.38, 0.08, 0.15], [-2.18, 3.95, 1.32, 0.09], [-2.88, 4.46, 2.15, 0.05]], rings: 6, sides: 5, sway0: 0.54, sway1: 0.98 },
      { pts: [[-1.72, 3.72, 0.04, 0.15], [-2.35, 4.35, -1.05, 0.09], [-3.02, 4.86, -1.85, 0.05]], rings: 6, sides: 5, sway0: 0.56, sway1: 1.00 },
      { pts: [[-2.18, 4.52, -0.02, 0.12], [-1.52, 5.36, -0.22, 0.07], [-0.88, 5.98, -0.32, 0.04]], rings: 5, sides: 5, sway0: 0.72, sway1: 1.08 },
      { pts: [[-0.18, 1.72, 0.08, 0.08], [0.46, 2.04, 0.22, 0.045], [0.85, 2.32, 0.30, 0.02]], rings: 4, sides: 4, sway0: 0.20, sway1: 0.32 },
    ],
    clouds: [
      { x: -1.78, y: 6.26, z: -0.08, rx: 2.52, ry: 0.92, rz: 1.92, clusters: 54, clusterSize: 0.54 },
      { x: -3.96, y: 4.78, z:  0.54, rx: 2.12, ry: 0.78, rz: 1.56, clusters: 44, clusterSize: 0.50 },
      { x: -2.68, y: 4.72, z:  1.96, rx: 1.68, ry: 0.76, rz: 1.46, clusters: 38, clusterSize: 0.48 },
      { x: -2.84, y: 5.08, z: -1.76, rx: 1.70, ry: 0.78, rz: 1.48, clusters: 38, clusterSize: 0.48 },
      { x:  1.05, y: 4.46, z: -0.62, rx: 1.56, ry: 0.78, rz: 1.38, clusters: 36, clusterSize: 0.48 },
      { x: -0.38, y: 5.46, z:  1.02, rx: 1.54, ry: 0.80, rz: 1.38, clusters: 36, clusterSize: 0.48 },
      { x: -3.45, y: 5.75, z: -0.62, rx: 1.45, ry: 0.70, rz: 1.28, clusters: 30, clusterSize: 0.46 },
    ],
  });

  // 4. pine_wind_l — lower, gnarled, sweeping opposite direction coastal pine
  const pineWindL = buildTreeVariant({
    id: 'pine_wind_l',
    seed: 2213,
    barkLayer: 1,
    leafCells: [2],
    palette: 1,
    rootLobes: 5,
    planes: 2,
    bow: 0.18,
    flatBottom: 0.68,
    trunk: [
      [-0.12, -0.95,  0.05, 0.56],
      [ 0.00,  0.00,  0.00, 0.41],
      [ 0.36,  1.05, -0.14, 0.33],
      [ 0.88,  2.15, -0.22, 0.27],
      [ 1.12,  3.35, -0.10, 0.20],
      [ 1.55,  4.45,  0.12, 0.13],
      [ 2.08,  5.25,  0.26, 0.06],
    ],
    roots: makeSurfaceRoots(2291, 4, 0.35, 1.50),
    branches: [
      { pts: [[0.78, 2.08, -0.20, 0.18], [-0.48, 2.86, -0.52, 0.12], [-1.52, 3.45, -0.78, 0.06]], rings: 6, sides: 5, sway0: 0.36, sway1: 0.88 },
      { pts: [[1.05, 3.15, -0.12, 0.17], [2.35, 3.78, -0.35, 0.11], [3.58, 4.22, -0.48, 0.06]], rings: 6, sides: 5, sway0: 0.48, sway1: 0.98 },
      { pts: [[1.18, 3.55, -0.06, 0.15], [1.65, 4.22, 1.18, 0.09], [2.12, 4.68, 2.05, 0.05]], rings: 6, sides: 5, sway0: 0.56, sway1: 1.00 },
      { pts: [[1.48, 4.28,  0.10, 0.13], [0.75, 5.10, 0.85, 0.075], [0.12, 5.65, 1.38, 0.04]], rings: 5, sides: 5, sway0: 0.68, sway1: 1.06 },
    ],
    clouds: [
      { x:  1.92, y: 5.88, z:  0.24, rx: 2.38, ry: 0.88, rz: 1.92, clusters: 50, clusterSize: 0.52 },
      { x:  3.48, y: 4.58, z: -0.45, rx: 1.98, ry: 0.78, rz: 1.56, clusters: 42, clusterSize: 0.48 },
      { x: -1.42, y: 3.92, z: -0.72, rx: 1.88, ry: 0.82, rz: 1.58, clusters: 40, clusterSize: 0.48 },
      { x:  2.08, y: 4.98, z:  1.95, rx: 1.68, ry: 0.76, rz: 1.48, clusters: 36, clusterSize: 0.46 },
      { x:  0.05, y: 6.08, z:  1.28, rx: 1.56, ry: 0.78, rz: 1.38, clusters: 34, clusterSize: 0.46 },
      { x:  0.65, y: 4.78, z: -1.35, rx: 1.52, ry: 0.76, rz: 1.36, clusters: 32, clusterSize: 0.46 },
    ],
  });

  // 5. pine_tall — upright umbrella-crowned maritime stone pine
  const pineTall = buildTreeVariant({
    id: 'pine_tall',
    seed: 2437,
    barkLayer: 1,
    leafCells: [2],
    palette: 1,
    rootLobes: 5,
    planes: 2,
    bow: 0.18,
    flatBottom: 0.62,
    swayRefH: 7.2,
    trunk: [
      [ 0.04, -0.95, -0.02, 0.52],
      [ 0.00,  0.00,  0.00, 0.37],
      [-0.12,  1.65,  0.08, 0.30],
      [ 0.14,  3.45,  0.04, 0.24],
      [-0.08,  5.25, -0.10, 0.18],
      [ 0.06,  6.75, -0.04, 0.10],
    ],
    roots: makeSurfaceRoots(2477, 4, 0.32, 1.40),
    branches: [
      { pts: [[0.04, 4.95, -0.06, 0.16], [-1.35, 5.68, 0.45, 0.10], [-2.55, 6.18, 0.85, 0.05]], rings: 5, sides: 5, sway0: 0.55, sway1: 0.96 },
      { pts: [[0.06, 5.15, -0.06, 0.16], [1.45, 5.82, -0.58, 0.10], [2.62, 6.28, -0.96, 0.05]], rings: 5, sides: 5, sway0: 0.58, sway1: 0.98 },
      { pts: [[-0.02, 5.45, -0.08, 0.15], [0.25, 6.22, 1.28, 0.09], [0.48, 6.68, 2.18, 0.05]], rings: 5, sides: 5, sway0: 0.64, sway1: 1.00 },
      { pts: [[-0.06, 5.60, -0.08, 0.15], [-0.45, 6.32, -1.25, 0.09], [-0.72, 6.76, -2.08, 0.05]], rings: 5, sides: 5, sway0: 0.66, sway1: 1.02 },
    ],
    clouds: [
      { x:  0.06, y: 7.42, z:  0.00, rx: 2.75, ry: 0.98, rz: 2.48, clusters: 58, clusterSize: 0.56 },
      { x: -2.42, y: 6.52, z:  0.78, rx: 1.98, ry: 0.78, rz: 1.72, clusters: 42, clusterSize: 0.50 },
      { x:  2.48, y: 6.62, z: -0.92, rx: 1.96, ry: 0.78, rz: 1.68, clusters: 42, clusterSize: 0.50 },
      { x:  0.46, y: 6.95, z:  2.08, rx: 1.82, ry: 0.76, rz: 1.62, clusters: 38, clusterSize: 0.48 },
      { x: -0.68, y: 7.02, z: -1.98, rx: 1.82, ry: 0.76, rz: 1.62, clusters: 38, clusterSize: 0.48 },
      { x: -0.25, y: 8.15, z:  0.22, rx: 1.78, ry: 0.78, rz: 1.64, clusters: 36, clusterSize: 0.48 },
    ],
  });

  // 6. fir_spire — tall slender alpine spruce
  const firSpire = buildTreeVariant({
    id: 'fir_spire',
    seed: 3119,
    barkLayer: 1,
    leafCells: [3],
    palette: 2,
    rootLobes: 5,
    planes: 2,
    bow: 0.20,
    flatBottom: 0.56,
    swayRefH: 7.8,
    trunk: [
      [ 0.02, -0.95,  0.00, 0.50],
      [ 0.00,  0.00,  0.00, 0.34],
      [-0.08,  2.10,  0.04, 0.26],
      [ 0.06,  4.30, -0.04, 0.19],
      [-0.04,  6.40,  0.04, 0.12],
      [ 0.02,  8.10,  0.00, 0.07],
      [ 0.00,  9.55,  0.00, 0.025],
    ],
    roots: makeSurfaceRoots(3163, 4, 0.30, 1.32),
    branches: [
      { pts: [[0.0, 2.55, 0.0, 0.12], [-1.35, 2.18, 0.55, 0.06], [-2.12, 1.98, 0.88, 0.03]], rings: 5, sides: 5, sway0: 0.22, sway1: 0.54 },
      { pts: [[0.0, 2.75, 0.0, 0.12], [1.40, 2.38, 0.42, 0.06], [2.18, 2.18, 0.68, 0.03]], rings: 5, sides: 5, sway0: 0.24, sway1: 0.56 },
      { pts: [[0.0, 3.95, 0.0, 0.10], [-1.12, 3.65, -0.78, 0.055], [-1.74, 3.48, -1.22, 0.028]], rings: 5, sides: 5, sway0: 0.36, sway1: 0.72 },
      { pts: [[0.0, 5.25, 0.0, 0.09], [1.10, 4.98, -0.68, 0.05], [1.68, 4.82, -1.04, 0.025]], rings: 5, sides: 5, sway0: 0.52, sway1: 0.86 },
    ],
    clouds: [
      { x: -0.06, y: 2.95, z:  0.04, rx: 2.65, ry: 0.84, rz: 2.52, clusters: 52, clusterSize: 0.54 },
      { x:  0.10, y: 4.35, z: -0.08, rx: 2.24, ry: 0.78, rz: 2.16, clusters: 44, clusterSize: 0.50 },
      { x: -0.08, y: 5.65, z:  0.06, rx: 1.82, ry: 0.74, rz: 1.76, clusters: 38, clusterSize: 0.48 },
      { x:  0.06, y: 6.85, z: -0.04, rx: 1.38, ry: 0.70, rz: 1.34, clusters: 32, clusterSize: 0.46 },
      { x: -0.02, y: 7.98, z:  0.02, rx: 0.98, ry: 0.66, rz: 0.96, clusters: 24, clusterSize: 0.42 },
      { x:  0.00, y: 9.15, z:  0.00, rx: 0.58, ry: 0.92, rz: 0.58, clusters: 18, clusterSize: 0.38 },
    ],
  });

  // 7. fir_broad — sturdy, wind-sculpted broad mountain cedar
  const firBroad = buildTreeVariant({
    id: 'fir_broad',
    seed: 3347,
    barkLayer: 1,
    leafCells: [3, 2],
    palette: 2,
    rootLobes: 5,
    planes: 2,
    bow: 0.20,
    flatBottom: 0.60,
    swayRefH: 6.8,
    trunk: [
      [-0.08, -0.95,  0.04, 0.54],
      [ 0.00,  0.00,  0.00, 0.38],
      [ 0.18,  1.65, -0.06, 0.30],
      [-0.06,  3.35,  0.08, 0.22],
      [-0.22,  5.05,  0.02, 0.14],
      [-0.12,  6.55, -0.02, 0.06],
    ],
    roots: makeSurfaceRoots(3389, 4, 0.34, 1.48),
    branches: [
      { pts: [[0.14, 2.20, -0.04, 0.14], [-1.55, 2.52, 0.45, 0.08], [-2.68, 2.68, 0.85, 0.04]], rings: 5, sides: 5, sway0: 0.26, sway1: 0.64 },
      { pts: [[0.10, 2.45, -0.02, 0.14], [1.62, 2.72, -0.52, 0.08], [2.72, 2.88, -0.90, 0.04]], rings: 5, sides: 5, sway0: 0.28, sway1: 0.66 },
      { pts: [[-0.08, 3.85, 0.06, 0.12], [0.45, 4.18, 1.45, 0.07], [0.85, 4.35, 2.25, 0.035]], rings: 5, sides: 5, sway0: 0.46, sway1: 0.82 },
    ],
    clouds: [
      { x: -1.15, y: 3.12, z:  0.48, rx: 2.38, ry: 0.82, rz: 2.12, clusters: 46, clusterSize: 0.52 },
      { x:  1.45, y: 3.42, z: -0.58, rx: 2.25, ry: 0.82, rz: 2.02, clusters: 44, clusterSize: 0.52 },
      { x:  0.48, y: 4.82, z:  1.15, rx: 2.08, ry: 0.78, rz: 1.88, clusters: 42, clusterSize: 0.50 },
      { x: -0.78, y: 5.15, z: -1.05, rx: 1.98, ry: 0.78, rz: 1.82, clusters: 40, clusterSize: 0.50 },
      { x: -0.14, y: 6.45, z:  0.00, rx: 1.88, ry: 0.88, rz: 1.78, clusters: 38, clusterSize: 0.50 },
      { x: -0.10, y: 7.55, z:  0.02, rx: 1.12, ry: 0.82, rz: 1.08, clusters: 24, clusterSize: 0.44 },
    ],
  });

  // 8. blossom_tier — poetic double-tier flowering meadow cherry umbrella
  const blossomTier = makeOrganicBroadleaf({
    id: 'blossom_tier', seed: 3049, leanX: -0.32, leanZ: 0.24, height: 8.1, trunkR: 0.39, spread: 3.15,
    barkLayer: 2, leafCells: [5], palette: 3, blossomProb: 0.86, blossomChance: 1.0, tiers: 7, flatBottom: 0.35,
  });

  // 9. blossom_dome — lush low-arching weeping blossom tree
  const blossomDome = makeOrganicBroadleaf({
    id: 'blossom_dome', seed: 3617, leanX: 0.92, leanZ: 0.48, height: 6.6, trunkR: 0.41, spread: 3.40,
    barkLayer: 2, leafCells: [5], palette: 3, blossomProb: 0.92, blossomChance: 1.0, tiers: 6, flatBottom: 0.14,
  });

  // 10. tiered_cloud — airy 3-tier sculpted cloud-pad broadleaf
  const tieredCloud = makeOrganicBroadleaf({
    id: 'tiered_cloud', seed: 4129, leanX: 0.52, leanZ: -0.48, height: 8.0, trunkR: 0.42, spread: 3.25,
    barkLayer: 0, leafCells: [1, 0], palette: 0, blossomChance: 0.18, tiers: 6, flatBottom: 0.48,
  });

  // 11. grove_golden — broad sunlit chartreuse-emerald woodland tree
  const groveGolden = makeOrganicBroadleaf({
    id: 'grove_golden', seed: 4481, leanX: -0.68, leanZ: 0.62, height: 7.2, trunkR: 0.43, spread: 3.48,
    barkLayer: 0, leafCells: [0, 1], palette: 0, blossomChance: 0.0, tiers: 8, flatBottom: 0.22,
  });

  return [
    oakGrand, oakArchL, oakTwin,
    pineWindR, pineWindL, pineTall,
    firSpire, firBroad,
    blossomTier, blossomDome,
    tieredCloud, groveGolden,
  ];
}

// ---------------------------------------------------------------------------------- multi-variant town & orchard trees
function makeAppleVariant(id, seed, leanX, leanZ) {
  const rnd = mulberry32(seed);
  const clouds = [
    { x: leanX - 0.06, y: 3.12 + (rnd() - 0.5) * 0.18, z: leanZ + 0.04, rx: 1.56, ry: 1.12, rz: 1.48, clusters: 38, clusterSize: 0.48 },
    { x: leanX + 1.00, y: 2.74 + (rnd() - 0.5) * 0.16, z: leanZ + 0.36, rx: 1.08, ry: 0.90, rz: 1.02, clusters: 24, clusterSize: 0.44 },
    { x: leanX - 1.06, y: 2.84 + (rnd() - 0.5) * 0.16, z: leanZ - 0.24, rx: 1.10, ry: 0.92, rz: 1.04, clusters: 24, clusterSize: 0.44 },
    { x: leanX - 0.22, y: 2.88 + (rnd() - 0.5) * 0.16, z: leanZ + 1.00, rx: 1.02, ry: 0.86, rz: 0.96, clusters: 22, clusterSize: 0.42 },
    // Keep z < 0 side gently pulled up/inward to stay clear of the original wooden ladder at local (0, y, -1.55)
    { x: leanX + 0.06, y: 2.82, z: leanZ - 0.82, rx: 0.94, ry: 0.82, rz: 0.86, clusters: 20, clusterSize: 0.42 },
    { x: leanX - 0.24, y: 3.84 + (rnd() - 0.5) * 0.20, z: leanZ + 0.12, rx: 1.02, ry: 0.82, rz: 0.96, clusters: 24, clusterSize: 0.42 },
  ];
  const apples = [];
  for (let i = 0; i < 24; i++) {
    const cl = clouds[i % clouds.length];
    const a = rnd() * Math.PI * 2;
    const ph = -0.56 + rnd() * 1.12;
    apples.push({
      x: cl.x + Math.cos(ph) * Math.cos(a) * cl.rx * (0.94 + rnd() * 0.14),
      y: cl.y + Math.sin(ph) * cl.ry * (0.88 + rnd() * 0.14),
      z: cl.z + Math.cos(ph) * Math.sin(a) * cl.rz * (0.94 + rnd() * 0.14),
      r: 0.092 + rnd() * 0.025,
      tint: rnd(),
    });
  }
  return buildTreeVariant({
    id, seed, barkLayer: 0, leafCells: [1, 0], palette: 0, rootLobes: 4, planes: 2, bow: 0.24, swayRefH: 4.5,
    trunk: [
      [0.00, -0.45, 0.00, 0.29],
      [leanX * 0.25, 0.52, leanZ * 0.25, 0.19],
      [leanX * 0.72, 1.08, leanZ * 0.72, 0.16],
      [leanX, 1.54, leanZ + 0.04, 0.15],
    ],
    branches: [
      { pts: [[leanX, 1.48, leanZ + 0.04, 0.11], [leanX + 0.45, 2.04, leanZ + 0.20, 0.075], [leanX + 0.95, 2.55, leanZ + 0.34, 0.04]], rings: 5, sides: 5, sway0: 0.28, sway1: 0.72 },
      { pts: [[leanX, 1.48, leanZ + 0.04, 0.11], [leanX - 0.58, 2.08, leanZ - 0.10, 0.075], [leanX - 1.02, 2.62, leanZ - 0.22, 0.04]], rings: 5, sides: 5, sway0: 0.28, sway1: 0.72 },
      { pts: [[leanX, 1.48, leanZ + 0.04, 0.10], [leanX - 0.18, 2.08, leanZ + 0.52, 0.07], [leanX - 0.24, 2.64, leanZ + 0.94, 0.04]], rings: 5, sides: 5, sway0: 0.28, sway1: 0.74 },
      { pts: [[leanX, 1.48, leanZ + 0.04, 0.10], [leanX + 0.04, 2.08, leanZ - 0.38, 0.07], [leanX + 0.06, 2.58, leanZ - 0.72, 0.04]], rings: 5, sides: 5, sway0: 0.28, sway1: 0.74 },
    ],
    clouds,
    apples,
  });
}

function makeTownPineVariant(id, seed, leanScale, sideBias) {
  return buildTreeVariant({
    id, seed, barkLayer: 1, leafCells: [2], palette: 1, rootLobes: 4, planes: 2, bow: 0.18, flatBottom: 0.66, swayRefH: 5.0,
    trunk: [
      [0.00, -0.45, 0.00, 0.33],
      [-0.06 * leanScale, 0.82, sideBias * 0.10, 0.25],
      [-0.32 * leanScale, 1.96, sideBias * 0.24, 0.20],
      [-0.84 * leanScale, 3.08, sideBias * 0.32, 0.16],
      [-1.56 * leanScale, 3.94, sideBias * 0.20, 0.11],
      [-2.36 * leanScale, 4.54, sideBias * 0.12, 0.06],
    ],
    branches: [
      { pts: [[-0.84 * leanScale, 3.08, sideBias * 0.32, 0.10], [-1.24 * leanScale, 3.64, -0.52, 0.06], [-1.76 * leanScale, 4.04, -0.78, 0.035]], rings: 5, sides: 5, sway0: 0.42, sway1: 0.82 },
      { pts: [[-0.84 * leanScale, 3.08, sideBias * 0.32, 0.10], [-1.14 * leanScale, 3.78, 0.56, 0.06], [-1.60 * leanScale, 4.24, 0.92, 0.035]], rings: 5, sides: 5, sway0: 0.42, sway1: 0.84 },
      { pts: [[-1.56 * leanScale, 3.94, sideBias * 0.20, 0.08], [-2.68 * leanScale, 4.26, 0.26, 0.05], [-3.46 * leanScale, 4.36, 0.32, 0.03]], rings: 5, sides: 5, sway0: 0.58, sway1: 0.94 },
    ],
    clouds: [
      { x: -2.68 * leanScale, y: 4.86, z:  0.10 + sideBias * 0.18, rx: 1.82, ry: 0.62, rz: 1.38, clusters: 38, clusterSize: 0.46 },
      { x: -1.78 * leanScale, y: 4.28, z: -0.78, rx: 1.30, ry: 0.52, rz: 0.96, clusters: 28, clusterSize: 0.42 },
      { x: -1.68 * leanScale, y: 4.48, z:  0.96, rx: 1.24, ry: 0.52, rz: 0.92, clusters: 28, clusterSize: 0.42 },
      { x: -3.50 * leanScale, y: 4.54, z:  0.30, rx: 1.12, ry: 0.48, rz: 0.86, clusters: 24, clusterSize: 0.40 },
      { x: -0.96 * leanScale, y: 3.88, z:  0.15, rx: 0.90, ry: 0.44, rz: 0.78, clusters: 22, clusterSize: 0.38 },
    ],
  });
}

function makeCypressVariant(id, seed, hMul, rMul, leanX) {
  return buildTreeVariant({
    id, seed, barkLayer: 1, leafCells: [4], palette: 2, rootLobes: 4, planes: 2, bow: 0.18, swayRefH: 7.2,
    trunk: [
      [0.00, -0.45, 0.00, 0.20 * rMul],
      [0.00, 0.55 * hMul, 0.00, 0.15 * rMul],
      [leanX * 0.3, 1.65 * hMul, 0.00, 0.11 * rMul],
      [leanX * 0.7, 3.85 * hMul, 0.00, 0.07 * rMul],
      [leanX, 6.25 * hMul, 0.00, 0.03],
    ],
    branches: [],
    clouds: [
      { x: leanX * 0.2 + 0.08, y: 2.35 * hMul, z:  0.08, rx: 0.92 * rMul, ry: 1.45 * hMul, rz: 0.92 * rMul, clusters: 28, clusterSize: 0.42 },
      { x: leanX * 0.5 - 0.06, y: 3.95 * hMul, z: -0.04, rx: 1.04 * rMul, ry: 1.85 * hMul, rz: 1.02 * rMul, clusters: 36, clusterSize: 0.44 },
      { x: leanX * 0.8 - 0.08, y: 5.75 * hMul, z: -0.06, rx: 0.78 * rMul, ry: 1.72 * hMul, rz: 0.78 * rMul, clusters: 30, clusterSize: 0.40 },
      { x: leanX,              y: 7.35 * hMul, z:  0.00, rx: 0.48 * rMul, ry: 1.28 * hMul, rz: 0.48 * rMul, clusters: 22, clusterSize: 0.34 },
    ],
  });
}

function createTownVariants() {
  const townLinden = buildTreeVariant({
    id: 'p_tree_bench',
    seed: 5347,
    barkLayer: 0,
    leafCells: [0, 1],
    palette: 0,
    flareRoot: false,
    planes: 2,
    bow: 0.25,
    swayRefH: 6.5,
    trunk: [
      [ 0.00, 0.30, 0.00, 0.40],
      [ 0.00, 1.25, 0.00, 0.30],
      [-0.04, 2.05, 0.00, 0.27],
      [-0.05, 2.80, 0.00, 0.26],
      [-0.08, 4.10, 0.05, 0.18],
      [-0.10, 5.40, 0.08, 0.09],
    ],
    branches: [
      { pts: [[-0.05, 2.70, 0.00, 0.17], [0.76, 3.60, 0.32, 0.12], [1.56, 4.45, 0.62, 0.06]], rings: 6, sides: 6, sway0: 0.35, sway1: 0.80 },
      { pts: [[-0.05, 2.70, 0.00, 0.17], [-0.82, 3.65, -0.22, 0.12], [-1.64, 4.55, -0.42, 0.06]], rings: 6, sides: 6, sway0: 0.35, sway1: 0.80 },
      { pts: [[-0.05, 2.70, 0.00, 0.16], [-0.22, 3.68, 0.82, 0.11], [-0.42, 4.64, 1.64, 0.06]], rings: 6, sides: 6, sway0: 0.35, sway1: 0.82 },
      { pts: [[-0.05, 2.70, 0.00, 0.16], [0.08, 3.56, -0.78, 0.11], [0.22, 4.35, -1.56, 0.06]], rings: 6, sides: 6, sway0: 0.35, sway1: 0.80 },
    ],
    clouds: [
      { x: -0.10, y: 5.45, z:  0.00, rx: 2.58, ry: 1.56, rz: 2.52, clusters: 58, clusterSize: 0.56 },
      { x:  1.95, y: 4.72, z:  0.70, rx: 1.56, ry: 1.18, rz: 1.52, clusters: 38, clusterSize: 0.50 },
      { x: -1.96, y: 4.82, z: -0.50, rx: 1.64, ry: 1.22, rz: 1.58, clusters: 38, clusterSize: 0.50 },
      { x: -0.52, y: 4.92, z:  2.02, rx: 1.56, ry: 1.18, rz: 1.50, clusters: 36, clusterSize: 0.48 },
      { x:  0.30, y: 4.62, z: -1.92, rx: 1.50, ry: 1.14, rz: 1.46, clusters: 36, clusterSize: 0.48 },
      { x: -0.20, y: 6.72, z:  0.20, rx: 1.68, ry: 1.18, rz: 1.62, clusters: 40, clusterSize: 0.52 },
      { x:  1.22, y: 5.75, z: -1.02, rx: 1.26, ry: 1.00, rz: 1.22, clusters: 30, clusterSize: 0.46 },
      { x: -1.32, y: 5.82, z:  1.12, rx: 1.30, ry: 1.02, rz: 1.26, clusters: 30, clusterSize: 0.46 },
    ],
  });

  return {
    p_tree_apple: [
      makeAppleVariant('p_tree_apple_0', 5001, -0.14, 0.04),
      makeAppleVariant('p_tree_apple_1', 5023,  0.18, 0.10),
      makeAppleVariant('p_tree_apple_2', 5059, -0.26, 0.16),
      makeAppleVariant('p_tree_apple_3', 5087,  0.08, 0.22),
    ],
    p_tree_pine: [
      makeTownPineVariant('p_tree_pine_0', 5113, 1.00,  0.0),
      makeTownPineVariant('p_tree_pine_1', 5147, 0.80,  0.55),
      makeTownPineVariant('p_tree_pine_2', 5189, 1.14, -0.50),
    ],
    p_tree_cypress: [
      makeCypressVariant('p_tree_cypress_0', 5231, 1.00, 1.00,  0.04),
      makeCypressVariant('p_tree_cypress_1', 5261, 1.14, 0.88, -0.14),
      makeCypressVariant('p_tree_cypress_2', 5297, 0.88, 1.12,  0.18),
    ],
    p_tree_bench: [townLinden],
  };
}

// ---------------------------------------------------------------------------------- 4 bespoke landmark hero trees
function createHeroVariant(key) {
  if (key === 'wish_pine:pine') {
    return buildTreeVariant({
      id: 'hero_wish_pine',
      seed: 8001,
      barkLayer: 1,
      leafCells: [2],
      palette: 1,
      rootLobes: 6,
      planes: 3,
      bow: 0.18,
      flatBottom: 0.72,
      swayRefH: 9.0,
      trunk: [
        [ 0.10, -1.10,  0.00, 1.08],
        [ 0.00,  0.00,  0.00, 0.86],
        [-0.45,  2.10,  0.22, 0.68],
        [-0.12,  4.40,  0.30, 0.54],
        [ 0.82,  6.70,  0.05, 0.42],
        [ 1.68,  8.95, -0.18, 0.28],
        [ 2.15, 10.75, -0.22, 0.14],
      ],
      roots: makeSurfaceRoots(8039, 5, 0.52, 2.75, 0.45, -0.95),
      branches: [
        { pts: [[-0.25, 4.65, 0.28, 0.36], [-1.75, 5.55, 0.92, 0.26], [-3.25, 6.25, 1.45, 0.16], [-4.20, 6.70, 1.75, 0.08]], rings: 9, sides: 7, sway0: 0.32, sway1: 0.82 },
        { pts: [[0.55, 6.15, 0.12, 0.34], [2.45, 6.95, -0.42, 0.24], [4.55, 7.65, -0.85, 0.15], [6.45, 8.20, -1.05, 0.07]], rings: 10, sides: 7, sway0: 0.38, sway1: 0.92 },
        { pts: [[0.92, 7.20, 0.02, 0.28], [1.95, 8.05, 1.35, 0.18], [2.85, 8.70, 2.45, 0.09]], rings: 8, sides: 6, sway0: 0.48, sway1: 0.94 },
        { pts: [[1.15, 7.65, -0.08, 0.28], [-0.45, 8.45, -1.25, 0.18], [-1.85, 9.15, -2.05, 0.09]], rings: 8, sides: 6, sway0: 0.50, sway1: 0.96 },
        { pts: [[1.68, 8.95, -0.18, 0.22], [3.25, 9.85, 0.25, 0.14], [4.65, 10.45, 0.48, 0.07]], rings: 7, sides: 6, sway0: 0.62, sway1: 1.02 },
        { pts: [[1.82, 9.45, -0.18, 0.20], [0.55, 10.35, 0.55, 0.13], [-0.65, 10.95, 1.02, 0.07]], rings: 7, sides: 6, sway0: 0.68, sway1: 1.05 },
      ],
      clouds: [
        { x: -3.55, y:  7.45, z:  1.45, rx: 2.35, ry: 0.88, rz: 1.95, clusters: 54, clusterSize: 0.58 },
        { x:  5.85, y:  8.85, z: -0.95, rx: 2.55, ry: 0.94, rz: 2.05, clusters: 58, clusterSize: 0.60 },
        { x:  2.75, y:  9.35, z:  2.25, rx: 2.15, ry: 0.88, rz: 1.85, clusters: 48, clusterSize: 0.56 },
        { x: -1.65, y:  9.75, z: -1.85, rx: 2.25, ry: 0.90, rz: 1.88, clusters: 48, clusterSize: 0.58 },
        { x:  4.25, y: 10.95, z:  0.42, rx: 2.10, ry: 0.88, rz: 1.78, clusters: 46, clusterSize: 0.56 },
        { x: -0.35, y: 11.45, z:  0.88, rx: 2.05, ry: 0.90, rz: 1.76, clusters: 46, clusterSize: 0.54 },
        { x:  1.95, y: 11.85, z: -0.18, rx: 2.48, ry: 1.05, rz: 2.12, clusters: 56, clusterSize: 0.60 },
      ],
    });
  }

  if (key === 'kettle_pools:emberleaf') {
    return buildTreeVariant({
      id: 'hero_emberleaf',
      seed: 8117,
      barkLayer: 2,
      leafCells: [6],
      palette: 4,
      rootLobes: 5,
      planes: 3,
      bow: 0.24,
      flatBottom: 0.45,
      swayRefH: 6.5,
      trunk: [
        [-0.20, -0.95,  0.00, 0.72],
        [ 0.00,  0.00,  0.00, 0.52],
        [ 0.55,  1.45, -0.18, 0.40],
        [ 1.35,  2.95, -0.26, 0.30],
        [ 2.15,  4.45, -0.18, 0.20],
        [ 2.85,  5.85, -0.12, 0.11],
      ],
      roots: makeSurfaceRoots(8161, 4, 0.40, 1.85),
      branches: [
        { pts: [[1.25, 2.80, -0.24, 0.24], [2.85, 3.65, -0.58, 0.16], [4.65, 4.35, -0.78, 0.09], [6.05, 4.82, -0.82, 0.045]], rings: 8, sides: 6, sway0: 0.42, sway1: 0.94 },
        { pts: [[0.95, 2.55, -0.22, 0.22], [-0.45, 3.55, -1.15, 0.14], [-1.75, 4.30, -1.95, 0.07]], rings: 7, sides: 6, sway0: 0.38, sway1: 0.86 },
        { pts: [[1.65, 3.60, -0.22, 0.20], [2.25, 4.45, 1.05, 0.13], [2.75, 5.10, 2.02, 0.07]], rings: 7, sides: 6, sway0: 0.48, sway1: 0.92 },
        { pts: [[2.05, 4.30, -0.18, 0.19], [1.05, 5.25, -1.35, 0.12], [0.15, 5.95, -2.15, 0.06]], rings: 7, sides: 6, sway0: 0.56, sway1: 0.96 },
        { pts: [[2.55, 5.25, -0.14, 0.16], [3.95, 6.08, 0.25, 0.10], [5.15, 6.62, 0.45, 0.05]], rings: 7, sides: 6, sway0: 0.64, sway1: 1.02 },
      ],
      clouds: [
        { x:  5.75, y: 5.35, z: -0.78, rx: 1.98, ry: 0.92, rz: 1.72, clusters: 46, clusterSize: 0.56 },
        { x: -1.55, y: 4.82, z: -1.85, rx: 1.92, ry: 0.96, rz: 1.72, clusters: 44, clusterSize: 0.56 },
        { x:  2.75, y: 5.65, z:  1.92, rx: 1.88, ry: 0.94, rz: 1.66, clusters: 44, clusterSize: 0.54 },
        { x:  0.18, y: 6.45, z: -2.05, rx: 1.96, ry: 1.02, rz: 1.76, clusters: 46, clusterSize: 0.56 },
        { x:  4.95, y: 7.05, z:  0.42, rx: 1.85, ry: 0.92, rz: 1.62, clusters: 44, clusterSize: 0.54 },
        { x:  2.45, y: 7.52, z: -0.18, rx: 2.38, ry: 1.24, rz: 2.15, clusters: 56, clusterSize: 0.60 },
        { x:  1.15, y: 5.35, z:  0.42, rx: 1.56, ry: 0.88, rz: 1.48, clusters: 36, clusterSize: 0.52 },
      ],
    });
  }

  if (key === 'lantern_roots:mangrove') {
    const rnd = mulberry32(8221);
    const branches = [];
    const lanterns = [];

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (rnd() - 0.5) * 0.24;
      const spread = 3.2 + rnd() * 2.1;
      const hJoin = 3.6 + rnd() * 1.9;
      const rMid = spread * (0.58 + rnd() * 0.14);
      const archY = hJoin * (0.54 + rnd() * 0.14);
      const rx0 = Math.cos(a) * spread, rz0 = Math.sin(a) * spread;
      const rx1 = Math.cos(a + 0.12) * rMid, rz1 = Math.sin(a + 0.12) * rMid;
      const rx2 = Math.cos(a) * 0.58, rz2 = Math.sin(a) * 0.58;
      branches.push({
        pts: [
          [rx0, -0.85, rz0, 0.24 + rnd() * 0.08],
          [rx0 * 0.88, 1.05, rz0 * 0.88, 0.22 + rnd() * 0.06],
          [rx1, archY, rz1, 0.24 + rnd() * 0.06],
          [rx2, hJoin, rz2, 0.28 + rnd() * 0.08],
        ],
        rings: 8, sides: 6, sway0: 0.0, sway1: 0.14, aoBase: 0.60, aoTop: 0.90,
      });
      if (i % 2 === 0) {
        lanterns.push({ x: rx1 * 0.88, y: archY - 0.18, z: rz1 * 0.88, cord: 0.55 + rnd() * 0.45, scale: 1.12 + rnd() * 0.24, swayMul: 0.25 });
      }
    }

    const limbs = [
      { pts: [[0.2, 5.2, -0.1, 0.58], [1.8, 7.2, 0.8, 0.40], [3.8, 8.9, 1.4, 0.24], [5.4, 10.2, 1.8, 0.10]], l: true },
      { pts: [[-0.2, 5.4, 0.1, 0.56], [-1.9, 7.4, -0.7, 0.38], [-3.9, 9.2, -1.2, 0.22], [-5.2, 10.4, -1.4, 0.10]], l: true },
      { pts: [[0.1, 5.8, 0.2, 0.52], [-0.4, 8.1, 2.1, 0.34], [-0.9, 10.1, 3.6, 0.18]], l: true },
      { pts: [[0.0, 5.8, -0.2, 0.52], [0.8, 8.2, -2.0, 0.34], [1.4, 10.2, -3.5, 0.18]], l: true },
      { pts: [[0.4, 7.4, -0.1, 0.42], [2.4, 9.8, -1.4, 0.26], [4.5, 11.4, -2.2, 0.12]], l: false },
      { pts: [[-0.3, 7.8, 0.1, 0.40], [-1.8, 10.6, 1.4, 0.24], [-3.2, 12.1, 2.2, 0.11]], l: false },
    ];
    for (const lb of limbs) {
      branches.push({ pts: lb.pts, rings: 8, sides: 7, sway0: 0.24, sway1: 0.88 });
      if (lb.l) {
        const pt = lb.pts[2];
        lanterns.push({ x: pt[0], y: pt[1] - 0.15, z: pt[2], cord: 0.85 + rnd() * 0.55, scale: 1.25 + rnd() * 0.22, swayMul: 0.72 });
      }
    }

    return buildTreeVariant({
      id: 'hero_mangrove',
      seed: 8221,
      barkLayer: 3,
      leafCells: [7],
      palette: 5,
      isWaterTree: true,
      planes: 3,
      bow: 0.24,
      swayRefH: 10.0,
      trunk: [
        [ 0.00,  3.20,  0.00, 0.96],
        [ 0.12,  4.80, -0.05, 0.84],
        [ 0.26,  6.50, -0.14, 0.68],
        [ 0.08,  8.40, -0.08, 0.48],
        [ 0.22, 10.50,  0.06, 0.30],
        [ 0.12, 12.40,  0.02, 0.14],
      ],
      flareRoot: false,
      branches,
      lanterns,
      baseSlabs: [[0, 0, 2.8, -0.5, 4.5]],
      clouds: [
        { x:  0.25, y: 12.90, z:  0.00, rx: 3.15, ry: 1.65, rz: 2.95, clusters: 62, clusterSize: 0.68 },
        { x:  5.05, y: 10.75, z:  1.65, rx: 2.55, ry: 1.32, rz: 2.28, clusters: 48, clusterSize: 0.64 },
        { x: -4.85, y: 10.95, z: -1.35, rx: 2.48, ry: 1.30, rz: 2.24, clusters: 48, clusterSize: 0.64 },
        { x: -0.92, y: 10.65, z:  3.35, rx: 2.38, ry: 1.24, rz: 2.12, clusters: 46, clusterSize: 0.62 },
        { x:  1.45, y: 10.75, z: -3.28, rx: 2.38, ry: 1.24, rz: 2.12, clusters: 46, clusterSize: 0.62 },
        { x:  4.25, y: 12.05, z: -2.05, rx: 2.32, ry: 1.22, rz: 2.08, clusters: 44, clusterSize: 0.60 },
        { x: -3.05, y: 12.45, z:  2.05, rx: 2.32, ry: 1.22, rz: 2.08, clusters: 44, clusterSize: 0.60 },
        { x:  2.15, y: 13.75, z:  1.15, rx: 2.12, ry: 1.18, rz: 1.96, clusters: 40, clusterSize: 0.58 },
        { x: -1.95, y: 13.65, z: -1.10, rx: 2.10, ry: 1.16, rz: 1.94, clusters: 40, clusterSize: 0.58 },
      ],
    });
  }

  if (key === 'blossom_sister:blossom_tree') {
    return buildTreeVariant({
      id: 'hero_blossom_sister',
      seed: 8353,
      barkLayer: 2,
      leafCells: [5],
      palette: 3,
      rootLobes: 6,
      blossomProb: 0.90,
      planes: 3,
      bow: 0.28,
      swayRefH: 6.8,
      trunk: [
        [ 0.10, -0.95,  0.00, 0.88],
        [ 0.00,  0.00,  0.00, 0.66],
        [-0.22,  1.45,  0.08, 0.50],
        [-0.78,  2.95, -0.06, 0.38],
        [-1.38,  4.45, -0.18, 0.28],
        [-1.85,  5.95, -0.22, 0.18],
        [-2.05,  7.25, -0.18, 0.09],
      ],
      roots: makeSurfaceRoots(8389, 5, 0.44, 2.25),
      branches: [
        { pts: [[-0.65, 2.85, -0.02, 0.28], [-2.15, 3.72, 0.18, 0.19], [-3.75, 4.45, 0.28, 0.12], [-4.85, 4.95, 0.24, 0.06]], rings: 8, sides: 6, sway0: 0.38, sway1: 0.92 },
        { pts: [[-0.95, 3.45, -0.10, 0.24], [0.25, 4.35, -0.65, 0.16], [1.45, 5.10, -1.05, 0.09]], rings: 7, sides: 6, sway0: 0.42, sway1: 0.90 },
        { pts: [[-1.25, 4.10, -0.14, 0.22], [-1.75, 5.05, 1.35, 0.14], [-2.25, 5.75, 2.45, 0.08]], rings: 7, sides: 6, sway0: 0.50, sway1: 0.96 },
        { pts: [[-1.35, 4.35, -0.18, 0.22], [-1.68, 5.25, -1.55, 0.14], [-1.95, 5.95, -2.55, 0.08]], rings: 7, sides: 6, sway0: 0.52, sway1: 0.96 },
        { pts: [[-1.78, 5.65, -0.20, 0.18], [-3.15, 6.62, -0.45, 0.12], [-4.15, 7.25, -0.58, 0.06]], rings: 7, sides: 6, sway0: 0.64, sway1: 1.02 },
        { pts: [[-1.88, 6.10, -0.22, 0.16], [-0.55, 7.10, 0.35, 0.10], [0.65, 7.75, 0.72, 0.05]], rings: 7, sides: 6, sway0: 0.68, sway1: 1.05 },
      ],
      clouds: [
        { x: -1.75, y: 7.75, z: -0.18, rx: 2.65, ry: 1.48, rz: 2.42, clusters: 58, clusterSize: 0.64 },
        { x: -4.45, y: 5.55, z:  0.22, rx: 2.15, ry: 1.24, rz: 1.92, clusters: 46, clusterSize: 0.58 },
        { x:  1.25, y: 5.65, z: -0.92, rx: 1.92, ry: 1.18, rz: 1.76, clusters: 42, clusterSize: 0.56 },
        { x: -2.18, y: 6.25, z:  2.12, rx: 1.98, ry: 1.20, rz: 1.78, clusters: 44, clusterSize: 0.56 },
        { x: -1.92, y: 6.38, z: -2.15, rx: 1.98, ry: 1.22, rz: 1.78, clusters: 44, clusterSize: 0.56 },
        { x: -3.85, y: 7.55, z: -0.45, rx: 1.90, ry: 1.12, rz: 1.72, clusters: 40, clusterSize: 0.54 },
        { x:  0.48, y: 7.95, z:  0.58, rx: 1.82, ry: 1.10, rz: 1.66, clusters: 40, clusterSize: 0.54 },
        { x: -0.45, y: 5.95, z:  1.25, rx: 1.62, ry: 1.05, rz: 1.52, clusters: 34, clusterSize: 0.52 },
      ],
    });
  }

  return null;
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

function seatTree(terrain, variant, x, oldY, z, targetYaw, s) {
  if (!terrain) return { x, y: oldY, z, yaw: targetYaw, s, minClearance: 3.0, footGap: -0.5, slope: 0 };
  const gh = terrain.heightAt(x, z);
  const rFoot = 0.85 * s;
  let hMin = gh;
  for (let k = 0; k < 8; k++) {
    const ang = k * (Math.PI / 4);
    const hk = terrain.heightAt(x + Math.cos(ang) * rFoot, z + Math.sin(ang) * rFoot);
    if (hk < hMin) hMin = hk;
  }
  const gx = (terrain.heightAt(x + 2, z) - terrain.heightAt(x - 2, z)) * 0.25;
  const gz = (terrain.heightAt(x, z + 2) - terrain.heightAt(x, z - 2)) * 0.25;
  const slope = Math.hypot(gx, gz);

  const downhillDrop = gh - hMin;
  const sink = Math.min(0.45 * s, Math.max(0.08 * s, downhillDrop * 0.56 + 0.06 * s));
  let y = gh - sink;

  const leanLen = Math.hypot(variant.leanX, variant.leanZ);
  const ldx = leanLen > 0.05 ? variant.leanX / leanLen : -1;
  const ldz = leanLen > 0.05 ? variant.leanZ / leanLen : 0;
  const uphillOf = (yaw) => {
    const c = Math.cos(yaw), sn = Math.sin(yaw);
    return gx * (ldx * c + ldz * sn) + gz * (-ldx * sn + ldz * c);
  };

  let bestYaw = targetYaw;
  let bestClr = crownClearance(terrain, variant, x, y, z, targetYaw, s);
  if (uphillOf(targetYaw) > 0.08 || bestClr < 2.1) {
    let bestScore = -1e9;
    for (let deg = -180; deg <= 175; deg += 5) {
      const cand = targetYaw + deg * (Math.PI / 180);
      const clr = crownClearance(terrain, variant, x, y, z, cand, s);
      const up = uphillOf(cand);
      const score = Math.min(clr, 3.6) * 2.4 - Math.max(0, up - 0.04) * 7.5 - Math.abs(deg) * 0.006;
      if (score > bestScore) {
        bestScore = score;
        bestYaw = cand;
        bestClr = clr;
      }
    }
  }

  if (bestClr < 1.55) {
    const maxSafeY = hMin + 0.65 * s;
    const lift = Math.min(1.65 - bestClr, Math.max(0, maxSafeY - y));
    y += lift;
    bestClr += lift;
  }

  return { x, y, z, yaw: bestYaw, s, minClearance: bestClr, footGap: (y - 0.95 * s) - hMin, slope };
}

function angDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

function shareGeoWithInstAttr(src, instAttr) {
  const g = new THREE.BufferGeometry();
  for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
  if (src.index) g.setIndex(src.index);
  g.boundingBox = src.boundingBox;
  g.boundingSphere = src.boundingSphere;
  g.setAttribute('iTree', instAttr);
  return g;
}

// ---------------------------------------------------------------------------------- 1. public island builder (with anti-clone!)
export function buildIslandTrees(list, terrain, addDisc) {
  const group = new THREE.Group();
  group.name = 'island-trees';
  const batches = [];
  const diagnostics = [];

  const res = getTreeResources();
  const variants = createIslandVariants();

  // Track placed trees to guarantee nearby groves (within 58 m) NEVER clone silhouette or lean direction!
  const placed = [];
  const buckets = new Map();
  const q = new THREE.Quaternion();
  const qTilt = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const sc = new THREE.Vector3();

  for (let idx = 0; idx < list.length; idx++) {
    const [rx, ry, rz, , rs] = list[idx];
    const hVar = hashCoord(rx, rz, 17 + idx * 13);
    const hYaw = hashCoord(rx, rz, 89 + idx * 29);
    const hCol = hashCoord(rx, rz, 53 + idx * 7);
    const hBlossom = hashCoord(rx + idx * 7.13, rz - idx * 11.71, 313);
    const hTone = hashCoord(rx, rz, 149);
    const hPhase = hashCoord(rx, rz, 211);
    const hW = hashCoord(rx, rz, 401 + idx * 3);
    const hH = hashCoord(rx, rz, 443 + idx * 5);
    const hPitch = hashCoord(rx, rz, 509 + idx * 11);
    const hRoll = hashCoord(rx, rz, 577 + idx * 17);

    // Rich ecological candidate pools (varied shapes & species at every elevation!)
    let pool;
    if (ry < 45) {
      // Coastal lowlands: all 3 distinct pines + oak + tiered cloud + arched oak (no single-species clones!)
      pool = [3, 4, 5, 0, 10, 1, 11];
    } else if (ry >= 132) {
      // Mountain shoulders: spire fir, broad cedar, windswept pines, tiered & twin oak
      pool = [6, 7, 3, 4, 10, 2, 5];
    } else {
      // Cosmos meadow: all broadleaf oaks, blossom trees, tiered cloud, golden grove & occasional pine/fir
      pool = [0, 1, 2, 8, 9, 10, 11, 5, 6, 4];
    }

    // Gather neighbors within 58 m
    const usedVars = new Set();
    const usedYaws = [];
    for (const prev of placed) {
      const dx = rx - prev.x, dz = rz - prev.z;
      if (dx * dx + dz * dz < 58 * 58) {
        usedVars.add(prev.varIdx);
        usedYaws.push(prev.yaw);
      }
    }

    // Prefer a variant from the ecological pool that NO neighbor within 58 m uses
    const fresh = pool.filter((v) => !usedVars.has(v));
    const pickPool = fresh.length ? fresh : pool;
    let varIdx = pickPool[Math.floor(hVar * pickPool.length) % pickPool.length];
    let variant = variants[varIdx];

    // Generate full 360° organic yaw (completely replacing uniform props.json yaws 1.51..2.04 rad!)
    // Spread at least 65° away from any neighbor within 58 m
    let targetYaw = hYaw * Math.PI * 2;
    if (usedYaws.length) {
      let bestYaw = targetYaw, bestMinDiff = -1;
      for (let k = 0; k < 16; k++) {
        const cand = ((hYaw + k / 16) % 1) * Math.PI * 2;
        let minD = Math.PI;
        for (const oy of usedYaws) {
          const d = angDiff(cand, oy);
          if (d < minD) minD = d;
        }
        if (minD > bestMinDiff) {
          bestMinDiff = minD;
          bestYaw = cand;
        }
      }
      targetYaw = bestYaw;
    }

    // Subtle non-uniform proportions so even distant oaks/pines feel individually grown
    const sW = rs * (0.88 + hW * 0.26);
    const sH = rs * (0.88 + hH * 0.28);
    const seatScale = Math.max(sW, sH);

    let seated = seatTree(terrain, variant, rx, ry, rz, targetYaw, seatScale);
    if (seated.slope > 0.34 && (varIdx === 3 || varIdx === 4) && seated.minClearance < 1.8) {
      varIdx = usedVars.has(6) ? 7 : 6;
      variant = variants[varIdx];
      seated = seatTree(terrain, variant, rx, ry, rz, targetYaw, seatScale);
    }

    const isBlossom = (varIdx === 8 || varIdx === 9)
      ? 1.0
      : (variant.blossomChance > 0 && hBlossom < variant.blossomChance ? 1.0 : 0.0);

    const { x, y, z, yaw } = seated;
    const tiltX = (hPitch - 0.5) * 0.14; // ±4° natural lean
    const tiltZ = (hRoll - 0.5) * 0.14;
    q.setFromAxisAngle(up, yaw);
    qTilt.setFromEuler(euler.set(tiltX, 0, tiltZ));
    q.multiply(qTilt);
    const matrix = new THREE.Matrix4().compose(p.set(x, y, z), q, sc.set(sW, sH, sW));

    placed.push({ x, z, varIdx, yaw });

    const bx = Math.floor(x / BATCH_SIZE);
    const bz = Math.floor(z / BATCH_SIZE);
    const key = `${bx},${bz}:${varIdx}`;
    let bucket = buckets.get(key);
    if (!bucket) buckets.set(key, (bucket = { varIdx, items: [] }));
    bucket.items.push({ matrix, attrs: [hCol, isBlossom, hTone, hPhase] });

    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    for (let si = 0; si < variant.slabs.length; si++) {
      const [lx, lz, r, y0, y1] = variant.slabs[si];
      const isCrown = si >= variant.trunkSlabsCount;
      addDisc({
        x: (lx * cs + lz * sn) * sW + x,
        z: (-lx * sn + lz * cs) * sW + z,
        r: r * sW * (isCrown ? 0.62 : 0.95),
        y0: y + y0 * sH,
        y1: y + y1 * sH,
      });
    }

    diagnostics.push({
      index: idx,
      variant: variant.id,
      blossom: isBlossom > 0.5,
      x: +x.toFixed(2),
      y: +y.toFixed(2),
      z: +z.toFixed(2),
      yawDeg: +((yaw * 180 / Math.PI + 360) % 360).toFixed(1),
      scaleW: +sW.toFixed(3),
      scaleH: +sH.toFixed(3),
      slopeDeg: +(Math.atan(seated.slope) * 180 / Math.PI).toFixed(1),
      minClearance: +seated.minClearance.toFixed(2),
      footGap: +seated.footGap.toFixed(2),
    });
  }

  for (const { varIdx, items } of buckets.values()) {
    const v = variants[varIdx];
    const n = items.length;
    const attrData = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) attrData.set(items[i].attrs, i * 4);
    const instAttr = new THREE.InstancedBufferAttribute(attrData, 4);

    const bMesh = new THREE.InstancedMesh(shareGeoWithInstAttr(v.barkGeo, instAttr), res.barkMat, n);
    const fMesh = new THREE.InstancedMesh(shareGeoWithInstAttr(v.foliageGeo, instAttr), res.foliageMat, n);
    for (let i = 0; i < n; i++) {
      bMesh.setMatrixAt(i, items[i].matrix);
      fMesh.setMatrixAt(i, items[i].matrix);
    }
    bMesh.instanceMatrix.needsUpdate = true;
    fMesh.instanceMatrix.needsUpdate = true;
    bMesh.computeBoundingSphere();
    fMesh.computeBoundingSphere();
    bMesh.boundingSphere.radius += WIND_MARGIN;
    fMesh.boundingSphere.radius += WIND_MARGIN + 1.6;
    bMesh.renderOrder = 54;
    fMesh.renderOrder = 56;
    group.add(bMesh, fMesh);
    batches.push({ mesh: bMesh, sphere: bMesh.boundingSphere, maxDist: MAX_DIST });
    batches.push({ mesh: fMesh, sphere: fMesh.boundingSphere, maxDist: MAX_DIST });
  }

  return { group, batches, diagnostics, count: list.length };
}

export const buildGhibliTrees = buildIslandTrees;

// ---------------------------------------------------------------------------------- 2. town tree stripping & multi-variant builder
function isOldTreeVertex(tree, px, py, pz, mat, wind) {
  const r2 = px * px + py * py;
  const id = tree.id;

  if (id === 'p_tree_apple') {
    if (mat === 12) return pz > 1.25 && pz < 5.25 && r2 < 2.85 * 2.85;
    if (mat === 3) {
      if (pz > -0.45 && pz <= 1.55 && r2 < 0.42 * 0.42) return true;
      if (pz > 1.45 && pz < 2.85 && r2 < 1.38 * 1.38 && py > -1.10) return true;
      return false;
    }
    if (mat === 16) return pz > 1.25 && pz < 5.10 && r2 < 2.55 * 2.55 && wind > 0;
    return false;
  }

  if (id === 'p_tree_pine') {
    if (mat === 12) return px > -0.25 && px < 4.95 && Math.abs(py) < 2.35 && pz > 2.85 && pz < 5.75;
    if (mat === 3) return px > -1.25 && px < 3.85 && Math.abs(py) < 1.25 && pz > -0.45 && pz < 4.95;
    return false;
  }

  if (id === 'p_tree_cypress') {
    if (mat === 12) return pz > 0.35 && pz < 9.35 && r2 < 1.55 * 1.55;
    if (mat === 3) return pz > -0.45 && pz < 1.55 && r2 < 0.38 * 0.38;
    return false;
  }

  if (id === 'p_tree_bench') {
    if (mat === 12) return pz > 2.75 && pz < 8.85 && r2 < 4.35 * 4.35;
    if (mat === 3) return pz > 0.25 && pz < 5.65 && r2 < 1.95 * 1.95;
    return false;
  }

  return false;
}

export function stripOldTownTreesFromChunk(chunkMeta, buf, townTrees) {
  const blds = chunkMeta.buildings || [];
  if (!blds.some((id) => id.startsWith('p_tree_'))) return null;

  const [cx0, cy0, cz0] = chunkMeta.center;
  const [ex, ey, ez] = chunkMeta.extent;
  const [ax0, ay0, az0, ax1, ay1, az1] = chunkMeta.aabb;

  const nearby = [];
  for (const t of townTrees) {
    const pad = t.id === 'p_tree_bench' ? 5.2 : t.id === 'p_tree_pine' ? 5.8 : 3.6;
    const [tx, ty, tz] = t.pos;
    if (tx + pad < ax0 || tx - pad > ax1 || tz + pad < az0 || tz - pad > az1) continue;
    if (ty + 11.0 < ay0 || ty - 1.5 > ay1) continue;
    const rad = (t.yaw * Math.PI) / 180;
    nearby.push({ id: t.id, tx, ty, tz, c: Math.cos(rad), sn: Math.sin(rad) });
  }
  if (!nearby.length) return null;

  const nVerts = chunkMeta.verts;
  const posArr = new Int16Array(buf, chunkMeta.pos, nVerts * 4);
  const idxCount = chunkMeta.index[2];
  const srcIdx = chunkMeta.index32
    ? new Uint32Array(buf, chunkMeta.idx, idxCount)
    : new Uint16Array(buf, chunkMeta.idx, idxCount);

  const sx = ex / 32767, sy = ey / 32767, sz = ez / 32767;
  const removeVert = new Uint8Array(nVerts);
  let marked = 0;

  for (let vi = 0; vi < nVerts; vi++) {
    const base = vi * 4;
    const mw = posArr[base + 3];
    const mat = mw & 31;
    if (mat !== 3 && mat !== 12 && mat !== 16) continue;
    const wind = (mw >> 5) & 31;
    const wx = cx0 + posArr[base + 0] * sx;
    const wy = cy0 + posArr[base + 1] * sy;
    const wz = cz0 + posArr[base + 2] * sz;

    for (let ti = 0; ti < nearby.length; ti++) {
      const t = nearby[ti];
      const dx = wx - t.tx;
      const dz = wz - t.tz;
      if (dx * dx + dz * dz > 36.0) continue;
      const px = -dx * t.c - dz * t.sn;
      const py = -dx * t.sn + dz * t.c;
      const pz = wy - t.ty;
      if (isOldTreeVertex(t, px, py, pz, mat, wind)) {
        removeVert[vi] = 1;
        marked++;
        break;
      }
    }
  }
  if (!marked) return null;

  const out = new (chunkMeta.index32 ? Uint32Array : Uint16Array)(idxCount);
  const srcEnds = chunkMeta.index;
  const newEnds = [0, 0, 0];
  let w = 0;
  let start = 0;

  for (let lod = 0; lod < 3; lod++) {
    const end = srcEnds[lod];
    for (let i = start; i < end; i += 3) {
      const a = srcIdx[i], b = srcIdx[i + 1], c = srcIdx[i + 2];
      if (removeVert[a] + removeVert[b] + removeVert[c] >= 2) continue;
      out[w++] = a;
      out[w++] = b;
      out[w++] = c;
    }
    newEnds[lod] = w;
    start = end;
  }

  return { idx: out.subarray(0, w), index: newEnds, removedTris: (idxCount - w) / 3 };
}

export function buildTownTrees(townMeta) {
  const entries = (townMeta.buildings || []).filter((b) => b.id && b.id.startsWith('p_tree_'));
  const group = new THREE.Group();
  group.name = `town-trees-${townMeta.id}`;
  const casters = [];
  if (!entries.length) return { group, casters, count: 0 };

  const res = getTreeResources();
  const variantPools = createTownVariants();
  const buckets = new Map();

  for (let i = 0; i < entries.length; i++) {
    const it = entries[i];
    const pool = variantPools[it.id];
    if (!pool) continue;
    const [x, y, z] = it.pos;
    const subIdx = Math.floor(hashCoord(x, z, 37 + i * 11) * pool.length) % pool.length;
    const key = `${it.id}:${subIdx}`;
    let arr = buckets.get(key);
    if (!arr) buckets.set(key, (arr = { v: pool[subIdx], items: [] }));
    arr.items.push(it);
  }

  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const sc = new THREE.Vector3();

  for (const { v, items } of buckets.values()) {
    const n = items.length;
    const attrData = new Float32Array(n * 4);
    const matrices = [];

    for (let i = 0; i < n; i++) {
      const it = items[i];
      const [x, y, z] = it.pos;
      const baseYaw = -(it.yaw * Math.PI) / 180;
      const hJit = hashCoord(x, z, 193);
      const hS1 = hashCoord(x, z, 269);
      const hS2 = hashCoord(x, z, 311);

      let yawRad = baseYaw;
      let sx = 1, sy = 1;
      if (it.id === 'p_tree_cypress') {
        yawRad = hJit * Math.PI * 2;
        sx = 0.90 + hS1 * 0.22;
        sy = 0.88 + hS2 * 0.24;
      } else if (it.id === 'p_tree_pine') {
        yawRad = baseYaw + (hJit - 0.5) * 0.96; // ±27.5° natural variety around prevailing sea wind
        sx = 0.92 + hS1 * 0.18;
        sy = 0.90 + hS2 * 0.20;
      } else if (it.id === 'p_tree_apple') {
        yawRad = baseYaw + (hJit - 0.5) * 0.28; // keep ladder aligned cleanly
        sx = 0.91 + hS1 * 0.20;
        sy = 0.90 + hS2 * 0.22;
      }

      q.setFromAxisAngle(up, yawRad);
      matrices.push(new THREE.Matrix4().compose(p.set(x, y, z), q, sc.set(sx, sy, sx)));
      attrData[i * 4 + 0] = hashCoord(x, z, 67);
      attrData[i * 4 + 1] = 0.0;
      attrData[i * 4 + 2] = hashCoord(x, z, 131);
      attrData[i * 4 + 3] = hashCoord(x, z, 223);
    }

    const instAttr = new THREE.InstancedBufferAttribute(attrData, 4);
    const bMesh = new THREE.InstancedMesh(shareGeoWithInstAttr(v.barkGeo, instAttr), res.townBarkMat, n);
    const fMesh = new THREE.InstancedMesh(shareGeoWithInstAttr(v.foliageGeo, instAttr), res.townFoliageMat, n);
    bMesh.userData.shadowMat = res.shadowBarkMat;
    fMesh.userData.shadowMat = res.shadowFoliageMat;

    for (let i = 0; i < n; i++) {
      bMesh.setMatrixAt(i, matrices[i]);
      fMesh.setMatrixAt(i, matrices[i]);
    }
    bMesh.instanceMatrix.needsUpdate = true;
    fMesh.instanceMatrix.needsUpdate = true;
    bMesh.computeBoundingSphere();
    fMesh.computeBoundingSphere();
    bMesh.boundingSphere.radius += WIND_MARGIN;
    fMesh.boundingSphere.radius += WIND_MARGIN + 1.4;
    bMesh.renderOrder = 51;
    fMesh.renderOrder = 53;
    group.add(bMesh, fMesh);
    casters.push(bMesh, fMesh);

    if (v.decorGeo) {
      const dMesh = new THREE.InstancedMesh(shareGeoWithInstAttr(v.decorGeo, instAttr), res.decorMat, n);
      for (let i = 0; i < n; i++) dMesh.setMatrixAt(i, matrices[i]);
      dMesh.instanceMatrix.needsUpdate = true;
      dMesh.computeBoundingSphere();
      dMesh.boundingSphere.radius += WIND_MARGIN;
      dMesh.renderOrder = 54;
      group.add(dMesh);
    }
  }

  return { group, casters, count: entries.length };
}

// ---------------------------------------------------------------------------------- 3. hidden-place hero tree builder
export const HERO_TREE_KEYS = new Set([
  'wish_pine:pine',
  'kettle_pools:emberleaf',
  'lantern_roots:mangrove',
  'blossom_sister:blossom_tree',
]);

const _heroCache = new Map();

export function buildHeroTree(placeId, modelKey, items, info, addDisc) {
  const key = `${placeId}:${modelKey}`;
  let v = _heroCache.get(key);
  if (!v) {
    v = createHeroVariant(key);
    if (!v) return null;
    _heroCache.set(key, v);
  }
  const res = getTreeResources();
  const n = items.length;
  const attrData = new Float32Array(n * 4);
  const matrices = [];
  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const e = new THREE.Euler();
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const sc = new THREE.Vector3();

  for (let i = 0; i < n; i++) {
    const it = items[i];
    const s = Array.isArray(it.scale) ? it.scale : [it.scale ?? 1, it.scale ?? 1, it.scale ?? 1];
    const yaw = it.yaw || 0;
    const [x, y, z] = it.pos;
    q.setFromAxisAngle(up, yaw);
    if (it.rot) q.multiply(q2.setFromEuler(e.set(it.rot[0] || 0, it.rot[1] || 0, it.rot[2] || 0, 'YXZ')));
    matrices.push(new THREE.Matrix4().compose(p.set(x, y, z), q, sc.set(s[0], s[1], s[2])));

    attrData[i * 4 + 0] = hashCoord(x, z, 73);
    attrData[i * 4 + 1] = key === 'blossom_sister:blossom_tree' ? 1.0 : 0.0;
    attrData[i * 4 + 2] = 0.25 + 0.5 * hashCoord(x, z, 157);
    attrData[i * 4 + 3] = hashCoord(x, z, 251);

    if (addDisc && info?.collide !== false) {
      const su = Math.max(s[0], s[1], s[2]);
      const c = Math.cos(yaw), sn = Math.sin(yaw);
      for (let si = 0; si < v.slabs.length; si++) {
        const [lx, lz, r, y0, y1] = v.slabs[si];
        const isCrown = si >= v.trunkSlabsCount;
        addDisc({
          x: (lx * c + lz * sn) * su + x,
          z: (-lx * sn + lz * c) * su + z,
          r: r * su * (isCrown ? 0.62 : 0.90),
          y0: y + y0 * su,
          y1: y + y1 * su,
        });
      }
    }
  }

  const instAttr = new THREE.InstancedBufferAttribute(attrData, 4);
  const meshes = [];
  const bMesh = new THREE.InstancedMesh(shareGeoWithInstAttr(v.barkGeo, instAttr), res.barkMat, n);
  const fMesh = new THREE.InstancedMesh(shareGeoWithInstAttr(v.foliageGeo, instAttr), res.foliageMat, n);
  for (let i = 0; i < n; i++) {
    bMesh.setMatrixAt(i, matrices[i]);
    fMesh.setMatrixAt(i, matrices[i]);
  }
  bMesh.instanceMatrix.needsUpdate = true;
  fMesh.instanceMatrix.needsUpdate = true;
  bMesh.computeBoundingSphere();
  fMesh.computeBoundingSphere();
  bMesh.boundingSphere.radius += WIND_MARGIN + 1.5;
  fMesh.boundingSphere.radius += WIND_MARGIN + 2.0;
  bMesh.renderOrder = 298;
  fMesh.renderOrder = 299;
  meshes.push(bMesh, fMesh);

  if (v.decorGeo) {
    const dMesh = new THREE.InstancedMesh(shareGeoWithInstAttr(v.decorGeo, instAttr), res.decorMat, n);
    for (let i = 0; i < n; i++) dMesh.setMatrixAt(i, matrices[i]);
    dMesh.instanceMatrix.needsUpdate = true;
    dMesh.computeBoundingSphere();
    dMesh.boundingSphere.radius += WIND_MARGIN + 1.0;
    dMesh.renderOrder = 301;
    meshes.push(dMesh);
  }

  return { meshes, variant: v };
}
