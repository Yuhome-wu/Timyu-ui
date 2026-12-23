# Glasswork 本地资源来源清单

- 上游仓库：https://github.com/kubai087/glasswork
- 固定提交：`4f0b6744b898b3a9b98fbd913ab24fdb83c53162`（v1.1.0）
- 上游许可：MIT，完整文本见 [LICENSE](./LICENSE)

## 原样保留（上游 MIT 文件，字节未改）

| 文件 | 用途 |
| --- | --- |
| `glass.css` | 液态玻璃材质、明暗材质切换与 WebKit/无 backdrop-filter 回退 |
| `style.css` | 页面布局、工具栏、侧栏与响应式界面 |
| `lens.js` | Chromium 边缘折射镜片（SVG displacement map） |
| `adapt.js` | 壁纸取样、文字墨色与染色浓度自适应 |
| `refract.js` | Safari/Firefox 的 WebGL 折射与背景回退绘制 |
| `wallpapers.js` | 六种 WebGL2 动态背景：mesh、dunes、aurora、lava、lines、bokeh |
| `favicon.svg` | 上游图标 |
| `debug.js` | 上游 `?debug=1` 调试面板 |

## 本地适配

- `i18n.js`：默认简体中文；`?lang=en` 切回英文，`?lang=zh*` 保持中文；补充「正在加载设置…」与「设置加载失败。」翻译。其余翻译表与 `translate()` 行为同上游。
- `panel.js`：移除 jsDelivr 运行时加载，改为导入 `./vendor/` 下的固定版本；Tweakpane 初始化、Essentials 注册和超时占位兜底逻辑保持原样。

## 本地化运行依赖

| 包 | 固定版本 | 本地文件 | 许可 |
| --- | --- | --- | --- |
| `tweakpane` | `4.0.5` | `vendor/tweakpane.min.js` | MIT，见 `vendor/LICENSE-tweakpane.txt` |
| `@tweakpane/plugin-essentials` | `0.2.1` | `vendor/tweakpane-plugin-essentials.min.js` | MIT，见 `vendor/LICENSE-tweakpane-plugin-essentials.txt` |

两个文件均取自 npm 发布包的 `dist/*.min.js`（ESM），未改动内容；页面运行时不请求 CDN。

## 未纳入目录的媒体

- 未下载上游 `media/` 中的任何文件，包括 Apple macOS 动态壁纸与演示图；本目录不依赖 Apple 资源。
- 未下载上游整仓或媒体文件。`index.html` 与 `playground.js` 由站内适配任务维护，不在本清单范围内。
- 随机照片仍由 `playground.js` 在用户主动选择后才请求外部图片服务，不预加载。
