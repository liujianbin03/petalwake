// Errands: landing on the town's pads, carrying parcels between them, and a trick.
//
// Everything to do with pads hangs off game.town - { pads, heightAt(x, z) }, see world/town.js -
// and is asleep while that has no pads: no beacons, nothing on the HUD, nothing in the flight
// model. The town may be assigned, swapped or grow more pads at any time; it is looked at afresh
// every step. ?padtest stands three plain towers and a shed up as well (padtest.js).
//
// main.js makes one of these and calls update() once a step, before the flight model moves.
// Debug hooks (on the game object, window.PW): land(padId?), takeoff(), kickflip(), padsNear().
import { buildPadTest } from './padtest.js';
import { assetUrl } from '../core/asset-url.js';
import { Beacons } from './beacons.js';
import { Landing, LAND } from './landing.js';
import { Courier } from './courier.js';
import { Kickflip } from './tricks.js';
import { Hud } from './hud.js';
import { Charms } from './charms.js';
import { FlowChain } from './flow.js';
import { WindTrials } from './trials.js';
import { t, tr } from '../i18n/index.js';

/** localStorage, where there is one (private windows and embeds may refuse). */
class Store {
  get(key, fallback) {
    try { const v = localStorage.getItem(`petalwake.${key}`); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
  }
  set(key, value) {
    try { localStorage.setItem(`petalwake.${key}`, JSON.stringify(value)); } catch { /* it lasts the visit */ }
  }
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Gameplay {
  constructor(game) {
    this.game = game;
    this.params = new URLSearchParams(location.search);
    this.debug = this.params.has('debug');
    this.store = new Store();
    this.hud = new Hud();
    this.fixture = this.params.has('padtest') ? buildPadTest(game.terrain) : null;
    if (this.fixture) game.world.add(this.fixture.group);
    this.town = undefined;        // game.town as last looked at, and how many pads it had
    this.nPads = -1;
    this.pads = [];               // every pad there is
    this.open = [];               // ...and those that can actually be flown on to (landing.way)
    this.beacons = null;
    this.zone = null;             // the pad that can be landed on right now
    this.hush = 0;                // seconds before a pad just left lights up again
    this.playing = false;
    this.intro = -1;
    this.courier = new Courier(game, this.store, this.hud);
    this.trick = new Kickflip(game, this.store, this.hud);
    this.charms = new Charms(game, this.store);
    this.flow = new FlowChain(game);
    this.trials = new WindTrials(game, this.store);
    game.places?.journal?.refresh?.();
    this.landing = new Landing(game, {
      touch: (pad) => this.courier.arrive(pad),
      leave: () => { this.hush = 2.4; },
      broke: () => { this.hush = 1.2; },
    });
    if (this.trick.unlocked) this.hud.hint('flip', t('hint.flip'));

    game.land = (id) => this.land(id);
    game.takeoff = () => this.landing.takeoff();
    game.kickflip = () => this.trick.start(true);
    game.padsNear = () => this.padsNear();
    this._bind();
    this._loadStand();
  }

  /** The standing rider, if the file is there (she sets the broom down and stays on it otherwise). */
  async _loadStand() {
    const base = './assets/models', name = this.params.get('stand') || 'rider_stand';
    try {
      // asking for a file that is not there writes an error to the console: where the server
      // lists its folders (the dev server does), look before asking
      const path = `${base}/${name}.glb`;
      if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && assetUrl(path) === path) {
        const list = await fetch(`${base}/`).then((r) => (r.ok ? r.text() : '')).catch(() => '');
        if (list && !list.includes(`${name}.glb`)) return;
      }
      await this.game.rider.loadStand(base, name);
    } catch { /* no standing model */ }
  }

  /** game.town has changed: its buildings become solid, its pads come alive. */
  _bind() {
    const g = this.game, f = g.flight, town = g.town || null, fix = this.fixture;
    const real = town && Array.isArray(town.pads) ? town.pads : [];
    this.town = town;
    this.nPads = real.length;
    this.pads = fix ? [...real, ...fix.pads] : real.slice();

    // what the broom (and the camera) cannot fly through
    let solid = town && typeof town.heightAt === 'function' ? town : null;
    if (fix) solid = solid ? { heightAt: (x, z) => Math.max(town.heightAt(x, z), fix.heightAt(x, z)) } : fix;
    if (solid && (fix || !f.solid || f.solid === this._solid)) f.solid = this._solid = solid;
    // ...and what petals, dust and spray come down on: roofs as well as the land
    const env = g.fx.env;
    if (f.solid && !env._land) {
      env._land = env.surface;
      env.surface = (x, z) => { const h = env._land(x, z), S = f.solid; if (!S) return h; const s = S.heightAt(x, z); return s > h ? s : h; };
    }

    // a pad with something built across every way in is left out of it all (see landing.way)
    this.landing.forget();
    this.open = this.pads.filter((p) => this.landing.way(p));

    if (this.beacons) { g.pipeline.overlay.remove(this.beacons.group); this.beacons.dispose(); this.beacons = null; }
    if (this.open.length) {
      this.beacons = new Beacons(this.open);
      g.pipeline.overlay.add(this.beacons.group);
      this.hud.hint('land', t('hint.land'));
    }
    if (this.landing.busy && !this.open.includes(this.landing.pad)) this.landing.abort();
    this.zone = null;
    this.courier.setPads(this.open);
  }

  /** The landing zone: the nearest pad within reach (with a little stickiness, so two do not flicker). */
  _zone() {
    const f = this.game.flight, L = this.landing;
    if (L.busy) return L.state === 'approach' || L.state === 'settle' ? L.pad : null;
    if (this.hush > 0) return null;
    let best = null, bd = Infinity;
    for (const p of this.open) {
      const d = Math.hypot(p.pos.x - f.pos.x, p.pos.y - f.pos.y, p.pos.z - f.pos.z) - (p === this.zone ? 6 : 0);
      if (d < LAND.RANGE && d < bd) { bd = d; best = p; }
    }
    return best;
  }

  _prompt(play) {
    const L = this.landing;
    let html = null;
    if (play) {
      if (L.state === 'landed') html = t('prompt.takeoff');
      else if (L.state === 'approach' || L.state === 'settle') html = t('prompt.coming', { name: esc(tr(L.pad.name)) }) + t('prompt.breaksOff');
      else if (L.state === 'fly' && this.zone) html = t('prompt.land', { name: esc(tr(this.zone.name)) });
    }
    this.hud.prompt(html);
  }

  /** Once a step, before the flight model moves. */
  update(dt, ctl, { split = false } = {}) {
    const g = this.game, f = g.flight, L = this.landing;
    const town = g.town || null;
    if (town !== this.town || (town && Array.isArray(town.pads) ? town.pads.length : 0) !== this.nPads) this._bind();

    // keys are drained every step and acted on only while she is being flown (walk mode owns Space)
    const walking = !!g.walk?.active;
    const play = g.state === 'play' && !walking, inp = g.input;
    const tapLand = play ? (inp.take('Space2') || inp.take('KeyE')) : false;
    const tapSpace = play ? inp.take('Space') : false;
    const tapQ = play ? inp.take('KeyQ') : false;
    // Always drain KeyR each step; active Gale-Whistle triggers before flight.update() so its surge applies this frame
    this.charms.stepInput();

    // the trick and the landing each pose the seated rider from a clean slate
    const seat = g.rider.seat;
    seat.hop = 0; seat.sy = 1; seat.flip = 0; seat.calm = 0;
    if (play && tapQ && this.trick.start()) {
      g.windrings?.triggerSonic?.(f.pos, f.fwd, { baseScale: 0.75, growScale: 4.8, dur: 0.42, driftSpeed: f.speed * 0.3 });
    }
    this.trick.update(dt);

    L.update(dt, ctl);
    if (this.hush > 0) this.hush -= dt;
    if (this.open.length) {
      this.zone = play || this.debug ? this._zone() : null;
      if (play) {
        if (L.state === 'fly' && tapLand && this.zone) L.begin(this.zone);
        else if (L.landed && (tapSpace || tapLand)) L.takeoff();
        // the first job is announced once she is under way
        if (!this.playing) { this.playing = true; this.intro = 2.4; }
        if (this.intro > 0 && (this.intro -= dt) <= 0 && this.courier.target && !L.busy) {
          this.hud.card(t('a parcel for'), tr(this.courier.target.name), t('follow the gold light · Space twice by a pad to land'), 5);
        }
      }
      this.beacons.update(dt, f.pos, this.zone, this.courier.target, L.pad);
      this._prompt(play);
    } else this.hud.prompt(null);
    this.hud.update(dt);

    if (!split) {
      this.postFlight(dt);
      this.postWorld(dt);
    }
  }

  /**
   * Post-flight phase (after flight, rider, camera & clouds update, right before fx.update / ribbons):
   * reads same-frame pulses (waterfallBurst, touchdown, bump, cloudInside/cloudSkim, walk/landing state),
   * updates courier monitors, charms (including ferrylight over rider lighting), and flow ribbons/particles.
   */
  postFlight(dt) {
    if (this.open.length) this.courier.update(dt);
    this.charms.update(dt, { inputHandled: true });
    this.flow.update(dt);
  }

  /**
   * Post-world phase (after windrings.update & onRingPass):
   * steps WindTrials timer/ghost on the exact ring-pass frame and syncs escort gull buffers after bird scatter.
   */
  postWorld(dt) {
    this.trials.update(dt);
    this.charms.syncEscort();
  }

  // ------------------------------------------------------------------------------- debug hooks
  /** Land on a pad (by id or name; the landing zone, or else the nearest, if none is given). */
  land(id) {
    const f = this.game.flight, L = this.landing;
    const d = (p) => Math.hypot(p.pos.x - f.pos.x, p.pos.y - f.pos.y, p.pos.z - f.pos.z);
    let pad = id ? this.pads.find((p) => p.id === id || p.name === id) : this.zone;
    if (!pad && !id) pad = [...this.open].sort((a, b) => d(a) - d(b))[0];
    if (!pad) return { ok: false, why: 'no such pad' };
    if (L.busy) return { ok: false, why: `busy (${L.state})` };
    if (!L.begin(pad)) return { ok: false, why: 'no clear way in' };
    const P = L.path;
    return { ok: true, pad: pad.id, dist: +d(pad).toFixed(1), path: +P.len.toFixed(1), final: P.final, lift: +P.lift.toFixed(2), bad: +P.bad.toFixed(2), own: L.way(pad).own };
  }

  /** Every pad, nearest first. */
  padsNear() {
    const f = this.game.flight;
    return this.pads.map((p) => {
      const dist = Math.hypot(p.pos.x - f.pos.x, p.pos.y - f.pos.y, p.pos.z - f.pos.z);
      return { id: p.id, name: p.name, town: p.town, dist: +dist.toFixed(1), open: this.open.includes(p), inRange: dist < LAND.RANGE, zone: p === this.zone, target: p === this.courier.target };
    }).sort((a, b) => a.dist - b.dist);
  }
}
