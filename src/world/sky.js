// Clear sky and sun, a moving bank of cumulus and a higher sheet of wind-combed cirrus.
import * as THREE from 'three';
import { U, shared } from '../core/ctx.js';
import { NOISE, ATMOSPHERE } from '../shaders/common.js';

export const SKY_UNIFORMS = ['uSunDir', 'uSunColor', 'uSkyZenith', 'uSkyMid', 'uSkyHorizon', 'uSunHalo', 'uAmbSky', 'uAmbGround', 'uFog', 'uCamPos', 'uCloudFlow',
  'uCloudMap', 'uCloudXform', 'uCloudShade', 'uCloudNoise3', 'uCloudVolOn'];
export const CIRRUS_TILE_METERS = 64000;
const CIRRUS_DRIFT = 0.8;                // the cirrus crosses the sky 20 % slower than it was drawn to

const tri = () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  return g;
};

/** Trace from the eye or the reflecting surface through the same two cloud decks. */
export const CLOUD_LOOKUP = /* glsl */`
uniform sampler2D uCloudTex;
uniform sampler2D uCirrusTex;
uniform float uCloudOn;
uniform float uCloudDeck;      // the baked cumulus panorama, independently of the local volumes
uniform float uCloudCirrus;    // the baked high ice sheet
uniform vec4 uCloudWeather; // cirrus offset in tiles, cumulus billow amplitudes

// Positive intersection with the curved deck. The factored form stays accurate near zenith.
float cloudDistance(vec3 origin, vec3 d, float height){
  const float radius = 520000.0;
  float k = max(1.0, (height - origin.y) * (2.0 * radius + height + origin.y) - dot(origin.xz, origin.xz));
  float b = dot(origin.xz, d.xz) + (radius + origin.y) * d.y;
  return k / (sqrt(b * b + k) + b);
}

// The baked cumulus is the far background now that the local clouds (world/cloudvolume.js) do the
// work up close: it keeps DECK_KEEP of its presence, DECK_LOW under DECK_ELEV degrees, so the two
// do not stack into a wall at the horizon.
const float DECK_KEEP = 0.72;
const float DECK_LOW = 0.50;
const float DECK_ELEV = 0.09;            // sin of about 5 degrees

// direction -> lat-long uv (upper hemisphere stretched so the horizon gets the texels)
vec2 cloudUV(vec3 d){
  float az = dot(d.xz, d.xz) > 1e-12 ? atan(d.z, d.x) * 0.15915494 + 0.5 : 0.5;
  float el = asin(clamp(d.y, -1.0, 1.0)) * 0.63661977;       // 0 at horizon, 1 at zenith
  return vec2(az, sqrt(clamp(el, 0.0, 1.0)));
}
vec4 sampleClouds(vec3 origin, vec3 d){
  if (uCloudOn < 0.5 || d.y <= 0.0) return vec4(0.0);
  float lowDist = cloudDistance(origin, d, 2600.0);
  vec3 hit = origin + d * lowDist;
  vec2 source = cloudSourceXZ(hit.xz);
  // The original cumulus panorama was baked from 80 m above sea level.
  vec3 ray = normalize(vec3(source.x, hit.y - 80.0, source.y));
  vec2 ripple = sin(vec2(dot(ray, vec3(7.1, 3.2, -4.7)), dot(ray, vec3(3.8, -5.1, 6.2))));
  ray.xz += ray.y * ripple * uCloudWeather.zw;
  vec2 uv = cloudUV(normalize(ray));
  // manual gradients avoid the seam at the azimuth wrap
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  dx.x -= floor(dx.x + 0.5); dy.x -= floor(dy.x + 0.5);
  vec4 low = textureGrad(uCloudTex, uv, dx, dy);
  // the deck steps back: fainter, greyer and a touch bluer, most of all near the horizon
  float keep = mix(DECK_LOW, DECK_KEEP, smoothstep(DECK_ELEV * 0.4, DECK_ELEV * 1.6, d.y));
  low.rgb = mix(vec3(dot(low.rgb, vec3(0.2126, 0.7152, 0.0722))), low.rgb, 0.7) * vec3(0.93, 0.98, 1.08);
  low *= keep * uCloudDeck;

  float highDist = cloudDistance(origin, d, 9500.0);
  vec2 iceUV = (origin.xz + d.xz * highDist) / ${CIRRUS_TILE_METERS.toFixed(1)} - uCloudWeather.xy;
  float ice = texture(uCirrusTex, iceUV).r * exp(-highDist * 1.3e-5) * uCloudCirrus;
  float mu = clamp(dot(d, uSunDir), -1.0, 1.0);
  float phase = 0.51 / (12.566 * pow(1.49 - 1.4 * mu, 1.5));
  vec3 iceLight = uSunColor * (0.22 + phase * 1.6) + vec3(0.25, 0.31, 0.425);
  return (low + (1.0 - low.a) * vec4(iceLight * ice, ice)) * smoothstep(0.0, 0.035, d.y);
}
`;

export class Sky {
  constructor() {
    this.cloudTex = { value: null };
    this.cirrusTex = { value: null };
    this.cloudOn = { value: 0 };
    this.deck = { value: 1 };
    this.cirrus = { value: 1 };
    this.cloudUniforms = {
      uCloudTex: this.cloudTex, uCirrusTex: this.cirrusTex,
      uCloudOn: this.cloudOn, uCloudDeck: this.deck, uCloudCirrus: this.cirrus,
      uCloudWeather: { value: new THREE.Vector4() },
    };
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        ...shared(...SKY_UNIFORMS),
        uProjInv: { value: new THREE.Vector2(1, 1) },
        uCamWorld: { value: new THREE.Matrix4() },
        ...this.cloudUniforms,
        uEnv: { value: 0 },
      },
      vertexShader: /* glsl */`
        varying vec2 vNdc;
        void main(){ vNdc = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */`
        precision highp float;
        varying vec2 vNdc;
        uniform vec2 uProjInv;
        uniform mat4 uCamWorld;
        uniform float uEnv;       // 1 while baking the rider's environment map
        ${NOISE}
        ${ATMOSPHERE}
        ${CLOUD_LOOKUP}
        void main(){
          vec3 d = normalize(mat3(uCamWorld) * vec3(vNdc * uProjInv, -1.0));
          vec3 col = skyBase(d);
          float mu = dot(d, uSunDir);
          // sun: hot core with a soft limb; the bloom pass does the rest
          float disc = smoothstep(0.99982, 0.99994, mu);
          float corona = pow(max(mu, 0.0), 3000.0);
          vec3 sun = uSunColor * (disc * 55.0 + corona * 6.0) * (1.0 - uEnv);
          vec4 cl = sampleClouds(uCamPos, d);
          col = col * (1.0 - cl.a) + cl.rgb + sun * (1.0 - cl.a) * (1.0 - cl.a);
          // under the horizon: haze into deep sea colour (only ever seen in reflections / at great height)
          float below = smoothstep(0.0, 0.08, -d.y);
          col = mix(col, mix(uSkyHorizon * vec3(0.55, 0.7, 0.85), uAmbGround * 2.4, uEnv), below);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    this.mesh = new THREE.Mesh(tri(), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1000;
    const sync = (renderer, scene, camera) => {
      const u = this.material.uniforms;
      u.uProjInv.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]);
      u.uCamWorld.value.copy(camera.matrixWorld);
      this.material.uniformsNeedUpdate = true;
    };
    this.mesh.onBeforeRender = sync;
    this.envMesh = new THREE.Mesh(this.mesh.geometry, this.material);
    this.envMesh.frustumCulled = false;
    this.envMesh.onBeforeRender = sync;
  }

  update(time) {
    const wind = U.uWind.value;
    // A broad turning wind field carries clouds across the island. Its inverse
    // maps world positions back into the baked deck and repeats without a reset.
    const angle = -time * 0.0045;
    const c = Math.cos(angle), s = Math.sin(angle);
    const cx = -wind.y * 3500, cz = wind.x * 3500;
    U.uCloudFlow.value.set(c, s, cx * (1 - c) + s * cz, cz * (1 - c) - s * cx);
    // Wrap the high wind only in the repeatable texture's coordinate system.
    this.cloudUniforms.uCloudWeather.value.set(
      (time * CIRRUS_DRIFT * (24 * wind.x - 7 * wind.y) / CIRRUS_TILE_METERS) % 1,
      (time * CIRRUS_DRIFT * (24 * wind.y + 7 * wind.x) / CIRRUS_TILE_METERS) % 1,
      0.021 * Math.sin(time * 0.059), 0.016 * Math.sin(time * 0.081),
    );
  }

  /** Prefiltered environment (sky + clouds, no sun disc) for the rider's PBR materials. */
  bakeEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const scene = new THREE.Scene();
    scene.add(this.envMesh);
    this.material.uniforms.uEnv.value = 1;
    const rt = pmrem.fromScene(scene, 0, 0.1, 100);
    this.material.uniforms.uEnv.value = 0;
    pmrem.dispose();
    return rt.texture;
  }
}
