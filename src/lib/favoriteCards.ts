const PREFIX = 'smartdeck:favCards:'

function key(deckId: string) {
  return `${PREFIX}${deckId}`
}

/** 所有存在「收藏题目」记录的题库 id（含本地已无正文缓存的 id） */
export function getDeckIdsWithFavoriteCards(): string[] {
  const out: string[] = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k?.startsWith(PREFIX)) continue
      const deckId = k.slice(PREFIX.length)
      if (!deckId) continue
      if (getFavoriteCardIds(deckId).length > 0) out.push(deckId)
    }
  } catch {
    /* ignore */
  }
  return [...new Set(out)]
}

export function getFavoriteCardIds(deckId: string): string[] {
  try {
    const raw = localStorage.getItem(key(deckId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function write(deckId: string, ids: string[]) {
  localStorage.setItem(key(deckId), JSON.stringify([...new Set(ids)]))
}

export function isCardFavorite(deckId: string, itemId: string): boolean {
  return getFavoriteCardIds(deckId).includes(itemId)
}

export function toggleCardFavorite(deckId: string, itemId: string): boolean {
  const ids = getFavoriteCardIds(deckId)
  const has = ids.includes(itemId)
  if (has) write(deckId, ids.filter((id) => id !== itemId))
  else write(deckId, [...ids, itemId])
  return !has
}

/** 手动更新题库后：去掉已不存在于题目列表中的收藏 id */
export function pruneFavoriteCards(deckId: string, validItemIds: Set<string>) {
  const ids = getFavoriteCardIds(deckId).filter((id) => validItemIds.has(id))
  write(deckId, ids)
}

export function clearFavoriteCardsForDeck(deckId: string) {
  localStorage.removeItem(key(deckId))
}
