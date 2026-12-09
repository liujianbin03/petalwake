// Translations. A key is either the English text itself or, where the text carries markup, a short
// id from HTML below; a language pack gives the other wording, and anything it leaves out shows in
// English. Which language: ?lang=… in the URL, else the one picked on the title screen
// (localStorage), else the default.
import zhCN from './zh-CN.js';

export const DEFAULT = 'zh-CN';
/** [code, its own name]: what the picker on the title screen offers. */
export const LANGS = [['zh-CN', '简体中文'], ['en', 'English']];
const PACKS = { 'zh-CN': zhCN };
const STORE = 'petalwake.lang';
const urlLang = new URLSearchParams(location.search).get('lang');

function saved() {
  try { return localStorage.getItem(STORE); } catch { return null; }   // (private windows and embeds may refuse)
}
const known = (l) => LANGS.some(([code]) => code === l);
export const lang = [urlLang, saved(), DEFAULT].find(known);
const pack = PACKS[lang];

/** Markup-carrying keys (the English); plain text is its own key. */
const HTML = {
  'keys.dive': '<kbd>W</kbd><kbd>S</kbd> dive · climb',
  'keys.bank': '<kbd>A</kbd><kbd>D</kbd> bank',
  'keys.gust': '<kbd>Shift</kbd> ride the gust',
  'keys.ease': '<kbd>Space</kbd> ease up',
  'keys.mouse': '<kbd>Mouse</kbd> steer · <kbd>C</kbd> camera · <kbd>I</kbd> invert pitch',
  'keys.hud': '<kbd>P</kbd> hide HUD · <kbd>M</kbd> mute · <kbd>J</kbd> journal · <kbd>Tab</kbd> map · <kbd>V</kbd> weather · <kbd>G</kbd> land · <kbd>F</kbd> photo',
  'hint.flip': '<kbd>Q</kbd> kickflip',
  'hint.land': '<kbd>Space</kbd><kbd>Space</kbd> land on a tower',
  'prompt.takeoff': '<kbd>Space</kbd> to take off',
  'prompt.coming': 'coming in to <em>{name}</em>',
  'prompt.breaksOff': '<small><kbd>Shift</kbd> breaks off</small>',
  'prompt.land': '<kbd>Space</kbd><span class="x2">×2</span> to land<em>{name}</em>',
  'journal.title': "the rider's journal",
  'journal.close': '<kbd>J</kbd> close',
  'map.title': 'Island Chart (Tab)',
  'map.kicker': 'nautical chart of the island',
  'map.chartTitle': 'Petalwake Island Chart',
  'map.close': 'Close (Tab / Esc)',
  'map.baking': 'Painting the island chart…',
  'map.center': 'Center on rider (C)',
  'map.centerShort': 'Locate',
  'map.reset': 'Reset island view (R)',
  'map.resetShort': 'Reset',
  'map.zoomIn': 'Zoom in (+)',
  'map.zoomOut': 'Zoom out (-)',
  'map.layer.pads': 'Landing Pads',
  'map.layer.seeds': 'Wind Seeds',
  'map.layer.places': 'Secrets',
  'map.layer.windrings': 'Wind Courses',
  'map.layer.trails': 'Flight Trail',
  'map.minimap': 'Flight Minimap',
  'map.minimapOn': 'Flight minimap shown (N)',
  'map.minimapOff': 'Flight minimap hidden',
  'map.footerHint': '<kbd>Drag</kbd> pan · <kbd>Wheel</kbd> zoom · <kbd>Click</kbd> jade beacon · <kbd>Tab</kbd> close',
  'map.stat.seeds': 'Wind Seeds collected',
  'map.stat.places': 'Hidden Treasures found',
  'map.stat.deliveries': 'Parcels delivered',
  'map.stat.seals': 'Golden Wax Seals',
  'map.waterfall': 'Hollowmere Falls',
  'map.lighthouse': 'Lantern Light',
  'map.route': 'Wind Course',
  'map.noRecord': 'No record yet',
  'map.tag.windring': 'Wind Course Start',
  'map.tag.pad': 'Landing Pad',
  'map.tag.waypoint': 'Jade Wind Beacon',
  'map.bestTime': 'Best',
  'map.gates': 'rings',
  'map.windringDesc': 'Fly through the opening ring to start a calm wind-ring time trial.',
  'map.splinterZone': 'Starlight Resonance',
  'map.splinterHint': 'An undiscovered secret hums softly somewhere inside this nebula.',
  'map.seedTitle': 'Wind Seed',
  'map.seedCollected': 'Caught',
  'map.seedDrifting': 'Adrift',
  'map.seedKind.meadow': 'Drifting over the flower meadows',
  'map.seedKind.water': 'Skimming close above the water',
  'map.seedKind.stack': 'Resting atop the sea stacks',
  'map.seedKind.cliff': 'Suspended along the coastal cliffs',
  'map.seedKind.summit': 'Hovering high over the summit',
  'map.waypoint': 'Jade Wind Beacon',
  'map.waypointSet': 'Jade wind beacon placed',
  'map.waypointSetNamed': 'Navigating to · {name}',
  'map.waypointCleared': 'Jade wind beacon cleared',
  'map.waypointArrived': 'Arrived at your jade wind beacon',
  'map.waypointArrivedNamed': 'Arrived · {name}',
  'map.waypointDesc': 'A gentle jade light pillar marks this spot across the island.',
  'map.elevation': 'Elevation',
  'map.clickAction': 'Click for options',
  'map.distanceLabel': 'Bearing & distance',
  'map.setNav': 'Set Beacon',
  'map.clearWaypoint': 'Clear Beacon',
  'map.rideWind': 'Ride the Wind',
  'map.warped': 'Carried on the wind · {name}',
};

/** A line of interface text, with {name} placeholders filled from `args`. */
export function t(key, args) {
  let s = (pack && pack[key]) || HTML[key] || key;
  if (args) for (const k in args) s = s.replaceAll(`{${k}}`, args[k]);
  return s;
}

/** A name out of the game's data (a place, a treasure, a pad): in this language where there is one. */
export const tr = (name) => (name && pack && pack[name]) || name;

/** Remember the choice and start again (?lang= in the URL keeps overriding it). */
export function setLang(code) {
  try { localStorage.setItem(STORE, code); } catch { /* it lasts the visit */ }
  location.reload();
}

/** Text marked up in the page with data-i18n / data-i18n-title, and the language picker. */
export function applyDom() {
  document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-i18n]')) e.innerHTML = t(e.dataset.i18n);
  for (const e of document.querySelectorAll('[data-i18n-title]')) e.title = t(e.dataset.i18nTitle);
  const pick = document.getElementById('lang');
  if (!pick) return;
  for (const [code, name] of LANGS) pick.add(new Option(name, code, code === lang, code === lang));
  pick.addEventListener('change', () => setLang(pick.value));
}
