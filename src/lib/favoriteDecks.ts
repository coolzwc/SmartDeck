const KEY = 'smartdeck:favoriteDeckIds'

function readIds(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function writeIds(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify([...new Set(ids)]))
}

export function getFavoriteDeckIds(): string[] {
  return readIds()
}

export function isDeckFavorite(deckId: string): boolean {
  return readIds().includes(deckId)
}

export function addFavoriteDeck(deckId: string) {
  const ids = readIds()
  if (!ids.includes(deckId)) writeIds([...ids, deckId])
}

export function removeFavoriteDeck(deckId: string) {
  writeIds(readIds().filter((id) => id !== deckId))
}
