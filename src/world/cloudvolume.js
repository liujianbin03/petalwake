// The local clouds, drawn as volumes. world/cloudfield.js says where they are and how high; this
// turns that into a half-resolution ray-march through the slab of air they live in, clipped against
// the scene depth, and the pipeline composites the result over the blurred world. It also keeps the
// "are we inside a cloud" factor that the camera, the sound and the lens effects follow. That factor
// comes from the CPU twin of the density (CloudField.densityAt): nothing is read back from the GPU.
import * as THREE from 'three';
import { U, shared } from '../core/ctx.js';
import { SKY_UNIFORMS } from './sky.js';
import { ATMOSPHERE, NOISE, CLOUD_SHADOW } from '../shaders/common.js';
import { CLOUD_SHAPE_GLSL, CLOUD_MIN_H, CLOUD_MAX_H } from './cloudfield.js';

export const CLOUD_QUALITY = {
  high: { scale: 0.5, steps: 40, light: 4, trail: 24, warp: 1 },      // half resolution, 40 samples, 4 towards the sun
  low: { scale: 0.34, steps: 24, light: 2, trail: 8, warp: 0 },        // and the wake only carves, it does not roll the cloud
};
const FADE0 = 4500, FADE1 = 6500;                // metres: over this range the clouds thin out and the baked deck takes over

const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const tri = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  return g;
})();
const FSV = /* glsl */`varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const CLOUD_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D tDepth;
uniform mat4 uInvViewProj;
uniform float uWakeOn;
uniform float uWakeDebug;        // 1: the carved cloud is dyed magenta (WAKE_DEBUG builds only)
uniform vec4 uTrailA[TRAIL];     // the broom's wake, nearest station first: x, y, z, radius (m)
uniform vec4 uTrailB[TRAIL];     // strength 0..1, age / life, imbalance between the cores, -
uniform sampler3D uCloudNoise3;
uniform float uTime;
${ATMOSPHERE}
${NOISE}
${CLOUD_SHADOW}
${CLOUD_SHAPE_GLSL}

const float SIGMA = 0.010;             // extinction per metre at unit density
const float MIN_H = ${CLOUD_MIN_H.toFixed(1)};
const float MAX_H = ${CLOUD_MAX_H.toFixed(1)};
const float FADE0 = ${FADE0.toFixed(1)}, FADE1 = ${FADE1.toFixed(1)};
// sample spacing: STEP_MIN near the camera, then a fixed share of the distance, so a cloud overhead
// and one near the horizon are both resolved by the same budget
const float STEP_MIN = 16.0, STEP_K = 0.03;
float stepAt(float t){ return max(STEP_MIN, STEP_K * t); }
const float WAKE_NEAR = 40.0;           // the wake only matters to view rays that pass this close to it (m)
const float WAKE_ROLL = 25.0;           // ...and only rolls the cloud for rays this close
const float RIM_LIGHT = 0.35;           // how brightly the rim of the tunnel is lit (cool white, added to the scatter)
const float PHASE_CAP = 1.4;            // the forward lobe is held to this: past it a backlit cloud would be lit through entirely
const float LINING = 0.30;              // silver lining: forward scatter on thin, lit cloud seen toward the sun

// a per-pixel offset for the samples. Plain white noise rather than an interleaved gradient: with
// few samples per pixel the gradient's regularity shows up as a grid of dots along cloud edges.
float jitter(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float hg(float mu, float g){ float g2 = g * g; return (1.0 - g2) / (12.566 * pow(1.0 + g2 - 2.0 * g * mu, 1.5)); }

// The cloud between a point and the sun, as optical depth: a few samples of increasing length,
// each with the cheap density (weather, height and one noise fetch).
float sunDepth(vec3 p){
  float od = 0.0, ls = 35.0;
  for (int j = 0; j < LIGHT_STEPS; j++){
    p += uSunDir * ls;
    vec4 w = cloudWeather(p.xz, 2.0);
    if (w.r >= 0.004){
      float base = w.g * 1020.0, top = w.b * 1020.0;
      float hf = (p.y - base) / max(top - base, 1.0);
      if (hf > 0.0 && hf < 1.0) od += cloudShapeLight(p, w.r, base, top) * ls;
    }
    ls *= 2.0;
  }
  return od;
}

void main(){
  // the scene pixel this cloud pixel sits on: where in the world is it, and how far
  float depth = texture(tDepth, vUv).r;
  vec4 clip = vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  #ifdef REVERSED
  clip.z = depth;
  #endif
  vec4 wp = uInvViewProj * clip;
  wp.xyz /= wp.w;
  vec3 ro = uCamPos;
  vec3 seg = wp.xyz - ro;
  float sceneDist = length(seg);
  vec3 acc = vec3(0.0);
  float T = 1.0;
  if (sceneDist < 5.0){ gl_FragColor = vec4(0.0); return; }       // terrain right in front of the lens
  vec3 rd = seg / sceneDist;

  // the stretch of the view ray that lies in the slab of air the clouds live in
  float t0, t1;
  if (abs(rd.y) < 1e-5){
    t0 = 0.0;
    t1 = (ro.y < MIN_H || ro.y > MAX_H) ? 0.0 : sceneDist;
  } else {
    float ta = (MIN_H - ro.y) / rd.y, tb = (MAX_H - ro.y) / rd.y;
    t0 = max(0.0, min(ta, tb));
    t1 = min(max(ta, tb), sceneDist);
  }
  t1 = min(t1, FADE1);
  float span = t1 - t0;

  // the broom's wake, if it passes anywhere near this ray: the station closest to it, and how close
  int wi = -1;
  float wd = 1e9;
  if (uWakeOn > 0.5 && span > 0.0){
    for (int i = 0; i < TRAIL; i++){
      if (uTrailB[i].x < 0.01) continue;
      vec3 v = uTrailA[i].xyz - ro;
      float t = clamp(dot(v, rd), t0, t1);
      float d = length(v - rd * t);
      if (d < wd){ wd = d; wi = i; }
    }
  }
  bool useWake = wi >= 0 && wd < WAKE_NEAR;

  if (span > 0.0){
    // Coarse first: the weather at a handful of points along the ray says which stretches of it hold
    // any cloud at all. Only those are marched, and they share the sample budget between them.
    const int COARSE = 8;
    float cs = span / float(COARSE);
    float clod = log2(max(cs / 32.0, 1.0));        // the map read as blurred as the stretch is wide
    float mask = 0.0, want = 0.0;
    for (int c = 0; c < COARSE; c++){
      float tc = t0 + (float(c) + 0.5) * cs;
      if (cloudWeather((ro + rd * tc).xz, clod).r >= 0.004){
        mask += exp2(float(c));
        want += ceil(cs / stepAt(tc));
      }
    }
    if (want > 0.0){
      float k = min(1.0, float(STEPS) / want);     // more wanted than there are: every stretch gets fewer
      float j = jitter(gl_FragCoord.xy);
      float mu = dot(rd, uSunDir);
      float phase = 0.74 + 2.3 * min(hg(mu, 0.80), PHASE_CAP) + 0.5 * hg(mu, -0.3);
      vec3 haze = skyBase(normalize(vec3(rd.x, max(rd.y, 0.0) * 0.5 + 0.03, rd.z)));
      for (int c = 0; c < COARSE; c++){
        if (mod(floor(mask / exp2(float(c))), 2.0) < 0.5) continue;
        float ta = t0 + float(c) * cs;
        float n = max(1.0, floor(ceil(cs / stepAt(ta + 0.5 * cs)) * k + 0.5));
        float dt = cs / n;
        float wlod = log2(max(dt / 60.0, 1.0));    // the coarser the sampling, the softer the weather
        for (int i = 0; i < STEPS; i++){
          if (float(i) >= n) break;
          float t = ta + (float(i) + j) * dt;
          vec3 pos = ro + rd * t;
          vec4 w = cloudWeather(pos.xz, wlod);
          if (w.r < 0.004) continue;
          float base = w.g * 1020.0, top = w.b * 1020.0;
          float hf = (pos.y - base) / max(top - base, 1.0);
          if (hf <= 0.0 || hf >= 1.0) continue;
          // The wake tears a tunnel through the cloud: hollow along the trail, ragged at the rim, with
          // the cloud round the rim rolled about the trail. How much is torn here is pure geometry.
          float carve = 0.0, rim = 0.0;
          if (useWake){
            float s = uTrailB[wi].x;
            if (s >= 0.01){
              float d = 1e9;
              for (int j = -1; j <= 1; j++){
                int kk = clamp(wi + j, 0, TRAIL - 1);          // the stations either side: together a tube
                d = min(d, length(pos - uTrailA[kk].xyz) - uTrailA[kk].w * 0.55);
              }
              float rag = 0.75 + 0.45 * texture(uCloudNoise3, pos / 90.0).g;      // not a clean cylinder
              carve = pow(s * smoothstep(0.0, 1.0, 1.0 - clamp(d / (uTrailA[wi].w * rag), 0.0, 1.0)), 1.4);
              rim = s * exp(-pow((d - uTrailA[wi].w * 0.9) / max(uTrailA[wi].w * 0.5, 0.5), 2.0));
            }
          }
          #if WAKE_WARP
          // close to the trail, the sample is taken at the rolled spot instead, so the cloud round the
          // tunnel is seen to turn about it
          if (carve > 0.02 && wd < WAKE_ROLL){
            vec3 c0 = uTrailA[wi].xyz;
            vec3 tang = normalize(uTrailA[clamp(wi + 1, 0, TRAIL - 1)].xyz - uTrailA[clamp(wi - 1, 0, TRAIL - 1)].xyz + vec3(1e-4));
            vec3 rel = pos - c0;
            float ang = carve * 1.1, ca = cos(ang);
            pos = c0 + rel * ca + cross(tang, rel) * sin(ang) + tang * dot(tang, rel) * (1.0 - ca);
            w = cloudWeather(pos.xz, wlod);
            if (w.r < 0.004) continue;
            base = w.g * 1020.0; top = w.b * 1020.0;
            hf = (pos.y - base) / max(top - base, 1.0);
            if (hf <= 0.0 || hf >= 1.0) continue;
          }
          #endif
          // far away the steps outgrow the detail noise: sample the cloud without it, or its fringes
          // would turn into a halo of dots
          float dens = dt > 60.0 ? cloudShapeLight(pos, w.r, base, top) : cloudShape(pos, w.r, base, top);
          dens *= 1.0 - 0.92 * carve;
          if (dens < 0.002) continue;
          // no hard first sample against rock or water right in front of the lens
          dens *= smoothstep(0.0, 15.0, t);

          float od = sunDepth(pos);
          // several scatterings keep the sunlit side luminous instead of grey
          float beer = max(exp(-od * SIGMA), 0.62 * exp(-od * SIGMA * 0.22));
          float powder = 1.0 - exp(-dens * 60.0);
          vec3 sun = uSunColor * beer * mix(1.0, powder, 0.35) * phase;
          // silver lining: thin cloud, lit through, seen toward the sun
          sun += uSunColor * pow(max(mu, 0.0), 6.0) * LINING * exp(-od * SIGMA) * (1.0 - powder);
          // sky light: the bases keep the sky's blue-grey with a little of the ground's bounce, the tops are bright
          vec3 amb = mix(uAmbSky * 0.95 + uAmbGround * 0.30, uAmbSky * 2.3, hf) * (0.75 + 0.25 * hf);
          // HDR, but scaled to land on the same white as the baked deck once the lens pass is done with it
          vec3 S = sun * 0.40 + amb * 0.55;
          // the torn edge of the tunnel is lit: added to the scatter, never to the density
          S += vec3(0.90, 0.95, 1.0) * rim * RIM_LIGHT;
          // aerial perspective: distant clouds sink into the haze, and over the last stretch they
          // take on the sky's colour as they thin out, so nothing pops when they are gone
          S = mix(haze, S, min(exp(-t * 2.6e-5), 1.0 - smoothstep(FADE0, FADE1, t)));
          #ifdef WAKE_DEBUG
          if (uWakeDebug > 0.5) S += vec3(0.9, 0.0, 0.7) * carve * 6.0 + vec3(0.0, 0.6, 0.9) * rim * 3.0;   // carved cloud magenta, rim cyan
          #endif

          float a = 1.0 - exp(-dens * SIGMA * dt);
          // and thin out over the last stretch, handing the horizon to the baked deck
          a *= 1.0 - smoothstep(FADE0, FADE1, t);
          acc += T * S * a;
          T *= 1.0 - a;
          if (T < 0.015) break;
        }
        if (T < 0.015) break;
      }
    }
  }
  gl_FragColor = vec4(acc, 1.0 - T);
}
`;

export class CloudVolume {
  constructor(renderer, field, { quality = 'high', debug = false } = {}) {
    this.renderer = renderer;
    this.field = field;
    this.time = 0;
    this.rt = null;
    this.size = new THREE.Vector2(1, 1);
    this.inside = 0;                   // 0..1, eased: is the camera in cloud
    this.lens = 0;                     // 0..1: the mist the cloud left on the lens, easing off after the exit
    this.densityAtCamera = 0;          // what the camera is in right now
    this.densityAhead = 0;             // what the broom is about to fly into
    this.submitMs = 0;                 // CPU time of the last cloud pass (the GPU's share shows in the frame time)
    this.drawCalls = 0;
    // the wake, as the vortex simulation last reported it (src/fx/vortex.js trailSnapshot): one flat
    // buffer per array, filled in place every step
    const TRAIL_MAX = CLOUD_QUALITY.high.trail;
    this.trailA = new Float32Array(TRAIL_MAX * 4);
    this.trailB = new Float32Array(TRAIL_MAX * 4);
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tDepth: { value: null }, uInvViewProj: { value: new THREE.Matrix4() }, uTime: U.uTime,
        uWakeOn: { value: 0 }, uWakeDebug: { value: 0 },
        uTrailA: { value: this.trailA }, uTrailB: { value: this.trailB },
        ...shared(...SKY_UNIFORMS),
      },
      vertexShader: FSV, fragmentShader: CLOUD_FRAG, depthTest: false, depthWrite: false,
    });
    if (renderer.capabilities.reversedDepthBuffer === true) this.material.defines.REVERSED = '';
    if (debug) this.material.defines.WAKE_DEBUG = '';      // the dye that shows the wake's tunnel (?debug only)
    this.quad = new THREE.Mesh(tri, this.material);
    this.quad.frustumCulled = false;
    this.quadScene = new THREE.Scene();
    this.quadScene.add(this.quad);
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.on = false;
    this.setQuality(quality);
  }

  /** 'off' | 'low' | 'high'. Changing the step counts recompiles the pass, so do it on purpose, not per frame. */
  setQuality(name) {
    const q = CLOUD_QUALITY[name] || name === 'off' ? name : 'high';     // anything else is the default
    const tier = CLOUD_QUALITY[q];
    this.quality = q;
    U.uCloudVolOn.value = tier ? 1 : 0;                     // the water mirrors the local clouds only while they are drawn
    this.on = !!tier;
    if (!tier) return;
    const d = this.material.defines;
    const changed = d.STEPS !== tier.steps || d.LIGHT_STEPS !== tier.light || d.TRAIL !== tier.trail || d.WAKE_WARP !== tier.warp;
    d.STEPS = tier.steps; d.LIGHT_STEPS = tier.light; d.TRAIL = tier.trail; d.WAKE_WARP = tier.warp;
    if (changed) this.material.needsUpdate = true;
    // the shader's arrays are only as long as this tier reads: give it exactly that many values
    this.material.uniforms.uTrailA.value = this.trailA.subarray(0, tier.trail * 4);
    this.material.uniforms.uTrailB.value = this.trailB.subarray(0, tier.trail * 4);
    this.trailN = tier.trail;
    this.scale = tier.scale;
    if (this.frame) this.setSize(this.frame[0], this.frame[1]);
  }

  /** Follow the frame: the cloud target is the frame at the quality's scale. */
  setSize(w, h) {
    this.frame = [w, h];
    const s = this.scale || CLOUD_QUALITY.high.scale;
    const W = Math.max(8, Math.round(w * s)), H = Math.max(8, Math.round(h * s));
    if (this.rt && W === this.size.x && H === this.size.y) return;
    this.size.set(W, H);
    this.rt?.dispose();
    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  }

  get texture() { return this.rt?.texture || null; }

  /** Once a step, after the camera has been placed: are we in cloud, what is coming, and where the wake is. */
  update(dt, time, flight, camera, vortex) {
    this.time = time;
    const u = this.material.uniforms;
    // the lens mist thins out over a second or so once the broom is back in clear air
    this.lens = Math.max(this.lens * Math.exp(-dt / 1.4), this.inside);
    if (!this.on) { this.inside = 0; this.lens = 0; this.densityAtCamera = 0; this.densityAhead = 0; this.wakeOn = 0; u.uWakeOn.value = 0; return; }
    const p = camera ? camera.position : U.uCamPos.value;
    const d = this.field.densityAt(p.x, p.y, p.z, time);
    this.densityAtCamera = d;
    this.inside = damp(this.inside, smooth(0.06, 0.6, d), 3.5, dt);
    this.densityAhead = 0;
    // a little way along the broom's heading, at its height
    for (const dist of [8, 20]) {
      const a = this.field.densityAt(flight.pos.x + flight.fwd.x * dist, flight.pos.y, flight.pos.z + flight.fwd.z * dist, time);
      if (a > this.densityAhead) this.densityAhead = a;
    }
    // the wake only matters where there is cloud to tear, so it is not worth passing on in clear air
    this.wakeOn = 0;
    if (vortex && (d > 0.004 || this.densityAhead > 0.004 || this.inside > 0.05)) {
      this.wakeOn = vortex.trailSnapshot(this.trailN, this.trailA, this.trailB);
    }
    u.uWakeOn.value = this.wakeOn ? 1 : 0;
  }

  /**
   * Draw the clouds for this frame. Called by the pipeline once the world is in sceneRT: the depth
   * is read there, so the pass must render somewhere else.
   */
  render(renderer, camera, sceneRT, invViewProj) {
    if (!this.rt || !this.on) return;
    const u = this.material.uniforms;
    u.tDepth.value = sceneRT.depthTexture;
    u.uInvViewProj.value.copy(invViewProj);
    U.uCamPos.value.copy(camera.position);
    const target = renderer.getRenderTarget(), autoClear = renderer.autoClear;
    const t = performance.now();
    renderer.autoClear = false;
    renderer.setRenderTarget(this.rt);
    renderer.render(this.quadScene, this.quadCam);
    renderer.setRenderTarget(target);
    renderer.autoClear = autoClear;
    this.submitMs = performance.now() - t;
    this.drawCalls = 1;
  }

  dispose() {
    this.rt?.dispose();
    this.rt = null;
    this.material.dispose();
  }

  // ---------------------------------------------------------------------------------- debug hooks
  /** The weather and the density at a point. */
  at(x, y, z) {
    const w = this.field.sample(x, z, this.time);
    return { coverage: w.coverage, base: w.base, top: w.top, density: this.field.densityAt(x, y, z, this.time) };
  }
  /** Every cloud cell, where it stands now. */
  cells() { return this.field.cells().map((c) => this.field.cellAt(c, this.time)); }
  /**
   * Put the broom `approach` metres upwind of cloud i's centre, at its base + 30 m, facing the
   * centre: the weather comes toward you, so you are in it within seconds. Needs game.clouds.game.
   */
  enter(i = 0, approach = 90) {
    const g = this.game, c = this.field.cells()[i];
    if (!g || !c) return null;
    const p = this.field.cellAt(c, g.time), w = this.field.wind;
    const x = p.x - w.x * approach, z = p.z - w.z * approach, y = p.base + 30;
    g.fly(x, z, y - Math.max(g.terrain.heightAt(x, z), 0), Math.atan2(w.x, -w.z) * 180 / Math.PI, 33, 0);
    return { index: i, kind: p.kind, cloud: p, broom: g.flight.pos.toArray().map((v) => +v.toFixed(1)) };
  }
  /** Dye what the wake carves magenta and its rim cyan, to see where the tunnel is. Needs ?debug. */
  wakeDebug(on = true) {
    if (!('WAKE_DEBUG' in this.material.defines)) return false;
    this.material.uniforms.uWakeDebug.value = on ? 1 : 0;
    return true;
  }
  /** The wake stations the clouds were given this step, nearest first: { pos, r (m), strength 0..1, age 0..1 }. */
  trail() {
    const out = [];
    for (let i = 0; i < this.trailN; i++) {
      if (this.trailB[i * 4] <= 0) continue;
      out.push({ pos: [this.trailA[i * 4], this.trailA[i * 4 + 1], this.trailA[i * 4 + 2]].map((v) => +v.toFixed(2)), r: +this.trailA[i * 4 + 3].toFixed(2), strength: +this.trailB[i * 4].toFixed(3), age: +this.trailB[i * 4 + 1].toFixed(3) });
    }
    return out;
  }
  /** A free camera where the broom is, looking back along its wake: the tunnel it has just cut. */
  lookBack(seconds = 2) {
    const g = this.game;
    if (!g) return null;
    const f = g.flight, yaw = Math.atan2(-f.fwd.x, f.fwd.z) * 180 / Math.PI;
    g.view(f.pos.x, f.pos.y + 1.5, f.pos.z, yaw, -4);
    g.sim(seconds, {});
    return { yaw: +yaw.toFixed(1), inside: +this.inside.toFixed(2) };
  }
  stats() {
    return { ms: +this.submitMs.toFixed(2), steps: this.material.defines.STEPS || 0, lightSteps: this.material.defines.LIGHT_STEPS || 0, trail: this.material.defines.TRAIL || 0, wakeOn: this.wakeOn || 0, res: [this.size.x, this.size.y], inside: +this.inside.toFixed(3), lens: +this.lens.toFixed(3), density: +this.densityAtCamera.toFixed(3), drawCalls: this.drawCalls, quality: this.quality, autoTier: this.autoTier || this.quality };
  }
}
