// Petalwake — boot, frame loop, game state, debug hooks.
import * as THREE from 'three';
import { U, World, applyEnv } from './core/ctx.js';
import { Pipeline } from './core/pipeline.js';
import { Terrain, makeNoiseTexture } from './world/terrain.js';
import { Sky } from './world/sky.js';
import { Water } from './world/water.js';
import { CloudBaker } from './world/clouds.js';
import { makeCloudField } from './world/cloudfield.js';
import { CloudVolume } from './world/cloudvolume.js';
import { StylizedClouds } from './world/stylized-clouds.js';
import { Meadow } from './world/meadow.js';
import { Input } from './player/input.js';
import { Flight, SPEEDS } from './player/flight.js';
import { Rider } from './player/rider.js';
import { ChaseCamera } from './player/camera.js';
import { WalkMode } from './player/walk.js';
import { Wake } from './fx/wake.js';
import { VortexWake } from './fx/vortex.js';
import { CloudFX } from './fx/cloudfx.js';
import { Strip } from './fx/strip.js';
import { WindFX } from './fx/windfx.js';
import { Seeds } from './world/seeds.js';
import { River } from './world/river.js';
import { Props } from './world/props.js';
import { Town } from './world/town.js';
import { Places } from './world/places.js';
import { Weather } from './world/weather.js';
import { WindRings } from './world/windrings.js';
import { PhotoMode } from './ui/photomode.js';
import { IslandMap } from './ui/map.js';
import { Sound } from './audio/audio.js';
import { Gameplay } from './game/index.js';
import { t, tr, applyDom } from './i18n/index.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const params = new URLSearchParams(location.search);
const cloudMode = params.get('clouds');
const useTakram = cloudMode === 'takram';
const useLegacyClouds = cloudMode === 'legacy';
const useStylizedClouds = cloudMode !== 'off' && !useTakram && !useLegacyClouds;
const QUALITY_TIERS = ['low', 'balanced', 'high'];
const QUALITY_CFG = {
  low:      { dpr: 1.0,  meadow: 'low',      cloud: 'low'  },
  balanced: { dpr: 1.25, meadow: 'balanced', cloud: 'high' },
  high:     { dpr: 1.5,  meadow: 'high',     cloud: 'high' },
};
let savedQ = null;
try { savedQ = localStorage.getItem('petalwake.quality'); } catch {}
const qParam = params.get('q');
const initQuality = QUALITY_TIERS.includes(qParam) ? qParam : (qParam === 'medium' ? 'balanced' : QUALITY_TIERS.includes(savedQ) ? savedQ : 'balanced');
const cloudQuality = cloudMode === 'low' ? 'low' : (cloudMode === 'high' ? 'high' : QUALITY_CFG[initQuality].cloud);
const cloudPreset = params.get('cloudpreset') || 'petalwake';
applyDom();

const renderer = new THREE.WebGLRenderer({
  canvas, antialias: false, alpha: false, depth: false, stencil: false,
  powerPreference: 'high-performance', reversedDepthBuffer: true,
});
renderer.autoClear = true;
renderer.setClearColor(0x000000, 1);
renderer.toneMapping = THREE.NoToneMapping;
renderer.info.autoReset = false;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const camera = new THREE.PerspectiveCamera(64, 1, 0.3, 60000);
const world = new THREE.Scene();
const pipeline = new Pipeline(renderer);
// without a reversed depth buffer (no EXT_clip_control) pull the planes in to keep distant water stable
if (!pipeline.reversed) { camera.near = 1.2; camera.far = 40000; camera.updateProjectionMatrix(); }
const game = {
  renderer, camera, world, pipeline, U, World,
  time: 0, paused: false, ready: false, state: 'title', fov: 64,
};
window.PW = game;

const dprParam = Number(params.get('dpr'));
let maxDpr = dprParam || QUALITY_CFG[initQuality].dpr;
game.quality = initQuality;
pipeline.setQuality(initQuality);
function applyFov() {
  // hold the horizontal field of view on very wide screens instead of letting it balloon
  const baseV = game.fov, hLimit = 122;
  const hFov = 2 * Math.atan(Math.tan((baseV * Math.PI) / 360) * camera.aspect) * 180 / Math.PI;
  camera.fov = hFov > hLimit ? 2 * Math.atan(Math.tan((hLimit * Math.PI) / 360) / camera.aspect) * 180 / Math.PI : baseV;
  camera.updateProjectionMatrix();
}
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  pipeline.setSize(w, h, dpr);
  camera.aspect = w / h;
  applyFov();
}
game.resize = resize;
window.addEventListener('resize', resize);

function setLoad(frac, msg) {
  $('loadFill').style.width = `${Math.round(frac * 100)}%`;
  if (msg) $('loadStatus').textContent = msg;
}
const tick = () => new Promise((r) => setTimeout(r, 0));

// ---------------------------------------------------------------------------------- boot
async function boot() {
  $('title').classList.add('loading');
  applyEnv('afternoon');
  const noise = makeNoiseTexture();
  U.uNoiseTex.value = noise.texture;
  game.noise = noise;
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
  blank.needsUpdate = true;
  U.uWakeTex.value = blank;
  U.uStripTex.value = blank;
  U.uShadowTex.value = blank;
  U.uTownSh0.value = blank;
  U.uTownSh1.value = blank;
  U.uTownMask0.value = blank;
  U.uTownMask1.value = blank;

  setLoad(0.08, t('raising the island…'));
  const riderLoad = Rider.load(renderer);
  const terrainLoad = Terrain.load(renderer);
  const propsLoad = Props.load('./assets', terrainLoad);
  const townLoad = Town.load(renderer);
  const terrain = (game.terrain = await terrainLoad);
  terrain.mainView.mesh.renderOrder = 200; // front-to-back: town (50) -> meadow (60..140) -> terrain (200) -> water (220) -> sky (900)
  world.add(terrain.mainView.mesh);
  // The weather for the local clouds and their shadows: where the clouds stand and how high each one
  // is. It needs the land (clouds keep clear of the towns and the high ground) and has to exist
  // before the first frame draws a shadow.
  const cloudfield = (game.cloudfield = makeCloudField({ terrain, sun: U.uSunDir.value.toArray() }));
  U.uCloudMap.value = cloudfield.map;
  U.uCloudNoise3.value = cloudfield.noise3;
  U.uCloudShade.value.set(useLegacyClouds ? 0.42 : 0, cloudfield.bound.x, cloudfield.bound.z, cloudfield.bound.r);
  cloudfield.drift = () => cloudfield.driftAt(game.time);                 // debug hooks: PW.cloudfield.*
  cloudfield.debugShadow = (x, z) => cloudfield.shadowAt(x, z);
  const cloudQ = useLegacyClouds ? cloudQuality : 'off';
  const clouds = (game.clouds = new CloudVolume(renderer, cloudfield, { quality: cloudQ, debug: params.has('debug') }));
  clouds.autoTier = cloudQ;                                      // what the URL asked for: autoScale() steps away from it and back
  clouds.game = game;                                                     // debug hooks: PW.clouds.enter() flies the broom
  pipeline.clouds = clouds;
  if (useStylizedClouds) {
    const stylized = (game.stylized = new StylizedClouds(renderer, terrain, { sun: U.uSunDir.value.toArray(), quality: cloudQuality }));
    stylized.game = game;
    world.add(stylized.mesh);
    pipeline.overlay.add(stylized.wispsMesh);
    U.uCloudMap.value = stylized.map;
    U.uCloudShade.value.set(0.36, stylized.bound.x, stylized.bound.z, stylized.bound.r);
    U.uCloudVolOn.value = 1;
    pipeline.clouds = stylized;
  } else if (useTakram) {
    try {
      const { TakramClouds } = await import('./world/takram-clouds.js');
      game.takram = pipeline.clouds = await TakramClouds.load(renderer, camera, cloudQuality, cloudPreset);
    } catch (error) {
      console.error('Takram clouds could not load:', error);
    }
  }
  await tick();

  setLoad(0.4, t('sowing the meadows…'));
  const meadow = (game.meadow = new Meadow(terrain, QUALITY_CFG[initQuality].meadow));
  world.add(meadow.group);

  const sky = (game.sky = new Sky());
  world.add(sky.mesh);
  // the far deck and the cirrus, painted once into sky textures
  const skyBake = (game.skyBake = new CloudBaker(renderer));
  if (useStylizedClouds || (useTakram && !params.has('cloudlab'))) {
    setLoad(0.65, t('painting the sky…'));
    skyBake.bakeCirrusOnly();
    await tick();
  } else {
    skyBake.begin();
    while (!skyBake.done) {
      setLoad(0.45 + 0.4 * skyBake.step(2), t('painting the sky…'));
      await tick();
    }
  }
  sky.cloudTex.value = skyBake.texture;
  sky.cirrusTex.value = skyBake.cirrusTexture;
  sky.cloudOn.value = 1;
  // One cumulus system at a time. Stylized mode keeps delicate high cirrus wisps over the 3D cumulus.
  sky.deck.value = (useTakram || useStylizedClouds) ? 0 : 1;
  sky.cirrus.value = useTakram ? 0 : useStylizedClouds ? 0.28 : 1;

  const water = (game.water = new Water(sky));
  water.setupReflection(renderer, terrain);
  world.add(water.mesh);
  const river = (game.river = new River(terrain, terrain.meta, sky));
  world.add(river.group);
  water.material.uniforms.uFallBase.value.set(river.fall.base.x, river.fall.base.z, river.fall.hw * 1.6);

  const props = (game.props = await propsLoad);
  world.add(props.group);
  if (props.overlay) pipeline.overlay.add(props.overlay);
  // the towns: buildings, their landing pads, and what the broom bumps into
  const town = (game.town = await townLoad);
  world.add(town.group);
  town.bakeShadows();
  // hidden places and their treasures (their models load later, as the rider comes near)
  const places = (game.places = await Places.load(renderer, terrain));
  world.add(places.group);
  pipeline.overlay.add(places.overlay);

  setLoad(0.9, t('waking the broom…'));
  const rider = (game.rider = await riderLoad);
  pipeline.overlay.add(rider.group, rider.lights);
  pipeline.overlay.environment = sky.bakeEnvironment(renderer);
  const vortex = (game.vortex = new VortexWake(terrain));
  vortex.river = river;
  game.wake = new Wake(renderer, vortex);
  game.strip = new Strip(renderer, vortex);
  const fx = (game.fx = new WindFX(terrain, noise, pipeline.uDepth));
  fx.vortex = vortex;
  const activeCloudSystem = game.stylized || clouds;
  game.cloudfx = new CloudFX(activeCloudSystem, vortex, fx.sprites);               // mist off the wake, in cloud
  fx.strip = game.strip;
  pipeline.overlay.add(fx.group);
  // Dynamic weather & time-of-day system (clear / sunset / snow / night / snow_night) + auto flow + 3D GPU snowfall
  const weather = (game.weather = new Weather({ pipeline, sky, initial: params.get('weather') || 'clear' }));
  pipeline.overlay.add(weather.snowMesh);
  game.setWeather = (mode, instant = false) => weather.set(mode, instant);
  game.setQuality = (tier) => {
    if (!QUALITY_TIERS.includes(tier)) return game.quality;
    game.quality = tier;
    const cfg = QUALITY_CFG[tier];
    if (!dprParam) maxDpr = cfg.dpr;
    pipeline.setQuality(tier);
    meadow.setQuality(cfg.meadow);
    if (pipeline.clouds?.setQuality) {
      pipeline.clouds.autoTier = cfg.cloud;
      pipeline.clouds.setQuality(cfg.cloud);
    }
    auto.i = 0;
    pipeline.scale = 1;
    resize();
    try { localStorage.setItem('petalwake.quality', tier); } catch {}
    const qBtn = $('qualityBtn');
    if (qBtn) qBtn.textContent = t(`quality.${tier}`);
    return tier;
  };
  const qBtn = $('qualityBtn');
  if (qBtn) {
    qBtn.textContent = t(`quality.${initQuality}`);
    qBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = QUALITY_TIERS[(QUALITY_TIERS.indexOf(game.quality) + 1) % QUALITY_TIERS.length];
      game.setQuality(next);
      toast(t('quality.changed', { name: t(`quality.${next}`) }));
    });
  }
  const weatherBar = $('weatherBar');
  if (weatherBar) {
    weather.onChange((mode) => {
      for (const btn of weatherBar.querySelectorAll('[data-weather]')) {
        btn.classList.toggle('active', btn.dataset.weather === mode);
      }
    });
    const autoBtn = $('weatherAuto');
    weather.onAutoChange((on) => {
      if (!autoBtn) return;
      autoBtn.classList.toggle('active', on);
      autoBtn.setAttribute('aria-pressed', String(on));
    });
    weatherBar.addEventListener('click', (e) => {
      const aBtn = e.target.closest('#weatherAuto');
      if (aBtn) {
        e.stopPropagation();
        const on = weather.toggleAuto();
        toast(t(on ? 'weather.autoOn' : 'weather.autoOff'));
        return;
      }
      const btn = e.target.closest('[data-weather]');
      if (!btn) return;
      e.stopPropagation();
      const mode = weather.set(btn.dataset.weather, false);
      toast(t('weather.changed', { name: t(`weather.${mode}`) }));
    });
  }
  // the shore: tide lines, what clings to the rocks, and the crabs. Decoration only, so it is loaded
  // on its own: if the module or its assets fail, the game goes on without it.
  const shore = (game.shore = await import('./world/shore.js').then((m) => m.Shore.load(renderer, terrain)).catch((e) => (console.error(e), null)));
  if (shore) world.add(shore.attach({ camera, fx, water, town, overlay: pipeline.overlay }).group);
  const seeds = (game.seeds = new Seeds(terrain, terrain.meta));
  pipeline.overlay.add(seeds.group);
  $('seedTotal').textContent = seeds.total;
  const windrings = (game.windrings = new WindRings(terrain, terrain.meta, town));
  pipeline.overlay.add(windrings.overlay);
  world.add(windrings.worldGroup);
  game.sound = new Sound();

  game.input = new Input(canvas);
  const flight = (game.flight = new Flight(terrain));
  flight.river = river;
  flight.props = props;
  places.bind(game);                         // journal, pickups, and the broom bumps into their pieces too
  fx.river = river;
  { const c = titleCircuit(); flight.place(c.x - c.r, c.z, c.agl, 0); }
  game.chase = new ChaseCamera(camera, flight);
  game.chase.mode = 2;                       // the title screen watches from further back
  game.chase.dist = 14; game.chase.height = 4.2;
  game.gameplay = new Gameplay(game);        // landing pads, deliveries, the kickflip (asleep until game.town exists)
  const walkBtn = $('walkBtn'), walkHint = $('walkHint');
  game.walk = new WalkMode(game, {
    onToast: (kind) => {
      if (kind === 'enter') toast(t('walk.enter'));
      else if (kind === 'fly') toast(t('walk.fly'));
      else if (kind === 'needLand') toast(t('walk.needLand'));
    },
    onModeChange: (st) => {
      const on = st === 'walk' || st === 'descend';
      document.body.classList.toggle('walk-active', on);
      if (walkHint) walkHint.hidden = st !== 'walk';
      if (walkBtn) {
        walkBtn.classList.toggle('active', on);
        walkBtn.textContent = t(on ? 'walk.flyBtn' : 'walk.btn');
      }
    },
  });
  walkBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    game.walk.toggle();
  });
  game.photo = new PhotoMode(game, {
    barEl: $('photoBar'),
    fovEl: $('photoFov'),
    fovValEl: $('photoFovVal'),
    shotBtn: $('photoShot'),
    resetBtn: $('photoReset'),
    exitBtn: $('photoExit'),
    toggleBtn: $('photoBtn'),
    flashEl: $('photoFlash'),
    onToast: (kind, val) => {
      if (kind === 'weather') toast(t('weather.changed', { name: t(`weather.${val}`) }));
      else if (kind === 'saved') toast(t('photo.saved'));
    },
  });
  game.map = new IslandMap(game, { toggleBtn: $('mapBtn') });

  resize();
  setLoad(1);
  $('loadStatus').hidden = true;
  $('title').querySelector('.bar').hidden = true;
  game.ready = true;
  $('title').classList.remove('loading');
  $('start').hidden = false;
  $('keys').hidden = false;
  $('start').addEventListener('click', start);
  if (params.has('debug')) $('title').classList.add('gone');
  if (params.has('play')) start();
  if (params.has('cloudlab')) {
    const { mountCloudLab } = await import('./debug/cloud-lab.js');
    mountCloudLab(game);
  }
  requestAnimationFrame(frame);
}

function start() {
  if (game.state === 'play') return;
  game.state = 'play';
  game.input.enabled = true;
  game.chase.mode = 0;
  game.chase.orbit = 0;                      // (the title's sidelong view swings round behind her)
  game.sound.start();
  $('title').classList.add('gone');
  $('hud').hidden = false;
  // (where the lock is refused - an embedded frame, say - the keyboard still flies the broom)
  canvas.requestPointerLock?.()?.catch?.(() => {});
}

// ---------------------------------------------------------------------------------- loop
let last = 0;
// Adaptive resolution: if the machine cannot hold the frame rate, render fewer pixels rather than
// drop frames; climb back when there is headroom. Steps are coarse and rare (each one reallocates).
const SCALES = [1, 0.88, 0.78, 0.68, 0.58];
const auto = { i: 0, acc: 0, n: 0, hold: 3, good: 0, slow: 0, fast: 0, on: !params.has('noscale') && !params.has('debug') };
function autoScale(rawDt) {
  if (!auto.on || rawDt > 0.25) return;          // ignore hitches (tab switches, loading)
  auto.acc += rawDt; auto.n++;
  if (auto.acc < 2.0) return;
  const avg = auto.acc / auto.n;
  auto.acc = 0; auto.n = 0;
  // how long it has been struggling / how long it has had room, for the cloud tier
  if (avg > 1 / 46) { auto.slow += 2.0; auto.fast = 0; } else if (avg < 1 / 56) { auto.fast += 2.0; auto.slow = 0; } else { auto.slow = 0; auto.fast = 0; }
  if (auto.hold > 0) { auto.hold--; return; }
  // the clouds come down before the resolution does, and go back up only once it is full again
  const clouds = pipeline.clouds, tier = clouds.autoTier;
  if (avg > 1 / 46 && clouds.on && tier === 'high' && clouds.quality === 'high') {
    if (auto.slow >= 4) { clouds.setQuality('low'); auto.slow = 0; auto.hold = 2; }
    return;
  }
  if (clouds.quality !== tier && auto.i === 0 && auto.fast >= 10) { clouds.setQuality(tier); auto.fast = 0; auto.hold = 2; return; }
  let next = auto.i;
  if (avg > 1 / 46 && auto.i < SCALES.length - 1) next++;
  else if (avg < 1 / 57 && auto.i > 0 && auto.good++ > 4) next--;
  if (avg >= 1 / 57) auto.good = 0;
  if (next !== auto.i) {
    auto.i = next; auto.hold = 3; auto.good = 0;
    pipeline.scale = SCALES[next];
    resize();
  }
}
game.auto = auto;
game.autoScale = autoScale;      // debug hook: feed it frame times by hand
function frame(now) {
  requestAnimationFrame(frame);
  if (game.capturing) return;
  const raw = (now - last) / 1000 || 0.016;
  const dt = Math.min(raw, 0.05);
  last = now;
  autoScale(raw);
  if (game.photoMode) {
    game.weather?.update(dt);
    game.rider?.syncLighting(game.time);
    game.charms?.syncLighting?.();
    game.photo?.update(dt);
    applyFov();
    if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').classList.remove('show');
  } else if (!game.paused) {
    step(dt);
  } else if (toastTimer > 0 && (toastTimer -= dt) <= 0) {
    $('toast').classList.remove('show');
  }
  render(dt);
}

/** Where the title screen's broom circles: round the main town when there is one. */
function titleCircuit() {
  const t = (game.terrain.meta.towns || []).find((q) => q.id === 'larkhaven');
  return t && game.town && game.town.towns.length ? { x: t.x, z: t.z + 30, r: 235, agl: 30 } : { x: 120, z: -820, r: 420, agl: 9 };
}

/** Title screen: the broom flies itself in a lazy circuit over the meadows. */
const pilot = { turn: 0, pitch: 0, boost: false, brake: false };
function autopilot() {
  const f = game.flight, t = game.time;
  const wantAgl = titleCircuit().agl * (1 + 0.3 * Math.sin(t * 0.21));
  pilot.pitch = THREE.MathUtils.clamp((wantAgl - f.agl) * 0.09 - f.pitch * 1.6, -1, 1);
  // circle the harbour town (or, with no town, a point on the north plateau), breathing in and out
  const c = titleCircuit();
  const cx = c.x, cz = c.z, R = c.r * (1 + 0.22 * Math.sin(t * 0.13));
  const dx = f.pos.x - cx, dz = f.pos.z - cz;
  const r = Math.hypot(dx, dz) || 1;
  // clockwise tangent (seen from above), corrected toward the ring
  const tx = -dz / r, tz = dx / r;
  const k = THREE.MathUtils.clamp((r - R) / 140, -1, 1);
  const wx = tx - (dx / r) * k, wz = tz - (dz / r) * k;
  let d = Math.atan2(wx, -wz) - f.yaw;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  pilot.turn = THREE.MathUtils.clamp(d * 1.3, -0.7, 0.7);
  // the camera rides on her outside shoulder and looks in across her, so the town is the backdrop
  if (c.r < 300) game.chase.orbit = 1.78 + 0.16 * Math.sin(t * 0.09);
  return pilot;
}

const _bl = new THREE.Vector3(), _br = new THREE.Vector3(), _prevPos = new THREE.Vector3();
const _sp = [0, 0, 0, 0];
function advance(dt, ctl) {
  const now = game.time;
  game.weather?.update(dt);
  game.sky.update(now);
  if (!useStylizedClouds) game.cloudfield.update(now); // stylized clouds drive uCloudXform themselves
  const { flight, rider, chase, terrain, wake, fx, vortex } = game;
  const activeClouds = useStylizedClouds ? game.stylized : useLegacyClouds ? game.clouds : null;
  _prevPos.copy(flight.pos);
  game.gameplay.update(dt, ctl, { split: true }); // may take the broom over (flight.auto) to land it
  // last step's cloud, for this step's unsteadiness (the cloud is sampled once the camera is placed)
  flight.cloudInside = chase.cloudInside = activeClouds ? activeClouds.inside : 0;
  flight.cloudSkim = activeClouds?.skim || 0;
  flight.update(dt, ctl, now);
  if (flight.boostImpulse > 0.94 && flight.boosting > 0.1) game.sound?.whoosh?.(0.45);
  if (flight.waterfallBurst > 0) {
    game.sound?.whoosh?.(0.85, true);
    game.sound?.chime?.(7);
    game.windrings?.triggerSonic?.(flight.pos, flight.fwd, { baseScale: 1.8, growScale: 10.5, dur: 0.65, driftSpeed: flight.speed * 0.2, tint: [0.82, 1.15, 1.35] });
    const sun = fx.sunTint(rider.sunVis);
    for (let i = 0; i < 36; i++) {
      const a = Math.random() * 6.283, sp = 3 + Math.random() * 9;
      fx.sprites.spawn(flight.pos.x + Math.cos(a) * 1.4, flight.pos.y + (Math.random() - 0.5) * 2, flight.pos.z + Math.sin(a) * 1.4,
        flight.vel.x * 0.45 + Math.cos(a) * sp, 2 + Math.random() * 6, flight.vel.z * 0.45 + Math.sin(a) * sp, {
          type: 2, r: 0.92 * sun[0], g: 0.96 * sun[1], b: 1.0 * sun[2], alpha: 0.25, size: 1.4 + Math.random() * 1.8, grow: 4.5, life: 1.1 + Math.random() * 1.1, drag: 1.2, add: 0.35,
        });
    }
  }
  rider.update(dt, now, flight, terrain, activeClouds ? Math.max(activeClouds.inside, activeClouds.riderInside || 0) : 0);
  if (flight.touchdown > 0) fx.slam(flight, flight.touchdown, rider.sunVis);
  // the wake: step the vortex simulation, then let it blow over the ground field
  vortex.update(dt, flight, now, fx.env.wind);
  wake.update(dt, flight);
  // (the title screen's self-flying broom leaves the meadow as it found it)
  if (game.state === 'play' || params.has('debug')) game.strip.update(dt);
  if (!game.freeCam) {
    if (game.walk?.active) {
      game.walk.updateCamera(dt, (x, z) => flight.surfaceAt(x, z, now));
    } else {
      chase.update(dt, now, (x, z) => flight.surfaceAt(x, z, now));
      // Subtle exhilarating FOV breath when bursting through a cloud wall
      game.fov = chase.fovOut + (game.stylized?.breakPulse || 0) * 2.6;
    }
  }
  if (game.rig && !game.freeCam) {
    // debug rig: camera offset in the rider's frame (right, up, back), looking at the rider
    const r = game.rig, f = flight.fwd, hl = Math.hypot(f.x, f.z) || 1;
    const rx = -f.z / hl, rz = f.x / hl;
    camera.position.set(flight.pos.x + rx * r[0] - (f.x / hl) * r[2], flight.pos.y + r[1], flight.pos.z + rz * r[0] - (f.z / hl) * r[2]);
    camera.up.set(0, 1, 0);
    camera.lookAt(flight.pos.x + (f.x / hl) * (r[3] || 0), flight.pos.y + (r[4] || 0), flight.pos.z + (f.z / hl) * (r[3] || 0));
    game.fov = r[5] || 60;
  }
  // with the camera where it will be for this frame: is it in cloud?
  if (useStylizedClouds) {
    game.stylized.update(dt, now, flight, camera, vortex);
    game._cloudsSynced = true;
    U.uCloudVolOn.value = game.stylized.on ? 1 : 0;
  } else {
    game.clouds.update(dt, now, flight, camera, vortex);
  }
  // ...and everything that follows the cloud: the lens, the petals and spray, the mist off the wake
  const ci = activeClouds ? activeClouds.inside : 0;
  flight.cloudInside = chase.cloudInside = ci;
  flight.cloudSkim = activeClouds?.skim || 0;
  U.uCloudInside.value = ci;
  pipeline.finalMat.uniforms.uCloudInside.value = ci;
  pipeline.finalMat.uniforms.uCloudLens.value = activeClouds && activeClouds.quality !== 'low' ? activeClouds.lens : 0;
  game.gameplay.postFlight(dt);
  // Stylized clouds drive their own matching 1024px cauliflower wisps; legacy CloudFX only serves legacy volumes
  if (useLegacyClouds) game.cloudfx.update(dt, now, flight);
  fx.update(dt, now, flight, camera, rider.sunVis, pipeline.size, pipeline.reversed);
  // trails off the two edges of the bristle head (+ condensed cloud contrails when skimming/piercing clouds)
  rider.group.updateMatrixWorld(true);
  _bl.set(-0.17, -0.02, 1.16).applyMatrix4(rider.group.matrixWorld);
  _br.set(0.17, -0.02, 1.16).applyMatrix4(rider.group.matrixWorld);
  const trail = game.walk?.active ? 0 : THREE.MathUtils.clamp((flight.speed - SPEEDS.CRUISE) / (SPEEDS.BOOST - SPEEDS.CRUISE), 0, 1.2) * 0.48 + flight.boosting * 0.52;
  const cloudRibbon = game.walk?.active ? 0 : (useStylizedClouds ? game.stylized.ribbonBoost : 0);
  fx.updateRibbons(dt, _bl, _br, camera.position, trail, cloudRibbon);
  game.river.update(dt, fx.sprites, camera.position, fx.sunTint(rider.sunVis));
  // wind seeds (swept segment check + speed-scaled pickup radius + tailwind surge on catch!)
  const got = game.seeds.update(dt, flight.pos, _prevPos, flight.speed);
  if (got) {
    const n = game.seeds.count, total = game.seeds.total;
    game.sound.chime(n - 1);
    terrain.splatAt(got.x, got.z, _sp);
    fx.burst(got.x, got.y, got.z, 90, _sp[1], 0.3 + 0.7 * rider.sunVis, 9);
    flight.gust = Math.min(1, flight.gust + 0.45);
    flight.speed = Math.min(SPEEDS.VMAX, flight.speed + 7.5);
    flight.boostImpulse = Math.max(flight.boostImpulse || 0, 0.55);
    $('seedCount').textContent = n;
    if (n === total) toast(t('every seed caught — the whole island is on the wind'));
    else if (n === 1) toast(t('a wind seed — there are more out there'));
    else if (n % 6 === 0) toast(t('{n} seeds still adrift', { n: total - n }));
  }
  game.places.update(dt, flight, now);
  game.windrings?.update(dt, now, flight, _prevPos, fx, game.sound, (combo, ring) => {
    if (combo >= 2 && game.state === 'play') toast(t('ring.combo', { n: combo }));
    game.flow?.onRingPass(combo, ring);
    game.trials?.onRingPass(ring, combo);
  });
  game.gameplay.postWorld(dt);
  game.town.ambient(dt, fx, camera);
  game.shore?.update(dt, flight, now);
  game.map?.update(dt);
  U.uRider.value.set(flight.pos.x, flight.pos.y, flight.pos.z, flight.speed);
  U.uRiderVel.value.copy(flight.vel);
  pipeline.params.speed = THREE.MathUtils.clamp((flight.speed - SPEEDS.CRUISE * 0.9) / (SPEEDS.VMAX - SPEEDS.CRUISE * 0.9), 0, 1);
  game.onStep?.(dt);
}

function step(dt) {
  game.time += dt;
  U.uTime.value = game.time;
  const { input, chase } = game;
  input.update(dt);
  if (game.state === 'play') {
    if (input.take('KeyG')) game.walk.toggle();
    if (input.take('KeyC') && !game.walk.active) toast(t('camera · {name}', { name: tr(chase.next()) }));
    if (input.take('KeyV')) {
      const mode = game.weather.next();
      toast(t('weather.changed', { name: t(`weather.${mode}`) }));
    }
    if (input.take('KeyI')) { input.invert = !input.invert; toast(t(input.invert ? 'pitch inverted' : 'pitch normal')); }
    if (input.take('KeyP')) {
      const q = $('hud').classList.toggle('quiet');
      $('weatherBar')?.classList.toggle('quiet', q);
    }
    if (input.take('KeyM')) toast(t(game.sound.toggleMute() ? 'sound off' : 'sound on'));
  } else if (input.take('KeyV')) {
    const mode = game.weather.next();
    toast(t('weather.changed', { name: t(`weather.${mode}`) }));
  }
  advance(dt, game.override || (game.state === 'play' ? input : autopilot()));
  applyFov();
  const f = game.flight;
  const activeClouds = useStylizedClouds ? game.stylized : useLegacyClouds ? game.clouds : null;
  game.sound.update(dt, {
    speed: f.speed, boosting: f.boosting, contact: game.fx.contact, surface: game.fx.surface, roll: f.roll,
    shore: Math.max(shoreNear(dt), (game.river.near || 0) * 1.6),
    agl: f.agl * (game.river.near > 0.2 ? 0.2 : 1),
    cloud: activeClouds ? Math.max(activeClouds.inside, activeClouds.riderInside || 0) : 0,
    snow: U.uWeather.value.z,
    fireflies: U.uEnvFX.value.z,
    overWater: f.overWater,
  });
  hud(dt);
}

function render(dt) {
  // a window with no size yet (hidden, minimised) has no render targets: wait for one
  if (!pipeline.sceneRT) { resize(); if (!pipeline.sceneRT) return; }
  camera.updateMatrixWorld();
  U.uCamPos.value.copy(camera.position);
  game.rider.renderShadow(pipeline.reversed);
  game.water.renderReflection(camera, pipeline.size);
  game.terrain.select(game.terrain.mainView, camera);
  game.meadow.update(camera, game.flight?.speed || 0);
  game.props.update(camera);
  game.town.update(dt, U.uTime.value, camera);
  game.water.update(camera);
  if (game.stylized && !game._cloudsSynced) game.stylized.updateView(camera);
  game._cloudsSynced = false;
  renderer.info.reset();
  pipeline.render(world, camera, dt);
  game.stats = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, nodes: game.terrain.mainView.count, ...game.meadow.stats, flakes: game.fx.flakes.count, sprites: game.fx.sprites.count, cloudPuffs: game.cloudfx.count };
}
game.step = step;
game.renderOnce = (dt = 1 / 60) => render(dt);

// ---------------------------------------------------------------------------------- hud
let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  toastTimer = 2.2;
}
game.toast = toast;
let hudAcc = 0, placeNow = '', placeShown = '', placeHold = 0, shoreK = 0, shoreAcc = 0;
/** 0..1: how close the sea is (drives the surf sound). */
function shoreNear(dt) {
  shoreAcc += dt;
  if (shoreAcc > 0.4) {
    shoreAcc = 0;
    const p = game.flight.pos, T = game.terrain;
    let sea = T.heightAt(p.x, p.z) < 0.5 ? 1 : 0;
    for (let i = 0; i < 6 && !sea; i++) { const a = i * 1.047; if (T.heightAt(p.x + Math.cos(a) * 170, p.z + Math.sin(a) * 170) < 0) sea = 0.6; }
    shoreK += (sea - shoreK) * 0.25;
  }
  return shoreK;
}
function placeName() {
  const p = game.flight.pos, m = game.terrain.meta, T = game.terrain;
  const ground = T.heightAt(p.x, p.z);
  const town = game.town.nameAt(p.x, p.z);
  if (town) return town;
  if (Math.hypot(p.x - m.peak[0], p.z - m.peak[2]) < 240 && p.y > m.peak[1] - 110) return "Wren's Crown";
  for (let i = 0; i < m.fjord.length - 1; i++) {
    const a = m.fjord[i], b = m.fjord[i + 1];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / (dx * dx + dz * dz)));
    if (Math.hypot(p.x - a[0] - dx * t, p.z - a[1] - dz * t) < a[2] + 30 && p.y < 170) return 'Hollowmere Sound';
  }
  if (ground < 0.5) {
    if (Math.hypot(p.x - m.lagoon[0], p.z - m.lagoon[1]) < m.lagoon[2] + 120) return 'Lace Bay';
    for (const s of m.stacks) if (Math.hypot(p.x - s[0], p.z - s[1]) < 190) return 'The Sisters';
    return p.z < -900 ? 'The Shale Coast' : 'The Open Blue';
  }
  if (Math.hypot(p.x - m.mountain[0], p.z - m.mountain[1]) < 950 && ground > 165) return 'Mount Wren';
  if (ground < 5) return 'Longstrand';
  if (p.x < -950 && p.z < -500) return 'Lantern Head';
  if (p.z < -330) return 'Cosmos Down';
  if (p.x < -700) return 'The Westbowl';
  return 'Southmeadow';
}
function hud(dt) {
  if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').classList.remove('show');
  hudAcc += dt;
  if (hudAcc < 0.066) return;
  const step = hudAcc;
  hudAcc = 0;
  const f = game.flight;
  const speedEl = $('speed');
  speedEl.textContent = Math.round(f.speed * 3.6);
  speedEl.parentElement.classList.toggle('fast', f.speed > SPEEDS.BOOST * 0.82 || f.boosting > 0.35);
  const gustFill = $('gustFill');
  gustFill.style.width = `${Math.round(f.gust * 100)}%`;
  gustFill.parentElement.classList.toggle('boosting', f.boosting > 0.2);
  gustFill.parentElement.classList.toggle('charging', (f.charging || 0) > 0.25);
  // compass to the nearest seed, relative to our heading
  const near = game.seeds.nearest(f.pos);
  const comp = $('compass');
  if (near) {
    const brg = Math.atan2(near.seed.x - f.pos.x, -(near.seed.z - f.pos.z)) - f.yaw;
    comp.firstElementChild.style.transform = `rotate(${(brg * 180) / Math.PI}deg)`;
    $('seedDist').textContent = `${Math.round(near.dist / 10) * 10} m`;
  } else comp.style.display = 'none';
  // place names: announce a new region once we have clearly settled into it
  if (game.state === 'play') {
    const name = tr(placeName());
    if (name !== placeNow) { placeNow = name; placeHold = 0; }
    placeHold += step;
    if (placeHold > 1.2 && placeShown !== placeNow) {
      placeShown = placeNow;
      const el = $('place');
      el.classList.remove('show');
      setTimeout(() => { el.textContent = placeShown; el.classList.add('show'); }, 350);
    }
  }
}

// ---------------------------------------------------------------------------------- debug hooks
/** Free camera: position + yaw/pitch in degrees (yaw 0 looks north, +yaw turns east). */
game.view = (x, y, z, yaw = 0, pitch = 0) => {
  game.freeCam = true;
  camera.position.set(x, y, z);
  camera.rotation.set(0, 0, 0);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = (-yaw * Math.PI) / 180;
  camera.rotation.x = (pitch * Math.PI) / 180;
  camera.updateMatrixWorld();
  game.fov = 64;
  pipeline.hasPrev = false;
  return [x, y, z];
};
game.viewAGL = (x, agl, z, yaw = 0, pitch = 0) => game.view(x, Math.max(game.terrain.heightAt(x, z), 0) + agl, z, yaw, pitch);
/** Put the rider somewhere and let the chase camera follow again. */
game.fly = (x, z, agl = 6, yawDeg = 0, speed = SPEEDS.CRUISE, pitchDeg = 0) => {
  game.freeCam = false;
  game.wake.reset();
  game.vortex.reset();
  for (const r of game.fx.ribbons) r.reset();
  const f = game.flight;
  f.place(x, z, agl, yawDeg);
  f.speed = speed;
  f.pitch = (pitchDeg * Math.PI) / 180;
  game.chase.snap();
  pipeline.hasPrev = false;
};
/** Run the sim for a while under a fixed control input (scripted captures). */
game.sim = (seconds, ctl = {}, dt = 1 / 60) => {
  const c = { turn: 0, pitch: 0, boost: false, brake: false, ...ctl };
  const n = Math.round(seconds / dt);
  for (let i = 0; i < n; i++) {
    game.time += dt;
    U.uTime.value = game.time;
    advance(dt, c);
  }
  applyFov();
  game.override = c;
  const f = game.flight;
  return { pos: f.pos.toArray().map((v) => +v.toFixed(1)), agl: +f.agl.toFixed(2), speed: +f.speed.toFixed(1), pitch: +f.pitch.toFixed(2) };
};
/**
 * Render at an exact size and save the frame to .shots/<name>.jpg through the dev server.
 * steps > 1 advances the simulation first (so motion blur and particles have history).
 */
game.shot = async (name = 'shot', w = 1920, h = 1080, steps = 2, dt = 1 / 60) => {
  game.capturing = true;
  const keepScale = pipeline.scale;
  pipeline.scale = 1;
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    pipeline.setSize(w, h, 1);
    camera.aspect = w / h;
    applyFov();
    for (let i = 0; i < steps; i++) {
      if (!game.paused) step(dt);
      render(dt);
    }
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.93));
    const res = await fetch(`/__save/${name}.jpg`, { method: 'POST', body: blob });
    return `${name}.jpg ${res.status} ${blob.size}`;
  } finally {
    game.capturing = false;
    pipeline.scale = keepScale;
    resize();
  }
};

boot().catch((e) => {
  console.error(e);
  $('loadStatus').textContent = t('failed to load: {msg}', { msg: e.message });
});
