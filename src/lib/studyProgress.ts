const PREFIX = 'smartdeck:lastStudy:'

export type StudyModePersist = 'question' | 'memory'

export type StudyCheckpoint = {
  index: number
  flipped: boolean
  mode: StudyModePersist
}

function storageKey(deckId: string, onlyFav: boolean) {
  return `${PREFIX}${deckId}${onlyFav ? ':fav' : ''}`
}

export function readStudyCheckpoint(deckId: string, onlyFav: boolean): StudyCheckpoint | null {
  try {
    const raw = localStorage.getItem(storageKey(deckId, onlyFav))
    if (!raw) return null
    const o = JSON.parse(raw) as unknown
    if (!o || typeof o !== 'object') return null
    const rec = o as Record<string, unknown>
    const index = rec.index
    const flipped = rec.flipped
    const mode = rec.mode
    if (typeof index !== 'number' || !Number.isFinite(index)) return null
    if (typeof flipped !== 'boolean') return null
    if (mode !== 'question' && mode !== 'memory') return null
    return { index: Math.max(0, Math.floor(index)), flipped, mode }
  } catch {
    return null
  }
}

export function writeStudyCheckpoint(deckId: string, onlyFav: boolean, c: StudyCheckpoint) {
  try {
    localStorage.setItem(storageKey(deckId, onlyFav), JSON.stringify(c))
  } catch {
    /* quota / private mode */
  }
}
