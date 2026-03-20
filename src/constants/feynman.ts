/** 记忆模式默认费曼引导（可被题目 feynmanPrompt 覆盖） */
export const DEFAULT_FEYNMAN_LINES = [
  '用你自己的话解释这个概念（假装讲给完全不懂的人听）。',
  '举一个具体例子帮助理解。',
  '哪里还不清楚？写下来，翻背面核对。',
] as const

export function defaultFeynmanBlock(): string {
  return DEFAULT_FEYNMAN_LINES.join('\n')
}
