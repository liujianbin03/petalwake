// Ground Perch & Scenic Orbit Mode (press G or click the toolbar button):
//   - Smoothly lands onto rider_stand.glb anywhere over land, towns, beaches, piers or rooftops.
//   - No walking: she stands quietly in the living world while you freely drag the mouse (or touch)
//     to orbit 360 deg and scroll to zoom in/out to enjoy the scenery.
//   - Press G (or click Take Off) to leap back onto the broom and resume flight.
import * as THREE from 'three';
import { SPEEDS } from './flight.js';
import { puff, dustRing, PALE, GOLD } from '../game/sparks.js';

const EYE_OFFSET = 1.38;     // m height of flight.pos above boots (matches standing centre / lantern height)
const MIN_DIST = 2.2;        // m closest zoom
const MAX_DIST = 18.0;       // m widest scenic pullback
const MIN_PITCH = -0.52;     // rad (~-30 deg upward sky gaze)
const MAX_PITCH = 1.28;      // rad (~+73 deg high overview)

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

export class WalkMode {
  constructor(game, { onToast, onModeChange } = {}) {
    this.game = game;
    this.onToast = onToast;
    this.onModeChange = onModeChange;

    this.state = 'fly';      // 'fly' | 'descend' | 'walk' | 'takeoff'
    this.pos = new THREE.Vector3();    // boots position on ground
    this.yaw = 0;
    this.squash = 1;         // landing squash-stretch spring
    this.squashV = 0;
    this._t = 0;
    this._descStart = new THREE.Vector3();
    this._descTarget = new THREE.Vector3();
    this._descDur = 0.45;

    // Free scenic orbit camera (smoothly damped, same drag feel as PhotoMode)
    this.camYaw = 0;
    this.camPitch = 0.18;
    this.camDist = 5.4;
    this.wantCamYaw = 0;
    this.wantCamPitch = 0.18;
    this.wantCamDist = 5.4;
    this._drag = false;
    this._lx = 0;
    this._ly = 0;
    this._pinchDist = 0;
    this._camPos = new THREE.Vector3();
    this._camTarget = new THREE.Vector3();
    this._camBlock = { cut: 1, lift: 0 };

    this.script = { step: (dt, time, flight) => this._step(dt, time, flight) };
    this._bindCameraControls();
  }

  get active() { return this.state !== 'fly'; }
  get landed() { return this.state === 'walk'; }

  _bindCameraControls() {
    const canvas = this.game.renderer.domElement;

    canvas.addEventListener('mousedown', (e) => {
      if (!this.active || this.game.photoMode) return;
      if (e.button === 0 || e.button === 2) {
        e.preventDefault();
        this._drag = true;
        this._lx = e.clientX;
        this._ly = e.clientY;
      }
    });
    window.addEventListener('mousemove', (e) => {
      if (!this._drag || !this.active || this.game.photoMode) return;
      const dx = e.clientX - this._lx;
      const dy = e.clientY - this._ly;
      this._lx = e.clientX;
      this._ly = e.clientY;
      this.wantCamYaw -= dx * 0.0058;
      this.wantCamPitch = clamp(this.wantCamPitch + dy * 0.0046, MIN_PITCH, MAX_PITCH);
    });
    window.addEventListener('mouseup', () => { this._drag = false; });
    window.addEventListener('blur', () => { this._drag = false; });

    canvas.addEventListener('wheel', (e) => {
      if (!this.active || this.game.photoMode) return;
      e.preventDefault();
      this.wantCamDist = clamp(this.wantCamDist * Math.exp(e.deltaY * 0.0011), MIN_DIST, MAX_DIST);
    }, { passive: false });

    // Touch support: single-finger orbit & two-finger pinch zoom
    canvas.addEventListener('touchstart', (e) => {
      if (!this.active || this.game.photoMode) return;
      if (e.touches.length === 1) {
        this._drag = true;
        this._lx = e.touches[0].clientX;
        this._ly = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        this._drag = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        this._pinchDist = Math.hypot(dx, dy);
      }
    }, { passive: true });
    canvas.addEventListener('touchmove', (e) => {
      if (!this.active || this.game.photoMode) return;
      if (e.touches.length === 1 && this._drag) {
        e.preventDefault();
        const dx = e.touches[0].clientX - this._lx;
        const dy = e.touches[0].clientY - this._ly;
        this._lx = e.touches[0].clientX;
        this._ly = e.touches[0].clientY;
        this.wantCamYaw -= dx * 0.0062;
        this.wantCamPitch = clamp(this.wantCamPitch + dy * 0.0050, MIN_PITCH, MAX_PITCH);
      } else if (e.touches.length === 2 && this._pinchDist > 1) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const d = Math.hypot(dx, dy);
        this.wantCamDist = clamp(this.wantCamDist * (this._pinchDist / Math.max(d, 1)), MIN_DIST, MAX_DIST);
        this._pinchDist = d;
      }
    }, { passive: false });
    canvas.addEventListener('touchend', () => { this._drag = false; this._pinchDist = 0; });
  }

  /** Ground/roof landing surface directly beneath (x, z). */
  _landingFloorAt(x, z) {
    const g = this.game;
    let h = g.terrain.heightAt(x, z);
    const sh = g.flight.solid ? g.flight.solid.heightAt(x, z) : -1e9;
    if (sh > h) h = sh;
    return h;
  }

  _setFreePointer(free) {
    const inp = this.game.input;
    if (inp) inp.allowPointerLock = !free;
    if (free && document.pointerLockElement) {
      try { document.exitPointerLock?.(); } catch {}
    }
  }

  /** Toggle between flight and ground scenic perch (triggered by G or UI button). */
  toggle() {
    if (this.game.state !== 'play' || this.game.photoMode) return false;
    if (this.state === 'walk') {
      this.startTakeoff();
      return true;
    }
    if (this.state === 'descend') {
      this.abortToFlight();
      return true;
    }
    if (this.state === 'takeoff') return false;
    return this.enter();
  }

  /** Land cleanly onto the ground below or release a rooftop landing pad into free orbit. */
  enter() {
    const g = this.game, f = g.flight, L = g.gameplay?.landing;
    if (!g.rider.standing) {
      g.rider.loadStand?.().catch(() => {});
    }

    // Already parked on a tower landing pad -> switch directly into free scenic orbit!
    if (L && L.landed) {
      const pad = L.pad;
      const fx = f.pos.x, fz = f.pos.z;
      const fy = pad ? pad.pos.y : this._landingFloorAt(fx, fz);
      L.state = 'fly';
      L.pad = null;
      g.chase.release(0.35);
      this._enterLandedImmediate(fx, fy, fz, f.yaw);
      return true;
    }
    if (L && L.busy) return false;

    // Check land / roof / beach / pier directly underneath (or slightly ahead)
    let tx = f.pos.x, tz = f.pos.z;
    let fy = this._landingFloorAt(tx, tz);
    if (fy < -0.45) {
      const probeX = tx + f.fwd.x * 8, probeZ = tz + f.fwd.z * 8;
      const ph = this._landingFloorAt(probeX, probeZ);
      if (ph >= -0.45) { tx = probeX; tz = probeZ; fy = ph; }
    }
    if (fy < -0.45) {
      this.onToast?.('needLand');
      return false;
    }

    const agl = Math.max(0, f.pos.y - fy);
    this.state = 'descend';
    this._t = 0;
    this._descStart.copy(f.pos);
    this._descTarget.set(tx, fy, tz);
    this._descDur = clamp(0.32 + agl * 0.016, 0.34, 1.35);
    this.yaw = f.yaw;
    this.camYaw = this.wantCamYaw = -f.yaw;
    this.camPitch = this.wantCamPitch = 0.20;
    this.camDist = this.wantCamDist = 5.4;
    this._camBlock.cut = 1;
    this._camBlock.lift = 0;
    this._drag = false;
    this._setFreePointer(true);
    f.auto = this.script;
    g.sound?.whoosh?.(0.65, false);
    this.onModeChange?.('descend');
    return true;
  }

  _enterLandedImmediate(x, y, z, yaw) {
    const g = this.game, f = g.flight;
    this.state = 'walk';
    this.pos.set(x, y, z);
    this.yaw = yaw;
    this.camYaw = this.wantCamYaw = -yaw;
    this.camPitch = this.wantCamPitch = 0.18;
    this.camDist = this.wantCamDist = 5.4;
    this._camBlock.cut = 1;
    this._camBlock.lift = 0;
    this._drag = false;
    this._setFreePointer(true);
    this.squash = 0.88;
    this.squashV = 2.2;
    f.auto = this.script;
    f.pos.set(x, y + EYE_OFFSET, z);
    f.vel.set(0, 0, 0);
    f.speed = 0;
    f.pitch = 0;
    f.roll = 0;
    f.turnRate = 0;
    this._syncRiderPose(0);
    if (g.fx) dustRing(g.fx, x, y + 0.1, z, 14, 0.75, PALE);
    g.sound?.thump?.(0.45);
    this.onToast?.('enter');
    this.onModeChange?.('walk');
  }

  /** Leap gracefully back onto the broom and resume flight. */
  startTakeoff() {
    if (this.state !== 'walk') return;
    const g = this.game;
    this.state = 'takeoff';
    this._t = 0;
    this._drag = false;
    g.sound?.whoosh?.(0.95, true);
    if (g.fx) {
      dustRing(g.fx, this.pos.x, this.pos.y + 0.15, this.pos.z, 18, 0.9, GOLD);
      puff(g.fx, this.pos.x, this.pos.y + 0.7, this.pos.z, 10, 0.9, PALE);
    }
    this.onModeChange?.('takeoff');
  }

  /** Cancel a descent mid-way and hand flight straight back. */
  abortToFlight() {
    const g = this.game, f = g.flight;
    this.state = 'fly';
    this._drag = false;
    this._setFreePointer(false);
    f.auto = null;
    f.speed = Math.max(f.speed, SPEEDS.CRUISE * 0.75);
    g.rider.off.on = false;
    this.onModeChange?.('fly');
  }

  /** Place her directly standing at a world point (handy for scripted captures). */
  place(x, z, yawDeg = 0) {
    const y = Math.max(this._landingFloorAt(x, z), 0);
    const yaw = (yawDeg * Math.PI) / 180;
    this._enterLandedImmediate(x, y, z, yaw);
    this.game.chase.snap();
  }

  _syncRiderPose(dt) {
    const r = this.game.rider;
    if (dt > 0) {
      const k = 95, d = 14;
      this.squashV += ((1 - this.squash) * k - this.squashV * d) * dt;
      this.squash = clamp(this.squash + this.squashV * dt, 0.78, 1.18);
    }
    r.off.on = !!r.standing;
    r.off.y = -EYE_OFFSET;
    r.off.sy = this.squash;
  }

  _step(dt, time, flight) {
    const g = this.game, inp = g.input;

    // ---- 1. Smooth descent from flight onto ground
    if (this.state === 'descend') {
      if (inp.boost) { this.abortToFlight(); return; }
      this._t += dt;
      const u = clamp(this._t / this._descDur, 0, 1);
      const e = u * u * (3 - 2 * u);
      const sx = this._descStart.x, sy = this._descStart.y, sz = this._descStart.z;
      const tx = this._descTarget.x, ty = this._descTarget.y + EYE_OFFSET, tz = this._descTarget.z;
      flight.pos.set(sx + (tx - sx) * e, sy + (ty - sy) * e + Math.sin(u * Math.PI) * 0.6, sz + (tz - sz) * e);
      flight.vel.set((tx - sx) / this._descDur, (ty - sy) / this._descDur, (tz - sz) / this._descDur).multiplyScalar(1 - u * 0.7);
      flight.speed = flight.vel.length();
      flight.yaw = this.yaw;
      flight.pitch = damp(flight.pitch, 0.18 * (1 - u), 8, dt);
      flight.roll = damp(flight.roll, 0, 8, dt);
      if (u > 0.72 && g.rider.standing) {
        g.rider.off.on = true;
        g.rider.off.y = -EYE_OFFSET;
        g.rider.off.sy = 1.0 + 0.08 * Math.sin(((u - 0.72) / 0.28) * Math.PI);
      }
      if (u >= 1) {
        this._enterLandedImmediate(this._descTarget.x, this._descTarget.y, this._descTarget.z, this.yaw);
      }
      return;
    }

    // ---- 2. Graceful leap back onto the broom and launch into cruise flight
    if (this.state === 'takeoff') {
      this._t += dt;
      const dur = 0.48;
      const u = clamp(this._t / dur, 0, 1);
      const fwdX = Math.sin(this.yaw), fwdZ = -Math.cos(this.yaw);
      const spd = 8 + 34 * u * u;
      this.pos.x += fwdX * spd * dt;
      this.pos.z += fwdZ * spd * dt;
      this.pos.y += (5.8 + 4.5 * u) * dt;
      flight.pos.set(this.pos.x, this.pos.y + EYE_OFFSET * (1 - u * 0.35), this.pos.z);
      flight.yaw = this.yaw;
      flight.pitch = 0.24 * Math.sin(u * Math.PI * 0.85);
      flight.roll = 0;
      flight.speed = spd;
      flight.vel.set(fwdX * spd, 6.5, fwdZ * spd);
      if (u < 0.35 && g.rider.standing) {
        g.rider.off.on = true;
        g.rider.off.y = -EYE_OFFSET;
        g.rider.off.sy = 1.0 + 0.14 * Math.sin((u / 0.35) * Math.PI);
      } else {
        g.rider.off.on = false;
        g.rider.seat.hop = 0.35 * Math.sin(((u - 0.35) / 0.65) * Math.PI);
      }
      if (u >= 1) {
        this.state = 'fly';
        this._setFreePointer(false);
        flight.auto = null;
        flight.speed = SPEEDS.CRUISE;
        flight.boostImpulse = 0.65;
        g.rider.off.on = false;
        g.chase.yaw = this.yaw;
        g.chase.pitch = 0.08;
        this.onToast?.('fly');
        this.onModeChange?.('fly');
      }
      return;
    }

    // ---- 3. Quietly standing in place while user freely orbits the camera
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p || !p.connected) continue;
      const rx = Math.abs(p.axes[2] || 0) > 0.15 ? p.axes[2] : 0;
      const ry = Math.abs(p.axes[3] || 0) > 0.15 ? p.axes[3] : 0;
      this.wantCamYaw -= rx * 2.4 * dt;
      this.wantCamPitch = clamp(this.wantCamPitch + ry * 1.8 * dt, MIN_PITCH, MAX_PITCH);
      break;
    }

    flight.pos.set(this.pos.x, this.pos.y + EYE_OFFSET, this.pos.z);
    flight.vel.set(0, 0, 0);
    flight.speed = 0;
    flight.yaw = this.yaw;
    flight.pitch = 0;
    flight.roll = 0;
    flight.turnRate = 0;
    this._syncRiderPose(dt);
  }

  /** Free 360-degree scenic orbit camera (replaces ChaseCamera while landed/descending/taking off). */
  updateCamera(dt, surfaceAt) {
    const g = this.game, cam = g.camera;
    this.camYaw = damp(this.camYaw, this.wantCamYaw, 11.5, dt);
    this.camPitch = damp(this.camPitch, this.wantCamPitch, 11.5, dt);
    this.camDist = damp(this.camDist, this.wantCamDist, 9.0, dt);

    const tx = this.state === 'walk' ? this.pos.x : g.flight.pos.x;
    const ty = this.state === 'walk' ? this.pos.y + 1.45 : g.flight.pos.y + 0.35;
    const tz = this.state === 'walk' ? this.pos.z : g.flight.pos.z;

    const cp = Math.cos(this.camPitch), sp = Math.sin(this.camPitch);
    const p = this._camPos.set(
      tx + Math.sin(this.camYaw) * cp * this.camDist,
      ty + sp * this.camDist,
      tz + Math.cos(this.camYaw) * cp * this.camDist,
    );

    // Keep camera smoothly out of buildings and above terrain / waves
    g.chase._unblock(p, tx, ty, tz, this._camBlock, dt, 0.55);
    const floor = Math.max(surfaceAt(p.x, p.z), 0) + 0.38;
    if (p.y < floor) p.y = floor;

    cam.position.copy(p);
    cam.up.set(0, 1, 0);
    cam.lookAt(this._camTarget.set(tx, ty + 0.06, tz));
    g.fov = damp(g.fov, 56, 5, dt);
  }
}
