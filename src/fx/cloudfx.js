// What flying through a local cloud leaves behind the broom: mist that condenses out of the wake's
// two cores and is wound up with it, and a burst of the same as the broom breaks into or out of a
// cloud. All of it is the regular sprite puffs (fx/particles.js), moved by the regular wind and wake
// (fx/windfx.js): this only decides where and when to put them. CloudVolume.inside is the one thing
// that drives it, so the mist and the white-out cannot drift apart.
import { SPR } from './particles.js';

const MAX = 260;                 // cloud puffs alive at once; past this nothing more is emitted
const NEAR = 10;                 // the wake stations, nearest first, that mist comes off
const COOL = [0.96, 0.99, 1.04]; // bright snowy-white mist matching the sunlit Ghibli cumulus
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
    const inside = Math.max(this.clouds.inside || 0, this.clouds.riderInside || 0);
    const skim = this.clouds.skim || 0;
    const carry = this.clouds.carry || 0;
    const was = this.prev;
    this.prev = inside;

    // breaking in or out: a shell of fluffy cloud mist round the broom, thrown outward and caught by the wake
    const isIn = this.wasIn;
    const inBurst = !isIn && inside >= 0.42, outBurst = isIn && inside <= 0.30;
    if ((inBurst || outBurst) && this.cool <= 0) {
      this.wasIn = inBurst;
      this.cool = 0.35;
      this.bursts++;
      const n = 28 + (Math.random() * 18 | 0), p = flight.pos;
      for (let i = 0; i < n && this.count < MAX; i++) {
        // a point on the sphere, pushed out to somewhere in the shell
        const u = Math.random() * 2 - 1, a = Math.random() * 6.2831853, s = Math.sqrt(1 - u * u), r = rand(2.5, 7.5), k = rand(2.2, 5.8) / r;
        this._puff(time, p.x + s * Math.cos(a) * r, p.y + u * r, p.z + s * Math.sin(a) * r,
          flight.vel.x * 0.36 + s * Math.cos(a) * k * r, flight.vel.y * 0.36 + u * k * r, flight.vel.z * 0.36 + s * Math.sin(a) * k * r,
          { ...this._tint(), alpha: rand(0.24, 0.48), size: rand(0.9, 2.2), grow: rand(1.9, 2.9), life: rand(1.0, 1.9), drag: 1.35, wind: 0.35, wake: 0.85 });
      }
    }

    // Drive twin-core wisp emission when inside a cloud, skimming a cloud top, or carrying mist out into clear sky
    const drive = Math.max(inside, skim * 0.9, carry * 0.78);
    if (drive <= 0.14 || this.count >= MAX) { this.acc = 0; return; }

    // Mist winds off BOTH counter-rotating wake cores, leaving lush braided white cloud ribbons behind the broom
    this.acc += (34 + 28 * flight.boosting) * drive * dt;
    let k = Math.min(this.acc | 0, MAX - this.count);
    this.acc -= k;
    for (; k > 0; k--) {
      const strength = this.clouds.trailB;
      let r = -1;
      for (let tries = 0; tries < 3 && r < 0; tries++) {
        const q = Math.random() * NEAR | 0;
        if (q < this.clouds.trailN && strength && strength[q * 4] > 0.04) r = q;
      }
      if (r < 0) {
        const p = flight.pos;
        const side = Math.random() < 0.5 ? -1 : 1;
        const sx = Math.cos(flight.yaw) * side * 1.1, sz = Math.sin(flight.yaw) * side * 1.1;
        this._puff(time, p.x + sx + rand(-0.6, 0.6), p.y + rand(-0.4, 0.4), p.z + sz + rand(-0.6, 0.6),
          flight.vel.x * 0.42 + rand(-1.6, 1.6), flight.vel.y * 0.42 + rand(-1.1, 1.1), flight.vel.z * 0.42 + rand(-1.6, 1.6),
          { ...this._tint(), alpha: rand(0.30, 0.58) * drive, size: rand(2.0, 4.8), grow: rand(1.6, 2.3), life: rand(2.2, 3.8), drag: 1.1, wind: 0.65, wake: 1.0 });
        continue;
      }
      const side = (k & 1) ? 1 : -1;
      const c = this.vortex.core(r, side, this._c);
      this._puff(time, c.x + rand(-0.8, 0.8), c.y + rand(-0.6, 0.6), c.z + rand(-0.8, 0.8),
        flight.vel.x * 0.46 + rand(-1.6, 1.6), flight.vel.y * 0.46 + rand(-1.2, 1.2), flight.vel.z * 0.46 + rand(-1.6, 1.6),
        {
          ...this._tint(),
          alpha: rand(0.32, 0.62) * (0.58 + 0.42 * drive), size: rand(2.2, 5.4), grow: rand(1.5, 2.2), life: rand(2.6, 4.6), drag: 1.1, wind: 0.7, wake: 1.0,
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
