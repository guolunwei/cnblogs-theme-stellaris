# 更新日志

本文件记录「星轨 Stellaris」面向使用者的版本变更，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.4.0] - 2026-12-20

视觉方向重制为「深空极光 · 玻璃质感」，并完成一轮交互细节修复与仓库整理。

### 新增

- **设计令牌**：画布 `#05060f`、抬升 `#0e1126`、半透明面 `rgba(17,21,46,.62)`、文字 `#f2f4ff / #b8c0e0 / #8b93bd`、描边 `rgba(150,160,255,.17)`；强调色靛紫 `#8f90ff`（浅色 `#5a55d6`），新增极光色带 `--xm-accent-grad`（紫 → 靛 → 青）与 `--xm-accent-grad-deep`（承载白字）。
- **玻璃材质令牌**：`--xm-card-bg(-hover)`（顶部高光 + 半透明面 + 渐变描边三层背景）、`--xm-glass-blur: 18px`、`--xm-shadow-card(-hover)`、`--xm-shadow-cta(-lg)`、`--xm-shadow-header-stuck`、`--xm-hero-line`、`--xm-ring-accent-soft`、`--xm-shadow-dot/-progress`、`--xm-avatar-ring`、`--xm-brand-spark/-glow`。
- **氛围层**：`body::before` 三层固定径向极光，`body::after` 10 颗固定星点（顶部可见、向下淡出）；`#main` 入场淡入；支持 `prefers-reduced-motion`。
- **加载动画接入主题**：`#loading` 底色改为 `var(--xm-bg)` + 三层极光光晕，轨道使用 `--xm-loader-ring-1/2/3`、`--xm-loader-ring-soft` 与 `--xm-loader-glow`，移除旧冷蓝底 `#1d2630` 与青/绿/橙硬编码；favicon 配色同步为 `#6159dd / #b9baff`。
- **浅色「晨雾白」套**：`prefers-color-scheme: light` 与 `html[data-theme="light"]` 逐项一致；画布 `#f3f5fc`、72% 白玻璃卡、冷靛蓝投影、文字 `#0b1024 / #3c4463 / #5b648a`、强调 `#5a55d6` / 链接 `#4d49c4`；极光与星点降饱和。

### 变更

- **页头**：改为悬浮玻璃胶囊（`position: sticky`、`is-stuck` 加深投影），`#blogTitle` 改为双星芒品牌标（主星 15px 极光渐变 + 伴星 9px 青蓝渐变），导航项胶囊化。
- **首页卡片**：玻璃卡（圆角 18px、渐变压边 + 柔影、`:hover` 抬升 2px）；首篇升格 Hero（右上角极光、顶部 1px 光丝、「最新」徽标、摘要 3 行、实心渐变「阅读全文」按钮）；其余卡片摘要固定 2 行。
- **文章页**：`#topics` 为单层玻璃大卡（`padding: 40px 48px`），标题下加 68×3 极光短线；`h2` 左侧 4px 极光竖柱；引用块改浅底层 + 3px 极光竖条；代码块底色 `#070912`、mac 三点恢复真实红黄绿。
- **浅色阅读态**：文章页 `#topics` 去掉白色底板、描边、柔影、毛玻璃与左右内边距，正文直接落在 `#f3f5fc` 画布上（深色仍保留玻璃卡）。
- **侧栏**：每个模块独立小玻璃卡，模块标题前 6px 极光圆点；日历「今天」实心渐变块；搜索按钮实心渐变。
- **组件**：`.xm-fab__btn` 圆形玻璃按钮、`.xm-toc` 玻璃浮层、`.xm-chip / .catListTag a` 玻璃胶囊、`.xm-progress` 2px 极光条、评论表单 / 反馈项 / 上下篇卡片化、分页与 ghost 按钮胶囊化。
- **互动条布局**：`#green_channel` 解除平台 `width: 350px` 锁宽，桌面与平板四颗动作按钮单行排开，推荐 / 反对同行右对齐垂直居中；`≤640px` 改为等宽 2×2 网格，推荐 / 反对独占下一行右对齐。
- **对比度复算**（四级底色取最差值）：深色 正文 16.75 / 次要 10.19 / 弱文字 6.13 / 链接 8.45 / UI 边界 5.21 / 主按钮 5.27；浅色 15.77 / 7.99 / 4.83 / 5.73 / 3.89 / 5.72，全部达标。白字仅压在 `--xm-accent-grad-deep` 或 `--xm-accent-deep` 上。
- `window.XM.accent` 仍只写 `--xm-accent`、`--xm-accent-text`、`--xm-accent-soft`、`--xm-glow-color` 四项。

### 修复

- `#topics #cnblogs_post_body` 拍平不彻底：补清 `box-shadow` 与 `backdrop-filter`，消除浅色正文顶部的幽灵卡片边与两侧投影。
- 侧栏 `#sidebar_categories` 内嵌的 `#sidebar_postarchive` 卡片套卡片：内层清空背景、圆角、阴影与毛玻璃，仅保留排版。
- `#author_profile` 因 content-box 探出正文栏 34px：补 `box-sizing: border-box`。
- 手动浅色（系统深色 + `data-theme="light"`）缺少 `--xm-hero-line` / `--xm-brand-*` / `--xm-shadow-cta*` 等令牌：清理浅色块重复项，两套浅色覆写按 `:root` 补全为各 50 项且逐项一致。

### 仓库整理

- 移除过程性文件与本地草稿目录（`.backup-online/`、`preview/`、`examples/`、`docs/batch2-handoff.md`、`docs/release-post.md`、`tests/cdp-batch2-verify.js`、测试结果 JSON），精简 `.gitignore`。
- 重写 `README.md`，新增 `docs/README.md` 文档导航；修订 `docs/deployment.md`、`docs/configuration.md`、`docs/adapter.md`、`docs/qa-checklist.md`、`CONTRIBUTING.md` 与 `tests/README.md`。

## [0.3.0] - 2026-11-09（未发布）

### 新增

- 第二种安装方式「精简版」：CSS 仍整框内联（`dist/custom.paste.css`），页脚改贴 `dist/page-end.cdn.paste.html`（约 2 KB）——配置段与两个条件注入器内联，增强主脚本以同步外链引用 jsDelivr 上的 `dist/stellaris.js`。
- 新增产物 `dist/stellaris.js`：`src/adapter.js` + `src/enhance.js` 拼接，供 `https://cdn.jsdelivr.net/gh/guolunwei/cnblogs-theme-stellaris@main/dist/stellaris.js` 外链（仓库无 tag，URL 用 `@main`）。
- 两种装法并存：精简版（配置 / 升级只动页脚几行，依赖 jsDelivr）与完整离线版（零外部请求，断网可用，升级需整框重贴）。

## [0.2.1] - 2026-11-06

### 修复

- 修复自定义「光标特效」设置不生效：配置合法性判断改为不依赖转义符的纯前缀判断，避免生成的可粘贴 HTML 出现语法错误导致后续脚本静默失效。
- 构建时对内联脚本逐段做语法校验，发现错误立即中止构建。
- 升级方式：只需重新复制 `dist/page-end.paste.html` 覆盖「页脚HTML代码」框。

## [0.2.0] - 2026-11-05

可移植性、视觉精修与无障碍。

### 新增

- `src/adapter.js` 注册表补齐 `loading` / `codeBlocks` / `mainContent` / `tagList`；`src/enhance.js` 的平台选择器全部改走 `XM_ADAPTER.pick()` / `pickAll()`，并实现逐组件降级矩阵。
- 配置归一化纯函数：`features.*` 开关、`debug` 日志开关、`selectors` 按 key 合并、非法值 fail-open。
- 设计令牌与浅色两套重推；新增 `docs/components.md`、`docs/tokens.md`、`docs/assets/stellaris-mark.svg`、`docs/assets/og-cover.svg`。
- `dist/config.paste.html` 配置段快照；页首新增内联 SVG favicon（零外链）。
- 私有资源去私有化：百度统计 ID、`cursor-effects.js`、`mouse.ico` 光标从页脚 / `keep.css` 硬编码抽成 `window.XM.analyticsId` / `cursorEffects` / `cursorUrl` 三个配置项，统计默认关闭，注入器按合法性条件加载。

### 修复

- 灯箱改用原生 `<dialog>` + `showModal()`：修正焦点陷阱、Esc / 关闭按钮回焦、被 `<a>` 包裹的图片不再被吞掉链接、正文 img 内联 `cursor` 不再覆盖全局自定义光标。
- 触屏复制按钮常显，修掉「不可见却能点」的热区；复制结果由唯一 `role="status"` live region 播报，失败不再误报「已复制」。
- `contentObs` 只观察 `childList` / `subtree`；`applyAccent()` 改写实际被消费的 `--xm-glow-color`；浅色 `--xm-border-strong` 调整，语义层硬编码色值全部令牌化。

## [0.1.0] - 2026-11-05

首个开源工程版本。

### 新增

- 规范仓库结构：`src/`、`dist/`、`docs/`、`tests/`；新增 `.gitignore`、MIT `LICENSE`、`CHANGELOG.md`、`CONTRIBUTING.md` 与面向使用者的 `README.md`。
- 选择器适配层 `src/adapter.js`：`XM_SELECTORS` 注册表与 `pick(key)`，通过 `window.XM_ADAPTER` 全局暴露。
- `build.js`：`adapter.js` + `enhance.js` 顺序拼接，构建期检测 `</script`，支持 `XM_BUILD_OUT` / `--out=` 输出到临时目录。
- `dist/config.paste.html` 配置段独立快照（不是第四个粘贴框）。
- `docs/deployment.md`、`docs/adapter.md`、`docs/configuration.md`；`tests/` 一键回归（5 个 CDP 诊断脚本 + `tests/run.js`）。
