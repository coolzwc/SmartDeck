import { parseDeck } from './schemas'
import { putCachedDeck, deleteCachedDeck, getCachedDeck } from './deckCacheDb'
import { fetchDeckJson } from './manifest'
import { addFavoriteDeck, removeFavoriteDeck } from './favoriteDecks'
import { clearFavoriteCardsForDeck, pruneFavoriteCards } from './favoriteCards'
import { isRemoteNewer } from './schemas'

/** 收藏并首次下载全文写入 IDB */
export async function favoriteAndDownloadDeck(deckId: string, file: string, remoteVersion: number) {
  const raw = await fetchDeckJson(file)
  const parsed = parseDeck(raw)
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => i.message).join('; ')
    throw new Error(`题库格式无效: ${msg}`)
  }
  const deck = parsed.data
  if (deck.id !== deckId) {
    throw new Error(`题库 id 与清单不一致（文件内 ${deck.id}，清单 ${deckId}）`)
  }
  addFavoriteDeck(deckId)
  await putCachedDeck({
    deckId,
    payload: deck,
    cachedVersion: remoteVersion,
    updatedAt: Date.now(),
  })
}

/** 用户确认更新已收藏题库 */
export async function updateCachedDeckFromRemote(deckId: string, file: string, remoteVersion: number) {
  const raw = await fetchDeckJson(file)
  const parsed = parseDeck(raw)
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => i.message).join('; ')
    throw new Error(`题库格式无效: ${msg}`)
  }
  const deck = parsed.data
  const validIds = new Set(deck.items.map((i) => i.id))
  pruneFavoriteCards(deckId, validIds)
  await putCachedDeck({
    deckId,
    payload: deck,
    cachedVersion: remoteVersion,
    updatedAt: Date.now(),
  })
}

export async function unfavoriteDeck(deckId: string) {
  removeFavoriteDeck(deckId)
  clearFavoriteCardsForDeck(deckId)
  await deleteCachedDeck(deckId)
}

export async function checkUpdateAvailable(
  deckId: string,
  remoteVersion: number
): Promise<boolean> {
  const cached = await getCachedDeck(deckId)
  if (!cached) return false
  return isRemoteNewer(remoteVersion, cached.cachedVersion)
}
