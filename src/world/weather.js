// Weather & Time-of-Day Director:
//   - Smoothly interpolates between five poetic presets: clear, sunset, snow, night, snow_night.
//   - Optional gentle automatic time-of-day / weather flow cycle.
//   - Drives shared atmosphere/lighting palettes, global snow blanket & night city glow (U.uWeather),
//     spectacle weights (U.uEnvFX: sunset / aurora / fireflies / biolum), post-processing balance,
//     and a zero-CPU-overhead 3D GPU wrap-around snowfall field (3,600 snowflakes).
import * as THREE from 'three';
import { U, ENV, shared } from '../core/ctx.js';
import { TERRAIN_LOOKUP } from '../shaders/common.js';
import { mulberry32 } from './cloudfield.js';

export const WEATHER_MODES = ['clear', 'sunset', 'snow', 'night', 'snow_night'];
const AUTO_ORDER = ['clear', 'sunset', 'night', 'snow_night', 'snow'];

const PRESET_KEY = {
  clear: 'afternoon',
  sunset: 'sunset',
  snow: 'snow',
  night: 'night',
  snow_night: 'snow_night',
};

const SNOW_COUNT = 3600;
const BOX_XZ = 116.0;
const BOX_Y = 72.0;

const SNOW_VERT = /* glsl */`
precision highp float;

attribute vec4 aFlake; // xyz = seed pos in [0..1], w = size/speed seed

uniform float uTime;
uniform vec3 uCamPos;
uniform vec4 uWind;
uniform vec4 uWeather;
uniform vec4 uRider;
uniform vec3 uRiderVel;
${TERRAIN_LOOKUP}

varying vec2 vUv;
varying float vAlpha;
varying float vWarm;
varying float vSpark;

void main() {
  float precip = uWeather.z;
  if (precip < 0.01) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vAlpha = 0.0;
    return;
  }

  // Deterministic wrap-around 3D snowfall volume centred on camera (0 CPU per-frame cost!)
  vec3 box = vec3(${BOX_XZ.toFixed(1)}, ${BOX_Y.toFixed(1)}, ${BOX_XZ.toFixed(1)});
  float s0 = aFlake.w;
  float fallSpd = mix(4.2, 8.6, fract(s0 * 13.7));
  float driftSpd = mix(3.2, 7.0, fract(s0 * 29.3));

  vec3 origin = aFlake.xyz * box;
  // Wind-carried diagonal drift + gentle fall
  origin.x += uTime * uWind.x * driftSpd;
  origin.z += uTime * uWind.y * driftSpd;
  origin.y -= uTime * fallSpd;

  // Wrap smoothly into [-box/2, +box/2] around camera position
  vec3 rel = mod(origin - uCamPos + box * 0.5, box) - box * 0.5;
  // Organic fluttering spiral dance per flake
  float ph = s0 * 62.83 + uTime * mix(1.3, 2.6, fract(s0 * 7.1));
  rel.x += sin(ph) * 1.45 + cos(ph * 0.63 + aFlake.z * 19.0) * 0.75;
  rel.z += cos(ph * 0.87 + aFlake.x * 13.0) * 1.45;
  rel.y += sin(ph * 1.15) * 0.42;

  vec3 worldPos = uCamPos + rel;

  // Clip flakes cleanly above terrain & sea level so snow never falls underground
  float floorY = max(terrainH(worldPos.xz), 0.0) + 0.15;
  float aboveGround = smoothstep(floorY, floorY + 1.8, worldPos.y);

  // Soft fade at wrap-box boundaries and very close to camera lens
  vec3 boxEdge = 1.0 - smoothstep(0.68, 0.98, abs(rel) / (box * 0.5));
  float edgeFade = boxEdge.x * boxEdge.y * boxEdge.z;
  float camDist = length(rel);
  float nearFade = smoothstep(1.5, 4.8, camDist);

  // Thin out a fraction of flakes during partial snow transitions
  float densityMask = smoothstep(fract(s0 * 41.3) * 0.85, fract(s0 * 41.3) * 0.85 + 0.15, precip);
  vAlpha = aboveGround * edgeFade * nearFade * densityMask * mix(0.42, 0.92, fract(s0 * 19.1));
  if (vAlpha < 0.01) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  // Warm golden broom-lantern illumination on nearby snowflakes at night!
  float dRider = distance(worldPos, uRider.xyz);
  vWarm = (1.0 - smoothstep(1.2, 18.0, dRider)) * uWeather.y;
  vSpark = 0.75 + 0.25 * sin(uTime * 5.2 + s0 * 90.0);

  // Slight velocity-streak elongation when slicing rapidly through snowfall at 250+ km/h
  float size = mix(0.055, 0.145, pow(fract(s0 * 53.1), 1.6)) * (1.0 + min(camDist, 60.0) * 0.014);
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 relVel = vec3(uWind.x * driftSpd, -fallSpd, uWind.y * driftSpd) - uRiderVel * 0.28;
  float speed = length(relVel);
  vec3 stretchAxis = speed > 1.0 ? relVel / speed : camUp;
  // Project stretch onto screen plane for crisp flying-snow streaks at high speed
  vec3 screenAxis = stretchAxis - normalize(worldPos - uCamPos) * dot(stretchAxis, normalize(worldPos - uCamPos));
  float saLen = length(screenAxis);
  vec3 upAxis = saLen > 0.15 ? screenAxis / saLen : camUp;
  vec3 rightAxis = normalize(cross(upAxis, normalize(uCamPos - worldPos)));
  float streakMul = 1.0 + clamp((speed - 14.0) * 0.055, 0.0, 2.4) * clamp(saLen, 0.0, 1.0);

  vec3 P = worldPos + rightAxis * (position.x * size) + upAxis * (position.y * size * streakMul);
  vUv = position.xy;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`;

const SNOW_FRAG = /* glsl */`
precision highp float;

uniform vec3 uSunColor;
uniform vec3 uAmbSky;
uniform vec4 uWeather;
uniform vec4 uEnvFX;

varying vec2 vUv;
varying float vAlpha;
varying float vWarm;
varying float vSpark;

void main() {
  if (vAlpha < 0.01) discard;
  float r = length(vUv);
  if (r > 1.0) discard;
  float soft = smoothstep(1.0, 0.18, r);
  float core = smoothstep(0.55, 0.0, r) * 0.35;
  float alpha = clamp((soft * 0.85 + core) * vAlpha, 0.0, 0.95);

  // Crisp bright daylight/winter-sky snow vs dusk apricot snow vs serene moonlight-silver snow + warm broom-lantern gold glow!
  float nightK = uWeather.y;
  vec3 dayCol = vec3(0.95, 0.98, 1.02) * (0.68 + 0.18 * (uSunColor.x * 0.3 + uAmbSky.z));
  dayCol = mix(dayCol, vec3(1.12, 0.86, 0.72), uEnvFX.x * 0.65);
  vec3 nightCol = vec3(0.46, 0.60, 0.88) * vSpark;
  vec3 col = mix(dayCol, nightCol, nightK);
  col += vec3(1.15, 0.78, 0.36) * vWarm * 1.35;

  gl_FragColor = vec4(col, alpha);
}
`;

function buildSnowMesh() {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -1, -1, 0,   1, -1, 0,   1,  1, 0,
    -1, -1, 0,   1,  1, 0,  -1,  1, 0,
  ]), 3));

  const rnd = mulberry32(20261211);
  const flakes = new Float32Array(SNOW_COUNT * 4);
  for (let i = 0; i < SNOW_COUNT; i++) {
    flakes[i * 4] = rnd();
    flakes[i * 4 + 1] = rnd();
    flakes[i * 4 + 2] = rnd();
    flakes[i * 4 + 3] = rnd();
  }
  geo.setAttribute('aFlake', new THREE.InstancedBufferAttribute(flakes, 4));
  geo.instanceCount = SNOW_COUNT;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...shared('uTime', 'uCamPos', 'uWind', 'uWeather', 'uEnvFX', 'uRider', 'uRiderVel', 'uSunColor', 'uAmbSky', 'uHeightTex', 'uWorld'),
    },
    vertexShader: SNOW_VERT,
    fragmentShader: SNOW_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 65; // overlay pass: crisp in front of blurred world, depth-tested against terrain/buildings!
  return mesh;
}

const lerp = (a, b, t) => a + (b - a) * t;
const lerpVec3 = (v, arr, t) => {
  v.x = lerp(v.x, arr[0], t);
  v.y = lerp(v.y, arr[1], t);
  v.z = lerp(v.z, arr[2], t);
};

export class Weather {
  constructor({ pipeline, sky, initial = 'clear' } = {}) {
    this.pipeline = pipeline;
    this.sky = sky;
    this.mode = WEATHER_MODES.includes(initial) ? initial : 'clear';
    this.snowMesh = buildSnowMesh();
    this.autoCycle = false;
    this.cycleTimer = 0;
    this.cycleInterval = 48;
    this._gentleBlend = false;
    this._onChange = null;
    this._onAutoChange = null;
    this._applyInstant(this.mode);
  }

  onChange(fn) {
    this._onChange = fn;
    fn?.(this.mode);
  }

  onAutoChange(fn) {
    this._onAutoChange = fn;
    fn?.(this.autoCycle);
  }

  setAuto(on) {
    this.autoCycle = !!on;
    this.cycleTimer = 0;
    this._onAutoChange?.(this.autoCycle);
    return this.autoCycle;
  }

  toggleAuto() {
    return this.setAuto(!this.autoCycle);
  }

  set(mode, instant = false, { gentle = false } = {}) {
    if (!WEATHER_MODES.includes(mode)) return this.mode;
    this.mode = mode;
    this.cycleTimer = 0;
    this._gentleBlend = !!gentle;
    if (instant) this._applyInstant(mode);
    this._onChange?.(this.mode);
    return this.mode;
  }

  next() {
    const idx = (WEATHER_MODES.indexOf(this.mode) + 1) % WEATHER_MODES.length;
    return this.set(WEATHER_MODES[idx], false);
  }

  _target() {
    return ENV[PRESET_KEY[this.mode]] || ENV.afternoon;
  }

  _applyInstant(mode) {
    const e = ENV[PRESET_KEY[mode]] || ENV.afternoon;
    const fx = e.envFX || [0, 0, 0, 0];
    U.uSunColor.value.fromArray(e.sunColor);
    U.uSkyZenith.value.fromArray(e.zenith);
    U.uSkyMid.value.fromArray(e.mid);
    U.uSkyHorizon.value.fromArray(e.horizon);
    U.uSunHalo.value.fromArray(e.halo);
    U.uAmbSky.value.fromArray(e.ambSky);
    U.uAmbGround.value.fromArray(e.ambGround);
    U.uFog.value.set(e.fog[0], e.fog[1], 0, 0);
    U.uWeather.value.fromArray(e.weather);
    U.uEnvFX.value.fromArray(fx);
    this.snowMesh.visible = e.weather[2] > 0.005;
    if (this.pipeline) {
      const p = this.pipeline.params;
      p.exposure = e.exposure;
      p.bloom = e.bloom;
      p.rays = e.rays;
      p.saturation = e.sat;
    }
    if (this.sky && this.sky.cirrus) {
      this.sky.cirrus.value = e.weather[1] > 0.5 ? 0.14 : e.weather[0] > 0.5 ? 0.34 : fx[0] > 0.5 ? 0.38 : 0.28;
    }
  }

  update(dt) {
    if (this.autoCycle) {
      this.cycleTimer += dt;
      if (this.cycleTimer >= this.cycleInterval) {
        const idx = (AUTO_ORDER.indexOf(this.mode) + 1) % AUTO_ORDER.length;
        this.set(AUTO_ORDER[idx], false, { gentle: true });
      }
    }
    const e = this._target();
    const fx = e.envFX || [0, 0, 0, 0];
    const rate = this._gentleBlend ? 0.42 : 2.2;
    const t = 1 - Math.exp(-Math.min(dt, 0.08) * rate);
    lerpVec3(U.uSunColor.value, e.sunColor, t);
    lerpVec3(U.uSkyZenith.value, e.zenith, t);
    lerpVec3(U.uSkyMid.value, e.mid, t);
    lerpVec3(U.uSkyHorizon.value, e.horizon, t);
    lerpVec3(U.uSunHalo.value, e.halo, t);
    lerpVec3(U.uAmbSky.value, e.ambSky, t);
    lerpVec3(U.uAmbGround.value, e.ambGround, t);
    U.uFog.value.x = lerp(U.uFog.value.x, e.fog[0], t);
    U.uFog.value.y = lerp(U.uFog.value.y, e.fog[1], t);

    const w = U.uWeather.value;
    w.x = lerp(w.x, e.weather[0], t);
    w.y = lerp(w.y, e.weather[1], t);
    w.z = lerp(w.z, e.weather[2], t);
    w.w = lerp(w.w, e.weather[3], t);
    this.snowMesh.visible = w.z > 0.005;

    const ef = U.uEnvFX.value;
    ef.x = lerp(ef.x, fx[0], t);
    ef.y = lerp(ef.y, fx[1], t);
    ef.z = lerp(ef.z, fx[2], t);
    ef.w = lerp(ef.w, fx[3], t);

    if (this.pipeline) {
      const p = this.pipeline.params;
      p.exposure = lerp(p.exposure, e.exposure, t);
      p.bloom = lerp(p.bloom, e.bloom, t);
      p.rays = lerp(p.rays, e.rays, t);
      p.saturation = lerp(p.saturation, e.sat, t);
    }
    if (this.sky && this.sky.cirrus) {
      const wantCirrus = e.weather[1] > 0.5 ? 0.14 : e.weather[0] > 0.5 ? 0.34 : fx[0] > 0.5 ? 0.38 : 0.28;
      this.sky.cirrus.value = lerp(this.sky.cirrus.value, wantCirrus, t);
    }
  }
}
