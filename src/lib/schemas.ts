import { z } from 'zod'

/** 清单中单个题库条目（含总览 + 同步 version，用整数便于比较） */
export const manifestDeckEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string().optional(),
  tags: z.array(z.string()).default([]),
  itemCount: z.number().int().nonnegative(),
  version: z.number().int().positive(),
  file: z.string().min(1),
  samplePreview: z.array(z.string()).optional(),
})

export const manifestSchema = z.object({
  version: z.number().int().positive().optional(),
  decks: z.array(manifestDeckEntrySchema).min(1),
})

export type Manifest = z.infer<typeof manifestSchema>
export type ManifestDeckEntry = z.infer<typeof manifestDeckEntrySchema>

const contentBlockSchema = z.object({
  type: z.literal('text'),
  content: z.string(),
})

export const deckItemSchema = z.object({
  id: z.string().min(1),
  tags: z.array(z.string()).default([]),
  question: contentBlockSchema,
  answer: contentBlockSchema,
  feynmanPrompt: z.string().optional(),
  source: z.string().optional(),
})

export const deckSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string().optional(),
  version: z.number().int().positive(),
  language: z.string().optional(),
  tags: z.array(z.string()).default([]),
  items: z.array(deckItemSchema).min(1),
})

export type Deck = z.infer<typeof deckSchema>
export type DeckItem = z.infer<typeof deckItemSchema>

export function parseManifest(data: unknown) {
  return manifestSchema.safeParse(data)
}

export function parseDeck(data: unknown) {
  return deckSchema.safeParse(data)
}

/** 比较远端与本地缓存版本：均为正整数时 numeric 比较 */
export function isRemoteNewer(remote: number, cached: number): boolean {
  return remote > cached
}
