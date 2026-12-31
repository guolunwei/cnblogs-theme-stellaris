# Components · 组件契约（shadcn 三层）

> 星轨 Stellaris 的组件不引入任何框架 / 运行时依赖。它借用 shadcn 的
> **token → variant → composition** 三层分工，把「平台不可改的 DOM」与「主题可注入的节点」划清边界。
> 设计令牌见 `docs/tokens.md`；验收断言见 `docs/qa-checklist.md`。

## 0. Contract & conventions

- **DOM ownership（结构不可改）**：博客园 SimpleMemory 的平台容器只挂样式，不改层级、不伪造属性或数据。
  主题注入节点由 `src/enhance.js` 生成、`document.body` 直属，契约归我们。
- **state（状态单一真源）**：状态一律用 `.is-*` 类（`.is-current / .is-active / .is-visible /
  .is-stuck / .is-done / .is-broken / .is-loading / .is-logo-loading`）配合原生
  `[hidden] / [disabled] / [aria-current] / [aria-expanded] / :hover / :focus-visible`。
  `enhance.js` 已按此写入，**禁止双写** `data-xm-*` 状态，否则会状态漂移。
- **隐藏态**：一律 `hidden` 属性 + `[hidden]{display:none}`，真正移出 Tab 序列与无障碍树；
  **禁止 `opacity:0` 假隐藏**。例外：`.xm-copy` 的 `opacity:0` 是「显现过渡起始态」，
  但必须同时 `pointer-events:none`，避免「看不见却能点」的幽灵热区。
- **a11y**：可交互注入节点有固定 `aria-label`（复制按钮 `aria-label="复制代码"` 永不修改，防双播）；
  播报走独立 `role=status / aria-live=polite / aria-atomic=true` 节点；灯箱用原生
  `<dialog>.showModal()`（背景自动 inert、焦点陷阱、`aria-modal="true"`）；正文提供最小版
  skip link / `role=main` landmark；估算型信息（阅读时长）`aria-hidden="true"`。
- **reduced-motion**：新增动效必须在 `components.css` §16 **局部兜底块追加终态**
  （`opacity:1; transform:none; transition:none`），**不改** §10 全局
  `prefers-reduced-motion` 规则，避免把整站动效一刀切。
- 动效只用 `--xm-dur-* / --xm-ease`；圆角 / 间距 / 字级只用现有 token；`z-index` 只用 `--xm-z-*`。
  过渡只允许颜色 / 透明度与 pane 级 `transform / box-shadow`（玻璃 pane hover 抬升 2px、按钮投影加深）；其余属性不做补间。

## 1. Token layer（L1）

唯一真源是 `src/tokens.css`。色 / 字 / 间距 / 圆角 / 描边 / 动效 / 层级 / 断点 / 布局全在那里；
语义层（`base/layout/components.css`）不得出现色值字面量，只允许 `var(--xm-*)` 与令牌派生。
五层 CSS 顺序固定 `keep → tokens → base → layout → components`。详见 `docs/tokens.md`。

## 2. Variant layer（L2）

**当前状态：预留，尚未消费。** 这一点必须写明，避免下一个人以为改了属性就会变样式：

`src/` 全仓只有两个 `data-xm-*` 真正被读取，且都只是**幂等标记**（防止重复初始化），不是变体：

| 属性 | 位置 | 作用 |
|---|---|---|
| `data-xm-toc` | `enhance.js` | 标记标题已注入过锚点，避免重复插入 |
| `data-xm-zoom` | `enhance.js` | 标记图片已接管点击放大，避免重复绑定 |

下面这套变体字典是**设计意图，不是已实现能力**——`base/layout/components.css` 里没有任何
`[data-xm-variant]` 之类的选择器。要启用它，必须先写消费方，不能只挂属性：

| 属性 | 取值 | 职责 |
|---|---|---|
| `data-xm-c` | 组件身份 | 标识组件 |
| `data-xm-variant` | `default \| flat \| bare \| outlined` | 形态分支 |
| `data-xm-size` | `sm \| md \| lg` | 尺寸分支 |
| `data-xm-tone` | `neutral \| accent \| soft \| success` | 色调分支（**没有 `warm`**：全站只有一个强调色系） |
| `data-xm-density` | `comfortable \| compact` | 密度分支 |

**关键约束**：平台 DOM 不可改结构，`data-xm-*` 变体只能挂在主题注入节点上；平台容器只用
既有 ID/class + `:has()` + 原生属性挂载样式，不伪造属性或数据（不为样式 invented 一个属性）。

> 如果某个组件确实需要第二形态，优先考虑「再写一条组件级 CSS 规则」而不是启动这套字典——
> 一个只有声明、没有消费方的变体层，与空挂的 CSS 变量是同一种债。

## 3. Composition layer（L3）

### 3.1 两类 DOM 契约

- **(A) 平台容器**：只挂样式、不改结构。见 §5。
- **(B) 主题注入节点**（契约归我们；浮层类 `document.body` 直属，附属信息类就地挂在平台容器内）：
  `.xm-progress`、`.xm-fab`、`.xm-fab__btn`、`.xm-toc*`、`.xm-copy`、`.xm-code-ln`、
  `.xm-lightbox`（原生 `<dialog>`）、`.xm-readmeta`、`.xm-sr-only`、
  `.xm-skip` / `#xm-main`（skip link / landmark）。
  另有 `.xm-more`（首页「阅读全文」，由 `.c_b_p_desc_readmore` 克隆而来）、
  `.xm-table-wrap`（正文表格横向滚动壳）、`.xm-empty`（空侧栏模块标记）、
  `.xm-hero`（首页 Hero，挂 `#main` 首位）——都**包裹 / 标记 / 依附平台已有节点**，不新建语义内容。
  0.6.0 阅读交互层就地注入：标题内 `.xm-anchor`、代码块内 `.xm-lang` 与块后 `.xm-fold`、
  列表标题前 `.xm-crumb`、`.postDesc` 末尾 `.xm-copylink`、`.postDesc` 后且 `.xm-postfoot` 前 `.xm-postnav`、
  `.postDesc` 后 `.xm-postfoot`、`#main` 末尾 `.xm-tocrail`（头部含 `.xm-tocrail__close`）、浮层 TOC 头部的 `.xm-toc__pin`、单图段落内 `.xm-figcap` / `.xm-figzoom`。

### 3.2 组合规则

1. 覆盖层 / 悬浮件（progress / fab / toc 浮层 / lightbox / skip link / sr-only live）插入 `document.body`，
   **不得插入 `#sideBar`**；阅读附属件（锚点、面包屑、上下篇、署名、图注、目录轨）按语义就地挂在
   平台容器或标题 / 代码块旁，不搬动平台原有节点。
2. `.xm-fab` 子节点顺序固定 **目录 → 主题 → 回顶**；目录按钮仅在有标题且 `features.toc` 开启时存在。
3. `pre` 内 `.xm-code-ln` 与原生 `table.hljs-ln` **互斥**：有原生行号表时禁止 flex、隐藏自实现 gutter。
4. 隐藏态一律 `hidden` 属性 + `[hidden]{display:none}`。
5. `#loading` 与 `keep.css` 不参与组合契约（节点与动画结构冻结；仅 loading 配色经 `--xm-loader-*` 接主题令牌）。

### 3.3 配置开关（`window.XM.features.*`）

`toc / copy / lineNumbers / lightbox / readingTime / progress / metaText` 七个键，默认全 `true`；
显式 `false` 时**组件 DOM 完全不出现（不是 hidden）、专属监听不注册**，其余组件 DOM 不受影响。
0.6.0 的阅读交互层（锚点、目录轨、折叠、图注、上下篇、署名、光斑、`/` 快捷键）不新增开关，
缺 DOM / 缺能力时各自静默降级；目录轨与浮层 TOC 同受 `features.toc` 约束。
共享监听（scroll / Esc 分发器）仍存在但内部判空。缺失 DOM 时的静默降级矩阵见
`docs/qa-checklist.md` §3.1。配置归一化是纯函数，**不写回 `window.XM`**。

| # | 组件 | DOM | 状态 | 变体 | 无障碍 | 依赖 token |
|---|---|---|---|---|---|---|
| 1 | 首页 Hero 舱 `.xm-hero` + 信息流行 `.day` | 脚本注入 `.xm-hero`（站点名 / 副标题 / 最新篇标题 / 浮窗场景拼装，纯文本节点）；平台 `.day` + `.dayTitle/.postTitle/.postCon/.postDesc`；`.xm-more` 行内隐藏 | Hero：眉标胶囊 + 渐变站名 + 主按钮 `--xm-cta-bg` + 3D 浮窗场景（`--xm-orb-core` / `--xm-shadow-float`）；整组文章是一扇 pane（`#mainContent .forFlow:has(> .day)`，顶部高光细线，无 `backdrop-filter`），每篇是 `46px 1fr` 行：左列 38px 序号块（`counter-increment: xm-post`，`--xm-tile-hover-bg` 悬停反白），右列标题 / 1 行摘要 / 元信息；首行标题 `::after` 生成「最新」签；行悬停 `--xm-surface-active` + `--xm-shadow-row` + `translateY(-1px)` | 无（平台容器） | 语义由平台提供；Hero 装饰场景 `aria-hidden`，日期链接视觉隐藏但保留可读；`.xm-more` 在列表隐藏，标题即入口 | `--xm-pane/-pane-blur/-pane-edge/-shadow-pane/-shadow-float/-shadow-row/-orb-core/-orb-shadow/-cta-bg/-cta-fg/-cta-glow/-teal/-tile-hover-bg/-tile-hover-fg/-accent-soft/-highlight/-r-card/-r-chip、`--xm-code-block-bg/-fg/-border`、`--xm-shadow-code`、`--xm-code-keyword/-number/-string` |
| 2 | 正文 `#cnblogs_post_body` | 平台容器 + 注入 `.xm-readmeta`、landmark 锚点；`#topics` 内层拍平 | `#topics` 是整页阅读 pane（`--xm-pane` + `--xm-shadow-pane`，`padding: 36px 38px 38px`，内部 `.post` 居中 780px，深浅一致）；标题上 `ARTICLE · 文章` 眉标、下缘 56×4 `--xm-spectrum` 刻度；`h2` 左 4px `--xm-accent` 竖标、`h3` 行首 7px `--xm-accent-2` 圆点；链接 `:hover` 换色 | 无 | 标题 `scroll-margin-top`；skip link 目标 `#xm-main`（`tabindex=-1`, `role=main`） | 字体 / 字级 / 行高 / 间距 / 全表色值 |
| 3 | 代码块 `pre + .xm-copy + .xm-code-ln` | 平台 `pre`；注入 `<button class=xm-copy>` 与行号槽；mac 三点走平台 `--mac-style-color-*` | `.is-done`；`:hover`/`:focus-within`/触屏常显显现按钮 | 无 | 按钮固定 `aria-label="复制代码"`；播报走唯一 `#xm-copy-status`；行号槽 `aria-hidden=true` + `user-select:none` 且不进复制文本 | `--xm-code-block-bg/fg/-border`、`--xm-shadow-code`、`--xm-code-copy-*`、`--xm-code-dot-1/2/3`、`--xm-code-ln-fg`、`--xm-code-comment/-keyword/-tag/-literal/-string/-builtin/-number/-func`、`--xm-r-code` |
| 4 | 引用 `blockquote` | 平台 `blockquote` | 无（静态：`--xm-surface` 底 + `--xm-border` 细边 + 左 3px `--xm-accent` 竖边，圆角 `4px 18px 18px 4px`，**不做 hover 动效**） | 无 | 纯排版，无交互 | `--xm-accent/-surface/-border/-text-secondary/-r-card` |
| 5 | 表格 `table` | 平台 `table` + 注入 `.xm-table-wrap`（横向滚动壳） | `tbody tr:hover`（`:not(.hljs-ln)`） | 外框圆角 16 在 `.xm-table-wrap` 上，浅主色表头 + 细底线、偶数行 3.5% 主色斑马纹、hover 到单元格 | 语义表格由平台提供；`≤640px` `min-width:460px` 走壳内滚动 | `--xm-bg-elevated/-border/-accent/-accent-soft/-fs-small` |
| 6 | TOC `.xm-toc` | 注入节点：面板 / 头部（标题 + `.xm-toc__tools`：`.xm-toc__pin` + `.xm-toc__toggle`）/ 可滚动 body / 列表 | `[hidden]` 折叠；`[aria-current=location]` 唯一高亮；`.is-active`；按钮 `[aria-expanded]`；`.xm-toc__pin` 只在 `≥1440px` 且 `html[data-xm-rail="off"]` 时显示，点击固定回侧边目录轨并关闭浮层 | 无 | `role=region` + `aria-label`；`[hidden]` 真隐藏移出 Tab 序列；`updateSpy()` 在 `!tocOpen` return（产品决策，保留） | `--xm-pane-deep/-pane-blur/-border/-border-strong/-shadow-popover/-accent-soft/-r-card/-fs-*` |
| 7 | FAB `.xm-fab__btn` | 注入 `<button>` ×3（目录 / 主题 / 回顶） | 44px 圆形按钮（`--xm-bg-elevated` + `--xm-shadow-popover`）；`.is-visible` 淡入 + 位移归零；`[hidden]`；`:hover` 换 `--xm-accent-text` + `--xm-accent-soft` 底 | 无 | 隐藏态移出 Tab 序列；`title`/`aria-label` 齐全 | `--xm-bg-elevated/-border-strong/-shadow-popover/-accent-soft/-accent-text/-z-fab/-dur-*` |
| 8 | 主题切换 `.xm-fab__btn--theme` | 注入按钮；`aria-describedby` 指向 `#xm-theme-desc`；独立 live 节点 | `dataset.mode`（`auto/dark/light`）；无 `aria-pressed`/`role=switch` | 图标按 mode（非 effectiveMode）取 | 动态 accessible name 描述「点下去会变成什么」；auto 态不加小圆点 | `--xm-accent/-text-secondary/-dur-*` |
| 9 | 灯箱 `.xm-lightbox` | **原生 `<dialog>`** + `showModal()`；内含可见关闭按钮与 `<img>` | `[open]` 配对显示；`close` 事件统一清理并回焦 `lastTrigger` | 无 showModal 时降级并显式 `aria-modal="false"` | `:modal` 焦点陷阱；裸图 `tabindex=0`/`role=button`/`aria-label`；只处理未被 `<a>` 包裹的图，绝不 `preventDefault` 吞链接 | `--xm-lightbox-scrim/-border-strong/-shadow-popover/-r-button/-r-input/-z-toast/-s8` |
| 10 | 阅读时长 `.xm-readmeta` | 注入 `<div>`（胶囊读数签）；列表页则就地追加进 `.dayTitle`（`.xm-readmeta--inline`） | 无 | 无 | `aria-hidden="true"`（估算值不播报） | `--xm-surface/-border/-accent/-r-chip/-font-mono/-fs-caption/-text-muted` |
| 11 | 导航 `#navList a.menu` | 平台 `a.menu`，无伪元素装饰 | `.is-current`（JS 按路径匹配）；`#navigator` 溢出时 `.is-overflowing`、滚到最右 `.is-scroll-end`（溢出时右缘渐隐提示；≤640px 页头两行、导航整宽 `space-evenly` 均分不裁字） | `#navList` 是分段胶囊（`--xm-surface` 底 + 细边）；项为全圆胶囊；当前项 `--xm-surface-active` 亮面 + `--xm-text` + `--xm-shadow-nav-active` | 导航项为胶囊；**无下划线、无轨道段**，状态只由底 + 字色 + 内高光表达 | `--xm-text(-secondary)/-surface(-hover/-active)/-shadow-nav-active/-r-button/-dur-*` |
| 12 | 侧栏模块 `.newsItem` | 平台 `.newsItem` + `.catListTitle`；每个模块独立悬浮 pane（`.newsItem / .sidebar-block / #blog-calendar / #sidebar_categories`）；外层 `#leftcontentcontainer / #blog-sidecolumn` 透明 flex 列，`gap: 18px`；`#sidebar_categories` 内嵌的 `.sidebar-block`（如 `#sidebar_postarchive`）拍平为纯排版容器 | `li a:hover` 换色 | 无 | 纯排版；`.catListTitle` 等宽 10.5px / `0.16em` / `uppercase` / muted，`::before` 14×2 渐变短线；空模块由 `.xm-empty` 隐藏；文章页 `#home:has(#topics) #sideBar` 整体不显示，仅首页 / 列表 / 归档出现 | `--xm-pane/-pane-edge/-shadow-pane/-pane-blur/-accent/-accent-2/-r-card/-fs-caption` |
| 13 | 标签云 `.catListTag a` / `.xm-chip` | 平台 `a`；等权浅玻璃胶囊（`--xm-surface` + `--xm-border`） | `:hover` 换 `--xm-accent-text` / `--xm-accent-soft`，描边 `--xm-accent` | 无（**不做权重分级、不用 `:nth-child` 伪造热门**） | 可聚焦链接，语义由平台提供 | `--xm-border/-accent/-accent-soft/-accent-text/-surface/-r-chip/-fs-small` |
| 14 | 归档 `.entrylist*` | 平台两套结构并列：月归档 `.entrylistItem`（每篇一扇 pane）/ 日归档·首页 `.day` | `:hover` 换 `--xm-pane-edge`、`translateY(-2px)`、`--xm-shadow-pane-hover`（月归档） | 无 | 标题无装饰节点；`entrylistItemPostDesc` 与首页 `.postDesc` 同字阶 | `--xm-pane/-pane-edge/-shadow-pane(-hover)/-border/-text-muted/-fs-caption/-r-card` |
| 15 | 按钮 / 表单 / 评论 / 分页 | 平台 `button, input, textarea, .feedbackItem, #comment_form_container, #nav_next_page a`；评论编辑器 `.comment_textarea / #tbCommentBody / .commentbox_title_right / .comment_icon / .comment_option` 另行铺满与去双边框 | `:hover/:focus-visible/:active`；主按钮（`.xm-btn / .comment_btn / input[type=submit] / #green_channel_digg`）实心 `--xm-accent-deep` + 白字、全圆胶囊；ghost 与分页胶囊化 | 无 | 统一 `:focus-visible` 焦点环；表单 `:focus` 换边框色 + 4px `--xm-accent-soft` 光圈 | `--xm-accent-deep/-accent-contrast/-accent-line/-accent-soft/-r-button/-r-input/-border-strong/-fs-small` |
| 16 | 进度条 / sr-only / 页头品牌装饰 | `.xm-progress`（注入 3px `--xm-spectrum` 条）、`.xm-sr-only`（注入）、`#blogTitle::before` 个人头像品牌标（`--xm-brand-mark` 为头像图，`--xm-brand-shadow`） | 进度条宽度随滚动；装饰静态、无动效 | 无 | 进度条 `aria-hidden=true`；sr-only 用于 live 播报；装饰不占布局尺寸、不参与 reduced-motion | `--xm-spectrum/-brand-mark/-brand-shadow/-z-toast` |
| 17 | 标题锚点 `.xm-anchor` | `h2 / h3` 末尾 `<button>`（`#`，`title` / `aria-label="复制本节链接"`） | 默认透明，`:hover / :focus-visible` 显形；触屏常显 0.6；点击即 `scrollIntoView({ block: "start", behavior: smooth, 受 scroll-margin-top 约束 })` 滚到本节；复制成功 `.is-done` + `✓` 1.6s 后还原 `#`，`history.replaceState` 写入 `#id`；失败仍已滚到本节并更新 hash | 无 | 按钮有固定 `aria-label`；复制走 `announce("已复制本节链接")`；不进入 `headingText()` 与 TOC 文本 | `--xm-accent-deep/-accent-contrast/-accent-soft/-r-chip/-fs-small` |
| 18 | 宽屏目录轨 `.xm-tocrail` | `#main` 末尾 `<aside aria-label="文章目录">` + `.xm-tocrail__head`（标题 + `button.xm-tocrail__close[aria-label="收起目录"]`）+ `ol > li > a.xm-tocrail__link` | `≥1440px` 显示；文章页隐藏侧栏后与正文舱组成两栏（阅读区 `calc(var(--xm-read-w) + 28px + var(--xm-tocrail-w))` = 1056px）；点收起写 `html[data-xm-rail="off"]` → 隐藏轨道、单栏自动加宽到 1080px（正文 920px）、FAB 目录按钮恢复；活动项 `[aria-current="location"]` + `.is-active`；窄屏 `display:none` | 无 | 与浮层 TOC 共用 `updateSpy()`，同一时刻只有一组高亮；无标题时不注入；收起后焦点交给 FAB 目录按钮 | `--xm-read-w/-read-w-wide/-tocrail-w/-border/-bw/-text-muted/-accent/-accent-soft/-accent-text` |
| 19 | 上下篇 `.xm-postnav` | `.postDesc` 后、`.xm-postfoot` 前 `<nav aria-label="相邻文章">`（存在时隐藏原生 `#post_next_prev`），两张 `a.xm-postnav__card--prev/--next` | 仅一侧时 `.xm-postnav--next-only` 单卡居右；`sessionStorage` 缓存 30 分钟 | 无 | 方向文字「← 上一篇 / 下一篇 →」+ 标题文本；无相邻页时不注入 | `--xm-pane/-pane-edge/-shadow-pane/-r-card/-accent-text/-text-muted` |
| 20 | 面包屑 `.xm-crumb` + 复制链接 `.xm-copylink` + 署名 `.xm-postfoot` | `.postTitle` 前 `nav.xm-crumb > ol`；`.postDesc` 末尾 `button`；`.postDesc` 后 `div.xm-postfoot` | 复制链接成功「已复制」+ `.is-done` 1.6s | 无 | 当前项 `aria-current="page"`；复制按钮 `aria-label="复制文章链接"`，成功 `announce` | `--xm-text-muted/-accent-text/-accent-soft/-r-chip/-surface` |
| 21 | 代码语言签 + 折叠 `.xm-lang` / `.xm-fold` | `pre` 内 `span.xm-lang[aria-hidden]`（`pre.xm-has-lang`）；>22 行 `pre.xm-foldable.is-folded` + 后插 `button.xm-fold` | 折叠态 `max-height:420px` + 底部渐隐；按钮「展开全部 ⇄ 收起」，`aria-expanded` 同步 | 无 | 语言签 `aria-hidden`；按钮 `aria-label="展开全部代码 / 收起代码"`；折叠后重开把 `pre` 滚回视口 | `--xm-code-ln-fg/-code-comment/-surface/-border-strong/-accent-text/-r-chip` |
| 22 | 图片图注 `.xm-figcap` / `.xm-figzoom` | 仅「整段一张图」的 `<p>` 加 `.xm-figure`；追加 `span.xm-figcap` 与 `span.xm-figzoom[aria-hidden]` | 静态；内容观测器回调幂等重扫 | 无 | 图注文本取自 `alt / title`；角标仅装饰 | `--xm-text-muted/-fs-caption/-accent/-bg-elevated` |
| 24 | 目录轨收起 / 固定 `.xm-tocrail__close` / `.xm-toc__pin` | 目录轨头部 `button.xm-tocrail__close`（`aria-label="收起目录"`）；浮层 TOC 头部 `button.xm-toc__pin`（`aria-label="固定目录到侧边"`） | 收起写 `html[data-xm-rail="off"]`，固定移除该属性；`localStorage["xm-rail-mode"]` 存 `on` / `off` 并在首帧前读入 | 无 | 无目录轨时不注入收起按钮；固定按钮只在 ≥1440px 且已收起时可用；操作后焦点交给 FAB 目录按钮 / 目录轨收起按钮 | `--xm-text-muted/-accent/-accent-soft/-accent-text/-border-strong/-surface/-dur-fast/-ease` |
| 23 | 光标光斑 / Hero 视差 | 无新增节点；`.day / .xm-hero__win/__cta/__ghost` 的 `::after`；`.xm-hero__stage` 内联 `transform` | `--xm-mx / --xm-my` 由 rAF 节流写入；光斑 hover 淡入；视差 ±8° / ±5° | 无 | 纯装饰，不承载信息；仅 `(hover:hover) and (pointer:fine)` 且非 reduced-motion 生效 | `--xm-spot/-dur/-ease` |

### 4.1 值得固化的既有裁决

- **玻璃 pane hover 轻抬**：`.day` 与月归档 `.entrylistItem` 用 `translateY(-2px)` + `--xm-shadow-pane-hover`；按钮 / 标签 / 导航只换底色、描边或文字色，不做位移。
- 导航项为胶囊，外层是分段胶囊；当前项用 `--xm-surface-active` 亮面底 + `--xm-text` + `--xm-shadow-nav-active`，**不用下划线**；状态只由一处表达。
- 侧栏每个模块是独立悬浮 pane（`gap: 18px`），外层容器透明；模块标题前是 14×2 渐变短线。
- 一扇 pane 内只允许再嵌一层「浅玻璃」（`--xm-surface`）；不允许 pane 套 pane。
- 大容器（`.day` / `#topics` / `.entrylistItem`）不挂 `backdrop-filter`，只给页头、侧栏模块与 TOC。
- 标签云等权 chip，不做权重分级、不用 `:nth-child` 伪造热门。
- 归档：月归档每篇一扇 pane，日归档复用 `.day`；两套结构并列，不互相套卡。
- 主题切换：图标按 `mode`（非 `effectiveMode`）取，auto 态不加小圆点 / 环，
  `title`/`aria-label` 描述「点下去会变成什么」。
- 阅读时长 `aria-hidden=true`（估算值不播报）；列表页追加进 `.dayTitle`、文章页独立成胶囊，
  两条路径共用同一个 `readingMinutes()` 估算函数，不重复实现。
- `.xm-copy` 是 `<button type=button>`；行号槽 `aria-hidden=true` + `user-select:none` 且不进复制文本。
- 键盘快捷键只有一个：`/` 在非输入状态下聚焦页面上第一个可见搜索框并全选，`Esc` 失焦；页面没有搜索框时
  不拦截按键、不新建搜索框。
- `.entrylistItem` **不参与**光标光斑（光斑的 `::after` 列表里没有它）；月归档不画时间轴圆点与连线、不留左缩进，
  有条目时 `.postSeparator` 在 `:has(> .entrylistItem)` 下隐藏；`.entrylistDescription` 无底线与内距，避免空白 `.post-list-desc` 撑出孤线。
- 上下篇只读平台月归档列表（`.entrylistItemTitle` / `.entrylistposttitle > a`），按列表顺序推断 prev / next，
  不改平台 DOM、不发起额外渲染；请求失败或无结果时整个 `nav` 不出现。
- 代码块 mac 三点通过**覆写平台变量** `--mac-style-color-red/orange/green` 换色，而不是覆盖选择器；
  同时必须补 `pre code { padding-top: 34px }`，否则三点压住第 1 行行号（本主题的 `pre code{padding:0}`
  优先级高于平台那条留白规则）。

## 5. Platform containers reference（结构不可改）

`#home` · `#header` · `#blogTitle` · `#lnkBlogLogo` · `#blogLogo` · `#navigator` · `#navList` ·
`.blogStats` · `#main` · `#mainContent` · `.forFlow` · `#sideBar` · `#sideBarMain` · `#footer` ·
`.day` · `.dayTitle` · `.postTitle` · `.postCon` · `.postDesc` · `#topics` · `#cnblogs_post_body` ·
`#cb_post_title_url` · `.newsItem` · `.catListTitle` · `.catListTag` · `#sidebar_postarchive` ·
`#sidebar_toptags` · `#taglist` · `.entrylistTitle` · `.entrylistItem` · `.entrylistItemTitle` ·
`.entrylistDescription` · `.entrylistPosttitle` · `.entrylistPostSummary` · `.c_b_p_desc*` ·
`.feedbackItem` · `.feedbackCon` · `#comment_form_container`（含 `.comment_textarea` / `#tbCommentBody` / `.commentbox_title_right` / `.comment_icon`）· `.topicListFooter` · `#nav_next_page` ·
`#green_channel_*` · `.cnblogs-toc-button` · `.cnblogs-toc` · `#loading`。

> **平台内置目录导航停用**：后台「显示目录导航」开启时，平台 `tocManager` 会往每个标题注入 `.cnblogs-toc-button` 并构建 `.cnblogs-toc`（tippy 弹层 / WinBox 固定窗「目录导航」）。主题已有目录轨 `.xm-tocrail` 与浮层目录 `.xm-toc`，平台这套按钮被隐藏后弹层仍会锚定到不可见按钮的 `(0,0)` 矩形，叠在左上角顶栏上。因此 `disablePlatformToc()` 在 `headings` 之前设置 `tocManager.enabled = false`、销毁 `popup` / `pinnedNavigator` 并移除 `.cnblogs-toc` / `.cnblogs-toc-button` / `.winbox.cnblogs-toc-pinned-navigator`（含 `tocready`、`load` 与 800ms 延迟复查）；CSS §14 同步对 `.cnblogs-toc` 与相关浮层 `display: none !important` 兜底。若只想后台彻底不生成，可在博客园偏好设置里关闭「目录导航」。

> `#blogLogo` 是用户自定义挂载点，主题只做条件隐藏（占位 1×1 gif），不新建 img、不留空心圈。
> `#loading` 与 `keep.css` 的节点/动画结构冻结，不在本契约内；其配色由 `keep.css` 读 `--xm-bg` / `--xm-accent-soft` / `--xm-spectrum` / `--xm-loader-*` 令牌。

## 6. Acceptance checklist

- 验收断言以 `docs/qa-checklist.md` 为唯一源（最小必跑子集 A01–A13、A16–A23、A25、A26、A29–A35）；
  自动化回归运行 `node tests/run.js`（3 个断言套件）。
- 硬编码色值：`base.css / layout.css / components.css` grep `#<hex>` 与 `rgba?\(` 应为 **0 命中**（令牌与 `keep.css` 的 fallback 除外）。
- 五档底色对比度：文字 ≥4.5:1、UI 边界 ≥3:1（实测表见 `docs/tokens.md` §6）。
- `keep.css` 的 `*{cursor:var(--xm-cursor,auto)}` 仍在（默认值见 `tokens.css`）；正文 img 无内联 `style.cursor`；
  `#loading` 的 `z-index:99999999` 未变；loading 用 `--xm-bg` + `--xm-accent-soft` + `--xm-spectrum` + `--xm-loader-*`（无旧 `#1d2630` / 青绿橙硬编码）。
- `XM.accent` 改色后 `--xm-glow-color` 跟随（体积光变压）；`--xm-accent-deep` 与 `--xm-accent-2` 不跟随；
  reduced-motion 下入场/复制按钮处于终态且可见；≤640px 无横向溢出。
- **证据边界**：自动化断言只覆盖结构化 DOM、计算样式与几何；真机移动端观感、人工读屏
  （NVDA / VoiceOver）与真实读者反馈仍需人工验收，不得把「断言全绿」写成「已完成无障碍验收」。

## 7. Known limitations（如实保留，不臆断）

- 中文字体族名（Sarasa Mono SC / Noto Sans Mono CJK SC / Source Han Mono SC）是否在目标机器安装
  未核实；即使全缺也有 `monospace` 兜底，无回归风险。
- `Inter` / `JetBrains Mono` 变量字体走 jsDelivr；CDN 不可达时拉丁字形回落系统字体，字宽略有差异，不影响排版结构与对比度。
- 各平台对 SVG favicon 的接受度（尤其 Safari / macOS）未实测，可能需 `rel="mask-icon"` 或一次性 PNG 兜底。
- 月归档 `p/archive/2026/11` 已做注入截图复核；标签页未单独复核。
- 平台在文章页底部注入的推广位 `#blog_c1.under-post-card` 不在隐藏清单内，会以平台原样显示。
- CDP 运行时断言（焦点陷阱、`:modal`、aria-live 播报时序、`Emulation.*` 媒体特性）由独立验收实例跑，
  不在本批静态自验范围内。
