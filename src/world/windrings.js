// Stage 2 flight joy & living world:
//   1. WindRings: 24 luminous wind-current rings along Hollowmere fjord, Mount Wren & Larkhaven bay.
//      Flying through a ring grants a brisk tailwind surge, refills gust, bursts petals/sparks,
//      blooms a 3D air-shock cone, and builds a rising pentatonic chime combo.
//   2. SonicRingPool: translucent Prandtl-Glauert vapor/air shock cones triggered when piercing
//      315+ km/h, passing through wind rings, blasting through the waterfall, or kickflipping.
//   3. HarbourFlock: 40 graceful gliding & flapping seabirds/doves circling Larkhaven & Cairnwick
//      spires that scatter skyward when the broom sweeps nearby.
import * as THREE from 'three';
import { U, shared } from '../core/ctx.js';
import { NOISE, NOISE_TEX, ATMOSPHERE } from '../shaders/common.js';
import { SKY_UNIFORMS } from './sky.js';
import { SPEEDS } from '../player/flight.js';
import { SPR } from '../fx/particles.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);

// ========================================================================= 1. WIND RINGS
const RING_RADIUS = 9.8;
const RING_PASS_R = 11.8;
const RING_COOLDOWN = 6.0;
const COMBO_WINDOW = 8.5;

function buildRingBandGeometry(radius = RING_RADIUS, depth = 3.8, segs = 48) {
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const a = u * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    // Slightly flared aerodynamic wind-ribbon collar around local Z axis (flight axis)
    for (let j = 0; j < 3; j++) {
      const v = j / 2; // 0 = front lip, 0.5 = waist, 1 = rear lip
      const z = (v - 0.5) * depth;
      const r = radius * (1.0 + 0.055 * Math.pow((v - 0.5) * 2, 2));
      pos.push(ca * r, sa * r, z);
      uv.push(u, v);
    }
  }
  for (let i = 0; i < segs; i++) {
    const base = i * 3;
    const next = (i + 1) * 3;
    idx.push(base, next, base + 1, next, next + 1, base + 1);
    idx.push(base + 1, next + 1, base + 2, next + 1, next + 2, base + 2);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  return g;
}

const RING_VERT = /* glsl */`
precision highp float;
attribute vec4 iPos;   // xyz = world centre, w = phase
attribute vec4 iDir;   // xyz = unit forward axis, w = style/route id
attribute vec2 iState; // x = ready (0..1), y = trigger flash (0..1)
attribute vec2 iTrial; // x = start gate aura (0..1), y = trial target focus (0..1.35)

uniform float uTime;
varying vec2 vUv;
varying vec3 vWorld;
varying float vPhase;
varying float vReady;
varying float vFlash;
varying float vRoute;
varying vec2 vTrial;

void main() {
  vec3 fwd = normalize(iDir.xyz);
  vec3 upRef = abs(fwd.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(upRef, fwd));
  vec3 up = normalize(cross(fwd, right));

  // Gentle aerodynamic breath + outward expansion during trigger flash + soft trial focus pulse
  float focus = clamp(iTrial.y, 0.0, 1.0);
  float breath = 1.0 + 0.025 * sin(uTime * 1.9 + iPos.w * 6.283) + iState.y * 0.24
    + iTrial.x * 0.024 * sin(uTime * 2.4 + iPos.w * 6.283)
    + focus * (0.055 + 0.028 * sin(uTime * 3.8 + iPos.w * 6.283));
  vec3 local = vec3(position.x * breath, position.y * breath, position.z * (1.0 + iState.y * 0.6 + focus * 0.14));
  vec3 W = iPos.xyz + right * local.x + up * local.y + fwd * local.z;
  W.y += sin(uTime * 1.15 + iPos.w * 6.283) * 0.35;

  vUv = uv;
  vWorld = W;
  vPhase = iPos.w;
  vReady = iState.x;
  vFlash = iState.y;
  vRoute = iDir.w;
  vTrial = iTrial;
  gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.0);
}
`;

const RING_FRAG = /* glsl */`
precision highp float;
uniform float uTime;
${NOISE}
${NOISE_TEX}
${ATMOSPHERE}

varying vec2 vUv;
varying vec3 vWorld;
varying float vPhase;
varying float vReady;
varying float vFlash;
varying float vRoute;
varying vec2 vTrial;

void main() {
  float focus = clamp(vTrial.y, 0.0, 1.0);
  float isFinish = clamp((vTrial.y - 1.0) * 2.8, 0.0, 1.0);
  float startAura = vTrial.x * (1.0 - focus);

  float dist = distance(uCamPos, vWorld);
  float farFade = 1.0 - smoothstep(mix(780.0, 1180.0, focus), mix(1450.0, 2250.0, focus), dist);
  if (farFade < 0.005) discard;

  // Softly feathered collar profile across ring depth (v = 0..1)
  float edge = sin(vUv.y * 3.14159265);
  float waist = pow(edge, 1.5);
  float coreLine = exp(-pow((vUv.y - 0.5) * 6.5, 2.0));

  // Swirling aerodynamic wind ribbons racing around the perimeter
  float spin = uTime * (0.28 + vFlash * 0.55 + focus * 0.22) + vPhase * 1.7;
  float ang1 = (vUv.x + spin) * 6.2831853;
  float rib1 = 0.5 + 0.5 * sin(ang1 * 3.0 + (vUv.y - 0.5) * 7.0);
  float rib2 = 0.5 + 0.5 * sin((vUv.x - spin * 0.65) * 6.2831853 * 5.0 - (vUv.y - 0.5) * 9.0);
  float n = ntex(vec2(vUv.x * 6.0 + spin * 1.4, vUv.y * 2.4)).r;
  float wisps = smoothstep(0.32, 0.88, rib1 * 0.55 + rib2 * 0.30 + n * 0.35);

  // Subtle golden/jade/sky-white luminous palette tuned for day, sunset and night
  float nightK = uWeather.y;
  float sunsetK = uEnvFX.x;
  vec3 readyDay = mix(vec3(1.18, 1.06, 0.78), vec3(0.76, 1.18, 1.15), step(1.5, vRoute) * 0.45);
  vec3 readySunset = vec3(1.45, 0.92, 0.58);
  vec3 readyNight = mix(vec3(0.42, 1.15, 1.45), vec3(1.38, 1.08, 0.52), 0.35);
  vec3 readyCol = mix(mix(readyDay, readySunset, sunsetK), readyNight, nightK);
  vec3 coolCol = mix(vec3(0.72, 0.86, 0.98), vec3(0.32, 0.58, 0.85), nightK);
  vec3 col = mix(coolCol, readyCol, vReady);

  // Gentle luminous accent on trial start gates and the active next-target ring
  vec3 targetCol = mix(vec3(1.52, 1.28, 0.72), vec3(1.62, 0.96, 1.22), isFinish);
  col = mix(col, targetCol, focus * 0.60);
  col += vec3(0.40, 0.34, 0.20) * startAura * (0.45 + 0.75 * coreLine);
  col += vec3(1.6, 1.25, 0.72) * vFlash * 1.4;

  // Crisp glinting chevron dashes along the waist
  float dashes = smoothstep(0.62, 0.95, 0.5 + 0.5 * sin(ang1 * 8.0));
  float intensity = waist * (0.28 + 0.72 * wisps) + coreLine * (0.42 + 0.55 * dashes);
  float alpha = intensity * mix(0.18, 0.62, vReady) * farFade;
  alpha += (startAura * (0.09 + 0.14 * coreLine) + focus * (0.15 + 0.24 * coreLine)) * farFade;
  alpha = clamp(alpha + vFlash * waist * 0.55, 0.0, 0.94);
  if (alpha < 0.01) discard;

  // Fade gently with atmospheric haze without turning muddy
  vec3 finalCol = mix(col, uSkyHorizon * 1.1, clamp(dist / mix(2200.0, 2900.0, focus), 0.0, 0.55));
  gl_FragColor = vec4(finalCol, alpha);
}
`;

/** Build 3 iconic island flight lines dynamically anchored to the real terrain heightfield. */
function buildRoutes(terrain, meta) {
  const routes = [];
  const groundAt = (x, z) => Math.max(terrain.heightAt(x, z), 0);

  // Route 0: Hollowmere Fjord canyon run leading straight toward the 113m waterfall
  if (meta.fjord && meta.fjord.length >= 2) {
    const f = meta.fjord;
    const pts = [];
    for (let i = 0; i < f.length; i++) {
      const t = i / (f.length - 1);
      const x = f[i][0], z = f[i][1];
      const y = i === f.length - 1 ? 34 : 24 - t * 6;
      pts.push(new THREE.Vector3(x, Math.max(groundAt(x, z) + 12, y), z));
    }
    routes.push({ id: 0, pts });
  }

  // Route 1: Mount Wren ridge spiral climb over peak & sweeping east-slope dive
  const pk = meta.peak || [923, 477, 35];
  const mtnCoords = [
    [340, 290, 38],
    [470, 190, 44],
    [590, 125, 48],
    [710, 82, 42],
    [825, 62, 36],
    [pk[0], pk[2], 32],
    [1045, -18, 42],
    [1160, -95, 48],
    [1265, -210, 50],
    [1310, -370, 46],
  ];
  routes.push({
    id: 1,
    pts: mtnCoords.map(([x, z, agl]) => new THREE.Vector3(x, groundAt(x, z) + agl, z)),
  });

  // Route 2: Larkhaven Bay & Lace Bay scenic coastal ribbon (easy to spot right off takeoff!)
  const bayCoords = [
    [-250, 1290, 34],
    [-90, 1365, 28],
    [95, 1355, 26],
    [265, 1270, 34],
    [410, 1130, 42],
    [520, 955, 46],
    [545, 755, 44],
    [455, 555, 42],
  ];
  routes.push({
    id: 2,
    pts: bayCoords.map(([x, z, agl]) => new THREE.Vector3(x, groundAt(x, z) + agl, z)),
  });

  const rings = [];
  const tmpDir = new THREE.Vector3();
  for (const r of routes) {
    const P = r.pts;
    for (let i = 0; i < P.length; i++) {
      const prev = P[Math.max(i - 1, 0)];
      const next = P[Math.min(i + 1, P.length - 1)];
      tmpDir.copy(next).sub(prev);
      if (tmpDir.lengthSq() < 1e-4) tmpDir.set(0, 0, -1);
      else tmpDir.normalize();
      rings.push({
        pos: P[i],
        dir: tmpDir.clone(),
        route: r.id,
        routeIdx: i,
        routeLen: P.length,
        phase: (rings.length * 0.37) % 1,
        cd: 0,
        flash: 0,
      });
    }
  }
  return rings;
}

// ========================================================================= 2. SONIC / WIND SHOCK CONE POOL
function buildSonicGeometry(segs = 48) {
  const pos = [];
  const uv = [];
  const idx = [];
  // Crisp hollow aerodynamic shock torus-collar: stays cleanly clear of the broom centre & camera
  const rings = [
    { z: 0.65, r: 0.86, v: 0.0 },
    { z: 0.20, r: 1.04, v: 0.30 },
    { z: -0.35, r: 1.24, v: 0.68 },
    { z: -0.90, r: 1.42, v: 1.0 },
  ];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const a = u * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let j = 0; j < rings.length; j++) {
      pos.push(ca * rings[j].r, sa * rings[j].r, rings[j].z);
      uv.push(u, rings[j].v);
    }
  }
  const stride = rings.length;
  for (let i = 0; i < segs; i++) {
    const a0 = i * stride, b0 = (i + 1) * stride;
    for (let j = 0; j < stride - 1; j++) {
      idx.push(a0 + j, b0 + j, a0 + j + 1, b0 + j, b0 + j + 1, a0 + j + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  return g;
}

const SONIC_VERT = /* glsl */`
precision highp float;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SONIC_FRAG = /* glsl */`
precision highp float;
uniform float uTime;
uniform float uLife;   // 0 (birth) .. 1 (fade out)
uniform vec3 uTint;
uniform vec3 uCamPos;
${NOISE_TEX}
varying vec2 vUv;
varying vec3 vWorld;

void main() {
  // Smoothly dissolve before sweeping directly across the camera lens so the view stays crystal-clear
  float camFade = smoothstep(2.6, 8.5, distance(uCamPos, vWorld));
  if (camFade < 0.01) discard;

  // Razor-crisp shock leading edge + wispy aerodynamic vapor collar
  float lead = exp(-pow((vUv.y - 0.24) * 9.5, 2.0));
  float skirt = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.30, vUv.y);
  float n1 = ntex(vec2(vUv.x * 7.0 + uLife * 0.8, vUv.y * 3.0 - uLife * 2.2)).r;
  float n2 = ntex(vec2(vUv.x * 15.0 - uLife * 1.4, vUv.y * 5.0 - uLife * 3.0)).g;
  float streaks = smoothstep(0.32, 0.88, n1 * 0.55 + n2 * 0.45);

  vec3 prism = 0.86 + 0.14 * cos(vec3(0.0, 2.094, 4.188) + vUv.x * 12.56 + uLife * 5.0);
  float env = smoothstep(0.0, 0.08, uLife) * pow(1.0 - uLife, 1.6);
  float alpha = (lead * 0.85 + skirt * 0.34 * streaks) * env * camFade;
  if (alpha < 0.01) discard;
  vec3 col = uTint * mix(vec3(1.0), prism, lead * 0.42) * (1.05 + lead * 0.85);
  gl_FragColor = vec4(col, clamp(alpha * 0.72, 0.0, 0.85));
}
`;

// ========================================================================= 3. HARBOUR FLOCK (SEAGULLS / DOVES)
const BIRD_COUNT = 40;

function buildBirdGeometry() {
  // Minimalist Ghibli-style graceful gull silhouette: slender body + swept two-segment wings.
  // Attribute aWing = lateral wing factor (0 on body, 0.5 mid-wing, 1.0 wingtip) for smooth curved flap!
  const pos = new Float32Array([
    // Body diamond (nose -> tail)
    0.0, 0.02, 0.48,    -0.08, 0.0, 0.05,     0.08, 0.0, 0.05,
   -0.08, 0.0, 0.05,     0.0, -0.02, -0.52,   0.08, 0.0, 0.05,
    // Left inner wing
   -0.07, 0.01, 0.16,   -0.55, 0.05, 0.08,   -0.07, 0.0, -0.14,
   -0.55, 0.05, 0.08,   -0.52, 0.03, -0.16,  -0.07, 0.0, -0.14,
    // Left outer wingtip (swept back)
   -0.55, 0.05, 0.08,   -1.08, 0.02, -0.24,  -0.52, 0.03, -0.16,
    // Right inner wing
    0.07, 0.01, 0.16,    0.07, 0.0, -0.14,    0.55, 0.05, 0.08,
    0.55, 0.05, 0.08,    0.07, 0.0, -0.14,    0.52, 0.03, -0.16,
    // Right outer wingtip (swept back)
    0.55, 0.05, 0.08,    0.52, 0.03, -0.16,   1.08, 0.02, -0.24,
  ]);
  const wing = new Float32Array(pos.length / 3);
  for (let i = 0; i < wing.length; i++) {
    wing[i] = Math.min(1.0, Math.abs(pos[i * 3]) / 1.08);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aWing', new THREE.BufferAttribute(wing, 1));
  return g;
}

const BIRD_VERT = /* glsl */`
precision highp float;
attribute float aWing;
attribute vec4 iPos;  // xyz = world pos, w = flap phase
attribute vec4 iFwd;  // xyz = unit forward dir, w = bank + scale packed? (w = bank rad)
attribute vec2 iMeta; // x = scale, y = flap amplitude

varying float vWing;
varying vec3 vWorld;
varying vec3 vNormal;

void main() {
  float flap = sin(iPos.w) * iMeta.y;
  vec3 p = position;
  // Curved gull-wing articulation: elbow bends upward then wingtip trails smoothly
  float w2 = aWing * aWing;
  p.y += flap * (0.28 * aWing + 0.42 * w2) + 0.08 * aWing;
  p.x *= 1.0 - abs(flap) * 0.12 * w2;
  p *= iMeta.x;

  vec3 fwd = normalize(iFwd.xyz);
  vec3 worldUp = vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(worldUp, fwd));
  vec3 up = normalize(cross(fwd, right));
  // Subtle aerodynamic bank while turning
  float cb = cos(iFwd.w), sb = sin(iFwd.w);
  vec3 rB = right * cb + up * sb;
  vec3 uB = up * cb - right * sb;

  vec3 W = iPos.xyz + rB * p.x + uB * p.y + fwd * p.z;
  vWing = aWing;
  vWorld = W;
  vNormal = uB;
  gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.0);
}
`;

const BIRD_FRAG = /* glsl */`
precision highp float;
${NOISE}
${ATMOSPHERE}
varying float vWing;
varying vec3 vWorld;
varying vec3 vNormal;

void main() {
  // Crisp ivory-white gull plumage with subtle slate-grey primary wingtips
  vec3 bodyCol = vec3(0.95, 0.94, 0.91);
  vec3 tipCol = vec3(0.32, 0.35, 0.40);
  vec3 albedo = mix(bodyCol, tipCol, smoothstep(0.68, 1.0, vWing));
  float ndl = saturate(dot(normalize(vNormal), uSunDir) * 0.5 + 0.5);
  vec3 lit = albedo * (uSunColor * (0.26 + 0.36 * ndl) + uAmbSky * 0.68 + uAmbGround * 0.25);
  // Moonlight silver catch at night so wheeling birds stay faintly graceful against dark skies
  lit += vec3(0.18, 0.24, 0.36) * uWeather.y * (1.0 - vWing * 0.4);
  lit = applyAtmosphere(lit, vWorld);
  gl_FragColor = vec4(lit, 1.0);
}
`;

// ========================================================================= COMBINED DIRECTOR
export class WindRings {
  constructor(terrain, meta, town) {
    this.terrain = terrain;
    this.town = town;
    this.rings = buildRoutes(terrain, meta);
    this.combo = 0;
    this.comboTimer = 0;
    this.passedTotal = 0;
    this._sonicCd = 0;
    this._wasSuper = false;

    // 1. Instanced wind-ring mesh (goes in pipeline.overlay for crisp bloom)
    const rg = buildRingBandGeometry();
    const n = this.rings.length;
    this.aRingPos = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.aRingDir = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.aRingState = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.aRingTrial = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.aRingState.setUsage(THREE.DynamicDrawUsage);
    this.aRingTrial.setUsage(THREE.DynamicDrawUsage);
    this.rings.forEach((r, i) => {
      this.aRingPos.array.set([r.pos.x, r.pos.y, r.pos.z, r.phase], i * 4);
      this.aRingDir.array.set([r.dir.x, r.dir.y, r.dir.z, r.route], i * 4);
      this.aRingState.array.set([1, 0], i * 2);
      this.aRingTrial.array.set([r.routeIdx === 0 ? 0.58 : 0, 0], i * 2);
    });
    rg.setAttribute('iPos', this.aRingPos);
    rg.setAttribute('iDir', this.aRingDir);
    rg.setAttribute('iState', this.aRingState);
    rg.setAttribute('iTrial', this.aRingTrial);
    rg.instanceCount = n;
    this._trialRoute = -1;
    this._trialNext = -1;

    this.ringMat = new THREE.ShaderMaterial({
      uniforms: { ...shared(...SKY_UNIFORMS, 'uTime', 'uNoiseTex') },
      vertexShader: RING_VERT,
      fragmentShader: RING_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.ringMesh = new THREE.Mesh(rg, this.ringMat);
    this.ringMesh.frustumCulled = false;
    this.ringMesh.renderOrder = 44;

    // 2. Sonic / wind shock cone pool (6 reusable meshes)
    const sonicGeo = buildSonicGeometry();
    this.sonicGroup = new THREE.Group();
    this.sonics = [];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          ...shared('uTime', 'uNoiseTex', 'uCamPos'),
          uLife: { value: 1.0 },
          uTint: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
        },
        vertexShader: SONIC_VERT,
        fragmentShader: SONIC_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(sonicGeo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 62;
      this.sonicGroup.add(mesh);
      this.sonics.push({
        mesh, mat, active: false, t: 0, dur: 0.55,
        pos: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, -1),
        baseScale: 1.6, growScale: 7.5, driftSpeed: 10,
      });
    }

    // 3. Harbour & cliffside flock (40 birds around Larkhaven & Cairnwick)
    this.birds = this._initBirds(terrain, meta, town);
    const bg = buildBirdGeometry();
    this.aBirdPos = new THREE.InstancedBufferAttribute(new Float32Array(BIRD_COUNT * 4), 4);
    this.aBirdFwd = new THREE.InstancedBufferAttribute(new Float32Array(BIRD_COUNT * 4), 4);
    this.aBirdMeta = new THREE.InstancedBufferAttribute(new Float32Array(BIRD_COUNT * 2), 2);
    this.aBirdPos.setUsage(THREE.DynamicDrawUsage);
    this.aBirdFwd.setUsage(THREE.DynamicDrawUsage);
    this.aBirdMeta.setUsage(THREE.DynamicDrawUsage);
    bg.setAttribute('iPos', this.aBirdPos);
    bg.setAttribute('iFwd', this.aBirdFwd);
    bg.setAttribute('iMeta', this.aBirdMeta);
    bg.instanceCount = BIRD_COUNT;

    this.birdMat = new THREE.ShaderMaterial({
      uniforms: { ...shared(...SKY_UNIFORMS, 'uTime') },
      vertexShader: BIRD_VERT,
      fragmentShader: BIRD_FRAG,
      side: THREE.DoubleSide,
    });
    this.birdMesh = new THREE.Mesh(bg, this.birdMat);
    this.birdMesh.frustumCulled = false;
    this.birdMesh.renderOrder = 25;

    this.overlay = new THREE.Group();
    this.overlay.add(this.ringMesh, this.sonicGroup);
    this.worldGroup = new THREE.Group();
    this.worldGroup.add(this.birdMesh);

    this._v0 = new THREE.Vector3();
    this._q = new THREE.Quaternion();
    this._zAxis = new THREE.Vector3(0, 0, 1);
  }

  _initBirds(terrain, meta, town) {
    const towns = meta.towns || [];
    const lark = towns.find((q) => q.id === 'larkhaven') || { x: -70, z: 1058, r: 220 };
    const cairn = towns.find((q) => q.id === 'cairnwick') || { x: 176, z: -1182, r: 115 };
    const birds = [];
    for (let i = 0; i < BIRD_COUNT; i++) {
      const isLark = i < 26;
      const home = isLark ? lark : cairn;
      const ang = (i / (isLark ? 26 : 14)) * Math.PI * 2 + rand(-0.25, 0.25);
      const rad = (isLark ? rand(26, 155) : rand(26, 110));
      const x = home.x + Math.cos(ang) * rad;
      const z = home.z + Math.sin(ang) * rad;
      const baseH = Math.max(terrain.heightAt(x, z), town?.heightAt?.(x, z) || -1e9, 0) + rand(18, 48);
      const cw = i % 3 === 0 ? -1 : 1;
      const tx = -Math.sin(ang) * cw, tz = Math.cos(ang) * cw;
      birds.push({
        homeX: home.x, homeZ: home.z, homeR: rad, homeY: baseH, cw,
        pos: new THREE.Vector3(x, baseH, z),
        vel: new THREE.Vector3(tx, 0, tz).multiplyScalar(rand(11, 16)),
        spd: rand(12, 16.5),
        scale: rand(1.55, 2.25),
        phase: rand(0, 6.283),
        flapRate: rand(6.2, 8.2),
        glideT: rand(0, 5),
        scare: 0,
        bank: 0,
      });
    }
    return birds;
  }

  /**
   * Highlight start gates (when idle) or the next target ring (during an active wind trial)
   * without disturbing the luminous look of other rings.
   */
  setTrialState(activeRoute = -1, nextIdx = -1) {
    const ar = activeRoute == null ? -1 : activeRoute;
    const ni = nextIdx == null ? -1 : nextIdx;
    if (this._trialRoute === ar && this._trialNext === ni) return;
    this._trialRoute = ar;
    this._trialNext = ni;
    const arr = this.aRingTrial.array;
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      let startAura = 0;
      let focus = 0;
      if (ar < 0) {
        if (r.routeIdx === 0) startAura = 0.58;
      } else if (r.route === ar) {
        if (r.routeIdx === ni) {
          startAura = 0.25;
          focus = r.routeIdx === r.routeLen - 1 ? 1.35 : 1.0;
        } else if (r.routeIdx > ni) {
          focus = 0.26;
        }
      } else if (r.routeIdx === 0) {
        startAura = 0.24;
      }
      arr[i * 2] = startAura;
      arr[i * 2 + 1] = focus;
    }
    this.aRingTrial.needsUpdate = true;
  }

  /** Spawn a 3D Prandtl-Glauert shock/wind cone at pos oriented along unit dir. */
  triggerSonic(pos, dir, { baseScale = 1.3, growScale = 7.8, dur = 0.56, driftSpeed = 12, tint = null } = {}) {
    let slot = this.sonics.find((s) => !s.active);
    if (!slot) slot = this.sonics.reduce((a, b) => (a.t / a.dur > b.t / b.dur ? a : b));
    slot.active = true;
    slot.t = 0;
    slot.dur = dur;
    slot.baseScale = baseScale;
    slot.growScale = growScale;
    slot.driftSpeed = driftSpeed;
    slot.pos.copy(pos);
    slot.dir.copy(dir).normalize();
    if (tint) {
      slot.mat.uniforms.uTint.value.set(tint[0], tint[1], tint[2]);
    } else {
      const nightK = U.uWeather.value.y;
      const sunsetK = U.uEnvFX.value.x;
      const r = 1.0 + sunsetK * 0.25 - nightK * 0.28;
      const g = 1.02 - sunsetK * 0.14 + nightK * 0.04;
      const b = 1.08 - sunsetK * 0.30 + nightK * 0.26;
      slot.mat.uniforms.uTint.value.set(r, g, b);
    }
    slot.mesh.visible = true;
    this._syncSonic(slot);
  }

  _syncSonic(s) {
    const k = clamp(s.t / s.dur, 0, 1);
    s.mat.uniforms.uLife.value = k;
    const ease = 1 - Math.pow(1 - k, 2.4);
    const sc = s.baseScale + s.growScale * ease;
    s.mesh.position.copy(s.pos);
    this._q.setFromUnitVectors(this._zAxis, s.dir);
    s.mesh.quaternion.copy(this._q);
    s.mesh.scale.set(sc, sc, sc * (0.75 + 0.55 * ease));
  }

  update(dt, t, flight, prevPos, fx, sound, onRingPass) {
    // ---- 1. High-speed sonic vapor cone trigger (>316 km/h = 88 m/s)
    this._sonicCd = Math.max(0, this._sonicCd - dt);
    const superFast = flight.speed >= 88.0;
    if (superFast && !this._wasSuper && this._sonicCd <= 0 && !flight.auto) {
      this._sonicCd = 2.6;
      this.triggerSonic(flight.pos, flight.fwd, { baseScale: 1.05, growScale: 4.8, dur: 0.48, driftSpeed: flight.speed * 0.14 });
      flight.bump = Math.max(flight.bump, 0.22);
      sound?.sonicBoom?.();
    }
    this._wasSuper = superFast ? true : flight.speed > 81.0 ? this._wasSuper : false;

    // ---- 2. Wind-ring pass detection (swept segment prevPos -> flight.pos)
    if (this.comboTimer > 0 && (this.comboTimer -= dt) <= 0) this.combo = 0;

    const ax = prevPos.x, ay = prevPos.y, az = prevPos.z;
    const dx = flight.pos.x - ax, dy = flight.pos.y - ay, dz = flight.pos.z - az;
    const segLen2 = dx * dx + dy * dy + dz * dz;
    const stArr = this.aRingState.array;
    let stateDirty = false;

    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (r.cd > 0) { r.cd = Math.max(0, r.cd - dt); stateDirty = true; }
      if (r.flash > 0) { r.flash = Math.max(0, r.flash - dt * 1.9); stateDirty = true; }

      if (r.cd <= 0 && !flight.auto) {
        const px = r.pos.x - ax, py = r.pos.y - ay, pz = r.pos.z - az;
        const proj = segLen2 > 1e-6 ? clamp((px * dx + py * dy + pz * dz) / segLen2, 0, 1) : 0;
        const cx = ax + dx * proj - r.pos.x;
        const cy = ay + dy * proj - r.pos.y;
        const cz = az + dz * proj - r.pos.z;
        const dist2 = cx * cx + cy * cy + cz * cz;
        if (dist2 <= RING_PASS_R * RING_PASS_R) {
          r.cd = RING_COOLDOWN;
          r.flash = 1.0;
          stateDirty = true;
          this.passedTotal++;
          this.combo = Math.min(12, this.combo + 1);
          this.comboTimer = COMBO_WINDOW;

          // Exhilarating tailwind surge + gust refill + vapor shock ring + golden sparkle burst!
          flight.speed = Math.min(SPEEDS.VMAX, Math.max(flight.speed + 15.0, SPEEDS.BOOST + 6.0));
          flight.gust = Math.min(1.0, flight.gust + 0.42);
          flight.boostImpulse = Math.max(flight.boostImpulse || 0, 0.85);
          flight.bump = Math.max(flight.bump, 0.16);

          this.triggerSonic(r.pos, flight.fwd, {
            baseScale: 1.8, growScale: 5.8, dur: 0.52, driftSpeed: 10,
            tint: [1.35, 1.16, 0.78],
          });

          if (fx?.sprites) {
            for (let k = 0; k < 28; k++) {
              const a = (k / 28) * Math.PI * 2 + rand(-0.1, 0.1);
              const out = rand(5, 14);
              fx.sprites.spawn(
                r.pos.x + Math.cos(a) * 5.5, r.pos.y + Math.sin(a) * 5.5, r.pos.z + Math.sin(a * 2) * 2.5,
                flight.vel.x * 0.45 + Math.cos(a) * out, rand(-2, 5) + Math.sin(a) * out * 0.5, flight.vel.z * 0.45 + Math.sin(a) * out,
                { type: SPR.BLOB, r: 1.55, g: 1.28, b: 0.62, alpha: rand(0.65, 1.0), size: rand(0.10, 0.24), life: rand(0.9, 2.0), drag: 2.4, grav: -0.3, add: 1.0, wake: 0.85 },
              );
            }
          }
          if (sound?.ringChime) sound.ringChime(this.combo);
          else sound?.chime?.(this.combo + 2);
          onRingPass?.(this.combo, r);
        }
      }
      stArr[i * 2] = 1.0 - clamp(r.cd / RING_COOLDOWN, 0, 1);
      stArr[i * 2 + 1] = r.flash;
    }
    if (stateDirty) this.aRingState.needsUpdate = true;

    // ---- 3. Step active sonic cones
    for (const s of this.sonics) {
      if (!s.active) continue;
      s.t += dt;
      if (s.t >= s.dur) { s.active = false; s.mesh.visible = false; continue; }
      s.pos.addScaledVector(s.dir, s.driftSpeed * dt);
      this._syncSonic(s);
    }

    // ---- 4. Step harbour flock & broom-scatter Easter egg
    this._updateBirds(dt, t, flight);
  }

  _updateBirds(dt, t, flight) {
    const pArr = this.aBirdPos.array;
    const fArr = this.aBirdFwd.array;
    const mArr = this.aBirdMeta.array;
    const rp = flight.pos;
    const T = this.terrain;
    const town = this.town;

    for (let i = 0; i < this.birds.length; i++) {
      const b = this.birds[i];
      const dxR = b.pos.x - rp.x, dyR = b.pos.y - rp.y, dzR = b.pos.z - rp.z;
      const distR = Math.hypot(dxR, dyR, dzR);

      // Startle flock when broom sweeps near (< 68 m): surge skyward and scatter outward!
      if (distR < 68.0) {
        const urge = (1.0 - distR / 68.0);
        b.scare = Math.max(b.scare, 0.45 + 0.55 * urge);
        const inv = 1.0 / Math.max(distR, 1.0);
        b.vel.x += (dxR * inv) * 42.0 * urge * dt;
        b.vel.y += (0.55 + Math.max(0, dyR * inv) * 0.45) * 32.0 * urge * dt;
        b.vel.z += (dzR * inv) * 42.0 * urge * dt;
      } else {
        b.scare = Math.max(0, b.scare - dt * 0.24);
      }

      // Gentle circular orbit back around home spire
      const ox = b.pos.x - b.homeX, oz = b.pos.z - b.homeZ;
      const or = Math.hypot(ox, oz) || 1;
      const tx = (-oz / or) * b.cw, tz = (ox / or) * b.cw;
      const radialPull = clamp((b.homeR - or) / 90.0, -0.7, 0.7);
      const wantDirX = tx + (ox / or) * radialPull;
      const wantDirZ = tz + (oz / or) * radialPull;
      const wl = Math.hypot(wantDirX, wantDirZ) || 1;

      const targetSpd = b.spd * (1.0 + b.scare * 0.95);
      const steer = (1.6 - b.scare * 0.6) * dt;
      b.vel.x += ((wantDirX / wl) * targetSpd - b.vel.x) * steer;
      b.vel.z += ((wantDirZ / wl) * targetSpd - b.vel.z) * steer;

      const floorY = Math.max(T.heightAt(b.pos.x, b.pos.z) + 15, (town?.heightAt?.(b.pos.x, b.pos.z) || -1e9) + 12, 16);
      const wantY = Math.max(floorY, b.homeY + Math.sin(t * 0.45 + i * 1.1) * 7.5 + b.scare * 28.0);
      b.vel.y += (clamp((wantY - b.pos.y) * 0.55, -8, 14) - b.vel.y) * Math.min(1, 2.2 * dt);

      const curSpd = b.vel.length() || 1;
      const clampedSpd = clamp(curSpd, 9.5, 32.0);
      b.vel.multiplyScalar(clampedSpd / curSpd);
      b.pos.addScaledVector(b.vel, dt);
      if (b.pos.y < floorY) { b.pos.y = floorY; if (b.vel.y < 0) b.vel.y *= -0.3; }

      // Natural intermittent gliding vs brisk flapping when climbing or startled
      b.glideT += dt;
      const gliding = b.scare < 0.12 && b.vel.y < 1.2 && Math.sin(b.glideT * 0.9 + i) > 0.32;
      const ampTarget = gliding ? 0.14 : (0.85 + b.scare * 0.55);
      b.phase += dt * b.flapRate * (1.0 + b.scare * 0.85) * (gliding ? 0.25 : 1.0);
      const fwdX = b.vel.x / clampedSpd, fwdY = b.vel.y / clampedSpd, fwdZ = b.vel.z / clampedSpd;
      const crossTurn = fwdX * (wantDirZ / wl) - fwdZ * (wantDirX / wl);
      b.bank += (clamp(crossTurn * 1.3, -0.58, 0.58) - b.bank) * Math.min(1, 4.0 * dt);

      pArr[i * 4] = b.pos.x;
      pArr[i * 4 + 1] = b.pos.y;
      pArr[i * 4 + 2] = b.pos.z;
      pArr[i * 4 + 3] = b.phase;

      fArr[i * 4] = fwdX;
      fArr[i * 4 + 1] = fwdY;
      fArr[i * 4 + 2] = fwdZ;
      fArr[i * 4 + 3] = b.bank;

      mArr[i * 2] = b.scale;
      mArr[i * 2 + 1] = ampTarget;
    }
    this.aBirdPos.needsUpdate = true;
    this.aBirdFwd.needsUpdate = true;
    this.aBirdMeta.needsUpdate = true;
  }
}
