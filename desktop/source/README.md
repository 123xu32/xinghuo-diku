# 桌面版源码脚本（8.0.10.3）

本目录是 2026-12-18 工程 `work` 目录中的文本源码与脚本快照。**未包含** exe、单文件 HTML、音频/音效二进制包（`music*.bin`、`effects.bin`）、图集 PNG，以及更早的 2026-12-16 / 2026-12-17 基础工程；正式发布的 exe 与 HTML 见 Releases。

## 文件

| 文件 | 用途 |
| --- | --- |
| `patch.cjs` | 将手柄兼容、终幕修复、场景图集、配乐补丁合入基线，生成 `Flow.cs`、`flow.js`、`gamepad.html` |
| `finale.cjs`、`scene-atlas.cjs`、`music.cjs`、`music-web.js` | 终幕、图集、页面端配乐补丁 |
| `audio-pack.cjs`、`music-codec.cjs`、`gen-music-tables.cjs`、`music-stats.json` | 音频打包、解码与桌面音乐表生成 |
| `Controllers.cs`、`AudioBus.cs`、`MusicTables.cs`、`Flow.cs` | 桌面宿主（.NET / WinForms / WebView）源码 |
| `build.ps1`、`atlas.ps1` | 编译与图集构建脚本 |
| `browser-test.cjs`、`finale-test.cjs`、`music-test.cjs` | 网页端回归测试 |
| `ControllerChecks.txt`、`MusicFlowChecks.txt` | 桌面 `--check` 内嵌检查片段 |
| `flow.js` | 网页端最终运行时脚本（供查阅） |
| `history.cjs`、`history-messages.cjs`、`probe.cs`、`effects.json` | 辅助脚本与资源索引 |

## 重建说明

原构建过程引用同级历史目录（`2026-12-17/8-0/work`、`2026-12-16/8-0/work/v8`）与二进制资源包，脚本中的相对路径均沿用原工程布局。因此仅凭本目录不能直接重新构建；需要按原工程结构补齐基础目录、资源与 Node/Windows PowerShell/.NET Framework 环境。测试使用隔离存档，不会覆盖玩家正式存档。
