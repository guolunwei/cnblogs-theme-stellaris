# 更新日志

本文件记录「星轨 Stellaris」面向使用者的版本变更，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.6.0] - 2026-12-26

阅读交互层：在不改动视觉方向的前提下，补齐 12 项阅读与浏览细节（A1–A4 / B1–B8），全部只作用于交互与辅助信息，正文排版与配色不变。

### 新增

- **A1 标题锚点复制**：`h2 / h3` 末尾追加 `#` 按钮 `.xm-anchor`（默认透明，hover / focus-visible 显现，触屏 0.6 透明度），点击先平滑滚到本节（标题落在吸顶头下方），再复制 `...html#id` 并以 live region 播报「已复制本节链接」；`aria-label="复制本节链接"`，不进 TOC 文本与标题锚文本。
- **A2 回顶进度环**：回顶按钮内叠一圈 50px SVG 进度环 `.xm-ring`（`pathLength=100`，以按钮中心绝对居中），`--xm-scroll-pct` 由 `initScroll` 的 rAF 写入，`stroke-dashoffset: calc(100 - var(--xm-scroll-pct))` 直接兑换为弧长。
- **A3 鼠标聚焦光斑**：仅 `(hover: hover) and (pointer: fine)` 且非 reduced-motion 时，`pointermove` 经 rAF 节流给 `.day`、Hero 浮窗 / 主按钮 / 玻璃胶囊写 `--xm-mx / --xm-my`，`::after` 以 `radial-gradient(circle 170px at ...)` 画一团 `--xm-spot` 柔光（悬停淡入）；归档条目自用 `::before / ::after` 画时间轴，不参与光斑。
- **A4 代码语言签 + 超长代码折叠**：从 `language-*` / `lang-*` 类识别语言并追加 `.xm-lang`（`CSS / Python / JavaScript …`，`aria-hidden`）；mac 三点块让到三点右侧（`left: 88px`），普通块上内边距加到 40px；行数 > 22 的代码块默认折叠到 420px（`.xm-foldable.is-folded`，底部渐隐），后接 `.xm-fold` 胶囊按钮（「展开全部 ⇄ 收起」，`aria-expanded` 与 `aria-label` 同步），收起时把代码块滚回视口。
- **B1 宽屏吸顶目录轨**：`≥1440px` 的文章页在 `#main` 末尾注入 `aside.xm-tocrail`（`--xm-tocrail-w: 146px`，无框无底的页边细目录：1px 竖导轨 + 单行截断小字，active 项 2px 靛蓝竖条 + 淡靛渐隐底，`title` 保留全称），文章页隐藏侧栏后与正文舱组成两栏（`calc(var(--xm-read-w) + 28px + var(--xm-tocrail-w))` = 882 + 28 + 146 = 1056px），`sticky` 吸顶、`max-height` 随视口；标题栏右侧带 24px「»」收起按钮 `.xm-tocrail__close`；与浮层 TOC 共用同一个 `updateSpy()`，同时高亮 `aria-current="location"`，此宽度下隐藏 FAB 目录按钮，缩回窄屏时自动关闭浮层 TOC。
- **B2 面包屑 + 复制链接**：文章页标题前注入 `nav.xm-crumb`（首页 / `YYYY 年 M 月` 归档 / 当前标题 `aria-current="page"`）；`.postDesc` 末尾追加 `button.xm-copylink`「复制链接」，成功变「已复制」1.6s。
- **B3 上下篇玻璃卡**：读取 `#post-date` 年月与路径博客名，`fetch` 当月（及相邻月）`/p/archive/YYYY/M` 列表定位当前篇，在 `.postDesc` 前注入 `nav.xm-postnav` 两张玻璃卡（「← 上一篇」/「下一篇 →」+ 标题），仅一侧存在时单卡居右（`.xm-postnav--next-only`）；结果按 `app + 年月 + 规范化路径` 缓存 30 分钟（`sessionStorage`），请求失败静默不显示。
- **B4 月归档时间轴**：月归档列表隐藏 `.postSeparator`，条目左移 30px，左边 `::before` 空心靛蓝圆点（4px 光环）、相邻条目 `::after` 画竖向连线（`--xm-border-strong` 40% 混色）；≤640px 间距同步收窄。
- **B5 图片图注**：只处理「整段仅一张图」的正文 `<p>`（含 `<a><img></a>`），追加 `p.xm-figure`；`alt` / `title` 非空时在图下渲染 `.xm-figcap`，可放大的图右下加 `.xm-figzoom`「+」角标；正文观测器新增节点时同样处理（幂等）。
- **B6 Hero 鼠标视差**：首页 Hero 3D 舞台在精细指针下随光标轻转（`rotateY ±8° / rotateX ±5°`），`prefers-reduced-motion` 时清空。
- **B7 `/` 聚焦搜索**：非输入状态下按 `/` 聚焦页面上第一个可见搜索框并全选（兼容首页侧栏搜索与平台搜索框），`Esc` 失焦；页面没有搜索框（如 SimpleMemory 未启用搜索模块）时静默不拦截。
- **B8 文末署名**：文章 `.postDesc` 后注入 `.xm-postfoot`：圆点 + 「全文完 · SPATIAL OS」。
- **B9 目录轨收起 / 固定**：目录轨标题栏右侧放 24px 图标按钮 `.xm-tocrail__close`（「»」，`aria-label="收起目录"`）：点击写 `html[data-xm-rail="off"]`，≥1440px 隐藏目录轨、网格回到单栏，阅读舱与正文自动加宽一档（882 → 1080px / 780 → 920px），右下角 FAB 目录按钮恢复并接管焦点；收起后点 FAB 目录按钮打开浮层 TOC，头部 `.xm-toc__pin`（「固定目录到侧边」）仅在 ≥1440px 且已收起时出现，点击恢复两栏（1056px / 780px）并关闭浮层；偏好写 `localStorage["xm-rail-mode"]`，首次渲染前读入避免跳动。不设 `Aa` 按钮、阅读设置弹层与宽度档位。
- **B10 评论编辑器重整**（2026-12-27）：新评论编辑器铺满玻璃舱、只保留外层一道描边，见「变更」。
- **令牌**：`--xm-spot`（深色 `rgba(147,168,255,.20)` / 浅色 `rgba(79,99,230,.12)`，两套浅色块一致）、`--xm-read-w: 882px`、`--xm-read-w-wide: 1080px`（目录轨收起后自动加宽）、`--xm-read-post-w: 780px` / `-wide: 920px`、`--xm-tocrail-w: 146px`。

### 变更

- `src/layout.css`：`#main:has(> .xm-tocrail)` 两栏网格（正文舱 + 目录轨）与 `#main:has(#topics)` 阅读区宽度仅在 ≥1440px 切为 `calc(var(--xm-read-w) + 28px + var(--xm-tocrail-w))`；`html[data-xm-rail="off"]` 时回到单栏并自动加宽到 `--xm-read-w-wide`；`≤1439px` 目录轨 `display: none`。
- 文章页阅读模式（2026-12-27 反馈）：`#home:has(#topics) #sideBar` 隐藏（公告 / 日历 / 常用链接只在首页、列表与归档显示）；`#main:has(#topics)` 单栏 `max-width: var(--xm-read-w)`（882px）居中，≥1440px 加目录轨后 1056px；页头 / 页脚壳宽沿用 `--xm-page-w` 1220px，不再为三栏扩到 1440px；移除 `--xm-page-w-wide`。
- 目录轨按反馈收窄为「页边细目录」（2026-12-27）：去掉玻璃 pane 外框 / 底色 / 投影，轨宽 196 → 146px，条目 12.5 → 11.5px 单行截断（`title` 保留全称）、行距收紧，活动态改左侧 2px 靛蓝竖条。
- 回顶进度环按反馈贴齐按钮（2026-12-27）：`.xm-ring` 54 → 50px，圆环描边内缘正好落在 44px 按钮边缘；再改为 `top/left: 50%` + `margin: -25px` 居中（原 `top/left: -3px` 相对 padding box 偏移，被 1px 边框带歪了 1px）。
- 标题锚点点击反馈（2026-12-27）：点击立即以 `scrollIntoView({ block: "start", behavior: smooth })` 滚到本节（沿用标题 `scroll-margin-top` 避开吸顶头）；复制成功时按钮变实心靛蓝 + `✓` 1.6s，并把 `#id` 写进地址栏（`replaceState`）；复制被浏览器拒绝时同样滚到本节并更新 hash，仅播报复制失败。
- 目录轨可收起（2026-12-27 反馈「目录可以收起，收起后正文自动变宽，不要 Aa 按钮」）：`src/layout.css` 以 `html[data-xm-rail="off"]` 驱动单双栏切换与阅读舱自动加宽（882 → 1080px），移除 `data-xm-read` 宽 / 超宽档与对应令牌；`src/components.css` 新增 `.xm-tocrail__close` / `.xm-toc__pin` 样式（含 reduced-motion 与焦点环），删除 `.xm-readpanel` / `.xm-switch` / `.xm-seg` 弹层；`src/enhance.js` 删除 `initReadSettings()`、`Aa` 按钮与宽度偏好，新增 `setRail()` 处理收起 / 固定与焦点交接。
- 文章页细节巡检修复（2026-12-27「都修复一下」）：
  - 平台 AIGC 标识 `.text-front-icon` 在文章页改为绝对定位放眉标行右端，消除标题首行莫名右缩进 32px 与图标悬在两行间的错位（保留标识不隐藏）。
  - `.xm-postnav` 移到 `.postDesc`（日期 / 阅读 / 收藏 / 举报 / 复制链接）之后、`.xm-postfoot`（全文完）之前，并移动到文末统一排布；当双卡渲染成功时以 `.post:has(> .xm-postnav) #post_next_prev` 隐藏平台原生上下篇文字链，避免两套并存，双卡未渲染时保留原生兜底；阅读胶囊补充日期（`YYYY-M-D · 约 N 分钟阅读`）。
  - `initPostNav()` 向后找「下一篇」的月份上界封顶到当前真实年月，不再请求 `YYYY/未来月` 产生 404；缓存 key 升至 `xm-postnav:v2`。
  - 吸顶顶栏：`.is-stuck` 时各岛背景切 `--xm-pane-deep`，并新增 `#header.is-stuck::before` 毛玻璃托底（`pointer-events: none`），消除正文从三岛缝隙透出叠字。
  - 底部广告与推广清理：`keep.css` 补藏 `#blog_c1 / #blog_c2 / .below-post-card`（黑底广告图与「编辑推荐」推广列表）、`#ad_text_under_commentbox / .ad_text_commentbox` 等。
  - 底部互动按钮组：桌面 `#div_digg` 与 `#green_channel` 紧凑排成一组（隐藏空的直属 `.diggword/.buryword` 节点）；≤640px 推荐 / 反对两枚与上方 2×2 网格同宽严格对齐（清除遗留的 `margin-left`）。
  - 侧栏日历标题统一为「渐变短线 + 日历」；非本月日期混色比例 48% → 62%；浅色 `--xm-text-muted` 由 `#5d6780` 微调到 `#535c74`（小字对比度提升）。
- 屏蔽广告后页脚上方多余分隔线修复（2026-12-31 反馈「这里屏蔽广告后多了一条分隔线」）：`.below-post-card`（编辑推荐内层卡片）与 `.c_ad_block` 隐藏后，外层 `#under_post_card1`（及 `#opt_under_post` / `#under_post_card2`）仍非 `:empty`，命中 `:not(:empty)` 的上下边框 + 内边距，留下 34px 高双平行线空壳。中性化与有内容两组规则改用 `:has(> :not(.below-post-card):not(.c_ad_block))` 互斥判断：外层只剩已隐藏的广告 / 推广子项（或为空、仅空白字符）时 `margin/padding/border` 全归零；外层仍保持 `display: block`，不触发平台 `is(":visible")` 注入探测问题。
- 正文加粗 / 标题与行内代码协调（2026-12-28 反馈「字体加粗这些不是很协调」，选方案 A）：`strong / b` 与正文 `h1–h4` 由 650 / 600 统一为 700（Windows 微软雅黑仅 400/700，原 600/650 让中文顶到 Bold 700 而英文 Inter 停在 600/650，同句中英粗度不一），标题字距由 `-0.02em / -0.01em` 归零；行内代码由蓝字蓝边胶囊改为 500 字重 + `--xm-text` 文字色 + 6% 正文中性色底 / 10% 描边的浅玻璃片，不与加粗抢层级；移除不再消费的 `--xm-code-bg` 令牌。
- 页头头像改真 `<img>` 并触屏停用光标画布（2027-01-01 二次反馈「还是会闪烁，头像位置」）：上一版给伪元素加 `translateZ(0)` 在真机 iPhone 上仍闪，且发现鼠标点击烟花脚本在手机上给全屏盖了一层最高 `z-index` 的 `position: fixed` `<canvas>` 画布。改为：① `initLogo` 在 `XM.logo` 留空时读取 CSS `--xm-brand-mark` 的 URL，预加载成功后写入平台原生 `<img id="blogLogo">`（尺寸圆角与 `::before` 一致，独立合成层）并加 `#blogTitle.xm-logo-ready` 隐藏伪元素，失败保留 `::before` 兜底；② 页脚模板光标特效注入器在命中 `(hover: none), (pointer: coarse)` 时直接跳过（触屏本就只响应 `mousedown`，不损失可见交互）；③ `measureHeader()` 的 `--xm-header-offset` 仅在数值变化时才写 `:root` 内联样式，避免无意义的全树样式失效。
- 手机滑动中头像消失修复（2027-01-01 反馈「导航不晃动了，但是下划进程中头像会消失，不划动又恢复回去」）：顶栏改 `position: fixed` 后，iOS WebKit 在滑动进行中只合成位置不补画非独立合成层的 CSS `background-image`（文字仍在，头像画空，停手补绘恢复）。给 `#blogTitle::before`（品牌岛头像）与 `.xm-hero__ava`（首页站点卡头像）加 `transform: translateZ(0)` + `backface-visibility: hidden` 提升为独立 GPU 合成层，滑动全程直接取缓存纹理绘制；外观不变、零 JS 改动。
- 手机顶栏改 `position: fixed` 根治滑动中抖动（2026-12-31 二次反馈「下滑的时候导航还是抖抖的，不划才正常」）：关掉子岛毛玻璃并让吸顶态样式不变后真机仍在**滑动进行中**抖、停手即恢复，说明是 iOS WebKit 的 sticky 滚动重算问题（`#header` 直接父级 `#home` 带 `overflow-x: clip` 与 `position:relative; z-index:1` 层叠上下文），而非样式过渡。≤900px 顶栏改 `position: fixed` 直接锚定视口（`top:16px; left/right:32px`；≤640px `top:8px; left/right:14px`、`margin-top:0`），`#home` 顶部 `padding-top` 补等额原位高度（66px / 106px），初始位置与原流式逐像素一致、锚点 `--xm-header-offset` 实测值不变；桌面保持 `sticky` 不变。仍为零 JS 改动。
- 月归档圆点与手机吸顶二次防抖（2026-12-31 反馈「归档前面有个圆圈看起来怪别扭的，手机上导航栏还是有点抖」）：① 移除月归档时间轴圆点 `::before`、连线 `::after` 与 30px/22px 左缩进（单月只有 1 篇时连线不画、只剩一个圆环悬在卡片外，且卡片左缘 x=36 与导航/公告 x=14 错位）；同时去掉 `.entrylistDescription` 底线与内距（内部 `.post-list-desc` 仅换行空白，高度 0 但 `:empty` 不匹配，原画出一条 9px 空底线）。② ≤900px 顶栏各岛去掉 `backdrop-filter` 改实色 `--xm-bg-elevated` 底，`#header::before` 托底隐藏，`.is-stuck` 与普通态的背景 / 描边 / 阴影完全一致——消除 iOS Safari 上 sticky 子级毛玻璃逐帧重采样慢半帧抖动，以及滑过 `scrollY=24` 时 `is-stuck` 切换背景跳变、240ms 阴影过渡与 140ms 托底淡入（含 `scrollY` 回弹在阈值附近反复穿越）引起的起步发颤。纯 CSS 改动，不涉及 `stellaris.js`。
- 向下滚动导航栏抖动修复（2026-12-31 反馈「我向下划的时候导航栏抖得厉害」）：三处叠加根因——① `#header` 入场动画 `xm-rise` 用 `fill-mode: both`，结束后在吸顶 `sticky` 元素上永久残留 `transform: matrix(1,0,0,1,0,0)`（非 `none`），使其无法走合成器纯平移，触屏惯性滚动每帧主线程重定位；改为 `backwards`（`#main` 的 `xm-fade` 同步改）。② `body { overflow-x: hidden }` 使 `body` 计算为 `overflow: hidden auto` 成为潜在滚动容器，干扰内部 `sticky` 参照；改为 `overflow-x: clip`（与 `#home` 一致，不建滚动容器）。③ 吸顶后 `#header.is-stuck::before` 的全宽 `backdrop-filter: blur(26px)` 与各子岛自身的 `blur(26px)` 形成嵌套毛玻璃二次采样；托底去掉 `backdrop-filter`，仅用本身 84%–96% 不透明的 `--xm-pane-deep` 遮缝。
- 移动端顶栏、公告与日历布局重做（2026-12-31 反馈「移动端导航、公告和日历组件显示都不好」）：① ≤640px 页头改两行（品牌+主题钮一行，整宽导航胶囊一行 `space-evenly` 均分），不再把「管理」裁成残字，吸顶毛玻璃托底圆角收为 28px；② 压掉平台后置 `mobile-pure.css` 里 `.skin-simplememory #main/#sideBarMain` 的 10px 内边距与 `.forFlow` 横向 10px 外边距（双 ID 选择器提优先级），并修 `#sideBarMain` 在 ≤640px 转纵向 flex 后仍带 `align-items:start` 导致公告/日历按内容宽度缩成 143px 窄卡的问题（改 `align-items:stretch`，卡片满宽 `box-sizing:border-box`）；③ 日历 `table-layout:fixed` 七列等宽、数字 `nowrap` 不连字，标题行内嵌表满宽居中，翻页改小圆片按钮，「今天」改 30px 正圆高亮；④ 无分页链接的空 `.topicListFooter` 隐藏，不再在信息流 pane 底部撑出 42px 空白圆角槽。
- 表格去黑线并重做斑马纹（2026-12-28 反馈「表格里面的黑色线条感觉有些突兀…加上斑马纹理」，选方案 A）：表头底边线由不透明的 `--xm-border-strong`（浅色 `#737b90` 看着像黑线）改为 20% 主色细线 + 8% 主色柔色表头底；偶数行加 3.5% 主色斑马纹，行间横线降为 65% `--xm-border`；单元格 padding 增至 `12px 16px`（≤640px `10px 12px`）；hover 改为高亮到 `td`（`--xm-accent-soft`）以盖住斑马色；外框圆角 16 移到 `.xm-table-wrap` 上，窄屏横滑不带走描边；所有单元格规则限定 `table:not(.hljs-ln)`，不污染代码行号表。
- 「推荐」按钮不再未点就高亮（2026-12-28 反馈「这个推荐为什么要特别显示」选方案 A）：`#div_digg .diggit` 去掉常驻 `--xm-accent-soft` / `--xm-accent` 蓝边浅蓝底，与 `.buryit` 统一为 `--xm-text-secondary` + `--xm-surface` 灰边胶囊；仅真正投票后（`.diggit_on` / `.buryit_on`，含 hover）显示 `--xm-accent-deep` 深蓝底 + `--xm-accent-contrast` 白字。hover 预览态不变。
- 日历「今天」数字看不清（2026-12-27 反馈）：当天有归档时 `td.CalTodayDay` 内是 `<a><u>27</u></a>`，被通用规则 `#blogCalendar td a` 染成 `--xm-accent-text`（浅蓝）叠在 `--xm-accent-deep` 深蓝底上，且带下划线。追加 `td.CalToday / td.CalTodayDay` 下 `a`（含 `:hover`）`color: var(--xm-accent-contrast)`（白字 ≥6.6:1）与 `u { text-decoration: none }`。
- 评论编辑器外框变柔（2026-12-27 反馈「不用实线，外面更柔和」）：`#comment_form_container .comment_textarea` 的描边由 `--xm-border-strong`（1px 实线深灰）改为 `--xm-border`（与玻璃舱外框同一档 10% 透明细线）+ `inset 0 1px 2px var(--xm-border)` 轻内阴影，聚焦仍换 `--xm-accent` 描边 + 4px `--xm-accent-soft` 光圈。
- 评论编辑器样式（2026-12-27 反馈「评论框怪怪的」）：平台 `.comment_textarea` 写死 `width: 600px`，在千像素阅读舱里只占左半条，且内层 `textarea` 吃进主题的 16px 圆角与聚焦光圈，叠出双层边。改为 `#comment_form_container .comment_textarea { width: 100%; max-width: none }`，统一用 `--xm-bg-elevated` 底、`--xm-border-strong` 描边与 `--xm-r-input` 圆角；`#tbCommentBody` 去掉边框 / 圆角 / 阴影，聚焦由外框 `:focus-within` 换 `--xm-accent` 边 + 4px `--xm-accent-soft` 光圈表达；`#commentform_title` 去掉平台 gif，改靛蓝圆点 + `--xm-font-sans` 标题与 VIP 小胶囊链；工具栏图标 `.comment_svg` 继承文字色（`--xm-text-muted` → hover `--xm-accent-text`），底部「自动补全」与 `#commentbox_opt` 间距对齐，≤640px 工具栏两行左对齐。
- `src/components.css` 追加 §18「阅读交互层」（约 500 行），并在 §16 reduced-motion 块追加：Hero 舞台 `transform: none`、光斑 `::after` 不再显示、折叠 / 目录轨 / 上下篇卡过渡归零、上下篇卡 hover 不位移。
- `src/enhance.js`：`headingText()` 排除 `.xm-anchor`；TOC 与目录轨共用 `updateSpy()`；live region 改为惰性共享 `statusNode()`；新增 12 个 `guard()` 初始化器，任一失败不影响其余组件。
- 文档：`README.md`（特性与体积）、`docs/visual-spec.md` §6.8 / §8 / §10、`docs/tokens.md`、`docs/components.md`、`docs/configuration.md`（键盘快捷键）、`docs/qa-checklist.md`（A37–A47）。

### 修复

- **首页横向溢出**（2026-12-27 全面审计）：Hero 轨道环（`.xm-hero__orb::after` 3D 变换外扩）与 `.xm-hero__widget` 越出场景右缘，360–1280px 宽度下把文档 `scrollWidth` 撑大 12–51px 出现横向滚动条；`src/layout.css` 给 `#home` 加 `overflow-x: clip`（不建滚动容器，sticky 顶栏不受影响），360–1600px 均为 0。
- **移动端导航裁切**：≤760px 导航横向滚动溢出时玻璃胶囊右端被硬切且无提示；`src/enhance.js` 的 `initNav()` 在 `#navigator.scrollWidth > clientWidth` 时加 `.is-overflowing`、滚到最右加 `.is-scroll-end`，`src/layout.css` 据此给右缘 20px 渐隐 `mask-image`。
- **上下篇跨月探测**：`initPostNav()` 原只探相邻 1 个月，404 即止且空结果不缓存；改为把 404 当空月、向首 / 末篇方向最多扫 6 个月命中最近一篇，并把「两侧都没有」写入 `sessionStorage`（`empty:true`，30 分钟）避免重复请求。
- **回归套件失真**：`cdp-p4-verify.js` 修正过时的阅读时长断言（改在 `.post` 内查、正文之前）与 Esc 断言（改用 CDP `Input.dispatchKeyEvent` 真实按键，查 `dialog.open === false` 与 body 解锁），新增 390px 无横向溢出断言；`cdp-p4-verify.js` / `cdp-p4-fixcheck.js` 按失败数返回非零退出码，不再恒为 0；`cdp-verify.js` 增加桌面 / 390px 溢出断言与失败退出码。
- **文档体积校正**：README 精简版 CSS 96 → 99 KB；`configuration.md` / `deployment.md` 的 `stellaris.js` 65 → 92 KB；`deployment.md` 页脚 58 → 80 KB；`tests/README.md` 校准结果文件与断言套件说明。
- **平台「目录导航」弹窗错位叠在顶栏**（2026-12-27 反馈「目录导航都错位了」）：平台 `tocManager` 生成的 `.cnblogs-toc-button` 被主题 `display:none` 隐藏后仍绑定弹层点击，触发时 tippy 弹层锚定到不可见按钮的 `(0,0)` 矩形（且背景透明），左上角叠在顶栏头像 / 博客名上、列表文字向左溢出。改为整套停用平台目录：`enhance.js` 新增 `disablePlatformToc()`（置 `tocManager.enabled = false`、销毁 `popup` / `pinnedNavigator`、移除按钮与浮层节点并做 `tocready` / `load` / 延迟复查），`components.css` §14 同步 `display: none !important` 兜底；只保留主题目录轨与浮层目录。
- **主按钮顶高光像错位**（2026-12-27 反馈「好文要顶按钮不贴合」）：实心胶囊主按钮的 `inset 0 1px 0 var(--xm-highlight)` 在浅色主题下是 95% 不透明的 1px 白线，沿 999px 全圆胶囊上半弧走，看上去像内层胶囊错位。删除 `#green_channel_digg`、`.xm-hero__cta`（含 hover）与 `.xm-btn / .comment_btn / input[type="submit"] / button.xm-primary` 的内高光，只保留外发光；`--xm-highlight` 仅剩 Hero 轨道球高光点使用。

### 移除

- 仓库整理（2026-12-27）：`dist/` 收敛为 5 个实际交付文件（`custom.paste.css`、`page-begin.paste.html`、`page-end.paste.html`、`page-end.cdn.paste.html`、`stellaris.js`），删除配置快照、单行压缩与无消费者的非粘贴可读副本（`config.paste.html`、`custom.min.css`、`custom.css`、`page-begin.html`、`page-end.html`、`page-end.cdn.html`）；`custom.paste.css` 与 `page-begin.paste.html` 字节不变。
- 测试收敛为 3 个纯断言套件并语义化命名：`cdp-home-verify.js`（原 `cdp-verify.js`）、`cdp-post-verify.js`（原 `cdp-p4-verify.js`）、`cdp-fixture-verify.js`（原 `cdp-p4-fixcheck.js`）；删除无断言、恒以 0 退出的诊断探针 `cdp-header.js` / `cdp-p0-verify.js` 与无人读取的 `*-result.json` 落盘。
- `src/adapter.js` 删除 7 组无消费方的选择器键（`sideBar` / `tagCloud` / `archiveMonthItems` / `archiveDayTitles` / `hljsLineTable` / `tocButton` / `tagList`），只保留 `enhance.js` 实际调用的 14 键（运行时行为完全等价）。

### 已知取舍

- Hero 视差与鼠标光斑只在精细指针设备触发；触屏与 reduced-motion 保持静态。
- 上下篇依赖平台月归档列表的顺序推断，首 / 末篇会向前 / 后最多探测 6 个月归档（404 按空月跳过），相邻月份请求可能较多；平台改版或归档页结构变化时该组件静默隐藏。
- `/` 快捷键只在页面存在可见搜索输入框时生效，不新建搜索框。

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

- Hero 左列的最新文章元信息胶囊行（日期 / 阅读 / `SPATIAL OS`）：与右侧浮窗和列表首行重复，且把文章数据混进站点简介区；Hero 止于主按钮与「浏览归档」。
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
