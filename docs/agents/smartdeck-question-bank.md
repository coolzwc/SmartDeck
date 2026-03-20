# SmartDeck 题库 — Agent 写作规范

生成或修改题库时**必须**遵守本文与 [question-bank-format.md](../question-bank-format.md)、[question-bank.schema.json](../question-bank.schema.json)。

## 输出路径

- 题库文件：`public/decks/<name>.json`
- 每增删改一个题库，**同步更新** `public/decks/index.json` 中对应条目
- 修改任意题库正文后，将该条目在清单中的 **`version` 递增**（正整数）

## 清单条目必填

`id`、`title`、`itemCount`、`version`、`file`，以及用于总览的 `description` / `tags` / `samplePreview`（建议提供，便于用户决策是否收藏）。

## 正文结构

- 根级：`id`、`title`、`version`（与清单可一致或独立，建议与清单 `version` 同步 bump）、`items[]`
- 每个 `item`：**稳定唯一** `id`（勿随文案微调随意改名，否则用户卡片收藏会失效）
- `question` / `answer`：`{ "type": "text", "content": "..." }` — `content` 使用 **GFM Markdown**（列表、**加粗**、围栏代码、表格、` ```mermaid ` 流程图等）；Agent 生成解析时优先用 Markdown 组织要点与示例代码。
- 可选 `feynmanPrompt`：覆盖默认费曼引导文案

## 工作流建议

1. 理解源材料 → 拆成 `items`
2. 补全 `answer`，必要时写 `feynmanPrompt`
3. 自检与 schema 一致，`itemCount` 与 `items.length` 一致
4. 合并多文件时按 `item.id` 去重，合并 `tags` 需统一风格

## 与其他 Skill 协同

若需发散知识点或润色表述，可使用用户本机已安装的 **brainstorming**、**every-style-editor** 等 Skill（路径因环境而异，不写死绝对路径）。

## 输出纪律

- 交付合法 JSON；可用 markdown 代码块包裹 `json`
- UTF-8，中文标点与排版保持一致即可
