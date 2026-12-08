// WindTrials — pressure-free wind-ring time trials with a personal petal ghost trail.
//
// Groups game.windrings.rings into 3 scenic island courses:
//   0: 幽潭湾峡谷冲刺 (Hollowmere Canyon Run)
//   1: 鹪鹩山盘山俯冲 (Mount Wren Ridge Dive)
//   2: 蕾丝湾海岸线   (Lace Bay Coastal Line)
//
// Passing any route's first ring (routeIdx === 0) starts a calm, pressure-free run.
// Skipping an intermediate ring smoothly advances guidance to the next ring ahead;
// wandering far off-course or idling > 12 s silently closes the run with zero interruption.
// Personal best times and 0.25 s sampled [t, x, y, z] trails persist to localStorage
// under `petalwake.trials.v1`. Re-running a recorded course awakens a leading personal
// petal ghost in game.pipeline.overlay — luminous core, flowing blossom ribbon, and a
// live scatter of gold/sakura petals & stardust — paired with a real-time split delta.
import * as THREE from 'three';
import { KIND, SPR, Ribbon } from '../fx/particles.js';
import { SPEEDS } from '../player/flight.js';
import { lang } from '../i18n/index.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

const IS_ZH = () => String(lang || '').startsWith('zh');

export const TRIAL_STORAGE_KEY = 'petalwake.trials.v1';
export const SAMPLE_INTERVAL = 0.25;   // seconds between recorded [t, x, y, z] ghost samples
export const IDLE_TIMEOUT = 12.0;      // seconds without passing a ring before silent end
const MAX_SAMPLES = 720;               // safety cap (~3 minutes at 4 Hz)
const MAX_NEXT_RING_DIST = 460;        // m from next target ring before off-course check triggers
const MAX_ROUTE_NEAR_DIST = 360;       // m from nearest ring in route to silently end

export const TRIAL_ROUTES = [
  { id: 0, zh: '幽潭湾峡谷冲刺', en: 'Hollowmere Canyon Run' },
  { id: 1, zh: '鹪鹩山盘山俯冲', en: 'Mount Wren Ridge Dive' },
  { id: 2, zh: '蕾丝湾海岸线',   en: 'Lace Bay Coastal Line' },
];

const STYLE_ID = 'pw-trials-style';
const TRIALS_CSS = /* css */`
.pw-trial-bar {
  position: absolute;
  top: 72px;
  left: 50%;
  transform: translate(-50%, -8px);
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 6px 16px 6px 14px;
  border-radius: 999px;
  background: rgba(10, 22, 42, 0.38);
  border: 1px solid rgba(255, 240, 205, 0.24);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 8px 26px rgba(5, 16, 36, 0.28);
  pointer-events: none;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.45s ease, transform 0.45s cubic-bezier(0.2, 0.9, 0.2, 1), border-color 0.35s ease, box-shadow 0.35s ease;
  text-shadow: 0 1px 10px rgba(0, 18, 44, 0.55);
}
.pw-trial-bar.show {
  opacity: 1;
  transform: translate(-50%, 0);
}
.pw-trial-bar.finish {
  border-color: rgba(255, 214, 118, 0.62);
  box-shadow: 0 8px 30px rgba(255, 204, 110, 0.30);
}
#hud.quiet .pw-trial-bar,
body.photo-active .pw-trial-bar {
  opacity: 0 !important;
}
.pw-trial-gem {
  width: 8px;
  height: 8px;
  transform: rotate(45deg);
  border-radius: 2px;
  background: linear-gradient(135deg, #fff9ea, #ffd36b 58%, #ff9ec4);
  box-shadow: 0 0 12px rgba(255, 211, 107, 0.85);
  flex: none;
}
.pw-trial-route {
  font-family: "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.10em;
  color: rgba(255, 248, 236, 0.92);
}
.pw-trial-gates {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: rgba(255, 238, 208, 0.72);
  font-variant-numeric: tabular-nums;
}
.pw-trial-sep {
  width: 1px;
  height: 13px;
  background: rgba(255, 255, 255, 0.20);
}
.pw-trial-time {
  font-family: "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.03em;
  color: #fffaf0;
  font-variant-numeric: tabular-nums;
  min-width: 50px;
  text-align: right;
}
.pw-trial-delta {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
  transition: color 0.25s ease, background 0.25s ease;
}
.pw-trial-delta.ahead {
  color: #a8fff0;
  background: rgba(82, 230, 208, 0.18);
  text-shadow: 0 0 10px rgba(108, 245, 224, 0.65);
}
.pw-trial-delta.behind {
  color: #ffc2d4;
  background: rgba(255, 146, 184, 0.18);
  text-shadow: 0 0 10px rgba(255, 148, 184, 0.5);
}
.pw-trial-delta.even {
  color: #ffe8ad;
  background: rgba(255, 214, 118, 0.16);
}
.pw-trial-fallback-card {
  position: absolute;
  left: 50%;
  top: 23%;
  transform: translate(-50%, 12px);
  text-align: center;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.8s ease, transform 1s cubic-bezier(0.2, 0.9, 0.2, 1);
  text-shadow: 0 1px 12px rgba(0, 20, 50, 0.55);
}
.pw-trial-fallback-card.show {
  opacity: 1;
  transform: translate(-50%, 0);
}
.pw-trial-fallback-card .kicker {
  font-size: 11px;
  letter-spacing: 0.42em;
  text-transform: uppercase;
  color: #ffd36b;
}
.pw-trial-fallback-card .name {
  margin-top: 5px;
  font: 340 clamp(32px, 4.4vw, 60px)/1.08 "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif;
}
.pw-trial-fallback-card .name::after {
  content: "";
  display: block;
  width: 72px;
  height: 1px;
  margin: 12px auto 0;
  background: linear-gradient(90deg, transparent, #ffd36b, transparent);
}
.pw-trial-fallback-card .sub {
  margin-top: 10px;
  font-size: 12px;
  letter-spacing: 0.2em;
  opacity: 0.88;
}
`;

// ========================================================================= GHOST SPIRIT SHADERS
const GHOST_CORE_VERT = /* glsl */`
precision highp float;
uniform vec3 uPos;
uniform float uSize;
uniform float uTime;
varying vec2 vUv;
void main() {
  vec3 toCam = cameraPosition - uPos;
  float dist = length(toCam);
  vec3 fwd = toCam / max(dist, 1e-4);
  vec3 upRef = abs(fwd.y) > 0.96 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(upRef, fwd));
  vec3 up = cross(fwd, right);

  // Stay gracefully visible as a luminous leader both close up and across a canyon
  float breath = 1.0 + 0.08 * sin(uTime * 4.2);
  float sc = clamp(uSize + dist * 0.014, uSize, 13.5) * breath;
  vec3 W = uPos + (right * position.x + up * position.y) * sc;
  vUv = position.xy;
  gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.0);
}
`;

const GHOST_CORE_FRAG = /* glsl */`
precision highp float;
uniform float uTime;
uniform float uAlpha;
varying vec2 vUv;
void main() {
  float r = length(vUv);
  if (r > 1.0) discard;

  // Radiant pearl-gold core + sakura halo + softly spinning 4-point starflare
  float core = exp(-r * r * 14.0);
  float halo = exp(-r * r * 3.4) * (1.0 - smoothstep(0.62, 1.0, r));
  float ring = exp(-pow((r - 0.56) * 10.5, 2.0)) * 0.42;

  float a = atan(vUv.y, vUv.x) + uTime * 1.15;
  float rays = pow(abs(cos(a * 2.0)), 6.0) * exp(-r * 3.4) * 0.65;
  float rays2 = pow(abs(cos(a * 2.0 + 0.785398)), 8.0) * exp(-r * 4.5) * 0.35;

  float shimmer = 0.5 + 0.5 * sin(uTime * 3.2 - r * 5.0);
  vec3 gold = vec3(1.58, 1.30, 0.66);
  vec3 sakura = vec3(1.58, 0.80, 1.08);
  vec3 pearl = vec3(1.85, 1.76, 1.56);

  vec3 col = mix(sakura, gold, shimmer * 0.65 + 0.25) * (halo * 0.85 + ring + rays + rays2)
           + pearl * core * 1.35;
  float alpha = clamp((core * 1.1 + halo * 0.72 + ring + rays + rays2) * uAlpha, 0.0, 0.96);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col * uAlpha, alpha * 0.45);
}
`;

function buildGhostWingGeometry() {
  // Delicate double-petal glider silhouette oriented along local +Z
  const pos = new Float32Array([
    // Central slender petal dart
    0.0, 0.0, 1.45,     -0.28, 0.04, 0.05,    0.28, 0.04, 0.05,
   -0.28, 0.04, 0.05,    0.0, -0.02, -1.25,   0.28, 0.04, 0.05,
    // Left sweeping blossom wing
   -0.22, 0.04, 0.25,   -1.85, 0.28, -0.58,  -0.22, 0.0, -0.55,
   -1.85, 0.28, -0.58,  -1.22, 0.14, -1.10,  -0.22, 0.0, -0.55,
    // Right sweeping blossom wing
    0.22, 0.04, 0.25,    0.22, 0.0, -0.55,    1.85, 0.28, -0.58,
    1.85, 0.28, -0.58,   0.22, 0.0, -0.55,    1.22, 0.14, -1.10,
  ]);
  const span = new Float32Array(pos.length / 3);
  for (let i = 0; i < span.length; i++) span[i] = Math.min(1, Math.abs(pos[i * 3]) / 1.85);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSpan', new THREE.BufferAttribute(span, 1));
  return g;
}

const GHOST_WING_VERT = /* glsl */`
precision highp float;
attribute float aSpan;
uniform float uTime;
varying float vSpan;
void main() {
  vec3 p = position;
  float flutter = sin(uTime * 6.5 - aSpan * 1.4) * 0.16 * aSpan * aSpan;
  p.y += flutter;
  vSpan = aSpan;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const GHOST_WING_FRAG = /* glsl */`
precision highp float;
uniform float uTime;
uniform float uAlpha;
varying float vSpan;
void main() {
  float wave = 0.5 + 0.5 * sin(uTime * 3.8 + vSpan * 3.14);
  vec3 col = mix(vec3(1.55, 1.32, 0.72), vec3(1.58, 0.78, 1.06), smoothstep(0.15, 0.95, vSpan) * (0.65 + 0.35 * wave));
  float a = (0.78 - 0.38 * vSpan) * uAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * a, a * 0.42);
}
`;

// ========================================================================= HELPERS
function formatSec(sec) {
  return `${Math.max(0, sec).toFixed(1)}s`;
}

function formatDelta(delta) {
  const sign = delta > 0.049 ? '+' : delta < -0.049 ? '-' : '±';
  const mag = Math.abs(delta) < 0.05 ? 0 : Math.abs(delta);
  return `${sign}${mag.toFixed(1)}s`;
}

/** Catmull-Rom 1D interpolation between p1 and p2 given neighbors p0, p3 and t in [0, 1]. */
function catmull1D(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (
    2 * p1
    + (-p0 + p2) * t
    + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2
    + (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

// ========================================================================= MAIN CLASS
export class WindTrials {
  constructor(game, store = null) {
    this.game = game;
    this.store = store;

    // Route definitions built from game.windrings.rings
    this.routes = new Map();
    this._buildRouteIndex();

    // Persistent personal best records: { [routeId]: { bestTime, samples, ringTimes, updatedAt } }
    this.records = this._loadRecords();
    this._recordArcs = new Map();
    for (const [idStr, rec] of Object.entries(this.records)) {
      this._indexRecordArc(Number(idStr), rec);
    }

    // Active trial run state
    this.active = false;
    this.routeId = -1;
    this.nextIdx = 0;
    this.passedCount = 0;
    this.elapsed = 0;
    this.idleTime = 0;
    this.samples = [];
    this.ringTimes = [];
    this._sampleAcc = 0;
    this._delta = null;           // smoothed real-time ghost delta (seconds, negative = ahead)
    this._rawDelta = null;
    this._finishBarT = 0;         // keep top bar briefly visible after finishing
    this._lastFinishInfo = null;
    this._time = 0;
    this._uiAcc = 0;
    this._fallbackCardT = 0;

    // Ghost playback state
    this.ghostActive = false;
    this.ghostPos = new THREE.Vector3();
    this.ghostFwd = new THREE.Vector3(0, 0, -1);
    this._ghostAlpha = 0;
    this._ghostFinished = false;
    this._ghostPetalAcc = 0;
    this._ghostSparkAcc = 0;
    this._ghostRec = null;
    this._ghostArcs = null;
    this._tmpA = new THREE.Vector3();
    this._tmpB = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3(0, 1, 0);
    this._m4 = new THREE.Matrix4();

    // Build 3D ghost visuals in pipeline.overlay & lightweight HUD
    this.ghostGroup = null;
    this._initGhostVisuals();
    this.el = null;
    this._initDom();

    // Gently highlight route start rings while idle
    this.game.windrings?.setTrialState?.(-1, -1);

    // Expose debug hook (window.PW.trials)
    game.trials = this;
  }

  // ------------------------------------------------------------------ route indexing
  _buildRouteIndex() {
    this.routes.clear();
    const rings = this.game.windrings?.rings;
    if (!Array.isArray(rings) || !rings.length) return;

    const buckets = new Map();
    for (const r of rings) {
      const rid = r.route;
      if (!buckets.has(rid)) buckets.set(rid, []);
      buckets.get(rid).push(r);
    }

    for (const [rid, list] of buckets.entries()) {
      list.sort((a, b) => (a.routeIdx ?? 0) - (b.routeIdx ?? 0));
      const arc = new Float64Array(list.length);
      let sum = 0;
      for (let i = 0; i < list.length; i++) {
        if (list[i].routeIdx == null) list[i].routeIdx = i;
        list[i].routeLen = list.length;
        if (i > 0) sum += list[i].pos.distanceTo(list[i - 1].pos);
        arc[i] = sum;
      }
      const meta = TRIAL_ROUTES.find((m) => m.id === rid) || { id: rid, zh: `风道 ${rid + 1}`, en: `Wind Trial ${rid + 1}` };
      this.routes.set(rid, { id: rid, meta, rings: list, arc, totalLen: sum });
    }
  }

  _ensureRoutes() {
    if (!this.routes.size && this.game.windrings?.rings?.length) {
      this._buildRouteIndex();
      for (const [idStr, rec] of Object.entries(this.records)) {
        this._indexRecordArc(Number(idStr), rec);
      }
    }
  }

  routeName(routeId) {
    const meta = TRIAL_ROUTES.find((m) => m.id === routeId) || this.routes.get(routeId)?.meta;
    if (!meta) return IS_ZH() ? `风道 ${routeId + 1}` : `Wind Trial ${routeId + 1}`;
    return IS_ZH() ? meta.zh : meta.en;
  }

  /** Project a world position onto a route polyline and return cumulative distance along it. */
  _projectAlongRoute(route, x, y, z, hintSeg = -1) {
    const rings = route.rings;
    const n = rings.length;
    if (n < 2) return 0;

    let start = 0;
    let end = n - 2;
    if (hintSeg >= 0) {
      start = Math.max(0, hintSeg - 2);
      end = Math.min(n - 2, hintSeg + 2);
    }

    let bestD2 = Infinity;
    let bestS = 0;
    for (let i = start; i <= end; i++) {
      const a = rings[i].pos, b = rings[i + 1].pos;
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
      const l2 = dx * dx + dy * dy + dz * dz;
      const u = l2 > 1e-6 ? clamp(((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / l2, 0, 1) : 0;
      const px = a.x + dx * u - x;
      const py = a.y + dy * u - y;
      const pz = a.z + dz * u - z;
      const d2 = px * px + py * py + pz * pz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestS = route.arc[i] + Math.sqrt(l2) * u;
      }
    }
    return bestS;
  }

  _indexRecordArc(routeId, rec) {
    const route = this.routes.get(routeId);
    if (!route || !rec?.samples || rec.samples.length < 2) return;
    const samples = rec.samples;
    const arcs = new Float64Array(samples.length);
    let maxS = 0;
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const proj = this._projectAlongRoute(route, s[1], s[2], s[3], -1);
      // Enforce monotonicity so inverse lookup (distance -> ghost time) is well-ordered
      if (proj > maxS) maxS = proj;
      arcs[i] = maxS;
    }
    arcs[samples.length - 1] = Math.max(maxS, route.totalLen);
    this._recordArcs.set(routeId, arcs);
  }

  /** Lookup the time at which the recorded ghost reached cumulative route distance `targetS`. */
  _ghostTimeAtArc(samples, arcs, targetS) {
    const n = samples.length;
    if (n < 2 || !arcs) return 0;
    if (targetS <= arcs[0]) return samples[0][0];
    if (targetS >= arcs[n - 1]) return samples[n - 1][0];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (arcs[mid] <= targetS) lo = mid; else hi = mid;
    }
    const span = arcs[hi] - arcs[lo];
    const u = span > 1e-4 ? clamp((targetS - arcs[lo]) / span, 0, 1) : 0;
    return samples[lo][0] + (samples[hi][0] - samples[lo][0]) * u;
  }

  // ------------------------------------------------------------------ persistence (petalwake.trials.v1)
  _loadRecords() {
    try {
      const raw = localStorage.getItem(TRIAL_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const clean = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (!v || typeof v.bestTime !== 'number' || !(v.bestTime > 0)) continue;
        if (!Array.isArray(v.samples) || v.samples.length < 2) continue;
        const pts = v.samples.filter((p) => Array.isArray(p) && p.length >= 4 && p.every(Number.isFinite));
        if (pts.length < 2) continue;
        clean[k] = {
          bestTime: v.bestTime,
          samples: pts,
          ringTimes: Array.isArray(v.ringTimes) ? v.ringTimes : [],
          updatedAt: v.updatedAt || 0,
        };
      }
      return clean;
    } catch {
      return {};
    }
  }

  _saveRecords() {
    try {
      localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(this.records));
    } catch { /* private mode or storage quota — keep in memory */ }
  }

  // ------------------------------------------------------------------ 3D petal ghost visuals
  _initGhostVisuals() {
    const overlay = this.game.pipeline?.overlay;
    if (!overlay) return;

    this.ghostGroup = new THREE.Group();
    this.ghostGroup.visible = false;

    // 1. Radiant billboard spirit core
    const quad = new THREE.BufferGeometry();
    quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
    quad.setIndex([0, 1, 2, 1, 3, 2]);
    this.ghostCoreMat = new THREE.ShaderMaterial({
      uniforms: {
        uPos: { value: this.ghostPos },
        uSize: { value: 2.0 },
        uTime: { value: 0 },
        uAlpha: { value: 0 },
      },
      vertexShader: GHOST_CORE_VERT,
      fragmentShader: GHOST_CORE_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.ghostCoreMesh = new THREE.Mesh(quad, this.ghostCoreMat);
    this.ghostCoreMesh.frustumCulled = false;
    this.ghostCoreMesh.renderOrder = 48;

    // 2. Delicate fluttering blossom-wing silhouette aligned to ghost forward
    const wingGeo = buildGhostWingGeometry();
    this.ghostWingMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 0 },
      },
      vertexShader: GHOST_WING_VERT,
      fragmentShader: GHOST_WING_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.ghostWingMesh = new THREE.Mesh(wingGeo, this.ghostWingMat);
    this.ghostWingMesh.frustumCulled = false;
    this.ghostWingMesh.renderOrder = 47;

    // 3. Ethereal gold-sakura trailing ribbon
    this.ghostRibbon = new Ribbon(72, 1.45);
    this.ghostRibbon.setStyle([1.52, 0.88, 1.04], 1.72, { minStrength: 0, widthBoost: 0.08, reachBoost: 36.0, lifeBoost: 0.25 });
    this.ghostRibbon.mesh.renderOrder = 46;

    this.ghostGroup.add(this.ghostRibbon.mesh, this.ghostWingMesh, this.ghostCoreMesh);
    overlay.add(this.ghostGroup);
  }

  // ------------------------------------------------------------------ DOM injection
  _initDom() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = TRIALS_CSS;
      document.head.appendChild(style);
    }
    document.getElementById('pwTrialBar')?.remove();
    document.getElementById('pwTrialCard')?.remove();

    const host = document.getElementById('hud') || document.body;

    const bar = document.createElement('div');
    bar.id = 'pwTrialBar';
    bar.className = 'pw-trial-bar';
    bar.innerHTML =
      '<span class="pw-trial-gem" aria-hidden="true"></span>' +
      '<span class="pw-trial-route" id="pwTrialRoute"></span>' +
      '<span class="pw-trial-gates" id="pwTrialGates"></span>' +
      '<span class="pw-trial-sep" aria-hidden="true"></span>' +
      '<span class="pw-trial-time" id="pwTrialTime">0.0s</span>' +
      '<span class="pw-trial-delta" id="pwTrialDelta" hidden></span>';
    host.appendChild(bar);

    const card = document.createElement('div');
    card.id = 'pwTrialCard';
    card.className = 'pw-trial-fallback-card';
    card.innerHTML = '<div class="kicker"></div><div class="name"></div><div class="sub"></div>';
    host.appendChild(card);

    this.el = {
      bar,
      route: bar.querySelector('#pwTrialRoute'),
      gates: bar.querySelector('#pwTrialGates'),
      time: bar.querySelector('#pwTrialTime'),
      delta: bar.querySelector('#pwTrialDelta'),
      card,
      cardKicker: card.querySelector('.kicker'),
      cardName: card.querySelector('.name'),
      cardSub: card.querySelector('.sub'),
    };
  }

  // ------------------------------------------------------------------ ring pass entry
  /**
   * Called whenever the rider passes a wind ring.
   * Accepts either (ring, combo) or (combo, ring) so integration stays frictionless.
   */
  onRingPass(a, b) {
    const ring = (a && typeof a === 'object' && 'route' in a)
      ? a
      : (b && typeof b === 'object' && 'route' in b ? b : null);
    if (!ring) return;
    if (this.game.state !== 'play' || this.game.flight?.auto || this.game.walk?.active) return;

    this._ensureRoutes();
    const route = this.routes.get(ring.route);
    if (!route || route.rings.length < 2) return;

    const idx = ring.routeIdx ?? route.rings.indexOf(ring);
    if (idx < 0) return;

    // Passing the start gate (routeIdx === 0) starts or cleanly restarts that course trial
    if (idx === 0) {
      this._beginTrial(route);
      return;
    }

    // Active run: loose forgiving progression (skipping an intermediate ring advances cleanly!)
    if (!this.active || this.routeId !== route.id) return;
    if (idx < this.nextIdx) return;

    this.idleTime = 0;
    this.passedCount++;
    this.ringTimes[idx] = +this.elapsed.toFixed(2);

    if (idx >= route.rings.length - 1) {
      this._finish(route);
    } else {
      this.nextIdx = idx + 1;
      this.game.windrings?.setTrialState?.(route.id, this.nextIdx);
      this._updateUi(true);
    }
  }

  _beginTrial(route) {
    const p = this.game.flight?.pos || route.rings[0].pos;
    this.active = true;
    this.routeId = route.id;
    this.nextIdx = 1;
    this.passedCount = 1;
    this.elapsed = 0;
    this.idleTime = 0;
    this._sampleAcc = 0;
    this._delta = null;
    this._rawDelta = null;
    this._finishBarT = 0;
    this._lastFinishInfo = null;
    this.samples = [[0, +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]];
    this.ringTimes = [0];

    this.game.windrings?.setTrialState?.(route.id, 1);

    // Awaken personal petal ghost if a previous best exists for this route
    const rec = this.records[String(route.id)] || null;
    if (rec && rec.samples && rec.samples.length >= 2) {
      if (!this._recordArcs.has(route.id)) this._indexRecordArc(route.id, rec);
      this._ghostRec = rec;
      this._ghostArcs = this._recordArcs.get(route.id) || null;
      this.ghostActive = true;
      this._ghostFinished = false;
      this._ghostAlpha = 0.05;
      this._sampleGhostAt(0, this.ghostPos, this.ghostFwd);
      if (this.ghostRibbon) this.ghostRibbon.reset();
      if (this.ghostGroup) this.ghostGroup.visible = true;
    } else {
      this._ghostRec = null;
      this._ghostArcs = null;
      this.ghostActive = false;
      this._ghostFinished = false;
      if (this.ghostRibbon) this.ghostRibbon.reset();
    }

    this._playStartNote();
    this._updateUi(true);
  }

  _cancel() {
    if (!this.active) return;
    this.active = false;
    this.routeId = -1;
    this.nextIdx = 0;
    this.idleTime = 0;
    this._delta = null;
    this._rawDelta = null;
    this.ghostActive = false;
    this._ghostRec = null;
    this._ghostArcs = null;
    this.game.windrings?.setTrialState?.(-1, -1);
    this._updateUi(true);
  }

  _finish(route) {
    const p = this.game.flight?.pos || route.rings[route.rings.length - 1].pos;
    const totalTime = Math.max(0.1, +this.elapsed.toFixed(2));
    this.samples.push([totalTime, +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]);

    const key = String(route.id);
    const prev = this.records[key];
    const prevBest = prev?.bestTime ?? null;
    const isFirst = prevBest == null;
    const isNewBest = isFirst || totalTime < prevBest - 0.005;
    const diff = prevBest != null ? totalTime - prevBest : 0;

    if (isNewBest) {
      const nextRec = {
        bestTime: totalTime,
        samples: this.samples.slice(),
        ringTimes: this.ringTimes.slice(),
        updatedAt: Date.now(),
      };
      this.records[key] = nextRec;
      this._indexRecordArc(route.id, nextRec);
      this._saveRecords();
    }

    const bestTime = isNewBest ? totalTime : prevBest;
    this._lastFinishInfo = {
      routeId: route.id,
      name: this.routeName(route.id),
      time: totalTime,
      bestTime,
      isFirst,
      isNewBest,
      diff,
      passedCount: this.passedCount,
      ringCount: route.rings.length,
    };

    // Celebrate arrival (full golden blossom rain when setting or beating personal best!)
    this._celebrateFinish(p, isNewBest);
    this._showFinishCard(this._lastFinishInfo);

    // Close run gracefully while keeping the top bar visible briefly with final time
    this.active = false;
    this.ghostActive = false;
    this._ghostRec = null;
    this._ghostArcs = null;
    this._finishBarT = 2.6;
    this.game.windrings?.setTrialState?.(-1, -1);
    this._updateUi(true);
  }

  // ------------------------------------------------------------------ main frame update
  update(dt) {
    if (!(dt > 0)) return;
    this._time += dt;
    const g = this.game;
    const f = g.flight;

    if (this._fallbackCardT > 0) {
      this._fallbackCardT -= dt;
      if (this._fallbackCardT <= 0.85 && this.el?.card) {
        this.el.card.classList.remove('show');
      }
    }
    if (this._finishBarT > 0) {
      this._finishBarT = Math.max(0, this._finishBarT - dt);
      if (this._finishBarT === 0) this._updateUi(true);
    }

    if (this.active) {
      // Silently abort if player lands, enters walk mode, or returns to title
      if (g.state !== 'play' || g.walk?.active || g.gameplay?.landing?.busy || !f) {
        this._cancel();
      } else if (!g.photoMode) {
        this.elapsed += dt;
        this.idleTime += dt;

        // Sample player position every 0.25 s for personal ghost persistence
        this._sampleAcc += dt;
        if (this._sampleAcc >= SAMPLE_INTERVAL) {
          this._sampleAcc -= SAMPLE_INTERVAL;
          if (this.samples.length < MAX_SAMPLES) {
            this.samples.push([
              +this.elapsed.toFixed(2),
              +f.pos.x.toFixed(2),
              +f.pos.y.toFixed(2),
              +f.pos.z.toFixed(2),
            ]);
          }
        }

        const route = this.routes.get(this.routeId);
        if (!route) {
          this._cancel();
        } else {
          // Silent off-course / idle timeout check (zero failure UI, never interrupts free flight)
          const nextRing = route.rings[clamp(this.nextIdx, 0, route.rings.length - 1)];
          const distNext = f.pos.distanceTo(nextRing.pos);
          let minRouteDist = distNext;
          if (distNext > MAX_NEXT_RING_DIST) {
            for (const r of route.rings) {
              const d = f.pos.distanceTo(r.pos);
              if (d < minRouteDist) minRouteDist = d;
            }
          }
          if (this.idleTime > IDLE_TIMEOUT || (distNext > MAX_NEXT_RING_DIST && minRouteDist > MAX_ROUTE_NEAR_DIST)) {
            this._cancel();
          } else if (this._ghostRec && this._ghostArcs) {
            // Compute real-time ghost split delta via route arc-length lookup
            const playerS = this._projectAlongRoute(route, f.pos.x, f.pos.y, f.pos.z, this.nextIdx - 1);
            const ghostTAtPlayer = this._ghostTimeAtArc(this._ghostRec.samples, this._ghostArcs, playerS);
            const rawDelta = this.elapsed - ghostTAtPlayer;
            this._rawDelta = rawDelta;
            this._delta = this._delta == null ? rawDelta : damp(this._delta, rawDelta, 7.0, dt);
          }
        }
      }
    }

    // Update 3D petal ghost & trailing petals
    this._updateGhost(dt);

    // Refresh HUD (~15 Hz while active)
    if (this.active) {
      this._uiAcc += dt;
      if (this._uiAcc >= 0.066) {
        this._uiAcc = 0;
        this._updateUi(false);
      }
    }
  }

  // ------------------------------------------------------------------ ghost interpolation & rendering
  _sampleGhostAt(t, outPos, outFwd) {
    const rec = this._ghostRec;
    if (!rec?.samples || rec.samples.length < 2) return false;
    const pts = rec.samples;
    const lastIdx = pts.length - 1;
    const tEnd = pts[lastIdx][0];
    const tc = clamp(t, pts[0][0], tEnd);

    // Binary search enclosing segment [lo, lo + 1]
    let lo = 0, hi = lastIdx;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid][0] <= tc) lo = mid; else hi = mid;
    }
    const p0 = pts[Math.max(0, lo - 1)];
    const p1 = pts[lo];
    const p2 = pts[hi];
    const p3 = pts[Math.min(lastIdx, hi + 1)];
    const segT = Math.max(1e-4, p2[0] - p1[0]);
    const u = clamp((tc - p1[0]) / segT, 0, 1);

    outPos.set(
      catmull1D(p0[1], p1[1], p2[1], p3[1], u),
      catmull1D(p0[2], p1[2], p2[2], p3[2], u),
      catmull1D(p0[3], p1[3], p2[3], p3[3], u),
    );

    // Forward tangent via short look-ahead on the same spline
    const u2 = Math.min(1, u + 0.05);
    const u1 = Math.max(0, u - 0.05);
    const du = Math.max(1e-3, u2 - u1);
    const fx = (catmull1D(p0[1], p1[1], p2[1], p3[1], u2) - catmull1D(p0[1], p1[1], p2[1], p3[1], u1)) / du;
    const fy = (catmull1D(p0[2], p1[2], p2[2], p3[2], u2) - catmull1D(p0[2], p1[2], p2[2], p3[2], u1)) / du;
    const fz = (catmull1D(p0[3], p1[3], p2[3], p3[3], u2) - catmull1D(p0[3], p1[3], p2[3], p3[3], u1)) / du;
    const fl = Math.hypot(fx, fy, fz);
    if (fl > 1e-4) outFwd.set(fx / fl, fy / fl, fz / fl);
    return tc < tEnd;
  }

  _updateGhost(dt) {
    if (!this.ghostGroup) return;
    const cam = this.game.camera;
    const fx = this.game.fx;

    const liveGhost = this.active && this.ghostActive && this._ghostRec;
    let flying = false;
    if (liveGhost) {
      flying = this._sampleGhostAt(this.elapsed, this.ghostPos, this.ghostFwd);
      if (!flying && !this._ghostFinished) {
        this._ghostFinished = true;
        // Soft sakura-gold blossom puff where the ghost crosses the finish line
        if (fx) this._burstGhostArrival(this.ghostPos);
      }
    }

    const wantAlpha = liveGhost && flying ? 0.96 : 0;
    this._ghostAlpha = damp(this._ghostAlpha, wantAlpha, wantAlpha > this._ghostAlpha ? 6.0 : 4.2, dt);

    const showMesh = this._ghostAlpha > 0.015;
    if (this.ghostCoreMat) {
      this.ghostCoreMat.uniforms.uTime.value = this._time;
      this.ghostCoreMat.uniforms.uAlpha.value = this._ghostAlpha;
      this.ghostCoreMesh.visible = showMesh;
    }
    if (this.ghostWingMat && this.ghostWingMesh) {
      this.ghostWingMat.uniforms.uTime.value = this._time;
      this.ghostWingMat.uniforms.uAlpha.value = this._ghostAlpha;
      this.ghostWingMesh.visible = showMesh;
      if (showMesh) {
        this.ghostWingMesh.position.copy(this.ghostPos);
        // Upright orthonormal basis along ghostFwd (+Z) so the blossom glider never flips upside-down
        const fwd = this.ghostFwd;
        const upRef = Math.abs(fwd.y) > 0.94 ? this._tmpB.set(1, 0, 0) : this._tmpUp;
        const right = this._tmpA.crossVectors(upRef, fwd).normalize();
        const up = this._tmpB.crossVectors(fwd, right).normalize();
        this._m4.makeBasis(right, up, fwd);
        this.ghostWingMesh.quaternion.setFromRotationMatrix(this._m4);
      }
    }
    if (this.ghostRibbon && cam) {
      const str = liveGhost && flying ? 0.85 * this._ghostAlpha : 0;
      this.ghostRibbon.update(dt, this.ghostPos, cam.position, 0.24, str, 48.0);
    }

    this.ghostGroup.visible = showMesh || !!this.ghostRibbon?.mesh?.visible;

    // Scatter pale-gold & sakura-pink petals and stardust along the ghost's flight path
    if (liveGhost && flying && fx && !this.game.photoMode) {
      const lit = 0.4 + 0.6 * (this.game.rider?.sunVis ?? 1);
      const gp = this.ghostPos, gf = this.ghostFwd;

      this._ghostPetalAcc += 28 * dt;
      const np = this._ghostPetalAcc | 0;
      this._ghostPetalAcc -= np;
      for (let i = 0; i < np; i++) {
        const pick = Math.random();
        let r, g, b;
        if (pick < 0.48) { r = 1.00; g = 0.78; b = 0.34; }        // pale gold
        else if (pick < 0.86) { r = 1.00; g = 0.58; b = 0.78; }   // sakura pink
        else { r = 1.00; g = 0.94; b = 0.88; }                    // pearl ivory
        fx.flakes?.spawn(
          gp.x + rand(-0.7, 0.7), gp.y + rand(-0.5, 0.5), gp.z + rand(-0.7, 0.7),
          gf.x * rand(5, 14) + rand(-2.2, 2.2), gf.y * rand(4, 10) + rand(-0.6, 2.2), gf.z * rand(5, 14) + rand(-2.2, 2.2),
          KIND.PETAL, rand(0.13, 0.22), r, g, b, rand(2.2, 4.4), lit, rand(0.66, 0.88),
        );
      }

      this._ghostSparkAcc += 36 * dt;
      const ns = this._ghostSparkAcc | 0;
      this._ghostSparkAcc -= ns;
      for (let i = 0; i < ns; i++) {
        const pink = Math.random() < 0.46;
        fx.sprites?.spawn(
          gp.x + rand(-0.55, 0.55), gp.y + rand(-0.45, 0.45), gp.z + rand(-0.55, 0.55),
          gf.x * rand(3, 9) + rand(-1.4, 1.4), gf.y * rand(2, 6) + rand(-0.5, 1.5), gf.z * rand(3, 9) + rand(-1.4, 1.4),
          {
            type: SPR.BLOB,
            r: pink ? 1.60 : 1.62, g: pink ? 0.78 : 1.32, b: pink ? 1.04 : 0.62,
            alpha: rand(0.55, 0.95), size: rand(0.10, 0.24), grow: 0.04,
            life: rand(0.75, 1.65), drag: 1.8, grav: -0.15, add: 1.0, wind: 0.25, wake: 0.4,
          },
        );
      }
    }
  }

  _burstGhostArrival(pos) {
    const fx = this.game.fx;
    const lit = 0.4 + 0.6 * (this.game.rider?.sunVis ?? 1);
    for (let i = 0; i < 32; i++) {
      const a = rand(0, TAU), spd = rand(2.5, 7.5);
      const pink = i % 2 === 0;
      fx.flakes?.spawn(
        pos.x, pos.y, pos.z,
        Math.cos(a) * spd, rand(0.5, 4.5), Math.sin(a) * spd,
        KIND.PETAL, rand(0.14, 0.22), pink ? 1.0 : 1.0, pink ? 0.6 : 0.8, pink ? 0.8 : 0.34,
        rand(2.4, 4.2), lit, rand(0.68, 0.88),
      );
    }
  }

  // ------------------------------------------------------------------ finish celebration & audio
  _celebrateFinish(pos, isNewBest) {
    const fx = this.game.fx;
    const f = this.game.flight;
    const lit = 0.4 + 0.6 * (this.game.rider?.sunVis ?? 1);
    const petalN = isNewBest ? 86 : 36;
    const sparkN = isNewBest ? 46 : 20;

    if (fx?.flakes) {
      for (let i = 0; i < petalN; i++) {
        const a = (i / petalN) * TAU * 3 + rand(-0.2, 0.2);
        const spd = rand(3.5, isNewBest ? 12.0 : 7.5);
        const pick = Math.random();
        const r = 1.0;
        const g = pick < 0.52 ? 0.80 : pick < 0.84 ? 0.60 : 0.96;
        const b = pick < 0.52 ? 0.26 : pick < 0.84 ? 0.78 : 0.88;
        fx.flakes.spawn(
          pos.x + Math.cos(a) * 1.4, pos.y + rand(-0.6, 1.4), pos.z + Math.sin(a) * 1.4,
          (f?.vel?.x || 0) * 0.35 + Math.cos(a) * spd, rand(1.5, 6.5), (f?.vel?.z || 0) * 0.35 + Math.sin(a) * spd,
          KIND.PETAL, rand(0.13, 0.22), r, g, b, rand(3.0, 5.5), lit, rand(0.66, 0.88),
        );
      }
    }
    if (fx?.sprites) {
      for (let i = 0; i < sparkN; i++) {
        const a = rand(0, TAU), spd = rand(3.0, 10.5);
        const gold = Math.random() < 0.6;
        fx.sprites.spawn(
          pos.x + Math.cos(a) * 1.2, pos.y + rand(-0.6, 1.4), pos.z + Math.sin(a) * 1.2,
          (f?.vel?.x || 0) * 0.35 + Math.cos(a) * spd, rand(0.8, 5.2), (f?.vel?.z || 0) * 0.35 + Math.sin(a) * spd,
          {
            type: SPR.BLOB,
            r: gold ? 1.65 : 1.60, g: gold ? 1.32 : 0.82, b: gold ? 0.52 : 1.05,
            alpha: rand(0.65, 1.0), size: rand(0.14, 0.28), grow: 0.04,
            life: rand(1.0, 2.2), drag: 2.0, grav: 0.2, add: 1.0, wind: 0.3, wake: 0.6,
          },
        );
      }
    }
    if (isNewBest && f) {
      this.game.windrings?.triggerSonic?.(pos, f.fwd, {
        baseScale: 1.6, growScale: 8.5, dur: 0.62, driftSpeed: 12,
        tint: [1.55, 1.18, 0.78],
      });
    }
    this._playFinishChord(isNewBest);
  }

  _playStartNote() {
    const s = this.game.sound;
    const ctx = s?.ctx;
    if (!ctx || s.muted || ctx.state === 'suspended') return;
    const dest = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime + 0.06;
    // Two gentle airy bells announcing the open wind course
    [587.33, 880.0].forEach((freq, i) => {
      const start = t0 + i * 0.075;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.045, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0002, start + 1.25);
      osc.connect(g);
      g.connect(dest);
      if (rev) g.connect(rev);
      osc.start(start);
      osc.stop(start + 1.3);
    });
  }

  _playFinishChord(isNewBest) {
    const s = this.game.sound;
    const ctx = s?.ctx;
    if (!ctx || s.muted || ctx.state === 'suspended') return;
    const dest = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime + 0.05;
    const notes = isNewBest
      ? [440.0, 587.33, 739.99, 880.0, 1174.66, 1479.98]
      : [440.0, 587.33, 739.99, 880.0];
    notes.forEach((freq, i) => {
      const start = t0 + i * 0.075;
      const last = i === notes.length - 1;
      for (const [mul, amp, dur] of [[1, last ? 0.075 : 0.052, last ? 2.8 : 1.5], [2, 0.018, 1.1]]) {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * mul, start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(amp, start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0002, start + dur);
        osc.connect(g);
        g.connect(dest);
        if (rev) g.connect(rev);
        osc.start(start);
        osc.stop(start + dur + 0.05);
      }
    });
  }

  _showFinishCard(info) {
    const zh = IS_ZH();
    const kicker = info.isFirst
      ? (zh ? '风道初成' : 'Wind Trial Complete')
      : info.isNewBest
        ? (zh ? '刷新个人最佳' : 'New Personal Best')
        : (zh ? '风道完赛' : 'Wind Trial Complete');

    let sub;
    if (info.isFirst) {
      sub = zh
        ? `本次 ${formatSec(info.time)} · 已化作领飞花瓣残影`
        : `${formatSec(info.time)} · Saved as petal ghost`;
    } else if (info.isNewBest) {
      sub = zh
        ? `本次 ${formatSec(info.time)} · 刷新纪录 ${formatDelta(info.diff)}`
        : `${formatSec(info.time)} · ${formatDelta(info.diff)} faster`;
    } else {
      sub = zh
        ? `本次 ${formatSec(info.time)} · 最佳 ${formatSec(info.bestTime)} (${formatDelta(info.diff)})`
        : `${formatSec(info.time)} · Best ${formatSec(info.bestTime)} (${formatDelta(info.diff)})`;
    }

    const hud = this.game.gameplay?.hud;
    if (hud && typeof hud.card === 'function') {
      hud.card(kicker, info.name, sub, 4.8);
    } else if (this.el?.card) {
      this.el.cardKicker.textContent = kicker;
      this.el.cardName.textContent = info.name;
      this.el.cardSub.textContent = sub;
      this.el.card.classList.add('show');
      this._fallbackCardT = 5.4;
    }
  }

  // ------------------------------------------------------------------ HUD sync
  _updateUi(force = false) {
    if (!this.el) return;
    const { bar, route, gates, time, delta } = this.el;
    const showFinish = !this.active && this._finishBarT > 0 && this._lastFinishInfo;
    const visible = (this.active && this.game.state === 'play') || showFinish;

    bar.classList.toggle('show', !!visible);
    bar.classList.toggle('finish', !!showFinish);
    if (!visible) return;

    if (showFinish) {
      const info = this._lastFinishInfo;
      route.textContent = info.name;
      gates.textContent = `${info.ringCount} / ${info.ringCount}`;
      time.textContent = formatSec(info.time);
      if (!info.isFirst) {
        delta.hidden = false;
        delta.textContent = formatDelta(info.diff);
        delta.className = `pw-trial-delta ${info.diff < -0.049 ? 'ahead' : info.diff > 0.049 ? 'behind' : 'even'}`;
      } else {
        delta.hidden = true;
      }
      return;
    }

    const rt = this.routes.get(this.routeId);
    const total = rt ? rt.rings.length : 0;
    const label = this.routeName(this.routeId);
    if (force || route.textContent !== label) route.textContent = label;
    gates.textContent = `${Math.min(this.passedCount, total)} / ${total}`;
    time.textContent = formatSec(this.elapsed);

    if (this._ghostRec && this._delta != null && this.elapsed >= 0.25) {
      const d = this._delta;
      delta.hidden = false;
      delta.textContent = formatDelta(d);
      delta.className = `pw-trial-delta ${d < -0.049 ? 'ahead' : d > 0.049 ? 'behind' : 'even'}`;
    } else {
      delta.hidden = true;
    }
  }

  // ------------------------------------------------------------------ debug & headless test hooks (PW.trials)
  /**
   * Teleport the rider just behind a route's start ring, aligned toward ring 0 -> ring 1.
   * Convenient for both interactive testing and headless Chrome verification.
   */
  gotoStart(routeId = 0, { offsetBack = 38, speed = 58, autoStart = false } = {}) {
    this._ensureRoutes();
    const route = this.routes.get(Number(routeId) || 0);
    if (!route || route.rings.length < 2) return { ok: false, why: 'route not found' };

    // Reset ring cooldowns along the route so re-runs start immediately
    for (const r of route.rings) r.cd = 0;

    const r0 = route.rings[0];
    const r1 = route.rings[1];
    const dir = this._tmpA.copy(r1.pos).sub(r0.pos);
    if (dir.lengthSq() < 1e-4) dir.copy(r0.dir);
    dir.normalize();

    const distBack = autoStart ? 0 : Math.max(0, offsetBack);
    const sx = r0.pos.x - dir.x * distBack;
    const sy = r0.pos.y - dir.y * distBack;
    const sz = r0.pos.z - dir.z * distBack;

    const g = this.game;
    const surf = g.flight ? g.flight.surfaceAt(sx, sz, g.time || 0) : 0;
    const agl = Math.max(2.5, sy - surf);
    const yawDeg = (Math.atan2(dir.x, -dir.z) * 180) / Math.PI;
    const pitchDeg = (Math.asin(clamp(dir.y, -0.75, 0.75)) * 180) / Math.PI;

    if (typeof g.fly === 'function') {
      g.fly(sx, sz, agl, yawDeg, clamp(speed, SPEEDS.CRUISE, SPEEDS.VMAX), pitchDeg);
      if (g.flight) {
        g.flight._dir?.();
        g.flight.vel?.copy(g.flight.fwd).multiplyScalar(g.flight.speed);
      }
    } else if (g.flight) {
      g.flight.place(sx, sz, agl, yawDeg);
      g.flight.speed = clamp(speed, SPEEDS.CRUISE, SPEEDS.VMAX);
      g.flight.pitch = (pitchDeg * Math.PI) / 180;
      g.flight._dir?.();
      g.flight.vel?.copy(g.flight.fwd).multiplyScalar(g.flight.speed);
      g.chase?.snap?.();
    }

    if (autoStart) {
      if (g.state !== 'play') g.state = 'play';
      this._beginTrial(route);
    }

    const rec = this.records[String(route.id)] || null;
    return {
      ok: true,
      routeId: route.id,
      name: this.routeName(route.id),
      ringCount: route.rings.length,
      hasGhost: !!rec,
      bestTime: rec?.bestTime ?? null,
    };
  }

  /**
   * Generate and persist a smooth demonstration personal best ghost along the route's rings
   * so the leading petal ghost and live split delta can be verified immediately.
   */
  seedDemoGhost(routeId = 0, { speed = 60 } = {}) {
    this._ensureRoutes();
    const route = this.routes.get(Number(routeId) || 0);
    if (!route || route.rings.length < 2) return { ok: false, why: 'route not found' };

    const rings = route.rings;
    const spd = clamp(Number(speed) || 60, 28, 110);
    const n = rings.length;
    const totalLen = Math.max(10, route.totalLen);
    const totalTime = +(totalLen / spd).toFixed(2);

    const samples = [];
    const ringTimes = [];
    for (let i = 0; i < n; i++) {
      ringTimes.push(+((route.arc[i] / totalLen) * totalTime).toFixed(2));
    }

    const steps = Math.max(2, Math.ceil(totalTime / SAMPLE_INTERVAL));
    for (let k = 0; k <= steps; k++) {
      const t = k === steps ? totalTime : +(k * SAMPLE_INTERVAL).toFixed(2);
      const s = (t / totalTime) * totalLen;

      // Locate enclosing ring segment
      let seg = 0;
      while (seg < n - 2 && route.arc[seg + 1] < s) seg++;
      const segLen = Math.max(1e-4, route.arc[seg + 1] - route.arc[seg]);
      const u = clamp((s - route.arc[seg]) / segLen, 0, 1);

      const p0 = rings[Math.max(0, seg - 1)].pos;
      const p1 = rings[seg].pos;
      const p2 = rings[seg + 1].pos;
      const p3 = rings[Math.min(n - 1, seg + 2)].pos;

      // Smooth spline passing cleanly through each ring centre with subtle natural vertical grace
      const x = catmull1D(p0.x, p1.x, p2.x, p3.x, u);
      const y = catmull1D(p0.y, p1.y, p2.y, p3.y, u) + Math.sin(u * Math.PI) * 1.4;
      const z = catmull1D(p0.z, p1.z, p2.z, p3.z, u);
      samples.push([t, +x.toFixed(2), +y.toFixed(2), +z.toFixed(2)]);
    }

    const rec = { bestTime: totalTime, samples, ringTimes, updatedAt: Date.now() };
    this.records[String(route.id)] = rec;
    this._indexRecordArc(route.id, rec);
    this._saveRecords();

    // If this route is already active, awaken the ghost right away
    if (this.active && this.routeId === route.id) {
      this._ghostRec = rec;
      this._ghostArcs = this._recordArcs.get(route.id) || null;
      this.ghostActive = true;
      this._ghostFinished = false;
      this._sampleGhostAt(this.elapsed, this.ghostPos, this.ghostFwd);
      if (this.ghostRibbon) this.ghostRibbon.reset();
      if (this.ghostGroup) this.ghostGroup.visible = true;
    }

    return { ok: true, routeId: route.id, name: this.routeName(route.id), bestTime: totalTime, samples: samples.length };
  }

  /** Start a route trial programmatically (equivalent to crossing routeIdx === 0). */
  startTrial(routeId = 0) {
    this._ensureRoutes();
    const route = this.routes.get(Number(routeId) || 0);
    if (!route || route.rings.length < 2) return { ok: false, why: 'route not found' };
    this._beginTrial(route);
    return this.getState();
  }

  clearRecord(routeId = null) {
    if (routeId == null) {
      this.records = {};
      this._recordArcs.clear();
    } else {
      delete this.records[String(routeId)];
      this._recordArcs.delete(Number(routeId));
    }
    this._saveRecords();
    return true;
  }

  getRecords() {
    const out = {};
    for (const r of TRIAL_ROUTES) {
      const rec = this.records[String(r.id)];
      out[r.id] = {
        name: this.routeName(r.id),
        bestTime: rec?.bestTime ?? null,
        samples: rec?.samples?.length ?? 0,
      };
    }
    return out;
  }

  getState() {
    const rt = this.routes.get(this.routeId);
    return {
      active: this.active,
      routeId: this.routeId,
      routeName: this.active ? this.routeName(this.routeId) : null,
      nextIdx: this.nextIdx,
      passedCount: this.passedCount,
      ringCount: rt ? rt.rings.length : 0,
      elapsed: +this.elapsed.toFixed(2),
      idleTime: +this.idleTime.toFixed(2),
      delta: this._delta != null ? +this._delta.toFixed(2) : null,
      ghostActive: this.ghostActive,
      ghostPos: this.ghostActive ? this.ghostPos.toArray().map((v) => +v.toFixed(2)) : null,
    };
  }

  dispose() {
    this._cancel();
    if (this.ghostGroup && this.game.pipeline?.overlay) {
      this.game.pipeline.overlay.remove(this.ghostGroup);
    }
    this.ghostCoreMesh?.geometry?.dispose?.();
    this.ghostCoreMat?.dispose?.();
    this.ghostWingMesh?.geometry?.dispose?.();
    this.ghostWingMat?.dispose?.();
    this.ghostRibbon?.geo?.dispose?.();
    this.ghostRibbon?.material?.dispose?.();
    this.el?.bar?.remove?.();
    this.el?.card?.remove?.();
    this.el = null;
    if (this.game.trials === this) delete this.game.trials;
  }
}
