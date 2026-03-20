import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Deck } from './schemas'

const DB_NAME = 'smartdeck'
const DB_VERSION = 1
const STORE = 'decks'

export interface CachedDeckRecord {
  deckId: string
  payload: Deck
  cachedVersion: number
  updatedAt: number
}

interface SmartDeckSchema extends DBSchema {
  [STORE]: {
    key: string
    value: CachedDeckRecord
  }
}

let dbPromise: Promise<IDBPDatabase<SmartDeckSchema>> | null = null

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<SmartDeckSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'deckId' })
        }
      },
    })
  }
  return dbPromise
}

export async function getCachedDeck(deckId: string): Promise<CachedDeckRecord | undefined> {
  const db = await getDb()
  return db.get(STORE, deckId)
}

export async function putCachedDeck(record: CachedDeckRecord): Promise<void> {
  const db = await getDb()
  await db.put(STORE, record)
}

export async function deleteCachedDeck(deckId: string): Promise<void> {
  const db = await getDb()
  await db.delete(STORE, deckId)
}
