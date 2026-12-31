# 星轨 Stellaris · 验收断言清单

> 本文是 `tests/` 回归用例与人工验收的断言依据，把「看起来正常」转换为可复跑的结构化验证。
> 约定：`q(s)` = `document.querySelector`，`cs(e,p)` = `getComputedStyle(e)[p]`，`n(s)` = 匹配数量。
> 每条断言必须可判定为 yes / no。

相关文档：[visual-spec.md](visual-spec.md)（视觉规范）、[components.md](components.md)（组件契约）、
[tests/README.md](../tests/README.md)（回归套件）。

## 1. 环境矩阵

| 代号 | 环境 |
|---|---|
| E1 | 桌面 1440×900，`hover:hover` / `pointer:fine` / dark |
| E2 | 同 E1，但 light |
| E3 | 触屏 390×844，`hover:none` / `pointer:coarse` |
| E4 | E1 + `prefers-reduced-motion:reduce` |
| E5 | 逐个移除映射节点（header / sideBar / navList / blogLogo / postBody） |
| E6 | 后台「显示行号」开（注入 `table.hljs-ln`） |
| E7 | 后台「显示行号」关（自实现 gutter） |

CDP 用 `Emulation.setDeviceMetricsOverride`、`Emulation.setTouchEmulationEnabled`、
`Emulation.setEmulatedMedia`（features: `hover` / `pointer` / `prefers-reduced-motion` / `prefers-color-scheme`）。

**自动化套件**（`node tests/run.js`，共 3 个断言套件）：
- `cdp-home-verify.js`：真实首页冒烟（`#header` sticky、1440 / 390px 无横向溢出）；
- `cdp-post-verify.js`：真实文章页运行时断言（代码块行号槽 / 复制按钮、阅读时长、灯箱真实 Esc 关闭、进度条、FAB、模式令牌、390px 无横向溢出）；
- `cdp-fixture-verify.js`：本地离线 fixture，直接注入 `dist/custom.paste.css` 与 `dist/page-end.paste.html` 构建脚本（复制载荷纯净度、hljs-ln 行号表、表格 hover 选择器），不依赖线上缓存。
下表 A01–A51 为完整验收清单，含需人工核对的部分，并非全部由自动化套件逐条覆盖。

## 2. 断言清单

| ID | 场景 | 断言 | 期望 |
|---|---|---|---|
| A01 | E1 | `document.body.firstElementChild` 是 `a.xm-skip` 且 `tabIndex>=0` | yes |
| A02 | E1 | 激活 skip link 后 `activeElement===q('#xm-main')`，其 `tabIndex===-1`、`role==='main'` | yes |
| A03 | E1 | 点 `<a><img></a>` 内的 img：`e.defaultPrevented===false` 且 `q('dialog.xm-lightbox[open]')===null` | yes |
| A04 | E1 | 裸 img 具备 `data-xm-zoom="1"`、`tabindex="0"`、`role="button"`、非空 `aria-label`；`img.style.cursor===""` | yes |
| A05 | E1 | focus 裸 img 后 `keydown{key:'Enter'}` → `q('dialog.xm-lightbox[open]')!==null` | yes |
| A06 | E1 | `keydown{key:' '}` 同样打开且 `defaultPrevented===true` | yes |
| A07 | E1 | `dlg.matches(':modal')===true` 且 `dlg.getAttribute('aria-modal')==='true'` | yes |
| A08 | E1 | 打开后 `dlg.contains(activeElement)` 且 `activeElement===q('.xm-lightbox__close')` | yes |
| A09 | E1 | 灯箱内连续 Tab 10 次，`dlg.contains(activeElement)` 恒为 true | yes |
| A10 | E1 | Esc / 关闭按钮 / 点遮罩三条路径各自：`dlg.open===false`、body 无 `xm-lb-open`、`activeElement===lastTrigger` | yes |
| A11 | E1/E3 | 关闭按钮 `display!=='none'` 且 rect 宽高 ≥ 44px | yes |
| A12 | E1 | 点灯箱内 `<img>` 不关闭；点 `e.target===dlg` 空白区关闭 | yes |
| A13 | E3 | 触屏无 Esc，点关闭按钮可关闭并回焦 | yes |
| A14 | E1 | 先 `openToc()` 再开灯箱，`tocOpen` 仍为 true | yes |
| A15 | E1/E5 | `keep.css` 的 `*{cursor:url(...)}` 规则仍在；正文 img 无内联 `style.cursor` | yes |
| A16 | E1 | `.xm-copy` 默认 `cs(btn,'opacity')==='0' && cs(btn,'pointerEvents')==='none'` | yes |
| A17 | E1 | `btn.focus()` 后 `opacity==='1'`、`pointerEvents==='auto'`、`outlineStyle!=='none'` | yes |
| A18 | E3 | `hover:none` 下无需 hover/focus 即 `opacity==='1'`；`elementFromPoint(btn 中心)` 命中按钮 | yes |
| A19 | E1 | `q('#xm-copy-status')` 唯一，`role==='status'`、`aria-live==='polite'`、`aria-atomic==='true'`、class 含 `xm-sr-only` | yes |
| A20 | E1 | 点击前后 `btn.getAttribute('aria-label')==='复制代码'` 不变 | yes |
| A21 | E1 | 监听 `#xm-copy-status`，一次点击 1600ms 内恰好一次 `""→"已复制代码"` | yes |
| A22 | E1 | 连续两次点击产生两次播报 | yes |
| A23 | E1 | stub `clipboard.writeText` reject + `execCommand` 返回 false → 播报失败文案、按钮仍「复制」、无 `is-done` | yes |
| A24 | E6/E7 | 两分支：`codeTextOf(pre)` 不含 `\t`、不含连续 `\n\n`，行数 == 可见代码行数，行号数字不出现在复制文本 | yes |
| A25 | E6 | 有 `table.hljs-ln`：`q('.xm-code-ln')===null`、`cs(pre,'display')==='block'`、复制走 `td.hljs-ln-code` | yes |
| A26 | E7 | 无原生行号：`.xm-code-ln` 存在、`aria-hidden==='true'`、行数与 `code.textContent.split('\n')` 一致 | yes |
| A27 | E1 | 插入新 h2，≤250ms 内 TOC 项数 +1；既有 item `href`/id 不变；`[aria-current="location"]` ≤1；`data-xm-toc` 无重复 | yes |
| A28 | E1 | 插入新 img 后 ≤250ms 具备 A04 属性；`settleLn()` 仍正常、无重复 gutter | yes |
| A29 | E1/E2 | dark/light 下 `--xm-bg` 计算值不同；`pre` 背景随模式（深 `#0c0f1a` / 浅 `#f5f7fb`）；`.xm-copy` 与焦点环两态可辨 | yes |
| A30 | E1/E2 | themeBtn 无 `aria-pressed`/`role="switch"`；连点 3 次 `auto→dark→light→auto`；`aria-label` 与 `title` 同步 | yes |
| A31 | E4 | `cs(html,'scrollBehavior')==='auto'`；`scrollTo` behavior 为 `'auto'`；`.is-active` 的 `transitionDuration` 近似 0 | yes |
| A32 | E3 | `.xm-toc__body` 可见高度 ≥ `innerHeight*0.4`；`.xm-toc` rect 完全在视口内且与 `.xm-fab` 不相交 | yes |
| A33 | E1/E3 | `.xm-toc[hidden]` 与 `.xm-fab__btn--top[hidden]` 内部元素均不在 Tab 序列 | yes |
| A34 | E5 | 逐个移除 header/sideBar/navList/blogLogo/postBody 重载：无 uncaught、无空 nav、无 `src=""` img、主题按钮与进度条仍工作 | yes |
| A35 | E1 | `XM` 未定义 / `theme='bogus'` / `accent='nothex'` / `logo=404` 四种：无异常，DOM 与默认值一致 | yes |
| A36 | E1 | `XM.features.lightbox=false` → `q('dialog.xm-lightbox')===null` 且点裸 img 不打开；其余组件 DOM 仍在 | yes |
| A37 | E1 | 文章页每个 `h2 / h3` 各有一个 `.xm-anchor`（`aria-label="复制本节链接"`）；TOC 条目文本不含 `#`；点击后平滑滚到本节（标题顶部落在 `scroll-margin-top` 处）、成功态 `.is-done` + 文案 `✓`（1.6s 后还原 `#`）并更新地址栏 hash；剪贴板被拒时仍滚到本节并更新 hash | yes |
| A38 | E1/E2 | `width≥1440` 且有标题：`.xm-tocrail` 为 `display:flex`、链接数 = 标题数、滚动后活动项带 `aria-current="location"`、`.xm-fab__btn--toc` 为 `display:none`；`<1440`（含 1280 / 390）下 `.xm-tocrail` 为 `display:none` | yes |
| A39 | E1 | 文章页滚动后 `--xm-scroll-pct` > 0，`.xm-ring__bar` 的 `stroke-dashoffset` < 100（单位弧长） | yes |
| A40 | E1 | >22 行代码块带 `xm-foldable.is-folded` 且 `max-height:420px`；点 `.xm-fold` → 去掉 `is-folded`、文案「收起」、`aria-expanded="true"`；再点恢复「展开全部」/ `false` | yes |
| A41 | E1 | 仅含单图的 `<p>` 才有 `.xm-figure`；`alt` 非空时有 `.xm-figcap` 文本；带 `data-xm-zoom` 的图有 `.xm-figzoom` | yes |
| A42 | E1 | 文章页存在 `.xm-crumb`（当前项 `aria-current="page"`）、`.xm-copylink`、`.xm-postfoot`（含 `SPATIAL OS`）；相邻文章可解析时 `.xm-postnav` 卡片链接指向真实相邻篇，仅一侧时带 `--next-only` | yes |
| A43 | E1 | 页面存在可见搜索框时 `keydown{'/'}` 使其聚焦并全选，`Escape` 失焦；无搜索框时不拦截、不抛错 | yes |
| A44 | E1/E4 | 细指针下 `pointermove` 给 `.day` / `.xm-hero__*` 写入 `--xm-mx/--xm-my`；reduced-motion 下 `.xm-hero__stage` 无 transform、光斑 `::after` `display:none` | yes |
| A45 | E1 | 文章页 `#sideBar` 为 `display:none`，`#main` 单栏宽 882（≥1440 带目录轨时 1056 = 882 + 28 + 146）；首页 / 归档 `#sideBar` 仍可见且为两栏 | yes |
| A46 | E1 | ≥1440px 目录轨头部有 `.xm-tocrail__close`（`aria-label="收起目录"`），点击后 `html[data-xm-rail="off"]`、`.xm-tocrail` 不显示、`#main` 单栏 1080px（正文 920px）、`.xm-fab__btn--toc` 可见且获得焦点、`localStorage["xm-rail-mode"] === "off"` | yes |
| A47 | E1 | 收起后点 `.xm-fab__btn--toc` 打开浮层 TOC，其头部 `.xm-toc__pin` 可见且 `aria-label="固定目录到侧边"`；点击后移除 `data-xm-rail`、恢复 1056px 两栏（正文 780px）、浮层关闭、焦点回到 `.xm-tocrail__close`、`localStorage["xm-rail-mode"] === "on"`；首页 / 归档不出现上述控件 | yes |
| A48 | E1 | 文章页登录态评论框：`.commentbox_main.comment_textarea` 宽度等于玻璃舱内容宽（不再固定 600px），外框单层描边；`#tbCommentBody` 无边框 / 圆角 / 独立聚焦光圈，聚焦时 `.comment_textarea:focus-within` 出 `--xm-accent` 边 + 4px `--xm-accent-soft` 光圈；深色下编辑区底色随令牌、`.comment_svg` 继承 `--xm-text-muted`；≤640px 工具栏两行左对齐且不溢出 | yes |
| A49 | E1/E3 | 首页 / 文章 / 归档在 360 / 390 / 768 / 1024 / 1280 / 1440px 下 `documentElement.scrollWidth === clientWidth`（Hero 装饰不再撑出横向滚动条）；≤760px 且 `#navigator.scrollWidth > clientWidth` 时带 `.is-overflowing` 且 `mask-image` 生效，滚到最右带 `.is-scroll-end`、渐隐取消 | yes |
| A50 | E1 | 上下篇：`fetchMonth` 对 404 归档按空月处理，当前月已到首 / 末篇时向对应方向最多扫 6 个月（向后方向封顶当前真实年月，不请求未来月份归档），命中首个有文章的月份取首 / 末篇；结果以 `{p, n, empty, t}` 缓存 30 分钟且不重复请求，无相邻篇时不注入 `<nav>` | yes |
| A51 | E1 | 后台开启「显示目录导航」时，文章页 DOM 中 `.cnblogs-toc-button` / `.cnblogs-toc` / `.winbox.cnblogs-toc-pinned-navigator` 均为 0，`tocManager.enabled === false`，左上角不再叠出平台「目录导航」弹窗；主题目录轨与 FAB 浮层目录（4 项左右、位于右下）不受影响 | yes |

**最小必跑子集**：A01–A13、A16–A23、A25、A26、A29–A35；其余为扩展场景。

## 3. 硬契约（实现不得偏离）

### 3.1 适配层缺失 DOM 时的静默降级

| 缺失节点 | 行为 |
|---|---|
| `postBody` | 不建 TOC / 灯箱 / 阅读时长 / 标题 id / `contentObs`；**主题切换、进度条、FAB、代码块复制仍可用** |
| `header` | `measureHeader()` 直接 return，保留 CSS 兜底 `var(--xm-s14)`，**不写 0** |
| `#sideBar` | 不补占位、不留空框 |
| `navList` | 跳过 `is-current`，不插空导航 |
| `blogLogo` | `initLogo()` 直接 return，不新建 img、不留空心圈 |
| `codeBlocks` 空 | 不加复制按钮 / 行号槽 / **不注册 `lnObs`** |
| `postBody` 与 `mainContent` 均缺失 | 不注入跳转正文链接（`.xm-skip`）与目标锚点 |
| 月归档列表为空 / 无 `.entrylistItem` | 月归档均不画时间轴圆点 / 连线；无 `.entrylistItem` 时 `.postSeparator` 保持平台原样 |
| 当月归档页取不到 / 无匹配篇目 | `.xm-postnav` 整个不注入，无空 `nav` |
| 页面无可见搜索框 | `/` 不拦截、不聚焦任何元素 |
| 组件内部异常 | 独立 try/catch；catch 里**不写 DOM、不 toast**；仅 `XM.debug===true` 时一条 `console.warn` |

全局不变量：`body` 内不得出现空 `<nav>`、`src=""` 的 img、`href=""` 的 a；任一组件失败不得中断 `ready()` 其余初始化。

### 3.2 配置的合法 / 缺省 / 非法三态

所有非法值一律按「未提供」处理（fail-open 到默认值），不抛错、**不半应用**。

- `XM.theme`：`auto|dark|light`；非法值回落 `auto`；`auto` 必须显式写 `localStorage`，**绝不 `removeItem`**。
- `XM.accent`：`#RGB` / `#RRGGBB`；合法时 `--xm-accent` / `--xm-accent-text` / `--xm-accent-soft` / `--xm-glow-color` 四项**全部**写入；非法时**全不写**。
- `XM.logo`（为空时取 `--xm-brand-mark`）：预加载 `onload && naturalWidth>1` 才写 `width/height/alt/src` 并给 `#blogTitle` 加 `.xm-logo-ready` 隐藏 `::before`；失败时保留 `::before` 原样呈现。
- `XM.features.*`（`toc/copy/lineNumbers/lightbox/readingTime/progress/metaText`）：`false` 时组件 **DOM 完全不出现**（不是 hidden），监听不注册。
- `XM.selectors`：合法覆盖**合并**进映射表（非替换），非法选择器被 try/catch 吞掉回落默认。
- `window.XM` 非对象（字符串 / 数组 / 未定义）→ 一律 `{}`。

## 4. 证据边界（必须如实保留）

自动化断言覆盖 DOM 结构、计算样式与几何关系；**真机移动端视觉、人工读屏
（NVDA / VoiceOver）与真实读者体验仍需人工验收**，不能靠断言替代。
任何对外报告都不得把「断言全绿」写成「已完成无障碍验收」。
