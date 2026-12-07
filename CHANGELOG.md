# 发布记录

## 2026-12-07 15:54（北京时间） · c8230bd4

- [访问游戏](https://petalwake.frontend-cloud.corp.kuaishou.com/) · [固定版本](https://petalwake-c8230bd4.frontend-cloud.corp.kuaishou.com/)
- 基于 `80e9497` 发布。打包目录 56.84 MB（压缩上传 46.72 MB），Appwrite `gameassets` 桶内七个大资源 SHA-256 未变、直接复用。
- 主要更新：山体与幽潭大峡谷地质视觉精修与百米大瀑布升级；风格化 3D 手绘云海与双涡核穿云交互；五态天气与昼夜奇观（晴日 / 黄昏火烧云 / 飘雪 / 星夜满月与蓝眼泪萤火虫 / 雪夜极光流星）及自动流转；提速飞行手感、24 环风之环流路线、高速气浪音爆环与港口惊飞海鸥群；`F` 键定格拍照模式与高清 PNG 导出；天气/穿环/音爆合成音效；Early-Z 渲染顺序、2× MSAA+FXAA、Props 分级剔除、动态花海 LOD 与「流畅 / 均衡 / 极致」画质档位（帧率提升 2.5–4×）。
- 验证：本地无头 Chrome（Apple M3 Pro）全天气多视角实拍与回归通过（`glError === 0`、零 JS 报错），均衡档云雀港/雪夜达 60 FPS、流畅档达 75+ FPS；线上固定地址与版本地址均正常接入快手 SSO。

## 2026-12-03 15:55（北京时间） · 53fd3ed1

- [访问游戏](https://petalwake.frontend-cloud.corp.kuaishou.com/) · [固定版本](https://petalwake-53fd3ed1.frontend-cloud.corp.kuaishou.com/)
- 首次通过 pde-agent 发布。游戏基于 `bf39a0c`，加入同源大资源加载适配。静态包为 39.40 MB，七个大文件由 Appwrite Storage 提供。游戏页面使用平台默认白名单，仅游戏素材所在的桶允许只读访问。
- 回归验证通过本地 Chrome 的游戏初始化及角色加载。七个线上资源的还原内容均与仓库 SHA-256 一致。固定地址和版本地址的未登录访问均进入快手 SSO。本机未安装 myflicker-browser，登录后的线上画面未做自动化验证。
