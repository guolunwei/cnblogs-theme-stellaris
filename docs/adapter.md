# 选择器适配层（src/adapter.js）

## 解决什么

`src/enhance.js` 若把博客园平台私有选择器硬编码在逻辑里（`#cnblogs_post_body`、`#header`、
`#navList a.menu`、`#blogLogo`、`#lnkBlogLogo`、`.day .postDesc`、`.day`、`.c_b_p_desc`、
`.postDesc`、`#sideBarMain` 等），一旦平台换骨架、换皮肤、
或某些节点改为运行时生成，写死的选择器就会整体失效。

适配层把这些私有名字收进一张 **`XM_SELECTORS` 注册表**，对外只暴露一个 **`pick(key)`**：
组件不再关心「节点叫什么」，只问「有没有这个组件」。

> 接入范围：`enhance.js` 内所有从 `document` 出发的平台节点查询
> 均通过 `window.XM_ADAPTER.pick(key)` / `pickAll(key)` 完成；组件内部的元素级查询
> （如 `pre.querySelector("code")`）与动态 id 查重不属于平台私有选择器，不经过适配层。
> 适配器只暴露单一句柄 `window.XM_ADAPTER`。

## 结构：分组 + 候选数组

注册表按「皮肤 / 骨架」分组，至少 `simplememory` 与 `fallback` 两组；**每个键是候选选择器数组**，
按特异性从高到低排列，`pick()` 返回首个命中。

```js
XM_SELECTORS = {
  simplememory: {
    postBody: ["#cnblogs_post_body", ".postCon", "#post_detail"],
    // ...
  },
  fallback: { /* 更通用、跨皮肤的候选 */ }
};
```

### 为什么必须支持「多个候选」

平台实测有三类不确定性，一个键写死一个选择器必然踩坑：

- 头像容器有多种写法：`.blogLogo` 可能是链接也可能是图片，`blogLogo` 按 `#blogLogo` →
  `.blogLogo` → `#blogLogo img` 顺序兜底，`pick()` 始终返回首个实际命中的元素。
- 列表日期卡跨皮肤差异大：`postDays` 在 `simplememory` 用 `.day`，不放进 `fallback`（避免把
  `article` 当成日期卡导致阅读时长重复注入）。
- 节点可能由平台脚本**晚一点生成**（如评论区、代码高亮）：`pick()` / `pickAll()` 每次现查，
  不缓存结果，配合 `MutationObserver` 在新增节点出现时重新处理。

### 当前键表（`simplememory` 组）

只登记 `enhance.js` 实际通过 `pick()` / `pickAll()` 消费的 14 个键：

| 键 | 消费方 | 用途 |
|---|---|---|
| `postBody` | `initSkipLink` / `initLightbox` 及初始化节点解析 | 正文容器（首匹配节点作为 `postBody`） |
| `header` | `initHeader` / `initHeaderActions` | 页头骨架 |
| `mainContent` | `initHero` / `initSkipLink` | 主内容容器（首页 Hero 宿主定位、跳转正文锚点兜底） |
| `navMenuLinks` | `initNav` | 导航链接（当前项高亮与溢出同步） |
| `blogLogo` / `blogLogoLink` | `initLogo` | 头像挂载点与链接（占位图条件隐藏、自定义头像替换） |
| `postMeta` | `initMetaText` | 列表/归档元信息文本规整（去 `posted @`、括号计数、日期格式） |
| `postDateLink` | `initMetaText` | 日期链接（保留可点，只改文本形态） |
| `excerptDesc` | `initMetaText` | 摘要容器（截断 2 行） |
| `readMoreLink` | `initMetaText` | 「阅读全文」原链接，克隆为 `.xm-more` 移出被截断区域 |
| `sidebarBlocks` | `initSidebarClean` | 侧栏模块（空模块隐藏） |
| `postDays` | `initReadingTime` | 列表页日期卡 `.day`；命中则在 `.postDesc` 末尾追加「· N 分钟」 |
| `codeBlocks` | `initCopy` / `initLineNumbers` / `initCodeExtras` 等 | 正文代码块列表（共享给复制、行号与语言签/折叠） |
| `loading` | `initLoadingGuard` | 加载层节点（动画结束后隐藏兜底） |

`fallback` 组为跨皮肤兜底，**不保证每个键都有对应项**：例如 `postDays` 与 `loading` 只有 `simplememory` 组有，
在其它骨架上 `pick("postDays")` 返回 `null`，`initReadingTime` 会改走文章页单块渲染路径——
这是有意的降级，不是遗漏（`article` 这类通用选择器不能当 `postDays` 候选，否则会把每篇文章当成
一个「日期卡」，把阅读时长重复写进标题）。

## pick(key)

- 逐个候选执行 `try { document.querySelector(s) } catch (e) { continue }`，返回首个命中的节点，
  全不命中返回 `null`。
- **非法选择器**字符串（语法错误、平台不支持的伪类）被 `try/catch` 吞掉，跳过继续试下一个，
  不会抛错中断初始化。
- 默认在 `simplememory` 组查找，并自动追加 `fallback` 组同名键的候选兜底；`pick(key, group)` 可指定组。
- 是纯查询：不缓存、不写 DOM、不创建占位节点。

## 缺失节点时的降级行为

`pick()` 返回 `null` 即代表「这个组件在当前骨架上不存在」。调用方约定（参考 `enhance.js` 里
`initLogo` 的独立 `try/catch` 范式）：

```js
try {
  var node = window.XM_ADAPTER.pick("postBody");
  if (!node) return;        // 静默跳过该组件
  // ... 初始化 ...
} catch (e) { /* 单个组件失败不得阻断后续初始化 */ }
```

要求：**静默跳过、不抛错、不留空白占位、不阻断后续初始化**。宁可少一个增强功能，
也不能让整段脚本崩掉或把页面顶出空白。

## 怎么新增一个皮肤映射

方式一（改源码）：在 `XM_SELECTORS` 里加一个组对象，键名沿用现有组件键，值是该骨架的候选数组；
`pick(key, group)` 传组名即可。不需要动 `enhance.js`。

方式二（不改源码，运行时覆盖）：在页脚 `window.XM` 里提供 `selectors`，**按 key 合并覆盖**
（不是整体替换注册表）：

```js
window.XM = {
  theme: "auto",
  selectors: {
    simplememory: { postBody: [".my-skin-body", "#cnblogs_post_body"] }
  }
};
```

- 只覆盖你写出的键，未提及的键保持默认；也支持扁平写法 `{ postBody: ["..."] }`（合并进默认组）。
- 自定义候选**排在前面**优先试，内置候选自动兜底在后（回落默认）。
- 值可以是字符串数组，也可以是单个字符串。
- 值里的非法选择器字符串被 `try/catch` 校验后丢弃；若某个键的自定义值**全是非法字符串**，
  则该键**保留默认候选**，不会变成「永远查不到」。

## 全局暴露

`window.XM_ADAPTER` 提供 `SELECTORS`（注册表，可通过 `window.XM.selectors` 合并覆盖）、`pick()`、`pickAll()`，供 `enhance.js` 与控制台查看。
**只暴露这一个句柄**：多余的全局别名会与「按 key 合并后的注册表」脱节，因此不提供
第二个全局变量。适配层是独立 IIFE、零依赖，由 `build.js` 的 `JS_ORDER` 排在
`enhance.js` **之前**拼进页脚，两者作用域互不干扰。
