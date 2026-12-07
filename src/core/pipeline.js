// Frame pipeline:
//   world (HDR, MSAA, depth) -> local clouds over it -> camera motion blur -> rider + particles drawn
//   sharp on top -> bloom pyramid -> god rays -> lens (distortion, fringe, vignette) + grade + tonemap.
import * as THREE from 'three';
import { U } from './ctx.js';
import { TONEMAP } from '../shaders/common.js';

const tri = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  return g;
})();
const FSV = /* glsl */`varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

function pass(fragmentShader, uniforms) {
  return new THREE.ShaderMaterial({ uniforms, vertexShader: FSV, fragmentShader, depthTest: false, depthWrite: false });
}
// what a sampler reads before anything is bound to it: transparent black
const blankTex = () => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; };

export class Pipeline {
  constructor(renderer) {
    this.renderer = renderer;
    this.reversed = renderer.capabilities.reversedDepthBuffer === true;
    this.scale = 1;
    this.quality = 'balanced';
    this.sceneSamples = 2;
    this.compSamples = 0;
    this.bloomLevels = 5;
    this._rtKey = '';
    this.quad = new THREE.Mesh(tri, null);
    this.quad.frustumCulled = false;
    this.quadScene = new THREE.Scene();
    this.quadScene.add(this.quad);
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.size = new THREE.Vector2(1, 1);

    this.prevViewProj = new THREE.Matrix4();
    this.viewProj = new THREE.Matrix4();
    this.invViewProj = new THREE.Matrix4();
    this.hasPrev = false;

    this.params = {
      exposure: 1.0,
      blur: 1.0,          // motion blur strength
      bloom: 0.085,
      distortion: 0.10,   // lens barrel
      fringe: 0.0016,     // chromatic aberration at the edges
      vignette: 0.26,
      rays: 0.55,
      saturation: 1.12,
      contrast: 1.04,
      speed: 0,           // 0..1, drives the speed-dependent lens effects
    };

    const depthU = { value: null };
    this.uDepth = depthU;
    this.uScene = { value: null };
    // the local clouds (world/cloudvolume.js), composited by the blur quad; null until main.js attaches one
    this.clouds = null;
    this.uCloud = { value: blankTex() };

    this.blurMat = pass(BLUR_FRAG, {
      tColor: this.uScene,
      tDepth: depthU,
      tCloud: this.uCloud,
      uCloudOn: { value: 0 },
      uCloudGain: { value: 1 },
      uCloudTexel: { value: new THREE.Vector2(1, 1) },
      uInvViewProj: { value: this.invViewProj },
      uPrevViewProj: { value: this.prevViewProj },
      uStrength: { value: 0 },
      uBlurTaps: { value: 7 },
      uRes: { value: this.size },
      uTime: U.uTime,
    });
    // The blur quad opens the sharp layer: it writes the blurred world AND the world's depth, so the
    // rider and particles that follow are depth-tested against the scene by the hardware.
    this.blurMat.depthTest = true;
    this.blurMat.depthFunc = THREE.AlwaysDepth;
    this.blurMat.depthWrite = true;
    if (this.reversed) this.blurMat.defines = { REVERSED: '' };
    this.overlay = new THREE.Scene();
    this.blurQuad = new THREE.Mesh(tri, this.blurMat);
    this.blurQuad.frustumCulled = false;
    this.blurQuad.renderOrder = -10000;
    this.overlay.add(this.blurQuad);
    this.copyMat = pass(/* glsl */`varying vec2 vUv; uniform sampler2D tColor; void main(){ gl_FragColor = texture(tColor, vUv); }`, { tColor: { value: null } });
    this.downMat = pass(DOWN_FRAG, { tColor: { value: null }, uTexel: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
    this.upMat = pass(UP_FRAG, { tColor: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() }, uRadius: { value: 1 } });
    this.raysMat = pass(RAYS_FRAG, {
      tColor: { value: null }, tDepth: depthU, uSun: { value: new THREE.Vector3() }, uAspect: { value: 1 }, uFar: { value: this.reversed ? 0 : 1 }, uRaySteps: { value: 14 }, uTime: U.uTime,
    });
    const { tColor: tRayColor, ...raySettings } = this.raysMat.uniforms;
    this.packedUpMat = pass(PACKED_UP_FRAG, { ...this.upMat.uniforms, ...raySettings, tRayColor });
    this.finalMat = pass(FINAL_FRAG, {
      tColor: { value: null }, tBloom: { value: null }, tRays: { value: null },
      uExposure: { value: 1 }, uBloom: { value: 0.08 }, uDistort: { value: 0.1 }, uFringe: { value: 0.002 }, uVignette: { value: 0.3 },
      uRays: { value: 0.5 }, uSunColor: U.uSunColor, uSat: { value: 1.1 }, uContrast: { value: 1.05 }, uRes: { value: this.size }, uTime: U.uTime,
      uSpeed: { value: 0 }, uFade: { value: 1 }, uFxaa: { value: 1 },
      // in a local cloud, and the mist it leaves on the lens (world/cloudvolume.js)
      uCloudInside: { value: 0 }, uCloudLens: { value: 0 },
    });
    this.fade = 1;
  }

  setQuality(tier = 'balanced') {
    const cfg = {
      low:      { scene: 2, comp: 0, bloom: 4, blur: 5,  rays: 10 },
      balanced: { scene: 2, comp: 0, bloom: 5, blur: 7,  rays: 14 },
      high:     { scene: 4, comp: 2, bloom: 6, blur: 11, rays: 22 },
    }[tier] || { scene: 2, comp: 0, bloom: 5, blur: 7, rays: 14 };
    this.quality = tier;
    this.sceneSamples = cfg.scene;
    this.compSamples = cfg.comp;
    this.bloomLevels = cfg.bloom;
    this.blurMat.uniforms.uBlurTaps.value = cfg.blur;
    this.raysMat.uniforms.uRaySteps.value = cfg.rays;
    this.packedUpMat.uniforms.uRaySteps.value = cfg.rays;
    this.finalMat.uniforms.uFxaa.value = cfg.comp === 0 ? 1 : 0;
    this._rtKey = '';
  }

  setSize(w, h, pixelRatio) {
    const W = Math.max(8, Math.round(w * pixelRatio * this.scale));
    const H = Math.max(8, Math.round(h * pixelRatio * this.scale));
    const key = `${W}x${H}:${this.sceneSamples}:${this.compSamples}:${this.bloomLevels}`;
    if (key === this._rtKey) return;
    this._rtKey = key;
    this.size.set(W, H);
    this.dispose();
    const depth = new THREE.DepthTexture(W, H, THREE.FloatType);
    depth.format = THREE.DepthFormat;
    this.sceneRT = new THREE.WebGLRenderTarget(W, H, {
      type: THREE.HalfFloatType, format: THREE.RGBAFormat, samples: this.sceneSamples, depthBuffer: true, depthTexture: depth,
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false,
    });
    // second target: blurred world + sharp rider/particles (compSamples=0 cuts MSAA bandwidth in half; FXAA softens rider edges)
    this.compRT = new THREE.WebGLRenderTarget(W, H, {
      type: THREE.HalfFloatType, format: THREE.RGBAFormat, samples: this.compSamples, depthBuffer: true,
      // Rider and particles use depth during this pass. Only its colour is sampled afterwards.
      resolveDepthBuffer: false, storeMultisampledDepthBuffer: false,
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false,
    });
    this.bloom = [];
    let bw = W >> 1, bh = H >> 1;
    for (let i = 0; i < this.bloomLevels && bw > 4 && bh > 4; i++) {
      this.bloom.push(new THREE.WebGLRenderTarget(bw, bh, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }));
      bw >>= 1; bh >>= 1;
    }
    this.bloomUp = this.bloom.slice(0, -1).map((rt) => rt.clone());
    // A full bloom pyramid already ends in a half-resolution RGBA16F target.
    // Keep the original separate rays path for canvases with no upsample pass.
    const packed = this.bloomUp.length > 0;
    if (packed !== !!this.finalMat.defines.PACKED_RAYS) {
      if (packed) this.finalMat.defines.PACKED_RAYS = 1; else delete this.finalMat.defines.PACKED_RAYS;
      this.finalMat.needsUpdate = true;
    }
    this.raysRT = packed ? null : new THREE.WebGLRenderTarget(W >> 1, H >> 1, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.uDepth.value = depth;
    this.uScene.value = this.sceneRT.texture;
    this.clouds?.setSize(W, H);
  }

  dispose() {
    for (const rt of [this.sceneRT, this.compRT, this.raysRT, ...(this.bloom || []), ...(this.bloomUp || [])]) rt?.dispose();
  }

  _blit(mat, target) {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.quadCam);
  }

  /**
   * @param world scene with everything that should motion-blur. Whatever is in this.overlay
   *              (rider, particles) is drawn sharp on top afterwards.
   */
  render(world, camera, dt) {
    const r = this.renderer, p = this.params;
    camera.updateMatrixWorld();
    this.viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.invViewProj.copy(this.viewProj).invert();

    // 1. world
    r.setRenderTarget(this.sceneRT);
    r.render(world, camera);

    // 1.5 the local clouds, ray-marched against the world's depth into their own half-resolution target
    const clouds = this.clouds;
    if (clouds?.on) {
      clouds.render(r, camera, this.sceneRT, this.invViewProj);
      const texture = clouds.texture;
      this.blurMat.uniforms.uCloudOn.value = texture ? 1 : 0;
      if (texture) {
        this.uCloud.value = texture;
        this.blurMat.uniforms.uCloudGain.value = clouds.gain ?? 1;
        this.blurMat.uniforms.uCloudTexel.value.set(1 / clouds.size.x, 1 / clouds.size.y);
      }
    } else {
      this.blurMat.uniforms.uCloudOn.value = 0;
    }

    // 2 + 3. motion-blurred world with the clouds over it, then the sharp layer, in one pass
    const shutter = dt > 0 ? Math.min((1 / 60) / dt, 2.0) : 1.0; // constant apparent streak length regardless of frame rate
    this.blurMat.uniforms.uStrength.value = this.hasPrev ? p.blur * 0.62 * shutter : 0;
    r.setRenderTarget(this.compRT);
    r.render(this.overlay, camera);

    // The last upsample computes the sun shafts at the same pixel centres.
    const sun = this._sun || (this._sun = new THREE.Vector3());
    sun.copy(U.uSunDir.value).multiplyScalar(1e5).add(camera.position).project(camera);
    const camDir = camera.getWorldDirection(this._cd || (this._cd = new THREE.Vector3()));
    const facing = camDir.dot(U.uSunDir.value);
    const rayGate = p.rays > 0.01 ? Math.max(0, (facing - 0.15) / 0.85) : 0;
    this.raysMat.uniforms.tColor.value = this.compRT.texture;
    this.raysMat.uniforms.uSun.value.set(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5, rayGate);
    this.raysMat.uniforms.uAspect.value = this.size.x / this.size.y;

    // 4. bloom
    let src = this.compRT.texture;
    for (let i = 0; i < this.bloom.length; i++) {
      const rt = this.bloom[i];
      this.downMat.uniforms.tColor.value = src;
      this.downMat.uniforms.uTexel.value.set(1 / (rt.width * 2), 1 / (rt.height * 2));
      this.downMat.uniforms.uFirst.value = i === 0 ? 1 : 0;
      this._blit(this.downMat, rt);
      src = rt.texture;
    }
    for (let i = this.bloom.length - 2; i >= 0; i--) {
      const rt = this.bloomUp[i];
      this.upMat.uniforms.tColor.value = src;
      this.upMat.uniforms.tAdd.value = this.bloom[i].texture;
      this.upMat.uniforms.uTexel.value.set(1 / rt.width, 1 / rt.height);
      this._blit(i === 0 ? this.packedUpMat : this.upMat, rt);
      src = rt.texture;
    }

    if (this.raysRT) this._blit(this.raysMat, this.raysRT);

    // 6. lens + grade
    const f = this.finalMat.uniforms;
    f.tColor.value = this.compRT.texture;
    f.tBloom.value = src;
    f.tRays.value = this.raysRT?.texture || null;
    f.uExposure.value = p.exposure;
    f.uBloom.value = p.bloom;
    f.uDistort.value = p.distortion;
    f.uFringe.value = p.fringe;
    f.uVignette.value = p.vignette;
    f.uRays.value = p.rays;
    f.uSat.value = p.saturation;
    f.uContrast.value = p.contrast;
    f.uSpeed.value = p.speed;
    f.uFade.value = this.fade;
    this._blit(this.finalMat, null);

    this.prevViewProj.copy(this.viewProj);
    this.hasPrev = true;
  }
}

// ---------------------------------------------------------------------------------------
const BLUR_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2D tCloud;      // the local clouds, premultiplied, at half resolution
uniform float uCloudOn;
uniform float uCloudGain;
uniform vec2 uCloudTexel;      // 1 / size of that target
uniform mat4 uInvViewProj;
uniform mat4 uPrevViewProj;
uniform float uStrength;
uniform float uBlurTaps;
uniform vec2 uRes;
uniform float uTime;
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec3 safe(vec3 c){ return (any(isnan(c)) || any(isinf(c))) ? vec3(0.0) : max(c, vec3(0.0)); }
void main(){
  vec4 c0 = texture(tColor, vUv);
  c0.rgb = safe(c0.rgb);
  float z = texture(tDepth, vUv).r;
  gl_FragDepth = z;
  vec3 scene = c0.rgb;
  if (uStrength > 0.001){
    vec4 clip = vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
    #ifdef REVERSED
    clip.z = z;
    #endif
    vec4 wp = uInvViewProj * clip;
    wp /= wp.w;
    vec4 pc = uPrevViewProj * vec4(wp.xyz, 1.0);
    vec2 prevUv = pc.xy / pc.w * 0.5 + 0.5;
    vec2 vel = (vUv - prevUv) * uStrength;
    if (pc.w <= 0.0) vel = vec2(0.0);
    // clamp the streak so near-ground pixels do not smear across the whole frame
    float len = length(vel * uRes);
    float maxLen = 0.085 * uRes.y;
    if (len > maxLen) vel *= maxLen / len;
    if (len >= 0.75){
      int taps = int(uBlurTaps);
      float denom = max(uBlurTaps - 1.0, 1.0);
      float j = ign(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5;
      vec3 acc = vec3(0.0);
      float wsum = 0.0;
      for (int i = 0; i < 13; i++){
        if (i >= taps) break;
        float t = (float(i) + j) / denom - 0.5;
        vec2 uv = vUv + vel * t;
        vec3 s = safe(texture(tColor, clamp(uv, 0.001, 0.999)).rgb);
        // highlights streak further (keeps sparkles on water and petals lively)
        float w = 1.0 + dot(s, vec3(0.2126, 0.7152, 0.0722)) * 0.35;
        acc += s * w; wsum += w;
      }
      scene = acc / wsum;
    }
  }
  // Only sample the legacy cloud-volume target when it is actually active (saves 4 full-screen taps in stylized mode!)
  if (uCloudOn > 0.001) {
    vec4 cl = uCloudOn * 0.25 * (
      texture(tCloud, vUv + uCloudTexel * vec2( 0.5,  0.5)) + texture(tCloud, vUv + uCloudTexel * vec2(-0.5,  0.5)) +
      texture(tCloud, vUv + uCloudTexel * vec2( 0.5, -0.5)) + texture(tCloud, vUv + uCloudTexel * vec2(-0.5, -0.5)));
    scene = cl.rgb * uCloudGain + scene * (1.0 - cl.a);
  }
  gl_FragColor = vec4(scene, 1.0);
}
`;

const DOWN_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor;
uniform vec2 uTexel;
uniform float uFirst;
vec3 pre(vec3 c){
  if (uFirst < 0.5) return c;
  if (any(isnan(c)) || any(isinf(c))) return vec3(0.0);
  c = max(c, vec3(0.0));
  // soft knee threshold so only the genuinely bright parts glow, plus firefly clamp
  c = min(c, vec3(60.0));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float k = max(l - 0.85, 0.0);
  float soft = k * k / (k + 0.9);
  return c * (soft / max(l, 1e-4)) + c * 0.04;
}
void main(){
  vec2 t = uTexel;
  if (uFirst > 0.5) {
    // 9-tap anti-firefly first downsample (31% fewer taps than 13-tap, zero visible shimmer)
    vec3 e = pre(texture(tColor, vUv).rgb);
    vec3 a = pre(texture(tColor, vUv + t * vec2(-1.5,  1.5)).rgb);
    vec3 c = pre(texture(tColor, vUv + t * vec2( 1.5,  1.5)).rgb);
    vec3 g = pre(texture(tColor, vUv + t * vec2(-1.5, -1.5)).rgb);
    vec3 i = pre(texture(tColor, vUv + t * vec2( 1.5, -1.5)).rgb);
    vec3 j = pre(texture(tColor, vUv + t * vec2(-0.75,  0.75)).rgb);
    vec3 k = pre(texture(tColor, vUv + t * vec2( 0.75,  0.75)).rgb);
    vec3 l = pre(texture(tColor, vUv + t * vec2(-0.75, -0.75)).rgb);
    vec3 m = pre(texture(tColor, vUv + t * vec2( 0.75, -0.75)).rgb);
    vec3 o = e * 0.20 + (a + c + g + i) * 0.075 + (j + k + l + m) * 0.125;
    gl_FragColor = vec4(o, 1.0);
  } else {
    // Fast 5-tap Dual Kawase downsample for deeper bloom mips (62% fewer taps!)
    vec3 e = texture(tColor, vUv).rgb * 0.5;
    e += (texture(tColor, vUv + t * vec2(-1.0,  1.0)).rgb + texture(tColor, vUv + t * vec2( 1.0,  1.0)).rgb +
          texture(tColor, vUv + t * vec2(-1.0, -1.0)).rgb + texture(tColor, vUv + t * vec2( 1.0, -1.0)).rgb) * 0.125;
    gl_FragColor = vec4(e, 1.0);
  }
}
`;

const SCREEN_UV = /* glsl */`precision highp float; varying vec2 vUv;`;
const BLOOM_UP = /* glsl */`
uniform sampler2D tColor;
uniform sampler2D tAdd;
uniform vec2 uTexel;
vec3 upsampleBloom(){
  // 3x3 tent on the coarser level, added to this level
  vec2 t = uTexel * 2.0;
  vec3 s = texture(tColor, vUv).rgb * 4.0;
  s += (texture(tColor, vUv + vec2(t.x, 0.0)).rgb + texture(tColor, vUv - vec2(t.x, 0.0)).rgb + texture(tColor, vUv + vec2(0.0, t.y)).rgb + texture(tColor, vUv - vec2(0.0, t.y)).rgb) * 2.0;
  s += texture(tColor, vUv + t).rgb + texture(tColor, vUv - t).rgb + texture(tColor, vUv + vec2(t.x, -t.y)).rgb + texture(tColor, vUv + vec2(-t.x, t.y)).rgb;
  return s / 16.0 * 0.92 + texture(tAdd, vUv).rgb;
}
`;

const SUN_SHAFTS = /* glsl */`
uniform sampler2D tDepth;
uniform vec3 uSun;       // uv.xy, facing
uniform float uAspect;
uniform float uFar;
uniform float uRaySteps;
uniform float uTime;
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float sunShafts(sampler2D sceneColor){
  if (uSun.z <= 0.001) return 0.0;
  vec2 d = uSun.xy - vUv;
  vec2 da = d; da.x *= uAspect;
  float dist = length(da);
  int steps = int(uRaySteps);
  float fSteps = max(uRaySteps, 1.0);
  vec2 stepv = d / fSteps * 0.85;
  float j = ign(gl_FragCoord.xy + fract(uTime * 0.37) * 37.0);
  vec2 uv = vUv + stepv * j;
  float acc = 0.0;
  float decay = 1.0;
  float decayStep = pow(0.955, 28.0 / fSteps);
  for (int i = 0; i < 28; i++){
    if (i >= steps) break;
    vec2 q = clamp(uv, 0.0, 1.0);
    float z = texture(tDepth, q).r;
    // only unobstructed sky feeds the shafts
    float sky = step(abs(z - uFar), 1e-6);
    if (sky > 0.5) {
      vec3 c = texture(sceneColor, q).rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      acc += min(l, 6.0) * decay;
    }
    decay *= decayStep;
    uv += stepv;
  }
  acc /= fSteps;
  float fall = exp(-dist * 1.6);
  return acc * fall * uSun.z;
}
`;

const UP_FRAG = /* glsl */`
${SCREEN_UV}
${BLOOM_UP}
void main(){ gl_FragColor = vec4(upsampleBloom(), 1.0); }
`;

const RAYS_FRAG = /* glsl */`
${SCREEN_UV}
${SUN_SHAFTS}
uniform sampler2D tColor;
void main(){ gl_FragColor = vec4(vec3(sunShafts(tColor)), float(uSun.z > 0.0)); }
`;

const PACKED_UP_FRAG = /* glsl */`
${SCREEN_UV}
${BLOOM_UP}
${SUN_SHAFTS}
uniform sampler2D tRayColor;
void main(){ gl_FragColor = vec4(upsampleBloom(), sunShafts(tRayColor)); }
`;

const FINAL_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tBloom;
uniform sampler2D tRays;
uniform float uExposure, uBloom, uDistort, uFringe, uVignette, uRays, uSat, uContrast, uSpeed, uFade, uFxaa;
uniform vec3 uSunColor;
uniform vec2 uRes;
uniform float uTime;
uniform float uCloudInside, uCloudLens;
${TONEMAP}
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
// Mist off the cloud on the lens: a few soft beads with a tail above each, sliding down the frame and
// leaning with the wind. Nothing over the middle of the view, more toward the edges. Where each one
// starts and how fast it goes is fixed per bead (brightness, start height, speed, width).
const vec4 DROPS[8] = vec4[8](vec4(0.1047, 0.9358, 0.0901, 0.0048), vec4(0.8001, 0.1207, 0.0843, 0.0104), vec4(0.6297, 0.8304, 0.0919, 0.0090), vec4(0.7785, 0.1733, 0.0800, 0.0102), vec4(0.5624, 0.0673, 0.0740, 0.0085), vec4(0.9819, 0.9452, 0.0473, 0.0119), vec4(0.9179, 0.1991, 0.0911, 0.0113), vec4(0.8223, 0.7282, 0.0422, 0.0106));
vec3 cloudLens(vec3 col){
  if (uCloudLens < 0.003) return col;
  vec2 as = vec2(uRes.x / uRes.y, 1.0);
  float edge = smoothstep(0.10, 0.60, length((vUv - 0.5) * as));
  if (edge < 0.002) return col;
  float m = 0.0;
  for (int i = 0; i < 8; i++){
    vec4 d4 = DROPS[i];
    float y = 1.25 - fract(d4.y + uTime * d4.z) * 1.5;
    float x = d4.x + (y - 0.5) * 0.35 * (d4.x - 0.5) + sin(y * 9.0 + float(i)) * 0.006;
    vec2 d = vec2(vUv.x - x, vUv.y - y) * as;
    float w = d4.w;
    // long above the bead, short below it
    float e = d.x * d.x / (w * w) + d.y * d.y * (d.y > 0.0 ? 40.0 : 400.0);
    m += (0.5 + 0.5 * d4.y) / (1.0 + e * e);
  }
  m = clamp(m, 0.0, 1.0) * edge * (0.15 + 0.20 * uCloudLens) * uCloudLens;
  return mix(col, vec3(0.90, 0.93, 0.96), m);
}
vec2 lens(vec2 uv, float k){
  // barrel distortion, normalised to the frame diagonal so corners stay put at any aspect ratio
  vec2 c = uv - 0.5;
  float asp = uRes.x / uRes.y;
  vec2 q = c * vec2(asp, 1.0) / (0.5 * sqrt(asp * asp + 1.0));
  float r2 = dot(q, q);
  return 0.5 + c * (1.0 + k * r2) / (1.0 + k);
}
void main(){
  float k = uDistort * (1.0 + 0.6 * uSpeed);
  vec2 uv = lens(vUv, k);
  vec2 c = vUv - 0.5;
  float r = length(c * vec2(uRes.x / uRes.y, 1.0)) / (0.5 * length(vec2(uRes.x / uRes.y, 1.0)));
  // chromatic fringe grows toward the edges and with speed
  vec2 dir = c * uFringe * (0.5 + 1.6 * uSpeed) * (0.25 + r * r * 3.0);
  vec3 col;
  col.r = texture(tColor, lens(vUv + dir, k)).r;
  col.g = texture(tColor, uv).g;
  col.b = texture(tColor, lens(vUv - dir, k)).b;
  if (uFxaa > 0.5) {
    // Lightweight edge-aware AA on high-contrast silhouettes (keeps rider crisp when compRT MSAA=0)
    vec2 px = 1.0 / uRes;
    vec3 cNW = texture(tColor, uv + vec2(-px.x, -px.y)).rgb;
    vec3 cNE = texture(tColor, uv + vec2( px.x, -px.y)).rgb;
    vec3 cSW = texture(tColor, uv + vec2(-px.x,  px.y)).rgb;
    vec3 cSE = texture(tColor, uv + vec2( px.x,  px.y)).rgb;
    const vec3 LUMA = vec3(0.299, 0.587, 0.114);
    float lM = dot(col, LUMA), lNW = dot(cNW, LUMA), lNE = dot(cNE, LUMA), lSW = dot(cSW, LUMA), lSE = dot(cSE, LUMA);
    float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
    float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
    float contrast = lMax - lMin;
    if (contrast > max(0.06, lMax * 0.14)) {
      vec2 edgeDir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
      float dScale = max((lNW + lNE + lSW + lSE) * 0.0625, 1.0 / 128.0);
      float invMin = 1.0 / (min(abs(edgeDir.x), abs(edgeDir.y)) + dScale);
      edgeDir = clamp(edgeDir * invMin, vec2(-2.5), vec2(2.5)) * px;
      vec3 aa = 0.5 * (texture(tColor, uv + edgeDir * 0.35).rgb + texture(tColor, uv - edgeDir * 0.35).rgb);
      float lAA = dot(aa, LUMA);
      if (lAA >= lMin && lAA <= lMax) col = mix(col, aa, 0.72);
    }
  }
  if (any(isnan(col)) || any(isinf(col))) col = vec3(0.0);
  vec4 bloom = texture(tBloom, uv);
  col += bloom.rgb * uBloom;
#ifdef PACKED_RAYS
  vec3 rays = vec3(bloom.a);
#else
  vec3 rays = texture(tRays, uv).rgb;
#endif
  col += rays * uRays * uSunColor * 0.085;
  col *= uExposure;
  // vignette (natural cos^4-ish falloff)
  float v = 1.0 - uVignette * smoothstep(0.25, 1.15, r) * (0.75 + 0.25 * r);
  col *= v;
  col = acesFilm(col * 0.92);
  // grade: gentle contrast + saturation lift, slightly cool shadows and warm highlights
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(l), col, uSat);
  col = (col - 0.5) * uContrast + 0.5;
  col += (l - 0.5) * vec3(0.012, 0.004, -0.016);
  col = clamp(col, 0.0, 1.0);
  col = toSRGB(col);
  // in cloud: the mist lifts the shadows a little, and what it left on the lens runs down it
  col = mix(col, vec3(0.82, 0.86, 0.90), uCloudInside * 0.08);
  col = cloudLens(col);
  col += (ign(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) / 255.0;   // dither away banding in the sky
  gl_FragColor = vec4(col * uFade, 1.0);
}
`;
