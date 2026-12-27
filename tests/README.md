# 回归测试（tests/）

`tests/` 包含 3 个基于 Chrome DevTools Protocol（CDP）的断言套件与统一入口 `tests/run.js`：依次执行各套件，按进程退出码汇总 PASS / FAIL，任一失败以非零退出码结束。所有脚本只写 stdout，不生成结果 JSON 文件。

这些测试对线上博客**只读**：只访问前台页面读取 DOM、计算样式与几何信息，不写博客园后台、不重贴三个框；`cdp-fixture-verify.js` 完全在本地离线 fixture 上运行。

## 前置条件

- **Node.js 18+**（推荐 22+）：脚本使用全局 `fetch` 与 `WebSocket`；`run.js` 用 `process.execPath` 调用子脚本，不写死 node 路径。
- **本机 Chrome 或 Edge**：`run.js` 依次从环境变量（`XM_CHROME` / `CHROME_PATH` / `CHROME_BIN`）、常见安装位置与 `PATH` 探测浏览器；找不到时打印提示并以 `0` 退出（环境未就绪不算失败）。单独直接运行某个 `tests/cdp-*.js` 时若浏览器不在默认位置，需先设置 `XM_CHROME`：

  ```bash
  XM_CHROME="/path/to/chrome" node tests/run.js
  ```

- **为何直接查浏览器计算值**：文件里「有这条规则」不等于浏览器应用了规则（例如一个多余 `}` 会让后续规则解析失败）。脚本读取 `document.styleSheets[].cssRules`、`getComputedStyle` 与 `getBoundingClientRect` 做断言，比 grep 文本可靠。

## 运行

```bash
node tests/run.js                # 依次运行全部 3 个套件并汇总
node tests/run.js --dry-run      # 只列出套件与浏览器探测结果，不启动浏览器、不连线上
node tests/cdp-home-verify.js    # 单独运行某个套件（cdp-home-verify 可传 URL 参数，默认首页）
```

`--dry-run` 适合在没有浏览器或不想访问线上时验证 runner 本身能否启动与汇总。

## 结果解读

- 每个套件逐条打印 `PASS` / `FAIL`，末尾输出 `SUMMARY: X/Y passed, Z failed`；`Z > 0` 时进程以 `1` 退出。
- `run.js` 末尾 `=== Summary ===` 打印 `3 total, 3 passed, 0 failed`；任一 FAIL 或超时时 `run.js` 以 `1` 退出。

## 套件一览

| 脚本 | 目标 | 断言内容 |
|---|---|---|
| `cdp-home-verify.js` | 线上首页（可用 `argv[2]` 指定 URL） | `#header` `position: sticky` 生效；1440px 与 390px 均无横向溢出（3 条断言） |
| `cdp-post-verify.js` | 线上文章页（桌面 + 390px 移动视口，深 / 浅模式） | 代码块行号槽与复制按钮、阅读胶囊在正文前、灯箱打开与真实 Esc 关闭解锁、进度条、FAB 与主题按钮、CSS 规则解析、模式令牌配色、390px 无横向溢出（33 条断言） |
| `cdp-fixture-verify.js` | 本地 `dist/custom.paste.css` + `dist/page-end.paste.html` + 离线 fixture HTML | 直接注入本地构建产物，核对原生 / 自绘行号表复制载荷（无行号串入、无多余空行）、表格行 hover 选择器命中等（22 条断言） |

> 前两个线上套件默认访问 `https://www.cnblogs.com/home` 及演示文章 `https://www.cnblogs.com/home/p/23550137`。若演示文章被删除或换博客，先更新 `cdp-post-verify.js` 内的目标 URL。

## 相关文档

- 完整验收清单：[docs/qa-checklist.md](../docs/qa-checklist.md)
- 排查手册：[docs/deployment.md](../docs/deployment.md)
- 贡献约定：[CONTRIBUTING.md](../CONTRIBUTING.md)
