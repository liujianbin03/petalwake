// What flying through a local cloud leaves behind the broom: mist that condenses out of the wake's
// two cores and is wound up with it, and a burst of the same as the broom breaks into or out of a
// cloud. All of it is the regular sprite puffs (fx/particles.js), moved by the regular wind and wake
// (fx/windfx.js): this only decides where and when to put them. CloudVolume.inside is the one thing
// that drives it, so the mist and the white-out cannot drift apart.
import { SPR } from './particles.js';

const MAX = 180;                 // cloud puffs alive at once; past this nothing more is emitted
const NEAR = 6;                  // the wake stations, nearest first, that mist comes off
const COOL = [0.78, 0.84, 0.92]; // linear colour of the mist
const rand = (a, b) => a + Math.random() * (b - a);

export class CloudFX {
  constructor(clouds, vortex, sprites) {
    this.clouds = clouds;
    this.vortex = vortex;
    this.sprites = sprites;
    this.count = 0;              // cloud puffs alive right now
    this.acc = 0;                // the share of a puff carried over between steps
    this.prev = 0;               // inside, as it was last step
    this.wasIn = false;          // has broken into a cloud since it last broke out
    this.cool = 0;               // seconds left before another burst may go
    this.until = [];             // when each puff alive now is due to die (game time)
    this.bursts = 0;             // bursts so far (checks)
    this._c = { x: 0, y: 0, z: 0 };
  }

  /** Once a step, after CloudVolume.update. */
  update(dt, time, flight) {
    this.cool = Math.max(0, this.cool - dt);
    // the puffs whose time has come
    const until = this.until;
    let n = 0;
    for (let i = 0; i < until.length; i++) if (until[i] > time) until[n++] = until[i];
    until.length = n;
    this.count = n;
    const inside = this.clouds.inside;
    const was = this.prev;
    this.prev = inside;

    // breaking in or out: a shell of mist round the broom, thrown outward and gone in a second
    const isIn = this.wasIn;
    const inBurst = !isIn && inside >= 0.45, outBurst = isIn && inside <= 0.35;
    if ((inBurst || outBurst) && this.cool <= 0) {
      this.wasIn = inBurst;
      this.cool = 0.4;
      this.bursts++;
      const n = 24 + (Math.random() * 16 | 0), p = flight.pos;
      for (let i = 0; i < n && this.count < MAX; i++) {
        // a point on the sphere, pushed out to somewhere in the shell
        const u = Math.random() * 2 - 1, a = Math.random() * 6.2831853, s = Math.sqrt(1 - u * u), r = rand(3, 8), k = rand(2, 5) / r;
        this._puff(time, p.x + s * Math.cos(a) * r, p.y + u * r, p.z + s * Math.sin(a) * r,
          flight.vel.x * 0.3 + s * Math.cos(a) * k * r, flight.vel.y * 0.3 + u * k * r, flight.vel.z * 0.3 + s * Math.sin(a) * k * r,
          { ...this._tint(), alpha: rand(0.16, 0.36), size: rand(0.6, 1.6), grow: rand(2.0, 3.0), life: rand(0.8, 1.6), drag: 1.5, wind: 0.3, wake: 0.6 });
      }
    }
    if (inside <= 0.15 || this.count >= MAX) { this.acc = 0; return; }

    // in cloud: mist keeps coming off the wake's cores, and the wake carries it away
    this.acc += (22 + 20 * flight.boosting) * inside * dt;
    let k = Math.min(this.acc | 0, MAX - this.count);
    this.acc -= k;
    for (; k > 0; k--) {
      const strength = this.clouds.trailB;
      let r = -1;
      for (let tries = 0; tries < 3 && r < 0; tries++) {               // only stations that exist and still pull
        const q = Math.random() * NEAR | 0;
        if (q < this.clouds.trailN && strength[q * 4] > 0.05) r = q;
      }
      if (r < 0) { this.acc = 0; break; }
      const c = this.vortex.core(r, Math.random() < 0.5 ? -1 : 1, this._c);
      this._puff(time, c.x + rand(-0.6, 0.6), c.y + rand(-0.6, 0.6), c.z + rand(-0.6, 0.6),
        flight.vel.x * 0.5 + rand(-1.5, 1.5), flight.vel.y * 0.5 + rand(-1.5, 1.5), flight.vel.z * 0.5 + rand(-1.5, 1.5),
        {
          ...this._tint(),
          // (the sprites thin out by 40 % in cloud, fx/particles.js, so these start out denser)
          alpha: rand(0.16, 0.42), size: rand(1.2, 4.0), grow: rand(1.5, 2.0), life: rand(2.0, 4.0), drag: 1.2, wind: 0.7, wake: 1.0,
        });
    }
  }

  /** Cool white, some puffs a touch whiter and some brighter than others. */
  _tint() {
    const v = rand(0.9, 1.35), w = Math.random() * 0.5;
    return { r: (COOL[0] + (1 - COOL[0]) * w) * v, g: (COOL[1] + (1 - COOL[1]) * w) * v, b: (COOL[2] + (1 - COOL[2]) * w) * v };
  }

  _puff(time, x, y, z, vx, vy, vz, o) {
    if (this.sprites.spawn(x, y, z, vx, vy, vz, { type: SPR.PUFF, ...o }) >= 0) {
      this.until.push(time + o.life);
      this.count++;
    }
  }
}
