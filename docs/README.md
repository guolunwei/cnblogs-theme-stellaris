# 文档导航

「星轨 Stellaris」的文档按读者角色划分。第一次接触建议先读根目录 [README](../README.md) 的「快速开始」。

## 使用者

| 文档 | 内容 |
|---|---|
| [README · 快速开始](../README.md#快速开始) | 安装前准备、两种安装方式的文件对照与粘贴规则 |
| [deployment.md](deployment.md) | 三框安装流程、保存后核验、CDN 缓存、故障排查与回滚 |
| [configuration.md](configuration.md) | `window.XM` 配置字段、默认值、非法值回落规则 |
| [CHANGELOG.md](../CHANGELOG.md) | 版本变更记录 |

## 设计与主题开发

| 文档 | 内容 |
|---|---|
| [visual-spec.md](visual-spec.md) | 深空极光 · 玻璃质感的视觉规范：色彩、排版标尺、材质与组件形态 |
| [tokens.md](tokens.md) | `src/tokens.css` 设计令牌表、浅色对照、玻璃三层背景写法、自检命令 |
| [components.md](components.md) | 组件契约：DOM 归属、状态类、样式边界与令牌消费 |
| [adapter.md](adapter.md) | 选择器适配层 `src/adapter.js`、`XM_SELECTORS` 注册表与 `selectors` 覆盖 |

## 验证与贡献

| 文档 | 内容 |
|---|---|
| [qa-checklist.md](qa-checklist.md) | 验收断言清单、环境矩阵与降级契约 |
| [tests/README.md](../tests/README.md) | CDP 回归套件说明、运行方式与结果解读 |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | 贡献前提、改动位置、构建与提交约定 |

## 资源

- [assets/stellaris-mark.svg](assets/stellaris-mark.svg)：品牌双星芒标志
- [assets/og-cover.svg](assets/og-cover.svg)：社交分享封面（SVG 源文件；各平台 `og:image` 需要位图时由仓库所有者导出 PNG 后上传）
