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
  'keys.hud': '<kbd>P</kbd> hide HUD · <kbd>M</kbd> mute · <kbd>J</kbd> journal',
  'hint.flip': '<kbd>Q</kbd> kickflip',
  'hint.land': '<kbd>Space</kbd><kbd>Space</kbd> land on a tower',
  'prompt.takeoff': '<kbd>Space</kbd> to take off',
  'prompt.coming': 'coming in to <em>{name}</em>',
  'prompt.breaksOff': '<small><kbd>Shift</kbd> breaks off</small>',
  'prompt.land': '<kbd>Space</kbd><span class="x2">×2</span> to land<em>{name}</em>',
  'journal.title': "the rider's journal",
  'journal.close': '<kbd>J</kbd> close',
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
