# 星轨 Stellaris · 视觉规范（深空极光 · 玻璃质感）

> 本文件是**当前视觉系统的描述与约束**，不是待办清单。所有数值均与 `src/*.css` 实际实现一致，
> 改样式前先读这里，改完同步这里。令牌逐项定义见 `docs/tokens.md`，组件契约见 `docs/components.md`，
> 验收断言见 `docs/qa-checklist.md`。
>
> 上一版规范（Linear 式工程极简：近黑画布、1px 发丝线、零阴影、纯靛蓝单色）已整体废止。
> 若在代码或旧文档中看到「发丝线分区」「无阴影」「Linear」，那是残留，不是设计意图。

## 1. 方向声明

「深夜为底，轨道为线，光有温度，等宽为骨」的具象化。四条不能违背的判断：

1. **深空是画布，极光是气氛。** 画布 `#05060f`，固定三层径向极光（左上紫、右上青、底部靛），
   叠加一层只在顶部可见的稀薄星点。光不参与排版，只负责让玻璃有东西可透。
2. **内容放在玻璃上。** 所有卡片都是半透明玻璃：三层背景一次成型（顶部高光 → 半透明面 → 渐变描边），
   加 `backdrop-filter: blur(18px)` 与向下投射的柔影。层级靠亮度与描边，不靠粗边框。
3. **极光是唯一彩色。** 强调不是单一色值，而是一条色带 `#a78bfa → #818cf8 → #38bdf8`
   （紫 → 靛 → 青）；实心按钮落在足够深的靛紫阶 `#5a55d6` 起的渐变上，保证白字 ≥4.5:1。
4. **等宽是骨架，紧凑是节奏。** 日期、元信息、模块标题、按钮、计数全部等宽小字；
   正文 15.5px / 1.8，卡片标题 22px / 620，Hero 32px / 660，字号层次拉开但不喧哗。

不追求的东西：拟物、多层玻璃叠玻璃、渐变文字、彩色图标、侧栏装饰插画、多色标签体系。

## 2. 画布与氛围

| 项 | 值 | 说明 |
|---|---|---|
| 画布 | `--xm-bg` `#05060f` | 深空靛黑，不是纯黑 |
| 页面最大宽 | `--xm-page-w` `1200px` | 视角集中 |
| 侧栏宽 | `--xm-sidebar-w` `284px` | 固定宽度，不参与 flex 伸缩 |
| 栏间距 | `36px`（`#main` gap） | 双栏之间留出呼吸 |
| 页面左右留白 | `--xm-s8` `32px` | 移动端降到 `16px` |
| 主体上边距 | `--xm-s6` `24px` | 页头是悬浮胶囊，不需要额外大留白 |

**氛围**（`base.css`）：

- `body::before` 固定铺满视口的三层径向光晕：
  - 左上 `--xm-aurora-1`（= `var(--xm-glow-color)`，默认紫 24%，跟随 `XM.accent`）
  - 右上 `--xm-aurora-2`（青 16%）
  - 底部居中 `--xm-aurora-3`（靛 20%）
- `body::after` 固定铺满视口的 10 颗星点（1–1.6px 圆点，`--xm-star`），
  用 `mask-image` 在 78% 高度处完全透明，只在首屏可见。
- 两层都在 `z-index: var(--xm-z-base)`，`#home` 是 `z-index: 1`，光晕永远在内容之下。
- 浅色套把三层光晕换成更淡的紫/青/靛、星点换成 28% 靛紫（「晨雾白」）。

## 3. 玻璃卡片与描边

全站只有一种「卡片」材质，由一组令牌组合：

| token | 作用 |
|---|---|
| `--xm-card-bg` | `fill(padding-box)` + `surface(padding-box)` + `渐变描边(border-box)` 三层背景 |
| `--xm-card-bg-hover` | 同一结构，描边与顶部高光提亮一档（hover 用） |
| `--xm-shadow-card` | 顶部 1px 内高光 + 两层向下柔影（深色为黑，浅色为靛蓝淡影） |
| `--xm-shadow-card-hover` | hover 态投影（略深 + 极光色外溢） |
| `--xm-glass-blur` | `18px`；页头用 22px，TOC / FAB 用 16–24px |

用法纪律：

- 卡片 = `border: 1px solid transparent` + `background: var(--xm-card-bg)` + `border-radius: var(--xm-r-card)`。
  **不要**再给卡片叠 `border-color`（会把渐变描边盖掉）；hover 直接换 `--xm-card-bg-hover`。
- 圆角：卡片 `18px`、Hero 与文章卡 `24px`、侧栏小卡 `16px`、按钮/输入 `10px`、chip 与 FAB `999px`、代码块 `14px`。
- 描边 token `--xm-border`（深 `rgba(150,160,255,.17)` / 浅 `rgba(70,84,160,.16)`）只用于**卡片内部**
  的分隔线（元信息行、表头、作者卡内沿）；`--xm-border-strong`（深 `#7c86b8` / 浅 `#6b7396`）用于需要
  「看见边界」的独立控件。渐变描边的亮端 `--xm-border-hi`、暗端 `--xm-border-lo` 只在令牌内部组合。
- 互动件阴影与描边另有一组随模式变化的令牌：`--xm-shadow-cta` / `--xm-shadow-cta-lg`（实心按钮与
  主徽标）、`--xm-ring-accent-soft`（浅紫控件的 1px 内描边）、`--xm-accent-line`（极光色描边）、
  `--xm-shadow-dot`（模块标题小圆点光晕）、`--xm-shadow-progress`、`--xm-avatar-ring`、
  `--xm-brand-spark` / `--xm-brand-glow`（品牌伴星与光晕）。
- **禁止卡片套卡片**：文章页 `#topics > .post > #cnblogs_post_body` 两层里只保留外层；
  侧栏的 `#leftcontentcontainer / #blog-sidecolumn` 是透明 flex 列，只有 `.newsItem / .sidebar-block /
  #blog-calendar / #sidebar_categories` 才是卡片；`#sidebar_categories` 内嵌的 `.sidebar-block`
  （如 `#sidebar_postarchive`）退回纯排版容器，背景/圆角/阴影/毛玻璃全部清空。

## 4. 排版标尺

| 角色 | token / 值 | 桌面 | ≤640px | 字重 | 行高 |
|---|---|---|---|---|---|
| 品牌标题 | `--xm-fs-display` | 17px | 16px | 650 | 1.2 |
| 文章标题 | 直接写 `32px` | 32px | 24px | 680 | 1.3 |
| Hero 卡片标题 | `clamp(25px, 2.4vw, 32px)` | 32px | 24px | 660 | 1.3 |
| 卡片标题（h2 级） | `--xm-fs-h2` | 22px | 20px | 620 | 1.42 |
| 正文 | `--xm-fs-body` | 15.5px | 15px | 400 | 1.8 |
| 小字（摘要、按钮） | `--xm-fs-small` | 13.5px | 13px | — | 1.62 |
| 元信息（caption） | `--xm-fs-caption` | 11.5px | 11.5px | 400 | 1.5 |

- 文章标题 680 是全场最重，Hero 660，卡片标题 620，其余标题 ≤600；层次靠字号与颜色，不靠堆粗。
- **等宽字体承担「标签」角色**：`.dayTitle`（日期）、`.postDesc`（元信息）、`.catListTitle`（侧栏模块标题）、
  `.entrylistTitle`、`.xm-readmeta`、复制按钮、代码行号、所有按钮文案。侧栏标题 `0.1em + uppercase`。
- 标题字距负向补偿：文章标题 `-0.024em`，Hero `-0.024em`，卡片标题 `-0.016em`。
- 字体栈前置 `"Inter"`，缺失退回 PingFang SC / HarmonyOS Sans SC。**不引 webfont**，守零依赖。

## 5. 强调色纪律

极光色带 `--xm-accent-grad`（`120deg, #a78bfa → #818cf8 → #38bdf8`）与实心阶 `--xm-accent-grad-deep`
（`135deg, #6159dd → #4a45c0`）只出现在下面这些位置，新增类别前先改本章：

| 类别 | 具体位置 | 用哪个令牌 |
|---|---|---|
| 品牌标记 | 页头双星芒（主星 + 右上伴星）、favicon | `--xm-accent-grad` / `--xm-brand-spark` |
| 强调线 | 文章标题下 68×3 短线、`h2` 左 4px 竖柱、引用块左 3px 竖条、Hero 顶部 1px 光丝 | `--xm-accent-grad` / `--xm-hero-line` |
| 实心主控件 | Hero「阅读全文」、推荐/好文要顶、评论提交、搜索按钮、`+加关注` hover、日历今日、「最新」徽标 | `--xm-accent-grad-deep` + 白字 |
| 浅底控件 | 常规「阅读全文」胶囊、阅读时长胶囊、当前导航项、`+加关注`、推荐按钮、模块标题小圆点 | `--xm-accent-soft` / `--xm-accent-text` |
| 状态与焦点 | 进度条、焦点环、输入框 focus 光晕、正文链接下划线 | `--xm-accent` / `--xm-accent-grad` |
| 氛围 | 三层极光、Hero 右上角极光叠层、卡片 hover 投影 | `--xm-aurora-1/2/3` / `--xm-accent-soft` |

**硬约束：白字只能压在深阶上。** `#8f90ff` 与白色只有 2.76:1；实心控件统一用
`--xm-accent-grad-deep`（最浅端 `#6159dd`，白字 ≥4.9:1）或 `--xm-accent-deep`（5.67:1），
hover 用 `filter: brightness(.94)` 压暗或保持不变，**不能**提亮到白字失格。

## 6. 组件规范

### 6.1 首页文章卡 `.day`

```
padding 24/28 · border 1px transparent · radius 18px · bg --xm-card-bg · shadow --xm-shadow-card · 卡间距 12px
hover：bg → --xm-card-bg-hover，translateY(-2px)，shadow → --xm-shadow-card-hover（200ms）
```

- 内部顺序固定：`.dayTitle`（日期 · 阅读时长，等宽 caption）→ `.postTitle`（22px/620）→ 摘要 → `.xm-more`。
- 摘要 `.c_b_p_desc` 截断为 **2 行**，「阅读全文」由 JS 克隆成独立的 `.xm-more` 移到摘要之外。
- `.xm-more` 是浅底胶囊（`--xm-accent-soft` + `--xm-ring-accent-soft` 内描边），hover 变实心 `--xm-accent-deep` 白字。
- **Hero**：`#mainContent .forFlow > .day:first-of-type`（纯 CSS，不依赖 JS）：
  `padding 32/36/24`、圆角 `24px`、右上角一缕极光径向叠层、顶部 1px 极光光丝（`--xm-hero-line`）、
  日期前「最新」实心徽标、标题 `clamp(25px, 2.4vw, 32px)`、摘要 3 行、「阅读全文」升级为实心渐变按钮。
- `.postDesc` 用 `border-top` 与正文分开，等宽 caption；元信息文本由 JS 规整（去 `posted @`、
  `2026年11月9日` → `2026.11.09`、`(30)` → `30`、计数之间补 ` · `）。

### 6.2 文章页

- 外层 `#topics` 是唯一卡片（`padding: 40px 48px 40px`，圆角 `24px`），内层 `#cnblogs_post_body` 拍平（背景、描边、圆角、阴影、毛玻璃一并清空，避免残留内高光/投影在正文顶部显出一条幽灵边）。
  **浅色晨雾白例外**：`html[data-theme="light"] #topics` 与自动浅色（`@media (prefers-color-scheme: light)` 下
  `html:not([data-theme="dark"]) #topics`）把底板、描边、柔影、毛玻璃与左右内边距全部去掉，正文直接落在
  `#f3f5fc` 画布上（上下内边距保持 `40px`，`≤640px` 为 `24px`）。原因：浅色下近白大卡 + 墨蓝字 + 48px 白边
  像一张生硬的白纸；深色仍保留玻璃卡。
- 标题 `#cb_post_title_url` 32px/680，下方 `border-bottom` 发丝线 + 左起 68×3 极光短线（`::after`）。
- 阅读时长 `.xm-readmeta` 是浅底胶囊（带 5px 极光圆点）；列表卡里的 `.xm-readmeta--inline` 退回纯文字。
- `h2` 左侧 4px 极光竖柱（`::before`，`top/bottom: .24em`），`h3` 17px/600。
- 引用 `blockquote`：玻璃内嵌面板（`--xm-surface-inset`）+ 左侧 3px 极光竖条。
- 表格：**只留横线**（`tbody` 行间 `border-bottom`），无竖线、无外框、无斑马纹；
  外层 `.xm-table-wrap` 提供横向滚动，`≤640px` 时表格 `min-width: 460px`。
- 行内代码：`--xm-code-bg` 浅紫底 + `--xm-code-border` 描边 + `--xm-accent-text` 文字，圆角 7px。
- 图片：`max-width: 100%` + `radius 14px`，点击走灯箱。
- `#green_channel`（互动条）全部是胶囊按钮：次要为玻璃浅底，`#green_channel_digg` 为实心渐变 + 白字；
  `#div_digg`（推荐/反对）同为胶囊，`.diggit` 默认浅紫底、`.diggit_on` 实心渐变 + 白字。
  布局：`#green_channel` 覆盖平台的 `width: 350px` 锁宽，桌面/平板一行排开四颗按钮，`#div_digg` 右侧对齐同一行
  居中；`≤640px` 四颗动作按钮改等宽 2×2 网格（文字居中），推荐/反对独占下一行右对齐。
- `#author_profile` 是卡片内的玻璃内嵌面板（`--xm-surface-inset` + 发丝边 + 圆角 14px，`box-sizing: border-box`
  防止 34px 探出正文栏），44px 圆头像带极光环（`--xm-avatar-ring`），昵称 + 数据 + 右侧 `+加关注` 浅底胶囊。
- `#blog_post_info_block` 独立出现时是玻璃卡片；在 `#topics` 内部时拍平成 `border-top` 发丝线分区。

### 6.3 代码块

- 固定深色，**浅色模式下也不反转**：`--xm-code-block-bg #070912`，前景 `#dce6f2`，描边 `--xm-code-block-border`，
  投影 `--xm-code-block-shadow`（含 1px 内高光与极光色微光），圆角 `14px`。
- mac 三点保留红黄绿（`--xm-code-dot-1/2/3`），通过覆写平台变量 `--mac-style-color-red/orange/green` 实现。
- 平台把三点位置让给 `code` 的 `padding-top`，而本主题的 `pre code { padding: 0 }` 优先级更高，
  必须显式补 `padding-top: 34px`，否则三点压在第 1 行行号上。
- 行号槽 `.xm-code-ln` 与原生 `table.hljs-ln` 互斥，`aria-hidden` + `user-select: none`，不进复制文本。
- 复制按钮是描边小按钮（`<button type=button>`），成功态文字变绿 `#7ee0a6`。

### 6.4 侧栏

- `#sideBarMain { display: flex; flex-direction: column; gap: 12px }`，每个模块（`.newsItem` /
  `.sidebar-block` / `#blog-calendar` / `#sidebar_categories`）都是小玻璃卡片：`padding 20/18`、圆角 `16px`、
  `--xm-card-bg` + `--xm-shadow-card` + 18px 毛玻璃。
- 模块标题 `.catListTitle`：`display: flex`，前置 6px 极光圆点（`::before`，`--xm-shadow-dot` 光晕），
  等宽 11px / 500 / `0.1em` / `uppercase` / muted。
- 公告 `#profile_block`：13.5px / 行高 1.95，标签 muted、值 secondary（hover 极光色）；
  `#p_b_follow a` 是浅紫胶囊，hover 实心 `--xm-accent-deep` 白字。
- 日历：紧凑格（11.5px），今日用 `--xm-accent-grad-deep` 实心圆角块（9px）+ 白字 + `--xm-shadow-cta`。
- 搜索：`.div_my_zzk` 一行 flex，输入框 `--xm-surface-inset` 玻璃底 40px 高；`#btnZzk` 是实心渐变按钮（白字）。
- 空模块（无内容的 widget）由 JS 加 `.xm-empty` → `display: none`，不留空卡。
- `#sidebar_categories` 内的 `.sidebar-block`（当前为 `#sidebar_postarchive`）不画第二张卡：外层卡承担玻璃底板与内边距，内层只留排版。

### 6.5 导航与页头

- **悬浮玻璃胶囊**：`#header` `position: sticky; top: 12px`，`margin-top: 16px`，`border-radius: 18px`，
  `--xm-card-bg` + 22px 毛玻璃；滚动后 `.is-stuck` 换成更深的 `--xm-shadow-header-stuck`。
- brand：32px 圆头像（可选）+ 双星芒标记（主星 15px `--xm-accent-grad` + 伴星 9px `--xm-brand-spark`，
  均带 `--xm-brand-glow` 微光）+ 17px 标题；后台副标题在 `h2` 非空时以 `/ 副标题` 形式跟在右侧。
- 导航项 `padding 7/13` 圆角胶囊，hover 加 `--xm-surface-inset` 底；当前项 `.is-current` 用
  `--xm-accent-soft` 底 + `--xm-accent-text` 字 + 1px 极光内描边（`--xm-ring-accent-soft`）。
- 平台自带的 1×1 透明 `logo.gif` 占位要隐藏，否则 32px 圆形框里是空的。

### 6.6 归档 / 标签 / 分类

- `.entrylistTitle`（年月）：等宽小标签，无装饰节点（无极光点）。
- `.entrylistItem`：条目之间发丝线分隔，hover 用 `--xm-surface-hover` 浅底。
- `.entrylistItemPostDesc` 与首页 `.postDesc` 同一字阶与同一套 ` · ` 分隔规则，跨页不跳字号。
- 标签云：玻璃 chip（`--xm-surface-inset` + 发丝边），hover 浅紫底 + 极光描边 + `--xm-glow-accent`；
  **不做权重分级、不用 `:nth-child` 伪造热门**。

### 6.7 悬浮层

- 进度条 `.xm-progress`：2px 高 `--xm-accent-grad`，`--xm-shadow-progress` 微光，右端 2px 圆角。
- FAB `.xm-fab__btn`：42px 圆形玻璃按钮（`--xm-card-bg` + 16px 毛玻璃），hover 换 `--xm-card-bg-hover` + 极光字 + `--xm-glow-accent`。
- TOC `.xm-toc`：玻璃浮层（`--xm-card-bg` + 24px 毛玻璃 + `--xm-shadow-popover`），圆角 16px。
- 灯箱 `.xm-lightbox`：原生 `<dialog>.showModal()`，遮罩 `rgba(4,6,15,.86)` + 6px 毛玻璃。
- 隐藏态一律用 `hidden` 属性 + `[hidden]{display:none}`，**禁止 `opacity: 0` 假隐藏**。

## 7. 浅色套「晨雾白」的独立推导

浅色不是取反，是另一套晨雾玻璃：

- 画布 `#f3f5fc`，卡片 `rgba(255,255,255,.72)`，**极光光晕更淡**（紫 20% / 青 16% / 靛 12%），
  星点改为 28% 靛紫；玻璃描边亮端从近白起阶（`rgba(255,255,255,.95)`），
  这样卡片的「上亮下暗」在浅色里仍然成立。
- 投影从黑改为靛蓝淡影（`rgba(40,52,120,.32)`），避免白底上的脏灰。
- 强调色压深：`--xm-accent: #5a55d6`，文字 `--xm-accent-text: #4d49c4`（最低 5.73:1），
  实心按钮 `--xm-accent-grad-deep` 白字 5.72:1 起。
- 文字：`#0b1024 / #3c4463 / #5b648a`；弱文字在 `#f3f5fc` 上 5.30:1、在卡片白上 5.64:1，
  最低是 hover 底上的 4.83:1。
- 浅色阅读态：文章 `#topics` 不再画白卡（见 §6.2），正文直接落在画布上；首页 `.day`、侧栏、页头仍是玻璃卡。
- 两套浅色覆写块（`@media` 与 `html[data-theme="light"]`）必须各含完整 50 项令牌，改一处就同步另一处；
  深色的 `--xm-hero-line` / `--xm-brand-*` / `--xm-shadow-cta*` / `--xm-loader-*` 等都不允许靠继承漏到浅色块。

代码块常量、mac 三点、灯箱遮罩**不在浅色块覆写**：它们是跨模式常量，覆写会让代码区刷白。

## 8. 动效

| 项 | 值 |
|---|---|
| 时长 | `--xm-dur-fast 140ms` / `--xm-dur 200ms` / `--xm-dur-slow 320ms` |
| 曲线 | `--xm-ease: cubic-bezier(.2,.7,.3,1)`，只有这一条 |
| 入场 | 页头 `xm-rise`（-10px 落下）、`#main` `xm-fade`（淡入），均 `both` 且受 reduced-motion 包裹 |
| 页面过渡 | `#loading` 全屏 3D 轨道：`spin3D` 几何/时序不变，底色 `--xm-bg` + 三层 `--xm-aurora-*`，三环 `--xm-loader-ring-1/2/3`（紫/青/靛）+ 小圈 `--xm-loader-ring-soft`，外圈 `--xm-loader-glow`；加载完由 `enhance.js` 300ms 淡出 |
| hover 允许 | 卡片 `translateY(-2px)`；其余只允许 `color` / `background` / `border-color` / `box-shadow` / `filter` |
| `:active` 允许 | `transform: translateY(1px)`（按压反馈，**不进 transition**，即时生效） |
| 禁止 | 缩放、旋转、无限循环动画、Marquee |

- 卡片是唯一的位移：2px 上浮 + 投影加深 + 描边提亮，三者同一时长；没有扫光、没有指针跟随。
- 实心主按钮 hover **压暗**（`brightness(.94)`）或保持，不提亮。
- 局部 reduced-motion 兜底写在 `components.css` §16，**不改**全局规则。

## 9. 这一版明确不做的东西

| 不做 | 原因 |
|---|---|
| 渐变文字 / 彩色标题 | 渐变在中文大字上易糊，且第二个色相没有语义 |
| 多层玻璃叠玻璃 | 玻璃只做一层卡片，内部用内嵌浅底（`--xm-surface-inset`）表达层级 |
| 卡片装饰插画 / 封面图 | 平台 DOM 不提供可控封面，不伪造 |
| 侧栏彩色图标、多色标签 | 极光是唯一彩色；标签只有中性玻璃一种形态 |
| 无限动画（流光边框、极光漂移） | 阅读页要安静；极光是静态的 |
| 滚动视差 | 固定光晕已经足够，视差只会晕 |

## 10. 验收清单

改完样式后逐条过，任一条不过就是回归：

- [ ] 深/浅两态、1440 / 1024 / 390 三宽度，首页 + 文章页目视无异常，无横向溢出
- [ ] 语义层零色值字面量：`grep -cnE '#[0-9a-fA-F]{3,8}|rgba?\(' src/{base,layout,components}.css` 全为 0
- [ ] 无空挂令牌：见 `docs/tokens.md` §9，期望只输出 4 个断点令牌
- [ ] 文章页无双层卡片；侧栏模块各自一张玻璃卡；`#leftcontentcontainer` 无背景无边框
- [ ] 浅色文章页 `#topics` 无白底板（自动浅色与手动 light 一致），深色文章页仍是玻璃大卡
- [ ] 代码块三点不压第 1 行行号；浅色模式下代码块仍是深色
- [ ] 白字只出现在深阶（`--xm-accent-grad-deep` / `--xm-accent-deep`）上
- [ ] `≤640px` 无横向溢出（表格走 `.xm-table-wrap` 内部滚动）
- [ ] `prefers-reduced-motion: reduce` 下页头与主体可见（淡入终态），卡片 hover 不位移
- [ ] 对比度未退化：深色 muted ≥6:1、浅色 muted ≥4.8:1、UI 边界 ≥3:1、白字按钮 ≥4.5:1
- [ ] `keep.css` 的光标与 `#loading` 未被删改：光标仍读 `--xm-cursor`，`#loading` 的 3D 轨道/层级未变，
      配色为深空底 + 紫/青/靛轨道环（深/浅各一套），无旧冷蓝底 `#1d2630` 与青/绿/橙环残留

## 11. 未核实 / 已知取舍

- 玻璃材质依赖 `backdrop-filter`；不支持该属性的旧浏览器会退化为半透明纯色卡片（`--xm-surface` 自带 62–72% 不透明度），仍可读。
- `body::before/::after` 是 `position: fixed` 的两层整屏图层；低端设备滚动时只有卡片的毛玻璃有重绘开销（页面卡片数量在个位数）。
- Inter 是否安装取决于用户机器；缺失时字距观感会有细微差异，不引 webfont 是有意取舍。
- 归档 / 标签 / 分类页的真实 DOM 沿用历史 CDP 结论，平台改版后需重新核对选择器注册表（见 `docs/adapter.md`）。
- `#blogLogo` 是用户自定义挂载点，除圆形框外不做任何假设。
