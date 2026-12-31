# 星轨 Stellaris

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Dependencies: none](https://img.shields.io/badge/dependencies-0-brightgreen)](build.js)
[![CDN: jsDelivr](https://img.shields.io/badge/CDN-jsDelivr-orange)](https://www.jsdelivr.com/package/gh/guolunwei/cnblogs-theme-stellaris)
[![GitHub stars](https://img.shields.io/github/stars/guolunwei/cnblogs-theme-stellaris?style=flat-square)](https://github.com/guolunwei/cnblogs-theme-stellaris/stargazers)

> 深空为舱，玻璃为窗，靛蓝为光，等宽为尺。

**星轨 Stellaris** 是一套为博客园（cnblogs）设计的原生主题：零运行时依赖、零构建链，把三份文本粘贴到博客园后台即可上线，不需要 npm、框架或本地构建。视觉全部收进一份设计令牌，改一处即可整体换肤。

[快速开始](#快速开始) · [配置](#配置) · [在线演示](https://www.cnblogs.com/home) · [文档导航](docs/README.md) · [更新日志](CHANGELOG.md)

## 目录

- [简介](#简介)
- [特性](#特性)
- [预览](#预览)
- [快速开始](#快速开始)
- [配置](#配置)
- [换肤](#换肤)
- [项目结构](#项目结构)
- [开发与测试](#开发与测试)
- [文档](#文档)
- [常见问题](#常见问题)
- [贡献与协议](#贡献与协议)

## 简介

「星轨 Stellaris」以**空间光舱 SPATIAL OS** 为视觉方向：深空蓝黑舱壁上有三团缓慢呼吸的环境光（靛蓝 / 青绿 / 紫）与一束顶部体积光，内容浮在一扇扇带厚度的高光玻璃 pane 上（渐变厚玻璃 + 顶部高光细线 + 悬浮阴影 + 圆角）；选中项与主按钮用舱内靛蓝，元信息使用等宽字体。

主题基于博客园官方皮肤 **SimpleMemory** 的 DOM 骨架，只叠加样式与渐进增强，不改平台结构与数据；交付物是三个可直接粘贴的文本文件，而不是一个需要部署的站点。

**设计原则**

- **令牌唯一真源**：颜色、字体、间距、圆角、描边、动效、层级、断点全部定义在 `src/tokens.css`，语义层不出现色值字面量。
- **三态主题**：`auto` 跟随系统 / `dark` / `light`，切换结果记忆在 `localStorage`；深色是设计基线，浅色是逐项推导的独立配色。
- **渐进增强**：所有交互增强（目录、复制、灯箱、进度条等）都由页脚脚本在运行时注入，禁用脚本时页面仍可正常阅读。
- **不制造负担**：不引入任何 npm 依赖、不打包、不要求使用者本地构建；`build.js` 只用 Node 内置模块。

## 特性

- **空间光舱视觉系统**：三团固定环境光与顶部体积光、渐变厚玻璃 pane（顶部高光线 + 悬浮阴影 + 28px 圆角）、三座悬浮玻璃岛顶栏（品牌胶囊 / 居中导航胶囊 / RSS 与主题圆钮）、个人头像品牌标与首页站点卡；首页 Hero 舱（大标题 + 主按钮 + 3D 浮窗场景）与单 pane 信息流行（等宽序号块 01 起）；`prefers-reduced-motion` 下自动收束动效。
- **逐项平行的浅色套**：浅色「雾白舱」与深色共用同一套令牌名，自动浅色与手动 `light` 逐项一致；文章页与首页同为 pane 玻璃舱，只换材质明暗。
- **三态主题切换**：页脚配置 `theme: "auto" | "dark" | "light"`，运行时可从顶栏主题圆钮切换并持久化。
- **阅读增强**：悬浮目录（TOC，滚动高亮）与宽屏（≥1440px）文章页两栏吸顶目录轨（文章页隐藏侧栏，阅读区 1056px；首页 / 列表 / 归档保留侧栏；目录轨标题右侧可一键收起，收起后正文自动加宽到 1080px / 920px 并由 FAB 目录按钮接管，浮层里可再固定回侧边）、标题 `#` 锚点跳转与复制、代码块一键复制与行号槽、语言签与超长代码折叠、图片灯箱（原生 `<dialog>`，焦点陷阱与 Esc 回焦）、图注与放大角标、顶部阅读进度条、回顶按钮（带滚动进度环）、阅读时长估算、标题前归档面包屑、复制文章链接、上下篇玻璃卡、文末「全文完」署名。
- **轻交互**：Hero 浮窗鼠标视差、首页信息流行与 Hero 按钮的光标柔光斑、`/` 聚焦搜索、`Esc` 退出浮层 / 失焦；全部只在精细指针设备或键盘触发，`prefers-reduced-motion` 下自动收束。
- **内置无障碍**：两套配色经对比度复算（正文 ≥ 4.5:1、UI 边界 ≥ 3:1），跳转正文链接、可见焦点环、复制结果由 live region 播报、空模块不生成占位。
- **响应式**：`≤640px` 列表页侧栏落到正文下方，文章页不显示侧栏，文章互动按钮排成 2 列 × 3 行等宽网格，不产生横向滚动。
- **两种安装方式**：完整离线版（零外部请求）与精简版（仅增强脚本走 jsDelivr），共享同一份 CSS 与页首代码。

### 对比度实测

按每套主题下四种底色逐一复算并取最差值：

| 配色 | 正文 | 次要文字 | 弱文字 | 链接 | 强调色（图形） | UI 边界 | 主按钮 |
|---|---|---|---|---|---|---|---|
| 深色 | 14.03:1 | 7.27:1 | 4.72:1 | 8.48:1 | 6.83:1 | 5.15:1 | 7.02:1 |
| 浅色 | 16.26:1 | 7.12:1 | 5.73:1 | 5.28:1 | 4.24:1 | 3.64:1 | 7.06:1 |

文字 ≥ 4.5:1、UI 边界 ≥ 3:1 全部达标。底色按 `bg / bg-elevated / surface / surface-hover / 玻璃 pane 最亮处` 五档逐一复算取最差值（深色 pane 顶 `#242429` 为最严刻度，`--xm-text-muted` 因此定为 `#868ea3`）；主按钮按白字压在 `--xm-accent-deep` 实底计算（深色 `#3b4bc4`、浅色 `#3a49c9`）；强调色只做竖条 / 圆点 / 边线等图形，按图形 3:1 计；代码块按各模式自身底色单独自检（深色 `#0c0f1a` 上正文 15.13:1，浅色 `#f5f7fb` 上 14.77:1）。以上数字由主题自检脚本计算，非第三方评测。

## 预览

- **在线演示**：<https://www.cnblogs.com/home> —— 首页、列表、侧栏与深浅三态。
- **文章页示例**：<https://www.cnblogs.com/home/p/23550137> —— 正文、代码块、目录 TOC、复制按钮、互动条。

仓库不提交截图；实际效果请直接访问以上页面。

## 快速开始

### 安装前

1. 博客园后台 →「设置」，将**博客皮肤**设为 **SimpleMemory**。
2. 勾选 **「禁用模板默认CSS」**。
3. **申请 JS 权限**：按博客园官方流程开通；未开通时页脚 `<script>` 不会执行，表现为「只有样式、没有交互」。
4. 记住**逃生通道**：配置写错导致页面异常时，访问 <https://i.cnblogs.com/settings> 清空对应输入框保存即可恢复，不会丢失博文。

> **CSS 必须整框内联**（两种装法相同）。外链样式表会先以平台默认皮肤渲染、样式后到再重排（FOUC）；精简版精简的只是页脚框。

### 方式一：精简版（推荐）

适合想改配置、升级时只动页脚几行的使用者：页脚框仅约 2 KB，增强主脚本走 jsDelivr。

| 后台输入框 | 粘贴文件 | 大小 |
|---|---|---|
| 页面定制CSS代码 | `dist/custom.paste.css` | 约 101 KB |
| 页首HTML代码 | `dist/page-begin.paste.html` | 844 B |
| 页脚HTML代码 | `dist/page-end.cdn.paste.html` | 约 2.0 KB |

页脚框的实际结构（整份复制 `dist/page-end.cdn.paste.html`，其中包含配置段、两个可选资源注入器与外链脚本）：

```html
<script>
window.XM = {
  theme: "auto",
  accent: null,
  logo: null,
  analyticsId: null,
  cursorEffects: "https://blog-static.cnblogs.com/files/home/cursor-effects.js",
  cursorUrl: null
};
</script>
<script src="https://cdn.jsdelivr.net/gh/guolunwei/cnblogs-theme-stellaris@main/dist/stellaris.js"></script>
```

- **优点**：修改配置、升级增强脚本都不需要重贴约 80 KB 的页脚大框。
- **代价**：依赖 jsDelivr 可用性；CDN 不可达时视觉样式与静态增强不受影响，TOC、复制、灯箱等交互增强暂时失效。

### 方式二：完整离线版

适合需要零外部请求、断网可用的使用者：三个框全部整框内联。

| 后台输入框 | 粘贴文件 | 大小 |
|---|---|---|
| 页面定制CSS代码 | `dist/custom.paste.css` | 约 101 KB |
| 页首HTML代码 | `dist/page-begin.paste.html` | 844 B |
| 页脚HTML代码 | `dist/page-end.paste.html` | 约 80.3 KB |

- **优点**：零外部请求，不依赖任何 CDN。
- **代价**：页脚粘贴量大；升级增强脚本需要把页脚框整框重贴一遍。

### 粘贴规则（两种装法通用）

博客园后台的三个编辑器都是 CodeMirror，表单提交读取的是其隐藏 `<textarea>` 的值。每个框按以下步骤操作：

1. 点进编辑器 → `Ctrl+A` 全选 → `Delete` 清空。
2. `Ctrl+V` 粘贴对应 `dist/*.paste.*` 文件。
3. **再按一次 `Ctrl+A`**（漏掉这一步，保存的可能只是选区片段）。
4. 保存页面（`Ctrl+S` 或页面底部「保存」）。
5. 重新加载设置页读回确认内容完整；必要时用 `curl` 核对线上 `custom.css` 版本戳。

完整步骤、缓存说明与排查方法见 **[docs/deployment.md](docs/deployment.md)**。

## 配置

改配置不需要重贴 CSS 或主脚本：编辑「页脚HTML代码」框最前面的 `window.XM` 配置段，保存即生效（两种装法相同）。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `theme` | `"auto" \| "dark" \| "light"` | `"auto"` | 三态主题；优先级 `localStorage > XM.theme > auto` |
| `accent` | 十六进制字符串 / `null` | `null` | 覆盖主强调色（同步 `--xm-accent` 等令牌） |
| `logo` | URL 字符串 / `null` | `null` | 页头 `<img>` 头像；留 `null` 用 `--xm-brand-mark` 头像图，加载失败保留原 `::before` 兜底 |
| `analyticsId` | 32 位十六进制字符串 / `null` | `null` | 百度统计 ID；**默认关闭**，不合法则完全不发请求 |
| `cursorEffects` | `https?://` URL / `null` | 作者博客路径 | 光标特效脚本；**换博客请替换为自有 URL 或置 `null`** |
| `cursorUrl` | `http(s)://` 或 `data:image/` URL / `null` | `null` | 运行时覆盖 `--xm-cursor`；留 `null` 用 CSS 默认值 |

进阶字段：`features`（`toc / copy / lineNumbers / lightbox / readingTime / progress / metaText` 开关）、`selectors`（覆盖适配层选择器）、`debug`（输出组件告警）。所有非法值一律静默回落默认，不抛错、不半应用。

完整字段说明、合法性规则与示例见 **[docs/configuration.md](docs/configuration.md)**。

> **换博客前检查三项**：`analyticsId`（默认 `null`，不要填他人 ID）、`cursorEffects`（默认指向作者博客路径，请替换或置 `null`）、`cursorUrl`（默认 `null`）。

## 换肤

两种方式，按改动幅度选择：

- **轻量换肤**：修改页脚 `window.XM` 的 `theme` / `accent` / `logo`，保存即生效，无需重新构建或重贴 CSS。
- **整体换肤**：修改 `src/tokens.css` 顶部的 `:root` 令牌与两套浅色覆写值，执行 `node build.js`，重新粘贴 `dist/custom.paste.css`。

令牌清单、玻璃 pane 写法与浅色对照表见 **[docs/tokens.md](docs/tokens.md)**；视觉规则见 **[docs/visual-spec.md](docs/visual-spec.md)**。

## 项目结构

```text
.
├── build.js                   构建脚本（仅用 Node 内置模块），生成 dist/
├── src/
│   ├── keep.css               保留块：广告隐藏 / 自定义光标 / 3D loading
│   ├── tokens.css             设计令牌（换肤入口）
│   ├── base.css               环境光、重置与基础排版
│   ├── layout.css             页面骨架与响应式
│   ├── components.css         组件样式
│   ├── adapter.js             选择器适配层（XM_ADAPTER 注册表）
│   └── enhance.js             渐进增强主脚本（零依赖原生 JS）
├── dist/                      交付产物（直接粘贴到博客园后台）
│   ├── custom.paste.css         页面定制CSS代码（整框内联）
│   ├── page-begin.paste.html    页首HTML代码
│   ├── page-end.paste.html      完整离线版页脚
│   ├── page-end.cdn.paste.html  精简版页脚
│   └── stellaris.js             增强脚本独立产物（供 CDN 外链）
├── docs/                      文档（见下方文档导航）
└── tests/                     CDP 断言回归（node tests/run.js，3 个套件）
```

`src/*.css` 的级联顺序固定为 `keep → tokens → base → layout → components`；`dist/` 是交付物，需要随源码一起提交。

## 开发与测试

环境要求：**Node.js 18+**（测试脚本推荐 22+，使用全局 `fetch` 与 `WebSocket`）以及本机 **Chrome 或 Edge**（CDP 断言用，可用 `XM_CHROME` 指定路径）。

```bash
node build.js                 # 重建 dist/（仅修改 src/ 后需要）
node tests/run.js             # 依次运行 CDP 回归套件并汇总 pass/fail
node tests/run.js --dry-run   # 只检查套件与浏览器探测，不连线上
```

- 不覆盖现有产物、只校验构建结果时：`node build.js --out=/tmp/xm-build`。
- 详细前置条件与套件说明见 [tests/README.md](tests/README.md)；贡献约定见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 文档

完整索引见 **[docs/README.md](docs/README.md)**。

| 文档 | 面向 | 内容 |
|---|---|---|
| [docs/deployment.md](docs/deployment.md) | 使用者 | 三框安装步骤、核验、CDN 缓存与回滚排查 |
| [docs/configuration.md](docs/configuration.md) | 使用者 | `window.XM` 全部字段、默认值与非法值规则 |
| [docs/visual-spec.md](docs/visual-spec.md) | 设计 / 开发 | 空间光舱视觉规范：环境光、玻璃 pane、排版、组件形态 |
| [docs/tokens.md](docs/tokens.md) | 主题开发者 | 设计令牌表、浅色对照、玻璃 pane 写法 |
| [docs/components.md](docs/components.md) | 主题开发者 | 组件契约：DOM 归属、状态类、样式边界 |
| [docs/adapter.md](docs/adapter.md) | 主题开发者 | 选择器适配层与 `XM_SELECTORS` 注册表 |
| [docs/qa-checklist.md](docs/qa-checklist.md) | 验证 | 可判定的验收断言与环境矩阵 |
| [tests/README.md](tests/README.md) | 验证 | CDP 回归套件、运行方式与结果说明 |
| [CHANGELOG.md](CHANGELOG.md) | 所有人 | 版本变更记录（Keep a Changelog） |

## 常见问题

**Q：粘贴后样式没生效？**
`custom.css` 走 CDN，每次保存会更新 `?v=` 缓存戳，但边缘节点同步有延迟。先确认线上文件已含改动（见 [docs/deployment.md](docs/deployment.md)），再本地硬刷新（`Ctrl+Shift+R`）或等待片刻；仍不生效可由页脚框重新保存一次以换新缓存键。

**Q：页脚脚本完全不执行，只有样式没有交互？**
通常是 JS 权限未开通（见[安装前](#安装前)第 3 条）。开通后重载页面即可。

**Q：整份复制了，保存后却只有一小截？**
漏掉了粘贴步骤中的第二次 `Ctrl+A`，保存的是选区片段。按[粘贴规则](#粘贴规则两种装法通用)重贴，并重新加载设置页读回确认。

**Q：配置写错、博客打不开了怎么办？**
直接访问 <https://i.cnblogs.com/settings>，清空或修正页脚框保存即可恢复，不影响博文。

**Q：精简版的 jsDelivr 挂了会怎样？**
CSS 与页首代码内联，页面视觉与布局完整；只有 `stellaris.js` 提供的交互增强暂时失效，不会白屏。可随时改用完整离线版，或等待 CDN 恢复。jsDelivr 对 `@main` 有约 12 小时缓存，push 后不会立即全网生效；需要固定版本时可将 URL 中的 `@main` 换成 commit hash 或 tag。

## 贡献与协议

欢迎提交 Issue 与 PR。请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)：不引入依赖、保持三框粘贴形态、不修改 SimpleMemory 前提、不在 PR 中操作线上后台。

- **License**：[MIT](LICENSE) © 2026 guolunwei
- **致谢**：底座为博客园官方皮肤 SimpleMemory；自定义光标（`mouse.ico`）与光标特效脚本（`cursor-effects.js`）为可选外部资源，已抽为 `window.XM` 的 `cursorUrl` / `cursorEffects` 配置项。统计默认关闭；`cursorEffects` 默认值指向作者博客路径，换博客请替换为自有 URL 或置 `null`。
