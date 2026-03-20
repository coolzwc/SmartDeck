# 界面主题

应用使用 **Theme Factory · Ocean Depths（深海）** 配色体系：

| 角色 | 浅色 | 深色 |
|------|------|------|
| 主色 Teal | `#2d8b8b` | `#52b8b8` |
| 辅色 Seafoam | `#a8dadc` | `#a8dadc` |
| 背景 Navy/Cream | 奶油 `#f1faee` | 深海 `#1a2332` |
| 正文 | `#1a2332` | `#f1faee` |

设计变量定义在 `src/index.css` 的 `:root` 与 `.dark` 中；侧栏底部 **设置** 可选浅色 / 深色 / 跟随系统（`localStorage` 键 `smartdeck:theme`）。`html` 上的 `.dark` / `.light` 与 Tailwind `dark:` 变体一致。JS 加载前仍可用 `prefers-color-scheme` 作为首屏回退。

学习卡片另有一组 `--theme-card-*`（壳层边框/背景/阴影与正反面渐变），在 `DeckStudy` 中引用。
