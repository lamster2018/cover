# 封面排版工具（Cover Tool）

一个单文件静态网页工具：上传照片 → 自动抠图（MediaPipe Selfie Segmentation）→ 给照片加上 4 种排版式的大字封面 → 导出成图。

从妙搭（Miaoda / 飞书应用 `app_17fn9hpzume`）下线后整体搬到 GitHub 存档，**不再依赖妙搭平台**。

## 直接使用（推荐，零构建）

工具本体就是一个自包含的静态页：抠图模型（`.tflite`）和 4 张排版缩略图都 base64 内联在 HTML 里，没有任何外部请求，断网也能用。

```sh
# 方式一：浏览器直接打开
open cover/index.html

# 方式二：本地起个静态服务（与线上行为一致，含根路径跳转）
python3 -m http.server 8000
# 然后打开 http://127.0.0.1:8000/
```

## 目录结构

| 路径 | 内容 |
| --- | --- |
| `cover/index.html` | **工具本体**（640K 单文件，与妙搭线上版逐字节一致，MD5 `cbaf7ede498d67d7276a91c44a1044ec`） |
| `index.html` | 根路径跳转页，自动跳到 `cover/index.html`（方便开 GitHub Pages） |
| `assets/layouts/` | 4 种排版的参考图（3×4，含 300×400 / 600×800 尺寸）和 `generator.html` 生成器 |
| `assets/models/selfie_segmenter.tflite` | 抠图模型源文件（工具页里已内联一份，此处留作溯源） |
| `miaoda-app/` | 妙搭时期的 React 19 + Vite 源码原样存档（仅 `git archive` 导出已跟踪文件），不是运行工具所必需的 |

4 种排版：上中下、包围式、C 字形、叠压（大字压在照片下层）。

## 关于 `miaoda-app/`（历史源码）

- 根路由只是用 Vite `?raw` 把 `public/cover/index.html` 打进 JS bundle，再用整屏 iframe + `srcDoc` 挂到 `/`。工具的全部逻辑本来就只在那一个静态页里，React 只是壳。
- 它依赖 `@lark-apaas/*` 妙搭平台预设和平台注入的环境变量，脱离妙搭**不保证能直接构建运行**；`.env.local` 含平台凭据，已排除、不在本仓内。
- 日后若要重建，只需维护 `cover/index.html` 一个文件；需要在线地址时把本仓开 GitHub Pages（根目录）即可。

## 来源版本

- 妙搭发布 commit：`1ff2d1d`（`fix(cover): 工具页用 ?raw 打进 bundle + srcDoc 渲染，根路径不再依赖平台静态树`，`sprint/default` 与 `feature/develop` 一致）
- 工具页版本以 2026-10-09 的 `public/cover/index.html` 为准（640K 内联模型版）；`cover` 仓里早期的 `preview/index.html`（123K）是旧版，未收录。
