# Petalwake

*一把扫帚，一座岛，一阵好风。*

Petalwake 是一款基于 [three.js](https://threejs.org) r187（WebGL2）与原生 ES Modules、零构建步骤的浏览器御风飞行小游戏。你可以贴着花海、海崖、百米瀑布与港湾低空疾驰——扫帚尾流会真实卷起花瓣、压弯草甸、撕开浪花、甚至在云墙中劈出翻滚的云洞。

本仓库 Fork 自上游项目 [jjcm/petalwake](https://github.com/jjcm/petalwake)（基线 `v2` / `25443ce`），并在此基础上进行了**大幅度的视觉、玩法、交互、性能与本地化二开**。

- **内部线上版**：[Petalwake（frontend-cloud）](https://petalwake.frontend-cloud.corp.kuaishou.com/) · 发布记录见 [CHANGELOG.md](CHANGELOG.md)
- **上游原版**：[petalwake.non.io/v2](https://petalwake.non.io/v2) · [github.com/jjcm/petalwake](https://github.com/jjcm/petalwake)

![Sprinting over the meadow with petals wound into the wake](screenshots/meadow_wake.jpg)

<p>
  <img src="screenshots/island.jpg" width="49%" alt="The island from out at sea">
  <img src="screenshots/sea_spray.jpg" width="49%" alt="Spray torn off the water behind the broom">
  <img src="screenshots/fjord_waterfall.jpg" width="49%" alt="The fjord and its waterfall">
  <img src="screenshots/meadow_track.jpg" width="49%" alt="Three passes at three speeds">
  <img src="screenshots/larkhaven_harbour.jpg" width="49%" alt="Larkhaven from the sea">
  <img src="screenshots/cairnwick.jpg" width="49%" alt="Cairnwick, the village on the northern cliffs">
</p>

---

## 相对原版（Upstream）的主要改动与升级

相比上游 `jjcm/petalwake`（`25443ce`），本仓库已累计演进 15+ 个提交、70+ 个文件（新增约 2.1 万行代码与着色器），主要改动涵盖以下六个方向：

### 1. 天气系统、昼夜奇观与 3D 穿云体验
- **风格化 3D 手绘云海（当前默认）**（[src/world/stylized-clouds.js](src/world/stylized-clouds.js)）：自研全岛 3D 手绘积云与高层卷云，结合扫帚双涡核尾流实现真实穿云开隧道与边缘翻涌效果，并投射柔和地面云影；同时保留了 `?clouds=takram`（[Takram Three Geospatial](src/world/takram-clouds.js) 大气云）、`?clouds=legacy`（[本地体积云](src/world/cloudvolume.js)）与 `?clouds=off` 对比模式，以及 `?cloudlab` 云层可视化调参台（[src/debug/cloud-lab.js](src/debug/cloud-lab.js)）。
- **五态天气与自动昼夜流转**（[src/world/weather.js](src/world/weather.js)、[src/world/sky.js](src/world/sky.js)、[src/world/water.js](src/world/water.js)、[src/world/town.js](src/world/town.js)）：支持 **晴日 / 黄昏 / 飘雪 / 星夜 / 雪夜** 一键切换（`V` 键或顶栏）及自动昼夜循环，带来黄昏火烧云、3D GPU 飘雪与屋顶/地面覆雪、星夜满月与流星、雪夜北极光、近海「蓝眼泪」生物荧光、草甸萤火虫、228 盏城镇暖光路灯以及小魔女扫帚提灯动态点光源。

### 2. 山体峡谷精修与程序化吉卜力手绘树林
- **山体与幽潭大峡谷视觉升级**（[src/world/terrain.js](src/world/terrain.js)、[src/world/river.js](src/world/river.js)）：增强高山岩层与峡谷悬崖肌理、山地生态色带过渡、百米大瀑布水雾与峡谷上升气流。
- **程序化吉卜力手绘树林与果园着色**（[src/world/trees.js](src/world/trees.js)、[src/world/props.js](src/world/props.js)、[src/world/town.js](src/world/town.js)）：彻底替换原版易在山坡贴地/插地的静态斜树模型，改用纯 JS 程序化生成三种海岸/草甸树形（阔叶树、迎风海岸树、花海层级树），具备球面法线手绘光影云团、边缘扩色防黑边 Canvas 纹理图集、风吹摇曳与尾流拂动、地形自适应根裙贴地（消除斜坡插地与浮空），并同步优化了城镇果园树冠着色。

### 3. 零挫败感的飞行玩法体系扩展
- **情景化快递委托、金色火漆印与岛屿微故事**（[src/game/errands.js](src/game/errands.js)、[src/game/courier.js](src/game/courier.js)、[src/game/hud.js](src/game/hud.js)）：将原版单一送信扩展为 4 类情景委托——**风信**（自由送达）、**趁热送达**（保温计时，放凉仍可送达）、**轻拿轻放**（保持平稳无碰撞）、**采风特产**（途经云层或幽潭瀑布采集云露/瀑雾）。完美达成情景条件将颁发「金色火漆印章」并触发双语收件微故事，全程零失败惩罚。
- **12 件可装备宝物「轻奇物」挂饰**（[src/game/charms.js](src/game/charms.js)、[src/ui/journal.js](src/ui/journal.js)）：隐藏地点收集到的 12 件宝物不再只是图鉴条目，可在日志（`J`）中自由装配至 2 个挂饰槽位（持久化保存），包含 4 件完整视听机制核心挂饰与 8 件诗意祝福：
  - **狂风哨**：按 `R` 键吹响合成风哨，触发顺风冲刺、气浪环并召唤 12 秒海鸥僚机编队伴飞；
  - **造风人的铃**：距离未发现宝物或未收集风种子 320 m 内响起立体声空间铜铃指引；
  - **余烬之卵**：扫帚尾迹流淌暖金火星，雪地/雪夜下化作炽热余烬流光；
  - **天穹碎片**：夜色中拖出银蓝星尘，并在天空绘制星弧指引最近的未探索宝物。
- **FlowChain 视听连击流**（[src/game/flow.js](src/game/flow.js)）：将贴地掠飞、踏浪掠水、借风气流、穿风环、空中尖翻（`Q`）、穿云、冲瀑布、破风音爆串成 5 阶无压力心流（`微风 → 疾风 → 流风 → 乘云 → 御霄`），翼尖丝带颜色与花瓣星尘逐级演化，携带高阶心流降落时绽放五声音阶庆典花雨。
- **WindTrials 风环竞速试炼与个人花瓣幽灵**（[src/game/trials.js](src/game/trials.js)、[src/world/windrings.js](src/world/windrings.js)）：全岛布置 24 枚风之环流，编排为 3 条风景试炼航线（幽潭湾峡谷冲刺 / 鹪鹩山盘山俯冲 / 蕾丝湾海岸线）。穿过首环自动开启无压力计时并持久化最佳成绩与 4 Hz 轨迹；再次挑战时唤醒**个人花瓣幽灵**领飞并实时显示分段时差。此外还拓展了高速飞行包线、气浪音爆环与港口惊飞海鸥群。

### 4. 随时落地观景、定格拍照与中文化交互
- **随时落地自由观景（`G` 键）**（[src/player/walk.js](src/player/walk.js)、[src/player/input.js](src/player/input.js)、[src/player/rider.js](src/player/rider.js)）：在陆地、花海、沙滩、码头或屋顶按 `G`（或点顶栏「落地」），小魔女会平滑降落并切换为原生高精度站立姿态（夜间保留手提灯笼暖光），同时自动释放鼠标指针锁，支持鼠标/触屏 360° 自由拖动环视风景与滚轮远近缩放（`2.2–18 m`），再按 `G` 跨上扫帚起飞。
- **定格拍照模式（`F` 键）**（[src/ui/photomode.js](src/ui/photomode.js)）：随时冻结飞行瞬间，支持 360° 轨道环绕、右键升降构图、滚轮缩放、`28°–96°` 焦距调节、`R` 键复位、定格状态下实时切换五态天气，并一键保存无 UI 遮挡的高清无损 PNG。
- **默认简体中文 + 英文切换**（[src/i18n/index.js](src/i18n/index.js)、[src/i18n/zh-CN.js](src/i18n/zh-CN.js)）：全量本地化界面、提示、地名、塔台、宝物、委托与挂饰，支持标题页右下角切换语言并记忆，`?lang=en` 可单次切回英文。
- **程序化 Web Audio 音效增强**（[src/audio/audio.js](src/audio/audio.js)）：纯浏览器实时合成，新增风雪环境声、穿环和弦、音爆气浪、狂风哨与空间定位铜铃等音效。

### 5. GPU 渲染管线与性能优化
- （[src/core/pipeline.js](src/core/pipeline.js)、[src/world/meadow.js](src/world/meadow.js)、[src/world/props.js](src/world/props.js)）：重排前向 Early-Z 渲染顺序（城镇 → 道具/树林 → 草甸 → 地形 → 水面 → 天空），优化为 2× MSAA + FXAA 并精简后处理通道，新增 Props 空间分批与距离剔除、动态花海密度 LOD，以及顶栏一键切换的 **「流畅 / 均衡 / 极致」** 三档画质（默认均衡档，自动记忆），整体帧率较原版提升 2.5–4×。

### 6. 内部静态站部署与大资源分离托管
- （[tools/package_frontend_cloud.py](tools/package_frontend_cloud.py)、[src/core/asset-url.js](src/core/asset-url.js)、[CHANGELOG.md](CHANGELOG.md)）：将地形高度场、三座城镇网格、角色模型与光照图等 7 个大体积文件按内容 SHA-256 托管至 Appwrite Storage 同源 `/v1/storage/` 接口，支持 `.u16`/`.bin` gzip 自动解压，实现轻量前端静态包与大资源增量复用部署。

---

## 操作指南（Controls）

| 按键 / 输入 | 功能 |
|---|---|
| <kbd>W</kbd> <kbd>S</kbd> 或 <kbd>↑</kbd> <kbd>↓</kbd> | 俯冲 / 爬升 |
| <kbd>A</kbd> <kbd>D</kbd> 或 <kbd>←</kbd> <kbd>→</kbd> | 倾斜转弯 |
| <kbd>Shift</kbd> / 鼠标左键（锁定时） | 御风加速（消耗阵风槽） |
| <kbd>Space</kbd> / 鼠标右键（锁定时） | 减速滑行 |
| <kbd>E</kbd> 或双击 <kbd>Space</kbd> | 在高亮的城镇塔台降落送件；再次按 <kbd>Space</kbd> 起飞 |
| <kbd>G</kbd> | 随时落地自由观景（自动解锁鼠标，左/右键拖动 360° 环视、滚轮缩放）；再次按 <kbd>G</kbd> 起飞 |
| <kbd>F</kbd> | 定格拍照模式（左键环绕、右键升降、滚轮缩放、滑块调焦、<kbd>R</kbd> 复位、一键存 PNG） |
| <kbd>V</kbd> | 切换五态天气（晴日 / 黄昏 / 飘雪 / 星夜 / 雪夜） |
| <kbd>Q</kbd> | 空中翻滚加速（收集 10 颗风种子解锁） |
| <kbd>R</kbd> | 吹响「狂风哨」（在日志中装备狂风哨挂饰后可用；拍照模式下为复位构图） |
| <kbd>J</kbd> | 打开探险日志（查看 12 处隐藏宝物线索、装配轻奇物挂饰、查看金色火漆印） |
| 鼠标 | 点击画面进入指针锁定转向；落地观景或拍照模式下自由拖拽环视 |
| <kbd>C</kbd> / <kbd>I</kbd> | 切换追尾视角（标准 / 低空 / 远景）/ 反转俯仰 |
| <kbd>P</kbd> / <kbd>M</kbd> | 隐藏 HUD 界面 / 静音切换 |
| 手柄 | 左摇杆转向、RT/A 加速、LT/B 减速（双击降落）、X/Y 空中翻滚；落地模式下右摇杆环视 |

---

## 本地运行与 URL 参数

项目无需构建工具，浏览器直接通过 ES Modules 加载 `src/`（需经由 HTTP 服务访问，不可直接双击打开 `index.html`）：

```bash
npm start
# 等价于：python3 tools/serve.py 6280
```

启动后在 Chrome 中访问 <http://localhost:6280/> 即可。

### 常用 URL 参数

- **画质与分辨率**：`?q=low|balanced|high`（默认 `balanced`，兼容 `medium`）、`?dpr=1.5`、`?noscale`（关闭自动动态降分辨率）
- **天气与语言**：`?weather=clear|sunset|snow|night|snow_night`、`?lang=zh-CN|en`、`?play`（跳过标题页直接起飞）
- **云层模式与调试**：
  - 默认启用自研手绘 3D 云 `stylized`；可用 `?clouds=low|high` 调整云采样档位
  - `?clouds=takram` 切换为 Takram 岛屿大气云（支持 `?cloudpreset=petalwake|official|previous`）
  - `?clouds=legacy` 切换为早期本地体积云；`?clouds=off` 仅保留烘焙天空
  - `?cloudlab` 打开云层可视化对比调试台（支持切换预设、参数与截图导出至 `.shots/`）
- **开发者调试**：`?debug` 暴露全局 `window.PW`（含 `PW.fly`、`PW.setWeather`、`PW.walk`、`PW.photo`、`PW.gameplay`、`PW.takram` / `PW.stylized` / `PW.clouds`、`PW.renderOnce` 等调试钩子）；`?padtest` 生成测试塔台

---

## 目录结构（Layout）

```text
index.html                  页面入口、标题页、顶栏天气/画质/落地/拍照栏与 HUD
CHANGELOG.md                内部 frontend-cloud 线上发布记录
src/
  core/                     共享着色器 Uniform (ctx.js)、HDR/Early-Z 渲染管线 (pipeline.js)、资源映射 (asset-url.js)
  world/                    地形 (terrain.js)、花海草甸 (meadow.js)、水与瀑布 (water.js, river.js)、
                            天空与五态天气 (sky.js, weather.js)、多套云系统 (stylized-clouds.js,
                            takram-clouds.js, cloudfield.js, cloudvolume.js, clouds.js)、
                            程序化吉卜力树木 (trees.js)、道具与小镇 (props.js, town.js)、
                            隐藏地点与海岸生物 (places.js, shore.js)、风种子与风之环流 (seeds.js, windrings.js)
  player/                   飞行物理 (flight.js)、追尾相机 (camera.js)、输入 (input.js)、
                            骑手与提灯 (rider.js)、落地观景模式 (walk.js)
  game/                     玩法总控 (index.js)、塔台降落 (landing.js)、快递与情景委托 (courier.js, errands.js)、
                            12 件宝物轻奇物挂饰 (charms.js)、心流连击 (flow.js)、风环试炼与花瓣幽灵 (trials.js)、
                            空中翻滚 (tricks.js)、HUD 与特效 (hud.js, beacons.js, sparks.js)
  ui/                       探险日志与挂饰面板 (journal.js, journal.css)、定格拍照模式 (photomode.js)、全局样式 (style.css)
  fx/                       双涡核尾流 (vortex.js, wake.js, strip.js)、粒子与穿云雾效 (particles.js, windfx.js, cloudfx.js)
  shaders/                  全局复用 GLSL 片段 (common.js)
  i18n/                     多语言框架与简体中文词库 (index.js, zh-CN.js)
  audio/                    Web Audio 纯程序化音效合成 (audio.js)
  debug/                    云层调试台 (cloud-lab.js)
assets/                     运行时资源：烘焙地形、城镇网格、角色/道具/隐藏地点模型与贴图
vendor/                     three.js r187 与 Takram Three Geospatial 预打包依赖
tools/
  serve.py                  本地开发静态服务器
  package_frontend_cloud.py 内部 frontend-cloud 打包与 Appwrite 大资源分离脚本
  terrain/bake.py           地形、河流与光照贴图离线烘焙脚本
  town/                     Blender 程序化城镇建筑与布局烘焙工具链
  shore/ places/ gen/ blender/ 海岸生物、隐藏地点与资产处理脚本
docs/                       技术方案文档（如 cloud-flythrough.md）
```

---

## 世界重烘焙（可选）

如需重新生成岛屿地形或城镇网格（普通前端/玩法开发无需执行）：

```bash
# 重新烘焙 4096 地形（--keep-props 保留原有道具位置）
python3 -m venv tools/.venv
tools/.venv/bin/pip install -r tools/requirements.txt
tools/.venv/bin/python tools/terrain/bake.py 4096 --keep-props

# 重新规划并打包城镇（需 Blender 5.2；首次从源码建模需加 MODELS=1）
tools/town/build.sh
```

---

## 内部静态站部署

快手内网的 [Petalwake 站点](https://petalwake.frontend-cloud.corp.kuaishou.com/) 使用 frontend-cloud 托管。地形、城镇和角色等 7 个大文件存放在 Appwrite 项目 `petalwakeassets` 的 `gameassets` 存储桶，游戏通过站点同源的 `/v1/storage/` 地址加载。

1. 打包并生成 `dist/`、`uploads/` 与 `manifest.json`（文件 `id` 按原文件内容 SHA-256 生成）：
   ```bash
   python3 tools/package_frontend_cloud.py .deploy/petalwake-<tag>
   ```
2. 若 `manifest.json` 中 7 个大资源有变更，通过 `appwrite-cf` 上传新增文件：
   ```bash
   appwrite-cf storage create-file --bucket-id gameassets --file-id <id> --file <上传文件>
   ```
3. 发布静态站点，并将版本与验证摘要记录至 [CHANGELOG.md](CHANGELOG.md)：
   ```bash
   npx -y --registry https://npm.corp.kuaishou.com @codeflicker/frontend-cloud-cli@latest deploy --dir .deploy/petalwake-<tag>/dist
   ```

---

## 开源协议与致谢

本项目沿用原版 MIT 协议，详见 [LICENSE](LICENSE)。

- 上游原版游戏：[Petalwake](https://github.com/jjcm/petalwake)（MIT），奠定了双涡核扫帚尾流、花海草甸、岛屿城镇、塔台送件与 12 处隐藏地点的核心世界。
- [three.js](https://threejs.org) r187（MIT），详见 [vendor/three/LICENSE](vendor/three/LICENSE)（内含 meshoptimizer 解码器，MIT）。
- [Takram Three Geospatial](https://github.com/takram-design-engineering/three-geospatial)（MIT），用于岛屿大气云备选渲染模式，详见 [vendor/takram/README.md](vendor/takram/README.md)。
- Fraunces 与 Karla 字体（SIL Open Font License）。
- 原始模型与材质资产由 [Meshy](https://www.meshy.ai) 与 [fal](https://fal.ai) 生成。
