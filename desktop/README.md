# 桌面版 8.0.10.3

- 下载：[Releases · v8.0.10.3-desktop](https://github.com/123xu32/xinghuo-diku/releases/tag/v8.0.10.3-desktop)
- Release 附件：`XinghuoDiku-Desktop-8.0.10.3.exe`（Windows 桌面版）、`XinghuoDiku-Desktop-8.0.10.3.html`（单文件离线网页版）
- 研发记录：[星火地窟-研发记录.md](星火地窟-研发记录.md)
- 截图：[screenshots/](screenshots/)
- 源码脚本：[source/](source/)（说明见 [source/README.md](source/README.md)）

## 版本要点

- 终幕「镜底重明」：恢复独立区域的首领风景/书法/面具图集，修复角色头像串入画面；保留淡黑、独立结算页、过渡期输入保护与剧场回放。
- 三阶段配乐：封面与星辉殿大厅共用《地牢锋鸣破夜声》摇滚（同一播放实例，不重播）；第一层起播放《烽火曲》电子 (1) 直到击败首个正式首领守窟熔像；之后切《烽火曲》电子并保持到本局结束（经过契约、祝福、商店、后续层数、终幕与结算）；回封面/大厅切回第一首。
- 桌面输入：保留键盘鼠标与手柄（XInput + Windows.Gaming.Input 兼容路径），切回窗口/重连时避免按住按键误触发。

## 已知未验证项

- 实体手柄的具体型号兼容性未经真机确认（测试使用模拟输入）。
- 仅完成了网页与桌面自动检查；其他浏览器/系统组合未逐一验证。

## 运行提示

- EXE 免安装，双击运行；存档沿用 `%LOCALAPPDATA%\EmberVault8\profile.json`，与 8.0.10.x 存档兼容。
- 桌面快捷方式如果仍指向旧版 exe，请手动改指向 8.0.10.3 的 exe。
