// Clear sky and sun, a moving bank of cumulus and a higher sheet of wind-combed cirrus.
import * as THREE from 'three';
import { U, shared } from '../core/ctx.js';
import { NOISE, ATMOSPHERE } from '../shaders/common.js';

export const SKY_UNIFORMS = ['uSunDir', 'uMoonDir', 'uSunColor', 'uSkyZenith', 'uSkyMid', 'uSkyHorizon', 'uSunHalo', 'uAmbSky', 'uAmbGround', 'uFog', 'uWeather', 'uEnvFX', 'uCamPos', 'uCloudFlow',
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
  vec3 iceAmb = mix(vec3(0.25, 0.31, 0.425), vec3(0.025, 0.045, 0.095), uWeather.y);
  vec3 iceLight = uSunColor * (0.22 + phase * 1.6) + iceAmb;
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
        ...shared(...SKY_UNIFORMS, 'uTime'),
        uProjInv: { value: new THREE.Vector2(1, 1) },
        uCamWorld: { value: new THREE.Matrix4() },
        ...this.cloudUniforms,
        uEnv: { value: 0 },
        uFarZ: { value: 0 },
      },
      vertexShader: /* glsl */`
        varying vec2 vNdc;
        uniform float uFarZ;
        void main(){ vNdc = position.xy; gl_Position = vec4(position.xy, uFarZ, 1.0); }
      `,
      fragmentShader: /* glsl */`
        precision highp float;
        varying vec2 vNdc;
        uniform vec2 uProjInv;
        uniform mat4 uCamWorld;
        uniform float uEnv;       // 1 while baking the rider's environment map
        uniform float uTime;
        ${NOISE}
        ${ATMOSPHERE}
        ${CLOUD_LOOKUP}

        // Crisp twinkling starfield + subtle milky-way glow for night skies (zero extra textures)
        vec3 nightStars(vec3 d, float nightK, float snowK){
          if (nightK < 0.01 || d.y <= 0.01) return vec3(0.0);
          float elev = smoothstep(0.015, 0.26, d.y);
          // Subtle luminous Milky Way ribbon arcing diagonally across the island sky
          vec3 mwAxis = normalize(vec3(0.55, 0.42, -0.72));
          float mwDist = abs(dot(d, mwAxis));
          float mwBand = exp(-mwDist * mwDist * 14.0) * elev;
          float mwTex = fbm3(d.xz / (d.y + 0.45) * 3.8 + 4.2);
          vec3 skyGlow = vec3(0.022, 0.042, 0.095) * mwBand * (0.45 + 0.9 * mwTex);

          // Two spherical star lattices: bright hero stars + dense sparkling dust
          vec3 stars = vec3(0.0);
          vec3 p1 = d * 190.0;
          vec3 id1 = floor(p1), f1 = fract(p1) - 0.5;
          float h1 = hash13(id1);
          if (h1 > 0.962) {
            vec3 off = vec3(hash13(id1 + 11.3), hash13(id1 + 27.1), hash13(id1 + 53.7)) - 0.5;
            float r = length(f1 - off * 0.55);
            float tw = 0.72 + 0.28 * sin(uTime * (1.8 + fract(h1 * 71.0) * 3.5) + h1 * 90.0);
            float b = smoothstep(0.20, 0.015, r) * tw * (0.65 + 1.65 * pow(fract(h1 * 37.0), 2.0));
            // Subtle warm gold / ice-white / pale blue star temperatures
            vec3 stCol = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.92, 0.76), fract(h1 * 19.3));
            stars += stCol * b * 1.45;
          }
          vec3 p2 = d * 380.0;
          vec3 id2 = floor(p2), f2 = fract(p2) - 0.5;
          float h2 = hash13(id2 + 91.7);
          if (h2 > 0.972) {
            vec3 off = vec3(hash13(id2 + 7.1), hash13(id2 + 19.4), hash13(id2 + 41.2)) - 0.5;
            float r = length(f2 - off * 0.50);
            float tw = 0.75 + 0.25 * sin(uTime * 2.6 + h2 * 120.0);
            stars += vec3(0.84, 0.90, 1.0) * smoothstep(0.22, 0.02, r) * tw * 0.65;
          }
          // Soften stars slightly during snowfall haze and near the glowing full moon
          float moonMask = 1.0 - smoothstep(0.955, 0.996, dot(d, uMoonDir));
          float hazeDim = mix(1.0, 0.48, snowK);
          return (skyGlow + stars * elev * moonMask) * nightK * hazeDim;
        }

        // Occasional delicate shooting stars arcing across the starlit sky
        vec3 shootingStars(vec3 d, float nightK){
          if (nightK < 0.05 || d.y <= 0.08) return vec3(0.0);
          vec3 acc = vec3(0.0);
          for (int i = 0; i < 2; i++) {
            float period = i == 0 ? 7.5 : 11.3;
            float phase = uTime + float(i) * 4.7;
            float slot = floor(phase / period);
            float localT = fract(phase / period);
            // Active streak lasts ~1.1s within each cycle
            float activeDur = 0.14;
            if (localT > activeDur) continue;
            float prog = localT / activeDur;
            float seed = slot * 19.37 + float(i) * 73.1;
            float az = hash11(seed) * 6.28318;
            float el = 0.24 + hash11(seed + 3.1) * 0.42;
            vec3 startDir = normalize(vec3(cos(az) * cos(el), sin(el), sin(az) * cos(el)));
            vec3 tangent = normalize(cross(vec3(0.0, 1.0, 0.0), startDir));
            vec3 downT = normalize(cross(startDir, tangent));
            vec3 velDir = normalize(tangent * (hash11(seed + 7.4) > 0.5 ? 1.0 : -1.0) * 0.85 - downT * 0.52);

            vec3 head = normalize(startDir + velDir * (prog * 0.34));
            vec3 tail = normalize(startDir + velDir * (max(prog - 0.14, 0.0) * 0.34));
            vec3 seg = head - tail;
            float segLen2 = max(dot(seg, seg), 1e-6);
            float u = clamp(dot(d - tail, seg) / segLen2, 0.0, 1.0);
            float dist = length(d - (tail + seg * u));
            float width = mix(0.0005, 0.0019, u * u);
            float line = exp(-dist * dist / (width * width));
            float env = sin(prog * 3.14159) * pow(u, 2.2);
            vec3 mCol = mix(vec3(0.70, 0.86, 1.0), vec3(1.0, 0.95, 0.82), u);
            acc += mCol * line * env * 2.8;
          }
          return acc * nightK * smoothstep(0.08, 0.22, d.y);
        }

        // Dancing northern-sky emerald & violet aurora curtains (vivid on snowy nights, subtle hint on clear nights)
        vec3 northernAurora(vec3 d, float auroraK){
          if (auroraK < 0.01 || d.y <= 0.04) return vec3(0.0);
          // Focus sweeping curtains across the northern fjord & mountain horizon (d.z < 0.35)
          float northArc = smoothstep(0.55, -0.42, d.z);
          if (northArc < 0.005) return vec3(0.0);
          float altFade = smoothstep(0.05, 0.22, d.y) * (1.0 - smoothstep(0.52, 0.88, d.y));
          vec2 skyP = d.xz / (d.y + 0.26);
          vec3 col = vec3(0.0);
          for (int i = 0; i < 3; i++) {
            float fi = float(i);
            float speed = 0.055 + fi * 0.022;
            float wave = sin(skyP.x * (1.35 + fi * 0.45) + uTime * (0.28 + fi * 0.11) + fi * 2.1) * 0.28
                       + sin(skyP.x * 2.9 - uTime * 0.19 + fi * 4.3) * 0.11;
            float bandZ = skyP.y + 1.05 + fi * 0.48 + wave;
            float curtain = exp(-bandZ * bandZ * (8.5 - fi * 1.4));
            // Vertical shimmering ray striations rising up the curtain
            float rays = fbm3(vec2(skyP.x * 6.5 + uTime * speed * 4.0 + fi * 7.0, d.y * 1.8 - uTime * 0.08));
            rays = smoothstep(0.28, 0.82, rays);
            float hGrad = smoothstep(0.08, 0.56, d.y);
            vec3 lowCol = vec3(0.10, 0.92, 0.66);   // luminous aurora emerald-mint
            vec3 midCol = vec3(0.16, 0.72, 0.95);   // glacial cyan
            vec3 topCol = vec3(0.56, 0.24, 0.88);   // upper-atmosphere violet-rose
            vec3 ribbonCol = mix(mix(lowCol, midCol, smoothstep(0.0, 0.5, hGrad)), topCol, smoothstep(0.45, 1.0, hGrad));
            col += ribbonCol * curtain * (0.35 + 0.95 * rays) * (0.48 - fi * 0.09);
          }
          return col * northArc * altFade * auroraK * 0.62;
        }

        void main(){
          vec3 d = normalize(mat3(uCamWorld) * vec3(vNdc * uProjInv, -1.0));
          float nightK = uWeather.y;
          float snowK = uWeather.x;
          float sunsetK = uEnvFX.x;
          float auroraK = uEnvFX.y;
          vec3 col = skyBase(d);
          col += nightStars(d, nightK, snowK) * (1.0 - uEnv);
          col += northernAurora(d, auroraK) * (1.0 - uEnv);
          col += shootingStars(d, nightK) * (1.0 - uEnv);

          // Daytime sun (high afternoon sun -> warm oversized golden setting sun at sunset!)
          vec3 sunsetDir = normalize(vec3(uSunDir.x, 0.145, uSunDir.z));
          vec3 activeSunDir = normalize(mix(uSunDir, sunsetDir, sunsetK));
          float muSun = dot(d, activeSunDir);
          float discInner = mix(0.99982, 0.99932, sunsetK);
          float discOuter = mix(0.99994, 0.99956, sunsetK);
          float dayDisc = smoothstep(discInner, discOuter, muSun);
          float dayCorona = pow(max(muSun, 0.0), mix(3000.0, 260.0, sunsetK));
          vec3 sunTint = mix(uSunColor, vec3(2.8, 1.15, 0.42), sunsetK);
          vec3 daySun = sunTint * (dayDisc * mix(55.0, 14.0, sunsetK) + dayCorona * mix(6.0, 2.8, sunsetK)) * (1.0 - 0.55 * snowK);

          // Prominent poetic full moon hovering serenely above Mount Wren & the sea horizon (~16 deg elevation)
          float muMoon = dot(d, uMoonDir);
          float moonDisc = smoothstep(0.99895, 0.99918, muMoon); // ~5.0 deg apparent diameter: iconic Ghibli full moon!
          vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), uMoonDir));
          vec3 mUp = cross(uMoonDir, mRight);
          vec2 mUv = vec2(dot(d, mRight), dot(d, mUp)) / 0.044;
          float r2 = dot(mUv, mUv);
          // Crisp, readable lunar maria & crater highlands (kept below ACES blowout so moon texture stays jewel-sharp!)
          float m1 = fbm4(mUv * 2.0 + vec2(1.8, -0.7));
          float m2 = fbm3(mUv * 4.6 + vec2(-2.3, 3.1));
          float maria = smoothstep(0.34, 0.66, m1 * 0.72 + m2 * 0.28 + mUv.y * 0.16 - mUv.x * 0.12);
          float limb = sqrt(max(1.0 - min(r2, 1.0), 0.0));
          vec3 highland = vec3(1.12, 1.07, 0.94);
          vec3 seaCol = vec3(0.42, 0.49, 0.64);
          vec3 moonFace = mix(seaCol, highland, maria) * (0.52 + 0.56 * pow(limb, 0.42));
          // Three-tier luminous pearl halo & ice-blue atmospheric aureole around the moon
          float innerGlow = pow(max(muMoon, 0.0), 340.0) * 0.82;
          float midHalo = pow(max(muMoon, 0.0), 42.0) * 0.22;
          float softMist = pow(max(muMoon, 0.0), 9.0) * 0.070;
          vec3 nightMoon = moonFace * moonDisc * 1.48
            + vec3(0.88, 0.93, 1.0) * innerGlow * (1.0 - moonDisc * 0.92)
            + vec3(0.40, 0.60, 1.0) * (midHalo + softMist) * (1.0 - 0.18 * snowK);

          vec3 celestial = mix(daySun, nightMoon, nightK) * (1.0 - uEnv);
          vec4 cl = sampleClouds(uCamPos, d);
          col = col * (1.0 - cl.a) + cl.rgb + celestial * (1.0 - cl.a * 0.75);
          // under the horizon: haze into deep sea colour (only ever seen in reflections / at great height)
          float below = smoothstep(0.0, 0.08, -d.y);
          col = mix(col, mix(uSkyHorizon * vec3(0.55, 0.7, 0.85), uAmbGround * 2.4, uEnv), below);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthTest: true,
      depthWrite: false,
      depthFunc: THREE.LessEqualDepth,
    });
    this.mesh = new THREE.Mesh(tri(), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 900; // after all opaque terrain/meadow/water so hardware Early-Z skips occluded sky!
    const sync = (renderer, scene, camera) => {
      const u = this.material.uniforms;
      u.uProjInv.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]);
      u.uCamWorld.value.copy(camera.matrixWorld);
      u.uFarZ.value = renderer.state?.buffers?.depth?.getReversed?.() ? 0.0 : 1.0;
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
    this.material.depthTest = false;
    const rt = pmrem.fromScene(scene, 0, 0.1, 100);
    this.material.depthTest = true;
    this.material.uniforms.uEnv.value = 0;
    pmrem.dispose();
    return rt.texture;
  }
}
