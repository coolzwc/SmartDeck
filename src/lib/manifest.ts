import { assetUrl } from './paths'
import { parseManifest, type Manifest } from './schemas'

let memoryManifest: Manifest | null = null

export async function fetchManifest(): Promise<Manifest> {
  const url = assetUrl('decks/index.json')
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(`无法加载题库清单 (${res.status})`)
  const json: unknown = await res.json()
  const parsed = parseManifest(json)
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => i.message).join('; ')
    throw new Error(`清单格式无效: ${msg}`)
  }
  memoryManifest = parsed.data
  return parsed.data
}

export function getManifestFromMemory(): Manifest | null {
  return memoryManifest
}

export async function fetchDeckJson(file: string): Promise<unknown> {
  const url = assetUrl(`decks/${file}`)
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(`无法加载题库 (${res.status})`)
  return res.json()
}
