# SmartDeck 题库 JSON 格式说明

## 清单 `public/decks/index.json`

用于目录与总览，**体积小**。每个题库一条记录：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 与题库文件内 `id` 一致 |
| `title` | string | 是 | 标题 |
| `description` | string | 否 | 短介绍 |
| `tags` | string[] | 否 | 标签 |
| `itemCount` | number | 是 | 题目数量（应与正文一致） |
| `version` | number | 是 | **正整数**，每次改该库正文需递增 |
| `file` | string | 是 | 相对 `decks/` 的文件名，如 `sample.json` |
| `samplePreview` | string[] | 否 | 少量题干摘要，非全量题目 |

根级可含 `version`（清单自身版本，可选）。

## 题库正文 `public/decks/*.json`

与 [question-bank.schema.json](question-bank.schema.json) 一致。要点：

- `items[].id` **稳定唯一**，用于卡片收藏与更新后裁剪。
- 修改正文后必须同步更新 `index.json` 中对应条的 **`version`**，否则客户端不会提示「有更新」。
- `question.content` 与 `answer.content`（`type` 仍为 `"text"`）按 **GFM（GitHub Flavored Markdown）** 渲染：标题、列表、表格、链接、行内/围栏代码、**Mermaid** 流程图（围栏语言 `mermaid`）等。纯文本不写任何标记时表现与原先一致。

## 应用行为摘要

- 仅用户**收藏**的题库会下载全文并写入 **IndexedDB**。
- 清单 `version` 高于本地 `cachedVersion` 时**只提示**，用户手动点「更新」才覆盖本地。
