# Marker Splat

在 8th Wall Desktop 打开本文件夹，默认场景是 **Marker Splat**。World Tracking 就绪后，手机后置相机用 `marker.jpg` 校正模型的位置。Marker 离开画面时，模型保留最近一次校正的位置，重新扫到 Marker 时会继续校正。模型保留场景里配置的位置偏移、旋转和缩放 `1.5`。

1. 在电脑的 8th Wall Desktop 打开 **Preview**，再点左下角 **Connect Device**。
2. 在终端执行面板给出的 `ngrok http <端口>`。把 ngrok 输出的 HTTPS 地址填进 **Proxy URL**，然后用手机扫二维码。[8th Wall 手机测试文档](https://8thwall.org/docs/getting-started/testing)
3. 用 Safari（iPhone）或 Chrome（Android）打开链接并允许相机访问。把 [marker.jpg](./image-targets/marker_original.jpg) 打印出来或在电脑屏幕上完整显示，再用手机对准图片。看到模型后，慢慢移开手机，让 Marker 完全离开画面，检查模型是否仍留在原处。

两个模式都加载 `point_cloud_last_15_clean2.spz`（约 4.0 MB、242,258 点）。

- **单 Marker**：在预览链接后加 `?markers=single`，只用 `marker.jpg`。
- **双 Marker**：直接使用预览链接。把 `marker.jpg` 和 [marker2.jpg](./image-targets/marker2_original.jpg) 固定在现场，按英文提示先扫描 `marker.jpg`，再保持相机会话开启，走到第二张图并扫描 `marker2.jpg`。两张图可以分开摆放。标定后观察出现 `Aligning with marker2.jpg` 时模型是否仍对齐桌角。移动图卡后请刷新并重新标定。

如果链接已有查询参数，用 `&markers=single`。

## Studio: Image Targets

This project demonstrates how to use Image Targets to anchor virtual content to images in the real world.
There are multiple spaces in this project that showcase different types of image targets.

![Preview of the image targets project open in the editor](./src/assets/preview.png)

<details><summary>Try it out</summary>

https://8thwall.org/studio-image-targets-example

<img alt="QR Code for the preview link" src="https://8th.io/qr?v=2&url=https://8thwall.org/studio-image-targets-example" width=250 height=250 />

## Playing Cards

<img alt="Fire Image Target" src="./image-targets/20_Element_Fire_original.png" width=400 />
<img alt="Water Image Target" src="./image-targets/23_Element_Water_original.png" width=400 />
<img alt="Air Image Target" src="./image-targets/22_Element_Air_original.png" width=400 />
<img alt="Earth" src="./image-targets/25_Element_Earth_original.png" width=400 />

## BMO Bites

<img alt="Cereal Box Image Target" src="./image-targets/bmo-bites_original.png" width=400 />

## Magic Photos

<img alt="Waves Image Target" src="./image-targets/waves_original.jpg" width=400 />

## Toggle SLAM

<img alt="Scan to Toggle SLAM Image Target" src="./image-targets/toggle-slam_original.png" width=400 />

</details>

## Usage

1. [Install the Desktop App](https://8thwall.org/downloads)
2. On this repository, click Code > Download zip
3. Unzip the folder to the location you'd like to work in
4. In the desktop app, click "Open" and select the folder
5. To connect to a mobile device, follow [these instructions](https://8th.io/connect-device)
6. When importing your own targets, please see [this guide](https://8thwall.org/docs/studio/guides/xr/image-targets) for more information
7. Recommended: Track your files using [git](https://git-scm.com/about) to avoid losing progress

## Deployment

The GitHub Pages workflow is stored as a template at `.github/deploy-pages.yml`. To enable it, move it to `.github/workflows/deploy.yml` and commit it with a credential authorized to manage workflows. You can also follow the publishing instructions here: https://8thwall.org/docs/getting-started/publishing to publish to any other web host.

## Questions?

Please raise any questions on [Github Discussions](https://github.com/orgs/8thwall/discussions) or join the [Discord](https://8th.io/discord) to connect with the community.
