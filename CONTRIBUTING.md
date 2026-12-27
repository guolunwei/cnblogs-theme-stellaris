# 贡献指南

欢迎参与「星轨 Stellaris」。这是一套**零依赖、零构建链、三框粘贴**的博客园主题，请先了解以下前提，避免改动破坏「拿来就能用」这一核心目标。

## 原则

- **不引入依赖**：不添加 `package.json` 依赖、不引入框架或打包器、不搞 monorepo。`build.js` 只用 Node 内置模块，运行时（页脚脚本）是零依赖原生 JS。
- **保持三框形态**：交付物始终是「页面定制CSS代码 / 页首HTML代码 / 页脚HTML代码」三个粘贴框，`dist/` 只输出这三个框的粘贴文件与 CDN 用 `stellaris.js`。
- **不改 SimpleMemory 前提**：博客皮肤保持 SimpleMemory，并勾选「禁用模板默认CSS」。
- **不操作线上**：PR 不涉及博客园后台、不重贴线上三个框、不做任何浏览器自动化上线动作。
- **语言约定**：代码注释使用英文，只写「为什么」和非显而易见的前提；文档（README / docs）使用中文；脚本输出与提示使用英文。

## 改动位置

| 目标 | 文件 |
|---|---|
| 换肤（颜色、字体、间距、圆角、动效等） | `src/tokens.css` 顶部的 `:root` 与两套浅色覆写 |
| 基础样式 / 页面骨架 / 组件样式 | `src/base.css` / `src/layout.css` / `src/components.css` |
| 渐进增强逻辑 | `src/enhance.js`（运行时零依赖） |
| 平台 DOM 选择器 | `src/adapter.js` 的 `XM_SELECTORS` 注册表（见 [docs/adapter.md](docs/adapter.md)） |
| 保留块：广告隐藏 / 自定义光标 / 3D loading | `src/keep.css` |
| 文档 | `README.md` 与 `docs/*.md` |

关于 `src/keep.css`：保留三块原功能，**几何尺寸、`spin3D` 动画、`#loading` 的 `z-index:99999999` 与广告隐藏逻辑请勿改动**；自定义光标与 loading 的配色已通过 `--xm-cursor`、`--xm-loader-*` 令牌接入主题，调整配色应修改 `src/tokens.css`，不要写死色值。

## 构建

```bash
node build.js
```

- 仅使用 Node 内置模块，推荐 Node 18+。
- 产物写入 `dist/`。`dist/*.paste.*` 是给用户粘贴的版本（已去掉每行前导空白，保证重复粘贴幂等）。
- `dist/stellaris.js` 由 `src/adapter.js` + `src/enhance.js` 拼接生成，供 jsDelivr 外链；`dist/page-end.cdn.paste.html` 是精简版页脚（配置段 + 两个条件注入器内联 + 外链脚本）。
- 只校验构建结果、不覆盖现有产物时，输出到临时目录：

  ```bash
  node build.js --out=/tmp/xm-build
  # 或
  XM_BUILD_OUT=dist/.preview node build.js
  ```

- `dist/` 是交付物，随源码一并提交（用户直接取用，不要求本地构建）。

## 自检

- 语法检查：对改动过的 `.js` 运行 `node --check`。
- 回归套件：`node tests/run.js`（前置条件与套件说明见 [tests/README.md](tests/README.md)）。
- 部署验证：见 [docs/deployment.md](docs/deployment.md)。
- 视觉 / 令牌改动：对照 [docs/visual-spec.md](docs/visual-spec.md)、[docs/tokens.md](docs/tokens.md) 与 [docs/qa-checklist.md](docs/qa-checklist.md)，并同步更新对应文档。

## 提交 PR

- 说明改动内容、原因与影响范围；涉及 `dist/` 产物时注明是否需要重新粘贴三个框。
- 不提交 `tests/*-result.json` 等本地产物（已被 `.gitignore` 忽略）。
- 若没有视觉或逻辑改动，请保持 `dist/custom.paste.css` / `dist/page-end.paste.html` 字节不变，避免让用户误以为必须重贴。
