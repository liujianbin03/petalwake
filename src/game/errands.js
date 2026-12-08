// Situational errands & island micro-stories (Ghibli-inspired, zero fail penalty).
// Bilingual (Simplified Chinese default, English fallback), driven by i18n `lang`.
import { lang } from '../i18n/index.js';

const isZh = () => !lang || String(lang).toLowerCase().startsWith('zh');

/** Resolve a bilingual `{ zh, en }` object or plain string, replacing `{key}` placeholders. */
export function L(entry, args) {
  let s = typeof entry === 'string' ? entry : (isZh() ? entry?.zh : entry?.en) || entry?.zh || entry?.en || '';
  if (args) {
    for (const k in args) s = s.replaceAll(`{${k}}`, args[k]);
  }
  return s;
}

export const ERRAND_ORDER = ['letter', 'warm', 'fragile', 'gather'];

/** Four errand types: badges, colour tokens, items, status copy, and seal evaluations. */
export const ERRAND_TYPES = {
  letter: {
    id: 'letter',
    icon: '✉',
    color: '#ffd36b',
    glow: 'rgba(255, 211, 107, 0.48)',
    bg: 'rgba(255, 211, 107, 0.14)',
    hasSeal: false,
    badge: { zh: '风信', en: 'Wind Letter' },
    hint: { zh: '乘风轻飞，平安送达即可', en: 'An easy flight — arrive at your own pace' },
    deliveredNote: { zh: '风信已稳稳交到对方手里', en: 'Delivered safely on a fair wind' },
    items: [
      { zh: '漆封海风家书', en: 'Wax-sealed sea letter' },
      { zh: '镇长的回信笺', en: 'Town hall dispatch' },
      { zh: '夹着干花的明信片', en: 'Pressed-flower postcard' },
      { zh: '潮汐时刻手抄本', en: 'Hand-copied tide table' },
      { zh: '画着海鸥的生日卡', en: 'Gull-sketched birthday card' },
      { zh: '远洋船长的问候信', en: "Captain's greeting letter" },
    ],
  },

  warm: {
    id: 'warm',
    icon: '♨',
    color: '#ff9d5c',
    glow: 'rgba(255, 157, 92, 0.52)',
    bg: 'rgba(255, 157, 92, 0.16)',
    hasSeal: true,
    badge: { zh: '趁热送达', en: 'Still Warm' },
    sealTitle: { zh: '余温尚存', en: 'Piping Warm' },
    sealEval: { zh: '掀开布巾还冒着柔暖白气，收件人笑弯了眼', en: 'Still steaming beneath the cloth — a warm smile at the door' },
    cooledToast: { zh: '热气慢慢散了些，不急，凉了也能照常送达', en: 'It cooled a little in the breeze — still welcome at the door' },
    cooledStatus: { zh: '余温已散 · 仍可送达', en: 'Cooled · still deliverable' },
    cooledEval: { zh: '虽然风吹凉了些，收件人说放炉边烤一烤照样香甜', en: 'Cooled by the sea breeze — they smiled and warmed it by the hearth' },
    waitingStatus: { zh: '余温待启 · 起飞开始计时', en: 'Warm · timer starts on takeoff' },
    items: [
      { zh: '刚出炉的鲱鱼南瓜派', en: 'Fresh herring & pumpkin pie' },
      { zh: '炉边热红茶与司康', en: 'Hot black tea & scones' },
      { zh: '焦糖苹果肉桂馅饼', en: 'Warm cinnamon apple tart' },
      { zh: '海盐黄油热松饼篮', en: 'Salted-butter warm muffin basket' },
      { zh: '刚煨好的生姜蜜茶壶', en: 'Steaming ginger-honey teapot' },
      { zh: '麦香烤奶酪热面包', en: 'Oven-warm herb cheese loaf' },
    ],
  },

  fragile: {
    id: 'fragile',
    icon: '◇',
    color: '#9ae3d8',
    glow: 'rgba(154, 227, 216, 0.50)',
    bg: 'rgba(154, 227, 216, 0.15)',
    hasSeal: true,
    badge: { zh: '轻拿轻放', en: 'Fragile' },
    sealTitle: { zh: '滴水未洒', en: 'Not a Drop Spilled' },
    sealEval: { zh: '一路稳如静水，细瓷与镜片连一道微尘都没惊动', en: 'Smooth as still water — not a tremor touched the parcel' },
    bumpedToast: { zh: '有点颠簸，慢慢飞就好', en: 'A little bumpy — take it easy' },
    intactStatus: { zh: '平稳无损 · 避免撞击重摔', en: 'Steady & intact · avoid bumps' },
    bumpedStatus: { zh: '略微颠簸 · 仍可送达', en: 'A little jostled · still deliverable' },
    bumpedEval: { zh: '路上颠簸了一小下，不过包裹系得很牢，收件人笑着道了谢', en: 'A slight bump on the way, yet safely tied — greeted with a kind laugh' },
    items: [
      { zh: '釉薄如纸的手绘瓷盏', en: 'Paper-thin painted teacups' },
      { zh: '刚磨好的黄铜观星镜片', en: 'Polished brass telescope lens' },
      { zh: '晴雨刻度玻璃风向瓶', en: 'Blown-glass storm barometer' },
      { zh: '彩绘礼拜堂花窗玻璃片', en: 'Stained-glass chapel pane' },
      { zh: '古抄本星图与玻璃墨瓶', en: 'Glass inkwell & old star folio' },
      { zh: '手工蜂蜡雕花祈愿烛', en: 'Carved beeswax votive candles' },
    ],
  },

  gather: {
    id: 'gather',
    icon: '◌',
    color: '#93d2ff',
    glow: 'rgba(147, 210, 255, 0.52)',
    bg: 'rgba(147, 210, 255, 0.15)',
    hasSeal: true,
    badge: { zh: '采风特产', en: 'Sky Gather' },
    sealTitle: { zh: '云露盈瓶', en: 'Sky-Dew Sealed' },
    sealTitleWaterfall: { zh: '瀑雾清芳', en: 'Cascade-Mist Sealed' },
    sealEvalCloud: { zh: '玻璃瓶里浮着一层晴空微光，收件人赞叹这正是今日最清甜的云露', en: 'A soft sky-glint shimmers in the flask — the sweetest cloud dew of the day' },
    sealEvalWaterfall: { zh: '瓶壁还挂着幽潭百米瀑布的沁凉水珠，收件人惊喜不已', en: 'Cool beads of Hollowmere cascade mist cling to the glass — a prized catch' },
    needStatus: { zh: '途经云层或幽潭瀑布采集', en: 'Skim a cloud or the fjord waterfall' },
    readyCloudStatus: { zh: '已采得云露 · 可送往目的地', en: 'Cloud dew collected · ready to deliver' },
    readyWaterfallStatus: { zh: '已掬得瀑雾 · 可送往目的地', en: 'Waterfall mist gathered · ready to deliver' },
    gatheredCloudToast: { zh: '✦ 采得一瓶云露 · 可以送往{name}了', en: '✦ Cloud dew bottled · ready for {name}' },
    gatheredWaterfallToast: { zh: '✦ 掬得幽潭瀑雾 · 可以送往{name}了', en: '✦ Waterfall mist gathered · ready for {name}' },
    missedEval: { zh: '没顺路采到云露也没关系，收件人说改天风好的时候再去云里转一圈', en: 'No sky-dew today, and no mind — they said the clouds will still be there tomorrow' },
    items: [
      { zh: '空玻璃瓶 · 采云露或瀑雾', en: 'Empty flask · for cloud dew or mist' },
      { zh: '染坊调色采风露瓶', en: "Dyer's sky-mist vial" },
      { zh: '茶室煮茶用云雾瓷壶', en: 'Tea-house cloud-dew pitcher' },
      { zh: '观天屋高空水汽采样本', en: 'Weather-house sky-vapour jar' },
      { zh: '酿花蜜用的清露采集瓶', en: 'Meadow-honey dew carafe' },
    ],
  },
};

/** Bilingual helper copy used across HUD & Courier. */
export const UI_COPY = {
  sealEarned: { zh: '金色火漆印章', en: 'Golden Wax Seal' },
  sealBadgeFmt: { zh: '金色火漆 · {title}', en: 'Golden Seal · {title}' },
  sealsTitle: { zh: '已收集金色火漆印章', en: 'Golden Wax Seals collected' },
  restWarmLeft: { zh: '余温还剩 {sec}s', en: '{sec}s warmth left' },
  restWarmCooled: { zh: '余温已散，照常送达即可', en: 'cooled, still deliverable' },
  restFragileOk: { zh: '轻拿轻放 · 平稳无损', en: 'fragile · intact' },
  restFragileBump: { zh: '轻拿轻放 · 略微颠簸', en: 'fragile · a little jostled' },
  restGatherNeed: { zh: '尚未采集云露或瀑雾', en: 'gather cloud dew or waterfall mist' },
  restGatherOk: { zh: '已采得风物，可径直送达', en: 'sky-dew gathered, ready to deliver' },
  cardDeliveredSeal: { zh: '已送达 · 金色火漆印章', en: 'Delivered · Golden Wax Seal' },
  cardDelivered: { zh: '已送达', en: 'Delivered' },
  parcelNext: {
    zh: '第 {n} 号包裹 · 下一件【{badge}】送往{name}，距离 {dist}',
    en: 'parcel no. {n} · next [{badge}] for {name}, {dist} off',
  },
  parcelOnly: { zh: '第 {n} 号包裹', en: 'parcel no. {n}' },
};

/**
 * Tower-specific affinity profiles: maps pad `name` (English canonical key from town JSON)
 * to preferred errand types as destination (`to`) or origin (`from`).
 */
const TOWER_AFFINITY = {
  // ---- Warmth: tea houses, hostels, ovens, mills, remote cold beacons
  'The Terrace Tea House':   { to: ['fragile', 'gather', 'warm'], from: ['warm', 'fragile'] },
  'The Old Keep Hostel':     { to: ['warm', 'letter'], from: ['warm'] },
  'The Last Lantern':        { to: ['warm', 'letter'], from: ['warm'] },
  'Twin Cowls Oast':         { to: ['warm', 'gather'], from: ['warm'] },
  'Whitecap Mill':           { to: ['warm', 'letter'], from: ['warm'] },
  'Harrow Beacon':           { to: ['warm', 'gather'], from: ['letter'] },
  'The Harbour Light':       { to: ['warm', 'fragile'], from: ['letter'] },
  'The Lamp House':          { to: ['warm', 'fragile'], from: ['fragile'] },

  // ---- Fragile: optics, china, books, wax, glass, bells
  "The Star-gazer's Tower":  { to: ['fragile', 'gather'], from: ['fragile'] },
  "The Scholars' Library":   { to: ['fragile', 'letter'], from: ['fragile', 'letter'] },
  'The Weather House':       { to: ['fragile', 'gather'], from: ['gather', 'fragile'] },
  "The Notary's Tower-house":{ to: ['fragile', 'letter'], from: ['letter'] },
  "The Notary's Stair":      { to: ['fragile', 'letter'], from: ['letter'] },
  'Larkhaven Customs House': { to: ['fragile', 'letter'], from: ['fragile'] },
  'The Chapel Bell Tower':   { to: ['fragile', 'letter'], from: ['letter'] },
  'The Shot Tower':          { to: ['fragile', 'warm'], from: ['fragile'] },
  'The Candle Stump':        { to: ['fragile', 'warm'], from: ['fragile'] },

  // ---- Gather: dye works, cistern, wind pump, cliff lookouts, meadows
  "The Dyers' Drying Tower": { to: ['gather', 'letter'], from: ['letter'] },
  'The Cistern Tower':       { to: ['gather', 'fragile'], from: ['gather'] },
  'Cairnwick Wind Pump':     { to: ['gather', 'warm'], from: ['gather'] },
  "Whale-watchers' Lookout": { to: ['gather', 'warm'], from: ['letter'] },
  'Cairnwick Signal Tower':  { to: ['gather', 'letter'], from: ['letter'] },
  'Pippin Cote':             { to: ['gather', 'warm'], from: ['warm', 'letter'] },
  "Heron's Perch":           { to: ['gather', 'letter'], from: ['letter'] },

  // ---- Letters & dispatch hubs
  "The Couriers' Guild":     { to: ['letter', 'warm'], from: ['letter', 'fragile'] },
  'Larkhaven Town Hall':     { to: ['letter', 'fragile'], from: ['letter'] },
  "Harbourmaster's Tower":   { to: ['letter', 'warm'], from: ['letter'] },
  'The Hill Gate':           { to: ['letter', 'warm'], from: ['letter'] },
  'The Dovecote':            { to: ['letter', 'gather'], from: ['letter'] },
  "The Huer's Lookout":      { to: ['letter', 'warm'], from: ['letter'] },
  "The Carrier's Deck":      { to: ['letter', 'warm'], from: ['warm'] },
  "The Crow's Nest":         { to: ['letter', 'gather'], from: ['letter'] },
  "The Warden's Tower-house":{ to: ['letter', 'fragile'], from: ['letter'] },
  'The Lookout':             { to: ['letter', 'gather'], from: ['letter'] },
  "The Pilot's Tower-house": { to: ['letter', 'fragile'], from: ['letter'] },
};

/**
 * 35 handcrafted micro-stories covering every landing tower on the island
 * (24 in Larkhaven, 5 in Cairnwick, 6 across The Meadows), plus gentle fallbacks.
 */
export const PAD_STORIES = {
  // ---- Larkhaven (云雀港 · 24 座)
  "The Star-gazer's Tower": {
    zh: '老天文学家擦亮黄铜镜片，笑着说今晚银河会正好落进港口灯塔的倒影里。',
    en: 'The old astronomer polishes his brass lens, promising tonight the Milky Way will rest in the harbour light.',
  },
  'The Hill Gate': {
    zh: '城门守卫正给一只晒太阳的橘猫分面包屑，抬头见你掠过城墙便挥手致意。',
    en: 'The gatekeeper shares crumbs with a sun-drunk marmalade cat and waves as your shadow skims the parapet.',
  },
  "The Couriers' Guild": {
    zh: '公会的老邮差轻轻掂了掂包裹，在牛皮纸角盖下一朵淡金色的雏菊邮戳。',
    en: 'The veteran postmaster weighs the parcel in one palm and presses a pale-gold daisy stamp onto the corner.',
  },
  'Larkhaven Town Hall': {
    zh: '市政厅钟楼刚敲过半点，书记员探出半个身子，把一封系着红绳的新回信交到你风衣袋里。',
    en: 'Just as the belfry chimes the half-hour, a clerk leans out to slip a red-twined reply into your coat.',
  },
  'The Chapel Bell Tower': {
    zh: '撞钟老人说风大时铜钟自己也会轻哼半句，今天正好替远行的水手祈个晴天。',
    en: 'The bell-ringer says the bronze hums softly on windy days, humming a clear sky for boats far out at sea.',
  },
  "Harbourmaster's Tower": {
    zh: '港务长在泛黄的航海簿上记下一行小字：今日西南风和顺，宜扬帆，也宜骑扫帚。',
    en: 'The harbourmaster notes in his salt-stained ledger: gentle south-westerly — fair for sails and brooms alike.',
  },
  "The Huer's Lookout": {
    zh: '瞭望手放下拉响渔汛的铜号，指着湾外亮晶晶的水纹说，银鱼群快绕过灯笼岬了。',
    en: 'The huer lowers his brass horn and points past the headland where a silver shoal glints beneath the swell.',
  },
  'Larkhaven Customs House': {
    zh: '海关账房里飘着肉桂和干柑橘的香气，那是刚靠岸的南方商船带来的第一箱早春香料。',
    en: 'Cinnamon and dried peel scent the customs hall — the first spice crates off a southern brigantine.',
  },
  'The Terrace Tea House': {
    zh: '茶室老板娘在托盘边悄悄多塞了一块海盐黄油饼干，说是专留给乘风而来的小信使。',
    en: 'The tea-house hostess tucks an extra sea-salt shortbread beside the tray, saved for a wind-borne courier.',
  },
  'The Shot Tower': {
    zh: '高塔顶端的铁滑轮吱呀作响，工匠摘下手套接过包裹，递来一把烤得焦香的盐渍坚果。',
    en: 'The hoist pulley creaks overhead as the craftsman pulls off his gloves and trades the parcel for roasted nuts.',
  },
  "The Carrier's Deck": {
    zh: '搬运工们靠在木栏边歇气，说从没见过比飞天扫帚更懂得绕开陡坡楼梯的脚力。',
    en: 'The porters lean against the timber rail, agreeing no mule ever climbed Larkhaven stairs like a good broom.',
  },
  "The Crow's Nest": {
    zh: '屋檐下挂着一串贝壳风铃，屋主说每次听见扫帚掠过，风铃的尾音都会比平时长两拍。',
    en: 'Shell chimes hang beneath the eaves; their owner swears they ring two beats longer whenever you fly past.',
  },
  "The Notary's Stair": {
    zh: '老公证人扶了扶圆框眼镜，认真在火漆旁画了一颗小小的五角星作为今日回执。',
    en: 'Adjusting his round spectacles, the notary inks a neat little star beside the wax as today’s receipt.',
  },
  "The Dyers' Drying Tower": {
    zh: '几匹刚染好的天青色长布在海风里鼓起帆一样的弧度，染匠说今天这阵风最衬颜色。',
    en: 'Bolts of sky-blue linen billow like sails in the breeze; the dyer says this wind makes the colour sing.',
  },
  "The Warden's Tower-house": {
    zh: '塔屋窗台上排着五盆迎风开得正盛的天竺葵，守卫官叮嘱你飞过海角时别忘了添衣。',
    en: 'Five geraniums bloom along the sill; the warden reminds you to button your scarf past the windy headland.',
  },
  'The Dovecote': {
    zh: '几只胖乎乎的白信鸽歪头打量着你的扫帚尾，仿佛在盘算谁才是云雀港最快的邮差。',
    en: 'Plump white carrier pigeons tilt their heads at your broomtail, weighing who really rules Larkhaven’s post.',
  },
  'The Lookout': {
    zh: '露台上的望远镜正对着远山云海，守望的小女孩递给你一枚被海水磨圆的琉璃石。',
    en: 'A brass spyglass points toward the cloud-capped ridge; the little lookout trades you a sea-smoothed glass pebble.',
  },
  'The Old Keep Hostel': {
    zh: '客栈壁炉旁的灰猫伸了个长长的懒腰，刚落脚的旅人正盼着这封翻山越海来的家信。',
    en: 'A grey cat stretches by the hostel hearth while a road-weary traveller watches eagerly for news from home.',
  },
  "The Notary's Tower-house": {
    zh: '窗格里透出鹅黄的台灯光，书桌上摊着半页海岛地契，风一吹便翻出淡淡的旧墨香。',
    en: 'Warm lamplight spills across half-inked island deeds, lifting the faint scent of cedar and old iron-gall ink.',
  },
  'The Cistern Tower': {
    zh: '蓄水塔顶的水面像一面安静的蓝镜子，清晰映出缓缓飘过的积云与一闪而过的扫帚影。',
    en: 'The rooftop cistern holds a quiet blue mirror of drifting cumulus and the fleeting silhouette of a broom.',
  },
  "The Pilot's Tower-house": {
    zh: '老领航员摊开手绘的暗礁海图，拍拍栏杆说，从高空看下去的蕾丝湾一定比船头更美吧。',
    en: 'Unrolling his hand-drawn shoal chart, the old pilot smiles and wonders how Lace Bay looks from the clouds.',
  },
  "The Scholars' Library": {
    zh: '阳台上晒着几册微微泛黄的植物图鉴，馆长把一枚压平的波斯菊书签夹进了你的回执单。',
    en: 'Botanical folios air on the balcony; the librarian slips a pressed cosmos blossom into your delivery chit.',
  },
  'The Lamp House': {
    zh: '灯屋里擦得雪亮的铜灯罩排成一列，守灯学徒正往今晚要用的油壶里加进两滴松针香油。',
    en: 'Polished brass lanterns line the bench as the apprentice adds two drops of pine oil to tonight’s wick.',
  },
  'The Harbour Light': {
    zh: '海浪在礁石脚下轻拍出细碎白沫，灯塔看守把热茶壶递向海风，敬所有在天色暗前归家的人。',
    en: 'Surf murmurs against the breakwater as the keeper raises his tin mug to everyone flying home before dusk.',
  },

  // ---- Cairnwick (石冢村 · 5 座)
  'Cairnwick Signal Tower': {
    zh: '高崖的风把旗帜吹得猎猎作响，信号员笑着喊，你们从山南飞过来的模样像一颗小流星。',
    en: 'Clifftop gusts snap the pennants; the signaller laughs that you looked like a bright comet crossing the ridge.',
  },
  "Whale-watchers' Lookout": {
    zh: '老渔夫把望远镜挪给你瞧：北面蔚蓝外海刚浮起一道白雾，迁徙的鲸群今早又路过了。',
    en: 'The old fisher swings the spyglass your way: a pale plume rose out on the Open Blue — the whales passed at dawn.',
  },
  'Cairnwick Wind Pump': {
    zh: '风车木叶稳稳转出轻快的节拍，把山泉抽进村里的石槽，农夫抬手送来一阵青草清香。',
    en: 'Timber vanes turn a steady rhythm, lifting spring water to the stone troughs on a breeze sweet with clover.',
  },
  'The Last Lantern': {
    zh: '崖顶的风总是很凉，客栈老板却说，只要屋檐这盏灯还亮着，迷路的云也会停下来歇脚。',
    en: 'The ridge wind bites cool, yet the innkeeper says as long as this lantern burns, even stray clouds stop to rest.',
  },
  'The Weather House': {
    zh: '观天师指着玻璃瓶里微微上浮的晴雨结晶：明天也是清透的好风，适合绕着鹪鹩山飞一圈。',
    en: 'The weather-keeper taps the rising crystals in her storm-glass: clear wind again tomorrow, prime for circling Mount Wren.',
  },

  // ---- The Meadows (草甸 · 6 座)
  'Twin Cowls Oast': {
    zh: '两座白色风帽塔轻轻随风转向，烘房飘出的暖甜麦香隔着半片花海就能闻见。',
    en: 'Twin white cowls wheel gently into the wind, drifting warm malted sweetness half a meadow away.',
  },
  'Pippin Cote': {
    zh: '屋檐下的果篮里盛满刚摘下的脆苹果，主人顺手往你挎包里放了一颗最红的当路上点心。',
    en: 'Baskets of crisp orchard apples line the eaves; the grower drops the reddest one into your satchel for the flight.',
  },
  'Whitecap Mill': {
    zh: '白帆磨坊在花海里慢悠悠旋转，磨坊主拍净围裙上的面粉，笑着目送你再次乘风起飞。',
    en: 'Canvas sails turn lazily above the blooms as the miller dusts flour from his apron to see you off.',
  },
  'Harrow Beacon': {
    zh: '山脊上的石砌烽火台安静守着西边云线，守塔人把一盏温热的小马灯挂回铁钩。',
    en: 'The stone ridge beacon keeps quiet watch over the western cloudbank as its keeper hangs a warm storm-lamp.',
  },
  'The Candle Stump': {
    zh: '古老石墙头点着几支不惧海风的小蜂蜡烛，花瓣飘过火苗时竟映出温柔的淡金色。',
    en: 'Beeswax tapers burn steady along the old wall-head, turning drifting petals pale gold as they float past.',
  },
  "Heron's Perch": {
    zh: '木桩栈桥下潮水轻轻涨落，一只雪白苍鹭在远处沙洲收起长翼，似乎早已习惯了你的造访。',
    en: 'Tidewater laps the stilts below while a white heron folds its wings on the sandbar, well used to your visits.',
  },
};

/** Fallback micro-stories for custom / test pads (e.g. ?padtest). */
const FALLBACK_STORIES = [
  {
    zh: '收件人在露台边招了招手，说每次听见风铃响就知道是扫帚信使来了。',
    en: 'They wave from the terrace, saying the wind-chimes always announce the broom courier first.',
  },
  {
    zh: '包裹结上的麻绳还带着花海的香气，对方珍重地捧在怀里连声道谢。',
    en: 'The parcel twine still carries meadow blossom; they cradle it warmly and thank you twice over.',
  },
  {
    zh: '暖金日光斜斜落在屋檐上，收件人顺手递来一小袋刚晒好的柑橘果干。',
    en: 'Late sun slants across the eaves as they press a paper twist of dried citrus into your palm.',
  },
  {
    zh: '一阵温顺的海风从塔顶吹过，把你留下的几片花瓣轻轻带去了下一个街角。',
    en: 'A gentle sea breeze sweeps the roof, carrying a few of your stray petals toward the next street.',
  },
];

/** Pick a deterministic-feeling yet varied micro-story for a pad. */
export function storyForPad(pad, deliveryCount = 0) {
  const exact = pad && PAD_STORIES[pad.name];
  if (exact) return L(exact);
  const idx = Math.abs((deliveryCount || 0) + (pad?.name?.length || 0)) % FALLBACK_STORIES.length;
  return L(FALLBACK_STORIES[idx]);
}

/**
 * Compute comfortable high-speed warm timer (seconds) based on horizontal flight distance.
 * Includes takeoff + approach buffer so flying briskly with Shift reliably earns the golden seal.
 */
export function warmDurationFor(dist) {
  const d = Math.max(0, Number(dist) || 0);
  return Math.round(Math.min(86, Math.max(22, d / 52 + 15)));
}

/** Pick an item title matching the errand type and tower flavour. */
export function pickItemFor(type, fromPad, toPad) {
  const cfg = ERRAND_TYPES[type] || ERRAND_TYPES.letter;
  const list = cfg.items;
  const to = toPad?.name || '';
  const from = fromPad?.name || '';
  // Thematic item matches for extra Ghibli charm
  if (type === 'fragile') {
    if (to === "The Star-gazer's Tower") return L(list[1]);
    if (to === 'The Terrace Tea House' || from === 'The Terrace Tea House') return L(list[0]);
    if (to === 'The Weather House') return L(list[2]);
    if (to === 'The Chapel Bell Tower') return L(list[3]);
    if (to === "The Scholars' Library") return L(list[4]);
    if (to === 'The Candle Stump') return L(list[5]);
  } else if (type === 'warm') {
    if (to === 'The Terrace Tea House' || from === 'The Terrace Tea House') return L(list[1]);
    if (to === 'The Old Keep Hostel' || to === 'The Last Lantern') return L(list[0]);
    if (to === 'Twin Cowls Oast' || to === 'Whitecap Mill') return L(list[5]);
    if (to === 'The Lamp House' || to === 'The Harbour Light' || to === 'Harrow Beacon') return L(list[4]);
  } else if (type === 'gather') {
    if (to === "The Dyers' Drying Tower") return L(list[1]);
    if (to === 'The Terrace Tea House') return L(list[2]);
    if (to === 'The Weather House') return L(list[3]);
    if (to === 'Pippin Cote') return L(list[4]);
  }
  return L(list[Math.floor(Math.random() * list.length)]);
}

/**
 * Intelligently pick an errand type based on origin/destination tower traits and distance,
 * strictly avoiding repeating `lastType` back-to-back.
 */
export function pickErrandType(fromPad, toPad, dist, lastType = null, deliveryCount = 0) {
  const w = { letter: 1.0, warm: 0.95, fragile: 0.95, gather: 0.85 };

  const toAff = toPad && TOWER_AFFINITY[toPad.name];
  if (toAff?.to) {
    toAff.to.forEach((k, idx) => { w[k] = (w[k] || 0) + (idx === 0 ? 2.4 : 1.15); });
  }
  const fromAff = fromPad && TOWER_AFFINITY[fromPad.name];
  if (fromAff?.from) {
    fromAff.from.forEach((k, idx) => { w[k] = (w[k] || 0) + (idx === 0 ? 1.7 : 0.8); });
  }

  // Distance tuning: very short hops within a town rarely ask for cloud/waterfall detours
  if (dist < 170) {
    w.gather *= 0.22;
    w.warm *= 1.15;
  } else if (dist > 480) {
    w.gather *= 1.45;
  }

  // First parcel of a fresh visit stays approachable (still lively, less likely to require cloud-hunt immediately)
  if (deliveryCount === 0 && !fromPad) {
    w.gather *= 0.35;
  }

  // Never repeat the same errand type twice in a row
  if (lastType && w[lastType] !== undefined) {
    w[lastType] = 0;
  }

  let total = 0;
  for (const k of ERRAND_ORDER) total += w[k];
  if (total <= 0) return 'letter';

  let r = Math.random() * total;
  for (const k of ERRAND_ORDER) {
    r -= w[k];
    if (r <= 0) return k;
  }
  return 'letter';
}

/** Construct a live errand state object for Courier. */
export function createErrand(type, fromPad, toPad, dist) {
  const safeType = ERRAND_TYPES[type] ? type : 'letter';
  const cfg = ERRAND_TYPES[safeType];
  const warmTotal = safeType === 'warm' ? warmDurationFor(dist) : 0;
  return {
    type: safeType,
    icon: cfg.icon,
    color: cfg.color,
    glow: cfg.glow,
    bg: cfg.bg,
    badge: L(cfg.badge),
    item: pickItemFor(safeType, fromPad, toPad),
    hasSeal: cfg.hasSeal,
    // warm state
    warmTotal,
    warmLeft: warmTotal,
    warmStarted: false,
    cooled: false,
    // fragile state
    intact: true,
    bumps: 0,
    // gather state
    gathered: false,
    gatherSource: null, // 'cloud' | 'waterfall'
  };
}
