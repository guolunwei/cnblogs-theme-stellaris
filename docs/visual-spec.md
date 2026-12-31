# 星轨 Stellaris · 视觉规范（空间光舱 SPATIAL OS）

> 深空为舱，玻璃为窗，靛蓝为光，等宽为尺。

本规范描述 0.5.0 起的视觉方向（0.6.0 增补 §6.8 阅读交互层），是 `src/tokens.css`、`src/layout.css`、`src/components.css` 的设计依据。
数值以源码为准，本文只写规则与缘由。

## 1. 方向声明

**空间光舱**不是一个比喻，而是三条可检查的约束：

1. **有空间**：页面有一个固定的深空舱壁（背景 + 三团环境光），内容是一层层浮在它前面的玻璃 pane，有明确的前后与厚度，而不是贴在平面上的卡片。
2. **有光**：光只来自三处——舱壁环境光、顶部体积光、交互时的靛蓝反馈。正文区永远不发光，读字时没有东西和它抢注意力。
3. **有仪器感**：等宽数字与标签（序号、日期、阅读时长、分类标签）像舱内读数；中文正文用无衬线体，冷静、不装饰。

空间版的重心是「层次 + 玻璃」：卡片之间有真实的舱距，每扇 pane 有顶边高光和悬浮影；页头是三座彼此分开的悬浮玻璃岛（品牌胶囊 / 居中导航胶囊 / 右侧动作），首页顶部是 Hero 舱（大标题 + 主按钮 + 3D 浮窗场景），文章列表是一扇整 pane 里的可悬停行。

## 2. 画布与氛围

全部在 `base.css`，固定层、`pointer-events: none`、位于内容之下：

- `body::before`：三团径向环境光拼在一次 `background` 里——左上靛蓝 `--xm-bloom-1`、右上青绿 `--xm-bloom-2`、底部居中紫 `--xm-bloom-3`，各自淡出到透明。不加模糊滤镜：径向渐变本身就是软的，再叠 `filter: blur()` 只会烧 GPU。
- `body::after`：顶部偏右一束体积光 `radial-gradient(58% 32% at 72% -10%, var(--xm-glow-color), transparent 72%)`，随 `XM.accent` 变色。
- 两张固定层铺在 `#07080d` 上，亮处不超过 `#141a2e`，保证 `--xm-text` 始终 ≥ 12:1。
- **没有星点、没有网格、没有刻度尺**：注意力留给玻璃层次。

## 3. 玻璃 pane 与描边

| 令牌 | 作用 |
|---|---|
| `--xm-pane` | 渐变厚玻璃：上 11.5% 白 → 下 4.5% 白（浅色 86% → 58%） |
| `--xm-pane-deep` | 需要盖住底下内容的小浮层（TOC、Hero 浮窗与站点卡）：深色 90% 不透明 |
| `--xm-pane-edge` | 顶边高光色，用于 1px 高光线、hover 描边、`is-stuck` 描边 |
| `--xm-shadow-pane` | `inset 0 1px 0` 顶高光 + `inset 0 -1px 0` 底暗线 + `0 44px 90px -34px` 悬浮影 |
| `--xm-shadow-pane-hover` | 悬浮影加深 + 靛蓝外溢 `0 0 60px -24px rgba(110,132,255,.35)` |
| `--xm-pane-blur` | `26px`，只给小面积浮层 |

规则：

- 一扇 pane = `background: var(--xm-pane)` + `1px solid var(--xm-border)` + `border-radius: var(--xm-r-card)`（28px）+ `--xm-shadow-pane`。
- **一屏最多两层玻璃**：页面级的 pane（首页信息流 `#mainContent .forFlow:has(> .day)`、`#topics`、侧栏模块、`.entrylistItem`）里面只允许再嵌一层「浅玻璃」（`--xm-surface`，如作者卡、引用块、表格底、tag chip），不允许再套 pane。三层以上就糊了。
- `backdrop-filter` 只给桌面页头各岛、侧栏模块、TOC（以及 Hero 里的浮窗 / 小卡）：面积小、位置固定。信息流 pane / `#topics` 这类整屏大的容器不挂，≤900px 页头各岛也不挂（实色不透明底），滚动性能优先。
- pane 圆角统一 28px；内嵌浅玻璃 22–24px；chip / 按钮是全圆胶囊 `999px`；输入框 16px；代码块 18px；行内代码 8px。
- 1px 高光细线（`linear-gradient(90deg, transparent, var(--xm-pane-edge), transparent)`）只出现在信息流 pane、`#topics` 与 `.day` 的 `::before`，左右各留 10% 淡出。

## 4. 排版标尺

| 元素 | 字号 | 字重 | 行高 | 字距 |
|---|---|---|---|---|
| 品牌 `#blogTitle h1` | 15.5px | 600 | 1.2 | -0.01em |
| Hero 站名 `.xm-hero__title` | `clamp(42px, 5vw, 72px)` | 600 | 1.04 | -0.04em |
| Hero 副标 `.xm-hero__sub` | 0.48em | 450 | 1.25 | -0.02em |
| 列表标题 `.forFlow > .day > .postTitle` | 18.5px | 600 | 1.35 | -0.022em |
| 文章标题 `#cb_post_title_url` | `clamp(28px, 3.4vw, 42px)` | 650 | 1.18 | -0.03em |
| 正文 `#cnblogs_post_body` | 16.5px | 400 | 1.9 | 0 |
| 正文 `h1–h4` | 28 / 25 / 18 / 16.5px | 700 | 1.28 / 1.4 / 1.5 / 1.5 | 0 |
| 正文 `strong` / `b` | 继承正文（16.5px） | 700 | 1.9 | 0 |
| 摘要 | 13.8px（Hero lede 16px） | 400 | 1.7（Hero 1.8） | 0 |
| 等宽读数（日期 / 阅读时长 / 序号 / 元信息） | 11–11.5px | 400–600 | 1.5 | 0.04–0.18em |

- 中文正文最大宽度 780px（`#topics .post`），列表摘要 640px，Hero lede 480px；超过就换行，不靠缩放字号。
- 标题用 `text-wrap: balance`，正文段落用 `text-wrap: pretty`。
- 等宽体只做"读数"：日期、序号、时长、元信息、眉标、模块标签、代码。正文中不出现大段等宽。
- 模块标签（`.catListTitle` / `#blog-calendar::before` / 眉标 `ARTICLE · 文章`）统一：等宽 10.5px、600、`letter-spacing: .16–.18em`、大写、`--xm-text-muted`，行首配一条 14×2 的 `linear-gradient(90deg, accent, accent-2)` 短线（伪元素，不是文字）。

## 5. 强调色纪律

- 一个强调色：舱内靛蓝。深色 `--xm-accent: #93a8ff`，浅色 `#4f63e6`；承载白字的实心面 `--xm-accent-deep`（深 `#3b4bc4` / 浅 `#3a49c9`，白字 ≥ 7:1）。
- 冷色光谱 `--xm-spectrum`（靛 → 青绿 → 紫）只允许四处：进度条、页脚中心短线、文章标题下 56×4 刻度、TOC 标题短线。
- 青绿 `--xm-accent-2`（深 `#bcc9ff` / 浅 `#3243c4`）只做 h3 圆点、虚线渐变右端与 hover 文字。
- 实心靛蓝只给「主要动作」：信息流行悬停时的序号块（反白）、好文要顶、评论提交、搜索按钮、日历今天、作者关注按钮。
- Hero 主按钮「阅读最新文章」用反色对 `--xm-cta-bg` / `--xm-cta-fg`（深色模式浅底深字、浅色模式深底白字）——不占用强调色。
- 描边控制用 `--xm-border-strong`（≥ 3:1），不用 `--xm-border`（纯装饰）。胶囊按钮默认是「浅玻璃底 + border-strong 描边」，不是蓝天白云的描边蓝。
- 状态只由一处表达：导航当前项只换底与字色加一层内高光，不再叠下划线；tab 选中只换下划线颜色。

## 6. 组件规范

### 6.1 首页 Hero 舱与信息流 `.day`

- Hero 舱 `.xm-hero`（enhance.js 仅首页注入，`#main` 第一行跨两栏）：左列眉标胶囊（`--xm-surface` + 细边，靛蓝圆点带光晕）→ 渐变大标题站名 + 副标 → 一句简介 → 主按钮 `--xm-cta-bg` 反色胶囊 + 「浏览归档」玻璃胶囊（`--xm-border-strong` 描边），止于按钮（不再放最新文章元信息胶囊）；右列 3D 场景（圆球 `--xm-orb-core` + 三色径向、`stellaris.css` 浮窗用 `--xm-pane-deep` + `--xm-shadow-float`、右下站点小卡含最新篇阅读 / 评论 / 推荐实数），悬停 `stage` 轻转 10deg，`reduced-motion` 停掉 bob 动画。
- 整组文章是浮在舱壁上的一扇大 pane（`#mainContent .forFlow:has(> .day)`，`padding 8px 10px 10px`，圆角 28，顶部高光细线，不挂 `backdrop-filter`）；每篇 `.day` 是一条可悬停的行：`grid: 46px 1fr`，`padding 20px 16px 20px 12px`，圆角 22。
- 行首序号块：`.dayTitle` 定位在左列，`::before` 用 CSS 计数器 `xm-post` 画 38px 圆角方块（`--xm-surface` 底 + 细边 + 内高光，等宽 12px `--xm-text-secondary`）；日期链接视觉隐藏但保留给读屏。
- 右列：标题 18.5px（`text-wrap: balance`）、摘要 1 行截断（`.xm-more` 在行内隐藏，标题即入口）、元信息等宽 11.5px（阅读时长由脚本追加到 `.postDesc`）。
- 悬停：整行 `--xm-surface-active` 底 + `--xm-shadow-row` + `translateY(-1px)`；序号块反白为 `--xm-tile-hover-bg` / `--xm-tile-hover-fg`（深色浅底深字、浅色深底白字）。
- 首行标题后挂「最新」签（`::after`，`--xm-accent-soft` 底 + `--xm-accent-text`）；`prefers-reduced-motion` 下取消位移与过渡。

### 6.2 文章页

- `#topics` 是整页唯一的阅读 pane：`padding 36px 38px 38px`，圆角 28，`--xm-pane` + `--xm-shadow-pane`，内部 `.post` 居中最大 780px。
- 标题上方 `ARTICLE · 文章` 眉标（`--xm-accent-text`）；标题下 1px 分隔线，左端压一条 56×4 渐变刻度；阅读时长是胶囊签（圆点 + `YYYY-M-D · 约 N 分钟阅读`，日期取自 #post-date）。
- `h2`：左侧 4px `--xm-accent` 圆角竖标（`::before`，高 1em），不是下划线也不是整条色带；`h3`：行首 7px 圆点（`--xm-accent-2`）。
- `blockquote`：浅玻璃底（`--xm-surface`）+ 细边 + 左侧 3px 靛蓝竖边，圆角 `4px 18px 18px 4px`。
- `hr`：1px 发丝线；`img`：18px 圆角 + 细边。
- 表格：圆角 16 外框放在 `.xm-table-wrap` 上（窄屏横滑不带走描边）；表头用 8% 主色混入 `--xm-bg-elevated` 的柔色底 + 20% 主色细底线（不用 `--xm-border-strong`，避免黑线突兀）；偶数行 3.5% 主色斑马纹，行间 65% `--xm-border` 细横线，hover 高亮到 `td`（盖住斑马色），最后一行去底边；全部表格规则带 `table:not(.hljs-ln)` 排除代码行号表。
- 互动条：`#green_channel` 四颗胶囊，主按钮「好文要顶」靛蓝实心；`#div_digg` 两枚胶囊（未投票同为灰边胶囊，投票后深蓝底白字）；`#author_profile` 是 pane 内的一层浅玻璃（圆角 22），头像圆角方形 44px（圆角 15px）。

### 6.3 代码块

- 代码块与语法高亮同源随模式切换（`--xm-code-*`）：深色为深底 `#0c0f1a` + Atom One Dark，浅色为浅底 `#f5f7fb` + One Light 调色板，由主题显式覆盖平台的 `prefers-color-scheme` 分支；18px 圆角、1px 细边、`--xm-shadow-code`（顶部内高光 + 悬浮影）。首页 Hero 宣传卡的 `stellaris.css` 代码区 `.xm-hero__code` 复用同一底色、前景与关键字 / 数值 / 字符串三色，深浅各自一致。
- 加粗与标题字重：正文 `strong / b` 与 `h1–h4` 统一 700、标题 `letter-spacing: 0`。Windows 微软雅黑只有 400 / 700 两档（600 / 650 在中文上顶到 Bold 700，拉丁 Inter 却停在 600 / 650），统一写 700 才能让同一句里的中英文粗度一致，且避免负字距把汉字笔画挤紧。
- 行内代码：中性小玻璃片（背景 `color-mix(in srgb, var(--xm-text) 6%, transparent)`、描边 10% 混色、圆角 `--xm-r-inline`），文字 `--xm-text`、JetBrains Mono 500、`0.88em`，padding `1px 6px 2px`；不再用蓝字蓝边胶囊，避免在长段落里与加粗正文争抢视觉焦点。
- 行号槽与复制按钮仍按原契约：复制按钮胶囊，hover 代码块才显形（触屏常显）；mac 三点保留真实红黄绿。
- 右侧滚动、`tab-size: 2`、13px / 1.7 行高；≤640px 收到 12.5px 并取消负外边距。

### 6.4 侧栏

- 每个模块（`.newsItem` / `.sidebar-block` / `#blog-calendar` / `#sidebar_categories`）是一扇独立 pane，`padding 20px 22px`，圆角 24，带 26px 毛玻璃；模块之间 `gap: 18px`（`#leftcontentcontainer` 自身也是 18px flex 列）。
- `#sidebar_categories` 内嵌的 `.sidebar-block` 拍平为零内边距纯排版容器，不叠第二层 pane。
- 模块标签：14×2 渐变短线 + 等宽大写字；日历标题同为「渐变短线 + 日历」，今日链接强制白字（含 hover）并去 u 下划线。
- 日历：`table-layout: fixed` 七列等宽、`white-space: nowrap` 防两位数挤连；内嵌 `.CalTitle` 满宽居中，左右翻页为小圆片按钮；今天为 30px `--xm-accent-deep` 正圆高亮 + 白字；搜索：胶囊输入框（`--xm-surface` 底、`border-strong` 边）+ 靛蓝胶囊按钮。
- 移动端（≤900px）：双 ID 选择器压掉平台后置 `mobile-pure.css` 的 `#main` / `#sideBarMain` 内边距与 `.forFlow` 横向 margin，侧栏与信息流外框对齐 Hero 宽度；`#sideBarMain` `align-items: stretch`（641–900px 双列等高、≤640px 单列满宽 `width:100%; box-sizing:border-box`）；无分页链接的 `.topicListFooter` 直接隐藏，不在信息流底部留空白槽。
- 侧栏吸顶偏移与 `h2` 锚点共用 `--xm-header-offset`（运行时由 `enhance.js` 写入，兜底 104px 对应悬浮页头高度 + 缝隙）。
- **文章页不显示侧栏**：`#home:has(#topics) #sideBar { display: none; }`；侧栏只出现在首页、列表与归档页。文章页阅读区为 `--xm-read-w: 882px` 单栏居中，≥1440px 加目录轨后总宽 1056px = 正文舱 882 + 栏距 28 + 目录轨 146；页头 / 页脚外壳仍按 `--xm-page-w`（1220px）对齐。目录轨可收起：点轨道标题右侧的双箭头收起按钮写 `html[data-xm-rail="off"]`，轨道隐藏、单栏自动加宽一档（`--xm-read-w-wide: 1080px` / 正文 `--xm-read-post-w-wide: 920px`），FAB 目录按钮恢复。

### 6.5 页头与导航

- `#header`：桌面 `position: sticky; top: 12px`；≤900px 改 `position: fixed`（`top:16px; left/right:32px`；≤640px `top:8px; left/right:14px`），由 `#home` 顶部 `padding-top`（66px / 106px）等额补偿原位，加载与滚动位置零跳变。自身透明无框，内含三座彼此分开的玻璃岛：品牌胶囊 `#blogTitle`（左）、绝对居中的导航胶囊 `#navList`（中，≤900px 顺序排布）、动作岛 `.xm-head-actions`（右，RSS 胶囊 + 主题圆钮）。
- 三座岛共用同一玻璃配方：`--xm-pane` 底 + 1px `--xm-border` + 圆角 999 + `--xm-shadow-pane` + `blur(var(--xm-header-blur)) saturate(170%)`；品牌岛高 48px、导航岛高 48px 内边距 4px；动作岛里 RSS 高 40px（等宽 11px、`letter-spacing:.14em`），主题圆钮 42px 圆形（从右下角 FAB 迁入）。
- 桌面（>900px）滚动后 `.is-stuck`：每座岛描边提到 `--xm-pane-edge`、背景切 `--xm-pane-deep` 并叠 `--xm-shadow-header`，同时 `#header::before` 在岛间垫一层 `--xm-pane-deep` 纯色托底（不再叠 `backdrop-filter`），避免正文从岛缝透出叠字。≤900px 顶栏用 `position: fixed`（直接锚定视口，绕开 iOS WebKit sticky 在 `overflow:clip` 祖先与层叠上下文里的滚动重算抖动），各岛实色 `--xm-bg-elevated`、不挂 `backdrop-filter`、托底 `display:none`，且 `.is-stuck` 与普通态样式完全一致。
- 品牌头像：默认用 CSS `--xm-brand-mark` 指定图片 URL；`initLogo` 在 `XM.logo` 为空时自动读取 `--xm-brand-mark`，内存预加载成功后把 URL 写进平台原生 `<img id="blogLogo">`（26px / 圆角 9px，≤640px 24px / 圆角 8px，`object-fit: cover`，独立 `translateZ(0)` 层）并给 `#blogTitle` 加 `.xm-logo-ready` 隐藏原 `::before` 背景方块；预加载失败则保留 `::before` 兜底。改真 `<img>` 是为了根治 iOS fixed 顶栏滑动中伪元素 `background-image` 跳过重绘导致头像闪烁/消失。首页站点卡 `.xm-hero__ava` 复用同一张头像。
- 导航项胶囊（`13.5px / 500`）；当前项（`.is-current`）用 `--xm-surface-active` 亮面 + `--xm-text` + `--xm-shadow-nav-active`。
- ≤760px：导航脱离绝对居中改为顺序排布；导航实际溢出时 `#navigator.is-overflowing` 右缘 20px 渐隐作滑动提示，滚到最右加 `.is-scroll-end` 取消渐隐；≤640px：页头改为两行（第一行品牌岛 44px + 右侧主题圆钮 40px，第二行整宽导航胶囊 44px、可见项 `space-evenly` 均分，RSS 隐藏）；无博客 logo 时平台占位 `logo.gif` 仍隐藏。
- 横向溢出兜底：`#home { overflow-x: clip }` 裁掉 Hero 轨道环 / 浮卡越出右缘的装饰（`clip` 不建滚动容器，sticky 顶栏不受影响），首页 360–1600px 均不产生横向滚动条。

### 6.6 归档 / 标签 / 分类

- 月归档：`entrylistTitle` 是渐变短线 + 等宽大写的分组标签；每篇 `.entrylistItem` 是一扇玻璃 pane（圆角 22，`padding 18px 22px`，hover 同 `.day` 轻抬），不画时间轴圆点 / 连线、不左移缩进，卡片与页头、侧栏左缘严格对齐；`.entrylistDescription` 内常只有空白字符的 `.post-list-desc`（高度 0 但 `:empty` 不命中），故去掉其底线与内距，避免标题下多一条孤线。
- 日归档复用 `.day` 结构；两套并存，互不嵌套。
- 标签云：浅玻璃胶囊（`--xm-surface` + 细边），hover 淡靛底 + 靛蓝边 + `--xm-accent-text`；等权，不做字号加权。

### 6.7 悬浮层

- 进度条 `.xm-progress`：3px `--xm-spectrum`，右端圆角。
- FAB `.xm-fab__btn`：44px 圆形，`--xm-bg-elevated` 底 + `border-strong` 边 + `--xm-shadow-popover`，hover 淡靛底；回顶按钮内嵌 50px 进度环 `.xm-ring`（以按钮中心居中：`top/left: 50%` + `margin: -25px`；轨道 `--xm-border`，弧 `--xm-accent`，进度由 `--xm-scroll-pct` 驱动）。
- TOC `.xm-toc`：`--xm-pane-deep` + `blur(26px)`，圆角 24，`--xm-shadow-popover`；条目 12px 圆角，选中淡靛底 + `--xm-accent-text`，无左边框。
- 灯箱：`rgba(4,5,10,.9)` 遮罩 + 6px 毛玻璃；关闭按钮 44px 圆形。

### 6.8 阅读交互层（0.6.0）

全部是「不读字时隐形、需要时才出现」的辅助件，不改变 §3 的玻璃层次与 §5 的强调色纪律：

- **标题锚点 `.xm-anchor`**：`h2 / h3` 末尾 0.72em 的 `#`，默认透明、hover / focus-visible 才显形，触屏 0.6 透明度常显；点击先平滑滚到本节（标题对齐 `scroll-margin-top`，避开吸顶头），复制成功时 1.6s 变实心 `--xm-accent-deep` 底 + `✓`（白字），并把 `#id` 写进地址栏；剪贴板被拒仍滚到本节；`aria-label="复制本节链接"`。
- **宽屏目录轨 `.xm-tocrail`**：`≥1440px` 出现在文章页的第二栏（文章页侧栏已隐藏，阅读区 = 正文舱 882 + 栏距 28 + 轨 146 = 1056px；轨宽 `--xm-tocrail-w: 146px`），不画玻璃 pane、无外框无投影：只有一条 1px 竖导轨 + 单行截断的小字条目（active 项左侧 2px `--xm-accent` 竖条 + 淡靛渐隐底），吸顶偏移与 h2 锚点共用 `--xm-header-offset`；标题行右侧有 24px 的双箭头收起按钮（`.xm-tocrail__close`，SVG 双 chevron 图标），点击后 `data-xm-rail="off"` 收起轨道并自动加宽到 1080px（正文 920px）；此宽度下隐藏 FAB 目录按钮，收起或窄屏时回到浮层 TOC。
- **目录轨收起 / 固定**：收起入口只在目录轨标题栏右侧放一个 24px 透明底图标按钮（hover 淡靛底），浮层 TOC 头部的 `.xm-toc__pin`（「固定目录到侧边」）仅在 ≥1440px 且已收起时出现，点击恢复两栏；状态写 `localStorage["xm-rail-mode"]`。
- **光标柔光斑 `.day / .xm-hero__*`**：`::after` 一团 170px 的 `--xm-spot`（深色 20% 靛蓝 / 浅色 12%），只在 `(hover:hover) and (pointer:fine)` 悬停时淡入；**只出现在首页信息流行与 Hero 按钮**，不进入文章正文与归档条目。
- **Hero 视差**：`.xm-hero__stage` 随光标轻转（`rotateY ±8° / rotateX ±5°`），无光标或 reduced-motion 时归零。
- **代码语言签 `.xm-lang`**：等宽 10.5px 大写 + 5px 强调色圆点；普通代码块上内边距留 40px，mac 三点块放在三点右侧（`left: 88px`）。
- **超长代码折叠 `.xm-foldable`**：>22 行默认收到 420px + 底部渐隐，`.xm-fold` 胶囊按钮压在折叠块下缘（「展开全部 ⇄ 收起」）。
- **面包屑 `.xm-crumb`**：标题上方等宽小字 `首页 / YYYY 年 M 月 / 当前标题`，当前项 `aria-current="page"`，窄屏截断为 22ch。
- **复制链接 `.xm-copylink`**：`.postDesc` 末尾的胶囊小按钮，成功态「已复制」1.6s。
- **上下篇 `.xm-postnav`**：两列玻璃卡（对齐 pane 圆角 22），方向签等宽大写 + 标题 2 行截断；只有一侧时单卡居右。
- **月归档列表**：原时间轴圆点与连线已按反馈移除（单月篇数少时圆环悬空、左缩进破坏对齐）；仅保留 `:has(> .entrylistItem)` 时隐藏平台 `.postSeparator`。
- **图注 `.xm-figcap` / 放大角标 `.xm-figzoom`**：仅「整段一张图」的段落居中并附注；角标是 22px 圆形「+」，与灯箱可放大态一致。
- **文末署名 `.xm-postfoot`**：`--xm-text-muted` 等宽小字，强调色小圆点 + 「全文完 · SPATIAL OS」。

## 7. 浅色套「雾白舱」的独立推导

- 画布 `#eaeef6`，三团环境光换成更浅的靛/青/紫（`--xm-bloom-1/2/3`）。
- 玻璃 pane 是白玻璃（86% → 58%），不是灰玻璃：`--xm-pane-edge` 近乎纯白，阴影换成 `rgba(42,56,110,.42)` 的靛蓝淡影。
- 文字 `#0c1020 / #454e66 / #535c74`；`--xm-text-muted` 在雾白各档底色上最差 5.73:1。
- 强调色 `#4f63e6`（图形）/ `#3f52d9`（文字）/ `#3a49c9`（实心底）；`--xm-accent-2` 在浅色反而更深（`#3243c4`），因为它同时承担 hover 文字。
- 灯箱、mac 三点保持深色，不做浅色变体；代码块随模式成套切换（见 §6.3）。

## 8. 动效

| 位置 | 动画 | 时长 / 缓动 |
|---|---|---|
| 页头入场 `xm-rise` | 透明度 + 上移 10px 落定，`backwards` 填充（结束后 `transform` 恢复 `none`，不留合成层） | 480ms / `cubic-bezier(.2,.8,.2,1)` |
| 主体入场 `xm-fade` | 透明度，`backwards` 填充 | 480ms |
| pane hover | `translateY(-2px)` + 影子加深 | 240ms |
| 导航项 / 按钮 / chip | 底色、描边、文字色 | 140ms |
| 进度条 | 宽度随滚动 | 80ms linear |
| 回顶进度环 | `stroke-dashoffset` 跟随 `--xm-scroll-pct` | 80ms linear |
| 光标光斑 / Hero 视差 | 光斑 `opacity` / 舞台 `transform` | `--xm-dur` / `--xm-ease`（rAF 节流） |
| 折叠 / 图注 / 上下篇卡 hover | 底色、描边、`translateY(-2px)` | 240ms |
| `#loading` | 3D 三环 `spin3D`（几何与时序不动） | 3s / 2s / 1s |

- 没有常驻的呼吸动画、漂浮球、旋转光斑：主题是阅读场景，动效只在交互与入场时出现。
- `prefers-reduced-motion: reduce`：全局把动画/过渡压到 0.01ms，并对 `.day`、`.entrylistItem` 的 hover 位移、按钮 active 位移、FAB 过渡单独兜底。

## 9. 这一版明确不做的东西

- 不在阅读区做任何悬浮光斑或渐变文字（会压对比度）；光标光斑只出现在首页信息流行与 Hero 按钮（§6.8）。
- 不用纯 CSS 伪造"精选/置顶"标记（「最新」只由计数器首行自动获得）。
- 不做多层玻璃套娃：pane 内只允许一层浅玻璃。
- 不给大 pane 加 `backdrop-filter`。
- 不用 `!important` 以外的 hack 去改平台 DOM 结构；平台容器的选择器覆盖只改视觉属性。

## 10. 验收清单

- [ ] 桌面页头是三座分开的悬浮玻璃岛（品牌 / 居中导航 / RSS + 主题圆钮），滚动后 `.is-stuck` 描边变亮并垫实色托底，正文不在岛缝间透出叠字；≤900px 页头为 `position: fixed` 实色胶囊（无毛玻璃、吸顶前后外观不变），初始位置与原流式位置逐像素一致。
- [ ] 首页有 Hero 舱；文章列表是一扇整 pane，行序号从 `01` 递增，「最新」只出现在首行标题后；悬停整行变亮、序号块反白。
- [ ] 文章页只有一扇阅读 pane，内部正文居中 780px，无横向滚动；阅读区 882px 居中（≥1440px 带目录轨 1056px；收起目录轨后自动加宽到 1080px / 正文 920px）。
- [ ] 侧栏每个模块独立 pane、间距 18px，内层 `.sidebar-block` 没有第二层边框/阴影/毛玻璃；文章页不显示侧栏（仅首页 / 列表 / 归档有）。
- [ ] 白字只出现在 `--xm-accent-deep`（或 `--xm-bg-elevated` 上的普通文字）上。
- [ ] 深/浅切换（含 `auto` 与手动 `data-theme`）时，页头、侧栏、TOC、FAB、代码块无残留色。
- [ ] `≤640px`：页头两行（品牌+主题钮 / 整宽均分导航，菜单字不裁切），侧栏卡片满宽、日历 7 列等距数字不连字，`#topics` / `.day` 内边距收紧，互动条 2×2。
- [ ] `prefers-reduced-motion`：无位移、无过渡（Hero 视差归零、光斑不显示）。
- [ ] `≥1440px` 文章页两栏（正文舱 + 目录轨）：目录轨吸顶且与浮层 TOC 同步高亮，FAB 目录按钮隐藏；`<1440px` 目录轨不占位；首页与归档仍保留侧栏；点目录轨收起按钮后宽屏回到单栏并自动加宽、FAB 目录按钮恢复，浮层里可再固定回侧边。
- [ ] 文章页有面包屑、复制链接、上下篇（或单侧卡）、「全文完 · SPATIAL OS」；月归档条目满宽排列，与页头 / 侧栏左缘对齐、无左侧圆点缩进，分组标题下无空描述孤线。
- [ ] 长代码默认折叠、按钮可展开 / 收起；代码块有语言签（mac 三点块语言签在三点右侧）。
- [ ] 令牌自检两条通过（见 `tokens.md` §10）。

## 11. 未核实 / 已知取舍

- 变量字体（Inter / JetBrains Mono）走 jsDelivr；CDN 不可达时拉丁字形回落系统无衬线/等宽，中文不受影响（系统黑体），版式会略有字宽差异。
- 文章页底部平台注入的推广位（`#blog_c1.under-post-card`）不在主题隐藏清单内，会以平台原样显示；如需隐藏可在页脚补充 CSS 或反馈给平台。
- 两套模式都是 pane 玻璃舱，只换材质明暗，没有单独的浅色无卡阅读态。
- `--xm-bp-*` 断点令牌仍不被消费（媒体查询条件不支持 `var()`），保留作为文档常量。
- 全页背景固定层在"滚动截长图"工具里会只覆盖首屏高度（`position: fixed` 的固有表现），真实滚动时始终跟随视口。
