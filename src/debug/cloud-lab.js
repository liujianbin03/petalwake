// A small, dependency-free visual review bench for the Takram clouds. Open with ?cloudlab.
// It deliberately lives outside the game UI: presets are reproducible starting points, and every
// slider changes the live renderer so a frame and its parameters can be reviewed together.

const CSS = `
#cloudLab{position:fixed;z-index:20;right:12px;top:12px;bottom:12px;width:326px;max-width:calc(100vw - 24px);display:flex;flex-direction:column;color:#edf3fb;background:rgba(9,17,28,.91);border:1px solid rgba(255,255,255,.16);border-radius:12px;box-shadow:0 16px 60px rgba(0,0,0,.35);backdrop-filter:blur(16px);font:12px/1.35 Karla,"PingFang SC",system-ui,sans-serif;letter-spacing:0;text-shadow:none}
#cloudLab *{box-sizing:border-box}#cloudLab header{display:flex;align-items:center;gap:8px;padding:13px 14px 10px;border-bottom:1px solid rgba(255,255,255,.12)}
#cloudLab header strong{font-size:15px;font-weight:600}#cloudLab header small{opacity:.58;flex:1;overflow:hidden;text-overflow:ellipsis}
#cloudLab .clBody{overflow:auto;padding:0 12px 12px;scrollbar-width:thin}#cloudLab section{padding:10px 0;border-bottom:1px solid rgba(255,255,255,.09)}
#cloudLab h2{margin:0 0 8px;font-size:10px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;opacity:.55}
#cloudLab button,#cloudLab select{color:#edf3fb;background:#1b2a3c;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:5px 8px;font:inherit;cursor:pointer}
#cloudLab button:hover,#cloudLab select:hover{background:#263c53}#cloudLab button:disabled{opacity:.45;cursor:wait}
#cloudLab .clButtons{display:flex;gap:5px;flex-wrap:wrap}#cloudLab .clButtons button.active{border-color:#9fc9ff;background:#294663}
#cloudLab label{display:grid;grid-template-columns:104px 1fr 44px;align-items:center;gap:7px;min-height:27px}
#cloudLab label>span:first-child{opacity:.76;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#cloudLab input[type=range]{width:100%;height:16px;margin:0;accent-color:#9fc9ff}#cloudLab output{text-align:right;font-variant-numeric:tabular-nums;opacity:.72}
#cloudLab label.check{display:flex;gap:8px;min-height:26px;cursor:pointer}#cloudLab input[type=checkbox]{margin:0;accent-color:#9fc9ff}
#cloudLab .clChecks{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}#cloudLab .clLayer{margin:7px 0 10px;padding:7px 8px;background:rgba(255,255,255,.035);border-radius:7px}
#cloudLab .clLayerTitle{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}#cloudLab .clLayerTitle label{min-height:20px}
#cloudLab .clNote{opacity:.56;margin:7px 0}#cloudLab footer{padding:8px 14px;border-top:1px solid rgba(255,255,255,.1);opacity:.7;min-height:30px}
#cloudLab textarea{width:100%;height:150px;margin-top:8px;resize:vertical;color:#dce8f5;background:#08111d;border:1px solid rgba(255,255,255,.14);border-radius:6px;font:10px/1.4 ui-monospace,monospace;padding:7px}
#cloudLab .clClose{margin-left:auto;padding:2px 7px;font-size:16px;border:0;background:transparent}
`;

const CAMERAS = {
  cruise: [-180, 180, 780, 140, 0],
  mountain: [-260, 520, 1150, 46.7, -2.8],
  sea: [1500, 40, 1500, 200, 3],
  high: [-300, 800, 900, 142, -22],
};
const NEUTRAL = { exposure: 1, blur: 0, bloom: 0, rays: 0, saturation: 1, contrast: 1 };
const GAME_GRADE = { exposure: 1, blur: 1, bloom: 0.085, rays: 0.55, saturation: 1.12, contrast: 1.04 };

export function mountCloudLab(game) {
  if (game.stylized && !game.takram) return mountStylizedLab(game);
  const clouds = game.takram;
  if (!clouds) return null;
  const effect = clouds.effect;
  const wasPaused = game.paused;
  game.paused = true;
  document.exitPointerLock?.();

  const root = document.createElement('aside');
  root.id = 'cloudLab';
  const style = document.createElement('style');
  style.textContent = CSS;
  root.appendChild(style);
  root.innerHTML += `
    <header><strong>Cloud Lab</strong><small></small><button class="clClose" title="Close">×</button></header>
    <div class="clBody">
      <section><h2>Presets</h2><div class="clButtons" id="clPresets"></div>
        <div class="clNote">Same weather volumes, reproducible starting points. Official keeps Takram's reference quality.</div></section>
      <section><h2>Isolation</h2><div class="clChecks" id="clIsolation"></div></section>
      <section><h2>Weather & light</h2><div id="clWeather"></div></section>
      <section><h2>Cloud layers</h2><div id="clLayers"></div></section>
      <section><h2>Rendering</h2><div id="clRendering"></div></section>
      <section><h2>Camera & capture</h2><div class="clButtons" id="clCameras"></div>
        <div style="height:6px"></div><div class="clButtons" id="clActions"></div>
        <textarea id="clJson" hidden readonly spellcheck="false"></textarea></section>
    </div><footer></footer>`;
  document.body.appendChild(root);
  const $ = (q) => root.querySelector(q);
  const controls = [];
  let neutral = false;

  const button = (parent, label, onClick, key) => {
    const el = document.createElement('button');
    el.textContent = label;
    if (key) el.dataset[key] = label;
    el.addEventListener('click', () => onClick(el));
    parent.appendChild(el);
    return el;
  };
  const slider = (parent, label, min, max, step, get, set, format = (v) => v) => {
    const row = document.createElement('label');
    const name = document.createElement('span'); name.textContent = label;
    const input = document.createElement('input'); input.type = 'range'; input.min = min; input.max = max; input.step = step;
    const output = document.createElement('output');
    input.addEventListener('input', () => { set(+input.value); output.value = format(+input.value); });
    row.append(name, input, output); parent.appendChild(row);
    controls.push(() => { const value = get(); input.value = value; output.value = format(value); });
    return input;
  };
  const check = (parent, label, get, set) => {
    const row = document.createElement('label'); row.className = 'check';
    const input = document.createElement('input'); input.type = 'checkbox';
    const text = document.createElement('span'); text.textContent = label;
    input.addEventListener('change', () => set(input.checked));
    row.append(input, text); parent.appendChild(row);
    controls.push(() => { input.checked = !!get(); });
    return input;
  };
  const select = (parent, label, options, get, set) => {
    const row = document.createElement('label');
    const name = document.createElement('span'); name.textContent = label;
    const input = document.createElement('select');
    for (const value of options) { const option = document.createElement('option'); option.value = value; option.textContent = value; input.appendChild(option); }
    input.addEventListener('change', () => set(input.value));
    row.append(name, input, document.createElement('span')); parent.appendChild(row);
    controls.push(() => { input.value = get(); });
    return input;
  };
  const sync = () => {
    for (const update of controls) update();
    $('header small').textContent = `${clouds.preset} · ${clouds.quality}`;
    for (const el of $('#clPresets').children) el.classList.toggle('active', el.dataset.preset === clouds.preset);
  };
  const grade = () => Object.assign(game.pipeline.params, neutral ? NEUTRAL : GAME_GRADE);

  for (const preset of ['petalwake', 'official', 'previous']) {
    const el = button($('#clPresets'), preset, () => { clouds.applyPreset(preset); sync(); });
    el.dataset.preset = preset;
  }
  check($('#clIsolation'), 'Takram volumes', () => clouds.on, (v) => { clouds.on = v; });
  check($('#clIsolation'), 'Baked cumulus', () => game.sky.deck.value > 0, (v) => { game.sky.deck.value = v ? 1 : 0; });
  check($('#clIsolation'), 'Baked cirrus', () => game.sky.cirrus.value > 0, (v) => { game.sky.cirrus.value = v ? 1 : 0; });
  for (let i = 0; i < 3; i++) check($('#clIsolation'), `Layer ${i}`, () => clouds.layerVisible[i], (v) => { clouds.setLayerVisible(i, v); });

  slider($('#clWeather'), 'Coverage', 0, 0.6, 0.01, () => effect.coverage, (v) => { effect.coverage = v; }, (v) => v.toFixed(2));
  slider($('#clWeather'), 'Weather repeat', 10, 500, 5, () => effect.localWeatherRepeat.x, (v) => effect.localWeatherRepeat.setScalar(v), (v) => v.toFixed(0));
  slider($('#clWeather'), 'Shape repeat', 0.0001, 0.002, 0.00005, () => effect.shapeRepeat.x, (v) => effect.shapeRepeat.setScalar(v), (v) => v.toFixed(5));
  slider($('#clWeather'), 'Detail repeat', 0.001, 0.01, 0.0005, () => effect.shapeDetailRepeat.x, (v) => effect.shapeDetailRepeat.setScalar(v), (v) => v.toFixed(4));
  slider($('#clWeather'), 'Cloud gain', 0, 12, 0.1, () => clouds.gain, (v) => { clouds.gain = v; }, (v) => v.toFixed(1));
  slider($('#clWeather'), 'Sky light', 0, 8, 0.1, () => effect.skyLightScale, (v) => { effect.skyLightScale = v; }, (v) => v.toFixed(1));
  slider($('#clWeather'), 'Ground bounce', 0, 4, 0.1, () => effect.groundBounceScale, (v) => { effect.groundBounceScale = v; }, (v) => v.toFixed(1));

  for (let i = 0; i < 3; i++) {
    const box = document.createElement('div'); box.className = 'clLayer';
    const title = document.createElement('div'); title.className = 'clLayerTitle';
    check(title, `Layer ${i}`, () => clouds.layerVisible[i], (v) => { clouds.setLayerVisible(i, v); sync(); });
    box.appendChild(title); $('#clLayers').appendChild(box);
    const layer = () => effect.cloudLayers[i];
    slider(box, 'Altitude', 0, 9000, 50, () => layer().altitude, (v) => { layer().altitude = v; }, (v) => `${v.toFixed(0)}m`);
    slider(box, 'Height', 0, 2500, 25, () => layer().height, (v) => { clouds.setLayerHeight(i, v); }, (v) => `${v.toFixed(0)}m`);
    slider(box, 'Density', 0, 0.5, 0.001, () => layer().densityScale, (v) => { layer().densityScale = v; }, (v) => v.toFixed(3));
    slider(box, 'Shape amount', 0, 1, 0.02, () => layer().shapeAmount, (v) => { layer().shapeAmount = v; }, (v) => v.toFixed(2));
    slider(box, 'Detail amount', 0, 1, 0.05, () => layer().shapeDetailAmount, (v) => { layer().shapeDetailAmount = v; }, (v) => v.toFixed(2));
  }

  select($('#clRendering'), 'Quality', ['high', 'low'], () => clouds.quality, (v) => { clouds.setQuality(v); sync(); });
  select($('#clRendering'), 'Resolution', [1, 0.75, 0.67, 0.6, 0.5, 0.34], () => effect.resolutionScale, (v) => { effect.resolutionScale = +v; });
  check($('#clRendering'), 'Temporal upscale', () => effect.temporalUpscale, (v) => { effect.temporalUpscale = v; });
  check($('#clRendering'), 'Shape detail', () => effect.shapeDetail, (v) => { effect.shapeDetail = v; });
  check($('#clRendering'), 'Turbulence', () => effect.turbulence, (v) => { effect.turbulence = v; });
  check($('#clRendering'), 'Takram haze', () => effect.haze, (v) => { effect.haze = v; });
  check($('#clRendering'), 'Neutral grade', () => neutral, (v) => { neutral = v; grade(); });
  check($('#clRendering'), 'Pause simulation', () => game.paused, (v) => { game.paused = v; });

  for (const [name, pose] of Object.entries(CAMERAS)) button($('#clCameras'), name, () => game.view(...pose));
  button($('#clActions'), 'Save shot', async (el) => {
    el.disabled = true;
    $('footer').textContent = 'Capturing 12 frames…';
    try {
      const name = `cloudlab_${clouds.preset}`;
      $('footer').textContent = await game.shot(name, 1280, 720, 12) + ' → .shots/';
    } finally { el.disabled = false; }
  });
  button($('#clActions'), 'Copy JSON', async () => {
    const data = JSON.stringify({ clouds: clouds.settings(), baked: { deck: game.sky.deck.value, cirrus: game.sky.cirrus.value }, neutral }, null, 2);
    const area = $('#clJson'); area.hidden = false; area.value = data; area.focus(); area.select();
    try { await navigator.clipboard.writeText(data); $('footer').textContent = 'Parameters copied.'; }
    catch { $('footer').textContent = 'Select and copy the JSON below.'; }
  });
  const close = () => {
    game.paused = wasPaused;
    root.remove();
    delete game.cloudLab;
  };
  $('.clClose').addEventListener('click', close);
  root.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
  sync();
  $('footer').textContent = 'Paused for review. Camera buttons use PW.view.';
  game.cloudLab = { root, sync, close, capture: (name) => game.shot(name, 1280, 720, 12) };
  return game.cloudLab;
}

function mountStylizedLab(game) {
  const clouds = game.stylized;
  const P = clouds.params;
  const wasPaused = game.paused;
  document.exitPointerLock?.();

  const root = document.createElement('aside');
  root.id = 'cloudLab';
  const style = document.createElement('style');
  style.textContent = CSS;
  root.appendChild(style);
  root.innerHTML += `
    <header><strong>Cloud Lab</strong><small>stylized · 3D MSAA</small><button class="clClose" title="Close">×</button></header>
    <div class="clBody">
      <section><h2>Layers</h2><div class="clChecks" id="clLayers"></div></section>
      <section><h2>Ghibli Shading & Shape</h2><div id="clShape"></div></section>
      <section><h2>Wake & Fly-through</h2><div id="clWake"></div>
        <div style="height:6px"></div><div class="clButtons" id="clTest"></div></section>
      <section><h2>Camera & Capture</h2><div class="clButtons" id="clCameras"></div>
        <div style="height:6px"></div><div class="clButtons" id="clActions"></div>
        <textarea id="clJson" hidden readonly spellcheck="false"></textarea></section>
    </div><footer></footer>`;
  document.body.appendChild(root);
  const $ = (q) => root.querySelector(q);
  const controls = [];

  const button = (parent, label, onClick) => {
    const el = document.createElement('button');
    el.textContent = label;
    el.addEventListener('click', () => onClick(el));
    parent.appendChild(el);
    return el;
  };
  const slider = (parent, label, min, max, step, get, set, format = (v) => v) => {
    const row = document.createElement('label');
    const name = document.createElement('span'); name.textContent = label;
    const input = document.createElement('input'); input.type = 'range'; input.min = min; input.max = max; input.step = step;
    const output = document.createElement('output');
    input.addEventListener('input', () => { set(+input.value); output.value = format(+input.value); });
    row.append(name, input, output); parent.appendChild(row);
    controls.push(() => { const value = get(); input.value = value; output.value = format(value); });
  };
  const check = (parent, label, get, set) => {
    const row = document.createElement('label'); row.className = 'check';
    const input = document.createElement('input'); input.type = 'checkbox';
    const text = document.createElement('span'); text.textContent = label;
    input.addEventListener('change', () => set(input.checked));
    row.append(input, text); parent.appendChild(row);
    controls.push(() => { input.checked = !!get(); });
  };
  const sync = () => {
    for (const u of controls) u();
    const s = clouds.settings();
    $('header small').textContent = `stylized · ${s.visibleClouds}/${s.clouds} clouds`;
  };

  check($('#clLayers'), '3D Clouds', () => clouds.on, (v) => { clouds.on = v; });
  check($('#clLayers'), 'High cirrus', () => game.sky.cirrus.value > 0, (v) => { game.sky.cirrus.value = v ? 0.28 : 0; });
  check($('#clLayers'), 'Low clouds', () => P.showLow, (v) => { P.showLow = v; });
  check($('#clLayers'), 'Mid cumulus', () => P.showMid, (v) => { P.showMid = v; });
  check($('#clLayers'), 'Horizon ring', () => P.showHorizon, (v) => { P.showHorizon = v; });
  check($('#clLayers'), 'Pause sim', () => game.paused, (v) => { game.paused = v; });

  slider($('#clShape'), 'Billow fluff', 0, 2, 0.05, () => P.fluff, (v) => { P.fluff = v; }, (v) => v.toFixed(2));
  slider($('#clShape'), 'Edge softness', 0, 1, 0.02, () => P.softness, (v) => { P.softness = v; }, (v) => v.toFixed(2));
  slider($('#clShape'), 'Shadow depth', 0, 1.4, 0.02, () => P.shadowDepth, (v) => { P.shadowDepth = v; }, (v) => v.toFixed(2));
  slider($('#clShape'), 'Silver lining', 0, 2, 0.05, () => P.silver, (v) => { P.silver = v; }, (v) => v.toFixed(2));
  slider($('#clShape'), 'Sun warmth', 0, 1.5, 0.05, () => P.warmth, (v) => { P.warmth = v; }, (v) => v.toFixed(2));
  slider($('#clShape'), 'Cloud scale', 0.6, 1.5, 0.02, () => P.scale, (v) => { P.scale = v; }, (v) => v.toFixed(2));
  slider($('#clShape'), 'Altitude shift', -150, 300, 10, () => P.altitudeOffset, (v) => { P.altitudeOffset = v; }, (v) => `${v.toFixed(0)}m`);
  slider($('#clWake'), 'Wake carving', 0, 2.5, 0.05, () => P.wakeStrength, (v) => { P.wakeStrength = v; }, (v) => v.toFixed(2));
  slider($('#clWake'), 'Cloud wisps', 0, 2.0, 0.05, () => P.wispStrength, (v) => { P.wispStrength = v; }, (v) => v.toFixed(2));

  button($('#clTest'), 'Fly into cloud', () => { game.paused = false; clouds.enter(0); sync(); });
  button($('#clTest'), 'Skim cloud top', () => { game.paused = false; clouds.skimTop(0); sync(); });
  button($('#clTest'), '3-Cloud chain', () => { game.paused = false; clouds.chainRun(); sync(); });

  for (const [name, pose] of Object.entries(CAMERAS)) button($('#clCameras'), name, () => { game.view(...pose); sync(); });
  button($('#clActions'), 'Copy JSON', async () => {
    const data = JSON.stringify(clouds.settings(), null, 2);
    const area = $('#clJson'); area.hidden = false; area.value = data; area.focus(); area.select();
    try { await navigator.clipboard.writeText(data); $('footer').textContent = 'Parameters copied.'; }
    catch { $('footer').textContent = 'Select and copy the JSON below.'; }
  });

  const close = () => {
    game.paused = wasPaused;
    root.remove();
    delete game.cloudLab;
  };
  $('.clClose').addEventListener('click', close);
  root.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
  sync();
  $('footer').textContent = 'Live 3D Stylized Cloud Lab (full-res MSAA).';
  game.cloudLab = { root, sync, close };
  return game.cloudLab;
}
