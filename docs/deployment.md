# 安装与部署

主题通过博客园后台的三个输入框生效：**页面定制CSS代码**、**页首HTML代码**、**页脚HTML代码**。任一环节出错都会表现为「样式没生效」或「只有样式没有交互」，按本文顺序操作与排查即可。

本文适用于两种安装方式：**精简版（推荐）** 与 **完整离线版**，二者的 CSS 与页首框完全相同，只有页脚框不同。

## 1. 前置条件

| 项目 | 要求 |
|---|---|
| 博客皮肤 | 博客园后台 →「设置」→ **SimpleMemory** |
| 默认样式 | 勾选 **「禁用模板默认CSS」** |
| JS 权限 | 页脚含 `<script>`，需按博客园官方流程先**申请 JS 权限** |
| 浏览器 | 任意现代浏览器，无需本地构建环境 |

## 2. 三个输入框与文件对照

| 后台输入框 | 精简版（推荐） | 完整离线版 |
|---|---|---|
| 页面定制CSS代码 | `dist/custom.paste.css` | `dist/custom.paste.css` |
| 页首HTML代码 | `dist/page-begin.paste.html` | `dist/page-begin.paste.html` |
| 页脚HTML代码 | `dist/page-end.cdn.paste.html`（约 2 KB） | `dist/page-end.paste.html`（约 80 KB） |

**精简版**的页脚由 3 段内联脚本与 1 个同步外链组成：`window.XM` 配置段、统计注入器、光标特效注入器，以及：

```html
<script src="https://cdn.jsdelivr.net/gh/guolunwei/cnblogs-theme-stellaris@main/dist/stellaris.js"></script>
```

`dist/stellaris.js` 是 `src/adapter.js` + `src/enhance.js` 的拼接产物（约 92 KB），托管在 jsDelivr。仓库当前无 tag，URL 使用 `@main`。

- **CDN 不可达时的降级**：内联的 CSS、页首与统计/光标注入器不受影响，视觉与布局完整；只有 `stellaris.js` 提供的交互增强暂时失效，页面不会白屏。需要完全离线可用时，把页脚框换成 `dist/page-end.paste.html` 即可，另外两框无需改动。
- **CSS 不可外链**：两种方式都必须把 `dist/custom.paste.css` 整框内联，否则会先以平台默认皮肤渲染再重排（FOUC）。

## 3. 粘贴步骤

### 3.1 使用 `dist/*.paste.*` 产物

- 一律粘贴 `*.paste.*` 文件：已去掉每行前导空白，保证后台 CodeMirror 自动缩进不累积，重复粘贴结果幂等。
- 升级或修改时**整框覆盖粘贴**，不要在原有内容末尾手工追加补丁片段。
- 不要粘贴 `dist/custom.min.css`（单行压缩版会让 CodeMirror 渲染卡顿），使用 `dist/custom.paste.css`。

### 3.2 CodeMirror 隐藏 textarea 与二次 Ctrl+A

后台三个框都是 CodeMirror，表单提交读取的是其隐藏 `<textarea>` 的值。仅在编辑器里粘贴而不重新全选，保存下来的可能只是选区片段（表现为「只贴进去一小截 / 改动没生效」）。

每个框都按以下顺序操作：

1. 点进编辑器 → `Ctrl+A` 全选 → `Delete` 清空。
2. `Ctrl+V` 粘贴文件内容。
3. **再按一次 `Ctrl+A`**（此时隐藏 textarea 的值才同步为完整内容）。
4. 滚动到页面底部点击「保存」，或按 `Ctrl+S`。

> 关键在第 3 步：漏掉第二次 `Ctrl+A`，保存的只是选区片段，不是整框内容。

### 3.3 保存后读回确认

重新加载设置页，把三个框的内容与本地 `dist/*.paste.*` 对照，确认服务器实际存下的内容完整；不一致就按 3.2 重贴。

## 4. 核验线上产物

`custom.css` 通过 CDN 下发，每次保存会更换 `?v=` 缓存戳，但边缘节点同步存在延迟。确认文件已含改动、浏览器仍显示旧样式时，可先核对实际下发的文件：

```bash
# 1) 取文章页/首页 HTML，找到当前 custom.css 的缓存戳
curl -sL "https://www.cnblogs.com/<你的博客>/" | grep -o 'custom\.css?v=[^"]*' | head -1

# 2) 下载该版本，与本地 dist/custom.paste.css 比对（忽略换行符差异）
curl -sL "https://www.cnblogs.com/<你的博客>/custom.css?v=<缓存戳>" \
  | tr -d '\r' > /tmp/live.css
tr -d '\r' < dist/custom.paste.css > /tmp/local.css
cmp /tmp/live.css /tmp/local.css && echo "线上与本地一致"
```

- 版本戳未变化：回到 3.2 重新粘贴并保存。
- 版本戳已变化但页面未更新：本地 `Ctrl+Shift+R` 硬刷新或等待边缘缓存过期；也可再保存一次页脚框以生成新的缓存键。

**核对可选资源是否已正确去私有化**：

```bash
# 统计默认关闭：除你在 window.XM.analyticsId 主动填写外，不应出现写死的统计请求
curl -sL "https://www.cnblogs.com/<你的博客>/" | grep -o 'hm\.baidu\.com/hm\.js?[a-f0-9]\{32\}'

# 光标特效脚本地址只应作为 window.XM.cursorEffects 的配置值出现，而非写死的 <script src>
```

若仍命中旧版硬编码内容，说明线上是旧版 `page-end.paste.html`，请用最新产物重贴。

## 5. 排查清单

| 症状 | 可能原因 | 处理 |
|---|---|---|
| 完全没样式 | 皮肤不是 SimpleMemory / 未勾选「禁用模板默认CSS」 | 检查安装前条件，重新保存 |
| 只有样式、无交互 | JS 权限未开通；或精简版 CDN 不可达 | 开通 JS 权限；或改用完整离线版 |
| 只生效了一小截 | 漏掉第二次 `Ctrl+A`，只保存了选区片段 | 按 3.2 重贴并读回确认 |
| 保存后页面未变化 | CDN 边缘缓存延迟 | 按第 4 节核对版本戳，硬刷新或重新保存 |
| 页面打不开 / 样式错乱 | 配置段写错或粘贴不完整 | 访问 <https://i.cnblogs.com/settings>，清空页脚框保存即可恢复，不影响博文 |

### 排查样式问题时看计算样式，而不是只 grep 文本

文件里「有这条规则」不等于浏览器「应用了这条规则」（一个多余的 `}` 会让后续整段规则被解析器丢弃）。应在页面上下文核对：

- `document.styleSheets[i].cssRules`：规则是否被解析、层叠顺序与优先级（跨域样式表访问需 `try/catch`）；
- `getComputedStyle(el)`：元素最终计算值；
- `getBoundingClientRect()`：几何位置与尺寸。

`tests/` 下的 CDP 脚本即按此方式做量化探测，比截图更能判断「是否渲染 / 是否可见」，详见 [tests/README.md](../tests/README.md)。

## 6. 回滚

- **配置回滚**：清空或恢复页脚框最前面的 `window.XM` 配置段并保存，不影响博文与另两个框。
- **版本回滚**：从 [CHANGELOG.md](../CHANGELOG.md) 找到目标版本对应的三个产物，按 3.2 整框覆盖粘贴并保存。
- **完整恢复**：在 <https://i.cnblogs.com/settings> 清空三个输入框并保存，即回到博客园默认状态。
