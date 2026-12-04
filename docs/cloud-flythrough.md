# 云中穿行与尾流扰动 —— 重新设计与 Codex 执行提示词

本文件是给 Codex 分阶段执行的施工说明。设计部分解释“为什么”，提示词部分是可以直接整段复制给 Codex 的任务卡。

> 当前工作区里有未提交的天空动态化改动（`sky.js` / `clouds.js` / `shaders/common.js` / 水面与河流的 `sampleClouds` 调用等）。这些改动**不要回滚**。它们保留为远景背景层；本设计新增的是可进入的近景体积云层，两者叠加工作。

---

## 一、现状诊断：为什么“天空动态化”效果不佳

先把事实摆清楚（来自当前代码）：

1. **云在地理上不可达。** 烘焙的积云层在虚拟高度 2600 m，卷云在 9500 m；而飞行模型的软天花板是 820–980 m（`src/player/flight.js` 里的 `ceil = clamp((this.pos.y - 820) / 160, 0, 1)`）。玩家永远飞不进云里，云只能是“贴在天上的画”。
2. **云是一张方向贴图，不是一个空间。** `CloudBaker` 把积云一次性 ray-march 进 4096×1024 的经纬度纹理；运行时 `sampleClouds(origin, d)` 只是“沿视线方向查表”。相机平移不会产生视差，云没有近大远小，也没有“从云后穿出”的遮挡关系。
3. **动态化只能整体平移/旋转贴图。** `uCloudFlow` 把世界坐标反变换后采样同一张图，观感是“壁纸在滑”，而不是云在生长、翻滚、被撕开。云的受光是烘焙时固定的，移动后不会产生新的明暗关系。
4. **云影和可见的云不是同一件事。** `cloudShadow()` 用的是另一套 fbm 噪声，和天空里看到的云没有对应关系；飞过一朵云下方时，地面不会恰好暗下来。
5. **没有任何可交互的介质。** 尾流只写地面风场（草、花、水花），云里没有可被扰动的密度场，所以“尾流与云互动”在当前架构下无解。

结论：继续在“天空贴图”上做文章，收益上限很低。必须把**可进入的云放进玩家所在的三维空间**，并把尾流变成能改写云密度的力。

---

## 二、目标体验

### 2.1 三个体验支柱

1. **云是空间，不是背景。**
   - 从远处能看出云的体积、底面平坦、顶部花椰菜状、受光有银边。
   - 接近时视差明显；从云下穿过时，云影从头顶扫过地面。
   - 云有明确的“底”和“顶”，可以从底部、侧面、顶部三个方向进入。

2. **穿云是一个有过程的瞬间。**
   - 接近：云体占据视野，边缘有流动的丝缕，光线先暗后亮。
   - 进入：画面在 0.3–0.8 秒内被白雾吞没；太阳变成一团弥散的光；风声被闷住；镜头有细小水汽/雾滴；机身轻微颠簸。
   - 云内：能看见明暗不一的“云洞”，前方更亮的地方就是出口；有速度感但没有方向感，靠仪表/罗盘。
   - 穿出：亮度骤增，可能有一圈被撕开的雾环和晶亮的水汽；回头能看见自己钻出的隧道正在缓慢闭合。

3. **尾流在云里留下痕迹。**
   - 两个涡核在云中刻出一条可见的隧道，边缘翻卷、毛糙，不是干净的圆柱。
   - 隧道随涡的年龄衰减、被环境风填回，几秒后闭合。
   - 涡核后方拖着凝结的白色雾带/水汽颗粒，在阳光里发亮。
   - 低空贴着海面的低云/雾 bank 被掠过时，效果最明显、最容易看到。

### 2.2 与现有玩法的关系

- 不改变“不会失败”的基调：云内湍流只做轻微扰动，不改变操控权，不会把玩家甩进地面。
- 不强制玩家爬升：在 60–250 m 的海面/海岸低云里正常巡航就能穿云；300–800 m 的积云是“想玩就上去”的奖励空间。
- 云影、低云、山顶云帽让岛看起来有天气，而不是一个恒温的展示柜。

### 2.3 明确不做的事

- 不引入新的构建步骤、npm 依赖或外部贴图；全部程序化生成。
- 不做会杀死玩家的乱流、雷暴、闪电、降雨系统。
- 不重写飞行模型、相机基础手感、粒子系统。
- 不把远景烘焙云全部删掉：它是地平线的背景层，保留但降低存在感。

---

## 三、技术方案总览

### 3.1 分层结构

```
远景（保留）：卷云（已有独立贴图） + 烘焙积云全景（降低覆盖/对比，作为地平线背景）
近景（新增）：世界空间体积积云层，高度约 60–900 m，可进入、可被尾流改写
地面（改）：云影改为采样“同一张天气图”，与可见的云一一对应
水面（改）：用轻量近似采样近景云，让海面能反射头顶的云
```

### 3.2 为什么是“半分辨率屏幕空间 ray-march + 深度裁剪”

- 云需要真正在世界空间里有密度，才能进入、遮挡、被尾流改写。
- 全屏 ray-march 无法用深度测试直接遮挡地形；正确做法是**采样场景深度**，把每条视线裁到地形/水面之前。
- 现有管线已经在 `sceneRT` 里保存了深度纹理，并且 `Pipeline` 已经处理了 reversed depth；在 `world` 渲染之后、motion blur/overlay 之前插入一个半分辨率的云 pass，是最小侵入的挂点。
- 半分辨率 + 深度感知上采样可以把成本压到可接受范围；低画质档再降到 1/3 分辨率、减少步数。

### 3.3 数据与渲染管线

```
每帧：
  1. 更新天气图漂移 / 风；更新 CPU 侧云密度查询（相机、骑手、前方）
  2. 正常渲染 world -> sceneRT（颜色 + 深度）
  3. 云 pass：半分辨率，读 sceneRT.depth，ray-march 近景云层 -> cloudRT（预乘 RGBA16F）
  4. Blur/合成 pass：motion blur 场景颜色后，把 cloudRT 预乘合成上去 -> compRT（保留深度）
  5. overlay（骑手/粒子）照旧；用云内因子给骑手和粒子加雾/压暗
  6. Bloom / god rays / lens / tonemap 照旧
```

### 3.4 关键模块

| 模块 | 文件 | 职责 |
|---|---|---|
| 天气场 | `src/world/cloudfield.js`（新） | 生成 16 km 可平铺天气图（覆盖/云底/云顶）、64³ 可平铺 3D 噪声体、CPU 查询、随风漂移 |
| 体积云渲染 | `src/world/cloudvolume.js`（新） | 半分辨率 RT、全屏 ray-march、光照、深度裁剪、云内因子、质量档 |
| 管线挂点 | `src/core/pipeline.js` | 渲染 cloudRT；blur pass 合成；尺寸变化重建；reversed depth |
| 共享 uniform | `src/core/ctx.js` / `src/world/sky.js` | `U.uCloudMap`、`U.uCloudNoise3`、`U.uCloudXform`；`SKY_UNIFORMS` 扩展 |
| 云影 | `src/shaders/common.js` | `cloudShadow()` 改为采样天气图，所有地面/草/水材质自动生效 |
| 尾流耦合 | `cloudvolume.js` + `vortex.js` | 最近 24 个尾流站点作为 uniform 数组，刻蚀/旋转/补雾 |
| 粒子 | `src/fx/particles.js` / `windfx.js` | 云内涡核凝结雾、进出云爆发、水汽颗粒 |
| 进云感受 | `camera.js` / `flight.js` / `audio.js` / `pipeline.js` | 轻微颠簸、云内音染、镜头雾滴、骑手光照压暗 |

### 3.5 数值边界（先定死，避免执行时漂移）

- 天气图：`CLOUD_MAP_SIZE = 16384 m`，分辨率 `512²`，世界中心为 0；覆盖在半径 6.5 km 外衰减到 0。
- 云层高度：`CLOUD_MIN_H = 40 m`，`CLOUD_MAX_H = 900 m`；每朵云的 base 40–480 m、top = base + 120–520 m，top 不超过 860 m（留出天花板余量）。
- 至少 3 朵低云：base 50–140 m，位于海面/海岸，正常贴海飞行就能穿过。
- 1 朵山顶云帽：中心 (923, -90)，base 420 m，top 640 m（Mount Wren 峰高 477 m）。
- 其余 18–26 朵中高积云：base 260–440 m，top 520–830 m，分布在岛周围与海面。
- 飞行软天花板保持 820–980 m 不变；近景云顶最高 860 m，玩家可以飞到云顶之上。
- 尾流耦合：最近 `24` 个站点（约 30–60 m 尾迹），超过 30 m 距离早退。
- 云 pass 分辨率：high = 0.5×，low = 0.34×；步数 high 40、low 24；光照步 high 4、low 2。

### 3.6 视觉连续性

- 近景云和烘焙远景云使用同一套 `uSunColor` / 天空环境色 / 相位函数；
- 近景云在 4.5–6 km 处淡出，烘焙层接管地平线；
- 烘焙积云的覆盖略降、色彩略偏灰蓝（空气透视），避免“两层云打架”；
- 卷云保留现有独立贴图与漂移，速度可再慢一点。

---

## 四、核心系统详细设计

### 4.1 天气场：一张图同时决定“云在哪、云底多高、云顶多高、影子落在哪”

**文件**：`src/world/cloudfield.js`（新），纯 JS，无新依赖。

**生成方式（启动时一次，确定性）**

1. 用固定种子的 `mulberry32`（或等价实现）生成/扰动云细胞；同时保留一组手写 hero 细胞（山顶云帽、海面低云、主城上空的云等），保证构图。
2. 每个细胞：
   ```js
   { x, z, rx, rz, rot, strength, base, top, soft }
   ```
   用“旋转后的椭圆距离 + 软阈值”叠出一个有起伏的标量场 `field`。不要用简单高斯叠加后直接当覆盖，否则云会糊成一片；应对 `field` 做 `smoothstep(0.16, 0.62, field)`，得到一朵朵分明的积云。
3. 用低频 fbm 扰动距离场（在采样坐标上偏移 ±120–300 m），让边缘不规则；再叠加少量小细胞作为碎云。
4. 覆盖在半径 6.8 km 外衰减到 0，避免近景云和地平线打架。
5. 把结果写入 512² RGBA8：
   - `R = coverage`（0–255，线性）
   - `G = base / 4`（米 / 4 → 0–1020 m 可编码）
   - `B = top / 4`
   - `A = 该像素的“蓬松度/细节相位”`（低频噪声，shader 用来让云顶形态有变化）
6. `DataTexture`：`wrapS/T = RepeatWrapping`，`minFilter = LinearMipmapLinearFilter`，`generateMipmaps = true`，`anisotropy = 4`。mipmap 既用于采样柔化，也用于云影的软边。

**漂移**

- 云图整体按高空风平移：`drift = windDir * cloudWindSpeed * time`，`cloudWindSpeed` 取 8–14 m/s（比地面风略快），通过 `uCloudXform` 传入 shader。
- CPU 查询使用同一套 drift，保证“看到的云”“云影”“云内判定”三者一致。
- 因为云图可平铺，长时间漂移不会出现边界重置；但覆盖在 6.8 km 外已经为 0，所以岛上看到的云是“从岛外飘进来/飘出去”的。

**CPU API**

```js
const field = makeCloudField({ seed: 20261203 });
field.map            // THREE.DataTexture
field.noise3         // THREE.Data3DTexture
field.sample(x, z, t)     // { coverage, base, top, detail }，双线性 + 平铺
field.densityAt(x, y, z, t) // 近似密度 = coverage × 垂直剖面 × 3D 噪声（用于云内判定/音效/扰动）
field.cells          // 调试用：所有细胞
field.driftAt(t)     // { x, z }
```

**共享 uniform**

在 `ctx.js` 增加：

```js
uCloudMap: { value: null },
uCloudNoise3: { value: null },
uCloudXform: { value: new THREE.Vector4(1 / 16384, 0.5, 0, 0) }, // 1/size, 0.5, -drift.x/size, -drift.z/size
uCloudShade: { value: new THREE.Vector4(...) },                  // 覆盖阈值、云底/顶缩放等可调参数
```

**符号约定（必须统一）**：`uCloudXform.zw = -drift/size`，所有采样都用 `uv = xz/size + 0.5 + uCloudXform.zw`。这样 `drift` 增大时，云的图案向 drift 方向移动；CPU `sample()`、shader 体积云、云影三处必须使用同一个公式，否则会错位。

并把 `uCloudMap`、`uCloudNoise3`、`uCloudXform` 加进 `SKY_UNIFORMS`（`src/world/sky.js`）。这样所有已经 `shared(...SKY_UNIFORMS)` 的材质都会自动拿到它们；`CLOUD_SHADOW` 在自己的 GLSL 块里声明 sampler 即可。**注意**：所有使用 `cloudShadow()` 的材质必须包含这些 uniform；现有材质都已经共享 `SKY_UNIFORMS`，`padtest.js` 也是，逐个确认即可。

启动顺序：`makeCloudField()` 必须在任何使用 `cloudShadow()` 的材质创建之前调用（放在 `boot()` 顶部、`Terrain.load` 之前）。天气图生成应该是纯 CPU、几十毫秒级；3D 噪声 64³ 的生成可以稍慢，但必须在加载页内完成，不要卡第一帧。

### 4.2 3D 噪声体

- 尺寸 `64×64×64`，RGBA8，可平铺：
  - `R`：3–4 个倍频的 3D value noise（大尺度 billow）
  - `G`：更高频的细节（侵蚀边缘）
  - `B`：3D Worley（圆润的花椰菜团块感）
  - `A`：备用（例如垂直方向的拉伸权重）
- 生成时保证纹理在三个轴上都周期（lattice 坐标对 64 取模），`wrapS/T/R = RepeatWrapping`，`min/magFilter = LinearFilter`。
- `THREE.Data3DTexture(data, 64, 64, 64)`，`format: RGBAFormat`，`type: UnsignedByteType`，`needsUpdate = true`。
- 采样尺度：世界坐标 `/ 700 m` 取大结构，`/ 180 m` 取细节；再加一个很慢的时间偏移让云缓慢演化（不要整体平移 3D 噪声，否则云会“流动”得不像云）。
- 同时保留 CPU 端的 `Float32Array`/`Uint8Array` 副本，供 `densityAt()` 做三线性采样（用同一份数据，保证 CPU/GPU 判定一致）。

### 4.3 体积云渲染 pass

**文件**：`src/world/cloudvolume.js`（新）。

**接口**

```js
export class CloudVolume {
  constructor(renderer, field, { quality = 'high' } = {})
  setSize(w, h)                 // 跟随 pipeline.size，半分辨率
  render(renderer, camera, sceneRT)  // 写 this.texture
  update(dt, time, flight, vortex)   // 更新漂移、相机密度、尾流 uniform、云内因子
  get texture()                 // RGBA16F，预乘
  get inside()                  // 0..1，平滑后的云内因子
  get densityAtCamera()         // 0..1
  setQuality(q)                 // 'off' | 'low' | 'high'
  dispose()
}
```

**渲染目标**

- `RGBA16F`，`depthBuffer: false`，`min/magFilter = LinearFilter`；
- 尺寸 `max(8, round(pipeline.size.x * scale))`，`scale = 0.5`（high）或 `0.34`（low）；
- `Pipeline.setSize` 时同步 `cloudVolume.setSize(...)`；窗口缩放时销毁旧 RT 再建，避免显存泄漏。

**Pass 挂点（`src/core/pipeline.js`）**

1. `constructor` 增加 `this.clouds = null`；`blurMat` 增加 `tCloud`、`uCloudOn`、`uCloudTexel`。
2. `render(world, camera, dt)`：
   ```js
   r.setRenderTarget(this.sceneRT);
   r.render(world, camera);
   if (this.clouds && this.clouds.on) {
     this.clouds.render(r, camera, this.sceneRT);
     this.blurMat.uniforms.tCloud.value = this.clouds.texture;
     this.blurMat.uniforms.uCloudOn.value = 1;
   } else {
     this.blurMat.uniforms.uCloudOn.value = 0;
   }
   r.setRenderTarget(this.compRT);
   r.render(this.overlay, camera);
   ```
3. `BLUR_FRAG` 结尾：
   ```glsl
   vec4 cl = texture(tCloud, vUv) * uCloudOn;
   // 云是预乘的：场景被云遮住的部分衰减
   gl_FragColor = vec4(cl.rgb + color.rgb * (1.0 - cl.a), 1.0);
   ```
   注意：motion blur 的采样逻辑仍只作用于场景颜色；云不参与运动模糊（它是软的），但可以用 `vel` 沿视线方向补 1–2 个 tap 取样云，作为可选的“速度拖影”。
4. 深度：`gl_FragDepth = z` 保持不变。云不写 depth，overlay 的骑手/粒子仍在最前；云内时通过 `U.uCloudFog` 对 overlay 做雾化（见 4.6）。

**Fullscreen shader 关键步骤**

```glsl
// 1. 重建视线
vec2 ndc = vUv * 2.0 - 1.0;
vec4 clip = vec4(ndc, depth * 2.0 - 1.0, 1.0);
#ifdef REVERSED
clip.z = depth;
#endif
vec4 wp = uInvViewProj * clip; wp /= wp.w;
vec3 ro = uCamPos;
vec3 rd = normalize(wp.xyz - ro);
float sceneDist = length(wp.xyz - ro);      // 天空时约等于远平面距离
if (sceneDist < 5.0) return;                // 贴脸地形，直接跳过
```

```glsl
// 2. 保守 slab：40..900 m；从相机高度求出进入/退出 t（对任意 rd.y 都成立）
float tEnter, tExit;
if (abs(rd.y) < 1e-5) {
  if (ro.y < CLOUD_MIN_H || ro.y > CLOUD_MAX_H) return;
  tEnter = 0.0; tExit = sceneDist;
} else {
  float ta = (CLOUD_MIN_H - ro.y) / rd.y;
  float tb = (CLOUD_MAX_H - ro.y) / rd.y;
  tEnter = max(0.0, min(ta, tb));
  tExit = max(ta, tb);
}
tExit = min(tExit, sceneDist);
if (tExit <= tEnter) return;

// 3. march
float t = t0 + (t1 - t0) * ign(gl_FragCoord.xy);   // 交错梯度噪声抖动
float dt = (t1 - t0) / float(STEPS);
vec3 acc = vec3(0.0); float T = 1.0;
for (int i = 0; i < STEPS; i++, t += dt) {
  vec3 p = ro + rd * t;
  vec4 wx = cloudMap(p.xz);          // coverage, base, top, detail（mip 采样）
  if (wx.r < 0.004) continue;
  float base = wx.g * 4.0, top = wx.b * 4.0;
  float hf = saturate((p.y - base) / max(top - base, 1.0));
  if (hf <= 0.0 || hf >= 1.0) continue;
  float dens = cloudDensity(p, wx, hf);
  dens = applyWake(p, dens);          // 见 4.5
  if (dens < 0.002) continue;
  // 4. 光照（见下）
  vec3 S = lightCloud(p, rd, dens, hf);
  float a = 1.0 - exp(-dens * SIGMA * dt);
  acc += T * S * a;
  T *= 1.0 - a;
  if (T < 0.015) break;
}
gl_FragColor = vec4(acc, 1.0 - T) * horizonFade;
```

**密度函数**

```glsl
float cloudDensity(vec3 p, vec4 wx, float hf) {
  float cov = wx.r;
  // 底面平、顶部花椰菜：先压底，再用噪声侵蚀顶部
  float profile = smoothstep(0.0, 0.10, hf) * (1.0 - smoothstep(0.55, 1.0, hf));
  vec3 q = p / 700.0 + vec3(0.0, uCloudTime * 0.006, 0.0);
  float billow = texture(uCloudNoise3, q).b;              // Worley
  float detail  = texture(uCloudNoise3, p / 180.0).g;      // 细节
  // 用细节侵蚀覆盖边缘；顶部更毛糙
  float edge = smoothstep(0.15, 0.75, cov + (billow - 0.5) * 0.55 + (detail - 0.5) * 0.25);
  float topErode = smoothstep(0.25, 1.0, hf) * (1.0 - smoothstep(0.72, 1.0, hf));
  float d = edge * profile * (0.55 + 0.75 * billow) * (1.0 - 0.55 * topErode * (1.0 - detail));
  return max(d, 0.0);
}
```

参数（`SIGMA`、侵蚀强度、profile 断点）允许 Codex 通过截图调；但**云的底面必须在 base 附近压平**，顶部必须由噪声形成不规则的塔状，不能是椭球。

**云的光照**

- 太阳方向 `uSunDir`，HG 相位 `phase = 0.74 + 2.3*hg(mu, 0.8) + 0.5*hg(mu, -0.3)`（沿用 `clouds.js` 的烘焙光照配方）。
- 光 march：从采样点沿 `uSunDir` 走 4 步（high）/2 步（low），步长从 35 m 指数增长到 ~600 m；每步用**低成本密度**（只查天气图 + profile + 1 次 3D 噪声，不查尾流），累加光学厚度 `od`。
- `beer = max(exp(-od * SIGMA), 0.62 * exp(-od * SIGMA * 0.22))`（多次散射的近似）。
- `powder = 1.0 - exp(-dens * 60.0)`；`sun = uSunColor * beer * mix(1.0, powder, 0.35) * phase`。
- 环境光：底部偏薰衣草/蓝灰、顶部亮白；用 `uAmbSky`/`uAmbGround` 与 `hf` 混合，不要写死颜色。
- 银边：当 `dens` 低而 `od` 也低、且 `mu` 接近 1 时，按 `pow(max(dot(rd,uSunDir),0.0), 6.0)` 加一点前向散射；强度要克制。
- 空气透视：按 `t` 与 `skyBase(normalize(vec3(rd.x, max(rd.y,0.0)*0.5+0.03, rd.z)))` 混合，远处融入天空。
- 输出 HDR 颜色（不要 tonemap），交给现有 bloom。

**深度与地平线**

- 用 `sceneDist` 裁剪：云在地形/水面之后的部分不画；
- 云与地形相交处不要出现硬边：进入 slab 后的前 15 m 让密度淡入（或按 `t` 做 1–2 m 的软化）；地形深度本身是硬的，但云是软的，通常可接受；
- 4.5–6.5 km 距离把整个像素的云 alpha 淡到 0，让烘焙远景接管；
- 天空像素的 `sceneDist` 很大，不需要特殊处理；但若 `rd.y <= 0` 且相机在云层之上，视线穿不到云，slab 测试会自然退出。

**云内判定（GPU → CPU 的替代）**

不要回读 GPU。用 `field.densityAt(camera.x, camera.y, camera.z, time)` 在 CPU 计算一个近似密度（天气图 + 垂直 profile + CPU 三线性 3D 噪声），再做时间平滑：

```js
this.inside = damp(this.inside, smoothstep(0.06, 0.6, dCam), 3.5, dt);
```

同时算 `densityAhead`（沿 `flight.fwd` 8 m / 20 m）用于“即将进云”的音频与粒子预判。`inside` 是后续所有“云内感受”的驱动量。

### 4.4 云影

把 `src/shaders/common.js` 里的 `cloudShadow()` 改成采样天气图：

```glsl
uniform sampler2D uCloudMap;
uniform vec4 uCloudXform;     // 1/size, 0.5, -drift.x/size, -drift.z/size
uniform vec4 uCloudShade;     // x: shadow strength, y: softness, z: 云影高度, w: 最小覆盖
// 注意：uSunDir 已由 ATMOSPHERE 声明，这里不要再声明一次，否则同一 shader 里重复定义会编译失败。

float cloudShadow(vec2 xz, float time) {
  // 把地面点沿太阳方向投到云的中层高度
  float h = uCloudShade.z;
  vec2 q = xz + uSunDir.xz / max(uSunDir.y, 0.18) * h;
  vec2 uv = q * uCloudXform.x + uCloudXform.y + uCloudXform.zw;
  float cov = texture(uCloudMap, uv).r;
  // 两级 mip 采样 + 少量噪声，软边
  float soft = textureLod(uCloudMap, uv, 1.5).r;
  float s = smoothstep(0.12, 0.55, mix(cov, soft, uCloudShade.y));
  return mix(1.0 - uCloudShade.x, 1.0, 1.0 - s);
}
```

- 现有调用点（地形、草、花、水、城镇、道具、岸边）全部自动更新，无 sign 变化。
- 旧的 fbm 云影可以保留 10–15% 作为大尺度扰动，但**主体必须来自天气图**，否则影子和可见云对不上。
- 云影强度最终要能在草地上明显看出“一朵云的暗斑从头顶扫过”，但不要黑到破坏花草颜色；通过截图调 `uCloudShade.x`。
- `uCloudShade.z` 取云层代表高度（约 350 m）；影子偏移会随太阳角度变化。当前太阳较低（`meta.sun` 的 y≈0.56），偏移约 0.5/0.56×350 ≈ 310 m，是合理的。

### 4.5 尾流与云的交互

这是本需求的核心差异点。原则：**只在尾流附近、只在云内、只在需要时花成本**。

**数据上传（每帧）**

- 从 `VortexWake` 取最近 `TRAIL = 24` 个站点（`rank 0..23`）：
  - 中心位置 `ox/oy/oz`
  - 涡强 `k`
  - 年龄 `age`
  - 环半径 `r0` / 核心半径 `sqrt(rc2)`
- 写进两个 uniform 数组（`vec4[24]`）：
  - `uTrailA[i] = vec4(x, y, z, radius)`，`radius = clamp(2.2 + k*0.10 + r0*0.8, 2.5, 9.0)`
  - `uTrailB[i] = vec4(strength, ageNorm, sideWobble, 0)`，`strength = clamp(k / 34, 0, 1) * (1 - age/LIFE)`
- `uWakeOn = 1` 仅当 `vortex.count > 1`；数组未使用的槽位把 strength 设为 0。

**每像素预计算**

```glsl
// 找出离视线最近的尾流站点；只有 < 40 m 才启用
int wi = -1; float wd = 1e9;
for (int i = 0; i < TRAIL; i++) {
  vec3 v = uTrailA[i].xyz - ro;
  float t = clamp(dot(v, rd), 0.0, sceneDist);
  float d = length(v - rd * t);
  if (d < wd) { wd = d; wi = i; }
}
bool useWake = (wi >= 0 && wd < 40.0 && uWakeOn > 0.5);
```

**每个 march 采样**

```glsl
float trailDist(vec3 p, int i) {
  // 测试 i-1, i, i+1 三个球，站点间距 1–3 m，球半径 3–9 m，天然连成管
  float d = 1e9;
  for (int j = -1; j <= 1; j++) {
    int k = clamp(i + j, 0, TRAIL - 1);
    vec3 c = uTrailA[k].xyz;
    d = min(d, length(p - c) - uTrailA[k].w * 0.55);
  }
  return d;
}

vec4 applyWake(vec3 p, float dens, int wi) {
  if (!useWake) return vec4(dens, 0.0, 0.0, 0.0);
  float d = trailDist(p, wi);
  float s = uTrailB[wi].x;
  if (s < 0.01) return ...;
  // 1) 刻蚀：中心几乎挖空，边缘用噪声打碎
  float rag = 0.75 + 0.45 * texture(uCloudNoise3, p / 90.0).g;
  float carve = s * smoothstep(0.0, 1.0, 1.0 - clamp(d / (uTrailA[wi].w * rag), 0.0, 1.0));
  carve = pow(carve, 1.4);
  dens *= (1.0 - 0.92 * carve);
  // 2) 边缘翻卷：沿尾流切向把采样点旋转一点
  vec3 tang = normalize(uTrailA[clamp(wi+1,0,TRAIL-1)].xyz - uTrailA[clamp(wi-1,0,TRAIL-1)].xyz + 1e-4);
  vec3 rel = p - uTrailA[wi].xyz;
  float ang = carve * 1.1;
  vec3 sw = rel * cos(ang) + cross(tang, rel) * sin(ang) + tang * dot(tang, rel) * (1.0 - cos(ang));
  p = uTrailA[wi].xyz + sw;          // 用旋转后的 p 再查一次密度（domain warp）
  // 3) 补雾：在洞口外缘加一点凝结的白
  float rim = s * exp(-pow((d - uTrailA[wi].w * 0.9) / max(uTrailA[wi].w * 0.5, 0.5), 2.0));
  return vec4(dens, carve, rim, 0.0);
}
```

实际实现时，domain warp 后需要重新计算密度（一次额外的 2 次 3D 噪声采样）；只在 `useWake` 为真时执行。**性能保护**：如果 `wd > 25 m`，只刻蚀不 warp；如果 `s < 0.02`，完全跳过。

**尾流在云中的可见形态**

- 中心：几乎透明的隧道（`1 - 0.92*carve`），能看到后面的云/天空；
- 边缘：翻卷的丝缕（domain warp + 噪声），不是光滑圆柱；
- 颜色：洞口外缘略微提亮（`rim` 加到散射项，而不是加到密度），像被撕开的湿云；
- 闭合：`strength` 随 `age/LIFE` 衰减，尾流站点离开后隧道在 2–4 秒内被环境风填回；
- 如果玩家在云外，尾流仍可能碰到云边（例如刚穿出云），保持同样逻辑，能看到出口的洞。

**尾流粒子的联动**（详见 4.6）：
- 当 `inside > 0.15` 时，从两个涡核的最近 6 个站点持续发射白色雾团（`Sprites` 的 PUFF 类型），初速沿切向，受 `vortex.sample` 与风场驱动，2–4 秒淡出；
- 进出云阈值穿越时，在骑手周围爆一圈 20–40 个雾团，强化“穿过去”的瞬间。

### 4.6 云内体验

用 `CloudVolume.inside`（0..1，平滑）驱动：

1. **相机**：在 `ChaseCamera.update` 里叠加轻微的高频扰动与缓慢的上下浮沉：
   ```js
   const turb = cloud.inside * (0.35 + 0.65 * gust);
   p.x += sin(time*17.3) * 0.035 * turb;
   p.y += sin(time*11.7+1.3) * 0.05 * turb;
   cam.quaternion.multiply(smallRoll(time, turb));
   ```
   频率要高、幅度要小；不能与现有 `shake` 打架（直接加到 `this.shake` 之外，或把 `turb` 加进 shake 的输入）。
2. **飞行**：轻微湍流，只在云内生效：
   ```js
   const tb = cloud.inside * (0.4 + 0.6 * gust);
   this.pos.y += Math.sin(time*2.3 + this.pos.x*0.01) * 0.9 * tb * dt; // 位移级，不是速度级
   this.pitch += (noise - 0.5) * 0.06 * tb * dt;
   ```
   不要改 `turnRate`/速度上限；保证不会把玩家推到地面以下（地面 cushion 仍在后面兜底）。
3. **音效**（`audio.js`）：
   - 新增 `cloud` 参数到 `update(dt, s)`；
   - 用一条低通噪声 + 轻微低频 rumble 表现“闷”；进入时把 `windG`/`hissG` 的目标增益降低 30–50%，`surfG` 降 60%；
   - 退出时 0.6–1.2 秒恢复；不要做成水下那种极端闷。
4. **镜头雾滴 / 白雾**（`pipeline.js` FINAL_FRAG）：
   - 新增 `uCloudInside`、`uCloudTime`；
   - 屏幕空间叠加 6–10 个缓慢下滑/被风吹斜的水滴（用 hash + 噪声，不要贴图），强度 `inside * 0.35`；
   - 加一层柔和的白色 lifting（`col = mix(col, vec3(0.82,0.86,0.9), inside*0.10)`），避免纯白死白；
   - 退出云后水滴 1–2 秒内淡出；`?clouds=low` 或 `?clouds=off` 时关闭。
5. **骑手光照**：
   - `Rider.update` 接收 `cloud`（或读 `game.clouds.inside`），把 `sun.intensity` 乘 `mix(1, 0.25, inside)`，`fill.intensity` 略升、色温偏冷；
   - 在骑手材质的 `onBeforeCompile` 末尾混入一点雾色（可选，若实现成本高可只做灯光压暗）；
   - `sunVis` 的逻辑保留，云内压暗不要覆盖地形遮挡造成的 `sunVis`。
6. **粒子**：
   - 云内涡核凝结雾：白色、低 alpha、尺寸 1.5–4 m、生命 2–4 s；使用 `Sprites.spawn` 的 PUFF，`add: 0`（正常混合，不要加色，避免发灰）；
   - 进出云爆发：以骑手为中心、半径 3–8 m 的球壳上随机 24–40 个雾团，初速向外 2–5 m/s，快速淡出；
   - 粒子必须带 `wind`/`wake` 权重，让它们跟着尾流卷；
   - 数量上限：云内同时存在的云粒子不超过 ~180 个（`Sprites` 总量 7000，占用可接受）。
7. **HUD/提示**：不加新 UI 文本；如果你认为需要，最多在第一次进云时用现有 `toast` 说一句“云里什么都看不见——跟着风走”，并补 i18n key。

### 4.7 水面/河流反射

- 主视图的云是后处理，不会进入 `renderReflection` 的 RT；水面/河流现有的 `sampleClouds(P, R)` 需要补一个**廉价的近景云近似**：
  ```glsl
  vec4 sampleLocalClouds(vec3 origin, vec3 d) {
    // 与 slab 求交，取 2–3 个采样点，只查天气图 + profile，不做光照 march
    // 用与体积云相同的太阳相位/环境色，返回预乘颜色 + alpha
  }
  ```
- 在 `water.js` 与 `river.js` 的反射颜色里，把它叠加在烘焙云之后、天空反射之前（或与 `sampleClouds` 合并）。
- 云影已经通过 `cloudShadow` 作用于水面，所以海面会同时有“暗斑 + 云的倒影”。
- 如果成本允许，也可以在 `renderReflection` 时把 `cloudVolume` 的 pass 跑一遍（用镜像相机）；**默认不做**，先做廉价近似，截图对比后再决定。

### 4.8 质量档与降级

| 档位 | 分辨率 | 步数 | 光照步 | 尾流 warp | 云内镜头效果 |
|---|---|---|---|---|---|
| `high`（默认） | 0.5× | 40 | 4 | 有 | 有 |
| `low` | 0.34× | 24 | 2 | 只刻蚀 | 精简 |
| `off` | — | — | — | — | — |

- URL 参数：`?clouds=off|low|high`；默认 `high`。`?q=low` 时默认跟随 `low`（除非显式指定 `clouds`）。
- `?clouds=off` 必须完全回到当前表现（烘焙天空 + 旧云影？注意：云影已经改成天气图，off 时仍使用天气图云影，因为它是地面系统的一部分；如果希望 off 完全还原旧影子，可保留旧 fbm 分支。建议 off 仅关闭体积云，云影保留，因为影子本身很便宜且更好看）。
- 自适应：如果 `autoScale` 已经降到底仍达不到 48 fps，自动把云从 high 降到 low；恢复时不要频繁抖动（hold 3 秒以上）。这一条可选，先手动档位也可接受。
- 所有 RT 在 `dispose()` 中释放；`setSize` 不要每帧重建。

### 4.9 视觉调试与可复现截图

在 `main.js` / `cloudvolume.js` 暴露：

```js
PW.clouds = {
  get inside() {}, get densityAtCamera() {},
  at(x, y, z) -> { coverage, base, top, density },
  cells() -> [...],                 // 天气图的云细胞
  enter(i = 0, approach = 90) {},   // 把玩家放到第 i 朵云前，朝向云心
  lookBack(seconds = 2) {},         // 穿云后回头看隧道
  setQuality(q) {},
  stats() -> { ms, steps, res, inside, drawCalls },
};
PW.cloudfield = { sample, cells, map };
```

以及 `?debug` 下的自由相机（已有 `PW.view` / `PW.fly`）和截图（已有 `PW.shot`）。每个阶段结束时必须能产出以下截图（保存到 `.shots/`，不要覆盖 `screenshots/` 里的正式图）：

1. 远处看一朵云（有体积与受光）
2. 云底下方，云影落在草地上
3. 云内（白雾、明暗洞）
4. 穿出后回头看隧道
5. 海面低云被尾流撕开
6. 地平线处近景云与烘焙云衔接
7. 山顶云帽

### 4.10 性能预算

- 目标：1080p、DPR 1.5 下，云 pass 的 GPU 增量 ≤ 3.5 ms（Apple M 系列 / 独立显卡）；低画质 ≤ 1.8 ms。
- 用 `tools/diag.js` 的 `frameMs()` 在 `?clouds=off` 与 `?clouds=high` 下各测 60 帧，报告均值与最差帧。
- 云 pass 的 draw call 只有 1 个全屏三角形 + 1 个合成；不要每朵云一个 draw call。
- 禁止在每帧做 CPU ray-march、逐像素回读或 GPU readPixels（除调试）。
- 如果实测超标，按顺序降级：步数 40→28→20；分辨率 0.5→0.4→0.34；光照步 4→2；最后关尾流 warp。不要先砍云的形状。

---

## 五、给 Codex 的执行协议

### 5.1 通用总控提示词（第一次执行前先发这一段）

```text
你是 Petalwake 项目的资深图形/引擎工程师。先完整阅读仓库里的 docs/cloud-flythrough.md，再按阶段执行我随后给出的任务卡。

通用硬性约束：
1. 这是纯 ES Modules + three.js r187、无构建步骤的项目。不要新增 npm 依赖、不要引入构建工具、不要改 vendor/three。
2. 工作区里有用户未提交的天空动态化改动（sky.js、clouds.js、shaders/common.js、water.js、river.js 等）。不要回滚、不要 reset、不要 checkout；在这些改动之上增量实现。
3. 代码风格与现有文件一致：英文注释、简洁命名、模块顶部写清职责；不要在每行加注释；不要重构无关代码。
4. 不要提交 git commit、不要发布、不要运行 tools/package_frontend_cloud.py。除非我明确要求。
5. 不改变飞行手感、不改变“不会失败”的设计：云内效果只能是轻微扰动，所有位置最终仍受地面 cushion 约束。
6. 性能优先：先保证 ?clouds=off 与现有表现一致，再逐步打开效果；任何新增 pass 必须可一键关闭。
7. 每个阶段结束时必须：
   - 用 node --check 或浏览器实际加载确认没有语法/链接错误；
   - 运行 npm start（python3 tools/serve.py 6280），确认游戏能进入标题页并开始游戏；
   - 报告改动的文件、关键参数、实测帧时间（能测则测）、以及你实际验证了什么、没验证什么；
   - 如果环境里没有浏览器自动化，明确说明视觉部分未验证，并给出我可以照做的逐步检查清单，不要假装看过画面。
8. 先读代码再动手：每个任务卡开头列出的文件必须先读；如果任务与现有架构冲突，先说明冲突并给出最小改动方案，不要硬塞。

回复格式：先给 5 行以内的计划，再开始改；结束时给“改动摘要 / 验证结果 / 遗留问题 / 下一阶段建议”。
```

### 5.2 阶段划分

| 阶段 | 目标 | 可见结果 |
|---|---|---|
| P1 | 天气场 + 云影 | 地面出现与未来可见云一一对应的云影 |
| P2 | 体积云 pass + 管线 + 基础光照 | 真的能飞进去的积云，有视差、有遮挡、有白雾 |
| P3 | 形状/光照/远景衔接打磨 | 云好看、地平线不打架、山顶云帽与低云成立 |
| P4 | 尾流刻蚀与翻卷 | 穿云留下会闭合的隧道 |
| P5 | 云内体感 + 凝结粒子 | 进云/出云有声音、镜头、颠簸、雾团 |
| P6 | 水面反射、档位、文档、回归 | 完整交付，可发布前验收 |

每个阶段都是可独立验收的；P1/P2 没通过之前，不要开始 P4。

---

## 六、分阶段提示词

> 每段提示词可以整段复制给 Codex。复制时包含 `<<<PROMPT 开始>>>` 到 `<<<PROMPT 结束>>>` 之间的全部内容。

### 6.1 P1：天气场与云影

<<<PROMPT 开始>>>
【P1 · 天气场与云影】

先读：docs/cloud-flythrough.md 的第三、4.1、4.2、4.4 节；然后读 src/world/sky.js、src/world/clouds.js、src/shaders/common.js、src/core/ctx.js、src/main.js、src/world/terrain.js、src/world/meadow.js、src/world/water.js，以及所有调用 cloudShadow() 的文件。

目标：新增一个“云天气场”，让云影第一次和可见的云对应起来；本阶段不渲染新的体积云，只落地数据、uniform、云影和调试接口。完成后游戏外观应基本不变，但草地/水面上的暗斑会明显移动，并且其位置与未来 P2 的云一致。

必须完成：
1. 新建 src/world/cloudfield.js（纯 JS，无新依赖），实现：
   - makeCloudField({ seed = 20261203 } = {})，返回 { map, noise3, cells, sample(x,z,t), densityAt(x,y,z,t), driftAt(t), update(time) }。
   - 天气图：512×512 RGBA8，覆盖 16384 m×16384 m，世界中心 (0,0)；R=coverage，G=base/4（米），B=top/4，A=detail/phase。用固定种子 + 一组手写 hero 细胞 + 18~26 个随机细胞生成；细胞字段为 { x,z,rx,rz,rot,strength,base,top,soft }。用带旋转的椭圆软距离叠加，再 smoothstep(0.16,0.62) 分离成朵朵云；用低频 fbm 扰动边缘；覆盖在半径 6.8 km 外衰减到 0。
   - 必须包含：至少 3 朵低云（base 50~140 m，位于海面/海岸），1 朵山顶云帽（中心约 (923,-90)，base 420，top 640），其余中高积云 base 260~440、top 520~830、top ≤ 860。低云位置要避开城镇建筑与主降落下滑道；山顶云帽允许与峰顶相交。
   - DataTexture 设置：RGBAFormat、UnsignedByteType、wrapS/T=RepeatWrapping、minFilter=LinearMipmapLinearFilter、generateMipmaps=true、anisotropy=4、needsUpdate=true。**不要**把 colorSpace 设为 sRGB（这些是数据通道，不是颜色）；保持默认 NoColorSpace，shader 里读到的是原始 0..1 值。
   - 3D 噪声：64³ RGBA8 可平铺（三个轴都周期），R=大尺度 value-noise billow，G=高频细节，B=Worley，A=备用；THREE.Data3DTexture，LinearFilter，wrapS/T/R=RepeatWrapping。同时在 JS 保留同一份数据，实现三线性平铺采样。
   - sample() 使用与 shader 完全一致的 UV：uv = xz/16384 + 0.5 + uCloudXform.zw（其中 zw = -drift/16384），wrap；返回双线性插值的 coverage/base/top/detail。
   - densityAt(x,y,z,t) = coverage × 垂直 profile × 3D 噪声（与 P2 的 shader 用同一套公式与尺度，允许常数略有差异，但必须在注释里写清）。这是后续云内判定的唯一 CPU 来源。
   - update(time) 更新漂移：高空风向取 U.uWind，速度 8~14 m/s；更新 U.uCloudXform.zw。
2. 在 src/core/ctx.js 增加 U.uCloudMap、U.uCloudNoise3、U.uCloudXform（vec4：1/size, 0.5, -drift.x/size, -drift.z/size）、U.uCloudShade（vec4：影子强度、软边、云影代表高度、最小覆盖）。在 src/world/sky.js 的 SKY_UNIFORMS 中加入这些名字（uCloudShade、uCloudMap、uCloudNoise3、uCloudXform），确保所有 shared(...SKY_UNIFORMS) 的材质都能拿到。
3. 在 src/main.js 的 boot() 顶部、Terrain.load 之前创建 field：game.cloudfield = makeCloudField(); U.uCloudMap.value = field.map; U.uCloudNoise3.value = field.noise3; 并在每帧 advance()/step() 里调用 field.update(game.time)。若加载失败要有清晰错误（但它是纯 JS，不应失败）。
4. 重写 src/shaders/common.js 的 cloudShadow(xz, time)：
   - 保持函数签名与调用点不变；
   - 将地面点沿 uSunDir 投到 uCloudShade.z 高度，采样 uCloudMap（主采样 + 一个 mip 软采样），再 smoothstep；输出 0.5~1 的日照系数；
   - 旧的 fbm 大尺度扰动最多保留 10~15% 权重，主体必须来自天气图；
   - 所有使用 cloudShadow() 的材质必须能编译：逐个确认 terrain、meadow、water、river、town、props、places、shore、padtest 的 uniforms 里都有 uCloudMap/uCloudXform/uCloudShade/uSunDir；如果某个材质没有共享 SKY_UNIFORMS，补上（不要复制 sampler 到多个槽位导致超限）。uCloudNoise3 只给体积云 pass 用，不必强塞给所有材质。
5. 调试接口：
   - PW.cloudfield = { sample(x,z), cells(), densityAt(x,y,z), map, noise3, drift() }；
   - PW.cloudfield.debugShadow(x,z) 返回该点当前云影系数。
6. 不渲染体积云；不要改 sky.js 的烘焙云采样；不要动飞行模型。

验收（必须实际检查并在回复中逐条说明）：
A. npm start 后标题页、开始游戏、地面/草地/水面都正常，控制台无 shader 编译错误、无 sampler 未绑定警告。
B. 在同一片草地上按时间推进（PW.sim(60) 或等待）能看到云影暗斑沿风向移动；暗斑形状与 PW.cloudfield.sample() 的 coverage 高值区对应（位置允许因太阳偏移而平移）。
C. PW.cloudfield.cells() 能列出低云、山顶云帽和所有细胞；低云 base < 140；山顶云帽覆盖 (923,-90)。
D. 性能：对比改动前后 frameMs(40,1280,720) 的均值，云影改动带来的增量应 < 0.3 ms（只是多 1~2 次纹理采样）。
E. 视觉截图：站草地上朝太阳方向与背太阳方向各一张（用 PW.view 固定机位），确认暗斑自然、不是噪声斑；保存到 .shots/p1_shadow_*.jpg。

注意：
- 若某材质因为 GLSL 版本/精度没有 sampler 支持，优先把它加入共享 SKY_UNIFORMS，而不是在 chunk 里重复声明 uniform。
- DataTexture 的 mipmap 需要 2 的幂尺寸（512 是），并且 needsUpdate 后首帧才生效；创建后调用一次 renderer.initTexture 可选。
- 不要让 cloudShadow 依赖 uNoiseTex（有些材质没有这个 sampler）；如果要用噪声打碎边缘，用 chunk 内已有的 vnoise/fbm（这些 shader 已经 include NOISE）。
- 写完在文件顶部注释里用一两句话说明天气图的通道编码，方便后续阶段。

<<<PROMPT 结束>>>

### 6.2 P2：体积云 pass、管线合成与“能飞进去”

<<<PROMPT 开始>>>
【P2 · 体积云 pass 与基础穿云】

前置：P1 已完成并验收。先读 docs/cloud-flythrough.md 的 3.2、3.3、3.5、4.3、4.8、4.9 节；再读 src/core/pipeline.js、src/main.js、src/world/cloudfield.js、src/world/sky.js、src/shaders/common.js、src/player/camera.js、src/player/flight.js。

目标：新增世界空间体积积云渲染。玩家在 40~900 m 高度能真正飞进云里：云有视差、有遮挡、能白化屏幕；本阶段先不做尾流刻蚀、不做云内音效/镜头水滴。先求“结构正确、能进得去、性能可控”，再在 P3 调美。

必须完成：
1. 新建 src/world/cloudvolume.js：
   - export class CloudVolume，接口：constructor(renderer, field, { quality='high' })、setSize(w,h)、render(renderer,camera,sceneRT)、update(dt,time,flight)、get texture、get inside、get densityAtCamera、setQuality(q)、dispose()。
   - 内部持有半分辨率 RGBA16F RT（depthBuffer:false，LinearFilter），全屏三角形 mesh + ShaderMaterial；质量档 high=0.5×屏幕、40 步、4 光照步；low=0.34×、24 步、2 光照步。
   - 每帧 update：从 field 取漂移、相机密度、平滑 inside；设置 uniforms；暂不接尾流（uWakeOn=0）。
   - render：读 sceneRT.depthTexture，按 4.3 节重建视线、裁剪到 sceneDist、march 40/24 步，输出预乘 (rgb, alpha)。必须处理 pipeline.reversed（#define REVERSED），天空深度（0 或 1）要正确还原到远平面。
   - 光照：太阳 HG 相位 + 4/2 步光 march + beer/powder/多次散射近似 + 环境光 + 远处空气透视。颜色用 HDR，不要 tonemap。
   - 密度：天气图 coverage/base/top/detail + 64³ 噪声（billow+detail+worley），公式按 4.3 节；底面平、顶部被噪声侵蚀；至少 2 次 3D 纹理采样；参数留 uCloudShade / defines 方便 P3 调。
   - 地平线淡出：云在 4.5~6.5 km 距离把 alpha 淡到 0；近景云只存在于天气图覆盖区（6.8 km 内）。
   - 早退：coverage<0.004、T<0.015、sceneDist<5；避免明显 banding（用 IGN 抖动起始步长）。
2. 管线挂点（src/core/pipeline.js）：
   - blurMat 增加 tCloud、uCloudOn、uCloudTexel；BLUR_FRAG 在 motion blur 之后做预乘合成：out.rgb = cloud.rgb + blurredScene.rgb * (1.0 - cloud.a)；gl_FragDepth 保持原逻辑。
   - 在 render() 中，world 渲染后、compRT/overlay 之前调用 cloudVolume.render；不要读写同一个 RT。
   - 未启用时采样结果乘 0，确保 ?clouds=off 与当前输出一致。
   - setSize 时同步 cloud.setSize；窗口 resize 重建 RT，dispose 旧 RT。
   - 注意 renderer 状态：setRenderTarget(null)、autoClear 恢复、renderer.info 不被重置；云 pass 只允许 1 个 draw call。
3. main.js 集成：
   - boot 里在 field 之后创建 game.clouds = new CloudVolume(renderer, game.cloudfield, { quality: 由 URL ?clouds 决定 })；pipeline.clouds = game.clouds。
   - advance/step 里调用 game.clouds.update(dt, time, flight)（在 chase.update 之后、render 之前，确保 inside 用最终相机位置）。
   - URL 参数 ?clouds=off|low|high；?q=low 时默认 low。默认 high。
4. 调试接口：
   - PW.clouds = { get inside, get densityAtCamera, at(x,y,z), enter(i=0, approach=90), setQuality(q), stats() }。
   - enter(i)：从 game.cloudfield.cells() 取第 i 个细胞，把玩家放在细胞中心来向 90 m 处，高度为 base+30，朝向云心，速度 CRUISE；调用 game.fly 并 chase.snap。确保能复现飞入云。
   - stats()：分辨率、步数、inside、云 pass draw calls。
5. 不改水面/河流反射（P6 做）；不改烘焙天空；不接尾流；不加音效；不改骑手材质。

验收：
A. ?clouds=off 与改动前截图一致（肉眼级），且帧时间不下降。
B. 在低云（base 50~140 m）里按正常巡航高度就能进入：屏幕在 0.3~0.8 秒内被白雾覆盖，前方有明暗变化；穿出后恢复。用 PW.clouds.enter(低云索引) + PW.sim(3) + PW.shot 验证。
C. 在 600~800 m 看中高积云：有明确体积、底面平、顶部花椰菜；左右移动相机（PW.view）能看到视差与遮挡；地形/水面在云前的部分不被云覆盖。
D. 云海面/地面不出现整屏噪点、没有横向条带、没有深度反转导致的“云穿地”。
E. 性能：?clouds=high 与 off 对比，1280×720、60 帧均值增量 ≤ 3.5 ms（若超标，先降步数/分辨率并在报告里写明）；低画质 ≤ 1.8 ms。
F. 控制台无 GLSL 编译错误；窗口缩放、切后台再回来不崩。
G. 截图：云外远景、云底下方、云内、穿出后回望、地平线衔接；保存 .shots/p2_*.jpg。

注意：
- 深度纹理来自 pipeline.sceneRT.depthTexture；sceneRT 是 MSAA + DepthTexture，读取方式与现有 blurMat/raysMat 相同；不要新建一个未 resolve 的深度 RT。
- reversed depth 下 clip.z = depth（参考 pipeline.js 的 BLUR_FRAG）；不要想当然用 depth*2-1。
- 半分辨率 RT 的 uv 与全屏 vUv 一致；合成时用 texture(tCloud, vUv) 线性上采样即可，不要做 8 次 bilateral（本阶段先简单）。
- 云的颜色是预乘的：RGB 已乘过 alpha；合成时不要再乘一次 alpha。
- 如果 WebGL2 不支持 RGBA16F 渲染，降级到 RGBA8 并减少 HDR 亮度；在报告里说明。
- 不要在 shader 里用动态数组长度或非常量循环；尾流相关先留 #define 占位。
- 如果你无法实际打开浏览器，至少用静态检查确认所有 import、uniform 名称、GLSL 语法；并明确告诉我哪些视觉项需要我手动确认。

<<<PROMPT 结束>>>

### 6.3 P3：云的形状、光照与远景衔接

<<<PROMPT 开始>>>
【P3 · 体积云美术打磨与连续性】

前置：P2 已验收，能飞进云，但先不要接尾流。先读 docs/cloud-flythrough.md 的 3.6、4.1、4.2、4.3、4.4、4.9、4.10 节；再读 src/world/cloudvolume.js、src/world/cloudfield.js、src/world/sky.js、src/world/clouds.js、src/shaders/common.js。

目标：让近景云从“技术演示”变成“这个游戏里的天气”。不改架构，只调形状、光照、颜色、远景衔接和性能；所有改动都要有截图/帧时间依据，避免凭感觉堆参数。

必须完成：
1. 形状：
   - 每朵云要有“平底 + 花椰菜顶 + 塔状主体”，不是椭球/棉花；用 3D 噪声的 billow 与 worley 侵蚀，顶部侵蚀更强；底部在 base 上方 10~25 m 内快速压平。
   - 增加垂直拉伸与轻微倾斜（按高度偏移 xz 80~200 m），让云有上升感；不要让整朵云像刚体一样平移，用低幅度的域扭曲做缓慢演化。
   - 低云（base 50~140 m）要薄、平、边缘破碎，像海雾被风梳开；中高积云要有 1~2 个更高的塔，不要每朵一样高。
   - 检查天气图细胞是否分布合理：至少 3 朵低云在常规巡航高度可见/可进；山顶云帽从 Larkhaven 方向看得见；主城上空不要有一朵长期遮住标题画面构图的巨云。
2. 光照：
   - 云底暗、偏薰衣草/蓝灰；云顶亮白；迎光面有克制的银边；逆光时边缘前向散射明显但不要把整朵云点亮。
   - 光 march 的步长/步数按距离自适应：近处更细、远处更粗；总步数保持 high≤4。
   - 用同一套 uSunColor/天空色，和烘焙天空、卷云、水面反射一致；不要出现“近景云偏黄、远景云偏蓝”的割裂。
   - 云的 HDR 亮度要能被 bloom 吃到，但不要过曝成纯白；在 ACES tonemap 后仍有层次。
3. 远景衔接：
   - 降低烘焙积云的覆盖/对比/饱和度约 20~35%，让它成为更远、更灰蓝的背景层；卷云保留，速度可再慢 20%。
   - 近景云在 4.5~6.5 km 淡出；淡出带内颜色向 `skyBase` 靠拢，避免“云突然消失”。
   - 地平线处不要出现近景云与烘焙云的“双重云墙”；必要时把烘焙层在低于 5° 仰角处再压暗/压淡。
   - 空中的云影与可见云必须对应：沿太阳方向找一朵云，确认它下方的地面暗斑位置正确；如果影子和云错位超过约 100 m，修 uCloudShade.z 或投影公式。
4. 细节与抗锯齿：
   - 半分辨率上采样导致的边缘锯齿，用 4 tap tent（或按距离的 2×2）在合成时柔化；不要用昂贵的 bilateral。
   - 检查云边缘的台阶/闪烁、云内条带、远处噪点；用不同的时间点（PW.sim 30/120/300）确认云在缓慢演化而不是“呼吸”或“沸腾”。
   - 低画质下形状不能崩成方块；如果会，保底用 3D 噪声的低频通道。
5. 性能：
   - 在 high 档重新测 frameMs(60,1280,720) 与 1920×1080；报告 off/low/high 的均值、最差帧。
   - 如果 P2 的预算已超，按 4.10 的顺序降级；禁止为了画面把步数加到 64 以上。
6. 不改尾流、不加音效/镜头效果、不改骑手；这些留给 P4/P5。

验收：
A. 7 张对比截图（同机位、同时间）：云外远景、云底下方与云影、云内、穿出回望、海面低云、地平线衔接、山顶云帽。保存 .shots/p3_*.jpg，并在回复里列出每张的机位参数（PW.view/fly 的实参）。
B. 在标题页默认机位看 10 秒，云的运动自然、无滑动壁纸感；没有一朵云长期挡住主城。
C. 云的底面、顶面、受光、阴影在同一帧里能读出来；逆光时能看出体积而不是一片灰。
D. 近景云与烘焙远景在地平线处没有明显接缝/双层墙；拉升到 800 m 俯视时，云的分布不空洞。
E. 性能不劣于 P2 验收值；low 档仍可玩。
F. 控制台无错误；?clouds=off 仍与原始表现一致。

注意：
- 所有可调参数集中成命名常量或 uCloudShade，不要散落魔法数；在注释里写明单位（米/秒/百分比）。
- 改烘焙层时不要动 clouds.js 的烘焙算法本身，优先在 sky.js 采样处做覆盖/颜色衰减；如果必须改 bake，保持加载时间不显著增加。
- 不要为了让云“更立体”而把 SIGMA 调得过大；先调形状与相位。
- 每次调参后至少记录一张截图和一帧时间，避免来回摆动。

<<<PROMPT 结束>>>

### 6.4 P4：尾流刻蚀、翻卷与隧道闭合

<<<PROMPT 开始>>>
【P4 · 尾流与云体积的交互】

前置：P3 已验收。先读 docs/cloud-flythrough.md 的 4.5、4.6、4.9 节；再读 src/fx/vortex.js、src/fx/wake.js、src/world/cloudvolume.js、src/player/flight.js、src/main.js。

目标：让尾流在云里留下真正可见、会翻卷、会闭合的隧道；这是本次需求的核心差异点。只做云密度耦合与调试，不做粒子/音效（P5）。

必须完成：
1. 在 src/fx/vortex.js 增加只读 API（不要改变模拟本身）：
   - trailSnapshot(count, outA, outB)：按 rank 0..count-1（0 = 最新站点）输出最近站点；outA[i] = (x,y,z,radius)，outB[i] = (strength, ageNorm, sideWobble, 0)。
   - radius 建议 = clamp(2.2 + k*0.10 + r0*0.8, 2.5, 9.0)；strength = clamp(k/34,0,1) * (1 - age/LIFE)；ageNorm = age/LIFE。
   - 若 count<2 或未初始化，返回 0，并保证数组其余槽位 strength=0。
   - 不要分配新数组每帧；用 CloudVolume 持有的 Float32Array 复用。
2. CloudVolume：
   - 每帧 update 调 trailSnapshot(24)，写入 `uTrailA[24]` / `uTrailB[24]`（vec4 数组）与 `uWakeOn`；如果 ?clouds=low，只刻蚀不 warp；off 时不更新。
   - 增加 `uWakeDebug`（0/1），用于可视化：调试模式下把 carve 量染成品红/青色，或把尾流站点画成小点；正常模式关闭。
   - CPU 侧记录 `lastTrail`（供 PW.clouds.trail() 返回），仅调试。
3. 云 shader：
   - 每像素先找离视线最近的尾流站点（对 24 个点做 point-to-ray 距离；距离 > 40 m 直接不启用；> 25 m 只刻蚀不 warp）。
   - 每个 march 采样：对 wi-1/wi/wi+1 三个站点求“点到球心的距离 - 半径”，得到 d；carve = strength * smoothstep 后 pow(1.4)；dens *= 1 - 0.92*carve。
   - 边缘打碎：carve 半径乘以 3D 噪声（0.75~1.2）；不要出现整齐的圆柱。
   - 翻卷：在 carve 强的区域，把采样点绕站点切向旋转 `carve*1.1` 弧度，再用旋转后的 p 重算密度（domain warp）；只对 useWake 像素执行。
   - 洞口外缘：`rim = strength * exp(-((d - R*0.9)/(R*0.5))^2)`，把 rim 加到散射亮度（加一点冷白），不要加到密度。
   - 洞的强度随 ageNorm 衰减；站点离开 24 个槽位后强度为 0，隧道自然闭合。
   - 所有除法/归一化加 1e-4 保护；s<0.01 直接跳过；避免 NaN。
4. 交互边界：
   - 尾流只在有云密度的位置生效；不要在晴空里凭空出现洞。
   - 玩家穿出云后，出口处的洞仍可见；但玩家在云外远处时不应看到明显性能下降（每像素早退）。
   - 低画质：TRAIL 减到 8，去掉 domain warp，只保留刻蚀 + rim。
5. 调试：
   - PW.clouds.wakeDebug(true/false)；PW.clouds.trail() 返回最近 24 站的 {pos,k,age,r}。
   - PW.clouds.enter(厚云索引, 120) 后给一个固定的加速穿越脚本：PW.sim(2.5, {boost:true})，然后 PW.clouds.lookBack(1.5) 生成回望机位。
6. 不新增粒子；不改飞行；不改水面反射。

验收（必须实际看/说明未看）：
A. 以 CRUISE 和 BOOST 各穿一朵中高积云一次：云内能看到身后的隧道；穿出后 1~2 秒回望，隧道边缘翻卷、不是光滑圆柱；3~6 秒内明显闭合。
B. 贴着海面穿低云：低云被撕开一条通道，边缘有丝缕；低云本身不被完全抹掉。
C. 晴天/云外：尾流不产生任何可见洞；云 pass 性能与 P3 持平（尾流早退生效）。
D. 快速转向、掉头、传送（PW.fly）时尾流不产生爆炸状伪影；vortex reset 后 uWakeOn=0。
E. 低画质下仍有可辨认的隧道，性能不崩。
F. 截图：云内回望、穿出后回望、低云通道、晴天对照；保存 .shots/p4_*.jpg。

注意：
- 每像素 24 次 point-to-ray 是固定循环，不要在 GLSL 里用动态上界；用 #define TRAIL 24/8。
- 不要每帧在 CPU 上做 24×像素的计算；GPU 端只做点-射线距离，避免逐采样遍历全部 24 站。
- domain warp 会让密度采样多 2 次 3D 纹理；只在 useWake 且 d < R*2 时执行。
- 如果出现云内整体变暗/发脏，检查是否把 carve 或 rim 误加到了 alpha/密度；rim 只加散射。
- 如果隧道看起来像“球串”，把站点半径加大 10~20% 或补 wi-2/wi+2 两个测试；不要改成遍历全部站点。

<<<PROMPT 结束>>>

### 6.5 P5：云内体感、凝结雾与镜头

<<<PROMPT 开始>>>
【P5 · 云内体感与凝结粒子】

前置：P4 已验收。先读 docs/cloud-flythrough.md 的 4.6、4.9 节；再读 src/player/camera.js、src/player/flight.js、src/audio/audio.js、src/core/pipeline.js、src/fx/particles.js、src/fx/windfx.js、src/player/rider.js、src/main.js。

目标：让“进云/在云里/出云”不只是画面变白，而是有声音、有轻微颠簸、有雾团从涡核拖出、有镜头水汽。所有效果必须克制、可关、不会影响操控与“不会失败”。

必须完成：
1. 新增 src/fx/cloudfx.js（或把逻辑放进 WindFX，但不要膨胀现有文件）：
   - CloudFX 持有对 cloudVolume、vortex、fx.sprites 的引用；提供 update(dt, time, flight, camera)。
   - 云内涡核凝结雾：当 cloudVolume.inside > 0.15 时，按速率 20~45/s 从最近 6 个尾流站点的两侧核心发射 PUFF 精灵（vortex.core(r, side, out)）；颜色冷白（约 0.78,0.84,0.92，HDR 可略高），alpha 0.10~0.28，size 1.2~4 m，grow 1.5~2×，life 2~4 s，wind=0.7、wake=1.0；让它们被尾流卷走。
   - 进出云爆发：inside 向上穿过 0.45 或向下穿过 0.35 时，在骑手周围半径 3~8 m 的球壳上爆 24~40 个雾团，初速向外 2~5 m/s，life 0.8~1.6 s，快速淡出；同一时刻只触发一次，加 0.4 s 冷却。
   - 粒子总量保护：云内同时存在的 CloudFX 粒子 ≤ 180；超出时停止发射，不杀已有粒子。不要把 Sprites 的 7000 上限吃满。
   - 粒子必须参与 `env.wind` 与 `env.wake`（windfx 已有）；不要单独写一套物理。
2. 相机（camera.js）：
   - ChaseCamera 增加 cloudInside 输入（由 main 每步设置，或在 update 参数里传）。
   - 在最终 position 上叠加小幅度扰动：`turb = inside * (0.35 + 0.65 * smoothstep(0.3, 0.9, flight.speed/60))`（不要用未定义的 gust；也可用 flight.boosting 代替第二项）的高频 x/y（幅度 0.03~0.06 m）与极小的 roll（0.002~0.006 rad）；只在 inside>0.05 时生效，平滑淡入淡出。
   - 不要改 fov/dist/lookAt 的基础逻辑；不要与 cine 镜头（落地环绕）打架：inside>0 时若 `chase.cine.on`，跳过云内扰动。
3. 飞行（flight.js）：
   - 在 update 里读取 `this.cloudInside`（由 main 设置），加轻微扰动：`this.pos.y += sin(...) * 0.9 * inside * turb * dt`，`this.pitch += (noise-0.5)*0.05*inside*dt`（turb 取 0.4~1.0，可按速度或 boosting 变化，但不要用未定义变量）；不要改速度、转向率、cushion、拉平逻辑。
   - 确保 landing.auto / flight.auto 时扰动为 0；贴着地形/屋顶时也为 0（云只在高处）。
   - 在报告里说明扰动幅度与最大位移，证明不会穿地/穿屋顶。
4. 音频（audio.js）：
   - Sound.update 增加 s.cloud（0..1）。
   - 新增一条云内“闷响”层：低通噪声（约 160–260 Hz）+ 很轻的低频 rumble；cloud 越大增益越高（0.05~0.12），并让 windG/hissG 的目标增益乘 (1-0.45*cloud)，surfG 乘 (1-0.6*cloud)。
   - 进入/退出用 setTargetAtTime 平滑（0.4~0.8 s）；不要出现爆音；未 start() 时安全返回。
   - 保持现有“无音高、无持续振荡器”的设计原则。
5. 镜头（pipeline.js FINAL_FRAG）：
   - 增加 uCloudInside、uCloudLens（退出后缓慢衰减的雾滴量）、uCloudTime。
   - 屏幕空间叠加 6~10 个水滴/水汽条纹：用 hash + 噪声生成位置/长度，沿风向斜向下滑；强度 0.15~0.35 × uCloudLens；不要遮挡中心准星区域。
   - 轻微白色 lifting：`col = mix(col, vec3(0.82,0.86,0.90), uCloudInside*0.08)`；不要过曝。
   - ?clouds=low 时只保留轻微 lifting，去掉水滴；off 时全部关闭。
6. 骑手（rider.js / main.js）：
   - main 把 `game.clouds.inside` 传给 rider.update；在 update 里：`this.sun.intensity = Math.PI * this.sunVis * (1 - 0.75*inside)`；`this.fill.intensity = Math.PI * (1 + 0.35*inside)`，fill 颜色向冷白偏一点；保持 sunVis 逻辑不覆盖。
   - 可选：给骑手材质加极轻的雾色混合（onBeforeCompile 末尾），如果实现成本高可以只做灯光压暗，并在报告里说明。
   - 现有的 Flakes/Sprites（花瓣、水花、风线）是画在 sharp overlay 上的；云内必须给它们一个“云雾”因子，否则会像贴在白墙上的贴纸。最小实现：给 Sprites/Flakes 材质加 `uCloudInside`，在片元输出前把颜色向冷白雾色混合 `mix(col, fog, inside * 0.35)` 或把 alpha 乘 `(1 - 0.5*inside)`；只在云内生效，云外完全不变。不要影响它们与地形的软边。
7. 不加新 UI 文本；不加雷暴/闪电/降雨；不引入音频文件。

验收：
A. 穿一朵厚云：进云前能听见风声变闷、入云瞬间有轻微一“闷”和雾团；云内画面有明暗洞；穿出后 1~2 秒声音与水滴恢复。
B. 操控：在云内做 3 次左右转向、一次加速穿越、一次俯冲；不出现失控、穿地、镜头翻转；落地/自动降落不受影响。
C. 粒子：云内粒子数量 ≤ 180，形状是雾团不是花瓣；穿出后逐渐消失，不残留在晴空。
D. 性能：云内/云外各测 60 帧；新增粒子与镜头效果带来的增量 ≤ 0.8 ms；?clouds=low 下无水滴层。
E. 关闭 ?clouds=off 时所有云内效果关闭，游戏回到原表现。
F. 截图/描述：入云前、云内、穿出瞬间、出云后回望；保存 .shots/p5_*.jpg。
G. 音乐/音效未 start 时（标题页）不报错。

注意：
- 所有效果以 cloudVolume.inside 为唯一驱动，不要再从天气图单独算一套，否则会不同步。
- 相机抖动与现有 bump/shake 分开叠加；幅度要能被感知但不至于晕。
- 粒子的颜色要在线性空间里给（与现有 Sprites 的颜色约定一致），不要直接给 sRGB 值。
- 镜头水滴在屏幕边缘更强、中心更弱；避免像雨刷器一样规律。
- 如果音频环境不可用（无 AudioContext），全部静默降级。

<<<PROMPT 结束>>>

### 6.6 P6：水面反射、性能收口、文档与回归

<<<PROMPT 开始>>>
【P6 · 反射、档位、文档与最终回归】

前置：P5 已验收。先读 docs/cloud-flythrough.md 的 3.6、4.7、4.8、4.10 节；再读 src/world/water.js、src/world/river.js、src/world/sky.js、src/core/pipeline.js、src/main.js、README.md。

目标：让海面/河流反射头顶的近景云；把质量档、内存、性能、文档收口；做一轮完整回归。除非我明确要求，不要部署、不要提交。

必须完成：
1. 近景云反射（water.js / river.js / sky.js 的 CLOUD_LOOKUP）：
   - 新增 sampleLocalClouds(origin, d)：与 40~900 m slab 求交，取 2~3 个采样点，只查 uCloudMap 的 coverage/base/top + 垂直 profile，不做光照 march、不查尾流；用与体积云一致的太阳相位/环境色，返回预乘 rgb + alpha。
   - 在 water.js 与 river.js 的反射路径里，把它叠加在烘焙 sampleClouds 之后；注意反射方向 d 已归一化且 R.y>0。
   - 反射里的云要有正确的“倒影在上方”的位置与颜色；不要出现双层云叠加过亮。必要时降低反射云的 alpha（0.6~0.8）。
   - 不要求反射尾流洞；如果成本允许可忽略。
   - 水面云影 already 由 cloudShadow 提供，确认它和倒影同时存在且不打架。
2. 质量档与自适应：
   - 收口 ?clouds=off|low|high；默认 high；?q=low 默认 low。
   - 实现可选自动降档：连续 3 秒平均帧 > 1/48 且已在最高档时，降到 low；连续 10 秒 > 1/57 再升回 high；带 hold，避免抖动。若实现复杂，可以只保留手动档，但必须在报告中说明。
   - 确保 off/low/high 切换时不泄漏 RT、不重建材质、不闪黑；切到 off 时 cloudRT 可保留但不再渲染。
3. 内存/生命周期：
   - 窗口 resize、DPR 变化、pipeline.setSize 时正确重建 cloudRT 与相关尺寸 uniform；dispose 所有旧 RT/材质/几何。
   - 页面隐藏/恢复、WebGL context lost/restored（如果 three 自动处理）不崩；至少不出现未捕获异常。
   - renderer.info 在云 pass 后不被错误重置；stats 里能看到云 pass 的 draw calls。
4. 文档：
   - README 的 “Sea, river, sky” 条目与 “Options in the URL” 增加 cloud 说明；在 How it works 里新增一段“Local clouds”，说明天气图、半分辨率 ray-march、尾流刻蚀、云影来源、质量档与参数。
   - 不要改版本号；不要写 CHANGELOG 发布记录，除非我明确要求发布。
   - 在 docs/cloud-flythrough.md 末尾补一个“实际实现与本文的偏差”小节（如果实现中有取舍），方便后来者。
5. 最终回归（逐项报告）：
   - 标题页 10 秒、开始游戏、低空草地巡航、海面低云穿越、中高积云穿越、山顶云帽、云影、穿出回望、落地/起飞、kickflip、接种子、journal 打开/关闭、三种相机模式、语言切换、窗口缩放。
   - ?clouds=off / low / high、?q=low、?dpr=1.5、?noscale、?debug、?play。
   - 控制台无错误/警告（忽略已知的无关警告要注明）。
   - 帧时间表：1280×720 与 1920×1080，off/low/high 各 60 帧均值/最差；说明测试机型与浏览器。
   - 云粒子峰值数量、云 pass draw calls、RT 内存估算。
6. 最终截图（同机位至少 1 张 off/high 对比）：云海远景、低云通道、云内白雾、穿出回望隧道、海面倒影、云影草地、山顶云帽；保存 .shots/p6_*.jpg。
7. 清理：移除或 #ifdef 掉纯调试的染色；保留 PW.clouds / PW.cloudfield 调试接口；不要留下 console.log 噪声。

验收：
A. 海面/河流能看到头顶近景云的倒影，位置/颜色合理，不影响原有反射与浪花。
B. off/low/high 三档行为明确，切换安全；off 与改动前一致。
C. README 与实际参数一致；无死代码/临时注释。
D. 完整回归项全部通过或明确列出未通过项与原因；性能达标或给出降级建议。
E. 没有任何提交/部署动作。

注意：
- 反射近似里不要采样 uCloudNoise3（水面是热点路径），只用天气图 + profile；如果必须用，最多 1 次且只在 low 档关闭。
- 水面反射的 origin 是水面点 P，不是相机；cloud shadow 与 reflection 是两件事，不要互相乘。
- 自动降档不要与现有 autoScale 打架：先降云档，再降分辨率；两者都有 hold。
- README 用英文写（与现有文档一致），代码注释用英文；不要写入内部发布命令的执行记录。

<<<PROMPT 结束>>>

---

## 七、最终验收清单

### 7.1 体验验收（人眼）

- [ ] 从地面/低空看到 3~5 朵可辨认的积云，有体积、有明暗、有视差。
- [ ] 正常贴海飞行能穿过至少 1 朵低云；不需要先爬升到 800 m。
- [ ] 进云 0.3~0.8 秒内画面被白雾覆盖；云内有明暗不一的空洞，前方可见更亮的出口。
- [ ] 穿出云后回头，能看到一条边缘翻卷的隧道，并在 3~6 秒内闭合。
- [ ] 云内能听到声音变闷、轻微颠簸；穿出后 1~2 秒恢复。
- [ ] 云下有对应的暗斑；暗斑随云移动，不是固定噪声。
- [ ] 海面能倒映近景云；浪花、尾流、云影三者不打架。
- [ ] 山顶云帽、Larkhaven 上空的构图成立；标题页 10 秒内没有明显“壁纸滑动感”。

### 7.2 功能验收（控制台）

```js
// 启动与基线
const d = await import('/tools/diag.js?' + Date.now());
await d.ready();
await d.frameMs(60, 1280, 720);

// 云场
PW.cloudfield.cells();                 // 应包含低云、山顶云帽
PW.cloudfield.sample(923, -90);        // 山顶附近应有 coverage
PW.cloudfield.debugShadow(0, 0);       // 0.5~1

// 穿云（索引从 0 开始；先用 cells() 找低云/厚云）
PW.clouds.enter(0, 90);
PW.sim(3);
PW.shot('p6_enter', 1920, 1080, 30);
PW.clouds.lookBack(2);
PW.shot('p6_tunnel', 1920, 1080, 30);
PW.clouds.stats();

// 档位
PW.clouds.setQuality('off');
PW.clouds.setQuality('low');
PW.clouds.setQuality('high');
```

- [ ] `?clouds=off` 与改动前视觉一致，帧时间不升。
- [ ] `?clouds=low` 能玩，隧道仍可见（简化版）。
- [ ] `?clouds=high` 在目标机器上达到预算；resize 不崩、不泄漏。
- [ ] 控制台无 GLSL/JS 错误；无未绑定 sampler 警告。

### 7.3 回归清单

- [ ] 标题页、开始/暂停、三种相机模式、语言切换。
- [ ] 低空草地、海面、河流、瀑布、城镇、岸边生物。
- [ ] 落地/起飞、投递、kickflip、接风种、journal。
- [ ] `?q=low`、`?dpr=1.5`、`?noscale`、`?debug`、`?play`。
- [ ] 窗口缩放、切后台、长时间飞行（>5 分钟）无内存增长/帧率坍塌。

---

## 八、风险与回退

| 风险 | 表现 | 回退/缓解 |
|---|---|---|
| 体积云性能超标 | 帧率掉到 45 以下 | 先降步数/分辨率（4.10 顺序）；`?clouds=low`；最后 `?clouds=off` |
| reversed depth 处理错 | 云穿地、深度反转 | 严格复用 `pipeline.js` 的 `clip.z = depth` 与 `REVERSED`；用已知机位对比地形遮挡 |
| MSAA 深度纹理读取异常 | 云不被地形遮挡 | 沿用现有 `uDepth` 的读法；必要时改为全分辨率深度预 pass（最后手段） |
| 近景云与烘焙云“双层墙” | 地平线脏、云叠云 | 降烘焙层覆盖/对比；近景云 4.5~6.5 km 淡出；必要时把烘焙积云压到很淡，仅保留卷云 |
| 尾流洞像干净圆柱/球串 | 假 | 加噪声半径、domain warp、rim 散射；补相邻站点；不要加步数 |
| 云内过度白/晕 | 观感差 | 降低 sigma/曝光 lifting，保留明暗洞；镜头水滴只做边缘 |
| 自动降档抖动 | 分辨率/画质来回跳 | hold +  hysteresis；先降云档再降分辨率 |
| 3D 纹理不可用 | 云形状变差或黑 | WebGL2 必需；若个别设备失败，回退到 2D 噪声 + 垂直剖面，保持能飞 |
| 工作区未提交改动被覆盖 | 丢失当前天空改动 | 所有阶段禁止 reset/checkout；先 `git diff` 留档；如需分支，先征得用户同意 |

---

## 九、一句话总结

**把云从“天上的贴图”变成“玩家所在空间里的介质”：用一张可平铺天气图决定云的位置/云底/云顶，用半分辨率世界空间 ray-march 画出来，用最近 24 个尾流站点在密度场里刻出会翻卷、会闭合的隧道，再用云影、白雾、音染和凝结粒子把“穿进去”这件事讲完整。**

---

## 十、实际实现与本文的偏差

记录实现时做的取舍，方便后来者对照代码阅读。以下各项均已按本文各阶段的验收项验证（验证环境见文末）。

### 10.1 天气场（P1，`src/world/cloudfield.js`）

- 天气图是两层的 `DataArrayTexture`，对着色器只占一个纹理单元（`sampler2DArray uCloudMap`）：第 0 层随风漂移，第 1 层锚定在地面上。地形类材质的采样器本来就接近 16 个的上限，分两张贴图放不下。
- 第 4 通道（A）不是细节相位，而是预先烘焙好的“这块地面到太阳之间有多少云”（遮暗量）。云影因此只需要一次采样，不必在片元里朝太阳方向步进。
- 云帽放在真实的峰顶（约 930, −20）。本文写的 (923, −90) 落在山峰的北坡上，那里不是最高点。
- 天气场在 `Terrain.load()` 之后创建，因为它要用烘焙好的地形高度避开高山和城镇，并用真实的太阳方向烘焙遮暗量。
- `cells()` 是方法而不是属性；`uCloudXform` 的含义是“风的单位向量 / 图的边长、沿风方向的漂移 / 图的边长、0.5”，`uCloudShade` 是“遮暗强度、锚定细胞的中心 xz、锚定细胞的半径”。
- 天气图的坐标轴顺着风向（`weatherUV`），这样一团云在漂移时始终落在同一条风线上；岛的周围留了一圈无云带，近景云在 6.2～6.8 km 处让位给烘焙云层。

### 10.2 云影（P1，`cloudShadow()`）

- **日照上限不是 1.0。** 本文 4.4 的公式在无云处给全日照，但被替换掉的旧 fbm 云影在无云处也只给地面约 0.5～0.85 的直射光，整座岛的光照和配色是在那个水平上调的。按公式实现后地面会整体变亮，“`?clouds=off` 与改动前一致”就不成立。因此实现里加了常数 `SHADE_SUN = 0.82`：天空晴朗时地面保留 82% 的直射光，云只在它的基础上往下压（厚云下约 40%，由 `uCloudShade.x = 0.42` 控制）。如果更想要全日照，改 `cloudfield.js` 里的这一个数即可。
- 按 4.8 的建议，`?clouds=off` 只关闭体积云，天气图云影保留。

### 10.3 体积云 pass（P2、P3，`src/world/cloudvolume.js`）

- 逐像素的抖动用白噪声，不用交错梯度噪声：每个像素的采样点很少时，梯度噪声的规律性会在云的边缘显出一排亮点。
- 先沿视线粗采样 8 段天气，只对有云的段做精细步进，各段共享步数预算。近处步长 16 m，远处按距离的 3% 增长。
- 逆光时的前向散射有上限（`PHASE_CAP = 1.4`），否则薄云正对太阳时会被整体点亮成一片死白；银边是单独一项（`LINING`）。
- 烘焙积云层保留了约 72% 的存在感，地平线附近约 50%，以免与近景云叠成一道墙。

### 10.4 尾流刻蚀（P4）

- `trailSnapshot()` 的半径按站点中心给出（2.5～9 m），着色器把相邻三个站点并成一条管道；没有按两个涡核分别刻两条细管。
- 最新的一站（rank 0）强度为 0，因为它还在扫帚正下方。
- `PW.clouds.trail()` 返回 `{ pos, r, strength, age }`，其中 `strength` 已经是“旋涡强度 × 剩余寿命”，不再单独返回原始的 k。
- 调试染色只在带 `?debug` 加载时编译进着色器（`#ifdef WAKE_DEBUG`），平时 `wakeDebug()` 返回 false。

### 10.5 云内体感（P5，`src/fx/cloudfx.js`）

- 没有新增 `uCloudTime`，镜头水滴直接复用已有的 `uTime`。
- 骑手补光写成 `Math.PI * (0.55 + 0.35 * inside)`。本文 P5 第 6 条写的是 `Math.PI * (1 + 0.35 * inside)`，但现有代码的基数是 0.55，照抄会让补光几乎翻倍。
- 骑手材质没有加雾色混合，只做了灯光的压暗和补光的偏冷（本文列为可选项）。
- 镜头水滴是 8 颗解析计算的小珠（每颗的位置、速度、宽度是编译期常量），没有用噪声生成。最初用噪声的版本在 1080p 下要 1.55 ms，超出 0.8 ms 的预算。
- 花瓣、水花等已有的粒子在云内会变淡（透明度降到 50%～60%，颜色向天色靠拢），云内雾团本身也受这个系数影响，所以它的初始透明度取得偏高。
- 飞行途中把档位切到 `off` 时，已经放出的雾团不会立刻消失，会在 4 秒内自然散去。

### 10.6 水面反射、档位（P6）

- `sampleLocalClouds()` 只查天气图和高度剖面，不采样 3D 噪声，也不做光照步进；云的遮暗量用天气图预烘焙的值代替。真实的云顶高度随噪声在地图高度的 50%～112% 之间，反射里取平均值 81%。反射的不透明度乘 0.8。
- 水面对头顶的云几乎没有倒影是物理上正确的：垂直往下看时水面的反射率只有约 2%，只有朝地平线方向看时水面才会映出前方的云。
- 自动降档已实现：帧时间连续 3 秒超过 1/48 s 时先把云降到 `low`，分辨率等云档降完再往下走；恢复时分辨率先回到满档，再连续 10 秒低于 1/57 s 才把云升回 URL 指定的档位。`?debug`、`?noscale` 下不生效。

### 10.7 验证环境

Apple M3 Pro 上的无头 Chrome（ANGLE / Metal），通过 CDP 驱动。帧时间、逐项回归结果和未能自动化的项目见本次交付说明；截图在 `.shots/` 的 `p1_` 至 `p6_` 各组。
