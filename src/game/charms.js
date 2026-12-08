// Light Curio Charms: turn the 12 hidden-place treasures into equippable charms (up to 2 active).
// Persisted in localStorage under `petalwake.charms.v1`.
//
// Core 4 charms (full audiovisual mechanics):
//   - gale_whistle      (狂风哨): press R (10s cd) for synthesized wind-whistle, tailwind surge,
//                                 air shock ring & 12s seagull wingman escort formation.
//   - windwrights_bell  (造风人的铃): spatialized StereoPannerNode bronze bell ping when within 320m
//                                 of the nearest undiscovered treasure or uncollected wind seed.
//   - ember_egg         (余烬之卵): warm amber-gold ember sparks streaming from the broom tail,
//                                 full blaze in snow/snow_night, gentle golden shimmer in clear sky.
//   - sky_splinter      (天穹碎片): silver-blue stardust trail in night/snow_night/dusk + poetic
//                                 celestial star-arc in pipeline.overlay guiding toward the nearest
//                                 undiscovered hidden treasure.
// Plus 8 lightweight poetic blessings for the remaining treasures so every find feels alive.
import * as THREE from 'three';
import { U } from '../core/ctx.js';
import { KIND, SPR } from '../fx/particles.js';
import { SPEEDS } from '../player/flight.js';
import { lang } from '../i18n/index.js';

const STORAGE_KEY = 'charms.v1';
const FULL_STORAGE_KEY = `petalwake.${STORAGE_KEY}`;
const MAX_EQUIP = 2;
const WHISTLE_CD = 10.0;
const ESCORT_DUR = 12.0;
const BELL_RANGE = 320.0;
const ARC_SEGS = 56;

const isZh = () => String(lang || '').toLowerCase().startsWith('zh');
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rgbCss = (c) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 1) ** (1 / 2.2) * 255)).join(' ')})`;

// Crisp 16x16 inline SVG glyph paths for each treasure charm
const ICONS = {
  gale_whistle: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 9h8.5a2.5 2.5 0 1 0-2.2-3.7"/><path d="M2.5 13h11.5a2.2 2.2 0 1 1-1.8 3.4"/><path d="M5 6h3.5"/></svg>',
  windwrights_bell: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.2v1.3"/><path d="M5.5 13.5c.8-1.4 1.1-3.4 1.3-5.2a3.2 3.2 0 0 1 6.4 0c.2 1.8.5 3.8 1.3 5.2H5.5Z"/><path d="M8.5 15.8a1.8 1.8 0 0 0 3 0"/></svg>',
  ember_egg: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 2.8c3.2 3 4.8 6.4 4.8 9.2a4.8 4.8 0 1 1-9.6 0c0-2.8 1.6-6.2 4.8-9.2Z"/><path d="M10 9.4c1.2 1.1 1.8 2.2 1.8 3.2a1.8 1.8 0 1 1-3.6 0c0-1 .6-2.1 1.8-3.2Z"/></svg>',
  sky_splinter: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M10 2.2 12 7.8 17.8 10 12 12.2 10 17.8 8 12.2 2.2 10 8 7.8Z"/></svg>',
  unspilled_cup: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7.5h8.5v4.3a4.2 4.2 0 0 1-8.5 0V7.5Z"/><path d="M13 8.5h1.8a2 2 0 0 1 0 4H13"/><path d="M4.5 16h9"/></svg>',
  rain_thimble: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.2 14.2 10a4.6 4.6 0 1 1-8.4 0L10 3.2Z"/><path d="M8.2 12.4a1.8 1.8 0 0 0 2.4 1.6"/></svg>',
  tide_knot: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 10.5c2-3 4.5-3 7 0s5 3 7 0"/><path d="M3 14c2-3 4.5-3 7 0s5 3 7 0"/><path d="M6.5 6.5a3.5 3.5 0 0 1 7 0"/></svg>',
  lost_hour: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h8M6 16.5h8"/><path d="M7 3.5c0 3.4 3 4.8 3 6.5s-3 3.1-3 6.5M13 3.5c0 3.4-3 4.8-3 6.5s3 3.1 3 6.5"/></svg>',
  storm_marble: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="6.8"/><path d="M10.8 5.8 7.8 10.4h2.5l-1.1 3.8 3-4.6H9.7l1.1-3.8Z"/></svg>',
  moon_pearl: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M14.5 12.4A5.8 5.8 0 0 1 7.6 5.5a6.2 6.2 0 1 0 6.9 6.9Z"/><circle cx="13.8" cy="6.2" r="1.2" fill="currentColor" stroke="none"/></svg>',
  ferrylight: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 6.2h5l1 7.6h-7l1-7.6Z"/><path d="M8.2 6.2a1.8 1.8 0 0 1 3.6 0"/><path d="M10 9.2v2.4M6.5 16h7"/></svg>',
  song_bone: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3.5 13c2.5-5.5 7-7.5 13-5.5"/><path d="M6.5 14.8c2-2.6 5.2-3.6 9-2.2"/><circle cx="6.2" cy="8.5" r="1.1" fill="currentColor" stroke="none"/></svg>',
};

// Complete metadata table matching all 12 exact treasure.id values in assets/places/{west,east}.json
const CHARM_LIST = [
  {
    id: 'gale_whistle',
    placeId: 'shipless_mast',
    core: true,
    activeKey: 'R',
    nameZh: '狂风哨',
    nameEn: 'The Gale-Whistle',
    shortZh: '唤风顺飞 · 海鸥伴翼',
    shortEn: 'Tailwind & gull escort',
    descZh: '按 R 吹响风哨（冷却 10 秒）：唤起一阵顺风加速与气流环，并吸引海鸥群在接下来 12 秒内温柔伴飞左右翼。',
    descEn: 'Press R (10s cd) to blow a resonant wind-whistle: grants a gentle tailwind surge, shock ring, and calls seagulls to escort your wings for 12s.',
    color: [1.0, 0.80, 0.50],
  },
  {
    id: 'windwrights_bell',
    placeId: 'wish_pine',
    core: true,
    activeKey: null,
    nameZh: '造风人的铃',
    nameEn: "The Windwright's Bell",
    shortZh: '听风辨位 · 寻物铃鸣',
    shortEn: 'Directional treasure chimes',
    descZh: '接近 320 米内未发现的秘境宝物或风种子时，随距离由慢到快响起带左右声像的空灵铜铃，听风即可辨位。',
    descEn: 'Rings spatialized bronze chimes faster as you approach an undiscovered treasure or wind seed within 320m — follow the breeze by ear.',
    color: [1.0, 0.84, 0.48],
  },
  {
    id: 'ember_egg',
    placeId: 'kettle_pools',
    core: true,
    activeKey: null,
    nameZh: '余烬之卵',
    nameEn: 'The Ember Egg',
    shortZh: '琥珀火尾 · 暖破寒雪',
    shortEn: 'Warm amber ember trail',
    descZh: '飞行时扫帚尾迹洒出温暖闪烁的琥珀金余烬火星，在飘雪与雪夜中炽然绽放，晴日亦留微弱金芒。',
    descEn: 'Streams glowing amber-gold embers from the broom tail — blazing warmly through snow and snow-night, with a soft golden shimmer in clear skies.',
    color: [1.0, 0.58, 0.26],
  },
  {
    id: 'sky_splinter',
    placeId: 'starfall',
    core: true,
    activeKey: null,
    nameZh: '天穹碎片',
    nameEn: 'The Sky Splinter',
    shortZh: '星尘尾迹 · 穹顶星轨',
    shortEn: 'Stardust & sky-arc guide',
    descZh: '星夜、雪夜或黄昏飞行时洒落银蓝星尘，并在天际绘出微弱诗意的星轨光弧，遥指最近尚未发现的秘境宝物。',
    descEn: 'Sheds silver-blue stardust at night or dusk and traces a delicate celestial star-arc across the sky pointing toward the nearest undiscovered treasure.',
    color: [0.62, 0.90, 1.0],
  },
  {
    id: 'unspilled_cup',
    placeId: 'blossom_sister',
    core: false,
    activeKey: null,
    nameZh: '滴水未洒之杯',
    nameEn: 'The Unspilled Cup',
    shortZh: '稳如茶面 · 碰壁护速',
    shortEn: 'Softens wall bump speed loss',
    descZh: '即便狂风呼啸、擦碰岩壁或建筑，杯中茶亦不起波纹——大幅减缓碰壁带来的速度损失与颠簸。',
    descEn: 'Steady as unrippled tea — greatly softens speed loss and camera jolt whenever the broom glances off walls or rocks.',
    color: [1.0, 0.72, 0.84],
  },
  {
    id: 'rain_thimble',
    placeId: 'farewell_bridge',
    core: false,
    activeKey: null,
    nameZh: '初雨顶针',
    nameEn: 'Thimble of the First Rain',
    shortZh: '瀑涌虹瓣 · 满额回能',
    shortEn: 'Waterfall boost & rainbow petals',
    descZh: '冲破大瀑布时瞬间补满阵风并获额外顺风，绽放漫天彩虹花瓣雨；低掠水面时亦伴七彩露珠飞舞。',
    descEn: 'Bursting through the great waterfall refills gust to full with extra lift and a shower of rainbow petals; skimming water scatters prismatic droplets.',
    color: [0.62, 0.86, 1.0],
  },
  {
    id: 'tide_knot',
    placeId: 'marigold_wreck',
    core: false,
    activeKey: null,
    nameZh: '七潮结',
    nameEn: 'The Seven-Tide Knot',
    shortZh: '踏浪聚风 · 海面回能',
    shortEn: 'Faster gust recharge over sea',
    descZh: '低空掠过海面与河水时唤起潮汐共鸣，显著加快阵风能量回复，尾波溅起清透潮蓝光点。',
    descEn: 'Skimming low over ocean and river resonates with the seven tides, accelerating gust recharge with luminous sea-foam motes.',
    color: [0.55, 0.85, 1.0],
  },
  {
    id: 'lost_hour',
    placeId: 'clock_meadow',
    core: false,
    activeKey: null,
    nameZh: '溜走的时光',
    nameEn: 'The Hour That Got Away',
    shortZh: '逆流金沙 · 省风延航',
    shortEn: 'Gentler boost gust drain',
    descZh: '倒流的黄铜沙漏减缓时间流逝——御风加速时降低约三成阵风消耗，身后浮起缓升的逆流金沙。',
    descEn: 'Upward-falling brass sand slows the rush — reduces Shift boost gust drain by ~30% while floating tiny golden grains skyward.',
    color: [1.0, 0.84, 0.45],
  },
  {
    id: 'storm_marble',
    placeId: 'open_hand',
    core: false,
    activeKey: null,
    nameZh: '风暴弹珠',
    nameEn: 'The Storm Marble',
    shortZh: '雷芒破空 · 极速光环',
    shortEn: 'Storm sparks at top speed',
    descZh: '高速俯冲与突破音爆时，弹珠中的微缩雷雨苏醒——迸发紫蓝电光气流与强化极速冲击环。',
    descEn: 'Awakens the thumbnail thunderstorm inside at high speed — trails violet-azure storm sparks and empowers supersonic shock rings.',
    color: [0.72, 0.62, 1.0],
  },
  {
    id: 'moon_pearl',
    placeId: 'conch_garden',
    core: false,
    activeKey: null,
    nameZh: '月明珠',
    nameEn: 'The Moon Pearl',
    shortZh: '月华流萤 · 夜幕生辉',
    shortEn: 'Brightens night fireflies',
    descZh: '星夜、雪夜与黄昏时映照百年月华，在周身唤起更多盈亮流萤与银白珠光。',
    descEn: 'Radiates century-old moonlight at dusk and night, waking extra luminous fireflies and pearlescent motes around the broom.',
    color: [0.92, 0.90, 1.0],
  },
  {
    id: 'ferrylight',
    placeId: 'lantern_roots',
    core: false,
    activeKey: null,
    nameZh: '摆渡灯',
    nameEn: 'The Ferrylight',
    shortZh: '长明暖灯 · 照夜破雪',
    shortEn: 'Warmer, brighter broom lantern',
    descZh: '令扫帚提灯长明不熄，大幅增强灯笼暖光与照明半径，在暮色与风雪中撑开一圈融暖光晕。',
    descEn: 'Kindles the broom lantern brighter and wider, casting a generous warm amber halo even through twilight and snowfall.',
    color: [1.0, 0.76, 0.40],
  },
  {
    id: 'song_bone',
    placeId: 'whalebone_arbour',
    core: false,
    activeKey: null,
    nameZh: '歌之骨',
    nameEn: 'The Song Bone',
    shortZh: '潮蓝微光 · 深海鲸鸣',
    shortEn: 'Ocean glow & whale chords',
    descZh: '贴近海面低飞时，尾迹洒出荧光海蓝微光，潮风间不时传回低沉悠远的海鸣鲸歌和弦。',
    descEn: 'Gliding low above the waves sheds bioluminescent sea-blue light and occasionally echoes slow, deep whale-song chords.',
    color: [0.70, 0.90, 1.0],
  },
];

export const CHARM_META = new Map(CHARM_LIST.map((c) => [c.id, c]));
export const CHARM_IDS = CHARM_LIST.map((c) => c.id);

const RAINBOW_PETALS = [
  [0.98, 0.34, 0.48],
  [1.00, 0.62, 0.24],
  [1.00, 0.88, 0.32],
  [0.44, 0.90, 0.68],
  [0.42, 0.80, 1.00],
  [0.64, 0.56, 0.98],
  [0.98, 0.68, 0.88],
];

// ========================================================================= Sky Splinter Star-Arc
const ARC_VERT = /* glsl */`
precision highp float;
attribute vec3 aArc; // x = across (-1..1), y = along (0..1), z = fade
varying vec3 vArc;
varying vec3 vWorld;
void main() {
  vArc = aArc;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const ARC_FRAG = /* glsl */`
precision highp float;
uniform float uTime;
uniform float uAlpha;
uniform vec3 uCamPos;
varying vec3 vArc;
varying vec3 vWorld;

void main() {
  if (uAlpha < 0.005) discard;
  float across = abs(vArc.x);
  float u = clamp(vArc.y, 0.0, 1.0);
  float core = pow(max(1.0 - across, 0.0), 4.6);
  float halo = pow(max(1.0 - across, 0.0), 1.65) * 0.42;

  // Soft tapered ribbon ends + slow starlight pulses flowing from rider toward distant secret
  float endFade = smoothstep(0.0, 0.14, u) * smoothstep(1.0, 0.72, u);
  float flow = 0.58 + 0.42 * sin(u * 16.0 - uTime * 2.1);
  float spark1 = exp(-pow(fract(u * 2.0 - uTime * 0.24) - 0.5, 2.0) * 95.0);
  float spark2 = exp(-pow(fract(u * 3.0 - uTime * 0.17 + 0.37) - 0.5, 2.0) * 120.0);
  float beads = (spark1 * 0.85 + spark2 * 0.55) * pow(max(1.0 - across, 0.0), 2.4);

  // Subtle camera near-fade so the ribbon stays graceful in the sky
  float camFade = smoothstep(5.0, 18.0, distance(uCamPos, vWorld));
  float v = ((core + halo) * flow + beads) * endFade * vArc.z * uAlpha * camFade;
  if (v < 0.004) discard;

  vec3 col = mix(vec3(0.46, 0.84, 1.55), vec3(1.25, 1.38, 1.68), core + beads * 0.65);
  gl_FragColor = vec4(col * v, clamp(v * 0.55, 0.0, 0.85));
}
`;

export class Charms {
  constructor(game, store = null) {
    this.game = game;
    this.store = store;
    this.equipped = this._loadEquipped();
    this.time = 0;

    // Core 1: Gale-Whistle state & seagull escort pool
    this._whistleCd = 0;
    this._escortT = 0;
    this._escortBirds = [];
    this._origBirdBeforeRender = null;
    this._birdHooked = false;

    // Core 2: Windwright's Bell state
    this._bellTimer = 0.9;
    this._bellPulse = 0;
    this.bellState = { active: false, dist: Infinity, pan: 0, kind: null, interval: 0, targetId: null };

    // Core 3 & 4 particle accumulators
    this._accEmber = 0;
    this._accStar = 0;
    this._accHour = 0;
    this._accSong = 0;
    this._accPearl = 0;
    this._accTide = 0;
    this._accFerry = 0;
    this._accStorm = 0;
    this._accRain = 0;

    // Lightweight passive trackers
    this._prevSpeed = 42;
    this._prevBump = 0;
    this._rainFallCd = 0;
    this._stormBoomCd = 0;
    this._songChordCd = 2.0;

    // Ferrylight lantern hook
    this._lanternHooked = false;
    this._origLanternBeforeRender = null;
    this._standLanternHooked = null;
    this._origStandLanternBeforeRender = null;
    this._savedLanternDist = null;

    // Core 4: Sky Splinter overlay star-arc
    this._arcAlpha = 0;
    this._arcMesh = null;
    this._arcGeo = null;
    this._arcMat = null;
    this._arcPos = null;
    this._arcAttr = null;
    this._buildStarArc();

    // Scratch vectors (zero per-frame allocations)
    this._tail = new THREE.Vector3();
    this._v0 = new THREE.Vector3();
    this._p0 = new THREE.Vector3();
    this._p1 = new THREE.Vector3();
    this._p2 = new THREE.Vector3();
    this._pt = new THREE.Vector3();
    this._tan = new THREE.Vector3();
    this._toCam = new THREE.Vector3();
    this._side = new THREE.Vector3();

    // Minimal self-injected HUD badge
    this._hudEl = null;
    this._hudDirty = true;
    this._hudUiAcc = 0;
    this._initHud();

    // Self-mount onto game (window.PW.charms)
    if (this.game) this.game.charms = this;
  }

  // ========================================================================= Persistence & Meta
  _loadEquipped() {
    let raw = [];
    try {
      if (this.store && typeof this.store.get === 'function') {
        raw = this.store.get(STORAGE_KEY, []);
      } else if (typeof localStorage !== 'undefined') {
        raw = JSON.parse(localStorage.getItem(FULL_STORAGE_KEY) || '[]');
      }
    } catch {
      raw = [];
    }
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const id of raw) {
      if (typeof id === 'string' && CHARM_META.has(id) && !out.includes(id)) {
        out.push(id);
        if (out.length >= MAX_EQUIP) break;
      }
    }
    return out;
  }

  _saveEquipped() {
    const list = this.equipped.slice(0, MAX_EQUIP);
    try {
      if (this.store && typeof this.store.set === 'function') {
        this.store.set(STORAGE_KEY, list);
      } else if (typeof localStorage !== 'undefined') {
        localStorage.setItem(FULL_STORAGE_KEY, JSON.stringify(list));
      }
    } catch {
      /* private mode: stays in memory for this visit */
    }
  }

  _isDiscovered(id) {
    const places = this.game?.places;
    if (!places || !Array.isArray(places.list)) return true;
    const entry = places.list.find((p) => p.treasure && p.treasure.id === id);
    return !entry || !!entry.treasure.found;
  }

  /** Return localized + full charm metadata for a treasure id, or null if unknown. */
  getMeta(id) {
    const c = CHARM_META.get(id);
    if (!c) return null;
    const zh = isZh();
    return {
      ...c,
      icon: ICONS[c.id] || ICONS.sky_splinter,
      title: zh ? c.nameZh : c.nameEn,
      name: zh ? c.nameZh : c.nameEn,
      short: zh ? c.shortZh : c.shortEn,
      desc: zh ? c.descZh : c.descEn,
    };
  }

  /** Return metadata for all 12 charms in catalog order. */
  getAllMeta() {
    return CHARM_LIST.map((c) => this.getMeta(c.id));
  }

  getEquipped() {
    return this.equipped.slice();
  }

  isEquipped(id) {
    return this.equipped.includes(id);
  }

  /**
   * Toggle a charm equipped/unequipped. Enforces MAX_EQUIP (2) and requires the treasure to be found.
   * @returns {boolean} true if the charm is now equipped, false otherwise.
   */
  toggleEquip(id) {
    if (!CHARM_META.has(id)) return false;
    const idx = this.equipped.indexOf(id);
    if (idx >= 0) {
      this.equipped.splice(idx, 1);
      if (id === 'gale_whistle') this._releaseEscort(false);
      if (id === 'ferrylight') this._restoreLantern();
      this._saveEquipped();
      this._hudDirty = true;
      this._renderHud();
      this._playToggleSound(false);
      this.game?.places?.journal?.refresh?.();
      return false;
    }
    if (!this._isDiscovered(id)) return false;
    if (this.equipped.length >= MAX_EQUIP) {
      this.game?.toast?.(isZh() ? '最多同时佩戴 2 件护符，请先卸下一件' : 'Up to 2 charms equipped — unequip one first');
      return false;
    }
    this.equipped.push(id);
    this._saveEquipped();
    this._hudDirty = true;
    this._renderHud();
    this._playToggleSound(true);
    this.game?.places?.journal?.refresh?.();
    return true;
  }

  // ========================================================================= Debug Helpers (window.PW.charms)
  /** Debug: unlock all 12 hidden-place treasures immediately for inspection/testing. */
  debugUnlockAll() {
    const places = this.game?.places;
    if (!places || !Array.isArray(places.list)) return 0;
    let unlocked = 0;
    for (const p of places.list) {
      if (!p.treasure) continue;
      if (!p.treasure.found) {
        p.treasure.found = true;
        p.treasure.alive = 0;
        p.treasure.taken = 1;
        if (p.treasure.mesh) p.treasure.mesh.visible = false;
        unlocked++;
      }
    }
    places._save?.();
    places.journal?.refresh?.();
    return places.count;
  }

  /** Debug: unlock (if needed) and equip a charm id, replacing the oldest slot when already full. */
  debugEquip(id) {
    if (!CHARM_META.has(id)) return this.getEquipped();
    const places = this.game?.places;
    if (places && Array.isArray(places.list)) {
      const p = places.list.find((pl) => pl.treasure && pl.treasure.id === id);
      if (p && !p.treasure.found) {
        p.treasure.found = true;
        p.treasure.alive = 0;
        p.treasure.taken = 1;
        if (p.treasure.mesh) p.treasure.mesh.visible = false;
        places._save?.();
      }
    }
    if (!this.equipped.includes(id)) {
      while (this.equipped.length >= MAX_EQUIP) {
        const dropped = this.equipped.shift();
        if (dropped === 'gale_whistle') this._releaseEscort(false);
        if (dropped === 'ferrylight') this._restoreLantern();
      }
      this.equipped.push(id);
      this._saveEquipped();
    }
    this._hudDirty = true;
    this._renderHud();
    places?.journal?.refresh?.();
    return this.getEquipped();
  }

  debugUnequipAll() {
    if (this.equipped.includes('gale_whistle')) this._releaseEscort(false);
    if (this.equipped.includes('ferrylight')) this._restoreLantern();
    this.equipped.length = 0;
    this._saveEquipped();
    this._hudDirty = true;
    this._renderHud();
    this.game?.places?.journal?.refresh?.();
    return [];
  }

  debugState() {
    return {
      equipped: this.getEquipped(),
      whistleCd: +this._whistleCd.toFixed(2),
      escortRemaining: +this._escortT.toFixed(2),
      escortCount: this._escortBirds.length,
      bell: { ...this.bellState },
      starArcAlpha: +this._arcAlpha.toFixed(3),
      starArcVisible: !!this._arcMesh?.visible,
    };
  }

  // ========================================================================= Core 1: Gale-Whistle
  /** Trigger the Gale-Whistle active ability. Pass force=true for debug testing. */
  triggerWhistle(force = false) {
    const g = this.game;
    const f = g?.flight;
    if (!f) return false;
    if (!force) {
      if (!this.isEquipped('gale_whistle')) return false;
      if (this._whistleCd > 0) return false;
      if (f.auto || g.walk?.active || g.photoMode) return false;
    }

    this._whistleCd = WHISTLE_CD;
    this._escortT = ESCORT_DUR;

    // Gentle, exhilarating tailwind surge + partial gust refill + air shock ring
    f.speed = Math.min(SPEEDS.VMAX, Math.max(f.speed + 14.0, SPEEDS.CRUISE + 26.0));
    f.gust = Math.min(1.0, f.gust + 0.28);
    f.boostImpulse = Math.max(f.boostImpulse || 0, 0.72);
    f.bump = Math.max(f.bump || 0, 0.12);

    g.windrings?.triggerSonic?.(f.pos, f.fwd, {
      baseScale: 1.45,
      growScale: 6.4,
      dur: 0.56,
      driftSpeed: f.speed * 0.22,
      tint: [1.05, 0.96, 0.78],
    });

    // Wind-whistle golden breeze ring of motes & streaks
    const fx = g.fx;
    if (fx?.sprites) {
      const rx = Math.cos(f.yaw), rz = Math.sin(f.yaw);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + rand(-0.1, 0.1);
        const ca = Math.cos(a), sa = Math.sin(a);
        const rad = rand(1.1, 2.4);
        const x = f.pos.x + rx * ca * rad - f.fwd.x * 0.8;
        const y = f.pos.y + sa * rad * 0.75;
        const z = f.pos.z + rz * ca * rad - f.fwd.z * 0.8;
        const out = rand(3.5, 9.0);
        fx.sprites.spawn(x, y, z, f.vel.x * 0.5 + rx * ca * out, sa * out * 0.6 + 0.6, f.vel.z * 0.5 + rz * ca * out, {
          type: i % 3 === 0 ? SPR.STREAK : SPR.BLOB,
          r: 1.45, g: 1.24, b: 0.78,
          alpha: rand(0.45, 0.85),
          size: i % 3 === 0 ? rand(0.05, 0.09) : rand(0.08, 0.17),
          grow: 0.03,
          life: rand(0.6, 1.35),
          drag: 2.0, grav: -0.25, stretch: i % 3 === 0 ? 0.07 : 0, add: 1.0, wind: 0.4, wake: 0.7,
        });
      }
    }

    this._playWhistleSound();
    this._summonGullEscort();
    this._hudDirty = true;
    this._renderHud();
    return true;
  }

  _summonGullEscort() {
    const wr = this.game?.windrings;
    const f = this.game?.flight;
    if (!wr || !Array.isArray(wr.birds) || !wr.birds.length || !f) return;

    this._ensureBirdHook();

    // Reuse existing escort flock if whistle is blown again while gulls are still with us
    if (this._escortBirds.length > 0) {
      for (const e of this._escortBirds) e.joinT = Math.min(e.joinT, 1.0);
      return;
    }

    const rp = f.pos;
    const ranked = wr.birds
      .map((bird, idx) => ({ bird, idx, d: bird.pos.distanceTo(rp) }))
      .sort((a, b) => a.d - b.d);

    const count = Math.min(12, ranked.length);
    const hl = Math.hypot(f.fwd.x, f.fwd.z) || 1;
    const fx = f.fwd.x / hl, fz = f.fwd.z / hl;
    const rx = -fz, rz = fx;

    this._escortBirds = [];
    for (let k = 0; k < count; k++) {
      const { bird, idx, d } = ranked[k];
      const side = (k & 1) === 0 ? -1 : 1;
      const rank = (k >> 1); // 0..5 down each wing
      const saved = {
        homeX: bird.homeX,
        homeZ: bird.homeZ,
        homeY: bird.homeY,
        spd: bird.spd,
      };
      const startPos = bird.pos.clone();
      const startVel = bird.vel.clone();

      // If a gull is far across the island (>150m), glide it in gracefully from the sky flanks
      if (d > 150) {
        const entrySide = side * rand(38, 76);
        const entryBack = -rand(16, 48);
        const entryUp = rand(22, 46);
        startPos.set(
          rp.x + rx * entrySide + fx * entryBack,
          Math.max(rp.y + entryUp, (this.game.terrain?.heightAt?.(rp.x + rx * entrySide, rp.z + rz * entrySide) || 0) + 18),
          rp.z + rz * entrySide + fz * entryBack,
        );
        startVel.copy(f.fwd).multiplyScalar(Math.max(f.speed * 0.9, 28));
      }

      this._escortBirds.push({
        idx,
        bird,
        saved,
        side,
        rank,
        pos: startPos,
        vel: startVel,
        bank: bird.bank || 0,
        phase: bird.phase || 0,
        joinT: 0,
        bobSeed: k * 1.37 + 0.5,
      });
    }
  }

  _ensureBirdHook() {
    const wr = this.game?.windrings;
    if (this._birdHooked || !wr?.birdMesh) return;
    const mesh = wr.birdMesh;
    this._origBirdBeforeRender = mesh.onBeforeRender;
    const self = this;
    mesh.onBeforeRender = function patchedBirdBeforeRender(...args) {
      if (self._escortT > 0 && self._escortBirds.length) self._syncEscortBuffers();
      if (typeof self._origBirdBeforeRender === 'function') {
        self._origBirdBeforeRender.apply(this, args);
      }
    };
    this._birdHooked = true;
  }

  _updateGullEscort(dt) {
    if (this._escortT <= 0) return;
    this._escortT = Math.max(0, this._escortT - dt);
    if (this._escortT <= 0) {
      this._releaseEscort(true);
      return;
    }

    const g = this.game;
    const f = g?.flight;
    const wr = g?.windrings;
    if (!f || !wr || !this._escortBirds.length) return;

    const hl = Math.hypot(f.fwd.x, f.fwd.z) || 1;
    const fx = f.fwd.x / hl, fz = f.fwd.z / hl;
    const rx = -fz, rz = fx;
    const t = this.time;
    const fadeOut = clamp(this._escortT / 2.2, 0, 1); // gently fan outward in the last 2.2s
    const fanSpread = (1 - fadeOut) * 26.0;
    const fanLift = (1 - fadeOut) * 14.0;

    for (const e of this._escortBirds) {
      e.joinT += dt;
      const lat = e.side * (6.2 + e.rank * 3.1 + Math.sin(t * 0.9 + e.bobSeed) * 1.15 + fanSpread);
      const back = -(1.8 + e.rank * 2.95) + Math.cos(t * 0.75 + e.bobSeed) * 0.9;
      const up = 1.1 + e.rank * 0.72 + Math.sin(t * 1.45 + e.bobSeed) * 0.85 + fanLift;

      const tx = f.pos.x + rx * lat + fx * back;
      const tz = f.pos.z + rz * lat + fz * back;
      const groundFloor = Math.max(g.terrain?.heightAt?.(tx, tz) || 0, 0) + 5.5;
      const ty = Math.max(groundFloor, f.pos.y + up);

      // Keep windrings home target near formation during escort so underlying bird state stays calm
      e.bird.homeX = tx;
      e.bird.homeZ = tz;
      e.bird.homeY = ty;
      e.bird.scare = 0;

      // Smooth critically-damped spring chasing the moving wingman slot
      const dx = tx - e.pos.x, dy = ty - e.pos.y, dz = tz - e.pos.z;
      const dist = Math.hypot(dx, dy, dz);
      const leadSpeed = Math.max(f.speed, 18);
      const catchup = Math.min(dist * 2.1, 68.0);
      const invD = dist > 1e-3 ? 1 / dist : 0;

      const wantVx = f.vel.x * 0.92 + fx * leadSpeed * 0.08 + dx * invD * catchup;
      const wantVy = f.vel.y * 0.85 + clamp(dy * 2.4, -18, 22);
      const wantVz = f.vel.z * 0.92 + fz * leadSpeed * 0.08 + dz * invD * catchup;

      const followRate = 1 - Math.exp(-Math.min(dt, 0.05) * (dist > 14 ? 4.4 : 6.2));
      e.vel.x += (wantVx - e.vel.x) * followRate;
      e.vel.y += (wantVy - e.vel.y) * followRate;
      e.vel.z += (wantVz - e.vel.z) * followRate;

      e.pos.addScaledVector(e.vel, dt);
      const floorNow = Math.max(g.terrain?.heightAt?.(e.pos.x, e.pos.z) || 0, 0) + 4.5;
      if (e.pos.y < floorNow) {
        e.pos.y = floorNow;
        if (e.vel.y < 0) e.vel.y *= -0.25;
      }

      // Bank gently with rider turns + wingbeat animation (gliding smoothly once in formation)
      const inFormation = dist < 14;
      const wantBank = clamp(f.roll * 0.72 + Math.sin(t * 1.1 + e.bobSeed) * 0.12, -0.62, 0.62);
      e.bank += (wantBank - e.bank) * Math.min(1, dt * 4.5);
      const flapSpeed = inFormation ? e.bird.flapRate * 0.42 : e.bird.flapRate * 1.15;
      e.phase += dt * flapSpeed;
      e.amp = inFormation ? (0.20 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.3 + e.bobSeed))) : 0.92;
    }

    // Write immediately so headless/sim inspection sees accurate positions even without a render pass
    this._syncEscortBuffers();
  }

  _syncEscortBuffers() {
    const wr = this.game?.windrings;
    if (!wr || !wr.aBirdPos || !wr.aBirdFwd || !wr.aBirdMeta || !this._escortBirds.length) return;
    const pArr = wr.aBirdPos.array;
    const fArr = wr.aBirdFwd.array;
    const mArr = wr.aBirdMeta.array;

    for (const e of this._escortBirds) {
      const i = e.idx;
      const spd = e.vel.length() || 1;
      const vx = e.vel.x / spd, vy = e.vel.y / spd, vz = e.vel.z / spd;

      e.bird.pos.copy(e.pos);
      e.bird.vel.copy(e.vel);
      e.bird.scare = 0;
      e.bird.bank = e.bank;
      e.bird.phase = e.phase;

      pArr[i * 4] = e.pos.x;
      pArr[i * 4 + 1] = e.pos.y;
      pArr[i * 4 + 2] = e.pos.z;
      pArr[i * 4 + 3] = e.phase;

      fArr[i * 4] = vx;
      fArr[i * 4 + 1] = vy;
      fArr[i * 4 + 2] = vz;
      fArr[i * 4 + 3] = e.bank;

      mArr[i * 2] = e.bird.scale;
      mArr[i * 2 + 1] = e.amp ?? 0.35;
    }
    wr.aBirdPos.needsUpdate = true;
    wr.aBirdFwd.needsUpdate = true;
    wr.aBirdMeta.needsUpdate = true;
  }

  _releaseEscort(graceful = true) {
    this._escortT = 0;
    for (const e of this._escortBirds) {
      e.bird.homeX = e.saved.homeX;
      e.bird.homeZ = e.saved.homeZ;
      e.bird.homeY = e.saved.homeY;
      e.bird.spd = e.saved.spd;
      e.bird.scare = 0;
      if (graceful) {
        const curSpd = e.bird.vel.length() || 1;
        const cap = Math.min(curSpd, 22);
        e.bird.vel.multiplyScalar(cap / curSpd);
      }
    }
    this._escortBirds = [];
  }

  // ========================================================================= Core 2: Windwright's Bell
  _findNearestBellTarget() {
    const g = this.game;
    const p = g?.flight?.pos;
    if (!p) return null;

    let best = null;
    let bestD2 = BELL_RANGE * BELL_RANGE;

    const places = g.places?.list;
    if (Array.isArray(places)) {
      for (const pl of places) {
        const t = pl.treasure;
        if (!t || t.found) continue;
        const dx = t.pos.x - p.x, dy = t.pos.y - p.y, dz = t.pos.z - p.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = { x: t.pos.x, y: t.pos.y, z: t.pos.z, dist: Math.sqrt(d2), kind: 'treasure', id: t.id };
        }
      }
    }

    const seeds = g.seeds?.items;
    if (Array.isArray(seeds)) {
      for (let i = 0; i < seeds.length; i++) {
        const s = seeds[i];
        if (s.got) continue;
        const dx = s.x - p.x, dy = s.y - p.y, dz = s.z - p.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = { x: s.x, y: s.y, z: s.z, dist: Math.sqrt(d2), kind: 'seed', id: `seed_${i}` };
        }
      }
    }

    return best;
  }

  _updateWindwrightBell(dt) {
    if (this._bellPulse > 0) this._bellPulse = Math.max(0, this._bellPulse - dt * 1.9);
    const target = this._findNearestBellTarget();
    if (!target) {
      this.bellState.active = false;
      this.bellState.dist = Infinity;
      this.bellState.targetId = null;
      this._bellTimer = Math.min(this._bellTimer, 0.75);
      return;
    }

    const g = this.game;
    const f = g.flight;
    const prox = clamp(1 - target.dist / BELL_RANGE, 0, 1);
    const interval = lerp(3.35, 0.50, Math.pow(prox, 0.85));

    // Compute horizontal azimuth relative to listener forward (camera when walking, broom heading when flying)
    let fx, fz, rx, rz;
    if (g.walk?.active && g.camera) {
      g.camera.getWorldDirection(this._v0);
      const hl = Math.hypot(this._v0.x, this._v0.z) || 1;
      fx = this._v0.x / hl; fz = this._v0.z / hl;
      rx = -fz; rz = fx;
    } else {
      fx = Math.sin(f.yaw); fz = -Math.cos(f.yaw);
      rx = Math.cos(f.yaw); rz = Math.sin(f.yaw);
    }
    const dx = target.x - f.pos.x, dz = target.z - f.pos.z;
    const hl = Math.hypot(dx, dz) || 1;
    const side = (dx * rx + dz * rz) / hl;
    const ahead = (dx * fx + dz * fz) / hl;
    const az = Math.atan2(side, ahead);
    const pan = clamp(Math.sin(az) * 0.92, -0.95, 0.95);

    this.bellState.active = true;
    this.bellState.dist = +target.dist.toFixed(1);
    this.bellState.pan = +pan.toFixed(3);
    this.bellState.kind = target.kind;
    this.bellState.interval = +interval.toFixed(2);
    this.bellState.targetId = target.id;

    this._bellTimer -= dt;
    if (this._bellTimer <= 0) {
      this._bellTimer = interval;
      this._bellPulse = 1.0;
      this._playBellPing(pan, prox, ahead, target.kind);
    }
  }

  // ========================================================================= Core 3: Ember Egg
  _broomTailPos(out) {
    const g = this.game;
    const f = g?.flight;
    if (g?.rider?.group && !g.rider.off?.on) {
      g.rider.group.updateMatrixWorld();
      return out.set(0, -0.02, 1.15).applyMatrix4(g.rider.group.matrixWorld);
    }
    return out.copy(f.pos).addScaledVector(f.fwd, -1.1);
  }

  _updateEmberEgg(dt) {
    const g = this.game;
    const fx = g?.fx;
    const f = g?.flight;
    if (!fx?.sprites || !f) return;

    const snowK = Math.max(U.uWeather.value.x, U.uWeather.value.z);
    const nightOrDusk = Math.max(U.uWeather.value.y, U.uEnvFX.value.x);
    const inSnow = snowK > 0.1;
    const strength = inSnow ? (0.72 + 0.48 * clamp(snowK, 0, 1)) : (0.24 + 0.14 * nightOrDusk);
    const walking = !!g.walk?.active;
    const speedK = walking ? 0.22 : clamp(f.speed / SPEEDS.CRUISE, 0.45, 2.2);

    const rate = (inSnow ? 58 : 16) * strength * (0.55 + 0.55 * speedK);
    this._accEmber += rate * dt;
    const n = this._accEmber | 0;
    this._accEmber -= n;
    if (!n) return;

    const tail = this._broomTailPos(this._tail);
    const velKeep = walking ? 0 : 0.28;

    for (let i = 0; i < n; i++) {
      const hot = Math.random();
      const r = hot < 0.35 ? 2.25 : hot < 0.78 ? 2.05 : 1.85;
      const gr = hot < 0.35 ? 1.48 : hot < 0.78 ? 0.92 : 0.56;
      const b = hot < 0.35 ? 0.52 : hot < 0.78 ? 0.20 : 0.12;
      const isStreak = inSnow && !walking && f.speed > 44 && Math.random() < 0.22;

      const ox = rand(-0.24, 0.24);
      const oy = rand(-0.18, 0.22);
      const oz = rand(-0.24, 0.24);
      fx.sprites.spawn(
        tail.x + ox, tail.y + oy, tail.z + oz,
        f.vel.x * velKeep + rand(-1.6, 1.6),
        f.vel.y * velKeep + rand(0.4, 2.4),
        f.vel.z * velKeep + rand(-1.6, 1.6),
        {
          type: isStreak ? SPR.STREAK : SPR.BLOB,
          r, g: gr, b,
          alpha: rand(0.55, 0.96) * clamp(strength, 0.3, 1.0),
          size: isStreak ? rand(0.04, 0.08) : rand(0.055, inSnow ? 0.155 : 0.105),
          grow: 0.014,
          life: rand(0.65, inSnow ? 1.85 : 1.15),
          drag: rand(1.8, 3.0),
          grav: -rand(0.85, 1.85), // rising thermal embers
          stretch: isStreak ? 0.045 : 0,
          add: 1.0,
          wind: 0.55,
          wake: 0.75,
        },
      );
    }
  }

  // ========================================================================= Core 4: Sky Splinter
  _buildStarArc() {
    const verts = (ARC_SEGS + 1) * 2;
    this._arcPos = new Float32Array(verts * 3);
    this._arcAttr = new Float32Array(verts * 3);
    const idx = [];
    for (let i = 0; i < ARC_SEGS; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(this._arcPos, 3);
    const arcAttr = new THREE.BufferAttribute(this._arcAttr, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    arcAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('aArc', arcAttr);
    geo.setIndex(idx);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: U.uTime,
        uCamPos: U.uCamPos,
        uAlpha: { value: 0 },
      },
      vertexShader: ARC_VERT,
      fragmentShader: ARC_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 49;
    mesh.visible = false;

    this._arcGeo = geo;
    this._arcMat = mat;
    this._arcMesh = mesh;
    this.game?.pipeline?.overlay?.add(mesh);
  }

  _findNearestUndiscoveredTreasure() {
    const p = this.game?.flight?.pos;
    const list = this.game?.places?.list;
    if (!p || !Array.isArray(list)) return null;
    let best = null, bd2 = Infinity;
    for (const pl of list) {
      const t = pl.treasure;
      if (!t || t.found) continue;
      const dx = t.pos.x - p.x, dy = t.pos.y - p.y, dz = t.pos.z - p.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < bd2) { bd2 = d2; best = t; }
    }
    return best;
  }

  _updateSkySplinter(dt, active) {
    const g = this.game;
    const f = g?.flight;
    if (!f) return;

    const nightK = U.uWeather.value.y;
    const duskK = U.uEnvFX.value.x;
    const moodK = Math.max(nightK > 0.15 ? nightK : 0, duskK > 0.15 ? duskK * 0.85 : 0);

    // 1. Silver-blue stardust trail in night/snow_night/dusk
    if (active && g.fx?.sprites && moodK > 0.05) {
      const walking = !!g.walk?.active;
      const speedK = walking ? 0.25 : clamp(f.speed / SPEEDS.CRUISE, 0.45, 2.0);
      this._accStar += 30 * moodK * (0.45 + 0.55 * speedK) * dt;
      const n = this._accStar | 0;
      this._accStar -= n;
      if (n > 0) {
        const tail = this._broomTailPos(this._tail);
        for (let i = 0; i < n; i++) {
          const silver = Math.random() < 0.42;
          fxSpawnStar(g.fx.sprites, tail, f.vel, walking, silver, moodK);
        }
      }
    }

    // 2. Poetic celestial star-arc in pipeline.overlay pointing to nearest undiscovered treasure
    const nearest = active ? this._findNearestUndiscoveredTreasure() : null;
    const wantAlpha = nearest ? (0.28 + 0.72 * Math.max(nightK, duskK * 0.75)) : 0;
    this._arcAlpha += (wantAlpha - this._arcAlpha) * Math.min(1, dt * 3.2);

    if (!this._arcMesh) return;
    if (this._arcAlpha < 0.008 || !nearest) {
      this._arcMesh.visible = false;
      this._arcMat.uniforms.uAlpha.value = 0;
      return;
    }

    const camPos = g.camera ? g.camera.position : U.uCamPos.value;
    const dx = nearest.pos.x - f.pos.x;
    const dy = nearest.pos.y - f.pos.y;
    const dz = nearest.pos.z - f.pos.z;
    const dist = Math.hypot(dx, dy, dz) || 1;
    const dirX = dx / dist, dirY = dy / dist, dirZ = dz / dist;

    // Start softly ahead & slightly above the rider, gracefully arcing toward the treasure skyward
    const startOff = Math.min(16, dist * 0.18);
    const span = Math.min(dist, 520);
    this._p0.set(f.pos.x + dirX * startOff, f.pos.y + 4.5 + dirY * startOff * 0.5, f.pos.z + dirZ * startOff);
    if (dist <= 520) {
      this._p2.set(nearest.pos.x, nearest.pos.y + 8.5, nearest.pos.z);
    } else {
      const endX = f.pos.x + dirX * span;
      const endZ = f.pos.z + dirZ * span;
      const groundH = Math.max(g.terrain?.heightAt?.(endX, endZ) || 0, 0);
      this._p2.set(endX, Math.max(groundH + 42, f.pos.y + dirY * span + 32), endZ);
    }

    const archH = clamp(span * 0.24, 16, 110) + Math.sin(this.time * 0.85) * 2.2;
    this._p1.copy(this._p0).lerp(this._p2, 0.46);
    this._p1.y = Math.max(this._p0.y, this._p2.y) + archH;

    const posArr = this._arcPos;
    const attrArr = this._arcAttr;
    for (let i = 0; i <= ARC_SEGS; i++) {
      const u = i / ARC_SEGS;
      const omt = 1 - u;
      this._pt.set(
        omt * omt * this._p0.x + 2 * omt * u * this._p1.x + u * u * this._p2.x,
        omt * omt * this._p0.y + 2 * omt * u * this._p1.y + u * u * this._p2.y,
        omt * omt * this._p0.z + 2 * omt * u * this._p1.z + u * u * this._p2.z,
      );
      // Tangent of quadratic Bezier
      this._tan.set(
        2 * omt * (this._p1.x - this._p0.x) + 2 * u * (this._p2.x - this._p1.x),
        2 * omt * (this._p1.y - this._p0.y) + 2 * u * (this._p2.y - this._p1.y),
        2 * omt * (this._p1.z - this._p0.z) + 2 * u * (this._p2.z - this._p1.z),
      );
      if (this._tan.lengthSq() < 1e-6) this._tan.set(0, 1, 0);
      else this._tan.normalize();

      this._toCam.copy(camPos).sub(this._pt);
      const camD = this._toCam.length() || 1;
      this._side.crossVectors(this._tan, this._toCam);
      if (this._side.lengthSq() < 1e-6) this._side.set(0, 1, 0).cross(this._tan);
      if (this._side.lengthSq() < 1e-6) this._side.set(1, 0, 0);
      this._side.normalize();
      // Keep ribbon slender & delicate even across long sky spans
      const width = (0.42 + Math.min(camD, 500) * 0.0062) * (0.55 + 0.65 * Math.sin(u * Math.PI));

      const o = i * 6;
      posArr[o] = this._pt.x - this._side.x * width;
      posArr[o + 1] = this._pt.y - this._side.y * width;
      posArr[o + 2] = this._pt.z - this._side.z * width;
      posArr[o + 3] = this._pt.x + this._side.x * width;
      posArr[o + 4] = this._pt.y + this._side.y * width;
      posArr[o + 5] = this._pt.z + this._side.z * width;

      attrArr[o] = -1; attrArr[o + 1] = u; attrArr[o + 2] = 1;
      attrArr[o + 3] = 1; attrArr[o + 4] = u; attrArr[o + 5] = 1;
    }

    this._arcGeo.attributes.position.needsUpdate = true;
    this._arcGeo.attributes.aArc.needsUpdate = true;
    this._arcMat.uniforms.uAlpha.value = this._arcAlpha;
    this._arcMesh.visible = true;
  }

  // ========================================================================= 8 Lightweight Blessings
  _updateUnspilledCup() {
    const f = this.game?.flight;
    if (!f || f.auto) return;
    // Detect fresh wall/prop impact bump and cushion 70% of speed loss
    if (f.bump > this._prevBump + 0.16 && f.speed < this._prevSpeed * 0.965 && !this.game.input?.brake) {
      const lost = this._prevSpeed - f.speed;
      f.speed = Math.min(SPEEDS.VMAX, f.speed + lost * 0.70);
      f.bump *= 0.45;
      const fx = this.game.fx;
      if (fx?.sprites) {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          fx.sprites.spawn(f.pos.x + Math.cos(a) * 0.9, f.pos.y, f.pos.z + Math.sin(a) * 0.9,
            f.vel.x * 0.4 + Math.cos(a) * 2.8, rand(0.4, 2.0), f.vel.z * 0.4 + Math.sin(a) * 2.8, {
              type: SPR.BLOB, r: 1.25, g: 0.92, b: 1.05, alpha: 0.55, size: rand(0.08, 0.16),
              life: rand(0.55, 1.05), drag: 2.4, grav: 0.2, add: 0.9, wind: 0.3, wake: 0.6,
            });
        }
      }
    }
  }

  _updateLostHour(dt) {
    const f = this.game?.flight;
    if (!f || f.auto) return;
    // Reduce Shift boost gust drain (~30% refund of Flight's 0.14/s drain) + upward golden sand grains
    if (f.boosting > 0.35 && this.game.input?.boost && f.gust > 0.01) {
      f.gust = Math.min(1.0, f.gust + dt * 0.042);
    }
    const fx = this.game.fx;
    if (fx?.sprites && !this.game.walk?.active) {
      this._accHour += (f.boosting > 0.3 ? 18 : 6) * dt;
      const n = this._accHour | 0;
      this._accHour -= n;
      if (n > 0) {
        const tail = this._broomTailPos(this._tail);
        for (let i = 0; i < n; i++) {
          fx.sprites.spawn(tail.x + rand(-0.3, 0.3), tail.y + rand(-0.2, 0.2), tail.z + rand(-0.3, 0.3),
            f.vel.x * 0.18 + rand(-0.6, 0.6), rand(0.8, 2.0), f.vel.z * 0.18 + rand(-0.6, 0.6), {
              type: SPR.BLOB, r: 1.65, g: 1.38, b: 0.62, alpha: rand(0.45, 0.8), size: rand(0.04, 0.08),
              life: rand(0.85, 1.7), drag: 1.8, grav: -0.75, add: 1.0, wind: 0.3, wake: 0.5,
            });
        }
      }
    }
  }

  _updateSongBone(dt) {
    const g = this.game;
    const f = g?.flight;
    if (!f || f.auto) return;
    if (this._songChordCd > 0) this._songChordCd -= dt;

    if (f.overWater && f.agl < 8.5) {
      const k = clamp(1 - f.agl / 8.5, 0.15, 1);
      if (g.fx?.sprites) {
        this._accSong += 26 * k * dt;
        const n = this._accSong | 0;
        this._accSong -= n;
        for (let i = 0; i < n; i++) {
          const tail = this._broomTailPos(this._tail);
          g.fx.sprites.spawn(
            tail.x + rand(-1.2, 1.2), Math.max(f.surfaceY + 0.15, tail.y - rand(0.2, 1.4)), tail.z + rand(-1.2, 1.2),
            f.vel.x * 0.32 + rand(-1.8, 1.8), rand(0.6, 2.4), f.vel.z * 0.32 + rand(-1.8, 1.8),
            {
              type: SPR.BLOB, r: 0.22, g: 1.15, b: 1.85, alpha: rand(0.45, 0.85) * k,
              size: rand(0.06, 0.15), life: rand(0.95, 2.1), drag: 2.2, grav: -0.25, add: 1.0, wind: 0.3, wake: 0.9,
            },
          );
        }
      }
      if (this._songChordCd <= 0 && !g.walk?.active) {
        this._songChordCd = rand(6.8, 10.2);
        this._playWhaleChord();
      }
    }
  }

  _updateMoonPearl(dt) {
    const g = this.game;
    const f = g?.flight;
    if (!f || !g.fx?.sprites) return;

    const nightK = Math.max(U.uWeather.value.y, U.uEnvFX.value.x * 0.6, U.uEnvFX.value.z);
    const rate = nightK > 0.15 ? 24 * nightK : 4.5;
    this._accPearl += rate * dt;
    const n = this._accPearl | 0;
    this._accPearl -= n;
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const rad = nightK > 0.15 ? rand(2.2, 20.0) : rand(1.4, 5.5);
      const x = f.pos.x + Math.cos(a) * rad + f.fwd.x * (nightK > 0.15 ? 8 : 1);
      const z = f.pos.z + Math.sin(a) * rad + f.fwd.z * (nightK > 0.15 ? 8 : 1);
      const floorY = Math.max(g.terrain?.heightAt?.(x, z) || 0, 0) + 0.5;
      const y = Math.max(floorY, f.pos.y + rand(-3.5, 5.0));
      const warm = nightK > 0.15 && Math.random() < 0.55;
      g.fx.sprites.spawn(x, y, z, rand(-0.6, 0.6), rand(0.15, 0.65), rand(-0.6, 0.6), {
        type: SPR.BLOB,
        r: warm ? 1.85 : 1.35,
        g: warm ? 1.65 : 1.48,
        b: warm ? 0.62 : 1.85,
        alpha: rand(0.55, 0.95) * (nightK > 0.15 ? clamp(nightK, 0.4, 1) : 0.42),
        size: rand(0.11, 0.24),
        life: rand(2.2, 4.8),
        drag: 1.6, grav: -0.14, add: 1.0, wind: 0.35, wake: 0.85,
      });
    }
  }

  _ensureLanternHook() {
    const rider = this.game?.rider;
    if (!rider) return;
    if (this._savedLanternDist === null && rider.lanternLight) {
      this._savedLanternDist = rider.lanternLight.distance;
    }
    const self = this;
    if (!this._lanternHooked && rider.lanternGlow) {
      const glow = rider.lanternGlow;
      this._origLanternBeforeRender = glow.onBeforeRender;
      glow.onBeforeRender = function patchedLanternBeforeRender(...args) {
        if (self.isEquipped('ferrylight')) self._applyFerrylightBoost();
        if (typeof self._origLanternBeforeRender === 'function') {
          self._origLanternBeforeRender.apply(this, args);
        }
      };
      this._lanternHooked = true;
    }
    const standGlow = rider.standing?.lanternGlow;
    if (standGlow && this._standLanternHooked !== standGlow) {
      this._standLanternHooked = standGlow;
      this._origStandLanternBeforeRender = standGlow.onBeforeRender;
      standGlow.onBeforeRender = function patchedStandLanternBeforeRender(...args) {
        if (self.isEquipped('ferrylight')) self._applyFerrylightBoost();
        if (typeof self._origStandLanternBeforeRender === 'function') {
          self._origStandLanternBeforeRender.apply(this, args);
        }
      };
    }
  }

  _applyFerrylightBoost() {
    const rider = this.game?.rider;
    if (!rider) return;
    const nightK = U.uWeather.value.y;
    const duskOrSnow = Math.max(U.uEnvFX.value.x, U.uWeather.value.z * 0.7);
    const minGlow = Math.max(0.32, duskOrSnow * 0.78, nightK * 1.48);
    // Compute idempotently from weather baseline so repeated calls (postFlight + onBeforeRender / photoMode) never compound
    const baseGlow = Math.min(1, nightK * 1.15);
    const targetGlow = Math.max(baseGlow * 1.45, minGlow);
    if (rider.lanternGlowMat?.uniforms?.uGlow) {
      rider.lanternGlowMat.uniforms.uGlow.value = targetGlow;
    }
    const standingOn = !!(rider.standing && rider.off?.on);
    if (rider.lanternGlow) rider.lanternGlow.visible = !standingOn;
    if (rider.standing?.lanternGlow) rider.standing.lanternGlow.visible = standingOn;
    if (rider.lanternLight) {
      rider.lanternLight.distance = 28;
      const baseIntensity = baseGlow * (7.2 + 0.6 * Math.sin((this.game?.time || this.time) * 7.4));
      rider.lanternLight.intensity = Math.max(baseIntensity, minGlow * 6.8) * 1.55;
    }
  }

  /** Re-apply Ferrylight boost after rider.syncLighting() (e.g. switching weather in PhotoMode). */
  syncLighting() {
    if (this.isEquipped('ferrylight')) {
      this._ensureLanternHook();
      this._applyFerrylightBoost();
    }
  }

  /** Sync escort gull buffers immediately after windrings.update() so birds stay locked in formation. */
  syncEscort() {
    if (this._escortT > 0 && this._escortBirds.length) {
      this._syncEscortBuffers();
    }
  }

  _restoreLantern() {
    const rider = this.game?.rider;
    if (rider?.lanternLight && this._savedLanternDist !== null) {
      rider.lanternLight.distance = this._savedLanternDist;
    }
  }

  _updateFerrylight(dt) {
    this._ensureLanternHook();
    this._applyFerrylightBoost();
    const g = this.game;
    const lp = g?.rider?._lanternPos;
    if (g?.fx?.sprites && lp) {
      this._accFerry += 9 * dt;
      const n = this._accFerry | 0;
      this._accFerry -= n;
      for (let i = 0; i < n; i++) {
        g.fx.sprites.spawn(lp.x + rand(-0.18, 0.18), lp.y + rand(-0.15, 0.15), lp.z + rand(-0.18, 0.18),
          (g.flight?.vel?.x || 0) * 0.25 + rand(-0.5, 0.5), rand(0.3, 1.1), (g.flight?.vel?.z || 0) * 0.25 + rand(-0.5, 0.5), {
            type: SPR.BLOB, r: 1.9, g: 1.32, b: 0.48, alpha: rand(0.45, 0.8), size: rand(0.05, 0.11),
            life: rand(0.6, 1.3), drag: 2.4, grav: -0.4, add: 1.0, wind: 0.4, wake: 0.5,
          });
      }
    }
  }

  _updateTideKnot(dt) {
    const g = this.game;
    const f = g?.flight;
    if (!f || f.auto || !f.overWater || f.agl >= 12.0) return;

    const k = clamp(1 - f.agl / 12.0, 0, 1);
    if (!g.input?.boost) {
      f.gust = Math.min(1.0, f.gust + dt * 0.11 * (0.35 + 0.65 * k));
      if (f.gust < 0.99) f.charging = Math.max(f.charging || 0, 0.55 * k);
    }
    if (g.fx?.sprites) {
      this._accTide += 18 * k * dt;
      const n = this._accTide | 0;
      this._accTide -= n;
      for (let i = 0; i < n; i++) {
        const rx = Math.cos(f.yaw), rz = Math.sin(f.yaw);
        const side = rand(-1.4, 1.4);
        g.fx.sprites.spawn(f.pos.x + rx * side, f.surfaceY + rand(0.1, 0.5), f.pos.z + rz * side,
          f.vel.x * 0.35 + rx * side * 1.4, rand(1.2, 3.6), f.vel.z * 0.35 + rz * side * 1.4, {
            type: SPR.BLOB, r: 0.52, g: 1.32, b: 1.78, alpha: rand(0.4, 0.78) * k,
            size: rand(0.05, 0.11), life: rand(0.65, 1.35), drag: 2.2, grav: 2.8, add: 0.95, wind: 0.4, wake: 0.9,
          });
      }
    }
  }

  _updateRainThimble(dt) {
    const g = this.game;
    const f = g?.flight;
    if (!f || f.auto) return;
    if (this._rainFallCd > 0) this._rainFallCd -= dt;

    // Waterfall plunge: full gust + tailwind + shower of rainbow petals & prismatic droplets
    if (f.waterfallBurst > 0 && this._rainFallCd <= 0) {
      this._rainFallCd = 2.5;
      f.gust = 1.0;
      f.speed = Math.min(SPEEDS.VMAX, f.speed + 8.0);
      f.boostImpulse = Math.max(f.boostImpulse || 0, 0.92);
      const fx = g.fx;
      const lit = 0.35 + 0.65 * (g.rider ? g.rider.sunVis : 1);
      if (fx?.flakes) {
        for (let i = 0; i < 68; i++) {
          const a = rand(0, Math.PI * 2), u = rand(-1, 1);
          const s = Math.sqrt(1 - u * u) * rand(2.5, 9.5);
          const col = RAINBOW_PETALS[i % RAINBOW_PETALS.length];
          fx.flakes.spawn(
            f.pos.x + rand(-1.5, 1.5), f.pos.y + rand(-1.0, 1.5), f.pos.z + rand(-1.5, 1.5),
            f.vel.x * 0.35 + Math.cos(a) * s, u * 5.0 + 3.2, f.vel.z * 0.35 + Math.sin(a) * s,
            KIND.PETAL, rand(0.11, 0.21), col[0], col[1], col[2], rand(3.0, 6.0), lit, rand(0.65, 0.88),
          );
        }
      }
      if (fx?.sprites) {
        for (let i = 0; i < 30; i++) {
          const a = rand(0, Math.PI * 2), sp = rand(3, 10);
          const col = RAINBOW_PETALS[i % RAINBOW_PETALS.length];
          fx.sprites.spawn(f.pos.x, f.pos.y, f.pos.z,
            f.vel.x * 0.35 + Math.cos(a) * sp, rand(1.0, 5.5), f.vel.z * 0.35 + Math.sin(a) * sp, {
              type: SPR.BLOB, r: col[0] * 1.45, g: col[1] * 1.45, b: col[2] * 1.45,
              alpha: rand(0.55, 0.95), size: rand(0.08, 0.18), life: rand(0.9, 2.0),
              drag: 2.0, grav: 1.0, add: 1.0, wind: 0.4, wake: 0.8,
            });
        }
      }
      this._playRainArpeggio();
    } else if (f.overWater && f.agl < 5.5 && g.fx?.flakes) {
      // Gentle rainbow petals when skimming water
      this._accRain += 9 * dt;
      const n = this._accRain | 0;
      this._accRain -= n;
      const lit = 0.35 + 0.65 * (g.rider ? g.rider.sunVis : 1);
      for (let i = 0; i < n; i++) {
        const col = RAINBOW_PETALS[(Math.random() * RAINBOW_PETALS.length) | 0];
        g.fx.flakes.spawn(
          f.pos.x + rand(-1.2, 1.2), f.surfaceY + rand(0.4, 1.3), f.pos.z + rand(-1.2, 1.2),
          f.vel.x * 0.3 + rand(-2.0, 2.0), rand(1.2, 3.2), f.vel.z * 0.3 + rand(-2.0, 2.0),
          KIND.PETAL, rand(0.09, 0.15), col[0], col[1], col[2], rand(2.2, 4.2), lit, 0.72,
        );
      }
    }
  }

  _updateStormMarble(dt) {
    const g = this.game;
    const f = g?.flight;
    if (!f || f.auto) return;
    if (this._stormBoomCd > 0) this._stormBoomCd -= dt;

    if (f.speed >= 72) {
      const k = clamp((f.speed - 72) / 34, 0, 1);
      if (g.fx?.sprites) {
        this._accStorm += (14 + 42 * k) * dt;
        const n = this._accStorm | 0;
        this._accStorm -= n;
        const tail = this._broomTailPos(this._tail);
        for (let i = 0; i < n; i++) {
          const violet = Math.random() < 0.55;
          const isArc = Math.random() < 0.45;
          g.fx.sprites.spawn(
            tail.x + rand(-0.6, 0.6), tail.y + rand(-0.5, 0.5), tail.z + rand(-0.6, 0.6),
            f.vel.x * 0.35 + rand(-3.5, 3.5), f.vel.y * 0.35 + rand(-2.5, 2.5), f.vel.z * 0.35 + rand(-3.5, 3.5),
            {
              type: isArc ? SPR.STREAK : SPR.BLOB,
              r: violet ? 1.15 : 0.62,
              g: violet ? 0.78 : 1.18,
              b: 2.25,
              alpha: rand(0.45, 0.9) * (0.4 + 0.6 * k),
              size: isArc ? rand(0.04, 0.08) : rand(0.05, 0.12),
              life: rand(0.28, 0.68),
              drag: 2.5, grav: 0, stretch: isArc ? 0.065 : 0, add: 1.0, wind: 0.2, wake: 0.6,
            },
          );
        }
      }

      if (f.speed >= 86 && this._stormBoomCd <= 0) {
        this._stormBoomCd = 2.4;
        f.speed = Math.min(SPEEDS.VMAX, f.speed + 4.5);
        g.windrings?.triggerSonic?.(f.pos, f.fwd, {
          baseScale: 1.35,
          growScale: 7.4,
          dur: 0.54,
          driftSpeed: f.speed * 0.18,
          tint: [0.95, 0.78, 1.65],
        });
      }
    }
  }

  // ========================================================================= Procedural Web Audio (standalone)
  _audioReady() {
    const s = this.game?.sound;
    if (!s || s.muted || !s.ctx || s.ctx.state === 'suspended') return null;
    return s;
  }

  /** Clear, airy two-note wind-whistle using game.sound.ctx without touching audio.js. */
  _playWhistleSound() {
    const s = this._audioReady();
    if (!s) return;
    const ctx = s.ctx;
    const out = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime + 0.01;

    try {
      // Note 1: crisp breathy call (G5 -> C6), Note 2: soaring lyrical answer (B5 -> E6 with gentle vibrato)
      const notes = [
        { start: t0, dur: 0.28, f0: 783.99, f1: 1046.5, amp: 0.105, vib: 0 },
        { start: t0 + 0.33, dur: 1.18, f0: 987.77, f1: 1318.51, amp: 0.125, vib: 11 },
      ];
      for (const n of notes) {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const g1 = ctx.createGain();
        const g2 = ctx.createGain();
        const bus = ctx.createGain();

        o1.type = 'sine';
        o2.type = 'triangle';
        o1.frequency.setValueAtTime(n.f0, n.start);
        o1.frequency.exponentialRampToValueAtTime(n.f1, n.start + n.dur * 0.34);
        o2.frequency.setValueAtTime(n.f0 * 2.0, n.start);
        o2.frequency.exponentialRampToValueAtTime(n.f1 * 2.0, n.start + n.dur * 0.34);

        if (n.vib > 0) {
          const lfo = ctx.createOscillator();
          const lfoG = ctx.createGain();
          lfo.type = 'sine';
          lfo.frequency.value = 5.4;
          lfoG.gain.setValueAtTime(0.01, n.start);
          lfoG.gain.linearRampToValueAtTime(n.vib, n.start + n.dur * 0.45);
          lfo.connect(lfoG).connect(o1.frequency);
          lfo.start(n.start);
          lfo.stop(n.start + n.dur + 0.08);
        }

        g1.gain.value = 1.0;
        g2.gain.value = 0.14;
        bus.gain.setValueAtTime(0.0001, n.start);
        bus.gain.linearRampToValueAtTime(n.amp, n.start + 0.055);
        bus.gain.setValueAtTime(n.amp * 0.88, n.start + n.dur * 0.55);
        bus.gain.exponentialRampToValueAtTime(0.0003, n.start + n.dur);

        o1.connect(g1).connect(bus);
        o2.connect(g2).connect(bus);
        bus.connect(out);
        if (rev) bus.connect(rev);

        o1.start(n.start); o1.stop(n.start + n.dur + 0.06);
        o2.start(n.start); o2.stop(n.start + n.dur + 0.06);

        // Breathy reed/air texture layered through narrow bandpass if shared noiseBuf exists
        if (s.noiseBuf) {
          const ns = ctx.createBufferSource();
          const nf = ctx.createBiquadFilter();
          const ng = ctx.createGain();
          ns.buffer = s.noiseBuf;
          ns.loop = true;
          nf.type = 'bandpass';
          nf.Q.value = 9.0;
          nf.frequency.setValueAtTime(n.f0 * 1.1, n.start);
          nf.frequency.exponentialRampToValueAtTime(n.f1 * 1.1, n.start + n.dur * 0.35);
          ng.gain.setValueAtTime(0.0001, n.start);
          ng.gain.linearRampToValueAtTime(n.amp * 0.55, n.start + 0.04);
          ng.gain.exponentialRampToValueAtTime(0.0003, n.start + n.dur * 0.9);
          ns.connect(nf).connect(ng).connect(out);
          if (rev) ng.connect(rev);
          ns.start(n.start, Math.random() * 2.5);
          ns.stop(n.start + n.dur + 0.05);
        }
      }
    } catch {
      /* ignore browser audio scheduling edge cases */
    }
  }

  /** Spatialized bronze bell ping (StereoPannerNode) for Windwright's Bell. */
  _playBellPing(pan, prox, ahead, kind) {
    const s = this._audioReady();
    if (!s) return;
    const ctx = s.ctx;
    const out = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime + 0.005;

    try {
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      // Gently darken chimes coming from behind so front vs. rear is intuitively audible
      lp.frequency.value = lerp(1650, 5400, clamp((ahead + 1) * 0.5, 0, 1));
      lp.Q.value = 0.5;

      if (panner) {
        panner.pan.setValueAtTime(clamp(pan, -0.95, 0.95), t0);
        lp.connect(panner);
        panner.connect(out);
        if (rev) panner.connect(rev);
      } else {
        lp.connect(out);
        if (rev) lp.connect(rev);
      }

      const baseFreq = kind === 'treasure'
        ? lerp(587.33, 739.99, prox * 0.65)   // warm bronze D5 -> F#5
        : lerp(783.99, 987.77, prox * 0.55);  // airy wind-seed chime G5 -> B5
      const amp = 0.030 + 0.075 * prox * prox;
      const partials = [
        [1.0, amp, 1.85],
        [2.01, amp * 0.28, 1.15],
        [2.756, amp * 0.16, 0.72],
        [4.07, amp * 0.06, 0.36],
      ];
      for (const [mul, a, dur] of partials) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = baseFreq * mul;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(a, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
        o.connect(g).connect(lp);
        o.start(t0);
        o.stop(t0 + dur + 0.06);
      }
    } catch {
      /* ignore audio scheduling errors */
    }
  }

  /** Deep, slow ocean-swell whale chord for The Song Bone. */
  _playWhaleChord() {
    const s = this._audioReady();
    if (!s) return;
    const ctx = s.ctx;
    const out = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime + 0.02;

    try {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      lp.connect(out);
      if (rev) lp.connect(rev);

      const notes = [[130.81, 146.83, 0.055], [196.0, 220.0, 0.036]];
      for (const [f0, f1, amp] of notes) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f0, t0);
        o.frequency.exponentialRampToValueAtTime(f1, t0 + 1.4);
        o.frequency.exponentialRampToValueAtTime(f0 * 0.96, t0 + 3.1);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(amp, t0 + 0.65);
        g.gain.exponentialRampToValueAtTime(0.0002, t0 + 3.2);
        o.connect(g).connect(lp);
        o.start(t0);
        o.stop(t0 + 3.3);
      }
    } catch { /* ignore */ }
  }

  /** Shimmering droplet arpeggio when Thimble of the First Rain triggers at the waterfall. */
  _playRainArpeggio() {
    const s = this._audioReady();
    if (!s) return;
    const ctx = s.ctx;
    const out = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime + 0.01;
    const freqs = [659.25, 783.99, 987.77, 1318.51, 1567.98];
    try {
      freqs.forEach((freq, i) => {
        const t = t0 + i * 0.055;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.06, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0002, t + 1.2);
        o.connect(g).connect(out);
        if (rev) g.connect(rev);
        o.start(t); o.stop(t + 1.25);
      });
    } catch { /* ignore */ }
  }

  /** Soft subtle chime on equipping/unequipping in the journal. */
  _playToggleSound(equip) {
    const s = this._audioReady();
    if (!s) return;
    const ctx = s.ctx;
    const out = s.master || ctx.destination;
    const rev = s.rev || null;
    const t0 = ctx.currentTime;
    try {
      const pair = equip ? [523.25, 783.99] : [659.25, 493.88];
      pair.forEach((f, i) => {
        const t = t0 + i * 0.05;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.045, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0002, t + 0.45);
        o.connect(g).connect(out);
        if (rev) g.connect(rev);
        o.start(t); o.stop(t + 0.5);
      });
    } catch { /* ignore */ }
  }

  // ========================================================================= Minimal Self-Injected HUD Badge
  _initHud() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('charms-hud-style')) {
      const style = document.createElement('style');
      style.id = 'charms-hud-style';
      style.textContent = `
        .charms-hud {
          display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px;
          max-width: 320px; pointer-events: none; transition: opacity 0.35s ease;
        }
        .charm-pill {
          position: relative; display: inline-flex; align-items: center; gap: 6px;
          padding: 4px 10px 4px 7px; border-radius: 999px; overflow: hidden;
          background: rgba(10, 22, 42, 0.38); border: 1px solid rgba(255, 255, 255, 0.22);
          -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
          box-shadow: 0 4px 16px rgba(4, 14, 30, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.14);
          font: 500 11px/1 "Karla", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
          letter-spacing: 0.08em; color: var(--ink, #fff8ec);
          transition: opacity 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
        }
        .charm-pill-ico {
          display: inline-flex; align-items: center; justify-content: center; width: 15px; height: 15px;
          color: var(--c-tint, #ffd36b); filter: drop-shadow(0 0 6px var(--c-tint, #ffd36b));
          flex: none;
        }
        .charm-pill-ico svg { width: 15px; height: 15px; }
        .charm-pill kbd {
          min-width: 17px; padding: 2px 5px; margin: 0 1px 0 0; font-size: 10px; text-align: center;
          border-color: rgba(255, 255, 255, 0.45); background: rgba(255, 255, 255, 0.14);
        }
        .charm-pill-name { opacity: 0.92; white-space: nowrap; }
        .charm-pill-cd {
          font-variant-numeric: tabular-nums; font-size: 10px; opacity: 0.78;
          color: var(--gold, #ffd36b); margin-left: 2px;
        }
        .charm-pill-bar {
          position: absolute; left: 0; bottom: 0; height: 2px; width: 0%;
          background: linear-gradient(90deg, #fff6df, var(--c-tint, #ffd36b));
          opacity: 0.85; transition: width 0.12s linear;
        }
        .charm-pill.cool { opacity: 0.56; border-color: rgba(255, 255, 255, 0.14); }
        .charm-pill.escort {
          border-color: rgba(255, 224, 150, 0.62);
          box-shadow: 0 0 18px rgba(255, 211, 107, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.25);
        }
        .charm-pill.ping {
          border-color: rgba(255, 218, 132, 0.75);
          box-shadow: 0 0 18px rgba(255, 211, 107, 0.45);
          transform: scale(1.03);
        }
      `;
      document.head.appendChild(style);
    }

    const container = document.createElement('div');
    container.className = 'charms-hud';
    container.id = 'charmsHud';
    container.hidden = true;

    const tl = document.querySelector('#hud .hud-tl');
    const placeEl = tl?.querySelector('.place');
    if (tl && placeEl) tl.insertBefore(container, placeEl);
    else if (tl) tl.appendChild(container);
    else document.getElementById('hud')?.appendChild(container);

    this._hudEl = container;
    this._renderHud();
  }

  _renderHud() {
    const el = this._hudEl;
    if (!el) return;
    if (!this.equipped.length) {
      el.hidden = true;
      el.innerHTML = '';
      this._hudDirty = false;
      return;
    }
    el.hidden = false;
    el.innerHTML = this.equipped.map((id) => {
      const m = this.getMeta(id);
      if (!m) return '';
      const tint = rgbCss(m.color);
      const keyHtml = m.activeKey ? `<kbd>${esc(m.activeKey)}</kbd>` : '';
      const cdHtml = id === 'gale_whistle' ? '<span class="charm-pill-cd" data-cd></span><span class="charm-pill-bar" data-bar></span>' : '';
      return `<div class="charm-pill" data-charm-id="${esc(id)}" style="--c-tint:${tint}"><span class="charm-pill-ico">${m.icon}</span>${keyHtml}<span class="charm-pill-name">${esc(m.title)}</span>${cdHtml}</div>`;
    }).join('');
    this._hudDirty = false;
    this._syncHudLive();
  }

  _syncHudLive() {
    const el = this._hudEl;
    if (!el || el.hidden) return;
    const whistlePill = el.querySelector('[data-charm-id="gale_whistle"]');
    if (whistlePill) {
      const cooling = this._whistleCd > 0.05;
      whistlePill.classList.toggle('cool', cooling);
      whistlePill.classList.toggle('escort', this._escortT > 0.05);
      const cdSpan = whistlePill.querySelector('[data-cd]');
      const bar = whistlePill.querySelector('[data-bar]');
      if (cdSpan) cdSpan.textContent = cooling ? `${Math.ceil(this._whistleCd)}s` : '';
      if (bar) {
        const pct = cooling ? Math.round((1 - this._whistleCd / WHISTLE_CD) * 100) : (this._escortT > 0 ? Math.round((this._escortT / ESCORT_DUR) * 100) : 0);
        bar.style.width = `${clamp(pct, 0, 100)}%`;
      }
    }
    const bellPill = el.querySelector('[data-charm-id="windwrights_bell"]');
    if (bellPill) {
      bellPill.classList.toggle('ping', this._bellPulse > 0.45);
    }
  }

  // ========================================================================= Frame Update
  /** Always drain KeyR every step so presses during title/walk/journal/photo never leak into later flight. */
  stepInput() {
    const g = this.game;
    const tapR = g?.input?.take?.('KeyR');
    const canAct = !!(g && g.state === 'play' && !g.paused && !g.photoMode && !g.walk?.active && !g.places?.journal?.open);
    if (tapR && canAct && this.isEquipped('gale_whistle')) {
      this.triggerWhistle(false);
    }
  }

  update(dt, { inputHandled = false } = {}) {
    if (!dt || dt <= 0) return;
    this.time += dt;

    const g = this.game;
    const f = g?.flight;
    if (!f) return;

    if (this._whistleCd > 0) this._whistleCd = Math.max(0, this._whistleCd - dt);

    // Handle R key press cleanly during active flight (never fights PhotoMode's R reset or paused journal)
    if (!inputHandled) this.stepInput();

    // Keep gull escort running smoothly even if player switches charms mid-escort
    if (this._escortT > 0) this._updateGullEscort(dt);

    const hasBell = this.isEquipped('windwrights_bell');
    const hasEmber = this.isEquipped('ember_egg');
    const hasSplinter = this.isEquipped('sky_splinter');
    const hasFerry = this.isEquipped('ferrylight');

    if (hasBell) this._updateWindwrightBell(dt);
    else {
      this.bellState.active = false;
      this._bellPulse = 0;
    }

    if (hasEmber) this._updateEmberEgg(dt);

    // Always step star-arc so unequipping smoothly fades it out
    this._updateSkySplinter(dt, hasSplinter);

    // Lightweight blessings for the other 8 treasures
    if (this.isEquipped('unspilled_cup')) this._updateUnspilledCup();
    if (this.isEquipped('lost_hour')) this._updateLostHour(dt);
    if (this.isEquipped('song_bone')) this._updateSongBone(dt);
    if (this.isEquipped('moon_pearl')) this._updateMoonPearl(dt);
    if (hasFerry) this._updateFerrylight(dt);
    if (this.isEquipped('tide_knot')) this._updateTideKnot(dt);
    if (this.isEquipped('rain_thimble')) this._updateRainThimble(dt);
    if (this.isEquipped('storm_marble')) this._updateStormMarble(dt);

    this._prevSpeed = f.speed;
    this._prevBump = f.bump || 0;

    // Throttle live HUD cooldown/pulse DOM updates (~15Hz)
    if (this._hudDirty) this._renderHud();
    this._hudUiAcc += dt;
    if (this._hudUiAcc >= 0.066) {
      this._hudUiAcc = 0;
      this._syncHudLive();
    }
  }

  // ========================================================================= Teardown
  dispose() {
    this._releaseEscort(false);
    this._restoreLantern();

    if (this._birdHooked && this.game?.windrings?.birdMesh) {
      this.game.windrings.birdMesh.onBeforeRender = this._origBirdBeforeRender || (() => {});
      this._birdHooked = false;
    }
    if (this._lanternHooked && this.game?.rider?.lanternGlow) {
      this.game.rider.lanternGlow.onBeforeRender = this._origLanternBeforeRender || (() => {});
      this._lanternHooked = false;
    }
    if (this._standLanternHooked) {
      this._standLanternHooked.onBeforeRender = this._origStandLanternBeforeRender || (() => {});
      this._standLanternHooked = null;
    }

    if (this._arcMesh) {
      this.game?.pipeline?.overlay?.remove(this._arcMesh);
      this._arcGeo?.dispose();
      this._arcMat?.dispose();
      this._arcMesh = null;
      this._arcGeo = null;
      this._arcMat = null;
    }

    if (this._hudEl) {
      this._hudEl.remove();
      this._hudEl = null;
    }

    if (this.game?.charms === this) delete this.game.charms;
  }
}

function fxSpawnStar(sprites, tail, vel, walking, silver, moodK) {
  const keep = walking ? 0 : 0.24;
  sprites.spawn(
    tail.x + rand(-0.32, 0.32), tail.y + rand(-0.22, 0.24), tail.z + rand(-0.32, 0.32),
    vel.x * keep + rand(-1.3, 1.3), vel.y * keep + rand(-0.3, 1.2), vel.z * keep + rand(-1.3, 1.3),
    {
      type: SPR.BLOB,
      r: silver ? 1.35 : 0.62,
      g: silver ? 1.55 : 1.18,
      b: silver ? 2.10 : 2.15,
      alpha: rand(0.45, 0.92) * clamp(moodK, 0.35, 1.0),
      size: rand(0.048, 0.13),
      grow: 0.015,
      life: rand(0.95, 2.3),
      drag: rand(1.6, 2.6),
      grav: -0.15,
      add: 1.0,
      wind: 0.45,
      wake: 0.72,
    },
  );
}
