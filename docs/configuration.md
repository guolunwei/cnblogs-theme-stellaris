# 配置参考（window.XM）

主题的全部可调项集中在「页脚HTML代码」框最前面的 `window.XM` 配置段。修改配置不需要重新构建，也不需要重贴 CSS 或页首框。

## 三个输入框分别贴什么

| 后台输入框 | 文件 | 内容 |
|---|---|---|
| 页面定制CSS代码 | `dist/custom.paste.css` | 主题 CSS |
| 页首HTML代码 | `dist/page-begin.paste.html` | 内联 SVG favicon（data URI）+ loading spinner，无 JS |
| 页脚HTML代码 | `dist/page-end.paste.html`（完整离线版）或 `dist/page-end.cdn.paste.html`（精简版） | 配置段 + 可选资源注入器（统计 / 光标特效）+ 增强主脚本（完整版内联 / 精简版走外链） |

页脚框按装法分两种，配置段都固定在最前：

- **完整离线版**（`dist/page-end.paste.html`）：**4 段独立的 `<script>`**，顺序固定——
  ① `window.XM` 配置段（**第 1 段**）、② 百度统计条件注入器、③ 光标特效条件注入器、
  ④ 增强主脚本（`adapter.js` + `enhance.js`，整段内联）。
- **精简版**（`dist/page-end.cdn.paste.html`）：**3 段内联 + 1 个同步外链**——前 3 段同上，
  第 4 段换成 `<script src="https://cdn.jsdelivr.net/gh/guolunwei/cnblogs-theme-stellaris@main/dist/stellaris.js"></script>`。
  `dist/stellaris.js` 即 `adapter.js` + `enhance.js` 拼接产物（约 92 KB），由 jsDelivr 下发；
  仓库无 tag，URL 用 `@main`。两种装法的 CSS 都仍整框内联，不能外链。

配置段必须排在最前：两个注入器要先读到 `window.XM`，才能决定要不要加载资源。
正因为配置单独成段且排在最前，「改配置不用重贴主脚本」才成立（两种装法都一样）。

## 改配置只动这一小段

要调主题，只需在「页脚HTML代码」框里编辑带注释的那一小段 `window.XM`（第 1 段）：

```html
<!-- ===== 星轨 Stellaris · 配置（改这里就能调主题，详见 README） ===== -->
<script>
window.XM = {
  theme: "auto",   // "auto" 跟随系统 | "dark" 常驻深色 | "light" 常驻浅色
  accent: null,    // 例："#38bdf8"，留 null 用默认舱内靛蓝（深色 #93a8ff / 浅色 #4f63e6）
  logo: null,      // 例："https://.../avatar.png"，留 null 用 --xm-brand-mark 头像图（无则隐藏占位图）
  analyticsId: null,   // 百度统计 ID；留 null 完全不加载
  cursorEffects: "https://blog-static.cnblogs.com/files/home/cursor-effects.js", // 换博客请替换或置 null
  cursorUrl: null      // 覆盖 --xm-cursor；留 null 用 CSS 默认
};
</script>
```

**主脚本与其它两个框完全不用动**；保存页脚框即生效，不需要重新构建 `dist/`，
也不需要重贴 CSS / 页首。

> "这一小段" 指上面配置 `<script>` 块（`window.XM = { ... }` 及其注释），
> 不含其后的统计注入器、光标特效注入器与增强主脚本。两个注入器都从第 1 段读
> `window.XM`：值合法才加载，留 `null` / 非法则静默跳过、不发任何请求。

## 配置字段表

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `theme` | `"auto" \| "dark" \| "light"` | `"auto"` | 三态主题；优先级 `localStorage > XM.theme > auto` |
| `accent` | 十六进制字符串 / `null` | `null` | 覆盖主强调色，同步写 `--xm-accent` 等令牌 |
| `logo` | URL 字符串 / `null` | `null` | 页头 `<img>` 头像；留 `null` 时取 `--xm-brand-mark` URL，内存预加载成功才写入 `#blogLogo` 并隐藏 `::before`，失败保留 `::before` 兜底 |
| `analyticsId` | 32 位十六进制字符串 / `null` | `null` | 百度统计 ID；**默认关闭**，注入器只接受合法 ID，否则不创建脚本、不发请求 |
| `cursorEffects` | `http(s)://` URL 字符串 / `null` | 作者博客路径 | 光标特效脚本；**换博客请替换为自有 URL 或置 `null` 关闭**，只接受 `^https?://` |
| `cursorUrl` | `http(s)://` 或 `data:image/` URL / `null` | `null` | 运行时写 `--xm-cursor`；留 `null` 用 CSS 默认，见 [tokens.md](tokens.md) |
| `selectors` | object | 内置映射表 | 按 key **合并**进 `XM_ADAPTER.SELECTORS`（非替换），见 [adapter.md](adapter.md) |
| `features` | object | 全部开启 | `toc` / `copy` / `lineNumbers` / `lightbox` / `readingTime` / `progress` / `metaText`；设为 `false` 时组件 DOM 完全不生成、监听不注册 |
| `debug` | boolean | `false` | 组件抛异常时输出一条 `console.warn`，默认静默 |

页脚配置块暴露上表常用字段；`analyticsId` / `cursorEffects` / `cursorUrl` 三项是**可选资源**配置，
其中 `cursorEffects` 默认值仍指向原作者博客 `/home/` 路径（线上体验不变），换博客务必替换或置 `null`。
需要 `features` / `selectors` / `debug` 时，在 `window.XM` 里自行追加一行即可，主脚本会读取；
配置归一化是纯函数，**不会写回 `window.XM`**。

## 目录轨收起（0.6.0，无需配置）

宽屏（≥1440px）文章页的目录轨标题栏右侧有一个「收起目录」图标按钮（`.xm-tocrail__close`），点击收起目录轨并把阅读舱自动加宽一档。

| 操作 | 结果 |
|---|---|
| 点目录轨的「收起目录」 | 写 `html[data-xm-rail="off"]`：≥1440px 隐藏目录轨、网格回到单栏，阅读舱 882 → 1080px（正文 780 → 920px）；右下角 FAB 目录按钮恢复显示，焦点交给它 |
| 点右下角 FAB 目录按钮 | 打开浮层目录；≥1440px 且目录轨已收起时，浮层头部出现「固定目录到侧边」按钮（`.xm-toc__pin`），点击恢复两栏（1056px / 正文 780px）并关闭浮层 |
| 刷新页面 | 偏好存在 `localStorage["xm-rail-mode"]`（`on` / `off`），脚本在首帧前读入并写属性，避免首屏跳动 |

- 偏好只存在当前浏览器；`localStorage` 不可用时静默回落默认展开。
- 自动加宽只在 ≥1440px 且页面确有目录轨时生效；窄屏本来没有目录轨，保持单栏 882px。
- 相关控件只在文章页注入；首页、列表、归档不出现。

## 键盘快捷键（0.6.0，无需配置）

| 按键 | 行为 |
|---|---|
| `/` | 焦点不在输入框 / 文本域 / 可编辑区时，聚焦页面第一个可见搜索框并全选其内容；页面没有搜索框（例如 SimpleMemory 未启用搜索模块）时不拦截 |
| `Esc` | 关闭灯箱 / 浮层目录；若焦点在 `/` 聚焦的搜索框里则先失焦 |

两个快捷键都不新增配置项，也不新增 `features` 开关。

## 非法值一律回落默认、不抛错

配置读取分散在主脚本里，全部做了防御：

- `theme`：只有 `"auto" / "dark" / "light"` 合法；其它值（含 `null`、数字、拼错的字符串）
  等同未设置，回落 `"auto"`。
- `accent`：非十六进制字符串在解析时回落到默认舱内靛蓝，不会写入坏掉的 CSS 变量。
  只写 `--xm-accent / --xm-accent-text / --xm-accent-soft / --xm-glow-color` 四项（`--xm-glow-color` 被 `body::after` 的顶部体积光引用，换主色时体积光跟随），
  不会连带改掉 `--xm-accent-deep`（实心控件底色，需自证 ≥4.5:1）、`--xm-accent-2`、`--xm-spectrum`、`--xm-brand-mark`、`--xm-bloom-*` 与 `--xm-loader-ring-*` 等派生或固定色带（完整清单见 [tokens.md](tokens.md) §8）。
- `logo`：非字符串、空串、非法 URL、非 http/https/data 协议、或图片加载失败/超时，
  一律静默回退平台默认头像，不改动 DOM、不抛错（参考 `initLogo` 的独立 try/catch）。
- `selectors`：非法选择器字符串被 try/catch 丢弃并回落默认候选（见 `docs/adapter.md`）。
- `analyticsId`：只接受 `/^[a-f0-9]{32}$/i`（32 位十六进制）。`null` / 空串 / 非法值一律
  **不创建 `<script>`、不发任何请求**；这是 fail-open 到「不加载」，不是回落某个默认 ID。
- `cursorEffects`：只接受以 `^https?://` 开头的字符串。`null` / 空串 / 相对路径 / 其它协议
  一律不注入脚本。触屏设备（`matchMedia("(hover: none), (pointer: coarse)")` 命中）也不注入，
  避免全屏 `position: fixed` 画布盖在固定顶栏上方增加 iOS 合成负担。`window.XM` 缺失时注入器同样静默 return。
- `cursorUrl`：只接受 `http(s)://` 或 `data:image/` 开头的字符串，且值里禁止出现
  `"` / `;` / `}`（防 CSS 注入，因为值会拼进 `url("...")`）。非法 / `null` 则什么都不做，
  沿用 `tokens.css` 的 `--xm-cursor` 默认值。

两个条件注入器都在 `window.XM` 缺失时静默 `return`，不抛错、不写 DOM；
统计与光标特效引用不再是写死在页脚的标签，而是「配置合法才动态注入」。

换句话说：**写错配置最多让该项回到默认，绝不会把整段脚本弄崩**。

## 部署相关

粘贴流程、二次 `Ctrl+A`、CDN 缓存戳与保存后读回确认，见 [deployment.md](deployment.md)。
