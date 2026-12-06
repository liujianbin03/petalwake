import * as THREE from 'three';
import { AtmosphereParameters, CloudsEffect, PrecomputedTexturesLoader, STBNLoader } from '../../vendor/takram/clouds.mjs';
import { U } from '../core/ctx.js';

// Takram computes camera height above WGS84. Our +Y anchor is on its equator.
// Keep the atmosphere thickness, but align its ground sphere with that height origin.
const RADIUS = 6378137;
const atmosphere = new AtmosphereParameters();
atmosphere.topRadius += RADIUS - atmosphere.bottomRadius;
atmosphere.bottomRadius = RADIUS;
// Stay off the cube face's centre line: the float32 relaxation in Takram's
// mapping loses small changes of x there and can stretch the footprint into a band.
const ANCHOR_ANGLE = -0.36;
const ANCHOR_U = 0.5 + Math.sin(ANCHOR_ANGLE) / Math.SQRT2;
const WEATHER_U = 0.28, WEATHER_V = 0.43;
const WEATHER_DRIFT = 0.00019; // tiles per second, about 4.6 m/s at the previous repeat
const PREVIOUS_LAYERS = [
  { channel: 'r', altitude: 155, height: 250, densityScale: 0.021, coverageFilterWidth: 0.38, shadow: true },
  { channel: 'g', altitude: 490, height: 555, densityScale: 0.027, coverageFilterWidth: 0.45, shadow: true },
  { channel: 'b', altitude: 1180, height: 560, densityScale: 0.006, coverageFilterWidth: 0.43, shapeAmount: 0.56, shapeDetailAmount: 0.3, shadow: false },
];
// CloudLayers.DEFAULT in Takram 0.7.6. cloudLayers.reset() resets each layer to a blank single
// layer instead, so keep this definition explicit rather than depending on that method.
const OFFICIAL_LAYERS = [
  { channel: 'r', altitude: 750, height: 650, densityScale: 0.2, shapeAmount: 1, shapeDetailAmount: 1, weatherExponent: 1, shapeAlteringBias: 0.35, coverageFilterWidth: 0.6, shadow: true },
  { channel: 'g', altitude: 1000, height: 1200, densityScale: 0.2, shapeAmount: 1, shapeDetailAmount: 1, weatherExponent: 1, shapeAlteringBias: 0.35, coverageFilterWidth: 0.6, shadow: true },
  { channel: 'b', altitude: 7500, height: 500, densityScale: 0.003, shapeAmount: 0.4, shapeDetailAmount: 0, weatherExponent: 1, shapeAlteringBias: 0.35, coverageFilterWidth: 0.5, shadow: false },
  { channel: 'a' },
];
export const CLOUD_PRESETS = ['petalwake', 'official', 'previous'];
const asset = (name) => new URL(`../../vendor/takram/${name}`, import.meta.url).href;

function useReversedSceneDepth(material) {
  // Takram 0.7.6 expects ordinary depth. Keep its camera math and our depth
  // texture as-is; decode the actual scene depth without a copy or 1 - z loss.
  const farTest = 'if (depth < 1.0 - 1e-7) {';
  const decode = 'viewZ = getViewZ(depth);';
  if (!material.fragmentShader.includes(farTest) || !material.fragmentShader.includes(decode)) {
    throw new Error('Takram scene depth adapter needs updating');
  }
  material.fragmentShader = material.fragmentShader.replace(farTest, 'if (depth > 0.0) {')
    .replace(decode, 'viewZ = -cameraNear * cameraFar / (cameraNear + depth * (cameraFar - cameraNear));');
}

async function loadVolume(name, size) {
  const url = asset(name);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  const data = new Uint8Array(await response.arrayBuffer());
  if (data.length !== size ** 3) throw new Error(`${name}: unexpected texture size`);
  const texture = new THREE.Data3DTexture(data, size, size, size);
  texture.format = THREE.RedFormat;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export class TakramClouds {
  static async load(renderer, camera, quality, preset = 'petalwake') {
    const [lighting, shape, detail, stbn, weather] = await Promise.all([
      new PrecomputedTexturesLoader({ higherOrderScattering: false }).loadAsync(asset('atmosphere/')),
      loadVolume('shape.bin', 128),
      loadVolume('shape_detail.bin', 32),
      new STBNLoader().loadAsync(asset('stbn.bin')),
      new THREE.TextureLoader().loadAsync(asset('local_weather.png')),
    ]);
    return new TakramClouds(renderer, camera, quality, lighting, shape, detail, stbn, weather, preset);
  }

  constructor(renderer, camera, quality, lighting, shape, detail, stbn, weather, preset) {
    const reversed = renderer.capabilities.reversedDepthBuffer === true;
    const effect = this.effect = new CloudsEffect(reversed ? new THREE.PerspectiveCamera() : camera, undefined, atmosphere);
    if (reversed) useReversedSceneDepth(effect.cloudsPass.currentMaterial);
    effect.correctAltitude = false;
    effect.worldToECEFMatrix.makeRotationZ(ANCHOR_ANGLE)
      .multiply(new THREE.Matrix4().makeTranslation(0, RADIUS, 0));
    weather.wrapS = weather.wrapT = THREE.RepeatWrapping;
    effect.localWeatherTexture = weather;
    effect.shapeTexture = shape;
    effect.shapeDetailTexture = detail;
    effect.stbnTexture = stbn;
    effect.shapeDetailRepeat.setScalar(0.006);
    Object.assign(effect, lighting);
    effect.initialize(renderer, true, THREE.HalfFloatType);
    this.baseSize = new THREE.Vector2(1, 1);
    this.size = new THREE.Vector2(1, 1);
    this.on = true;
    this.layerVisible = [true, true, true];
    this.autoTier = quality;
    this.applyPreset(preset);
  }

  /**
   * official: the same layers, density, weather and shape scales as Takram's Basic story, and its
   * high quality preset. petalwake: those volumes, with the weather opened out and the sky light
   * balanced for our lower, more saturated island sky. previous: our first integration, kept as a
   * comparison. The panel can vary any of them without losing the named starting points.
   */
  applyPreset(name = 'petalwake') {
    this.preset = CLOUD_PRESETS.includes(name) ? name : 'petalwake';
    const effect = this.effect, previous = this.preset === 'previous', official = this.preset === 'official';
    if (previous) effect.cloudLayers.set(PREVIOUS_LAYERS);
    else effect.cloudLayers.set(OFFICIAL_LAYERS);
    if (this.preset === 'petalwake') {
      // Keep the outer rim continuous; leave only a little cauliflower detail inside the cloud.
      for (let i = 0; i < 2; i++) effect.cloudLayers[i].shapeAmount = 0.35;
      effect.cloudLayers[2].shapeAmount = 0.3;
      for (let i = 0; i < 3; i++) effect.cloudLayers[i].shapeDetailAmount = 0.10;
    }
    effect.localWeatherRepeat.setScalar(previous ? 360 : official ? 100 : 70);
    effect.shapeRepeat.setScalar(previous ? 0.0014 : official ? 0.0003 : 0.00035);
    effect.shapeDetailRepeat.setScalar(previous || official ? 0.006 : 0.003);
    effect.coverage = previous ? 0.40 : official ? 0.30 : 0.24;
    effect.skyLightScale = this.preset === 'petalwake' ? 4 : 1;
    effect.groundBounceScale = this.preset === 'petalwake' ? 2 : 1;
    this.gain = previous ? 5 : 8;
    this.layerVisible.fill(true);
    this.layerHeightMemory = Array.from(effect.cloudLayers).slice(0, 3).map((layer) => layer.height);
    this.quality = null;
    this.setQuality(this.autoTier);
  }

  setQuality(quality) {
    if (this.quality === quality) return;
    this.quality = quality;
    const effect = this.effect, low = quality === 'low', previous = this.preset === 'previous', official = this.preset === 'official';
    effect.qualityPreset = low ? 'low' : previous ? 'medium' : 'high';
    effect.resolutionScale = low ? 0.34 : previous ? 0.52 : official ? 1 : 0.6;
    effect.temporalUpscale = !low && !previous;
    effect.turbulence = official && !low; // large-scale weather moves; Petalwake does not need extra fine turbulence
    effect.haze = official && !low; // Petalwake already has aerial haze; only the exact reference keeps Takram's
    if (previous) {
      Object.assign(effect.clouds, {
        maxRayDistance: 11000, minStepSize: low ? 35 : 18, maxStepSize: 240, perspectiveStepScale: 1.075,
        maxIterationCount: low ? 86 : 140, minSecondaryStepSize: 35,
      });
      effect.shadow.cascadeCount = 2;
      effect.shadow.mapSize = new THREE.Vector2().setScalar(low ? 128 : 256);
    } else if (!official) {
      // The game preset keeps the reference lighting, but bounds the march for real-time play.
      Object.assign(effect.clouds, low ? {
        maxRayDistance: 80000, minStepSize: 50, maxStepSize: 700, perspectiveStepScale: 1.04,
        maxIterationCount: 120, minSecondaryStepSize: 80,
      } : {
        maxRayDistance: 100000, minStepSize: 30, maxStepSize: 400, perspectiveStepScale: 1.05,
        maxIterationCount: 120, minSecondaryStepSize: 50,
      });
      effect.shadow.cascadeCount = low ? 2 : 3;
      effect.shadow.mapSize = new THREE.Vector2().setScalar(low ? 128 : 512);
    }
    effect.shadow.maxFar = previous ? 8500 : 100000;
    this.setSize(this.baseSize.x, this.baseSize.y);
  }

  /** Isolate a weather layer without losing the altitude and height chosen for it. */
  setLayerVisible(index, visible) {
    const layer = this.effect.cloudLayers[index];
    if (!layer || index > 2) return;
    if (!visible && layer.height > 0) this.layerHeightMemory[index] = layer.height;
    this.layerVisible[index] = visible;
    layer.height = visible ? this.layerHeightMemory[index] : 0;
  }

  setLayerHeight(index, height) {
    const layer = this.effect.cloudLayers[index];
    if (!layer || index > 2) return;
    this.layerHeightMemory[index] = height;
    layer.height = this.layerVisible[index] ? height : 0;
  }

  setSize(width, height) {
    this.baseSize.set(width, height);
    this.effect.setSize(width, height);
    this.size.set(this.effect.resolution.width, this.effect.resolution.height);
  }

  get texture() { return this.effect.atmosphereOverlay?.map; }

  /** A serialisable snapshot for Cloud Lab, so a good frame can be reproduced exactly. */
  settings() {
    const effect = this.effect;
    return {
      preset: this.preset, quality: this.quality, enabled: this.on, gain: this.gain,
      time: U.uTime.value,
      weatherOffset: effect.localWeatherOffset.toArray(),
      shapeOffset: effect.shapeOffset.toArray(),
      coverage: effect.coverage,
      localWeatherRepeat: effect.localWeatherRepeat.x,
      shapeRepeat: effect.shapeRepeat.x,
      resolutionScale: effect.resolutionScale,
      temporalUpscale: effect.temporalUpscale,
      shapeDetail: effect.shapeDetail,
      shapeDetailRepeat: effect.shapeDetailRepeat.x,
      turbulence: effect.turbulence,
      haze: effect.haze,
      skyLightScale: effect.skyLightScale,
      groundBounceScale: effect.groundBounceScale,
      layers: Array.from(effect.cloudLayers).slice(0, 3).map((layer, i) => ({
        altitude: layer.altitude, height: layer.height, densityScale: layer.densityScale,
        shapeAmount: layer.shapeAmount, shapeDetailAmount: layer.shapeDetailAmount, visible: this.layerVisible[i],
      })),
    };
  }

  render(renderer, camera, sceneRT) {
    const effect = this.effect;
    const cloudCamera = effect.mainCamera;
    if (cloudCamera !== camera) {
      cloudCamera.copy(camera, false);
      cloudCamera.updateProjectionMatrix();
    }
    effect.setDepthTexture(sceneRT.depthTexture, THREE.BasicDepthPacking);
    effect.sunDirection.copy(U.uSunDir.value).transformDirection(effect.worldToECEFMatrix);
    const time = U.uTime.value, wind = U.uWind.value;
    // Changing the weather repeat must not move the island to another part of the texture.
    const baseU = (WEATHER_U - ANCHOR_U * effect.localWeatherRepeat.x) % 1;
    effect.localWeatherOffset.set(baseU + wind.x * time * WEATHER_DRIFT, WEATHER_V - wind.y * time * WEATHER_DRIFT);
    effect.shapeOffset.set(time * 0.002, 0.41, time * 0.001);
    effect.shapeDetailOffset.set(time * 0.006, 0, time * 0.003);
    effect.update(renderer, sceneRT);
  }
}
