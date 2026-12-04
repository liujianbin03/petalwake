# 发布记录

## 2026-12-03 15:55（北京时间） · 53fd3ed1

- [访问游戏](https://petalwake.frontend-cloud.corp.kuaishou.com/) · [固定版本](https://petalwake-53fd3ed1.frontend-cloud.corp.kuaishou.com/)
- 首次通过 pde-agent 发布。游戏基于 `bf39a0c`，加入同源大资源加载适配。静态包为 39.40 MB，七个大文件由 Appwrite Storage 提供。游戏页面使用平台默认白名单，仅游戏素材所在的桶允许只读访问。
- 回归验证通过本地 Chrome 的游戏初始化及角色加载。七个线上资源的还原内容均与仓库 SHA-256 一致。固定地址和版本地址的未登录访问均进入快手 SSO。本机未安装 myflicker-browser，登录后的线上画面未做自动化验证。
