// Shared state: one set of uniform objects referenced by every material, plus world constants.
import * as THREE from 'three';

export const U = {
  uTime: { value: 0 },
  uCamPos: { value: new THREE.Vector3() },
  uSunDir: { value: new THREE.Vector3(0.3, 0.6, -0.5).normalize() },
  uMoonDir: { value: new THREE.Vector3(0.50, 0.275, -0.822).normalize() },
  uSunColor: { value: new THREE.Vector3(1, 0.95, 0.85) },

  // sky / atmosphere palette (linear)
  uSkyZenith: { value: new THREE.Vector3() },
  uSkyMid: { value: new THREE.Vector3() },
  uSkyHorizon: { value: new THREE.Vector3() },
  uSunHalo: { value: new THREE.Vector3() },
  uAmbSky: { value: new THREE.Vector3() },
  uAmbGround: { value: new THREE.Vector3() },
  uFog: { value: new THREE.Vector4(1.5e-4, 1 / 420, 0, 0) }, // density, falloff, -, -
  uWeather: { value: new THREE.Vector4(0, 0, 0, 0) },        // x=snowCover, y=night, z=snowFall, w=cityGlow
  uEnvFX: { value: new THREE.Vector4(0, 0, 0, 0) },          // x=sunset, y=aurora, z=fireflies, w=biolum

  // terrain lookups
  uHeightTex: { value: null },
  uSplatTex: { value: null },
  uLightTex: { value: null },
  uTintTex: { value: null },
  uWorld: { value: new THREE.Vector4(6144, 1 / 6144, 1 / 4096, 0) }, // size, 1/size, texel(uv), lodBias

  // wind + wake
  uWind: { value: new THREE.Vector4(0.361, 0.933, 1, 0) }, // dir.xz (toward the SSE), strength, -
  uCloudFlow: { value: new THREE.Vector4(1, 0, 0, 0) }, // inverse low-cloud rotation and XZ translation
  // the weather behind the local clouds and their shadows (world/cloudfield.js)
  uCloudMap: { value: null },                                      // 2-layer weather map: 0 drifts, 1 anchored to the land
  uCloudNoise3: { value: null },                                   // tileable 3D shape noise (the volume pass only)
  uCloudXform: { value: new THREE.Vector4(0.361 / 16384, 0.933 / 16384, 0, 0.5) }, // wind dir / map size, -drift along the wind / map size, 0.5
  uCloudShade: { value: new THREE.Vector4(0.7, 0, 0, 0) },         // how dark a cloud shadow gets; centre.xz + radius of the anchored cells
  // 0..1: the camera is inside a local cloud (world/cloudvolume.js). Rider light, particles, sound and
  // the lens follow it; 0 when the clouds are off
  uCloudInside: { value: 0 },
  uCloudVolOn: { value: 0 },            // 1 while the local clouds are drawn (the water mirrors them only then)
  uWakeTex: { value: null },
  uWake: { value: new THREE.Vector4(0, 0, 1 / 160, 0) }, // centre.xz, 1/extent, -
  uStripTex: { value: null },                            // world map: where the wake has stripped the flowers
  uRider: { value: new THREE.Vector4(0, 100, 0, 0) },   // rider position, speed
  uRiderVel: { value: new THREE.Vector3() },

  // rider shadow map
  uShadowTex: { value: null },
  uShadowMat: { value: new THREE.Matrix4() },
  uShadowOn: { value: 0 },
  // the towns' static shadow maps (world/town.js)
  uTownSh0: { value: null },
  uTownSh1: { value: null },
  uTownShM0: { value: new THREE.Matrix4() },
  uTownShM1: { value: new THREE.Matrix4() },
  uTownShP: { value: new THREE.Vector4(0, 0, 1, 1) },
  // the towns' ground masks (paving, bare earth, where nothing grows)
  uTownMask0: { value: null },
  uTownMask1: { value: null },
  uTownRect0: { value: new THREE.Vector4(0, 0, 0, 0) },
  uTownRect1: { value: new THREE.Vector4(0, 0, 0, 0) },

  // detail noise + material textures
  uNoiseTex: { value: null },
};

export const World = {
  size: 6144,
  half: 3072,
  sea: 0,
  meta: null,
};

/** Time-of-day & weather palettes. All colours linear. */
export const ENV = {
  afternoon: {
    sunColor: [3.3, 3.0, 2.55],
    zenith: [0.050, 0.170, 0.560],
    mid: [0.135, 0.380, 0.860],
    horizon: [0.560, 0.760, 0.930],
    halo: [1.0, 0.80, 0.52],
    ambSky: [0.36, 0.52, 0.80],
    ambGround: [0.20, 0.23, 0.14],
    fog: [1.35e-4, 1 / 420],
    weather: [0, 0, 0, 0],
    envFX: [0, 0, 0, 0],
    exposure: 1.0,
    bloom: 0.085,
    rays: 0.55,
    sat: 1.12,
  },
  sunset: {
    sunColor: [3.65, 1.82, 0.96],
    zenith: [0.042, 0.068, 0.260],
    mid: [0.295, 0.195, 0.385],
    horizon: [1.060, 0.515, 0.315],
    halo: [1.35, 0.56, 0.22],
    ambSky: [0.34, 0.25, 0.42],
    ambGround: [0.26, 0.17, 0.12],
    fog: [1.75e-4, 1 / 400],
    weather: [0, 0, 0, 0.52],
    envFX: [1, 0, 0.35, 0],
    exposure: 1.02,
    bloom: 0.115,
    rays: 0.78,
    sat: 1.16,
  },
  snow: {
    sunColor: [2.15, 2.18, 2.26],
    zenith: [0.105, 0.215, 0.420],
    mid: [0.265, 0.395, 0.575],
    horizon: [0.680, 0.745, 0.835],
    halo: [0.88, 0.90, 0.96],
    ambSky: [0.56, 0.65, 0.80],
    ambGround: [0.46, 0.50, 0.58],
    fog: [2.45e-4, 1 / 360],
    weather: [1, 0, 1, 0],
    envFX: [0, 0, 0, 0],
    exposure: 0.94,
    bloom: 0.072,
    rays: 0.25,
    sat: 0.96,
  },
  night: {
    sunColor: [0.56, 0.70, 1.04],
    zenith: [0.004, 0.011, 0.036],
    mid: [0.013, 0.032, 0.092],
    horizon: [0.042, 0.078, 0.165],
    halo: [0.38, 0.56, 0.95],
    ambSky: [0.082, 0.135, 0.275],
    ambGround: [0.036, 0.052, 0.088],
    fog: [1.75e-4, 1 / 460],
    weather: [0, 1, 0, 1],
    envFX: [0, 0.22, 1, 1],
    exposure: 1.08,
    bloom: 0.135,
    rays: 0.30,
    sat: 1.10,
  },
  snow_night: {
    sunColor: [0.48, 0.62, 0.92],
    zenith: [0.010, 0.022, 0.058],
    mid: [0.028, 0.054, 0.118],
    horizon: [0.088, 0.128, 0.215],
    halo: [0.34, 0.48, 0.82],
    ambSky: [0.125, 0.178, 0.310],
    ambGround: [0.095, 0.125, 0.185],
    fog: [2.65e-4, 1 / 350],
    weather: [1, 1, 1, 1],
    envFX: [0, 1, 0, 0.85],
    exposure: 1.04,
    bloom: 0.130,
    rays: 0.22,
    sat: 1.02,
  },
};

export function applyEnv(name) {
  const e = ENV[name] || ENV.afternoon;
  U.uSunColor.value.fromArray(e.sunColor);
  U.uSkyZenith.value.fromArray(e.zenith);
  U.uSkyMid.value.fromArray(e.mid);
  U.uSkyHorizon.value.fromArray(e.horizon);
  U.uSunHalo.value.fromArray(e.halo);
  U.uAmbSky.value.fromArray(e.ambSky);
  U.uAmbGround.value.fromArray(e.ambGround);
  U.uFog.value.set(e.fog[0], e.fog[1], 0, 0);
  if (e.weather) U.uWeather.value.fromArray(e.weather);
  if (e.envFX) U.uEnvFX.value.fromArray(e.envFX);
}

/** Pick the shared uniforms a material needs. */
export function shared(...names) {
  const o = {};
  for (const n of names) {
    if (!U[n]) throw new Error(`unknown shared uniform ${n}`);
    o[n] = U[n];
  }
  return o;
}
