# 更新日志

本文件记录「星轨 Stellaris」面向使用者的版本变更，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.5.0] - 2026-12-24

视觉方向重制为「空间光舱 SPATIAL OS」：深空舱壁 + 厚玻璃 pane + 悬浮胶囊工具栏 + 舱内靛蓝强调。

### 新增

- **设计令牌**：画布 `#07080d`、抬升 `#12141f`、玻璃 pane `--xm-pane`（白 11.5% → 4.5% 渐变）/ `--xm-pane-deep` / `--xm-pane-edge` / `--xm-shadow-pane(-hover)` / `--xm-pane-blur: 26px`；文字 `#f1f4fb / #aab2c5 / #868ea3`；强调靛蓝 `--xm-accent: #93a8ff`、实心底 `--xm-accent-deep: #3b4bc4`、链接 `#aebdff`；冷色光谱 `--xm-spectrum`（靛 → 青绿 → 紫）；环境光 `--xm-bloom-1/2/3`；高光与品牌令牌 `--xm-highlight(-soft)` / `--xm-brand-mark/-shadow` / `--xm-shadow-nav-active/-avatar`。
- **排版**：Webfont 切到 `Inter` 可变字体（拉丁子集，`@font-face` + `unicode-range`，中文回落系统黑体）与 `JetBrains Mono` 可变字体；圆角阶梯改曲面语言（pane 28px / 按钮与 chip 999px 胶囊 / 输入框 16px / 代码块 18px / 行内代码 8px）。
- **氛围层**：`body::before` 三团固定环境光（左上靛蓝 / 右上青绿 / 底部紫），`body::after` 顶部体积光随 `XM.accent` 变色；页头 `xm-rise`、主体 `xm-fade` 入场。
- **浅色「雾白舱」套**：`prefers-color-scheme: light` 与 `html[data-theme="light"]` 逐项一致；画布 `#eaeef6`、86% → 58% 白玻璃 pane、靛蓝淡影、强调 `#4f63e6` / 链接 `#3f52d9` / 实心底 `#3a49c9`。
- **加载动画与 favicon 换肤**：`#loading` 底色接 `--xm-bg`，底部 96×3 冷色光谱丝，三环改 `--xm-loader-ring-1/2/3`（靛 / 青绿 / 紫）；favicon 换为渐变玻璃方块 + 深色圆点。

### 变更

- **页头**：改为三座彼此分开的悬浮玻璃岛（品牌胶囊 / 绝对居中的导航胶囊 / 右侧 RSS 胶囊 + 主题圆钮，`sticky` 悬浮、26px 毛玻璃，`.is-stuck` 提亮描边并叠加深投影）；品牌标与首页站点卡头像改用博客园个人头像（`--xm-brand-mark` 头像图，`center/cover` 圆角裁切）；导航为外层胶囊分段 + 内层胶囊项，当前项亮面；≤760px 导航横向滚动。
- **首页 Hero 与信息流**：新增 Hero 舱（眉标、渐变站名、主按钮 + 「浏览归档」胶囊、3D 浮窗场景与带阅读 / 评论 / 推荐数据的站点卡）；整组文章收进一扇信息流 pane（顶部高光细线、无 `backdrop-filter`），每篇为 `46px 1fr` 紧凑行：左侧 38px 等宽序号块（CSS 计数器 01 起）、右侧标题 / 一行摘要 / 元信息，首行标题带「最新」签，行悬停变亮且序号块反白，「更多」行内隐藏。
- **文章页**：`#topics` 为整页唯一阅读 pane（`padding: 36px 38px 38px`，正文居中 780px）；标题上 `ARTICLE · 文章` 眉标、下缘 56×4 冷色刻度；`h2` 左侧 4px 圆角靛蓝竖标、`h3` 行首青绿圆点；引用块改浅玻璃 + 3px 左竖边；表格改圆角浅玻璃片；去掉左侧 48px 刻度槽。
- **侧栏**：每个模块独立悬浮玻璃 pane（圆角 24、26px 毛玻璃、`gap: 18px`）；模块标题改为渐变短线 + 等宽大写字，取消 `01 /` 编号；日历今日、搜索按钮、关注按钮改胶囊。
- **互动条**：`#green_channel` 四颗与 `#div_digg` 两枚统一为胶囊（浅玻璃底 + `strong` 描边，主按钮靛蓝实心）；作者卡为 pane 内浅玻璃（圆角 22，头像 44px 圆角方形 15px）。
- **组件**：`.xm-progress` 3px 光谱条、FAB 44px 圆形、`.xm-toc` 深玻璃浮层（圆角 24，条目 12px 圆角）、评论与评论框各自成 pane、归档条目每篇一扇 pane、标签云浅玻璃胶囊、按钮与输入框胶囊/16px 圆角。
- **代码块语法色**：改为随模式成套切换——深色用深底 `#0c0f1a` + Atom One Dark，浅色用浅底 `#f5f7fb` + One Light 调色板（`--xm-code-comment/-keyword/-tag/-literal/-string/-builtin/-number/-func` 等令牌），显式覆盖平台的 `prefers-color-scheme` 分支；首页 Hero 宣传卡的 `stellaris.css` 代码区复用同一组令牌（底色 / 前景 / 边框 / 阴影 + 关键字 / 数值 / 字符串三色），浅色对浅色、深色对深色。
- **对比度复算**（五档底色取最差值）：深色 正文 14.03 / 次要 7.27 / 弱文字 4.72 / 链接 8.48 / UI 边界 5.15 / 主按钮 7.02；浅色 16.26 / 7.12 / 4.86 / 5.28 / 3.64 / 7.06，全部达标。`--xm-text-muted` 因玻璃 pane 顶 `#242429` 收紧到 `#868ea3`。
- `window.XM.accent` 仍只写 `--xm-accent`、`--xm-accent-text`、`--xm-accent-soft`、`--xm-glow-color` 四项（体积光跟随）。

### 移除

- 极光版的 `--xm-aurora-*`、`--xm-card-bg(-hover)`、`--xm-glass-blur`、`--xm-shadow-card*`、`--xm-accent-grad*`、`--xm-brand-spark/-glow`、`--xm-shadow-dot/-cta/-cta-lg/-progress/-header-stuck`、`--xm-hero-line`、`--xm-ring-accent-soft`、`--xm-glow-accent` 等令牌全部撤下，由 pane 系列取代；语义层无残留引用。
- 过时的旧品牌 SVG 资产（`docs/assets/stellaris-mark.svg`、`docs/assets/og-cover.svg`）；品牌标改为博客园个人头像，favicon 由 `build.js` 内联生成。

### 文档

- 重写 `docs/visual-spec.md`（空间光舱规范）、`docs/tokens.md`（新令牌表与五档底色对比度）、`docs/components.md` 组件目录（16 条）；同步 `README.md` 的视觉说明、对比度表与交付物体积；`docs/README.md`、`docs/configuration.md` 术语同步。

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
