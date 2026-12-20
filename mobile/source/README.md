# 手机版源码脚本（8.1.0 → 8.1.2）

本目录是手机版工作脚本的快照；正式发布的 HTML/APK 见 Releases。

## 文件

| 文件 | 用途 |
| --- | --- |
| `mobile-build.cjs` | 以 `source/gamepad.html`（8.0.10.3 单文件副本，未包含在本仓库）为基线注入手机触屏壳层，生成单文件 HTML 与 PWA 目录 |
| `mobile-test.cjs` | 视口/触控布局与输入清理测试（844×390、915×412、740×360、1280×720、390×844） |
| `touch-flow-test.cjs` | 仅用触摸事件完成封面 → 大厅 → 选角 → 第一层 → 战斗 → 祝福 → 商店 → 首领 → 终幕结算 → 再来一局 |
| `pwa-test.cjs` | manifest、Service Worker、首次加载与断网刷新测试 |
| `performance-test.cjs` | Edge 移动视口性能采样（结果受本机进程影响） |
| `mobile-screenshots.cjs` | 手机视口截图脚本 |
| `work/make-811.cjs`、`work/test-811.cjs` | 8.1.1 HTML 生成与测试脚本 |
| `work/make-812-perf.cjs` | 8.1.2 性能补丁：从 8.1.1 HTML 生成 8.1.2 HTML（内部画布 960×540、星辉殿角色缓存、战斗底图缓存） |
| `android/` | Android WebView 外壳源码（见 [android/README.md](android/README.md)） |

## 说明

- 原工程中的基线 `source/gamepad.html`（约 38 MB）、生成的 PWA 目录、`outputs/` 发布物与签名密钥不在此仓库；8.1.2 APK 内嵌的 HTML 与 Release 中的 8.1.2 HTML 一致。
- 测试脚本原工程依赖本机 Edge 与 `playwright-core`，并假定原工程的相对目录结构（`source/`、`work/`、`outputs/`）；单独复制本目录不能直接运行。
- 脚本中的临时/输出路径沿用原工程布局；没有写入玩家正式存档的测试使用隔离存档或测试上下文。
