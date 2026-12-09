// Photo Mode (press F or click the camera icon):
//   - Freezes the flight simulation in place while keeping smooth orbital camera control around the rider.
//   - Allows live weather/time-of-day switching while frozen so one iconic pose can be photographed in all 5 moods.
//   - Left-drag to orbit 360 deg, right-drag (or W/S) to adjust vertical framing, wheel to zoom,
//     FOV slider for telephoto-to-wide lenses, and one-click lossless PNG download without UI overlays.
import * as THREE from 'three';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export class PhotoMode {
  constructor(game, { barEl, fovEl, fovValEl, shotBtn, resetBtn, exitBtn, toggleBtn, flashEl, onToast } = {}) {
    this.game = game;
    this.barEl = barEl;
    this.fovEl = fovEl;
    this.fovValEl = fovValEl;
    this.toggleBtn = toggleBtn;
    this.flashEl = flashEl;
    this.onToast = onToast;

    this.active = false;
    this._savedPaused = false;
    this._savedFov = 64;
    this._savedFreeCam = false;
    this._savedCamPos = new THREE.Vector3();
    this._savedCamQuat = new THREE.Quaternion();
    this._savedHudQuiet = false;

    // Orbital state around rider
    this.yaw = 0;
    this.pitch = 0.14;
    this.dist = 10;
    this.panY = 0.7;
    this.fov = 56;
    this.wantYaw = 0;
    this.wantPitch = 0.14;
    this.wantDist = 10;
    this.wantPanY = 0.7;

    this._drag = 0; // 0 none, 1 orbit, 2 pan
    this._lx = 0;
    this._ly = 0;
    this._target = new THREE.Vector3();
    this._pos = new THREE.Vector3();

    this._bindEvents({ shotBtn, resetBtn, exitBtn, toggleBtn });
  }

  _bindEvents({ shotBtn, resetBtn, exitBtn, toggleBtn }) {
    const canvas = this.game.renderer.domElement;

    toggleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
    exitBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.exit();
    });
    resetBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.resetFraming();
    });
    shotBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.captureDownload();
    });
    this.fovEl?.addEventListener('input', () => {
      this.fov = clamp(Number(this.fovEl.value) || 56, 28, 96);
      this.game.fov = this.fov;
      if (this.fovValEl) this.fovValEl.textContent = `${Math.round(this.fov)}°`;
    });

    canvas.addEventListener('mousedown', (e) => {
      if (!this.active) return;
      e.preventDefault();
      this._drag = e.button === 2 ? 2 : 1;
      this._lx = e.clientX;
      this._ly = e.clientY;
    });
    window.addEventListener('mousemove', (e) => {
      if (!this.active || !this._drag) return;
      const dx = e.clientX - this._lx;
      const dy = e.clientY - this._ly;
      this._lx = e.clientX;
      this._ly = e.clientY;
      if (this._drag === 1) {
        this.wantYaw -= dx * 0.0062;
        this.wantPitch = clamp(this.wantPitch + dy * 0.0052, -1.25, 1.32);
      } else {
        this.wantPanY = clamp(this.wantPanY + dy * 0.025, -4.5, 8.5);
      }
    });
    window.addEventListener('mouseup', () => { this._drag = 0; });
    canvas.addEventListener('wheel', (e) => {
      if (!this.active) return;
      e.preventDefault();
      const k = Math.exp(e.deltaY * 0.0012);
      this.wantDist = clamp(this.wantDist * k, 2.6, 52.0);
    }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => {
      if (this.active) e.preventDefault();
    });

    // Global keyboard shortcuts while photo mode is active (works even when flight loop is paused!)
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyF') {
        if (this.game.ready && (this.active || (this.game.state === 'play' && !this.game.places?.journal?.open && !this.game.map?.open))) {
          e.preventDefault();
          this.toggle();
        }
      } else if (this.active && e.code === 'Escape') {
        e.preventDefault();
        this.exit();
      } else if (this.active && e.code === 'KeyV') {
        e.preventDefault();
        const mode = this.game.weather?.next();
        if (mode) this.onToast?.('weather', mode);
      } else if (this.active && e.code === 'KeyR') {
        e.preventDefault();
        this.resetFraming();
      }
    });
  }

  toggle() {
    if (this.active) this.exit();
    else this.enter();
  }

  enter() {
    if (this.active || !this.game.ready || this.game.state !== 'play' || this.game.places?.journal?.open || this.game.map?.open) return;
    const g = this.game;
    this.active = true;
    g.photoMode = true;
    this._savedPaused = g.paused;
    this._savedFov = g.fov;
    this._savedFreeCam = !!g.freeCam;
    this._savedCamPos.copy(g.camera.position);
    this._savedCamQuat.copy(g.camera.quaternion);
    const hudEl = document.getElementById('hud');
    this._savedHudQuiet = hudEl ? hudEl.classList.contains('quiet') : false;

    g.paused = true;
    g.freeCam = true;
    if (g.input) {
      g.input.enabled = false;
      g.input.keys.clear();
      g.input.pressed.clear();
      g.input.stickX = 0;
      g.input.stickY = 0;
      g.input.mouseBoost = false;
      g.input.mouseBrake = false;
    }
    if (document.pointerLockElement) document.exitPointerLock?.();

    // Seamlessly initialize spherical orbit from the exact current camera position (zero jump!)
    const rp = g.flight.pos;
    this.panY = this.wantPanY = 0.65;
    const rel = this._pos.copy(g.camera.position).sub(rp);
    rel.y -= this.panY;
    const d = clamp(rel.length(), 2.8, 50.0);
    this.dist = this.wantDist = d;
    this.yaw = this.wantYaw = Math.atan2(rel.x, rel.z);
    this.pitch = this.wantPitch = clamp(Math.asin(clamp(rel.y / d, -0.96, 0.96)), -1.2, 1.28);
    this.fov = clamp(Math.round(g.fov), 28, 96);
    if (this.fovEl) this.fovEl.value = String(this.fov);
    if (this.fovValEl) this.fovValEl.textContent = `${this.fov}°`;

    if (hudEl) hudEl.classList.add('quiet');
    document.getElementById('weatherBar')?.classList.remove('quiet');
    if (this.barEl) this.barEl.hidden = false;
    this.toggleBtn?.classList.add('active');
    this.toggleBtn?.setAttribute('aria-pressed', 'true');
    document.body.classList.add('photo-active');
    this.onToast?.('enter');
  }

  exit() {
    if (!this.active) return;
    const g = this.game;
    this.active = false;
    g.photoMode = false;
    this._drag = 0;

    g.paused = this._savedPaused;
    g.freeCam = this._savedFreeCam;
    g.fov = this._savedFov;
    g.camera.position.copy(this._savedCamPos);
    g.camera.quaternion.copy(this._savedCamQuat);
    g.pipeline.hasPrev = false;

    const hudEl = document.getElementById('hud');
    if (hudEl) hudEl.classList.toggle('quiet', this._savedHudQuiet);
    if (this.barEl) this.barEl.hidden = true;
    this.toggleBtn?.classList.remove('active');
    this.toggleBtn?.setAttribute('aria-pressed', 'false');
    document.body.classList.remove('photo-active');

    if (g.input) {
      g.input.keys.clear();
      g.input.pressed.clear();
      g.input.enabled = g.state === 'play';
    }
    this.onToast?.('exit');
  }

  resetFraming() {
    const f = this.game.flight;
    // Classic three-quarter heroic angle ahead-right of the witch looking slightly across her
    this.wantYaw = -f.yaw + 0.58;
    this.wantPitch = 0.12;
    this.wantDist = 9.5;
    this.wantPanY = 0.65;
    this.fov = 54;
    this.game.fov = 54;
    if (this.fovEl) this.fovEl.value = '54';
    if (this.fovValEl) this.fovValEl.textContent = '54°';
  }

  update(dt) {
    if (!this.active) return;
    const k = 1 - Math.exp(-Math.min(dt, 0.08) * 10.5);
    this.yaw += (this.wantYaw - this.yaw) * k;
    this.pitch += (this.wantPitch - this.pitch) * k;
    this.dist += (this.wantDist - this.dist) * k;
    this.panY += (this.wantPanY - this.panY) * k;

    const g = this.game;
    const rp = g.flight.pos;
    this._target.set(rp.x, rp.y + this.panY, rp.z);

    const cp = Math.cos(this.pitch);
    let cx = this._target.x + Math.sin(this.yaw) * cp * this.dist;
    let cy = this._target.y + Math.sin(this.pitch) * this.dist;
    let cz = this._target.z + Math.cos(this.yaw) * cp * this.dist;

    // Keep lens cleanly above ground and ocean waves
    const floorY = Math.max(g.terrain.heightAt(cx, cz), 0) + 0.85;
    if (cy < floorY) cy = floorY;

    g.camera.position.set(cx, cy, cz);
    g.camera.up.set(0, 1, 0);
    g.camera.lookAt(this._target);
    g.camera.updateMatrixWorld();
    g.fov = this.fov;
  }

  /** Render a clean WebGL frame right before toBlob() and trigger lossless PNG download. */
  async captureDownload() {
    const g = this.game;
    const canvas = g.renderer.domElement;
    g.renderOnce(1 / 60);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return false;

    if (this.flashEl) {
      this.flashEl.classList.remove('pop');
      void this.flashEl.offsetWidth;
      this.flashEl.classList.add('pop');
    }

    const mode = g.weather?.mode || 'clear';
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `petalwake-${mode}-${stamp}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    this.onToast?.('saved');
    return true;
  }
}
