// FlowChain — stress-free aerial flow combo with progressive audiovisual evolution.
//
// Strings together joyful flight moments (low skimming, canyon/ridge drafts, wind rings,
// kickflips, cloud piercing, waterfall plunges, and sonic bursts) into a 0..1 flow meter
// spanning 5 serene tiers (0..4):
//   0: 微风 (Breeze)      — pure white wingtip ribbons
//   1: 疾风 (Swift)       — pale sun-gold ribbons
//   2: 流风 (Gale)        — flowing amber-gold ribbons + sparse golden motes
//   3: 乘云 (Cloudrider)  — warm peach-gold blossom ribbons + petals & sparkles
//   4: 御霄 (Zephyr)      — aurora teal-gold ribbons + prismatic stardust & petal rain
//
// Stopping maneuvers lets the meter glide gently back down after a generous grace period,
// with zero fail state or harsh break feedback. Carrying tier >= 2 into a tower landing
// (landing.state === 'dismount') or ground perch (walk.state === 'walk') blooms a
// celebratory golden petal shower and pentatonic resolution chord around the rider.
import * as THREE from 'three';
import { KIND, SPR } from '../fx/particles.js';
import { lang } from '../i18n/index.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

const IS_ZH = () => String(lang || '').startsWith('zh');

export const FLOW_TIERS = [
  { id: 0, min: 0.00, zh: '微风', en: 'Breeze',     color: [1.00, 1.00, 1.00], glow: 1.00 },
  { id: 1, min: 0.16, zh: '疾风', en: 'Swift',      color: [1.16, 1.03, 0.72], glow: 1.28 },
  { id: 2, min: 0.40, zh: '流风', en: 'Gale',       color: [1.40, 1.04, 0.44], glow: 1.62 },
  { id: 3, min: 0.66, zh: '乘云', en: 'Cloudrider', color: [1.52, 0.76, 0.80], glow: 1.96 },
  { id: 4, min: 0.88, zh: '御霄', en: 'Zephyr',     color: [0.52, 1.50, 1.42], glow: 2.38 },
];

const SOURCE_LABELS = {
  skim:      { zh: '贴风掠飞', en: 'Skim' },
  waterSkim: { zh: '踏浪掠水', en: 'Wave Skim' },
  draft:     { zh: '气流借力', en: 'Updraft' },
  ring:      { zh: '穿风成环', en: 'Wind Ring' },
  trick:     { zh: '尖翻乘势', en: 'Kickflip' },
  cloud:     { zh: '穿云破雾', en: 'Cloudbreak' },
  waterfall: { zh: '冲破飞瀑', en: 'Waterfall' },
  sonic:     { zh: '破风音爆', en: 'Sonic Rush' },
};

const CELEBRATE_LABELS = {
  2: { zh: '流风花雨', en: 'Gale Blossom' },
  3: { zh: '乘云礼赞', en: 'Cloudrider Grace' },
  4: { zh: '御霄金雨', en: 'Zephyr Bloom' },
};

const HOLD_SECONDS = 3.8;   // grace window after last flow action before gentle decay
const DECAY_RATE = 0.085;   // meter/s calm fallback when cruising with no actions
const HYSTERESIS = 0.024;   // prevents tier flicker near boundaries

const STYLE_ID = 'pw-flow-style';
const FLOW_CSS = /* css */`
.pw-flow {
  position: absolute;
  left: 30px;
  bottom: 106px;
  width: 190px;
  pointer-events: none;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.55s ease, transform 0.55s cubic-bezier(0.2, 0.9, 0.2, 1);
  text-shadow: 0 1px 12px rgba(0, 20, 50, 0.55);
}
.pw-flow.show {
  opacity: 1;
  transform: translateY(0);
}
#hud.quiet .pw-flow,
body.photo-active .pw-flow {
  opacity: 0 !important;
}
body.walk-active .pw-flow:not(.celebrate) {
  opacity: 0 !important;
}
.pw-flow-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.pw-flow-name {
  font-family: "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.22em;
  color: rgba(255, 248, 236, 0.92);
  transition: color 0.35s ease, text-shadow 0.35s ease, transform 0.35s ease;
}
.pw-flow-dots {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.pw-flow-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.24);
  transition: background 0.35s ease, box-shadow 0.35s ease, transform 0.35s ease;
}
.pw-flow-dot.on {
  background: #ffe39b;
  box-shadow: 0 0 8px rgba(255, 214, 118, 0.85);
  transform: scale(1.12);
}
.pw-flow[data-tier="3"] .pw-flow-dot.on {
  background: #ffb2cf;
  box-shadow: 0 0 9px rgba(255, 162, 204, 0.9);
}
.pw-flow[data-tier="4"] .pw-flow-dot.on {
  background: #8ff5e8;
  box-shadow: 0 0 10px rgba(126, 245, 230, 0.95);
}
.pw-flow-bar {
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  overflow: hidden;
  transition: box-shadow 0.35s ease;
}
.pw-flow-fill {
  height: 100%;
  width: 0%;
  border-radius: 999px;
  background: linear-gradient(90deg, #fffdf6, #ffe39a);
  transition: background 0.45s ease;
}
.pw-flow[data-tier="2"] .pw-flow-bar {
  box-shadow: 0 0 12px rgba(255, 211, 107, 0.55);
}
.pw-flow[data-tier="2"] .pw-flow-fill {
  background: linear-gradient(90deg, #fff6dc, #ffd36b, #ffae52);
}
.pw-flow[data-tier="3"] .pw-flow-bar {
  box-shadow: 0 0 14px rgba(255, 158, 196, 0.65);
}
.pw-flow[data-tier="3"] .pw-flow-fill {
  background: linear-gradient(90deg, #fff3e6, #ffd17a, #ff9ec4);
}
.pw-flow[data-tier="4"] .pw-flow-bar {
  box-shadow: 0 0 16px rgba(114, 244, 228, 0.72), 0 0 8px rgba(255, 214, 118, 0.52);
}
.pw-flow[data-tier="4"] .pw-flow-fill {
  background: linear-gradient(90deg, #8df8ea, #fff4d6, #ffd470, #8df8ea);
  background-size: 220% 100%;
  animation: pw-flow-aurora 3.4s linear infinite;
}
@keyframes pw-flow-aurora {
  0% { background-position: 0% 50%; }
  100% { background-position: 220% 50%; }
}
.pw-flow-sub {
  margin-top: 5px;
  font-size: 10px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: rgba(255, 248, 236, 0.68);
  min-height: 1.2em;
  opacity: 0;
  transition: opacity 0.35s ease, color 0.35s ease;
}
.pw-flow-sub.show {
  opacity: 0.82;
}
.pw-flow.pulse .pw-flow-name {
  color: #fff6dc;
  text-shadow: 0 0 18px rgba(255, 214, 118, 0.85), 0 1px 12px rgba(0, 20, 50, 0.55);
  animation: pw-flow-pop 0.72s ease;
}
@keyframes pw-flow-pop {
  0% { transform: translateY(3px) scale(0.96); }
  40% { transform: translateY(-1px) scale(1.06); }
  100% { transform: none; }
}
.pw-flow.celebrate .pw-flow-name {
  color: #ffe39b;
  text-shadow: 0 0 22px rgba(255, 211, 107, 0.92), 0 1px 12px rgba(0, 20, 50, 0.55);
}
.pw-flow.celebrate .pw-flow-sub {
  color: #ffe7ac;
  opacity: 0.95;
}
`;

export class FlowChain {
  constructor(game) {
    this.game = game;
    this.meter = 0;         // 0..1 logical flow energy
    this._visMeter = 0;     // smoothed visual meter for ribbon & UI
    this.tier = 0;          // 0..4
    this.peakTier = 0;
    this.celebrations = 0;
    this.holdTimer = 0;
    this.source = '';
    this._sourceTimer = 0;

    // Edge-detection & cooldown state
    this._wasTrick = false;
    this._lastTrickCount = game.gameplay?.trick?.count || 0;
    this._wasCloud = false;
    this._cloudPulseCd = 0;
    this._wasWaterfall = false;
    this._waterfallCd = 0;
    this._wasSonic = false;
    this._sonicPulseCd = 0;
    this._chimeCd = 0;

    // Landing celebration tracking
    this._prevLandingState = game.gameplay?.landing?.state || 'fly';
    this._prevWalkState = game.walk?.state || 'fly';
    this._celebratedAt = -99;
    this._celebrateT = 0;
    this._celebrateTier = 0;
    this._celebratePos = new THREE.Vector3();
    this._celebrateUiT = 0;
    this._celebrateRelease = false;

    // Particle accumulators & scratch vectors
    this._sparkAcc = 0;
    this._petalAcc = 0;
    this._celPetalAcc = 0;
    this._celSparkAcc = 0;
    this._uiAcc = 0;
    this._pulseT = 0;
    this._time = 0;
    this._wL = new THREE.Vector3();
    this._wR = new THREE.Vector3();
    this._colL = [1, 1, 1];
    this._colR = [1, 1, 1];

    // Minimalist HUD
    this.el = null;
    this._initDom();

    // Expose debug hook (window.PW.flow)
    game.flow = this;
  }

  get tierInfo() {
    return FLOW_TIERS[this.tier] || FLOW_TIERS[0];
  }

  get tierName() {
    const info = this.tierInfo;
    return IS_ZH() ? info.zh : info.en;
  }

  // ------------------------------------------------------------------ DOM injection
  _initDom() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = FLOW_CSS;
      document.head.appendChild(style);
    }
    const existing = document.getElementById('pwFlow');
    if (existing) existing.remove();

    const root = document.createElement('div');
    root.id = 'pwFlow';
    root.className = 'pw-flow';
    root.dataset.tier = '0';
    root.innerHTML =
      '<div class="pw-flow-head">' +
        '<span class="pw-flow-name" id="pwFlowName"></span>' +
        '<span class="pw-flow-dots">' +
          '<i class="pw-flow-dot"></i><i class="pw-flow-dot"></i><i class="pw-flow-dot"></i><i class="pw-flow-dot"></i>' +
        '</span>' +
      '</div>' +
      '<div class="pw-flow-bar"><div class="pw-flow-fill" id="pwFlowFill"></div></div>' +
      '<div class="pw-flow-sub" id="pwFlowSub"></div>';

    const host = document.getElementById('hud') || document.body;
    host.appendChild(root);

    this.el = {
      root,
      name: root.querySelector('#pwFlowName'),
      fill: root.querySelector('#pwFlowFill'),
      sub: root.querySelector('#pwFlowSub'),
      dots: Array.from(root.querySelectorAll('.pw-flow-dot')),
    };
  }

  // ------------------------------------------------------------------ public API & debug hooks
  /** Called when the rider flies through a wind ring. Accepts (combo, ring) or (ring, combo). */
  onRingPass(a, b) {
    const combo = typeof a === 'number' ? a : (typeof b === 'number' ? b : 1);
    const ring = typeof a === 'object' && a ? a : (typeof b === 'object' && b ? b : null);
    const gain = 0.24 + 0.03 * Math.min(Math.max(0, combo - 1), 4);
    this.add(gain, 'ring');
    // Subtle burst of tiered sparks off the ring pass
    const fx = this.game.fx, f = this.game.flight;
    if (fx?.sprites && f) {
      const p = ring?.pos || f.pos;
      const c = this._sampleColor(this.meter, this._time, 0, this._colL);
      for (let i = 0; i < 12; i++) {
        const ang = rand(0, TAU), spd = rand(3.5, 9.5);
        fx.sprites.spawn(
          p.x + Math.cos(ang) * 2.2, p.y + rand(-1.4, 1.4), p.z + Math.sin(ang) * 2.2,
          f.vel.x * 0.4 + Math.cos(ang) * spd, f.vel.y * 0.3 + rand(-1.5, 3.5), f.vel.z * 0.4 + Math.sin(ang) * spd,
          { type: SPR.BLOB, r: c[0] * 1.25, g: c[1] * 1.25, b: c[2] * 1.25, alpha: rand(0.6, 0.95), size: rand(0.11, 0.22), life: rand(0.7, 1.4), drag: 2.2, grav: -0.2, add: 1, wake: 0.7 },
        );
      }
    }
    return this.tier;
  }

  /** Add flow meter from any maneuver or external event. */
  add(amount, source = '') {
    if (!(amount > 0)) return this.tier;
    this._celebrateRelease = false;
    this.meter = clamp(this.meter + amount, 0, 1);
    this.holdTimer = HOLD_SECONDS;
    if (source) {
      this.source = source;
      this._sourceTimer = 1.6;
    }
    this._evaluateTier();
    return this.tier;
  }

  /** Debug helper: jump straight to a flow tier (0..4) for testing & visual capture. */
  setTier(tier) {
    const idx = clamp(Math.round(Number(tier) || 0), 0, FLOW_TIERS.length - 1);
    const target = idx === 0 ? 0 : idx === 4 ? 0.96 : Math.min(0.99, FLOW_TIERS[idx].min + 0.08);
    this._celebrateRelease = false;
    this.meter = target;
    this._visMeter = target;
    this.holdTimer = idx > 0 ? Math.max(HOLD_SECONDS, 6.0) : 0;
    this.source = idx > 0 ? 'ring' : '';
    this._sourceTimer = idx > 0 ? 2.0 : 0;
    this._evaluateTier(true);
    this._updateRibbons(0.016, this.game.flight);
    this._updateUi(true);
    return { tier: this.tier, name: this.tierName, meter: +this.meter.toFixed(3) };
  }

  /** Debug helper: trigger the golden petal landing celebration at the rider's current position. */
  triggerCelebrate(tierOverride = null) {
    const useTier = tierOverride != null ? clamp(Math.round(tierOverride), 2, 4) : Math.max(2, this.tier);
    const f = this.game.flight;
    const pos = this.game.walk?.state === 'walk'
      ? this.game.walk.pos
      : (this.game.gameplay?.landing?.spot && this.game.gameplay?.landing?.busy
        ? this.game.gameplay.landing.spot
        : f?.pos);
    if (!pos) return false;
    this._startCelebration(pos, useTier);
    return true;
  }

  reset() {
    this.meter = 0;
    this._visMeter = 0;
    this.tier = 0;
    this.holdTimer = 0;
    this.source = '';
    this._sourceTimer = 0;
    this._celebrateT = 0;
    this._celebrateUiT = 0;
    this._celebrateRelease = false;
    this._clearRibbons();
    this._updateUi(true);
  }

  dispose() {
    this._clearRibbons();
    if (this.el?.root?.parentNode) this.el.root.parentNode.removeChild(this.el.root);
    this.el = null;
    if (this.game.flow === this) delete this.game.flow;
  }

  // ------------------------------------------------------------------ main frame update
  update(dt) {
    if (!(dt > 0)) return;
    this._time += dt;
    const g = this.game;
    const f = g.flight;
    if (!f) return;

    this._cloudPulseCd = Math.max(0, this._cloudPulseCd - dt);
    this._waterfallCd = Math.max(0, this._waterfallCd - dt);
    this._sonicPulseCd = Math.max(0, this._sonicPulseCd - dt);
    this._chimeCd = Math.max(0, this._chimeCd - dt);
    if (this._sourceTimer > 0) this._sourceTimer = Math.max(0, this._sourceTimer - dt);
    if (this._pulseT > 0) this._pulseT = Math.max(0, this._pulseT - dt);
    if (this._celebrateUiT > 0) this._celebrateUiT = Math.max(0, this._celebrateUiT - dt);

    // 1. Watch tower landing & ground perch transitions for the petal celebration
    const landing = g.gameplay?.landing;
    const walk = g.walk;
    const landingState = landing?.state || 'fly';
    const walkState = walk?.state || 'fly';
    const preparingLand =
      landingState === 'approach' || landingState === 'settle' || walkState === 'descend';

    if (landingState === 'dismount' && this._prevLandingState !== 'dismount') {
      if (this.tier >= 2 && this._time - this._celebratedAt > 1.2) {
        const spot = landing.spot || f.pos;
        this._startCelebration(spot, this.tier);
      }
    }
    if (walkState === 'walk' && this._prevWalkState !== 'walk') {
      if (this.tier >= 2 && this._time - this._celebratedAt > 1.2) {
        const spot = walk.pos || f.pos;
        this._startCelebration(spot, this.tier);
      }
    }
    this._prevLandingState = landingState;
    this._prevWalkState = walkState;

    // 2. Step ongoing landing petal celebration shower
    if (this._celebrateT > 0) {
      this._stepCelebration(dt);
    }

    // 3. Detect free-flight flow maneuvers
    const canBuild = g.state === 'play' && !f.auto && !walk?.active && !g.photoMode;
    let building = false;

    if (canBuild) {
      let continuousRate = 0;
      let topSource = '';

      // (a) Low-altitude flower / water skimming
      if (f.agl < 4.5 && f.speed > 36) {
        const altK = clamp(1 - (f.agl - 1.1) / 3.4, 0.45, 1.0);
        const spdK = clamp(0.65 + (f.speed - 36) / 48, 0.65, 1.45);
        const rate = 0.16 * altK * spdK;
        continuousRate += rate;
        topSource = f.overWater ? 'waterSkim' : 'skim';
      }

      // (b) Canyon / mountain ridge updraft carving
      if ((f.draft || 0) > 0.35) {
        const dk = clamp((f.draft - 0.35) / 0.65, 0.45, 1.0);
        const rate = 0.17 * dk;
        continuousRate += rate;
        if (!topSource) topSource = 'draft';
      }

      // (c) Cloud piercing / skimming
      const inCloud = (f.cloudInside || 0) > 0.15 || (f.cloudSkim || 0) > 0.25;
      if (inCloud) {
        const ck = Math.max(
          clamp(((f.cloudInside || 0) - 0.15) / 0.55, 0, 1),
          clamp(((f.cloudSkim || 0) - 0.25) / 0.55, 0, 1),
        );
        continuousRate += 0.11 + 0.08 * ck;
        topSource = 'cloud';
        if (!this._wasCloud && this._cloudPulseCd <= 0) {
          this._cloudPulseCd = 1.8;
          this.add(0.08, 'cloud');
        }
      }
      this._wasCloud = inCloud;

      // (d) Supersonic rush (>= 88 m/s)
      const sonic = f.speed >= 88;
      if (sonic) {
        continuousRate += 0.17;
        topSource = 'sonic';
        if (!this._wasSonic && this._sonicPulseCd <= 0) {
          this._sonicPulseCd = 2.5;
          this.add(0.11, 'sonic');
        }
      }
      this._wasSonic = sonic;

      // (e) Kickflip trick trigger
      const trick = g.gameplay?.trick;
      const trickActive = !!trick?.active;
      const trickCount = trick?.count || 0;
      if ((trickActive && !this._wasTrick) || trickCount > this._lastTrickCount) {
        this.add(0.17, 'trick');
      }
      this._wasTrick = trickActive;
      this._lastTrickCount = trickCount;

      // (f) 113m fjord waterfall plunge burst
      const wf = (f.waterfallBurst || 0) > 0;
      if (wf && !this._wasWaterfall && this._waterfallCd <= 0) {
        this._waterfallCd = 1.5;
        this.add(0.30, 'waterfall');
      }
      this._wasWaterfall = wf;

      if (continuousRate > 0) {
        // Gentle diminishing cap so simultaneous actions feel exhilarating without instant 0->1 snap
        const effRate = Math.min(continuousRate, 0.30);
        this.meter = clamp(this.meter + effRate * dt, 0, 1);
        this.holdTimer = HOLD_SECONDS;
        this._celebrateRelease = false;
        if (topSource && this._sourceTimer <= 0.4) {
          this.source = topSource;
          this._sourceTimer = 0.85;
        }
        building = true;
      }
    } else {
      // Keep trick/edge state synced while paused/landed/title
      const trick = g.gameplay?.trick;
      this._wasTrick = !!trick?.active;
      this._lastTrickCount = trick?.count || this._lastTrickCount;
      this._wasCloud = false;
      this._wasWaterfall = false;
      this._wasSonic = false;
    }

    // 4. Calm, pressure-free decay (paused while descending/approaching a landing pad!)
    if (!building) {
      if (this._celebrateRelease) {
        this.meter = Math.max(0, this.meter - dt * 0.65);
        if (this.meter <= 0.001) this._celebrateRelease = false;
      } else if (preparingLand) {
        // Preserve hard-earned flow all the way to touchdown so the celebration blooms
        this.holdTimer = Math.max(this.holdTimer, 1.0);
      } else if (g.state !== 'play') {
        this.meter = Math.max(0, this.meter - dt * 0.5);
      } else if (this.holdTimer > 0) {
        this.holdTimer = Math.max(0, this.holdTimer - dt);
      } else if (this.meter > 0) {
        const rate = walk?.active || landing?.landed ? 0.32 : DECAY_RATE;
        this.meter = Math.max(0, this.meter - rate * dt);
      }
    }

    this._evaluateTier();

    // 5. Smooth visual meter & evolve ribbons + ambient high-tier petals/sparkles
    const visRate = this.meter >= this._visMeter ? 6.5 : 3.2;
    this._visMeter = damp(this._visMeter, this.meter, visRate, dt);
    if (this._visMeter < 0.002 && this.meter === 0) this._visMeter = 0;

    this._updateRibbons(dt, f);
    if (canBuild && this.tier >= 2) {
      this._emitTrailFX(dt, f);
    }

    // 6. Refresh minimalist HUD (~20 Hz or immediately on tier change)
    this._uiAcc += dt;
    if (this._uiAcc >= 0.05) {
      this._uiAcc = 0;
      this._updateUi(false);
    }
  }

  // ------------------------------------------------------------------ tier evaluation & audio
  _evaluateTier(silent = false) {
    const m = this.meter;
    let next = this.tier;

    // Step up cleanly on threshold crossing
    for (let i = FLOW_TIERS.length - 1; i >= 0; i--) {
      if (m >= FLOW_TIERS[i].min) {
        if (i > next) next = i;
        break;
      }
    }
    // Step down with gentle hysteresis so the tier never flutters
    while (next > 0 && m < FLOW_TIERS[next].min - HYSTERESIS) {
      next--;
    }
    if (m <= 0.001) next = 0;

    if (next !== this.tier) {
      const prev = this.tier;
      this.tier = next;
      if (next > this.peakTier) this.peakTier = next;
      if (next > prev) {
        this._pulseT = 0.72;
        if (!silent && this._chimeCd <= 0) {
          this._chimeCd = 0.45;
          this._playTierChord(next);
        }
      }
      this._updateUi(true);
    }
  }

  /**
   * Synthesize a soft pentatonic overtone chord directly on game.sound.ctx
   * (without modifying src/audio/audio.js). Matches Petalwake's D-major pentatonic voice.
   */
  _playTierChord(tier) {
    const s = this.game.sound;
    const ctx = s?.ctx;
    if (!ctx || s.muted || ctx.state === 'suspended') return;
    const dest = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime + 0.01;

    // D-major pentatonic voicings climbing gracefully with each tier
    const chords = {
      1: [587.33, 880.00],                                   // D5, A5
      2: [587.33, 739.99, 880.00],                           // D5, F#5, A5
      3: [659.25, 739.99, 880.00, 1174.66],                  // E5, F#5, A5, D6
      4: [587.33, 739.99, 880.00, 987.77, 1174.66, 1318.51], // D5, F#5, A5, B5, D6, E6
    };
    const notes = chords[tier];
    if (!notes) return;

    const baseAmp = tier === 4 ? 0.042 : tier === 3 ? 0.046 : 0.052;
    const spacing = tier >= 3 ? 0.055 : 0.065;

    notes.forEach((freq, i) => {
      const start = t0 + i * spacing;
      const isTop = i === notes.length - 1;
      const dur = isTop ? 1.85 + tier * 0.22 : 1.15 + tier * 0.14;
      const amp = baseAmp * (isTop ? 1.18 : 0.86);
      this._synthHarmonic(ctx, dest, rev, freq, start, amp, dur);
    });
  }

  /** Warm golden resolution chord when landing with tier >= 2 flow. */
  _playCelebrateChord(tier) {
    const s = this.game.sound;
    const ctx = s?.ctx;
    if (!ctx || s.muted || ctx.state === 'suspended') return;
    const dest = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime + 0.02;

    const notes = tier >= 4
      ? [293.66, 440.00, 587.33, 739.99, 880.00, 1174.66, 1479.98]
      : tier === 3
        ? [293.66, 440.00, 587.33, 739.99, 880.00, 1174.66]
        : [293.66, 440.00, 587.33, 739.99, 880.00];

    notes.forEach((freq, i) => {
      const start = t0 + i * 0.085;
      const isLast = i === notes.length - 1;
      const amp = isLast ? 0.068 : 0.048;
      const dur = isLast ? 3.1 : 2.0;
      this._synthHarmonic(ctx, dest, rev, freq, start, amp, dur);
    });
  }

  _synthHarmonic(ctx, dest, rev, freq, start, amp, dur) {
    // Soft bell-like fundamental + gentle octave & fifth-overtone shimmer
    const partials = [
      [1.0, amp, dur],
      [2.0, amp * 0.28, dur * 0.65],
      [3.0, amp * 0.10, dur * 0.42],
    ];
    for (const [mul, a, d] of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * mul, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(a, start + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0002, start + d);
      osc.connect(gain);
      gain.connect(dest);
      if (rev) gain.connect(rev);
      osc.start(start);
      osc.stop(start + d + 0.06);
    }
  }

  // ------------------------------------------------------------------ ribbon evolution & flight particles
  /** Smoothly interpolate ribbon color along: white -> gold -> peach-gold -> aurora teal-gold. */
  _sampleColor(m, t, wingPhase, out) {
    // 5 key stops mapped over meter 0..1
    const c0 = [1.00, 1.00, 1.00]; // 0.00 white
    const c1 = [1.16, 1.03, 0.72]; // 0.24 pale gold
    const c2 = [1.40, 1.04, 0.44]; // 0.50 flowing gold
    // Warm peach-gold flower shimmer (tier 3)
    const pWave = 0.5 + 0.5 * Math.sin(t * 2.4 + wingPhase);
    const c3 = [
      lerp(1.52, 1.46, pWave),
      lerp(0.74, 1.04, pWave),
      lerp(0.84, 0.54, pWave),
    ];
    // Aurora teal-gold streaming luminescence (tier 4)
    const aWave = 0.5 + 0.5 * Math.sin(t * 2.9 + wingPhase * 1.9);
    const c4 = [
      lerp(0.46, 1.54, aWave),
      lerp(1.54, 1.20, aWave),
      lerp(1.46, 0.52, aWave),
    ];

    let a, b, u;
    if (m < 0.24) { a = c0; b = c1; u = m / 0.24; }
    else if (m < 0.50) { a = c1; b = c2; u = (m - 0.24) / 0.26; }
    else if (m < 0.76) { a = c2; b = c3; u = (m - 0.50) / 0.26; }
    else { a = c3; b = c4; u = clamp((m - 0.76) / 0.24, 0, 1); }

    const s = u * u * (3 - 2 * u);
    out[0] = lerp(a[0], b[0], s);
    out[1] = lerp(a[1], b[1], s);
    out[2] = lerp(a[2], b[2], s);
    return out;
  }

  _updateRibbons(dt, flight) {
    const ribbons = this.game.fx?.ribbons;
    if (!ribbons || !ribbons.length) return;
    const m = this._visMeter;
    const hideTrail = !!this.game.walk?.active || !!this.game.gameplay?.landing?.landed;

    if (m <= 0.015 || hideTrail) {
      this._clearRibbons();
      return;
    }

    const glow = 1.0 + 1.38 * Math.pow(m, 1.05);
    const minStrength = clamp((m - 0.10) * 0.72, 0, 0.64);
    const widthBoost = 0.085 * m;
    const reachBoost = 8.5 * Math.pow(m, 1.2);
    const lifeBoost = 0.36 * m;
    const opts = { minStrength, widthBoost, reachBoost, lifeBoost };

    for (let i = 0; i < ribbons.length; i++) {
      const col = this._sampleColor(m, this._time, i === 0 ? 0 : 1.7, i === 0 ? this._colL : this._colR);
      if (typeof ribbons[i].setStyle === 'function') {
        ribbons[i].setStyle(col, glow, opts);
      } else if (ribbons[i].material?.uniforms) {
        ribbons[i].material.uniforms.uColor?.value?.set(col[0], col[1], col[2]);
        if (ribbons[i].material.uniforms.uGlow) ribbons[i].material.uniforms.uGlow.value = glow;
      }
    }
  }

  _clearRibbons() {
    const ribbons = this.game.fx?.ribbons;
    if (!ribbons) return;
    for (let i = 0; i < ribbons.length; i++) {
      if (typeof ribbons[i].setStyle === 'function') {
        ribbons[i].setStyle(null, 1.0);
      } else if (ribbons[i].material?.uniforms) {
        ribbons[i].material.uniforms.uColor?.value?.set(1, 1, 1);
        if (ribbons[i].material.uniforms.uGlow) ribbons[i].material.uniforms.uGlow.value = 1.0;
      }
    }
  }

  _wingTips(f) {
    const rg = this.game.rider?.group;
    if (rg && rg.matrixWorld) {
      this._wL.set(-0.24, -0.02, 1.12).applyMatrix4(rg.matrixWorld);
      this._wR.set(0.24, -0.02, 1.12).applyMatrix4(rg.matrixWorld);
      return;
    }
    const rl = Math.hypot(f.fwd.x, f.fwd.z) || 1;
    const rx = -f.fwd.z / rl, rz = f.fwd.x / rl;
    const bx = f.pos.x - f.fwd.x * 1.1, by = f.pos.y - f.fwd.y * 1.1, bz = f.pos.z - f.fwd.z * 1.1;
    this._wL.set(bx - rx * 0.24, by, bz - rz * 0.24);
    this._wR.set(bx + rx * 0.24, by, bz + rz * 0.24);
  }

  /** Scatter subtle luminous motes and petals off the broom at high flow tiers (2..4). */
  _emitTrailFX(dt, f) {
    const fx = this.game.fx;
    if (!fx) return;
    this._wingTips(f);
    const tier = this.tier;
    const lit = 0.35 + 0.65 * (this.game.rider?.sunVis ?? 1);

    // 1. Shimmering stardust motes (tier 2+)
    const sparkRate = tier === 2 ? 10 : tier === 3 ? 18 : 30;
    this._sparkAcc += sparkRate * dt;
    const ns = this._sparkAcc | 0;
    this._sparkAcc -= ns;
    for (let i = 0; i < ns; i++) {
      const tip = (i & 1) ? this._wR : this._wL;
      const keep = rand(0.32, 0.58);
      let r, g, b;
      if (tier === 2) {
        r = 1.55; g = 1.24; b = 0.52; // warm gold
      } else if (tier === 3) {
        const pink = Math.random() < 0.52;
        r = 1.60; g = pink ? 0.84 : 1.20; b = pink ? 0.96 : 0.52; // peach-gold
      } else {
        const teal = Math.random() < 0.54;
        r = teal ? 0.56 : 1.62; g = teal ? 1.58 : 1.28; b = teal ? 1.52 : 0.56; // aurora teal & gold
      }
      fx.sprites.spawn(
        tip.x + rand(-0.22, 0.22), tip.y + rand(-0.18, 0.18), tip.z + rand(-0.22, 0.22),
        f.vel.x * keep + rand(-1.8, 1.8), f.vel.y * keep + rand(-0.8, 1.8), f.vel.z * keep + rand(-1.8, 1.8),
        {
          type: SPR.BLOB, r, g, b,
          alpha: rand(0.55, 0.95), size: rand(0.08, 0.19), grow: 0.03,
          life: rand(0.65, 1.45), drag: 2.0, grav: -0.18, add: 1.0, wind: 0.3, wake: 0.75,
        },
      );
    }

    // 2. Luminous floating petals (tier 3+)
    if (tier >= 3 && fx.flakes) {
      const petalRate = tier === 3 ? 14 : 22;
      this._petalAcc += petalRate * dt;
      const np = this._petalAcc | 0;
      this._petalAcc -= np;
      for (let i = 0; i < np; i++) {
        const tip = (i & 1) ? this._wR : this._wL;
        const keep = rand(0.28, 0.52);
        const pick = Math.random();
        let pr, pg, pb;
        if (tier === 4 && pick < 0.25) {
          pr = 0.76; pg = 0.98; pb = 0.95; // soft aurora pale jade petal
        } else if (pick < 0.62) {
          pr = 0.99; pg = 0.76; pb = 0.24; // sun-gold petal
        } else {
          pr = 0.99; pg = 0.62; pb = 0.78; // warm peach-blossom petal
        }
        fx.flakes.spawn(
          tip.x + rand(-0.32, 0.32), tip.y + rand(-0.2, 0.25), tip.z + rand(-0.32, 0.32),
          f.vel.x * keep + rand(-2.4, 2.4), f.vel.y * keep + rand(0.3, 2.6), f.vel.z * keep + rand(-2.4, 2.4),
          KIND.PETAL, rand(0.11, 0.19), pr, pg, pb, rand(2.2, 4.2), lit, rand(0.64, 0.86),
        );
      }
    }
  }

  // ------------------------------------------------------------------ landing golden petal celebration
  _startCelebration(pos, tier) {
    this._celebratedAt = this._time;
    this._celebrateTier = clamp(tier, 2, 4);
    this._celebrateT = 2.4;
    this._celebrateUiT = 3.0;
    this._celebratePos.copy(pos);
    this._celebrateRelease = true;
    this.celebrations++;

    const fx = this.game.fx;
    const lit = 0.38 + 0.62 * (this.game.rider?.sunVis ?? 1);
    const burstPetals = this._celebrateTier === 4 ? 105 : this._celebrateTier === 3 ? 74 : 48;
    const burstSparks = this._celebrateTier === 4 ? 54 : this._celebrateTier === 3 ? 38 : 26;

    // Immediate swirling golden & peach blossom bloom around the rider
    if (fx?.flakes) {
      for (let i = 0; i < burstPetals; i++) {
        const ang = (i / burstPetals) * TAU * 3 + rand(-0.25, 0.25);
        const rad = rand(0.4, 2.6);
        const out = rand(1.4, 4.8);
        const swirl = rand(1.2, 3.2);
        const pick = Math.random();
        let r, g, b;
        if (pick < 0.56) { r = 1.00; g = 0.80; b = 0.24; }          // radiant gold
        else if (pick < 0.82) { r = 1.00; g = 0.64; b = 0.78; }     // warm peach pink
        else if (this._celebrateTier >= 4 && pick < 0.92) { r = 0.68; g = 0.98; b = 0.92; } // aurora glint
        else { r = 1.00; g = 0.96; b = 0.86; }                      // ivory pearl
        fx.flakes.spawn(
          pos.x + Math.cos(ang) * rad, pos.y + rand(0.6, 2.6), pos.z + Math.sin(ang) * rad,
          Math.cos(ang) * out - Math.sin(ang) * swirl, rand(2.2, 6.2), Math.sin(ang) * out + Math.cos(ang) * swirl,
          KIND.PETAL, rand(0.12, 0.22), r, g, b, rand(3.0, 5.6), lit, rand(0.66, 0.88),
        );
      }
    }
    if (fx?.sprites) {
      for (let i = 0; i < burstSparks; i++) {
        const ang = rand(0, TAU), rad = rand(0.3, 2.2), spd = rand(1.5, 4.4);
        const aurora = this._celebrateTier >= 4 && i % 4 === 0;
        fx.sprites.spawn(
          pos.x + Math.cos(ang) * rad, pos.y + rand(0.5, 2.2), pos.z + Math.sin(ang) * rad,
          Math.cos(ang) * spd, rand(1.4, 4.8), Math.sin(ang) * spd,
          {
            type: SPR.BLOB,
            r: aurora ? 0.65 : 1.68, g: aurora ? 1.62 : 1.32, b: aurora ? 1.54 : 0.48,
            alpha: rand(0.65, 1.0), size: rand(0.12, 0.26), grow: 0.04,
            life: rand(1.1, 2.2), drag: 2.2, grav: 0.35, add: 1.0, wind: 0.3, wake: 0,
          },
        );
      }
    }

    this._playCelebrateChord(this._celebrateTier);
    this._updateUi(true);
  }

  _stepCelebration(dt) {
    this._celebrateT = Math.max(0, this._celebrateT - dt);
    const fx = this.game.fx;
    if (!fx) return;
    const p = this._celebratePos;
    const fade = clamp(this._celebrateT / 2.4, 0, 1);
    const lit = 0.38 + 0.62 * (this.game.rider?.sunVis ?? 1);

    // Gentle drifting golden petal canopy raining down around the perched rider
    this._celPetalAcc += (24 + this._celebrateTier * 6) * fade * dt;
    const np = this._celPetalAcc | 0;
    this._celPetalAcc -= np;
    for (let i = 0; i < np; i++) {
      const ang = rand(0, TAU), rad = rand(0.6, 4.2);
      const gold = Math.random() < 0.68;
      fx.flakes?.spawn(
        p.x + Math.cos(ang) * rad, p.y + rand(2.8, 5.4), p.z + Math.sin(ang) * rad,
        -Math.sin(ang) * rand(0.6, 1.8), rand(-0.4, 1.2), Math.cos(ang) * rand(0.6, 1.8),
        KIND.PETAL, rand(0.11, 0.19), gold ? 1.00 : 0.99, gold ? 0.80 : 0.68, gold ? 0.28 : 0.80,
        rand(2.6, 4.6), lit, rand(0.66, 0.86),
      );
    }

    this._celSparkAcc += 14 * fade * dt;
    const ns = this._celSparkAcc | 0;
    this._celSparkAcc -= ns;
    for (let i = 0; i < ns; i++) {
      const ang = rand(0, TAU), rad = rand(0.5, 3.6);
      fx.sprites?.spawn(
        p.x + Math.cos(ang) * rad, p.y + rand(0.8, 3.8), p.z + Math.sin(ang) * rad,
        rand(-0.7, 0.7), rand(0.3, 1.4), rand(-0.7, 0.7),
        {
          type: SPR.BLOB, r: 1.62, g: 1.28, b: 0.52,
          alpha: rand(0.45, 0.88) * fade, size: rand(0.09, 0.20), grow: 0.03,
          life: rand(0.9, 1.8), drag: 2.0, grav: -0.12, add: 1.0, wind: 0.25, wake: 0,
        },
      );
    }
  }

  // ------------------------------------------------------------------ minimalist HUD sync
  _updateUi(force = false) {
    if (!this.el) return;
    const celebrating = this._celebrateUiT > 0;
    const visible = (this.tier >= 1 && this.game.state === 'play') || celebrating;
    const showTier = celebrating ? Math.max(this.tier, this._celebrateTier) : this.tier;
    const { root, name, fill, sub, dots } = this.el;

    root.classList.toggle('show', visible);
    root.classList.toggle('celebrate', celebrating);
    root.classList.toggle('pulse', this._pulseT > 0 && !celebrating);
    root.dataset.tier = String(showTier);

    const info = FLOW_TIERS[showTier] || FLOW_TIERS[0];
    const label = celebrating
      ? (IS_ZH() ? CELEBRATE_LABELS[this._celebrateTier]?.zh : CELEBRATE_LABELS[this._celebrateTier]?.en) || (IS_ZH() ? info.zh : info.en)
      : (IS_ZH() ? info.zh : info.en);
    if (force || name.textContent !== label) name.textContent = label;

    const pct = celebrating ? 100 : Math.round(clamp(this._visMeter, 0, 1) * 100);
    fill.style.width = `${pct}%`;

    for (let i = 0; i < dots.length; i++) {
      dots[i].classList.toggle('on', i < showTier);
    }

    const srcInfo = this.source ? SOURCE_LABELS[this.source] : null;
    const subText = celebrating
      ? (IS_ZH() ? '花雨礼赞' : 'Golden Petal Bloom')
      : (srcInfo && this._sourceTimer > 0 ? (IS_ZH() ? srcInfo.zh : srcInfo.en) : '');
    if (subText) {
      if (sub.textContent !== subText) sub.textContent = subText;
      sub.classList.add('show');
    } else {
      sub.classList.remove('show');
    }
  }
}
