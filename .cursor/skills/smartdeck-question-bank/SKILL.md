---
name: smartdeck-question-bank
description: Generates and maintains SmartDeck question bank JSON under public/decks/ with index.json manifest and version bumps. Use when the user asks to create, edit, merge, tag, or validate SmartDeck decks or flashcard content for this repository.
---

# SmartDeck 题库 Skill

## 必读规范

完整流程与字段说明见仓库根目录：**[docs/agents/smartdeck-question-bank.md](../../../docs/agents/smartdeck-question-bank.md)**。

## 执行前检查清单

1. 文件写入 **`public/decks/`**，并更新 **`public/decks/index.json`**
2. 每条清单含 **`version`**（正整数）；改正文则 **递增**
3. 每个 **`items[].id`** 稳定唯一
4. **`itemCount`** 等于 `items.length`
5. 输出前对照 **[docs/question-bank.schema.json](../../../docs/question-bank.schema.json)** 语义自检
6. **`question.content` / `answer.content`**：按 **GFM Markdown** 编写（列表、加粗、围栏代码、`mermaid` 语言流程图代码块等）；解析与示例代码放在 `answer.content`

## 协同

需要发散或润色时，可结合用户本机已安装的 **brainstorming**、**every-style-editor** 等 Skill，勿写死绝对路径。
