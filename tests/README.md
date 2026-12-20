# 回归测试（tests/）

`tests/` 包含一组基于 Chrome DevTools Protocol（CDP）的只读诊断脚本，以及统一入口 `tests/run.js`：按顺序执行各套件、汇总每个套件的 PASS / FAIL，任一失败以非零退出码结束。

这些脚本是**只读诊断**：只访问线上博客前台页面读取 DOM、样式规则与几何信息，不写博客园后台、不重贴三个框、不做任何上线动作。

## 前置条件

- **Node.js 18+**（推荐 22+）：脚本使用全局 `fetch` 与 `WebSocket`；低版本若报 `WebSocket is not defined`，请升级到 Node 22+。`run.js` 使用 `process.execPath` 调用脚本，不写死 node 路径。
- **本机 Chrome 或 Edge**：诊断脚本会启动无头浏览器。`run.js` 依次从环境变量（`XM_CHROME` / `CHROME_PATH` / `CHROME_BIN`）、常见安装位置、`PATH` 探测浏览器路径；找不到时输出提示并以 `0` 退出（表示环境未就绪，不算测试失败）。Chrome 不在标准位置时：

  ```bash
  XM_CHROME="/path/to/chrome" node tests/run.js
  ```

- **为何使用 CDP**：文件里「有这条规则」不等于浏览器「真的应用了这条规则」。脚本直接读取 `document.styleSheets[].cssRules`、`getComputedStyle` 与 `getBoundingClientRect`，判断规则是否被解析、最终计算值与实际几何，「是否渲染 / 是否可见」比 grep 文本或截图更可靠。

## 运行

```bash
node tests/run.js                # 顺序运行全部套件并汇总
node tests/run.js --dry-run      # 只列出套件与浏览器探测结果，不启动浏览器、不连线上
XM_CHROME=... node tests/run.js  # 指定浏览器路径
node tests/cdp-verify.js         # 单独运行某个脚本（cdp-verify / cdp-header 可传 URL 参数）
```

`--dry-run` 适合在没有浏览器或不想访问线上时验证 runner 本身能否启动与汇总。

## 结果解读

- 每个套件输出 `PASS` / `FAIL`（按进程退出码判定，`0` 为 PASS），并附上该脚本 stdout 的最后几行。
- 末尾 `=== Summary ===` 汇总 `N total, X passed, Y failed`；任一 FAIL 时进程以 `1` 退出。
- 各脚本会把详细结果写到同目录的 `*-result.json`，已被 `.gitignore` 忽略，请勿提交。

## 套件一览

| 脚本 | 默认目标 | 检查内容 |
|---|---|---|
| `cdp-verify.js` | 博客首页（可传 URL 参数） | `#header` sticky 生效、主题 CSS 规则确实被解析并应用 |
| `cdp-header.js` | 文章页（可传 URL 参数） | 页头 DOM、计算样式、样式规则来源，以及滚动后的 `is-stuck` 状态 |
| `cdp-p0-verify.js` | 首页 + 文章页 | 设计令牌、文本/边界对比度、导航与头像、侧栏规则核对 |
| `cdp-p4-verify.js` | 文章页（桌面 + 移动端） | 运行时全量核对：主题三态、TOC、复制、灯箱、进度条、侧栏清理、空模块隐藏等 |
| `cdp-p4-fixcheck.js` | 本地 `dist/` 产物 + 离线 fixture | 直接注入构建产物做对照检查，不依赖线上缓存 |

> 线上套件默认访问仓库的在线演示博客（`https://www.cnblogs.com/home`）；若演示站点不同，可修改脚本顶部常量，或在命令行传入 URL（`cdp-verify.js`、`cdp-header.js` 支持参数）。

## 相关文档

- 断言依据：[docs/qa-checklist.md](../docs/qa-checklist.md)
- 排查手册：[docs/deployment.md](../docs/deployment.md)
- 贡献约定：[CONTRIBUTING.md](../CONTRIBUTING.md)
