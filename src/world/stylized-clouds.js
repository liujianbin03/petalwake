// Ghibli / anime-inspired 3D volumetric painterly cloud system with full dual-core wake physics.
//
// Architecture:
//   1. Startup (<2 ms): GPU-bakes a crisp 1024x1024 (2x2 atlas) procedural cumulus puff texture
//      using smooth metaball silhouettes + multi-octave inverted Worley cauliflower bulges:
//        R = sculpted fluffy alpha, G/B = local cauliflower normal XY, A = cavity AO / thickness.
//   2. Main 3D Clouds (world pass, 4x MSAA, 1 InstancedMesh):
//        - ~118 multi-lobe 3D cumulus clouds across 3 tiers (low interactive clouds + 3-cloud
//          fly-through chain + Mount Wren summit cap + mid Ghibli towers + clustered sea horizon).
//        - Persistent 12-second cloud-wake scar trail (drifts WITH the clouds on the wind!) with
//          fragment-level continuous 3D capsule carving, counter-rotating twin-vortex UV rim curl,
//          downwash trough / upwash lip highlight, and elastic CPU lobe push-aside.
//   3. Wake-Torn Cloud Wisps (overlay pass, 4x MSAA, 1 InstancedMesh sharing the same 1024px atlas):
//        - Up to 480 Ghibli-shaded cotton cloud wisps torn straight off cloud crowns & rims by the
//          broom's counter-rotating twin vortices, advected by vortex.sample(), spinning with vortex
//          circulation, plus 360-degree cloud-break ring waves on entry & exit.
//   4. Synchronized 512x512x2 ground shadow & ocean reflection weather map via U.uCloudMap (0 extra samplers).
import * as THREE from 'three';
import { U } from '../core/ctx.js';
import { NOISE, ATMOSPHERE, TERRAIN_LOOKUP } from '../shaders/common.js';
import { CLOUD_MAP_SIZE, mulberry32 } from './cloudfield.js';

const WIND_SPEED = 11.0;          // m/s, matches uCloudXform & cloudfield
const MAP_N = 512;
const HALF_MAP = CLOUD_MAP_SIZE * 0.5;
const TEX_M = CLOUD_MAP_SIZE / MAP_N;
const WAKE_SLOTS = 24;            // persistent cloud-scar nodes (continuous 3D wake capsules)
const SCAR_LIFE = 12.0;           // seconds a carved cloud tunnel lingers & gently heals
const SCAR_STEP = 13.5;           // metres between recorded scar stations
const MAX_WISPS = 480;            // max wake-torn Ghibli cotton wisps alive at once
const SUN_ISLAND = [-0.5104, 0.5592, -0.6533];

const mod = (a, n) => ((a % n) + n) % n;
const wrapSigned = (v, period) => {
  const h = period * 0.5;
  return mod(v + h, period) - h;
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

// ------------------------------------------------------------------ 1024x1024 Procedural Puff Atlas Baker
const ATLAS_VERT = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const ATLAS_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453123);
}

// Smooth inverted Worley cellular bulges -> authentic rounded cauliflower cloud tufts with zero grain
float worleyBillow(vec2 p) {
  vec2 n = floor(p), f = fract(p);
  float d1 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = 0.14 + 0.72 * hash2(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      d1 = min(d1, d);
    }
  }
  return clamp(1.0 - sqrt(d1) * 1.08, 0.0, 1.0);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float puffHeight(vec2 q, int variant) {
  float d = 10.0;
  vec2 seedOff = vec2(0.0);
  if (variant == 0) {
    d = smin(length((q - vec2(0.0, 0.04)) * vec2(1.0, 1.06)) - 0.56, length(q - vec2(-0.34, -0.10)) - 0.36, 0.24);
    d = smin(d, length(q - vec2(0.36, -0.08)) - 0.35, 0.24);
    d = smin(d, length(q - vec2(0.08, 0.28)) - 0.33, 0.22);
    d = smin(d, length(q - vec2(-0.22, 0.22)) - 0.30, 0.22);
    d = smin(d, length((q - vec2(0.0, -0.26)) * vec2(0.75, 1.35)) - 0.36, 0.26);
    seedOff = vec2(3.1, 7.4);
  } else if (variant == 1) {
    d = smin(length((q - vec2(0.0, -0.06)) * vec2(0.84, 1.18)) - 0.54, length(q - vec2(-0.44, -0.10)) - 0.33, 0.26);
    d = smin(d, length(q - vec2(0.45, -0.12)) - 0.34, 0.26);
    d = smin(d, length(q - vec2(-0.16, 0.18)) - 0.34, 0.24);
    d = smin(d, length(q - vec2(0.20, 0.16)) - 0.32, 0.24);
    seedOff = vec2(19.7, 2.3);
  } else if (variant == 2) {
    d = smin(length(q - vec2(-0.04, 0.14)) - 0.44, length(q - vec2(0.24, -0.06)) - 0.38, 0.24);
    d = smin(d, length(q - vec2(-0.30, -0.14)) - 0.36, 0.24);
    d = smin(d, length(q - vec2(0.14, 0.34)) - 0.28, 0.22);
    d = smin(d, length(q - vec2(-0.18, 0.30)) - 0.26, 0.22);
    d = smin(d, length((q - vec2(0.02, -0.24)) * vec2(0.78, 1.3)) - 0.34, 0.24);
    seedOff = vec2(41.2, 13.8);
  } else {
    d = smin(length((q - vec2(0.02, 0.02)) * vec2(0.92, 1.10)) - 0.50, length(q - vec2(-0.36, 0.06)) - 0.32, 0.28);
    d = smin(d, length(q - vec2(0.34, -0.12)) - 0.34, 0.28);
    d = smin(d, length(q - vec2(-0.06, -0.22)) - 0.32, 0.26);
    d = smin(d, length(q - vec2(0.18, 0.24)) - 0.28, 0.25);
    seedOff = vec2(67.5, 29.1);
  }

  float base = clamp(-d * 1.45, 0.0, 1.0);
  base = pow(base, 0.72);

  float w1 = worleyBillow(q * 3.1 + seedOff);
  float w2 = worleyBillow(q * 6.2 - seedOff * 0.7 + vec2(4.2, -3.1));
  float w3 = worleyBillow(q * 11.4 + seedOff * 1.3 + vec2(-6.1, 5.4));

  float edgeMask = smoothstep(0.0, 0.58, base);
  float insideMask = smoothstep(0.04, 0.34, base);
  float radialGuard = 1.0 - smoothstep(0.72, 0.96, length(q));
  float detail = (w1 * 0.58 + w2 * 0.30 + w3 * 0.12 - 0.44);
  float h = (base + detail * mix(0.36, 0.22, edgeMask) * insideMask) * radialGuard;
  return clamp(h, 0.0, 1.0);
}

void main() {
  vec2 tile = floor(vUv * 2.0);
  int variant = int(tile.x) + int(tile.y) * 2;
  vec2 localUv = fract(vUv * 2.0);
  vec2 q = localUv * 2.0 - 1.0;

  float h = puffHeight(q, variant);
  float eps = 0.016;
  float hx = puffHeight(q + vec2(eps, 0.0), variant) - puffHeight(q - vec2(eps, 0.0), variant);
  float hy = puffHeight(q + vec2(0.0, eps), variant) - puffHeight(q - vec2(0.0, eps), variant);
  vec3 n = normalize(vec3(-hx * 2.25, -hy * 2.25, 0.44 + h * 0.62));

  float alpha = smoothstep(0.09, 0.44, h);
  float thickness = smoothstep(0.06, 0.86, h);

  gl_FragColor = vec4(alpha, n.x * 0.5 + 0.5, n.y * 0.5 + 0.5, thickness);
}
`;

function bakePuffAtlas(renderer) {
  const rt = new THREE.WebGLRenderTarget(1024, 1024, {
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    depthBuffer: false,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: true,
  });
  rt.texture.anisotropy = 8;
  rt.texture.wrapS = rt.texture.wrapT = THREE.ClampToEdgeWrapping;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mat = new THREE.ShaderMaterial({
    vertexShader: ATLAS_VERT,
    fragmentShader: ATLAS_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(geo, mat));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const prevTarget = renderer.getRenderTarget();
  const prevAuto = renderer.autoClear;
  renderer.autoClear = true;
  renderer.setRenderTarget(rt);
  renderer.render(scene, cam);
  renderer.setRenderTarget(prevTarget);
  renderer.autoClear = prevAuto;

  geo.dispose();
  mat.dispose();
  return rt;
}

// ------------------------------------------------------------------ Cloud Composition
const HERO_CLOUDS = [
  // Mount Wren summit collar (anchored, drifting gracefully around the upper shoulder so the peak gleams above)
  { kind: 'cap', anchor: true, x: 965, z: -45, base: 408, rx: 335, ry: 155, rz: 355, puffs: 30, rot: 0.18, density: 0.94 },

  // Playable 3-cloud coastal fly-through chain off the south bay (easy, joyful consecutive cloud-carving run!)
  { kind: 'low', anchor: false, x: -760, z: 1280, base: 108, rx: 185, ry: 92, rz: 158, puffs: 26, rot: -0.35, density: 0.95 },
  { kind: 'low', anchor: false, x: -640, z: 860, base: 136, rx: 170, ry: 88, rz: 150, puffs: 24, rot: 0.25, density: 0.94 },
  { kind: 'low', anchor: false, x: -460, z: 420, base: 164, rx: 180, ry: 96, rz: 155, puffs: 25, rot: -0.18, density: 0.94 },

  // Low fly-through interactive cumulus around coasts & open meadows (kept well clear of towns)
  { kind: 'low', anchor: false, x: 1080, z: 1620, base: 112, rx: 220, ry: 108, rz: 175, puffs: 26, rot: 0.42, density: 0.95 },
  { kind: 'low', anchor: false, x: -1320, z: 320, base: 156, rx: 215, ry: 112, rz: 175, puffs: 24, rot: 0.22, density: 0.94 },
  { kind: 'low', anchor: false, x: -480, z: -690, base: 168, rx: 205, ry: 105, rz: 165, puffs: 24, rot: 0.78, density: 0.93 },
  { kind: 'low', anchor: false, x: 1860, z: 640, base: 128, rx: 225, ry: 114, rz: 180, puffs: 25, rot: -0.52, density: 0.95 },
  { kind: 'low', anchor: false, x: -1820, z: -920, base: 148, rx: 215, ry: 110, rz: 180, puffs: 24, rot: 0.18, density: 0.93 },
  { kind: 'low', anchor: false, x: 1720, z: -1380, base: 142, rx: 230, ry: 118, rz: 185, puffs: 25, rot: -0.28, density: 0.94 },
  { kind: 'low', anchor: false, x: -140, z: 2100, base: 118, rx: 235, ry: 115, rz: 175, puffs: 25, rot: 0.12, density: 0.94 },
  { kind: 'low', anchor: false, x: -2200, z: 1350, base: 130, rx: 225, ry: 112, rz: 180, puffs: 24, rot: 0.55, density: 0.93 },
  { kind: 'low', anchor: false, x: 260, z: -1880, base: 150, rx: 235, ry: 120, rz: 185, puffs: 25, rot: -0.45, density: 0.94 },

  // Signature mid-altitude Ghibli summer cumulus towers (varied grand towering congestus + lighter companions)
  { kind: 'cumulus', anchor: false, x: -560, z: -260, base: 400, rx: 420, ry: 255, rz: 330, puffs: 34, rot: 0.25, density: 1.0 },
  { kind: 'cumulus', anchor: false, x: 1460, z: 2320, base: 410, rx: 520, ry: 310, rz: 390, puffs: 38, rot: -0.30, density: 1.0 },
  { kind: 'cumulus', anchor: false, x: -1680, z: 1860, base: 390, rx: 460, ry: 270, rz: 350, puffs: 36, rot: 0.48, density: 1.0 },
  { kind: 'cumulus', anchor: false, x: 2620, z: -420, base: 455, rx: 510, ry: 300, rz: 380, puffs: 36, rot: -0.18, density: 1.0 },
  { kind: 'cumulus', anchor: false, x: -2540, z: -310, base: 430, rx: 440, ry: 255, rz: 340, puffs: 34, rot: 0.62, density: 1.0 },
  { kind: 'cumulus', anchor: false, x: -1260, z: -2380, base: 445, rx: 490, ry: 295, rz: 375, puffs: 36, rot: -0.44, density: 1.0 },
  { kind: 'cumulus', anchor: false, x: 1520, z: -2650, base: 470, rx: 520, ry: 315, rz: 390, puffs: 38, rot: 0.31, density: 1.0 },
  { kind: 'cumulus', anchor: false, x: 320, z: 3450, base: 485, rx: 540, ry: 320, rz: 400, puffs: 38, rot: -0.14, density: 1.0 },
  { kind: 'cumulus', anchor: false, x: 980, z: 2680, base: 445, rx: 220, ry: 120, rz: 180, puffs: 18, rot: 0.15, density: 0.94 },
  { kind: 'cumulus', anchor: false, x: -1180, z: 2180, base: 430, rx: 210, ry: 115, rz: 175, puffs: 18, rot: -0.25, density: 0.94 },
];

// ------------------------------------------------------------------ Main Cloud Shaders (with Fragment-Level Twin-Vortex Carving)
const CLOUD_VERT = /* glsl */`
precision highp float;

attribute vec4 aPosScale;   // xyz = puff world center, w = puff half-size (radius m)
attribute vec4 aShape;      // x = aspectY, y = rollAngle (rad), z = signed tileIdx, w = seed
attribute vec4 aCluster;    // xyz = parent cloud visual center, w = cloud flat base altitude (m)
attribute vec4 aMeta;       // x = heightFrac (0..1), y = cloudRadius (m), z = cpuWakePart (0..1), w = density

uniform float uTime;
uniform vec3 uCamPos;
uniform float uFluff;
uniform float uWakeStrength;
uniform vec4 uWakeBound;    // xyz = active cloud-scar sphere center, w = radius (0 = inactive)

varying vec2 vLocalUv;
varying vec2 vTileOffset;
varying float vFlipX;
varying vec3 vWorldPos;
varying vec3 vPuffCenter;
varying vec3 vClusterCenter;
varying vec3 vCamRight;
varying vec3 vCamUp;
varying vec3 vCamFwd;
varying float vBaseY;
varying float vRadius;
varying float vCloudRadius;
varying float vHeightFrac;
varying float vCpuWake;
varying float vWakeNear;
varying float vDensity;
varying float vSeed;

void main() {
  vec3 center = aPosScale.xyz;
  float R = aPosScale.w;
  float aspectY = aShape.x;
  float roll = aShape.y;
  float tileRaw = aShape.z;
  float flipX = tileRaw < 0.0 ? -1.0 : 1.0;
  float tileIdx = floor(abs(tileRaw) + 0.01);
  float seed = aShape.w;
  float cpuWake = aMeta.z;

  // Subtle slow living rotation & breathing in the summer breeze
  float liveRoll = roll + sin(uTime * 0.14 + seed * 6.28) * 0.06 * uFluff;
  float breathe = 1.0 + sin(uTime * 0.22 + seed * 11.3) * 0.035 * uFluff;

  // Fast sphere early-out: 98% of puffs skip per-fragment wake carving completely
  float wakeNear = 0.0;
  if (uWakeBound.w > 0.01 && uWakeStrength > 0.01) {
    vec3 db = center - uWakeBound.xyz;
    float reach = uWakeBound.w + R * 1.45;
    if (dot(db, db) < reach * reach) {
      wakeNear = 1.0;
    }
  }

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 camFwd = normalize(uCamPos - center);

  vec2 corner = position.xy;
  float cr = cos(liveRoll), sr = sin(liveRoll);
  vec2 rotCorner = vec2(corner.x * cr - corner.y * sr, corner.x * sr + corner.y * cr);
  vec2 scaled = vec2(rotCorner.x * R * breathe, rotCorner.y * R * aspectY * breathe);

  vec3 worldPos = center + camRight * scaled.x + camUp * scaled.y;

  vec2 localUv = corner * 0.5 + 0.5;
  if (flipX < 0.0) localUv.x = 1.0 - localUv.x;
  vec2 tileOffset = vec2(mod(tileIdx, 2.0), floor(tileIdx * 0.5)) * 0.5;

  vLocalUv = localUv;
  vTileOffset = tileOffset;
  vFlipX = flipX;
  vWorldPos = worldPos;
  vPuffCenter = center;
  vClusterCenter = aCluster.xyz;
  vBaseY = aCluster.w;
  vCamRight = camRight * (cr * flipX) + camUp * (sr * flipX);
  vCamUp = -camRight * sr + camUp * cr;
  vCamFwd = camFwd;
  vRadius = R;
  vCloudRadius = aMeta.y;
  vHeightFrac = aMeta.x;
  vCpuWake = cpuWake;
  vWakeNear = wakeNear;
  vDensity = aMeta.w;
  vSeed = seed;

  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

const CLOUD_FRAG = /* glsl */`
precision highp float;

uniform sampler2D uPuffAtlas;
uniform float uTime;
uniform float uSoftness;
uniform float uShadowDepth;
uniform float uSilver;
uniform float uWarmth;
uniform float uOpacity;
uniform float uFadeFar;
uniform float uWakeStrength;
uniform vec4 uWakeA[${WAKE_SLOTS}];     // xyz = scar station pos, w = effective tunnel radius (m)
uniform vec4 uWakeB[${WAKE_SLOTS}];     // x = strength (0..1), y = ageNorm (0..1), z = chainId, w = halfSpan (m)
uniform vec4 uWakeAxis[${WAKE_SLOTS}];  // x = lx, y = bankRoll, z = lz, w = downwash

varying vec2 vLocalUv;
varying vec2 vTileOffset;
varying float vFlipX;
varying vec3 vWorldPos;
varying vec3 vPuffCenter;
varying vec3 vClusterCenter;
varying vec3 vCamRight;
varying vec3 vCamUp;
varying vec3 vCamFwd;
varying float vBaseY;
varying float vRadius;
varying float vCloudRadius;
varying float vHeightFrac;
varying float vCpuWake;
varying float vWakeNear;
varying float vDensity;
varying float vSeed;

${NOISE}
${ATMOSPHERE}
${TERRAIN_LOOKUP}

void main() {
  vec3 toCam = uCamPos - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-4);

  // Far horizon fade
  float farFade = 1.0 - smoothstep(uFadeFar * 0.78, uFadeFar, camDist);
  if (farFade <= 0.002) discard;

  // Seamless near-camera fly-through dissolve
  float nearFade = smoothstep(vRadius * 0.24, vRadius * 1.18, camDist);
  if (nearFade <= 0.002) discard;

  // Analytical soft contact against terrain & Mount Wren slopes
  float groundH = max(terrainH(vWorldPos.xz), 0.0);
  float terrainFade = smoothstep(-6.0, 30.0, vWorldPos.y - groundH);
  if (terrainFade <= 0.002) discard;

  // World-space gently undulating cumulus condensation base
  float baseWave = (vnoise(vWorldPos.xz * 0.011 + vec2(vSeed * 0.13, -vSeed * 0.09)) - 0.5) * 32.0;
  float baseClip = smoothstep(vBaseY + baseWave - 24.0, vBaseY + baseWave + 42.0, vWorldPos.y);
  if (baseClip <= 0.002) discard;

  // ---- Fragment-level continuous 3D dual-core vortex carving & swirling UV rim curl!
  // Only evaluated for the ~2% of puffs touching the active broom cloud-scar bounding sphere.
  float wakeCarve = vCpuWake * 0.35;
  float wakeLip = 0.0;
  vec2 uvWarp = vec2(0.0);

  if (vWakeNear > 0.5) {
    float carveMax = 0.0;
    float lipMax = 0.0;
    vec2 warpAcc = vec2(0.0);

    for (int i = 0; i < ${WAKE_SLOTS - 1}; i++) {
      vec4 wb0 = uWakeB[i];
      float s0 = wb0.x;
      if (s0 < 0.02) continue;
      vec4 wa0 = uWakeA[i];
      vec4 wb1 = uWakeB[i + 1];
      vec4 wa1 = uWakeA[i + 1];

      // Connect consecutive stations into a smooth 3D capsule segment when they share a cloud pass
      bool linked = wb1.x >= 0.02 && abs(wb0.z - wb1.z) < 0.5;
      vec3 segA = wa0.xyz;
      vec3 segB = linked ? wa1.xyz : wa0.xyz;
      vec3 ab = segB - segA;
      float ab2 = dot(ab, ab);
      float tSeg = ab2 > 1e-3 ? clamp(dot(vWorldPos - segA, ab) / ab2, 0.0, 1.0) : 0.0;
      vec3 q = segA + ab * tSeg;

      float rad = mix(wa0.w, linked ? wa1.w : wa0.w, tSeg) * (0.85 + 0.35 * uWakeStrength);
      float str = mix(s0, linked ? wb1.x : s0, tSeg) * clamp(uWakeStrength, 0.0, 2.2);
      vec3 rel = vWorldPos - q;
      // Slightly wider horizontally than vertically because of the twin side-by-side vortex pair
      float maxReach = rad * 2.25;
      if (dot(rel, rel) >= maxReach * maxReach) continue;

      vec4 wax = mix(uWakeAxis[i], linked ? uWakeAxis[i + 1] : uWakeAxis[i], tSeg);
      vec3 lat = vec3(wax.x, 0.0, wax.z);
      float ll = length(lat);
      lat = ll > 1e-4 ? lat / ll : vec3(1.0, 0.0, 0.0);
      float py = dot(rel, lat);
      float pz = rel.y;
      float halfSpan = mix(wb0.w, linked ? wb1.w : wb0.w, tSeg);

      // Twin-core cross-section distance: slightly taller vertical reach cleanly opens roof puffs over a skimmed trough
      float alongAxis = dot(rel, cross(vec3(0.0, 1.0, 0.0), lat));
      float downShift = 0.14 * rad * smoothstep(halfSpan * 1.5, 0.0, abs(py));
      float ellipseD = length(vec3(py * 0.78, (pz + downShift) * 0.76, alongAxis * 0.92));
      float normD = ellipseD / max(rad, 1.0);

      // Lush multi-scale 3D billowing wall so carved tunnels & curved grooves look like torn cotton, never scissor cuts
      float w1 = vnoise3(vWorldPos * 0.052 + vec3(0.0, uTime * 0.18, 0.0)) - 0.5;
      float w2 = vnoise3(vWorldPos * 0.125 - vec3(uTime * 0.12, 0.0, uTime * 0.15)) - 0.5;
      float wallWave = w1 * 0.48 + w2 * 0.22;
      float carve = smoothstep(1.32, 0.14, normD + wallWave) * str;
      carveMax = max(carveMax, carve);

      // Recessed inner canyon wall shadow (makes skimmed troughs read softly & volumetrically from above)
      float innerWall = smoothstep(1.55, 0.85, normD + wallWave * 0.5) * smoothstep(0.28, 0.88, normD + wallWave * 0.5) * str;
      // Outer upwash crest lip pushed up by the counter-rotating twin vortices
      float lip = smoothstep(2.20, 1.28, normD + wallWave * 0.4) * smoothstep(0.72, 1.28, normD + wallWave * 0.4) * str;
      lipMax = max(lipMax, lip - innerWall * 0.48);

      if (lip > 0.01 || innerWall > 0.01) {
        // C-infinity smooth lateral sign (strictly 0 at py == 0) -> ZERO centerline tear or hard seam!
        float smoothSide = py / sqrt(py * py + max(halfSpan * halfSpan * 0.85, 4.0));
        vec3 swirlWorld = lat * (smoothSide * 0.48 - (pz / max(rad, 1.0)) * 0.34 * smoothSide)
                        + vec3(0.0, (abs(py) - halfSpan * 0.6) / max(rad, 1.0) * 0.55, 0.0);
        vec2 swirlUv = vec2(dot(swirlWorld, vCamRight), dot(swirlWorld, vCamUp));
        warpAcc -= swirlUv * max(lip, innerWall * 0.5) * (0.065 / max(vRadius * 0.020, 0.60));
      }
    }

    wakeCarve = clamp(max(wakeCarve, carveMax), 0.0, 1.0);
    wakeLip = clamp(lipMax, -1.0, 1.0);
    // Zero out UV warp near quad margins so atlas sampling NEVER clamps into vertical edge streaks!
    float uvEdgeGuard = smoothstep(0.0, 0.22, min(min(vLocalUv.x, 1.0 - vLocalUv.x), min(vLocalUv.y, 1.0 - vLocalUv.y)));
    uvWarp = clamp(warpAcc, vec2(-0.085), vec2(0.085)) * uvEdgeGuard;
  }

  // Sample the crisp 1024px cauliflower atlas with vortex-curled local UV
  vec2 warpedLocal = clamp(vLocalUv + uvWarp, vec2(0.01), vec2(0.99));
  vec2 tileUv = vTileOffset + mix(vec2(0.004), vec2(0.496), warpedLocal);
  vec4 atlas = texture(uPuffAtlas, tileUv);
  float rawAlpha = atlas.r;
  if (rawAlpha <= 0.01) discard;

  // Crisp-yet-cottony edge control; raised upwash lip puffs fuller while carved core clears cleanly
  float edgeLo = mix(0.24, 0.04, uSoftness);
  float edgeHi = mix(0.52, 0.88, uSoftness);
  float puffAlpha = smoothstep(edgeLo, edgeHi, rawAlpha + max(wakeLip, 0.0) * 0.14);

  // Carve a genuine open tunnel right through the puff while preserving plush curled tunnel walls
  float alpha = puffAlpha * baseClip * nearFade * terrainFade * farFade * vDensity * uOpacity * (1.0 - wakeCarve * 0.98);
  if (alpha <= 0.004) discard;

  // ---- True 3D volumetric normal: macro cloud sphere + local cauliflower tuft normal
  vec3 relCloud = vWorldPos - vClusterCenter;
  vec3 macroN = normalize(relCloud * vec3(1.0, 1.32, 1.0) + vec3(0.0, vCloudRadius * 0.08, 0.0));

  vec2 nXY = atlas.gb * 2.0 - 1.0;
  float nZ = sqrt(max(0.04, 1.0 - dot(nXY, nXY)));
  vec3 puffWorldN = normalize(vCamRight * nXY.x + vCamUp * nXY.y + vCamFwd * nZ);
  vec3 N = normalize(mix(macroN, puffWorldN, 0.54));

  // ---- Ghibli / Kiki summer cumulus lighting (tracks low setting sun at sunset & full moon at night!)
  vec3 sunsetDir = normalize(vec3(uSunDir.x, 0.145, uSunDir.z));
  vec3 lightDir = normalize(mix(mix(uSunDir, sunsetDir, uEnvFX.x), uMoonDir, uWeather.y));
  float ndl = dot(N, lightDir);
  float macroSun = dot(macroN, lightDir);
  float wrap = clamp(ndl * 0.56 + 0.48, 0.0, 1.0);
  float macroWrap = clamp(macroSun * 0.56 + 0.48, 0.0, 1.0);

  float crown = smoothstep(-0.06, 0.84, vHeightFrac);
  float cavity = atlas.a;

  float lit = clamp(
    mix(macroWrap, wrap, 0.54) * mix(0.46, 1.14, crown) + (cavity - 0.5) * 0.20,
    0.0, 1.0
  );

  float tMid = smoothstep(0.14, 0.50, lit);
  float tSun = smoothstep(0.40, 0.78, lit);
  float tCrown = smoothstep(0.70, 0.98, lit);

  float snowK = uWeather.x;
  float nightK = uWeather.y;
  float sunsetK = uEnvFX.x;

  // Daytime Ghibli summer cumulus (100% preserved when clear!) -> sunset golden-peach clouds -> winter snow -> moonlit night
  vec3 skyShadow = mix(uAmbSky * 1.05, vec3(0.36, 0.54, 0.86), 0.62 * (1.0 - nightK) * (1.0 - sunsetK));
  vec3 dayDeep = mix(vec3(0.84, 0.90, 0.98), skyShadow, uShadowDepth);
  float underMask = (1.0 - crown) * clamp(-macroN.y * 0.75 + 0.40, 0.0, 1.0);
  dayDeep += (uAmbGround * 0.34 + vec3(0.04, 0.17, 0.21)) * underMask * 0.44;
  dayDeep = mix(dayDeep, vec3(0.46, 0.54, 0.66), snowK * 0.48);

  vec3 dayMid = mix(vec3(1.06, 1.12, 1.22), vec3(0.92, 0.98, 1.08), snowK * 0.45);
  vec3 sunTint = mix(vec3(1.0), normalize(uSunColor + 0.001) * 1.732, 0.24 * uWarmth);
  vec3 daySunlit = mix(vec3(1.94, 1.92, 1.88) * sunTint, vec3(1.38, 1.44, 1.54), snowK * 0.52);
  vec3 dayPeak = mix(vec3(2.38, 2.34, 2.24) * sunTint, vec3(1.66, 1.72, 1.82), snowK * 0.55);

  // Kiki / Porco Rosso golden-hour sunset cloud palette: twilight lavender belly, warm coral-peach mid, blazing gold crown!
  dayDeep   = mix(dayDeep,   vec3(0.28, 0.21, 0.38), sunsetK);
  dayMid    = mix(dayMid,    vec3(0.96, 0.54, 0.44), sunsetK);
  daySunlit = mix(daySunlit, vec3(1.92, 1.05, 0.56), sunsetK);
  dayPeak   = mix(dayPeak,   vec3(2.48, 1.62, 0.86), sunsetK);

  // Serene moonlit night palette: translucent midnight-indigo belly, cool silver-slate flanks, crisp moonlight crown
  vec3 nightDeep = mix(vec3(0.046, 0.078, 0.175), vec3(0.068, 0.102, 0.205), snowK);
  vec3 nightMid  = mix(vec3(0.112, 0.168, 0.315), vec3(0.138, 0.195, 0.320), snowK);
  vec3 nightSun  = mix(vec3(0.265, 0.360, 0.575), vec3(0.255, 0.335, 0.515), snowK);
  vec3 nightPeak = mix(vec3(0.450, 0.575, 0.840), vec3(0.395, 0.495, 0.720), snowK);

  vec3 deepShade = mix(dayDeep, nightDeep, nightK);
  vec3 midTone   = mix(dayMid,  nightMid,  nightK);
  vec3 sunlit    = mix(daySunlit, nightSun, nightK);
  vec3 peakLit   = mix(dayPeak, nightPeak, nightK);

  vec3 col = mix(deepShade, midTone, tMid);
  col = mix(col, sunlit, tSun);
  col = mix(col, peakLit, tCrown * 0.65);

  // Macro-only forward-scattering silver lining (white-gold by day, molten tangerine at sunset, pearlescent silver at night!)
  float mu = clamp(dot(-V, lightDir), 0.0, 1.0);
  float hg = pow(mu, 4.2) * 0.78 + pow(mu, 16.0) * 0.90;
  float cloudOuter = smoothstep(0.48, 1.0, length(relCloud) / max(vCloudRadius * 0.85, 1.0));
  float thinFringe = (1.0 - smoothstep(0.28, 0.84, rawAlpha)) * cloudOuter * (0.35 + 0.65 * crown);
  vec3 daySilver = mix(mix(vec3(1.08, 1.04, 0.96), uSunHalo * 1.35 + 0.38, 0.40), vec3(1.85, 0.88, 0.38), sunsetK);
  vec3 nightSilver = vec3(0.32, 0.46, 0.78);
  vec3 silverCol = mix(daySilver, nightSilver, nightK);
  col += silverCol * (0.14 + hg * 1.15) * thinFringe * uSilver * mix(1.0, 0.62, snowK * (1.0 - nightK));

  // Recessed tunnel wall gets serene azure depth shading; outer raised upwash lips catch crisp sunlit/moonlit glow!
  float troughShade = clamp(-wakeLip, 0.0, 1.0);
  float crestGlow = clamp(wakeLip, 0.0, 1.0);
  col = mix(col, mix(deepShade, midTone, 0.35), troughShade * 0.58);
  col = mix(col, peakLit * 1.06, crestGlow * 0.45);
  col += mix(vec3(0.35, 0.38, 0.42), vec3(0.08, 0.13, 0.24), nightK) * wakeCarve * (1.0 - wakeCarve * 0.5) * 0.45;

  // Gentle aerial perspective
  vec3 atmCol = applyAtmosphere(col, vWorldPos);
  float atmMix = smoothstep(1800.0, 11500.0, camDist) * 0.72;
  col = mix(col, atmCol, atmMix);

  gl_FragColor = vec4(col, alpha);
}
`;

// ------------------------------------------------------------------ Wake-Torn Ghibli Cotton Wisps Shader
// Shares the exact same 1024px cauliflower atlas & painterly palette so torn wisps look physically
// ripped off the parent clouds, rendered crisp in the overlay pass around the broom!
const WISP_VERT = /* glsl */`
precision highp float;

attribute vec4 aPosScale;  // xyz = world center, w = radius (m)
attribute vec4 aMeta;      // x = roll (rad), y = signed tileIdx, z = alpha, w = heightTint (0..1)

uniform vec3 uCamPos;

varying vec2 vTileUv;
varying vec3 vWorldPos;
varying vec3 vCamRight;
varying vec3 vCamUp;
varying vec3 vCamFwd;
varying float vRadius;
varying float vAlpha;
varying float vCrown;

void main() {
  vec3 center = aPosScale.xyz;
  float R = aPosScale.w;
  float roll = aMeta.x;
  float tileRaw = aMeta.y;
  float flipX = tileRaw < 0.0 ? -1.0 : 1.0;
  float tileIdx = floor(abs(tileRaw) + 0.01);

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 camFwd = normalize(uCamPos - center);

  vec2 corner = position.xy;
  float cr = cos(roll), sr = sin(roll);
  vec2 rotCorner = vec2(corner.x * cr - corner.y * sr, corner.x * sr + corner.y * cr);
  vec3 worldPos = center + camRight * (rotCorner.x * R) + camUp * (rotCorner.y * R);

  vec2 localUv = corner * 0.5 + 0.5;
  if (flipX < 0.0) localUv.x = 1.0 - localUv.x;
  vec2 tileOffset = vec2(mod(tileIdx, 2.0), floor(tileIdx * 0.5)) * 0.5;
  vec2 tileUv = tileOffset + mix(vec2(0.002), vec2(0.498), localUv);

  vTileUv = tileUv;
  vWorldPos = worldPos;
  vCamRight = camRight * (cr * flipX) + camUp * (sr * flipX);
  vCamUp = -camRight * sr + camUp * cr;
  vCamFwd = camFwd;
  vRadius = R;
  vAlpha = aMeta.z;
  vCrown = aMeta.w;

  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

const WISP_FRAG = /* glsl */`
precision highp float;

uniform sampler2D uPuffAtlas;
uniform vec4 uRider;
uniform float uShadowDepth;
uniform float uWarmth;
uniform float uSilver;

varying vec2 vTileUv;
varying vec3 vWorldPos;
varying vec3 vCamRight;
varying vec3 vCamUp;
varying vec3 vCamFwd;
varying float vRadius;
varying float vAlpha;
varying float vCrown;

${NOISE}
${ATMOSPHERE}

void main() {
  vec4 atlas = texture(uPuffAtlas, vTileUv);
  float rawAlpha = atlas.r;
  if (rawAlpha <= 0.02) discard;

  vec3 toCam = uCamPos - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-4);

  // Clear near-lens & camera-to-rider sightline corridor so wisps frame the broom dramatically without blinding the view!
  float nearFade = smoothstep(3.2, 7.2 + vRadius * 1.4, camDist);
  vec3 camToRider = uRider.xyz - uCamPos;
  float crLen = length(camToRider);
  float sightFade = 1.0;
  if (crLen > 1.5 && camDist < crLen + 2.5) {
    vec3 crDir = camToRider / crLen;
    vec3 relCam = vWorldPos - uCamPos;
    float along = dot(relCam, crDir);
    if (along > 0.0 && along < crLen + 1.5) {
      float perp = length(relCam - crDir * along);
      sightFade = smoothstep(1.2, 4.2, perp);
    }
  }
  float visFade = nearFade * sightFade;
  if (visFade <= 0.004) discard;

  float puffAlpha = smoothstep(0.05, 0.78, rawAlpha);
  float alpha = puffAlpha * vAlpha * visFade;
  if (alpha <= 0.004) discard;

  vec2 nXY = atlas.gb * 2.0 - 1.0;
  float nZ = sqrt(max(0.05, 1.0 - dot(nXY, nXY)));
  vec3 N = normalize(vCamRight * nXY.x + vCamUp * nXY.y + vCamFwd * nZ);

  vec3 lightDir = normalize(mix(uSunDir, uMoonDir, uWeather.y));
  float ndl = dot(N, lightDir);
  float lit = clamp((ndl * 0.52 + 0.56) * mix(0.74, 1.08, vCrown) + (atlas.a - 0.5) * 0.16, 0.0, 1.0);

  float snowK = uWeather.x;
  float nightK = uWeather.y;
  float sunsetK = uEnvFX.x;
  vec3 skyShadow = mix(uAmbSky * 1.10, vec3(0.42, 0.60, 0.90), 0.58 * (1.0 - nightK) * (1.0 - sunsetK));
  vec3 dayShade = mix(mix(vec3(0.88, 0.93, 0.99), skyShadow, uShadowDepth * 0.85), vec3(0.55, 0.64, 0.76), snowK * 0.4);
  dayShade = mix(dayShade, vec3(0.42, 0.28, 0.46), sunsetK);
  vec3 sunTint = mix(vec3(1.0), normalize(uSunColor + 0.001) * 1.732, 0.22 * uWarmth);
  vec3 daySunlit = mix(vec3(1.92, 1.90, 1.86) * sunTint, vec3(1.42, 1.48, 1.58), snowK * 0.48);
  daySunlit = mix(daySunlit, vec3(1.95, 1.10, 0.58), sunsetK);

  vec3 shade = mix(dayShade, vec3(0.045, 0.080, 0.175), nightK);
  vec3 sunlit = mix(daySunlit, vec3(0.30, 0.41, 0.64), nightK);
  vec3 col = mix(shade, sunlit, smoothstep(0.18, 0.80, lit));

  float mu = clamp(dot(-V, lightDir), 0.0, 1.0);
  float thin = (1.0 - smoothstep(0.24, 0.82, rawAlpha));
  vec3 rimCol = mix(vec3(1.05, 1.02, 0.96), vec3(0.34, 0.48, 0.82), nightK);
  col += rimCol * (0.12 + pow(mu, 4.0) * 0.75) * thin * uSilver;

  vec3 atmCol = applyAtmosphere(col, vWorldPos);
  col = mix(col, atmCol, smoothstep(1200.0, 8000.0, camDist) * 0.55);

  gl_FragColor = vec4(col, alpha);
}
`;

export class StylizedClouds {
  constructor(renderer, terrain, { seed = 20261207, sun = SUN_ISLAND, quality = 'high' } = {}) {
    this.terrain = terrain;
    this.seed = seed;
    this.on = true;
    this.quality = quality;
    this.autoTier = quality;
    this.time = 0;

    // Gameplay / FX state consumed by main.js, flight.js, rider.js, cloudfx.js, windfx.js, audio.js, pipeline.js
    this.inside = 0;
    this.riderInside = 0;
    this.skim = 0;
    this.carry = 0;
    this.lens = 0;
    this.ribbonBoost = 0;     // 0..1 drives wingtip condensation contrails in windfx.js
    this.breakPulse = 0;      // momentary 0..1 burst when piercing into/out of a cloud
    this.trailN = 0;
    this.trailA = new Float32Array(WAKE_SLOTS * 4);
    this.trailB = new Float32Array(WAKE_SLOTS * 4);
    this.trailAxis = new Float32Array(WAKE_SLOTS * 4);
    this.wakeBound = new Float32Array(4);
    this.game = null;

    // Live-tunable parameters (Cloud Lab)
    this.params = {
      fluff: 1.0,
      softness: 0.50,
      shadowDepth: 0.76,
      silver: 0.85,
      warmth: 0.58,
      opacity: 0.97,
      wakeStrength: 1.45,
      wispStrength: 1.0,
      scale: 1.0,
      altitudeOffset: 0.0,
      showLow: true,
      showMid: true,
      showHorizon: true,
    };

    // Bake crisp 1024x1024 procedural cauliflower puff atlas once (<2 ms)
    this.atlasRT = bakePuffAtlas(renderer);

    this.wind = { x: U.uWind.value.x, z: U.uWind.value.y };
    this.clouds = this._buildClouds(mulberry32(seed), terrain);
    this.puffs = [];
    this._cloudOffsets = new Int32Array(this.clouds.length);
    let offset = 0;
    for (let ci = 0; ci < this.clouds.length; ci++) {
      this._cloudOffsets[ci] = offset;
      const c = this.clouds[ci];
      for (const p of c.puffs) {
        p.cloudIndex = ci;
        this.puffs.push(p);
      }
      offset += c.puffs.length;
    }

    // Build synchronized 512x512x2 ground shadow & ocean reflection weather map (reuses U.uCloudMap)
    this._buildWeatherMap(sun);

    // ---- Main 3D Cloud InstancedMesh (world pass)
    const maxCount = this.puffs.length;
    const quadPos = new Float32Array([
      -1, -1, 0,   1, -1, 0,   1,  1, 0,
      -1, -1, 0,   1,  1, 0,  -1,  1, 0,
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(quadPos, 3));

    const mkAttr = (count) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
      a.setUsage(THREE.DynamicDrawUsage);
      return a;
    };
    this._aPosScale = mkAttr(maxCount);
    this._aShape = mkAttr(maxCount);
    this._aCluster = mkAttr(maxCount);
    this._aMeta = mkAttr(maxCount);
    geo.setAttribute('aPosScale', this._aPosScale);
    geo.setAttribute('aShape', this._aShape);
    geo.setAttribute('aCluster', this._aCluster);
    geo.setAttribute('aMeta', this._aMeta);

    const wakeAUniform = Array.from({ length: WAKE_SLOTS }, () => new THREE.Vector4());
    const wakeBUniform = Array.from({ length: WAKE_SLOTS }, () => new THREE.Vector4());
    const wakeAxisUniform = Array.from({ length: WAKE_SLOTS }, () => new THREE.Vector4());
    this._wakeAUniform = wakeAUniform;
    this._wakeBUniform = wakeBUniform;
    this._wakeAxisUniform = wakeAxisUniform;
    this._wakeBoundUniform = new THREE.Vector4();

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uPuffAtlas: { value: this.atlasRT.texture },
        uTime: U.uTime,
        uCamPos: U.uCamPos,
        uSunDir: U.uSunDir,
        uMoonDir: U.uMoonDir,
        uSunColor: U.uSunColor,
        uSkyZenith: U.uSkyZenith,
        uSkyMid: U.uSkyMid,
        uSkyHorizon: U.uSkyHorizon,
        uSunHalo: U.uSunHalo,
        uAmbSky: U.uAmbSky,
        uAmbGround: U.uAmbGround,
        uFog: U.uFog,
        uWeather: U.uWeather,
        uEnvFX: U.uEnvFX,
        uCloudFlow: U.uCloudFlow,
        uHeightTex: U.uHeightTex,
        uWorld: U.uWorld,
        uFluff: { value: this.params.fluff },
        uSoftness: { value: this.params.softness },
        uShadowDepth: { value: this.params.shadowDepth },
        uSilver: { value: this.params.silver },
        uWarmth: { value: this.params.warmth },
        uOpacity: { value: this.params.opacity },
        uFadeFar: { value: 14500 },
        uWakeStrength: { value: this.params.wakeStrength },
        uWakeBound: { value: this._wakeBoundUniform },
        uWakeA: { value: wakeAUniform },
        uWakeB: { value: wakeBUniform },
        uWakeAxis: { value: wakeAxisUniform },
      },
      vertexShader: CLOUD_VERT,
      fragmentShader: CLOUD_FRAG,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.InstancedMesh(geo, this.material, maxCount);
    mesh.frustumCulled = false;
    mesh.renderOrder = 60;
    const identity = new THREE.Matrix4();
    for (let i = 0; i < maxCount; i++) mesh.setMatrixAt(i, identity);
    mesh.instanceMatrix.needsUpdate = true;
    this.mesh = mesh;

    // ---- Wake-Torn Ghibli Cotton Wisps InstancedMesh (overlay pass, crisp around the broom!)
    const wispGeo = new THREE.BufferGeometry();
    wispGeo.setAttribute('position', new THREE.BufferAttribute(quadPos.slice(), 3));
    this._wPosScale = mkAttr(MAX_WISPS);
    this._wMeta = mkAttr(MAX_WISPS);
    wispGeo.setAttribute('aPosScale', this._wPosScale);
    wispGeo.setAttribute('aMeta', this._wMeta);
    this.wispMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPuffAtlas: { value: this.atlasRT.texture },
        uCamPos: U.uCamPos,
        uRider: U.uRider,
        uSunDir: U.uSunDir,
        uMoonDir: U.uMoonDir,
        uSunColor: U.uSunColor,
        uSkyZenith: U.uSkyZenith,
        uSkyMid: U.uSkyMid,
        uSkyHorizon: U.uSkyHorizon,
        uSunHalo: U.uSunHalo,
        uAmbSky: U.uAmbSky,
        uAmbGround: U.uAmbGround,
        uFog: U.uFog,
        uWeather: U.uWeather,
        uEnvFX: U.uEnvFX,
        uCloudFlow: U.uCloudFlow,
        uShadowDepth: { value: this.params.shadowDepth },
        uWarmth: { value: this.params.warmth },
        uSilver: { value: this.params.silver },
      },
      vertexShader: WISP_VERT,
      fragmentShader: WISP_FRAG,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const wispsMesh = new THREE.InstancedMesh(wispGeo, this.wispMaterial, MAX_WISPS);
    wispsMesh.frustumCulled = false;
    wispsMesh.renderOrder = 38; // overlay pass: right around rider & behind fine spray/ribbons
    for (let i = 0; i < MAX_WISPS; i++) wispsMesh.setMatrixAt(i, identity);
    wispsMesh.instanceMatrix.needsUpdate = true;
    wispsMesh.count = 0;
    this.wispsMesh = wispsMesh;

    // Persistent cloud-wake scar buffer (drifts with the clouds so carved tunnels never slide off!)
    this._scars = [];          // array of { x, y, z, rad0, age, str, lx, lz, roll, halfSpan, downwash, chainId }
    this._scarChain = 1;
    this._wasInScarZone = false;
    this._scarDist = 0;
    this._lastScarPos = new THREE.Vector3();

    // Free wake-torn cotton wisps pool
    this._wisps = [];          // array of { x, y, z, vx, vy, vz, r0, r1, roll, spin, tileRaw, age, life, alpha, crown, drag }
    this._wispAcc = 0;
    this._wasPiercing = false;
    this._breakCool = 0;
    this._prevRiderPos = new THREE.Vector3();
    this._hasPrevRider = false;
    this._wkSample = [0, 0, 0, 0];
    this._coreTmp = new THREE.Vector3();

    this._sortIdx = new Int32Array(maxCount);
    this._sortKey = new Float32Array(maxCount);
    this._sortOrder = new Array(maxCount);
    this._wispOrder = [];
    this._frustum = new THREE.Frustum();
    this._projScreen = new THREE.Matrix4();
    this._sphere = new THREE.Sphere();
    this._visiblePuffs = 0;
    this._visibleClouds = 0;

    this._syncPositions(0, 0, null);
    this.setQuality(quality);
  }

  /** Pipeline compatibility: stylized clouds render directly in the main MSAA world pass. */
  get texture() { return null; }
  setSize() {}
  render() {}

  setQuality(quality) {
    this.quality = quality === 'low' ? 'low' : 'high';
    this.material.uniforms.uFadeFar.value = this.quality === 'low' ? 11500 : 14800;
  }

  _buildClouds(rnd, terrain) {
    const clouds = [];
    const towns = terrain?.meta?.towns || [];
    const nearTown = (x, z, pad = 420) => towns.some((t) => Math.hypot(x - t.x, z - t.z) < (t.radius || 220) + pad);
    const groundAt = (x, z) => (terrain ? Math.max(0, terrain.heightAt(x, z)) : 0);

    const pushCloud = (spec) => {
      const w = this.wind;
      const u = spec.x * w.x + spec.z * w.z;
      const v = spec.x * w.z - spec.z * w.x;
      const cloud = {
        ...spec,
        puffCount: spec.puffs || 22,
        u,
        v,
        wx: spec.x,
        wy: spec.base + spec.ry * 0.42,
        wz: spec.z,
        baseY: spec.base,
        boundR: Math.hypot(spec.rx, spec.ry, spec.rz) * 1.18,
        puffs: [],
      };
      this._sculptPuffs(cloud, rnd);
      clouds.push(cloud);
    };

    for (const h of HERO_CLOUDS) pushCloud(h);

    // Additional low fly-through clouds scattered across meadows & coasts
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + (rnd() - 0.5) * 0.34;
      const r = 1200 + rnd() * 2500;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (nearTown(x, z, 380)) continue;
      if (Math.hypot(x - 935, z + 25) < 650) continue;
      if (clouds.some((c) => c.kind === 'low' && Math.hypot(c.x - x, c.z - z) < 420)) continue;
      const g = groundAt(x, z);
      const base = Math.max(105 + rnd() * 115, g + 72);
      const rx = 165 + rnd() * 95;
      const ry = 85 + rnd() * 48;
      const rz = rx * (0.72 + rnd() * 0.26);
      pushCloud({
        kind: 'low', anchor: false, x, z, base, rx, ry, rz,
        puffs: 20 + ((rnd() * 6) | 0), rot: rnd() * Math.PI * 2, density: 0.92 + rnd() * 0.06,
      });
    }

    // Mid-altitude summer cumulus towers across the island & coastal sky
    const midCount = 34;
    for (let i = 0; i < midCount; i++) {
      const a = (i / midCount) * Math.PI * 2 + (rnd() - 0.5) * 0.25;
      const band = i % 3;
      const r = band === 0 ? 1200 + rnd() * 1500 : band === 1 ? 2700 + rnd() * 1700 : 4400 + rnd() * 1700;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.hypot(x - 100, z - 950) < 950) continue;
      if (clouds.some((c) => c.kind === 'cumulus' && Math.hypot(c.x - x, c.z - z) < 840)) continue;
      const rx = 290 + rnd() * 240;
      const ry = 165 + rnd() * 140;
      const rz = rx * (0.66 + rnd() * 0.30);
      const base = 380 + rnd() * 280;
      pushCloud({
        kind: 'cumulus', anchor: false, x, z, base, rx, ry, rz,
        puffs: 24 + ((rnd() * 10) | 0), rot: rnd() * Math.PI * 2, density: 0.96 + rnd() * 0.04,
      });
    }

    // Clustered sea-horizon summer cumulus banks (varied grand cloud banks + open azure sea gaps)
    const bankAngles = [0.12, 0.68, 1.18, 1.75, 2.38, 2.95, 3.55, 4.18, 4.82, 5.42, 5.95];
    for (let b = 0; b < bankAngles.length; b++) {
      const baseA = bankAngles[b];
      const members = 4 + ((rnd() * 3) | 0);
      const bankR = 6200 + rnd() * 4400;
      const bankAlt = 310 + rnd() * 260;
      for (let m = 0; m < members; m++) {
        const a = baseA + (m - (members - 1) * 0.5) * (0.075 + rnd() * 0.045);
        const r = bankR + (rnd() - 0.5) * 1800;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const heroMember = m === (members >> 1);
        const rx = heroMember ? 920 + rnd() * 520 : 520 + rnd() * 440;
        const ry = heroMember ? 390 + rnd() * 260 : 210 + rnd() * 190;
        const rz = rx * (0.55 + rnd() * 0.25);
        const base = bankAlt + (rnd() - 0.5) * 140;
        pushCloud({
          kind: 'horizon', anchor: true, x, z, base, rx, ry, rz,
          puffs: heroMember ? 20 : 14, rot: a + Math.PI * 0.5 + (rnd() - 0.5) * 0.5, density: 0.95,
        });
      }
    }

    return clouds;
  }

  _sculptPuffs(cloud, rnd) {
    const { rx, ry, rz, rot, puffCount: total, kind, density } = cloud;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const toLocal = (lx, ly, lz) => ({
      ox: lx * cr - lz * sr,
      oy: ly,
      oz: lx * sr + lz * cr,
    });

    const addPuff = (lx, ly, lz, radius, aspectY, tileIdx, heightFrac, densMul = 1.0) => {
      const p = toLocal(lx, ly, lz);
      const flip = rnd() < 0.5 ? -1 : 1;
      cloud.puffs.push({
        ox: p.ox, oy: p.oy, oz: p.oz,
        px: 0, py: 0, pz: 0,
        vx: 0, vy: 0, vz: 0,
        wakePart: 0,
        radius,
        aspectY,
        roll: (rnd() - 0.5) * 0.55,
        rollOff: 0,
        rollVel: 0,
        tileRaw: flip * (tileIdx + 0.25),
        seed: rnd() * 100,
        heightFrac: clamp(heightFrac, 0, 1),
        density: density * densMul,
        wx: 0, wy: 0, wz: 0,
      });
    };

    const baseN = Math.max(6, Math.round(total * 0.42));
    const crownN = Math.max(5, Math.round(total * 0.40));
    const wispN = Math.max(3, total - baseN - crownN);

    const leanX = (this.wind.x * cr + this.wind.z * sr) * rx * 0.16;
    const leanZ = (-this.wind.x * sr + this.wind.z * cr) * rz * 0.16;

    for (let i = 0; i < baseN; i++) {
      const ringT = i === 0 ? 0.08 * rnd() : 0.34 + 0.54 * Math.sqrt((i + 0.3) / baseN);
      const a = i === 0 ? 0 : i * 2.39996 + (rnd() - 0.5) * 0.45;
      const lx = Math.cos(a) * rx * ringT;
      const lz = Math.sin(a) * rz * ringT;
      const rad = (rx * 0.36 + rz * 0.22) * (i === 0 ? 0.96 : 0.62 + 0.30 * rnd());
      const ly = ry * (0.14 + 0.12 * rnd());
      const tile = rnd() < 0.65 ? 1 : 3;
      addPuff(lx, ly, lz, rad, 0.72 + 0.16 * rnd(), tile, 0.12 + 0.14 * rnd(), 1.0);
    }

    const turretScale = kind === 'horizon' ? 0.90 : kind === 'low' ? 0.84 : 1.04;
    for (let i = 0; i < crownN; i++) {
      const tier = i / Math.max(1, crownN - 1);
      const a = i * 2.39996 + rnd() * 0.55;
      const spread = (1 - tier * 0.72) * (0.28 + 0.32 * rnd());
      const lx = Math.cos(a) * rx * spread + leanX * tier;
      const lz = Math.sin(a) * rz * spread + leanZ * tier;
      const ly = ry * (0.26 + tier * 0.62 * turretScale);
      const rad = (rx * 0.34 + ry * 0.32) * (0.94 - tier * 0.36) * (0.82 + 0.30 * rnd());
      const tile = rnd() < 0.55 ? 0 : 2;
      addPuff(lx, ly, lz, rad, 0.86 + 0.20 * rnd(), tile, 0.34 + tier * 0.64, 1.0);
    }

    for (let i = 0; i < wispN; i++) {
      const a = (i / wispN) * Math.PI * 2 + rnd() * 0.7;
      const lx = Math.cos(a) * rx * (0.78 + 0.26 * rnd()) + leanX * 0.45;
      const lz = Math.sin(a) * rz * (0.78 + 0.26 * rnd()) + leanZ * 0.45;
      const ly = ry * (0.16 + 0.34 * rnd());
      const rad = (rx * 0.24 + rz * 0.16) * (0.68 + 0.38 * rnd());
      addPuff(lx, ly, lz, rad, 0.76 + 0.20 * rnd(), 3, 0.24 + 0.42 * rnd(), 0.85);
    }
  }

  /** Synchronized 512x512x2 RGBA8 weather/shadow map (identical layout to cloudfield.js -> 0 extra samplers). */
  _buildWeatherMap(sun) {
    const layerSize = MAP_N * MAP_N * 4;
    const map = new Uint8Array(layerSize * 2);
    const driftLayer = map.subarray(0, layerSize);
    const anchorLayer = map.subarray(layerSize);

    const driftClouds = this.clouds.filter((c) => !c.anchor && c.kind !== 'horizon');
    const anchorClouds = this.clouds.filter((c) => c.anchor && c.kind !== 'horizon');

    const raster = (list, out, wrap) => {
      const cov = new Float32Array(MAP_N * MAP_N);
      const baseSum = new Float32Array(MAP_N * MAP_N);
      const topSum = new Float32Array(MAP_N * MAP_N);
      const w = this.wind;
      for (const c of list) {
        const cr = Math.cos(c.rot), sr = Math.sin(c.rot);
        const reach = Math.max(c.rx, c.rz) * 1.25;
        const i0 = Math.floor((c.u - reach + HALF_MAP) / TEX_M);
        const i1 = Math.ceil((c.u + reach + HALF_MAP) / TEX_M);
        const j0 = Math.floor((c.v - reach + HALF_MAP) / TEX_M);
        const j1 = Math.ceil((c.v + reach + HALF_MAP) / TEX_M);
        const top = c.base + c.ry * 1.15;
        for (let jj = j0; jj <= j1; jj++) {
          if (!wrap && (jj < 0 || jj >= MAP_N)) continue;
          const gy = mod(jj, MAP_N);
          const vCoord = (jj + 0.5) * TEX_M - HALF_MAP;
          for (let ii = i0; ii <= i1; ii++) {
            if (!wrap && (ii < 0 || ii >= MAP_N)) continue;
            const gx = mod(ii, MAP_N);
            const uCoord = (ii + 0.5) * TEX_M - HALF_MAP;
            const du = uCoord - c.u, dv = vCoord - c.v;
            const dx = du * w.x + dv * w.z;
            const dz = du * w.z - dv * w.x;
            const ex = (dx * cr + dz * sr) / (c.rx * 1.08);
            const ez = (-dx * sr + dz * cr) / (c.rz * 1.08);
            const r2 = ex * ex + ez * ez;
            if (r2 >= 1) continue;
            const k = Math.pow(smoothstep(1, 0.04, Math.sqrt(r2)), 1.35) * c.density * (c.kind === 'low' ? 0.45 : 0.62);
            const idx = gy * MAP_N + gx;
            if (k > cov[idx]) {
              cov[idx] = k;
              baseSum[idx] = c.base;
              topSum[idx] = top;
            }
          }
        }
      }
      for (let idx = 0; idx < MAP_N * MAP_N; idx++) {
        const o = idx * 4;
        out[o] = Math.min(255, Math.round(cov[idx] * 255));
        out[o + 1] = Math.min(255, Math.round(baseSum[idx] / 4));
        out[o + 2] = Math.min(255, Math.round(topSum[idx] / 4));
      }
    };

    const bakeShade = (buf, sx, sz, wrap) => {
      const w = this.wind;
      const su = (sx * w.x + sz * w.z) / TEX_M;
      const sv = (sx * w.z - sz * w.x) / TEX_M;
      const tmp = new Float32Array(MAP_N * MAP_N);
      for (let y = 0; y < MAP_N; y++) {
        for (let x = 0; x < MAP_N; x++) {
          let acc = 0;
          for (const h of [150, 380, 580]) {
            const ox = Math.round(x + su * h);
            const oy = Math.round(y + sv * h);
            if (!wrap && (ox < 0 || ox >= MAP_N || oy < 0 || oy >= MAP_N)) continue;
            const ix = mod(ox, MAP_N), iy = mod(oy, MAP_N);
            const o = (iy * MAP_N + ix) * 4;
            const c = buf[o] / 255;
            if (c <= 0.02) continue;
            const base = buf[o + 1] * 4, top = buf[o + 2] * 4;
            if (h >= base - 90 && h <= top + 90) acc = Math.max(acc, c);
          }
          tmp[y * MAP_N + x] = acc;
        }
      }
      const blur = new Float32Array(MAP_N * MAP_N);
      const R = 3, inv = 1 / (2 * R + 1);
      for (let y = 0; y < MAP_N; y++) {
        for (let x = 0; x < MAP_N; x++) {
          let s = 0;
          for (let d = -R; d <= R; d++) s += tmp[y * MAP_N + mod(x + d, MAP_N)];
          blur[y * MAP_N + x] = s * inv;
        }
      }
      for (let y = 0; y < MAP_N; y++) {
        for (let x = 0; x < MAP_N; x++) {
          let s = 0;
          for (let d = -R; d <= R; d++) s += blur[mod(y + d, MAP_N) * MAP_N + x];
          buf[(y * MAP_N + x) * 4 + 3] = Math.min(255, Math.round(s * inv * 255));
        }
      }
    };

    raster(driftClouds, driftLayer, true);
    raster(anchorClouds, anchorLayer, false);
    const sy = Math.max(sun[1], 0.18);
    bakeShade(driftLayer, sun[0] / sy, sun[2] / sy, true);
    bakeShade(anchorLayer, sun[0] / sy, sun[2] / sy, false);

    const tex = new THREE.DataArrayTexture(map, MAP_N, MAP_N, 2);
    tex.format = THREE.RGBAFormat;
    tex.type = THREE.UnsignedByteType;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    this.map = tex;

    if (anchorClouds.length) {
      const x0 = Math.min(...anchorClouds.map((c) => c.x - c.rx * 1.2));
      const x1 = Math.max(...anchorClouds.map((c) => c.x + c.rx * 1.2));
      const z0 = Math.min(...anchorClouds.map((c) => c.z - c.rz * 1.2));
      const z1 = Math.max(...anchorClouds.map((c) => c.z + c.rz * 1.2));
      this.bound = { x: 0.5 * (x0 + x1), z: 0.5 * (z0 + z1), r: 0.5 * Math.hypot(x1 - x0, z1 - z0) + 120 };
    } else {
      this.bound = { x: 0, z: 0, r: 0 };
    }
  }

  _cloudPos(c, t) {
    if (c.anchor) {
      return { x: c.x, y: c.base + this.params.altitudeOffset, z: c.z };
    }
    const w = this.wind;
    const u = wrapSigned(c.u + WIND_SPEED * t, CLOUD_MAP_SIZE);
    const v = c.v;
    return {
      x: u * w.x + v * w.z,
      y: c.base + this.params.altitudeOffset,
      z: u * w.z - v * w.x,
    };
  }

  /**
   * Smooth analytical cloud immersion, cloud-surface skimming proximity, and nearest cloud surface
   * point (used to pluck wisps directly off the cloud crown/flank into the broom's twin vortices).
   */
  sampleAt(x, y, z) {
    const scale = this.params.scale;
    let bestInside = 0;
    let bestSkim = 0;
    let sx = x, sy = y, sz = z, crown = 0.65, anchored = false;
    let bestSkimDist = 1e9;

    for (let ci = 0; ci < this.clouds.length; ci++) {
      const c = this.clouds[ci];
      if (c.kind === 'horizon') continue;
      if (c.kind === 'low' && !this.params.showLow) continue;
      if (c.kind === 'cumulus' && !this.params.showMid) continue;
      const dx = x - c.wx, dy = y - c.wy, dz = z - c.wz;
      const reach = c.boundR * scale + 48;
      if (dx * dx + dy * dy + dz * dz > reach * reach) continue;
      for (let pi = 0; pi < c.puffs.length; pi++) {
        const p = c.puffs[pi];
        const r = p.radius * scale * 0.72;
        const lx = x - p.wx, ly = y - p.wy, lz = z - p.wz;
        const dist = Math.hypot(lx, ly / Math.max(p.aspectY, 0.4), lz);
        const d = dist / Math.max(r, 10);
        if (d < 1.0) {
          const ins = smoothstep(1.0, 0.30, d) * (1 - p.wakePart * 0.45);
          if (ins > bestInside) {
            bestInside = ins;
            crown = p.heightFrac;
            anchored = c.anchor;
          }
        }
        const margin = 32 / Math.max(r, 12);
        if (d < 1.08 + margin) {
          const sk = smoothstep(1.08 + margin, 0.72, d);
          if (sk > bestSkim || (sk === bestSkim && dist < bestSkimDist)) {
            bestSkim = sk;
            bestSkimDist = dist;
            const pull = dist > 1e-3 ? Math.min(1, r / dist) : 0;
            sx = p.wx + lx * pull;
            sy = p.wy + ly * pull;
            sz = p.wz + lz * pull;
            crown = p.heightFrac;
            anchored = c.anchor;
          }
        }
      }
    }
    return { inside: bestInside, skim: bestSkim, sx, sy, sz, crown, anchored };
  }

  /** Record & evolve the 12-second persistent cloud-wake scar trail (drifts with clouds on the wind!). */
  _updateScars(dt, flight, ridS, vortex) {
    const scars = this._scars;
    const wx = this.wind.x * WIND_SPEED * dt;
    const wz = this.wind.z * WIND_SPEED * dt;

    // 1. Age existing scars & drift them along with the drifting clouds so tunnels stay locked to clouds
    let write = 0;
    for (let i = 0; i < scars.length; i++) {
      const s = scars[i];
      s.age += dt;
      if (s.age >= SCAR_LIFE) continue;
      if (!s.anchored) {
        s.x += wx;
        s.z += wz;
      }
      // Subtle downward settling of the twin-vortex wake core over time
      s.y -= (0.45 + 0.55 * s.str) * dt * Math.max(0, 1 - s.age / (SCAR_LIFE * 0.6));
      scars[write++] = s;
    }
    scars.length = write;

    // 2. Record fresh scar stations whenever the broom is piercing or skimming within ~30 m of a cloud
    const contact = Math.max(ridS.inside, ridS.skim * 0.92);
    const inZone = flight && contact > 0.08 && flight.speed > 9;
    if (inZone) {
      const p = flight.pos;
      const f = flight.fwd;
      // Place station slightly behind the bristles so the carve opens smoothly right behind the rider
      const sx = p.x - f.x * 1.4, sy = p.y - f.y * 1.4, sz = p.z - f.z * 1.4;
      const cy = Math.cos(flight.yaw), syaw = Math.sin(flight.yaw);
      const speedK = clamp(flight.speed / 36, 0.5, 1.9);
      const boostK = 1 + 0.35 * (flight.boosting || 0);
      // Generous tunnel radius (14..26 m) so carved grooves & cloud portals read clearly from both chase and aerial angles
      const rad0 = (14.5 + 5.2 * speedK) * boostK;
      const str = clamp((0.68 + 0.42 * speedK) * (0.50 + 0.50 * contact) * boostK, 0.35, 1.45);
      const halfSpan = 3.8 + 1.8 * speedK;

      if (!this._wasInScarZone || Math.hypot(sx - this._lastScarPos.x, sy - this._lastScarPos.y, sz - this._lastScarPos.z) > 75) {
        this._scarChain++;
        scars.unshift({
          x: sx, y: sy, z: sz, rad0, age: 0, str,
          lx: cy, lz: syaw, roll: flight.roll || 0, halfSpan, downwash: 1.0,
          chainId: this._scarChain, anchored: ridS.anchored,
        });
        this._lastScarPos.set(sx, sy, sz);
        this._scarDist = 0;
      } else {
        const dist = Math.hypot(sx - this._lastScarPos.x, sy - this._lastScarPos.y, sz - this._lastScarPos.z);
        if (dist >= SCAR_STEP) {
          scars.unshift({
            x: sx, y: sy, z: sz, rad0, age: 0, str,
            lx: cy, lz: syaw, roll: flight.roll || 0, halfSpan, downwash: 1.0,
            chainId: this._scarChain, anchored: ridS.anchored,
          });
          this._lastScarPos.set(sx, sy, sz);
        } else if (scars.length > 0 && scars[0].chainId === this._scarChain) {
          // Keep the newest head station glued to the broom for lag-free live carving
          const head = scars[0];
          head.x = sx; head.y = sy; head.z = sz;
          head.age = 0;
          head.rad0 = rad0;
          head.str = Math.max(head.str, str);
          head.lx = cy; head.lz = syaw;
        }
      }
      if (scars.length > WAKE_SLOTS) scars.length = WAKE_SLOTS;
    }
    this._wasInScarZone = inZone;

    // 3. Pack active scars into GPU uniforms + bounding sphere
    let minX = 1e9, minY = 1e9, minZ = 1e9, maxX = -1e9, maxY = -1e9, maxZ = -1e9;
    let maxRad = 0;
    let active = 0;
    for (let i = 0; i < WAKE_SLOTS; i++) {
      const o = i * 4;
      if (i < scars.length) {
        const s = scars[i];
        const ageNorm = clamp(s.age / SCAR_LIFE, 0, 1);
        // Stay vividly carved for the first ~45% of life, then gently swell & soften shut
        const fade = smoothstep(1.0, 0.25, ageNorm);
        const effStr = s.str * fade;
        const effRad = s.rad0 * (0.85 + 0.95 * Math.sqrt(ageNorm));
        const effSpan = s.halfSpan * (1.0 + 1.8 * ageNorm);
        this.trailA[o] = s.x; this.trailA[o + 1] = s.y; this.trailA[o + 2] = s.z; this.trailA[o + 3] = effRad;
        this.trailB[o] = effStr; this.trailB[o + 1] = ageNorm; this.trailB[o + 2] = s.chainId; this.trailB[o + 3] = effSpan;
        this.trailAxis[o] = s.lx; this.trailAxis[o + 1] = s.roll; this.trailAxis[o + 2] = s.lz; this.trailAxis[o + 3] = s.downwash;

        this._wakeAUniform[i].set(s.x, s.y, s.z, effRad);
        this._wakeBUniform[i].set(effStr, ageNorm, s.chainId, effSpan);
        this._wakeAxisUniform[i].set(s.lx, s.roll, s.lz, s.downwash);

        if (s.x < minX) minX = s.x; if (s.x > maxX) maxX = s.x;
        if (s.y < minY) minY = s.y; if (s.y > maxY) maxY = s.y;
        if (s.z < minZ) minZ = s.z; if (s.z > maxZ) maxZ = s.z;
        if (effRad > maxRad) maxRad = effRad;
        active++;
      } else {
        this.trailB[o] = 0;
        this._wakeBUniform[i].set(0, 1, 0, 1);
      }
    }
    this.trailN = active;
    if (active > 0) {
      const cx = 0.5 * (minX + maxX), cy = 0.5 * (minY + maxY), cz = 0.5 * (minZ + maxZ);
      const r = 0.5 * Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) + maxRad * 2.4 + 24;
      this.wakeBound[0] = cx; this.wakeBound[1] = cy; this.wakeBound[2] = cz; this.wakeBound[3] = r;
      this._wakeBoundUniform.set(cx, cy, cz, r);
    } else {
      this.wakeBound[3] = 0;
      this._wakeBoundUniform.set(0, 0, 0, 0);
    }
  }

  /** Spawn a single Ghibli-shaded cotton cloud wisp into the wake-torn overlay pool. */
  _spawnWisp(x, y, z, vx, vy, vz, { r0 = 2.0, r1 = 5.5, life = 3.0, alpha = 0.75, spin = 0, crown = 0.72, drag = 1.6 } = {}) {
    if (this._wisps.length >= MAX_WISPS) return;
    const tile = (Math.random() * 4) | 0;
    const flip = Math.random() < 0.5 ? -1 : 1;
    this._wisps.push({
      x, y, z, vx, vy, vz,
      r0, r1,
      roll: Math.random() * Math.PI * 2,
      spin,
      tileRaw: flip * (tile + 0.25),
      age: 0,
      life,
      alpha,
      crown,
      drag,
    });
  }

  /** Spawn a 360-degree anime cloud-break cotton wave ring around the broom (keeps central sightline clear!). */
  _spawnBreakRing(flight, crown, outwardMul = 1.0) {
    const p = flight.pos, f = flight.fwd, v = flight.vel;
    const fl = Math.hypot(f.x, f.z) || 1;
    const rx = -f.z / fl, rz = f.x / fl;
    const ux = -f.x * f.y / fl, uy = fl, uz = -f.z * f.y / fl;
    const count = 28;
    const wMul = this.params.wispStrength;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand(-0.12, 0.12);
      const ca = Math.cos(a), sa = Math.sin(a);
      const dx = rx * ca + ux * sa;
      const dy = uy * sa;
      const dz = rz * ca + uz * sa;
      // Ring starts outside the rider silhouette (4.2..7.2 m) and expands cleanly outward
      const dist = rand(4.2, 7.2);
      const burst = rand(9.0, 18.0) * outwardMul;
      const fwdK = rand(0.18, 0.42);
      this._spawnWisp(
        p.x + dx * dist - f.x * rand(1.5, 4.0),
        p.y + dy * dist - f.y * rand(1.5, 4.0),
        p.z + dz * dist - f.z * rand(1.5, 4.0),
        v.x * fwdK + dx * burst,
        v.y * fwdK + dy * burst,
        v.z * fwdK + dz * burst,
        {
          r0: rand(0.95, 2.0),
          r1: rand(2.6, 4.8),
          life: rand(1.6, 2.8),
          alpha: clamp(rand(0.36, 0.62) * wMul, 0, 0.72),
          spin: (ca >= 0 ? 1 : -1) * rand(1.5, 3.4),
          crown: clamp(crown + sa * 0.2, 0.28, 1.0),
          drag: 2.1,
        },
      );
    }
  }

  /** Step & emit wake-torn cotton wisps coupled directly to the broom's counter-rotating vortex cores. */
  _updateWisps(dt, flight, ridS, vortex) {
    this._breakCool = Math.max(0, this._breakCool - dt);
    this.breakPulse = Math.max(0, this.breakPulse - dt * 2.2);

    const wMul = this.params.wispStrength;
    if (flight && wMul > 0.01 && dt > 0) {
      // 1. Cloud-break ring burst on entering OR emerging from a cloud!
      const piercing = this.riderInside >= 0.34;
      if (piercing !== this._wasPiercing && this._breakCool <= 0) {
        const entering = piercing;
        this._wasPiercing = piercing;
        this._breakCool = 0.45;
        this.breakPulse = 1.0;
        this._spawnBreakRing(flight, ridS.crown, entering ? 0.95 : 1.28);
      }

      // 2. Continuous twin-vortex braided cotton trails & cloud-surface skim plucking!
      const drive = Math.max(this.riderInside, this.skim * 0.95, this.carry * 0.85);
      if (drive > 0.10) {
        const speedK = clamp(flight.speed / 35, 0.5, 2.0);
        const rate = (52 + 48 * (flight.boosting || 0)) * drive * speedK * wMul;
        this._wispAcc += rate * dt;
        const emitN = Math.min(this._wispAcc | 0, 14);
        this._wispAcc -= emitN;

        const p = flight.pos, v = flight.vel, f = flight.fwd;
        const cy = Math.cos(flight.yaw), syaw = Math.sin(flight.yaw);

        for (let k = 0; k < emitN; k++) {
          const side = (k & 1) ? 1 : -1;
          const isSkimPluck = this.skim > 0.25 && this.riderInside < 0.30 && Math.random() < 0.45;

          if (isSkimPluck) {
            // Pluck crisp miniature cotton tufts straight off the cloud surface into the twin vortices
            const mixSurf = rand(0.40, 0.82);
            const sx = p.x + (ridS.sx - p.x) * mixSurf + rand(-4.5, 4.5);
            const sy = p.y + (ridS.sy - p.y) * mixSurf + rand(-2.5, 2.5);
            const sz = p.z + (ridS.sz - p.z) * mixSurf + rand(-4.5, 4.5);
            const pullX = (p.x + cy * side * 3.0 - sx) * 0.95;
            const pullY = (p.y + 1.8 - sy) * 0.95;
            const pullZ = (p.z + syaw * side * 3.0 - sz) * 0.95;
            this._spawnWisp(
              sx, sy, sz,
              v.x * 0.20 + pullX + rand(-2, 2),
              v.y * 0.20 + pullY + rand(0.6, 3.0),
              v.z * 0.20 + pullZ + rand(-2, 2),
              {
                r0: rand(1.15, 2.25),
                r1: rand(3.2, 5.6),
                life: rand(2.3, 4.0),
                alpha: clamp(rand(0.30, 0.54) * drive * wMul, 0, 0.64),
                spin: side * rand(1.6, 3.6),
                crown: clamp(ridS.crown + 0.14, 0.35, 1.0),
                drag: 2.3,
              },
            );
          } else {
            // Crisp braided twin-vortex cotton ribbons trailing cleanly behind both sides of the broom
            let cx = p.x + cy * side * 1.8 - f.x * 2.4;
            let cyPos = p.y - f.y * 2.4;
            let cz = p.z + syaw * side * 1.8 - f.z * 2.4;
            if (vortex && vortex.count > 2) {
              const rank = Math.min(vortex.count - 1, 2 + ((Math.random() * 6) | 0));
              vortex.core(rank, side, this._coreTmp);
              cx = this._coreTmp.x;
              cyPos = this._coreTmp.y;
              cz = this._coreTmp.z;
            }
            const spread = rand(0.9, 2.4);
            this._spawnWisp(
              cx + cy * side * spread + rand(-0.6, 0.6),
              cyPos + rand(-0.6, 0.6),
              cz + syaw * side * spread + rand(-0.6, 0.6),
              v.x * 0.36 + cy * side * rand(1.8, 5.2) + rand(-1.2, 1.2),
              v.y * 0.36 + rand(-1.0, 1.8),
              v.z * 0.36 + syaw * side * rand(1.8, 5.2) + rand(-1.2, 1.2),
              {
                r0: rand(0.95, 1.85),
                r1: rand(2.6, 4.8),
                life: rand(2.2, 4.0),
                alpha: clamp(rand(0.28, 0.50) * (0.45 + 0.55 * drive) * wMul, 0, 0.58),
                spin: side * rand(2.0, 4.5),
                crown: clamp(ridS.crown + 0.10, 0.35, 1.0),
                drag: 2.9,
              },
            );
          }
        }
      }
    }

    // 3. Advect every live wisp through the REAL 3D counter-rotating vortex velocity field + wind!
    const wisps = this._wisps;
    const wk = this._wkSample;
    const windX = this.wind.x * WIND_SPEED * 0.72;
    const windZ = this.wind.z * WIND_SPEED * 0.72;
    let alive = 0;
    for (let i = 0; i < wisps.length; i++) {
      const w = wisps[i];
      w.age += dt;
      if (w.age >= w.life) continue;
      if (dt > 0) {
        let ax = windX, ay = 0.25, az = windZ;
        if (vortex) {
          const ws = vortex.sample(w.x, w.y, w.z, wk);
          if (ws > 0.01) {
            const open = 1 - wk[3];
            ax = windX * open + wk[0] * 1.15;
            ay = 0.25 * open + wk[1] * 1.15;
            az = windZ * open + wk[2] * 1.15;
            // Vortex swirl accelerates the wisp's own visual cotton tumble!
            w.roll += w.spin * (1 + Math.min(ws * 0.08, 2.2)) * dt;
          } else {
            w.roll += w.spin * 0.35 * dt;
          }
        } else {
          w.roll += w.spin * 0.35 * dt;
        }
        const e = 1 - Math.exp(-w.drag * dt);
        w.vx += (ax - w.vx) * e;
        w.vy += (ay - w.vy) * e;
        w.vz += (az - w.vz) * e;
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.z += w.vz * dt;
      }
      wisps[alive++] = w;
    }
    wisps.length = alive;
  }

  _packWisps(camera) {
    const wisps = this._wisps;
    const n = wisps.length;
    this.wispsMesh.visible = this.on && n > 0;
    if (!this.on || n === 0) {
      this.wispsMesh.count = 0;
      return;
    }

    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    const order = this._wispOrder;
    order.length = n;
    for (let i = 0; i < n; i++) {
      const w = wisps[i];
      const dx = w.x - cx, dy = w.y - cy, dz = w.z - cz;
      w._d2 = dx * dx + dy * dy + dz * dz;
      order[i] = i;
    }
    order.sort((a, b) => wisps[b]._d2 - wisps[a]._d2);

    const pArr = this._wPosScale.array;
    const mArr = this._wMeta.array;
    for (let i = 0; i < n; i++) {
      const w = wisps[order[i]];
      const k = clamp(w.age / w.life, 0, 1);
      const fadeIn = smoothstep(0.0, 0.08, k);
      const fadeOut = 1 - smoothstep(0.32, 1.0, k);
      const grow = 1 - (1 - k) * (1 - k);
      const o = i * 4;
      pArr[o] = w.x;
      pArr[o + 1] = w.y;
      pArr[o + 2] = w.z;
      pArr[o + 3] = w.r0 + (w.r1 - w.r0) * grow;

      mArr[o] = w.roll;
      mArr[o + 1] = w.tileRaw;
      mArr[o + 2] = w.alpha * fadeIn * fadeOut;
      mArr[o + 3] = w.crown;
    }
    this._wPosScale.clearUpdateRanges(); this._wPosScale.addUpdateRange(0, n * 4); this._wPosScale.needsUpdate = true;
    this._wMeta.clearUpdateRanges(); this._wMeta.addUpdateRange(0, n * 4); this._wMeta.needsUpdate = true;
    this.wispsMesh.count = n;
  }

  update(dt, time, flight, camera, vortex) {
    this.time = time;
    this.mesh.visible = this.on;
    this.wispsMesh.visible = this.on && this._wisps.length > 0;
    if (!this.on) {
      this.inside = this.riderInside = this.skim = this.carry = this.lens = this.ribbonBoost = 0;
      return;
    }

    U.uCloudXform.value.set(
      this.wind.x / CLOUD_MAP_SIZE,
      this.wind.z / CLOUD_MAP_SIZE,
      mod(-WIND_SPEED * time / CLOUD_MAP_SIZE, 1),
      0.5,
    );

    this._syncUniforms();

    // Detect teleports (e.g., PW.fly / respawn) and clear stale lingering mist carry & wisps
    if (flight) {
      if (this._hasPrevRider && flight.pos.distanceTo(this._prevRiderPos) > 85) {
        this.carry = this.inside = this.riderInside = this.skim = this.ribbonBoost = 0;
        this._wasPiercing = false;
        this._wasInScarZone = false;
        this._wisps.length = 0;
      }
      this._prevRiderPos.copy(flight.pos);
      this._hasPrevRider = true;
    }

    // 1. Advance cloud drift & elastic CPU puff push-aside near the broom
    this._syncPositions(dt, time, flight);

    // 2. Evaluate camera/rider immersion, cloud-surface skimming & nearest surface pluck point
    const rx = flight?.pos?.x ?? 0, ry = flight?.pos?.y ?? 0, rz = flight?.pos?.z ?? 0;
    const camS = camera ? this.sampleAt(camera.position.x, camera.position.y, camera.position.z) : { inside: 0, skim: 0 };
    const ridS = flight ? this.sampleAt(rx, ry, rz) : { inside: 0, skim: 0, sx: rx, sy: ry, sz: rz, crown: 0.7, anchored: false };

    const rateIn = dt > 0 ? 1 - Math.exp(-dt * 5.0) : 1;
    const rateOut = dt > 0 ? 1 - Math.exp(-dt * 2.4) : 1;
    this.inside += (camS.inside - this.inside) * (camS.inside > this.inside ? rateIn : rateOut);
    this.riderInside += (ridS.inside - this.riderInside) * (ridS.inside > this.riderInside ? rateIn : rateOut);
    this.skim += (ridS.skim - this.skim) * (dt > 0 ? 1 - Math.exp(-dt * 6.5) : 1);

    const contact = Math.max(this.riderInside, this.skim * 0.9);
    if (contact > 0.14) {
      this.carry = Math.min(1, Math.max(this.carry, contact));
      vortex?.markCloud?.(contact);
    } else if (dt > 0) {
      // Linger ~2.4 s after emerging into clear sky so long braided trails pour out of the cloud
      this.carry = Math.max(0, this.carry - dt * 0.42);
    }

    // Drive wingtip condensation ribbons smoothly
    const wantRibbon = Math.max(this.riderInside, this.skim * 0.95, this.carry * 0.88);
    this.ribbonBoost += (wantRibbon - this.ribbonBoost) * (dt > 0 ? 1 - Math.exp(-dt * 5.5) : 1);

    const targetLens = Math.max(this.inside, this.riderInside * 0.55);
    if (targetLens > this.lens) {
      this.lens = Math.min(1, this.lens + (targetLens - this.lens) * (dt > 0 ? 1 - Math.exp(-dt * 2.4) : 1));
    } else if (dt > 0) {
      this.lens = Math.max(0, this.lens - dt * 0.18);
    }

    // 3. Record persistent 12-second drifting cloud scars for fragment-level tunnel carving
    this._updateScars(dt, flight, ridS, vortex);

    // 4. Emit & advect Ghibli cotton wisps in the twin-core vortex wake
    this._updateWisps(dt, flight, ridS, vortex);

    if (camera) {
      this._packVisible(camera);
      this._packWisps(camera);
    }
  }

  /** Re-sync uniforms & back-to-front sorting for any camera change (including paused views). */
  updateView(camera) {
    this.mesh.visible = this.on;
    this.wispsMesh.visible = this.on && this._wisps.length > 0;
    if (!this.on || !camera) return;
    this._syncUniforms();
    this._syncPositions(0, this.time, null);
    this._packVisible(camera);
    this._packWisps(camera);
  }

  _syncUniforms() {
    const u = this.material.uniforms, P = this.params;
    u.uFluff.value = P.fluff;
    u.uSoftness.value = P.softness;
    u.uShadowDepth.value = P.shadowDepth;
    u.uSilver.value = P.silver;
    u.uWarmth.value = P.warmth;
    u.uOpacity.value = P.opacity;
    u.uWakeStrength.value = P.wakeStrength;

    const wu = this.wispMaterial.uniforms;
    wu.uShadowDepth.value = P.shadowDepth;
    wu.uWarmth.value = P.warmth;
    wu.uSilver.value = P.silver;
  }

  _syncPositions(dt, time, flight) {
    const P = this.params;
    const scale = P.scale;
    const rx = flight?.pos?.x ?? 0, ry = flight?.pos?.y ?? 0, rz = flight?.pos?.z ?? 0;
    const speed = flight?.speed ?? 33;
    const wakePow = clamp(speed / 35, 0.35, 2.2) * P.wakeStrength;
    const dampStep = dt > 0 ? Math.exp(-dt * 1.9) : 1;
    const springK = 1.15;
    const partDecay = dt > 0 ? Math.exp(-dt * 0.30) : 1;
    const cy = flight ? Math.cos(flight.yaw) : 1;
    const syaw = flight ? Math.sin(flight.yaw) : 0;

    for (let ci = 0; ci < this.clouds.length; ci++) {
      const c = this.clouds[ci];
      const pos = this._cloudPos(c, time);
      c.wx = pos.x;
      c.wy = pos.y + c.ry * 0.42 * scale;
      c.wz = pos.z;
      c.baseY = pos.y;

      const nearRider = dt > 0 && flight && c.kind !== 'horizon' &&
        Math.hypot(rx - c.wx, ry - c.wy, rz - c.wz) < c.boundR * scale + 65;

      for (let pi = 0; pi < c.puffs.length; pi++) {
        const p = c.puffs[pi];
        const baseX = pos.x + p.ox * scale;
        const baseY = pos.y + p.oy * scale;
        const baseZ = pos.z + p.oz * scale;

        if (dt > 0 && (nearRider || p.wakePart > 0.002 || Math.abs(p.px) + Math.abs(p.py) + Math.abs(p.pz) > 0.02 || Math.abs(p.rollOff) > 0.002)) {
          if (nearRider) {
            const dx = (baseX + p.px) - rx;
            const dy = (baseY + p.py) - ry;
            const dz = (baseZ + p.pz) - rz;
            const dist = Math.hypot(dx, dy, dz) || 1;
            const hitR = p.radius * scale * 0.92 + 34;
            if (dist < hitR) {
              const k = smoothstep(hitR, hitR * 0.14, dist) * wakePow;
              const inv = 1 / dist;
              // Lateral twin-core parting + counter-rotating spin!
              const latSign = (dx * cy + dz * syaw) >= 0 ? 1 : -1;
              p.vx += (dx * inv * 26 + cy * latSign * 14 + (flight.vel?.x || 0) * 0.14) * k * dt;
              p.vy += (dy * inv * 14 - 4.5) * k * dt;
              p.vz += (dz * inv * 26 + syaw * latSign * 14 + (flight.vel?.z || 0) * 0.14) * k * dt;
              p.rollVel += latSign * 1.45 * k * dt;
              p.wakePart = Math.min(1, Math.max(p.wakePart, k * 0.65));
            }
          }
          p.vx = (p.vx - p.px * springK * dt) * dampStep;
          p.vy = (p.vy - p.py * springK * dt) * dampStep;
          p.vz = (p.vz - p.pz * springK * dt) * dampStep;
          p.rollVel = (p.rollVel - p.rollOff * springK * dt) * dampStep;
          p.px = clamp(p.px + p.vx * dt, -32, 32);
          p.py = clamp(p.py + p.vy * dt, -20, 20);
          p.pz = clamp(p.pz + p.vz * dt, -32, 32);
          p.rollOff = clamp(p.rollOff + p.rollVel * dt, -0.95, 0.95);
          p.wakePart *= partDecay;
          if (p.wakePart < 0.002) p.wakePart = 0;
        }

        p.wx = baseX + p.px;
        p.wy = baseY + p.py;
        p.wz = baseZ + p.pz;
      }
    }
  }

  _packVisible(camera) {
    this._projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this._frustum.setFromProjectionMatrix(this._projScreen);

    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    const P = this.params;
    const scale = P.scale;
    const maxFar = this.material.uniforms.uFadeFar.value;
    const maxFar2 = maxFar * maxFar;
    const sortIdx = this._sortIdx;
    const sortKey = this._sortKey;
    const sortOrder = this._sortOrder;
    let visCount = 0;
    let visClouds = 0;

    for (let ci = 0; ci < this.clouds.length; ci++) {
      const c = this.clouds[ci];
      if (c.kind === 'low' && !P.showLow) continue;
      if (c.kind === 'cumulus' && !P.showMid) continue;
      if (c.kind === 'horizon' && !P.showHorizon) continue;

      const cdx = c.wx - cx, cdy = c.wy - cy, cdz = c.wz - cz;
      const cDist2 = cdx * cdx + cdy * cdy + cdz * cdz;
      const cRad = c.boundR * scale;
      if (cDist2 > maxFar2 && Math.sqrt(cDist2) - cRad > maxFar) continue;

      this._sphere.center.set(c.wx, c.wy, c.wz);
      this._sphere.radius = cRad + 50;
      if (!this._frustum.intersectsSphere(this._sphere)) continue;

      visClouds++;
      const baseOffset = this._cloudOffsets[ci];
      for (let pi = 0; pi < c.puffs.length; pi++) {
        const p = c.puffs[pi];
        const ldx = p.wx - cx, ldy = p.wy - cy, ldz = p.wz - cz;
        const d2 = ldx * ldx + ldy * ldy + ldz * ldz;
        const idx = visCount++;
        sortIdx[idx] = baseOffset + pi;
        sortKey[idx] = d2;
        sortOrder[idx] = idx;
      }
    }

    sortOrder.length = visCount;
    sortOrder.sort((a, b) => sortKey[b] - sortKey[a]);

    const pArr = this._aPosScale.array;
    const sArr = this._aShape.array;
    const cArr = this._aCluster.array;
    const mArr = this._aMeta.array;

    for (let i = 0; i < visCount; i++) {
      const puff = this.puffs[sortIdx[sortOrder[i]]];
      const cloud = this.clouds[puff.cloudIndex];
      const o = i * 4;
      pArr[o] = puff.wx;
      pArr[o + 1] = puff.wy;
      pArr[o + 2] = puff.wz;
      pArr[o + 3] = puff.radius * scale;

      sArr[o] = puff.aspectY;
      sArr[o + 1] = puff.roll + puff.rollOff;
      sArr[o + 2] = puff.tileRaw;
      sArr[o + 3] = puff.seed;

      cArr[o] = cloud.wx;
      cArr[o + 1] = cloud.wy;
      cArr[o + 2] = cloud.wz;
      cArr[o + 3] = cloud.baseY;

      mArr[o] = puff.heightFrac;
      mArr[o + 1] = cloud.boundR * scale;
      mArr[o + 2] = puff.wakePart;
      mArr[o + 3] = puff.density;
    }

    this._aPosScale.clearUpdateRanges(); this._aPosScale.addUpdateRange(0, visCount * 4); this._aPosScale.needsUpdate = true;
    this._aShape.clearUpdateRanges(); this._aShape.addUpdateRange(0, visCount * 4); this._aShape.needsUpdate = true;
    this._aCluster.clearUpdateRanges(); this._aCluster.addUpdateRange(0, visCount * 4); this._aCluster.needsUpdate = true;
    this._aMeta.clearUpdateRanges(); this._aMeta.addUpdateRange(0, visCount * 4); this._aMeta.needsUpdate = true;

    this.mesh.count = visCount;
    this._visiblePuffs = visCount;
    this._visibleClouds = visClouds;
  }

  enter(index = 0) {
    const g = this.game;
    if (!g) return null;
    const lows = this.clouds.filter((c) => c.kind === 'low');
    const c = lows[mod(index, lows.length)] || this.clouds[0];
    const p = this._cloudPos(c, this.time);
    const y = p.y + c.ry * 0.45 * this.params.scale;
    const approach = Math.max(c.rx, c.rz) * 0.95;
    const agl = Math.max(40, y - g.flight.surfaceAt(p.x, p.z + approach, this.time));
    g.fly(p.x, p.z + approach, agl, 0);
    return { cloud: c.kind, target: [p.x, y, p.z] };
  }

  skimTop(index = 0) {
    const g = this.game;
    if (!g) return null;
    const lows = this.clouds.filter((c) => c.kind === 'low');
    const c = lows[mod(index, lows.length)] || this.clouds[0];
    const p = this._cloudPos(c, this.time);
    const y = p.y + c.ry * 0.78 * this.params.scale;
    const approach = Math.max(c.rx, c.rz) * 0.85;
    const agl = Math.max(40, y - g.flight.surfaceAt(p.x, p.z + approach, this.time));
    g.fly(p.x, p.z + approach, agl, 0);
    return { cloud: c.kind, target: [p.x, y, p.z] };
  }

  /** Line the broom up to pierce the 3-cloud coastal chain in one sweeping run. */
  chainRun() {
    const g = this.game;
    if (!g) return null;
    const lows = this.clouds.filter((c) => c.kind === 'low');
    const c0 = lows[0], c1 = lows[1];
    if (!c0 || !c1) return this.enter(0);
    const p0 = this._cloudPos(c0, this.time);
    const p1 = this._cloudPos(c1, this.time);
    const yawDeg = Math.atan2(p1.x - p0.x, -(p1.z - p0.z)) * 180 / Math.PI;
    const dirX = Math.sin(yawDeg * Math.PI / 180), dirZ = -Math.cos(yawDeg * Math.PI / 180);
    const sx = p0.x - dirX * 210, sz = p0.z - dirZ * 210;
    const y = p0.y + c0.ry * 0.52 * this.params.scale;
    const agl = Math.max(40, y - g.flight.surfaceAt(sx, sz, this.time));
    g.fly(sx, sz, agl, yawDeg);
    return { start: [sx, y, sz], yawDeg };
  }

  settings() {
    return {
      mode: 'stylized',
      enabled: this.on,
      quality: this.quality,
      clouds: this.clouds.length,
      puffs: this.puffs.length,
      visibleClouds: this._visibleClouds,
      visiblePuffs: this._visiblePuffs,
      scars: this._scars.length,
      wisps: this._wisps.length,
      inside: Number(this.inside.toFixed(3)),
      riderInside: Number(this.riderInside.toFixed(3)),
      skim: Number(this.skim.toFixed(3)),
      carry: Number(this.carry.toFixed(3)),
      ribbonBoost: Number(this.ribbonBoost.toFixed(3)),
      ...this.params,
    };
  }
}
