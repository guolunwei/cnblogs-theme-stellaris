# 设计令牌（src/tokens.css）

> shadcn 三层中的 **L1 Token 层**：颜色 / 字体 / 间距 / 圆角 / 描边 / 动效 / 层级 / 断点 / 布局的**唯一真源**。
> 五层 CSS 顺序固定 `keep → tokens → base → layout → components`；改一份 `tokens.css` 即可整体换肤，
> 不需要碰其它 CSS 或 JS。**`src/keep.css` 只保留三块原功能**（广告隐藏 / 光标 / 3D loading）：
> 光标与 loading 的**配色**分别经 `--xm-cursor`、`--xm-loader-*` 从本文件取值（级联与顺序无关，详见 §9）；
> loading 的几何尺寸、`spin3D` 动画、`#loading` 的 `z-index:99999999` 原样冻结。

## 0. 自定义入口

- **整体换肤**：改本文件 `:root` 深色值 + 两套浅色覆写值，然后 `node build.js` 重建 `dist/`。
- **轻量换肤**：改页脚 `window.XM.accent`（主色）、`theme`（三态）、`logo`（头像），保存即生效，
  不用重新构建、不用重贴 CSS。见 `docs/configuration.md`。

## 1. 视觉方向：深空极光 · 玻璃质感

令牌的每一项都为这个方向服务，不是随手取的色板：

| 特征 | 落地方式 |
|---|---|
| 深空画布 | `--xm-bg: #05060f`，叠三层固定径向极光 `--xm-aurora-1/2/3` 与一层星点 `--xm-star` |
| 玻璃卡片 | `--xm-card-bg` 三层背景（高光 / 半透明面 / 渐变描边）+ `--xm-glass-blur: 18px` + `--xm-shadow-card` |
| 极光强调 | 一条色带 `--xm-accent-grad`（紫 → 靛 → 青），实心控件落在 `--xm-accent-grad-deep`（白字 ≥5.2:1） |
| 等宽骨架 | 日期 / 元信息 / 模块标题 / 按钮 / 计数全部 `--xm-font-mono` |
| 松弛字阶 | `--xm-fs-body: 15.5px`、`--xm-lh-body: 1.8`、卡片标题 22px、Hero 32px |
| 克制动效 | `--xm-dur-fast: 140ms` / `--xm-dur: 200ms`；唯一位移是卡片 hover 的 `translateY(-2px)` |

## 2. 深色 `:root`（默认形态）

| 类别 | 变量 | 值 |
|---|---|---|
| 画布 | `--xm-bg` / `--xm-bg-elevated` | `#05060f` / `#0e1126` |
| 表面 | `--xm-surface` / `--xm-surface-hover` / `--xm-surface-inset` | `rgba(17,21,46,.62)` / `rgba(140,150,255,.09)` / `rgba(255,255,255,.035)` |
| 描边 | `--xm-border` / `--xm-border-strong` | `rgba(150,160,255,.17)` / `#7c86b8` |
| 渐变描边 | `--xm-border-hi` / `--xm-border-lo` | `rgba(196,200,255,.36)` / `rgba(120,200,255,.07)` |
| 玻璃卡片 | `--xm-card-bg` / `--xm-card-bg-hover` | 三层背景简写（见 §3），直接写 `background: var(--xm-card-bg)` |
| 文字 | `--xm-text` / `--xm-text-secondary` / `--xm-text-muted` | `#f2f4ff` / `#b8c0e0` / `#8b93bd` |
| 强调 | `--xm-accent` / `--xm-accent-2` / `--xm-accent-deep` / `--xm-accent-contrast` | `#8f90ff` / `#b9baff` / `#5a55d6` / `#ffffff` |
| 强调派生 | `--xm-accent-soft` / `--xm-accent-text` | `rgba(139,140,255,.15)` / `#a6a8ff` |
| 极光渐变 | `--xm-accent-grad` / `--xm-accent-grad-deep` | `120deg #a78bfa→#818cf8→#38bdf8` / `135deg #6159dd→#4a45c0` |
| 氛围 | `--xm-aurora-1` / `--xm-aurora-2` / `--xm-aurora-3` | `var(--xm-glow-color)`（紫 24%）/ 青 `rgba(34,211,238,.16)` / 靛 `rgba(79,70,229,.2)` |
| 星点/光丝 | `--xm-star` / `--xm-glow-color` / `--xm-hero-line` | `rgba(226,232,255,.55)` / `rgba(124,92,255,.24)` / 1px 紫→青光丝渐变 |
| 品牌 | `--xm-brand-spark` / `--xm-brand-glow` | `linear-gradient(135deg,#bae6fd,#38bdf8)` / `drop-shadow(0 0 8px rgba(139,140,255,.55))` |
| 代码 | `--xm-code-bg` / `--xm-code-border` | `rgba(140,150,255,.11)` / `rgba(140,150,255,.2)` |
| 效果 | `--xm-selection` / `--xm-shadow-card` / `--xm-shadow-card-hover` | `rgba(129,140,248,.34)` / 内高光 + 双层柔影 / 同结构加深 |
| 交互件 | `--xm-shadow-cta` / `--xm-shadow-cta-lg` / `--xm-shadow-header-stuck` / `--xm-shadow-dot` / `--xm-shadow-progress` / `--xm-ring-accent-soft` / `--xm-accent-line` / `--xm-avatar-ring` | 实心按钮投影 / 大号 CTA / 页头吸顶 / 模块圆点光晕 / 进度条 / 浅紫控件 1px 内描边 / 极光色描边 / 头像极光环 |
| 浮层 | `--xm-shadow-popover` / `--xm-glow-accent` / `--xm-glass-blur` | 浮层投影 / hover 极光光晕 / `18px` |
| 过渡 loading | `--xm-loader-ring-1` / `--xm-loader-ring-2` / `--xm-loader-ring-3` / `--xm-loader-ring-soft` / `--xm-loader-glow` | 外圈紫 `#8f90ff` / 中圈青 `#38bdf8` / 内圈靛 `#6159dd` / 小圈星白 55% / 紫+青双光晕 |
| 字级 | `--xm-fs-display…caption` | 17 / 27 / 22 / 17 / 15.5 / 13.5 / 11.5 px |
| 行高 | `--xm-lh-display…caption` | 1.2 / 1.32 / 1.42 / 1.5 / 1.8 / 1.62 / 1.5 |
| 间距 | `--xm-s1…s18` | 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 56 / 72 px |
| 圆角 | `--xm-r-card` / `--xm-r-button` / `--xm-r-input` / `--xm-r-chip` / `--xm-r-code` | 18 / 10 / 10 / 999 / 14 px |
| 描边 | `--xm-bw` / `--xm-bw-focus` | 1 / 2 px |
| 动效 | `--xm-dur-fast` / `--xm-dur` / `--xm-dur-slow` / `--xm-ease` | 140 / 200 / 320 ms + 一条 cubic-bezier |
| 层级 | `--xm-z-base…xm-z-fab` | 0 / 20 / 100 / 1000 / 1100 |
| 断点 | `--xm-bp-sm…xl` | 640 / 900 / 1200 / 1440 px（媒体条件本身硬编码，不支持 `var()`） |
| 布局 | `--xm-page-w` / `--xm-sidebar-w` | 1200 / 284 px |

> **已删除的死令牌**（重制后零消费，按「不留改了没反应的变量」原则清掉）：
> 上一版删掉的 `--xm-content-w`、`--xm-grad-end`、`--xm-shadow-color`、`--xm-star-dot`、`--xm-star-dot-light`、
> `--xm-ambient-warm`、`--xm-z-nav`、`--xm-ease-spring` 保持删除。
>
> 标题仍不使用文字渐变，CSS 中出现的 `-webkit-text-fill-color: currentColor` 是复位，防止继承的透明填充。

## 3. 玻璃卡片的三层背景

`--xm-card-bg` 是一个完整的 `background` 简写值，**原样赋给 `background`**，不要拆开写：

```css
--xm-card-bg:
  linear-gradient(180deg, rgba(255,255,255,.062), rgba(255,255,255,.014)) padding-box, /* 1 顶部高光 */
  linear-gradient(var(--xm-surface), var(--xm-surface)) padding-box,                   /* 2 半透明面 */
  linear-gradient(155deg, var(--xm-border-hi), … , var(--xm-border-lo)) border-box;   /* 3 渐变描边 */
```

- 元素必须同时写 `border: var(--xm-bw) solid transparent; border-radius: …;`，渐变描边才落在 1px 边框区。
- 半透明面让极光从卡片下方透出；`backdrop-filter: blur(var(--xm-glass-blur)) saturate(140%)` 负责磨砂。
- Hero 卡片在 `--xm-card-bg` 之上再叠一层 `radial-gradient(… var(--xm-accent-soft) …) padding-box`。
- 不支持 `backdrop-filter` 的浏览器退化为半透明面，`--xm-surface` 62%（深）/ 72%（浅）的不透明度保证仍可读。

## 4. 代码块与灯箱常量（只 `:root` 定义一次）

| token | 值 | 用途 |
|---|---|---|
| `--xm-code-block-bg` | `#070912` | 代码块底色（跨模式常量） |
| `--xm-code-block-fg` | `#dce6f2` | 代码块前景（跨模式常量） |
| `--xm-code-block-border` | `rgba(150,160,255,.2)` | 代码块描边（跨模式常量） |
| `--xm-code-block-shadow` | `0 1px 0 rgba(255,255,255,.05) inset, 0 24px 48px -28px rgba(2,4,16,.95), 0 0 0 1px rgba(139,140,255,.06)` | 代码块投影（跨模式常量） |
| `--xm-code-ln-fg` | `rgba(139,147,189,.8)` | 行号槽 / hljs 行号列 |
| `--xm-code-copy-bg` | `rgba(9,11,24,.85)` | 复制按钮底 |
| `--xm-code-copy-border` | `rgba(150,160,255,.34)` | 复制按钮边 |
| `--xm-code-copy-fg` | `#cdd9e8` | 复制按钮字 |
| `--xm-code-copy-done` | `#7ee0a6` | 复制成功字 |
| `--xm-code-copy-done-border` | `rgba(126,224,166,.6)` | 复制成功边 |
| `--xm-code-dot-1/2/3` | `#ff5f57` / `#febc2e` / `#28c840` | 代码块 mac 三点（红黄绿） |
| `--xm-lightbox-scrim` | `rgba(4,6,15,.86)` | 灯箱遮罩（跨模式常量） |

**跨模式常量规则**：`code-block-* / code-copy-* / code-ln-fg / code-dot-* / lightbox-scrim` 只 `:root` 一次定义，
**两套浅色覆写块禁止重新定义**。原因：代码块在浅色模式下仍固定深色，若在浅色块覆写会把代码区刷白、对比度崩塌。
`#dce6f2` on `#070912` = 15.75:1，其余同量级。

**mac 三点的接法**：平台用 `box-shadow` 画三点、颜色读 `--mac-style-color-red/orange/green`。
本主题不改结构，只把这 3 个平台变量指到 `--xm-code-dot-*`。同时平台把三点位置让给 `code` 的 `padding-top`，
而本主题的 `pre code { padding: 0 }` 优先级更高会把它清零，故必须补回 `padding-top: 34px`。

## 5. 浅色两套「晨雾白」（逐项一致）

两套分别为 `@media (prefers-color-scheme: light) :root:not([data-theme="dark"])`（跟随系统）
与 `html[data-theme="light"]`（手动指定，优先级最高）。**必须逐项一致**，否则手动切换会跳色。

| 变量 | 深色 | 浅色 |
|---|---|---|
| `--xm-bg` | `#05060f` | `#f3f5fc` |
| `--xm-bg-elevated` | `#0e1126` | `#ffffff` |
| `--xm-surface` | `rgba(17,21,46,.62)` | `rgba(255,255,255,.72)` |
| `--xm-surface-hover` | `rgba(140,150,255,.09)` | `rgba(91,87,214,.07)` |
| `--xm-surface-inset` | `rgba(255,255,255,.035)` | `rgba(15,23,64,.03)` |
| `--xm-border` | `rgba(150,160,255,.17)` | `rgba(70,84,160,.16)` |
| `--xm-border-strong` | `#7c86b8` | `#6b7396` |
| `--xm-border-hi` / `--xm-border-lo` | `rgba(196,200,255,.36)` / `rgba(120,200,255,.07)` | `rgba(255,255,255,.95)` / `rgba(120,140,210,.16)` |
| `--xm-text` | `#f2f4ff` | `#0b1024` |
| `--xm-text-secondary` | `#b8c0e0` | `#3c4463` |
| `--xm-text-muted` | `#8b93bd` | `#5b648a` |
| `--xm-accent` | `#8f90ff` | `#5a55d6` |
| `--xm-accent-2` | `#b9baff` | `#4038b8` |
| `--xm-accent-deep` | `#5a55d6` | `#514dcf` |
| `--xm-accent-soft` | `rgba(139,140,255,.15)` | `rgba(91,87,214,.10)` |
| `--xm-accent-text` | `#a6a8ff` | `#4d49c4` |
| `--xm-accent-grad` | `#a78bfa→#818cf8→#38bdf8` | `#7c5cff→#5a55d6→#0ea5e9` |
| `--xm-accent-grad-deep` | `#6159dd→#4a45c0` | `#5b53d8→#4741bb` |
| `--xm-aurora-1/2/3` | 紫 24% / 青 16% / 靛 20% | 紫 20% / 青 16% / 靛 12% |
| `--xm-star` | `rgba(226,232,255,.55)` | `rgba(91,87,214,.28)` |
| `--xm-code-bg` / `--xm-code-border` | `rgba(140,150,255,.11)` / `rgba(140,150,255,.2)` | `rgba(91,87,214,.08)` / `rgba(91,87,214,.18)` |
| `--xm-selection` | `rgba(129,140,248,.34)` | `rgba(91,87,214,.2)` |
| `--xm-glow-color` | `rgba(124,92,255,.24)` | `rgba(124,92,255,.12)` |
| `--xm-loader-ring-1/2/3` | `#8f90ff` / `#38bdf8` / `#6159dd` | `#5a55d6` / `#0ea5e9` / `#7c6bff` |
| `--xm-loader-ring-soft` | `rgba(226,232,255,.55)` | `rgba(70,84,160,.34)` |
| 卡片/投影/交互件 | 见 §2（黑色柔影） | 靛蓝淡影 `rgba(40,52,120,.32)` 系 |

**浅色不是取反**，三条必须遵守的推导：

- `--xm-accent` 在亮面压深到 `#5a55d6`；作为文字出现时一律用 `--xm-accent-text`（`#4d49c4`，最低 5.73:1）。
- 卡片「上亮下暗」靠近白的渐变描边亮端成立，不靠把卡片变灰；画布 `#f3f5fc`、卡片 72% 白玻璃。
- 投影改用靛蓝低饱和淡影，避免中性灰在浅底上发脏。

## 6. 对比度（四底色 × 前景，取最差值，实测）

底色四档：`bg` / `bg-elevated` / `surface`（半透明面按 62% 深、72% 浅与画布合成）/ `surface-hover`（同样合成）。
深色合成后约为 `#05060f / #0e1126 / #0c0f22 / #111325`，浅色约为 `#f3f5fc / #ffffff / #fcfcfe / #e8eaf9`。

| 前景 | 深色最低 | 浅色最低 | 门槛 |
|---|---|---|---|
| 正文 `--xm-text` | 16.75 | 15.77 | ≥4.5 |
| 次要 `--xm-text-secondary` | 10.19 | 7.99 | ≥4.5 |
| 弱文字 `--xm-text-muted` | 6.13 | 4.83 | ≥4.5 |
| 链接 `--xm-accent-text` | 8.45 | 5.73 | ≥4.5 |
| 强调 `--xm-accent` | 6.65 | 4.74 | ≥4.5 |
| UI 边界 `--xm-border-strong` | 5.21 | 3.89 | ≥3 |
| 主按钮白字 on `--xm-accent-grad-deep` | 5.27（最浅端） | 5.72 | ≥4.5 |
| 主按钮白字 on `--xm-accent-deep` | 5.67 | 6.34 | ≥4.5 |

- 全部达标。`--xm-border`（17% / 16% 透明度的紫灰）属**纯装饰描边**，按规范不设门槛。
- 白字**只能**压在 `--xm-accent-grad-deep` / `--xm-accent-deep` 上；`--xm-accent` `#8f90ff` 与白色只有 2.76:1。
- 玻璃卡片的实际底色 = 半透明面叠在极光上；光晕最亮处表面略亮，但半透明面把极光压到 10% 量级，
  正文对比仍远高于 4.5:1。

## 7. 字体与 ≤640px 字号阶梯

`--xm-font-sans` 前置 `"Inter"`，缺失时退回 PingFang SC / HarmonyOS Sans SC（无外链、不引 webfont，守住零依赖）。

`--xm-font-mono` 在拉丁等宽之后、`monospace` 之前插入中文回退：
`"Sarasa Mono SC","Noto Sans Mono CJK SC","Source Han Mono SC","PingFang SC","Microsoft YaHei"`。

≤640px 断点（`layout.css`）覆写 `--xm-fs-display:16px`、`h1:23px`、`h2:20px`、`h3:16.5px`、`body:15px`、
`small:13px`、`--xm-lh-body:1.75`；**`--xm-fs-caption` 保持 11.5px 不降**。文章标题降到 24px（桌面 32px），
Hero 标题 24px，文章卡与 Hero 卡内边距收紧一档（见 `components.css` §15）。

## 8. `window.XM.accent` 的覆盖边界

`applyAccent()` 合法时**只写四项**：`--xm-accent`、`--xm-accent-text`、`--xm-accent-soft`、`--xm-glow-color`。
其中 `--xm-glow-color` 被深色 `--xm-aurora-1` 引用，所以换主色时左上极光会跟着变色。

**刻意不被 `XM.accent` 覆盖**（避免实现方误判为遗漏）：

`--xm-accent-2`、`--xm-accent-deep`、`--xm-accent-grad`、`--xm-accent-grad-deep`、`--xm-brand-spark`、
`--xm-selection`、`--xm-glow-accent`、`--xm-avatar-ring`、`--xm-shadow-cta`。

理由：深阶与渐变色带是「放白字时的底色」，必须自行满足 ≥4.5:1，不能被任意用户色带入不可读区间；
`--xm-accent-2` 是同一色系的浅阶。用户换主色后，实心控件与极光装饰保持默认色系，不会出现两种冲突色相。

## 9. `--xm-cursor`（自定义光标）

`:root` 定义 `--xm-cursor: url(".../mouse.ico"), auto;`，是 `src/keep.css:11`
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

- 背景：`background-color: var(--xm-bg)` + 与 `body::before` 同构的三层 `--xm-aurora-1/2/3` 径向光晕；
  深色是深空紫青极光，浅色是雾白极光。旧版冷蓝底 `#1d2630` 与青/绿/橙三环已移除。
- 轨道：外/中/内三圈取 `--xm-loader-ring-1/2/3`（紫 / 青 / 靛），小圈取 `--xm-loader-ring-soft`（星白）；
  外圈挂 `--xm-loader-glow` 双色光晕。浅色下三环自动压深一档。
- `var(--xm-…, <fallback>)` 的 fallback 与深色值一致：即使 `tokens.css` 缺失，加载页也不会变回透明。

## 10. 令牌兑现的自检口径

改完令牌后跑一遍这两条，任一条不符合预期就是有破口：

```bash
# 1) 语义层不得出现任何色值字面量（期望：三个文件全部 0）
grep -cnE '#[0-9a-fA-F]{3,8}\b|rgba?\(' src/base.css src/layout.css src/components.css

# 2) 每个 --xm- 变量至少被消费一次（期望：只输出 4 个断点令牌）
comm -23 \
  <(grep -oE '\-\-xm-[a-z0-9-]+' src/tokens.css | sort -u) \
  <(grep -ohE 'var\(--xm-[a-z0-9-]+' src/tokens.css src/base.css src/layout.css src/components.css src/enhance.js src/keep.css | sed 's/var(//' | sort -u)
```

- 第 1 条的允许例外只有一类：`color-mix(in srgb, var(--xm-…) …%, transparent)` 这类**令牌派生**，
  以及 mask-image 里的 `black` / `transparent` 关键字，它们不是字面量色值。
- 第 2 条的消费方包含 `src/tokens.css` 自身：一层令牌组合另一层令牌（`--xm-card-bg` 引用
  `--xm-surface`、`--xm-border-hi`、`--xm-border-lo`、`--xm-glow-color`）是合法且被鼓励的。
  期望输出**恰好是 `--xm-bp-sm/md/lg/xl` 四行**，这是唯一允许的例外（媒体条件不支持 `var()`）。
- 别忘了 `keep.css` 也在消费方里：`--xm-cursor` 与 `--xm-loader-*` 只被它读取，漏掉它就会误报。
