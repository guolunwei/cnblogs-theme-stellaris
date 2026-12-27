# 设计令牌（src/tokens.css）

`src/tokens.css` 是整套主题唯一的视觉真源：颜色、字体、字号、行高、间距、圆角、描边、动效、层级、断点、布局宽度都定义在这里。语义层（`base / layout / components`）只消费 `var(--xm-*)`，不写色值字面量。

## 0. 自定义入口

| 想改什么 | 改哪里 | 是否要重建 |
|---|---|---|
| 主强调色 | 页脚 `window.XM.accent` | 否，保存即生效 |
| 整体换肤 | 本文件 `:root` 与两套浅色块 | 是，`node build.js` 后重贴 CSS |
| 单点样式 | `src/layout.css` 或 `src/components.css` | 是 |

## 1. 视觉方向：空间光舱 SPATIAL OS

| 层 | 令牌 | 说明 |
|---|---|---|
| 深空舱壁 | `--xm-bg: #07080d`，三团环境光 `--xm-bloom-1/2/3` | 固定层，左上靛蓝、右上青绿、底部紫 |
| 顶部体积光 | `--xm-glow-color`（由 `body::after` 消费） | 随 `XM.accent` 同步 |
| 玻璃 pane | `--xm-pane`（渐变厚玻璃）+ `--xm-shadow-pane` + `--xm-pane-edge`（顶边高光） | 见 §3 |
| 冷色光谱 | `--xm-spectrum`：`#6f86ff → #93a8ff → #62e3d2 → #b48cff` | 只做发丝线 / 进度 / 标题刻度 |
| 强调色 | `--xm-accent`（舱内靛蓝），实心控件落在 `--xm-accent-deep` | 正文链接一律 `--xm-accent-text` |

## 2. 深色 `:root`（默认形态）

| 组 | 令牌 | 值 |
|---|---|---|
| 画布 | `--xm-bg` / `--xm-bg-elevated` | `#07080d` / `#12141f` |
| 表面 | `--xm-surface` / `--xm-surface-hover` / `--xm-surface-active` | `rgba(255,255,255,.055)` / `.10` / `.15` |
| 发丝线 | `--xm-border` / `--xm-border-strong` | `rgba(255,255,255,.10)` / `#8d95a9`（控件边界） |
| 文字 | `--xm-text` / `--xm-text-secondary` / `--xm-text-muted` | `#f1f4fb` / `#aab2c5` / `#868ea3` |
| 强调 | `--xm-accent` / `-2` / `-deep` / `-contrast` | `#93a8ff` / `#bcc9ff` / `#3b4bc4` / `#ffffff` |
| 强调派生 | `--xm-accent-soft` / `-text` / `-line` | `rgba(124,146,255,.16)` / `#aebdff` / `rgba(147,168,255,.5)` |
| 玻璃 pane | `--xm-pane` / `--xm-pane-deep` | `linear-gradient(180deg, rgba(255,255,255,.115), rgba(255,255,255,.045))` / `linear-gradient(180deg, rgba(30,34,52,.90), rgba(15,17,28,.86))` |
| 玻璃边与影 | `--xm-pane-edge` / `--xm-pane-blur` / `--xm-shadow-pane` / `--xm-shadow-pane-hover` | `rgba(255,255,255,.20)` / `26px` / 顶部内高光 + 底部内暗线 + 悬浮阴影 / hover 提亮并加靛蓝外溢 |
| 高光 | `--xm-highlight` / `--xm-highlight-soft` | `rgba(255,255,255,.25)` / `.08`（`-highlight` 只用于 Hero 轨道球高光点；浅玻璃片与卡片顶边用 `-soft`） |
| 品牌 | `--xm-brand-mark` / `--xm-brand-shadow` | 博客园个人头像图（`https://pic.cnblogs.com/face/1672306/20250303075532.png`）+ 落地光晕 |
| 环境光 | `--xm-bloom-1/2/3` / `--xm-glow-color` / `--xm-spot` | `rgba(86,104,255,.30)` / `rgba(70,214,200,.18)` / `rgba(170,120,255,.20)` / `rgba(111,134,255,.18)` / `rgba(147,168,255,.20)`（光标光斑） |
| 布局 | `--xm-page-w` / `--xm-read-w` / `--xm-read-w-wide` / `--xm-sidebar-w` / `--xm-tocrail-w` | `1220px`（页头 / 页脚壳宽）/ `882px`（文章页阅读舱 · 目录轨展开；带轨总宽 `calc(var(--xm-read-w) + 28px + var(--xm-tocrail-w))` = `1056px`）/ `1080px`（阅读舱 · 目录轨收起后自动加宽）/ `300px`（仅首页 · 列表 · 归档）/ `146px`（宽屏目录轨） |
| 阅读宽度 | `--xm-read-post-w` / `--xm-read-post-w-wide` | `780px` / `920px`（`#topics .post` 正文上限；目录轨收起后放宽到 920px） |
| 浮层 | `--xm-selection` / `--xm-shadow-popover` / `--xm-shadow-header` / `--xm-header-blur` | `rgba(124,146,255,.34)` / 内高光 + 柔影 + 1px 环 / 页头压在内容上时的加深投影 / `26px` |
| 交互影 | `--xm-shadow-nav-active` / `--xm-shadow-avatar` | 导航当前项 / 作者头像 |
| 代码底（随模式） | `--xm-code-block-bg` / `-fg` / `-border` / `--xm-shadow-code` | 深色 `#0c0f1a` / `#dfe5f2` / `rgba(255,255,255,.10)`；浅色 `#f5f7fb` / `#1c2233` / `rgba(16,24,52,.12)`；各自配内高光 + 悬浮影 |
| 语法高亮（随模式） | `--xm-code-comment` / `-keyword` / `-tag` / `-literal` / `-string` / `-builtin` / `-number` / `-func` | 深色 One Dark：`#5c6370` / `#c678dd` / `#e06c75` / `#56b6c2` / `#98c379` / `#e6c07b` / `#d19a66` / `#61aeee`；浅色 One Light：`#667085` / `#9333c9` / `#c93c34` / `#0a7294` / `#287f45` / `#8a6100` / `#b45309` / `#2f63d8`；正文代码块与 Hero 宣传卡共用 |

## 3. 玻璃 pane 的三件套

```css
background: var(--xm-pane);          /* 上亮下透的厚玻璃 */
border: var(--xm-bw) solid var(--xm-border);
border-radius: var(--xm-r-card);     /* 28px */
box-shadow: var(--xm-shadow-pane);   /* 顶部内高光 + 底部内暗线 + 悬浮影 */
```

- 玻璃 pane 的「厚度」来自三层：`--xm-shadow-pane` 的 `inset 0 1px 0` 高光、`inset 0 -1px 0` 暗线、以及 `--xm-pane` 自身的上亮下透。
- 大容器（`.day`、`#topics`、`.entrylistItem`）**不挂 `backdrop-filter`**：它们够大到会拖慢滚动，通透感交给 `--xm-pane` 的半透明渐变；只有小面积（页头、侧栏模块、TOC）挂 `blur(var(--xm-pane-blur)) saturate(160%)`。
- 每扇 pane 顶部还可以叠一条 1px 高光细线（`linear-gradient(90deg, transparent, var(--xm-pane-edge), transparent)`），两端淡出，用来强调玻璃弧面；这是 `.day` / `#topics` 的 `::before`。
- 悬停只做三件事：`translateY(-2px)`、`border-color: var(--xm-pane-edge)`、`box-shadow: var(--xm-shadow-pane-hover)`。

## 4. 代码块（随模式成套切换）

代码块、语法高亮、行号与复制按钮都有独立的深 / 浅两套值：`:root` 是深色基准，两个浅色块（§5）镜像覆写；正文代码块与首页 Hero 宣传卡的 `.xm-hero__code` 共用同一组令牌。

| 令牌 | 深色（`:root`） | 浅色（两个浅色块） | 用途 |
|---|---|---|---|
| `--xm-code-block-bg` / `-fg` / `-border` | `#0c0f1a` / `#dfe5f2` / `rgba(255,255,255,.10)` | `#f5f7fb` / `#1c2233` / `rgba(16,24,52,.12)` | 代码块底色、文字、描边 |
| `--xm-shadow-code` | `inset 0 1px 0 rgba(255,255,255,.07)` + `0 26px 54px -30px rgba(0,0,0,.85)` | `inset 0 1px 0 #ffffff` + `0 22px 46px -30px rgba(42,56,110,.38)` | 顶部内高光 + 悬浮影 |
| `--xm-code-bg` / `--xm-code-border` | `rgba(255,255,255,.07)` / `.14` | `rgba(79,99,230,.08)` / `.24` | 行内代码底与描边 |
| `--xm-code-ln-fg` | `rgba(160,170,196,.75)` | `rgba(69,78,102,.62)` | 行号 |
| `--xm-code-copy-bg` / `-border` / `-fg` | `rgba(16,19,32,.86)` / `rgba(255,255,255,.18)` / `#c9d1e2` | `rgba(255,255,255,.92)` / `rgba(16,24,52,.16)` / `#3a4359` | 复制按钮 |
| `--xm-code-copy-done` / `-border` | `#62e3d2` / `rgba(98,227,210,.55)` | `#0e9c8c` / `rgba(14,156,140,.5)` | 复制成功态（青绿） |

语法高亮 8 色同样随模式切换，由主题显式覆盖平台的 `prefers-color-scheme` 分支：

| 语法令牌 | 深色 Atom One Dark | 浅色 One Light |
|---|---|---|
| `--xm-code-comment` | `#5c6370` | `#667085` |
| `--xm-code-keyword` | `#c678dd` | `#9333c9` |
| `--xm-code-tag` | `#e06c75` | `#c93c34` |
| `--xm-code-literal` | `#56b6c2` | `#0a7294` |
| `--xm-code-string` | `#98c379` | `#287f45` |
| `--xm-code-builtin` | `#e6c07b` | `#8a6100` |
| `--xm-code-number` | `#d19a66` | `#b45309` |
| `--xm-code-func` | `#61aeee` | `#2f63d8` |

以下常量只定义一次（不随模式变化）：

| 令牌 | 值 | 用途 |
|---|---|---|
| `--xm-code-dot-1/2/3` | `#ff5f57` / `#febc2e` / `#28c840` | mac 三点的真实红黄绿 |
| `--xm-lightbox-scrim` | `rgba(4,5,10,.9)` | 灯箱遮罩 |

## 5. 浅色两套「雾白舱」（逐项一致）

`@media (prefers-color-scheme: light) { :root:not([data-theme="dark"]) }` 与 `html[data-theme="light"]` 必须逐项相同，改一处就要同步另一处。代码块、语法高亮、行号与复制按钮的浅色值也在这两个块里镜像覆写（见 §4）。

| 令牌 | 深色 | 浅色 |
|---|---|---|
| `--xm-bg` / `--xm-bg-elevated` | `#07080d` / `#12141f` | `#eaeef6` / `#ffffff` |
| `--xm-surface` / `-hover` / `-active` | `rgba(255,255,255,.055/.10/.15)` | `rgba(255,255,255,.62/.86/.95)` |
| `--xm-pane` | 白 11.5% → 4.5% | 白 86% → 58% |
| `--xm-pane-deep` | `rgba(30,34,52,.90→.86)` | 白 96% → 84% |
| `--xm-pane-edge` | `rgba(255,255,255,.20)` | `rgba(255,255,255,.95)` |
| `--xm-shadow-pane` 投影 | `rgba(0,0,0,.85)` | `rgba(42,56,110,.42)` |
| `--xm-border` / `--xm-border-strong` | `rgba(255,255,255,.10)` / `#8d95a9` | `rgba(16,24,52,.10)` / `#737b90` |
| `--xm-text` / `-secondary` / `-muted` | `#f1f4fb` / `#aab2c5` / `#868ea3` | `#0c1020` / `#454e66` / `#535c74` |
| `--xm-accent` / `-2` / `-deep` | `#93a8ff` / `#bcc9ff` / `#3b4bc4` | `#4f63e6` / `#3243c4` / `#3a49c9` |
| `--xm-accent-soft` / `-text` / `-line` | `rgba(124,146,255,.16)` / `#aebdff` / `rgba(147,168,255,.5)` | `rgba(79,99,230,.10)` / `#3f52d9` / `rgba(79,99,230,.45)` |
| `--xm-bloom-1/2/3` | 靛 `.30` / 青 `.18` / 紫 `.20` | 靛 `.34` / 青 `.26` / 紫 `.26` |
| `--xm-glow-color` | `rgba(111,134,255,.18)` | `rgba(112,132,255,.24)` |
| `--xm-spot` | `rgba(147,168,255,.20)` | `rgba(79,99,230,.12)` |
| `--xm-highlight` / `-soft` | `rgba(255,255,255,.25)` / `.08` | `rgba(255,255,255,.95)` / `.9` |
| `--xm-shadow-nav-active` / `--xm-shadow-avatar` | 黑系轻影 | 靛蓝低饱和淡影 |
| `--xm-loader-ring-1/2/3` | `#93a8ff` / `#62e3d2` / `#b48cff` | `#4f63e6` / `#0e9c8c` / `#7c3aed` |

**浅色不是取反**，三条推导规则：

- 主强调色在亮面压深到 `#4f63e6`；作为文字出现时一律用 `--xm-accent-text`（`#3f52d9`，最低 5.28:1）。
- 玻璃 pane 改成 86% → 58% 的白玻璃，靠 `inset 0 1px 0 #ffffff` 顶边与靛蓝低饱和投影立起厚度，而不是把 pane 涂灰。
- 浅色下阴影换成 `rgba(42,56,110,…)` 的靛蓝淡影，避免中性黑在雾白底上发脏。

## 6. 对比度（五档底色 × 前景，取最差值，实测）

深色底色档：`bg #07080d`、`bg-elevated #12141f`、`surface #15161a`、`surface-hover #202125`、`玻璃 pane 顶 #242429`；
浅色底色档：`bg #eaeef6`、`bg-elevated #ffffff`、`surface #f7f9fc`、`surface-hover #fcfdfe`。

| 前景 | 深色最低 | 浅色最低 | 门槛 |
|---|---|---|---|
| 正文 `--xm-text` | 14.03 | 16.26 | ≥4.5 |
| 次要 `--xm-text-secondary` | 7.27 | 7.12 | ≥4.5 |
| 弱文字 `--xm-text-muted` | 4.72 | 5.73 | ≥4.5 |
| 链接 `--xm-accent-text` | 8.48 | 5.28 | ≥4.5 |
| 强调 `--xm-accent`（只做图形） | 6.83 | 4.24 | ≥3 |
| UI 边界 `--xm-border-strong` | 5.15 | 3.64 | ≥3 |
| 主按钮白字 on `--xm-accent-deep` | 7.02 | 7.06 | ≥4.5 |
| 代码块正文（深 `#0c0f1a` / 浅 `#f5f7fb`） | 15.13 | 14.77 | ≥4.5 |

- 全部达标。`--xm-border`、`--xm-pane-edge` 属**纯装饰描边**，不设门槛。
- 白字**只能**压在 `--xm-accent-deep` 上；深色 `--xm-accent` `#93a8ff` 与白色只有 2.4:1。
- 玻璃 pane 最亮的像素是顶边高光（内阴影，不承载文字）；承载文字的 pane 顶底约 `#242429`，`--xm-text-muted` 按它定为 `#868ea3`。

## 7. 字体与 ≤640px 字号阶梯

`--xm-font-sans` 前置 `"Inter"`：通过 `@font-face` + `unicode-range` 只从 jsDelivr 取**拉丁 + 数字子集**（`@fontsource-variable/inter`，单文件可变字重 100–900）；中文落在 unicode-range 之外，直接回落系统黑体（PingFang SC / HarmonyOS Sans SC / 微软雅黑）。
`--xm-font-mono` 同理取 `"JetBrains Mono"` 拉丁可变子集，中文回落 `"Sarasa Mono SC","Noto Sans Mono CJK SC","PingFang SC","Microsoft YaHei"`。

≤640px 断点（`layout.css`）覆写 `--xm-fs-display:15px`、`h1:25px`、`h2:21px`、`h3:16.5px`、`body:15.5px`、`small:13px`、`--xm-lh-body:1.84`；
文章标题降到 25px（桌面 clamp 28–42px），Hero 标题 25px，pane 内边距收紧一档（`components.css` §15）。

## 8. `window.XM.accent` 的覆盖边界

`applyAccent()` 合法时**只写四项**：`--xm-accent`、`--xm-accent-text`、`--xm-accent-soft`、`--xm-glow-color`。
其中 `--xm-glow-color` 被 `body::after` 的顶部体积光引用，换主色时体积光跟着变色。

**刻意不被 `XM.accent` 覆盖**（避免实现方误判为遗漏）：

`--xm-accent-2`、`--xm-accent-deep`、`--xm-accent-line`、`--xm-accent-contrast`、`--xm-selection`、`--xm-spectrum`、`--xm-brand-mark`、`--xm-brand-shadow`、`--xm-bloom-*`、`--xm-spot`、`--xm-loader-ring-*`。

理由：深阶是「压白字的底色」，必须自行满足 ≥4.5:1，不能被任意用户色带进不可读区间；光谱与品牌块是固定色带，跟主色走会出现两套色相打架。

## 9. `--xm-cursor`（自定义光标）

`:root` 定义 `--xm-cursor: url(".../mouse.ico"), auto;`，是 `src/keep.css:12`
`*{ cursor:var(--xm-cursor, auto);}` 的默认值来源。CSS 自定义属性走级联解析，与五层 CSS 的书写顺序无关。

- **默认值来源**：仍指向原作者博客 `/home/` 路径下的 `mouse.ico`，保证线上光标体验不变。
- **如何替换**（任选其一，都不用动 `keep.css`）：
  1. 改 `--xm-cursor`：改本文件 `:root` 的默认值，再 `node build.js` 重建 `dist/` 重贴 CSS；
  2. 改 `window.XM.cursorUrl`：在页脚配置段填合法 `http(s)://` 或 `data:image/` URL，
     `enhance.js` 运行时写 `documentElement` 内联 `--xm-cursor`，优先级更高；
  3. 想彻底关闭自定义光标：把本文件 `:root` 的 `--xm-cursor` 直接写成 `auto`。
- `cursorUrl` 的值禁止含 `"` / `;` / `}`，因为会被拼进 `url("...")` 交给 `setProperty`。

### 9.1 `--xm-loader-*`（页面过渡 loading 轨道）

`keep.css` 里的全屏过渡动画（`#loading` + `.spinner-box` + `.leo` / `.blue-orbit` / `.green-orbit` /
`.red-orbit` / `.white-orbit`）**几何、尺寸、`spin3D` 动画、`z-index:99999999` 全部不动**，只把配色接到令牌：

- 背景：`background-color: var(--xm-bg)` + 居中一团 `--xm-accent-soft` 径向光晕；底部一条 96×3 的 `--xm-spectrum` 光谱丝。
- 轨道：外/中/内三圈取 `--xm-loader-ring-1/2/3`（靛 / 青绿 / 紫），小圈取 `--xm-loader-ring-soft`（星白）；
  外圈挂 `--xm-loader-glow` 双色光晕。浅色下三环自动压深一档。
- `var(--xm-…, <fallback>)` 的 fallback 与深色值一致：即使 `tokens.css` 缺失，加载页也不会变回透明。

## 10. 令牌兑现的自检口径

改完令牌后跑一遍这两条，任一条不符合预期就是有破口：

```bash
# 1) 语义层不得出现任何色值字面量（期望：三个文件无输出）
grep -nE '#[0-9a-fA-F]{3,8}\b|rgba?\(' src/base.css src/layout.css src/components.css

# 2) 每个 --xm- 变量至少被消费一次（期望：只输出 4 个断点令牌）
comm -23 \
  <(grep -oE '\-\-xm-[a-z0-9-]+' src/tokens.css | sort -u) \
  <(cat src/*.css src/enhance.js | grep -oE 'var\(--xm-[a-z0-9-]+' | sed 's/var(//' | sort -u)
```

- 第 1 条的允许例外只有两类：`color-mix(in srgb, var(--xm-…) …%, transparent)` 这类**令牌派生**，以及 `keep.css` 里 `var(--xm-…, <fallback>)` 的兜底值；它们都不是语义层字面量。
- 第 2 条的消费方包含 `src/tokens.css` 自身：一层令牌组合另一层令牌（`--xm-shadow-nav-active` 引用 `--xm-pane-edge`、`--xm-brand-mark` 为头像图并在两处复用）是合法且被鼓励的。
- `--xm-bp-sm/md/lg/xl` 是文档化的断点常量：媒体查询条件不能用 `var()`，它们按约定不被消费。
