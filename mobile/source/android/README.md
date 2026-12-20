# Android 外壳（WebView）

`src/com/xinghuo/embervault/MainActivity.java` 将 `assets/index.html`（8.1.2 单文件 HTML，原样复制，未压缩）加载到全屏 WebView；应用固定横屏、沉浸模式，不申请任何权限、完全离线。

- 包名：`com.xinghuo.embervault`
- 当前版本：versionName `8.1.2` / versionCode `80107`（8.1.1 为 80103）
- 最低系统：Android 8.0（API 26），targetSdk 34
- 返回键：标题页退出，其他状态发送 Escape 给游戏（暂停/返回/离开商店）；页面“全屏”按钮在应用内隐藏，其他触屏交互照常。

## 不包含的内容

原工程 `android/keystore/` 下的签名密钥（`xinghuo-release.keystore`，别名 `xinghuo`）与 `signing.properties` **未包含**在本仓库中，也不应在公开仓库出现。后续若要发布可覆盖升级的 APK，需由持有原密钥的开发者签名；自行构建则使用自己的新密钥（已安装用户需先卸载旧版）。

## 构建概要

需要 JDK 17、Android build-tools 34.0.0 与 Android platform 34（`android.jar`）：

1. 把 Release 中的 `XinghuoDiku-Mobile-8.1.2.html` 复制为 `assets/index.html`。
2. `aapt2 compile --dir res -o compiled.zip`
3. `aapt2 link -o base.apk -I android.jar --manifest AndroidManifest.xml compiled.zip --java gen -A assets -0 html --min-sdk-version 26 --target-sdk-version 34 --version-code 80107 --version-name 8.1.2`
4. `javac -source 8 -target 8 -bootclasspath android.jar -classpath android.jar -d obj src/com/xinghuo/embervault/MainActivity.java`（包含匿名内部类），全部 class 打成 `classes.jar` 后交给 `d8 --release --min-api 26 --lib android.jar --output dex classes.jar`
5. 把 `dex/classes.dex` 加入 `base.apk`，`zipalign -p -f 4 base.apk aligned.apk`，再用自己的密钥 `apksigner sign` 并 `apksigner verify`。

更完整的历史说明（含 8.1.1 闪退修复记录）见 [../../8.1.1-APK说明.md](../../8.1.1-APK说明.md)。
