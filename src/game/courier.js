// Deliveries: situational Ghibli-inspired errands between island towers (zero fail penalty).
// Four errand types (letter, warm, fragile, gather) are matched to origin/destination tower traits
// without repeating back-to-back. Fulfilling a special errand awards a Golden Wax Seal persisted
// under `petalwake.seals.v1`, plus extra celebrations and an island micro-story slip on arrival.
import { twinkle, mote, GOLD, PETAL, PALE } from './sparks.js';
import { far } from './hud.js';
import { t as say, tr } from '../i18n/index.js';   // (t is a pad, in here)
import {
  ERRAND_TYPES, UI_COPY, L,
  pickErrandType, createErrand, storyForPad,
} from './errands.js';

export const COURIER = {
  GOOD: 350,        // m: a "good flight" to another place. Nearer pads are passed over while there are farther ones
  HOP: 70,          // m: the least a hop within a town is worth making
  HOPS: 2,          // hops in a row before the next parcel is for somewhere else
  REST_GUST: 0.35,  // gust handed back for stopping at a pad that is not the parcel's
  BUMP_LIMIT: 0.25, // flight.bump threshold that jostles a fragile parcel
  SLAM_LIMIT: 1.8,  // flight.touchdown threshold that jostles a fragile parcel
  CLOUD_IN: 0.12,   // flight.cloudInside threshold for gathering cloud dew
  CLOUD_SKIM: 0.2,  // flight.cloudSkim threshold for gathering cloud dew
  GRACE: 0.8,       // s: brief grace window after assignment/play start before bump checks engage
};

const CLOUD_COL = [0.68, 0.90, 1.0];
const FALL_COL = [0.52, 0.95, 1.0];
const TAU = Math.PI * 2;

export class Courier {
  constructor(game, store, hud) {
    this.game = game;
    this.store = store;
    this.hud = hud;
    this.pads = [];
    this.target = null;       // the pad the parcel is for
    this.last = null;         // the pad the last one went to
    this.count = Math.max(0, Number(this._readStore('deliveries.v1', 0)) || 0);
    this.seals = Math.max(0, Number(this._readStore('seals.v1', 0)) || 0);
    this.hops = 0;            // parcels in a row that stayed in one town
    this.errand = null;       // active situational errand object
    this.lastType = null;     // previous errand type (avoid repeating back-to-back)
    this.lastStory = '';      // last delivered micro-story slip
    this._acc = 0;
    this._grace = COURIER.GRACE;
    this._wasPlay = false;

    // Debug & inspection hook on game (window.PW.courier)
    if (game) game.courier = this;
  }

  _readStore(key, fallback) {
    if (this.store && typeof this.store.get === 'function') return this.store.get(key, fallback);
    try {
      const v = localStorage.getItem(`petalwake.${key}`);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  }

  _writeStore(key, value) {
    if (this.store && typeof this.store.set === 'function') { this.store.set(key, value); return; }
    try { localStorage.setItem(`petalwake.${key}`, JSON.stringify(value)); } catch { /* lasts the visit */ }
  }

  /** The pads have changed (a town arrived): keep the job if its pad is still there. */
  setPads(pads) {
    this.pads = pads;
    if (!pads.includes(this.target)) { this.target = null; this.errand = null; }
    if (!pads.includes(this.last)) this.last = null;
    if (!this.target && pads.length) {
      this.target = this._pick(null, this.game.flight.pos);
      this._assignErrand(null, this.target);
    } else if (this.target && !this.errand) {
      this._assignErrand(this.last, this.target);
    }
    this._show();
  }

  _assignErrand(fromPad, toPad, forceType = null) {
    if (!toPad) { this.errand = null; return null; }
    const o = fromPad ? fromPad.pos : this.game.flight.pos;
    const dist = Math.hypot(toPad.pos.x - o.x, toPad.pos.z - o.z);
    const type = forceType && ERRAND_TYPES[forceType]
      ? forceType
      : pickErrandType(fromPad, toPad, dist, this.lastType, this.count);
    this.errand = createErrand(type, fromPad, toPad, dist);
    this._grace = COURIER.GRACE;
    return this.errand;
  }

  _statusView(pulse = false) {
    const e = this.errand;
    if (!e) return null;
    const cfg = ERRAND_TYPES[e.type] || ERRAND_TYPES.letter;
    if (e.type === 'warm') {
      if (e.cooled) {
        return { text: L(cfg.cooledStatus), showBar: true, progress: 0, done: false, muted: true, low: false, pulse };
      }
      const ratio = e.warmTotal > 0 ? Math.max(0, Math.min(1, e.warmLeft / e.warmTotal)) : 0;
      const sec = Math.ceil(e.warmLeft);
      const text = e.warmStarted
        ? L({ zh: '余温 {sec}s', en: '{sec}s warm' }, { sec })
        : L(cfg.waitingStatus);
      return { text, showBar: true, progress: ratio, done: false, muted: false, low: ratio < 0.28, pulse };
    }
    if (e.type === 'fragile') {
      return e.intact
        ? { text: L(cfg.intactStatus), showBar: false, done: false, muted: false, low: false, pulse }
        : { text: L(cfg.bumpedStatus), showBar: false, done: false, muted: true, low: false, pulse };
    }
    if (e.type === 'gather') {
      if (e.gathered) {
        const text = e.gatherSource === 'waterfall' ? L(cfg.readyWaterfallStatus) : L(cfg.readyCloudStatus);
        return { text, showBar: false, done: true, muted: false, low: false, pulse };
      }
      return { text: L(cfg.needStatus), showBar: false, done: false, muted: false, low: false, pulse };
    }
    return { text: L(cfg.hint), showBar: false, done: false, muted: false, low: false, pulse };
  }

  _syncStatus(pulse = false) {
    const view = this._statusView(pulse);
    if (view && this.hud?.jobStatus) this.hud.jobStatus(view);
  }

  _show() {
    const t = this.target;
    this.hud.job(t ? t.name : null, t ? t.spot : '', this.count, this.errand, this.seals);
    if (t) this._syncStatus(false);
    this._acc = 1;
  }

  /** The next pad to carry a parcel to, having just been at `from` (or starting out at `pos`). */
  _pick(from, pos, prev = null) {
    let c = this.pads.filter((p) => p !== from);
    if (!c.length) return from;
    // not straight back where the one before came from, if there is a choice
    if (c.length > 1 && prev && prev !== from) { const fresh = c.filter((p) => p !== prev); if (fresh.length) c = fresh; }
    const o = from ? from.pos : pos;
    const d = (p) => Math.hypot(p.pos.x - o.x, p.pos.z - o.z);
    const any = (list) => list[Math.floor(Math.random() * list.length)];
    if (from) {
      const hop = c.filter((p) => p.town === from.town && d(p) >= COURIER.HOP);
      const away = c.filter((p) => p.town !== from.town && d(p) >= COURIER.GOOD);
      if (hop.length >= 2 && (!away.length || (this.hops < COURIER.HOPS && Math.random() < 0.5))) { this.hops++; return any(hop); }
      this.hops = 0;
      if (away.length) return any(away);
    }
    const farthest = Math.max(...c.map(d));
    const good = c.filter((p) => d(p) >= Math.min(farthest, COURIER.GOOD));
    return any(good) || c[0];
  }

  /** Synthesise a soft crystalline water-drop duet when cloud dew or waterfall mist is gathered. */
  _playGatherChime(isWaterfall) {
    const sound = this.game?.sound;
    if (!sound?.ctx || sound.muted || !sound.master) return;
    try {
      const ctx = sound.ctx;
      const t0 = ctx.currentTime + 0.01;
      const notes = isWaterfall ? [523.25, 659.25, 783.99] : [659.25, 880.0, 1046.5];
      notes.forEach((freq, i) => {
        const t = t0 + i * 0.065;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, t);
        o.frequency.exponentialRampToValueAtTime(freq * 1.015, t + 0.22);
        const amp = i === notes.length - 1 ? 0.085 : 0.055;
        const dur = i === notes.length - 1 ? 1.4 : 0.7;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
        o.connect(g);
        g.connect(sound.master);
        if (sound.rev) g.connect(sound.rev);
        o.start(t);
        o.stop(t + dur + 0.05);
      });
    } catch { /* audio optional */ }
  }

  /** Synthesise a warm shimmering golden-seal cadence layered gently after sound.deliver(). */
  _playSealChime() {
    const sound = this.game?.sound;
    if (!sound?.ctx || sound.muted || !sound.master) return;
    try {
      const ctx = sound.ctx;
      const t0 = ctx.currentTime + 0.48;
      const chord = [587.33, 880.0, 1174.66, 1479.98];
      chord.forEach((freq, i) => {
        const t = t0 + i * 0.07;
        const last = i === chord.length - 1;
        for (const [mul, amp, dur] of [[1, last ? 0.095 : 0.055, last ? 2.4 : 1.15], [2.76, 0.018, 0.7]]) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = freq * mul;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(amp, t + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
          o.connect(g);
          g.connect(sound.master);
          if (sound.rev) g.connect(sound.rev);
          o.start(t);
          o.stop(t + dur + 0.05);
        }
      });
    } catch { /* audio optional */ }
  }

  /** Trigger completion of a gather errand (cloud dew or waterfall mist). */
  _completeGather(source = 'cloud') {
    const e = this.errand;
    if (!e || e.type !== 'gather' || e.gathered) return false;
    e.gathered = true;
    e.gatherSource = source === 'waterfall' ? 'waterfall' : 'cloud';
    const g = this.game, f = g.flight, t = this.target;
    const cfg = ERRAND_TYPES.gather;
    const col = e.gatherSource === 'waterfall' ? FALL_COL : CLOUD_COL;

    // Gentle sparkle & petal feedback around the broom
    if (g.fx) {
      const lit = 0.35 + 0.65 * (g.rider?.sunVis ?? 1);
      twinkle(g.fx, f.pos.x, f.pos.y + 0.5, f.pos.z, 30, col, 4.0, f.vel.x * 0.35, f.vel.y * 0.25 + 1.0, f.vel.z * 0.35, 1.15);
      twinkle(g.fx, f.pos.x, f.pos.y + 0.6, f.pos.z, 14, GOLD, 2.8, f.vel.x * 0.3, f.vel.y * 0.2 + 0.8, f.vel.z * 0.3, 0.95);
      g.fx.burst?.(f.pos.x, f.pos.y + 0.4, f.pos.z, 18, 0.65, lit, 3.8);
    }
    this._playGatherChime(e.gatherSource === 'waterfall');
    const toastMsg = e.gatherSource === 'waterfall' ? cfg.gatheredWaterfallToast : cfg.gatheredCloudToast;
    g.toast?.(L(toastMsg, { name: tr(t?.name || '') }));
    this._syncStatus(true);
    return true;
  }

  /** Mark a fragile parcel as gently jostled (never fails delivery). */
  _markBumped() {
    const e = this.errand;
    if (!e || e.type !== 'fragile') return false;
    e.bumps++;
    if (!e.intact) return false;
    e.intact = false;
    this.game?.toast?.(L(ERRAND_TYPES.fragile.bumpedToast));
    this._syncStatus(true);
    return true;
  }

  /** Format a gentle reminder of the current errand for rest-stop cards. */
  _restHint() {
    const e = this.errand;
    if (!e) return '';
    if (e.type === 'warm') {
      return e.cooled ? L(UI_COPY.restWarmCooled) : L(UI_COPY.restWarmLeft, { sec: Math.ceil(e.warmLeft) });
    }
    if (e.type === 'fragile') {
      return e.intact ? L(UI_COPY.restFragileOk) : L(UI_COPY.restFragileBump);
    }
    if (e.type === 'gather') {
      return e.gathered ? L(UI_COPY.restGatherOk) : L(UI_COPY.restGatherNeed);
    }
    return '';
  }

  /** Evaluate errand completion on delivery and build celebration copy. */
  _evaluateDelivery(errand) {
    const e = errand || createErrand('letter', null, this.target, 0);
    const cfg = ERRAND_TYPES[e.type] || ERRAND_TYPES.letter;
    if (e.type === 'warm') {
      if (!e.cooled && e.warmLeft > 0) {
        return {
          seal: true,
          sealLabel: L(UI_COPY.sealBadgeFmt, { title: L(cfg.sealTitle) }),
          note: L(cfg.sealEval),
        };
      }
      return { seal: false, sealLabel: '', note: L(cfg.cooledEval) };
    }
    if (e.type === 'fragile') {
      if (e.intact) {
        return {
          seal: true,
          sealLabel: L(UI_COPY.sealBadgeFmt, { title: L(cfg.sealTitle) }),
          note: L(cfg.sealEval),
        };
      }
      return { seal: false, sealLabel: '', note: L(cfg.bumpedEval) };
    }
    if (e.type === 'gather') {
      if (e.gathered) {
        const isFall = e.gatherSource === 'waterfall';
        return {
          seal: true,
          sealLabel: L(UI_COPY.sealBadgeFmt, { title: L(isFall ? cfg.sealTitleWaterfall : cfg.sealTitle) }),
          note: L(isFall ? cfg.sealEvalWaterfall : cfg.sealEvalCloud),
        };
      }
      return { seal: false, sealLabel: '', note: L(cfg.missedEval) };
    }
    return { seal: false, sealLabel: '', note: L(cfg.deliveredNote) };
  }

  /** Extra golden-seal starburst and petal crown over the pad. */
  _celebrateSeal(pad, lit) {
    const fx = this.game?.fx;
    if (!fx) return;
    const x = pad.pos.x, y = pad.pos.y, z = pad.pos.z;
    twinkle(fx, x, y + 2.4, z, 42, GOLD, 5.6, 0, 2.2, 0, 1.55);
    twinkle(fx, x, y + 1.8, z, 22, PALE, 4.0, 0, 1.4, 0, 1.3);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      mote(fx, x + Math.cos(a) * 1.1, y + 1.5, z + Math.sin(a) * 1.1,
        Math.cos(a) * 4.4, 2.6 + (i % 3) * 0.6, Math.sin(a) * 4.4,
        i % 2 === 0 ? GOLD : PETAL, 1.25, 0.34);
    }
    fx.burst?.(x, y + 2.0, z, 36, 0.92, lit, 5.5);
  }

  /** Boots on a pad. @returns true if that was the parcel's. */
  arrive(pad) {
    const g = this.game, f = g.flight;
    if (pad !== this.target) {
      // a rest stop: a breather for the broom, and a reminder of where she is bound
      f.gust = Math.min(1, f.gust + COURIER.REST_GUST);
      const t = this.target;
      let sub = t
        ? say('the parcel is for {name} · {dist}', { name: tr(t.name), dist: far(Math.hypot(t.pos.x - pad.pos.x, t.pos.z - pad.pos.z)) })
        : '';
      const hint = this._restHint();
      if (sub && hint) sub += ` · ${hint}`;
      this.hud.card(say('rest stop'), tr(pad.name), sub, 3.6);
      return false;
    }

    this.count++;
    this._writeStore('deliveries.v1', this.count);
    const finished = this.errand;
    const result = this._evaluateDelivery(finished);
    if (result.seal) {
      this.seals++;
      this._writeStore('seals.v1', this.seals);
      this.hud.seals?.(this.seals, true);
    }

    f.gust = 1;
    g.sound?.deliver?.(this.count);
    if (result.seal) this._playSealChime();

    // gold and petals over the pad
    const lit = 0.3 + 0.7 * (g.rider?.sunVis ?? 1);
    if (g.fx) {
      twinkle(g.fx, pad.pos.x, pad.pos.y + 1.6, pad.pos.z, 46, GOLD, 4.2, 0, 1.2, 0, 1.3);
      twinkle(g.fx, pad.pos.x, pad.pos.y + 1.2, pad.pos.z, 18, PETAL, 3, 0, 0.8, 0, 1.1);
      g.fx.burst?.(pad.pos.x, pad.pos.y + 1.4, pad.pos.z, 46, 0.86, lit, 4.5);
      g.fx.burst?.(pad.pos.x, pad.pos.y + 1.4, pad.pos.z, 24, 0.2, lit, 3.5);
      if (result.seal) this._celebrateSeal(pad, lit);
    }

    const story = storyForPad(pad, this.count);
    this.lastStory = story;
    if (finished?.type) this.lastType = finished.type;

    const prev = this.last;
    this.last = pad;
    this.target = this._pick(pad, pad.pos, prev);
    const nextErrand = this._assignErrand(pad, this.target);
    const t = this.target;
    const kicker = result.seal ? L(UI_COPY.cardDeliveredSeal) : L(UI_COPY.cardDelivered);
    const sub = t && t !== pad
      ? L(UI_COPY.parcelNext, {
        n: this.count,
        badge: nextErrand ? nextErrand.badge : '',
        name: tr(t.name),
        dist: far(Math.hypot(t.pos.x - pad.pos.x, t.pos.z - pad.pos.z)),
      })
      : L(UI_COPY.parcelOnly, { n: this.count });

    this.hud.card(kicker, tr(pad.name), sub, result.seal ? 5.8 : 5.2, {
      seal: result.seal,
      sealLabel: result.sealLabel,
      note: result.note,
      story,
    });
    this._show();
    return true;
  }

  /** Step live errand monitors every frame, and update compass / HUD readout ~10 Hz. */
  update(dt) {
    const t = this.target;
    if (!t) return;
    if (!this.errand) this._assignErrand(this.last, t);

    const g = this.game, f = g.flight, e = this.errand;
    const landing = g.gameplay?.landing;
    const playing = g.state === 'play' && !g.walk?.active && !g.photoMode;

    if (playing && !this._wasPlay) this._grace = Math.max(this._grace, COURIER.GRACE);
    this._wasPlay = playing;

    if (playing && e) {
      const landingBusy = !!landing?.busy;
      if (this._grace > 0 && !landingBusy) this._grace = Math.max(0, this._grace - dt);

      if (e.type === 'warm' && !e.cooled) {
        if (!landingBusy) e.warmStarted = true;
        // Pause timer while standing/mounting on a pad or already on final approach into the target pad
        const onTargetApproach = landingBusy && landing.pad === t;
        const perched = landing && (landing.state === 'landed' || landing.state === 'dismount' || landing.state === 'mount');
        if (e.warmStarted && !perched && !onTargetApproach) {
          e.warmLeft = Math.max(0, e.warmLeft - dt);
          if (e.warmLeft <= 0) {
            e.cooled = true;
            g.toast?.(L(ERRAND_TYPES.warm.cooledToast));
            this._syncStatus(true);
          }
        }
      } else if (e.type === 'fragile' && e.intact) {
        if (this._grace <= 0 && !landingBusy && !f.auto) {
          if ((f.bump || 0) > COURIER.BUMP_LIMIT || (f.touchdown || 0) > COURIER.SLAM_LIMIT) {
            this._markBumped();
          }
        }
      } else if (e.type === 'gather' && !e.gathered) {
        if (!landingBusy) {
          if ((f.waterfallBurst || 0) > 0) {
            this._completeGather('waterfall');
          } else if ((f.cloudInside || 0) > COURIER.CLOUD_IN || (f.cloudSkim || 0) > COURIER.CLOUD_SKIM) {
            this._completeGather('cloud');
          }
        }
      }
    }

    this._acc += dt;
    if (this._acc < 0.1) return;
    this._acc = 0;
    const dx = t.pos.x - f.pos.x, dz = t.pos.z - f.pos.z;
    this.hud.jobAt(Math.hypot(dx, dz), Math.atan2(dx, -dz) - f.yaw);
    this._syncStatus(false);
  }

  // ------------------------------------------------------------------------------- debug hooks (PW.courier.*)
  /** Read-only snapshot of courier & active errand state. */
  state() {
    const f = this.game?.flight, t = this.target, e = this.errand;
    const dist = t && f ? Math.hypot(t.pos.x - f.pos.x, t.pos.z - f.pos.z) : null;
    return {
      count: this.count,
      seals: this.seals,
      lastType: this.lastType,
      lastStory: this.lastStory,
      target: t ? { id: t.id, name: t.name, label: tr(t.name), spot: t.spot, town: t.town, dist: dist !== null ? +dist.toFixed(1) : null } : null,
      from: this.last ? { id: this.last.id, name: this.last.name, town: this.last.town } : null,
      errand: e ? {
        type: e.type,
        badge: e.badge,
        item: e.item,
        hasSeal: e.hasSeal,
        warmTotal: e.warmTotal,
        warmLeft: +e.warmLeft.toFixed(2),
        warmStarted: e.warmStarted,
        cooled: e.cooled,
        intact: e.intact,
        bumps: e.bumps,
        gathered: e.gathered,
        gatherSource: e.gatherSource,
      } : null,
    };
  }

  getStatus() { return this.state(); }

  /** Switch the active errand type ('letter' | 'warm' | 'fragile' | 'gather') for testing. */
  setType(type) {
    if (!ERRAND_TYPES[type]) return { ok: false, why: `unknown type: ${type}`, types: Object.keys(ERRAND_TYPES) };
    if (!this.target && this.pads.length) this.target = this._pick(null, this.game.flight.pos);
    if (!this.target) return { ok: false, why: 'no target pad' };
    this._assignErrand(this.last, this.target, type);
    this._show();
    return { ok: true, ...this.state() };
  }

  /** Retarget the active parcel to another pad (by id, English name, or translated name) with optional type. */
  setTarget(idOrName, type = null) {
    const pad = this.pads.find((p) => p.id === idOrName || p.name === idOrName || tr(p.name) === idOrName);
    if (!pad) return { ok: false, why: `pad not found: ${idOrName}` };
    this.target = pad;
    this._assignErrand(this.last, pad, type);
    this._show();
    return { ok: true, ...this.state() };
  }

  /** Debug trigger: mark a gather errand as collected ('cloud' or 'waterfall'). */
  triggerGather(source = 'cloud') {
    const ok = this._completeGather(source);
    return { ok, ...this.state() };
  }

  /** Debug trigger: simulate a bump on a fragile errand. */
  triggerBump() {
    const ok = this._markBumped();
    return { ok, ...this.state() };
  }

  /** Debug trigger: expire warmth on a warm errand. */
  expireWarm() {
    const e = this.errand;
    if (!e || e.type !== 'warm') return { ok: false, ...this.state() };
    e.warmStarted = true;
    e.warmLeft = 0;
    if (!e.cooled) {
      e.cooled = true;
      this.game?.toast?.(L(ERRAND_TYPES.warm.cooledToast));
    }
    this._syncStatus(true);
    return { ok: true, ...this.state() };
  }

  /** Debug trigger: deliver directly to the current target pad. */
  deliverNow() {
    if (!this.target) return { ok: false, why: 'no target pad' };
    const delivered = this.arrive(this.target);
    return { ok: delivered, ...this.state() };
  }
}
