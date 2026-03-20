import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { fetchManifest } from '../lib/manifest'
import type { Manifest, ManifestDeckEntry } from '../lib/schemas'
import { EmptyState } from '../components/EmptyState'
import { useMobileHeaderSlotSetter } from '../contexts/MobileHeaderSlotContext'

function CatalogMobileHeaderBar({
  query,
  onQueryChange,
}: {
  query: string
  onQueryChange: (v: string) => void
}) {
  return (
    <input
      type="search"
      enterKeyHint="search"
      placeholder="搜索题库…"
      value={query}
      onChange={(e) => onQueryChange(e.target.value)}
      aria-label="搜索题库"
      className="h-9 min-w-0 w-full flex-1 rounded-lg border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] px-3 text-sm text-[color:var(--theme-text)] shadow-sm outline-none ring-[color:var(--theme-ring)] focus:ring-2"
    />
  )
}

function matchesSearch(entry: ManifestDeckEntry, q: string): boolean {
  if (!q.trim()) return true
  const s = q.trim().toLowerCase()
  const hay = [
    entry.title,
    entry.description ?? '',
    entry.tags.join(' '),
    entry.id,
  ]
    .join(' ')
    .toLowerCase()
  return hay.includes(s)
}

/** 过滤用防抖延迟；清空关键词时立即恢复全量列表 */
const SEARCH_DEBOUNCE_MS = 200

export function Catalog() {
  const [manifest, setManifest] = useState<Manifest | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const setMobileHeaderSlot = useMobileHeaderSlotSetter()

  useEffect(() => {
    if (query === '') {
      setDebouncedQuery('')
      return
    }
    const id = window.setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [query])

  useLayoutEffect(() => {
    const set = setMobileHeaderSlot
    if (!set) return
    set(<CatalogMobileHeaderBar query={query} onQueryChange={setQuery} />)
    return () => set(null)
  }, [query, setMobileHeaderSlot, setQuery])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const m = await fetchManifest()
        if (!cancelled) setManifest(m)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : '加载失败')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    if (!manifest) return []
    return manifest.decks.filter((d) => matchesSearch(d, debouncedQuery))
  }, [manifest, debouncedQuery])

  if (loading) {
    return <p className="text-[color:var(--theme-text-muted)]">加载题库目录…</p>
  }
  if (error) {
    return <p className="text-red-600 dark:text-red-400">{error}</p>
  }
  if (!manifest) return null

  return (
    <div className="space-y-6">
      <div className="hidden md:block">
        <h1 className="text-2xl font-semibold text-[color:var(--theme-text)]">题库目录</h1>
        <p className="mt-1 text-sm text-[color:var(--theme-text-muted)]">
          搜索仅针对清单中的标题、简介与标签；题目全文需在收藏后于本地浏览。
        </p>
      </div>
      <input
        type="search"
        enterKeyHint="search"
        placeholder="搜索题库…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="搜索题库"
        className="hidden w-full rounded-lg border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] px-4 py-2.5 text-[color:var(--theme-text)] shadow-sm outline-none ring-[color:var(--theme-ring)] focus:ring-2 md:block"
      />
      <ul className="space-y-3">
        {filtered.map((d) => (
          <li key={d.id}>
            <Link
              to={`/deck/${d.id}/overview`}
              className="block rounded-xl border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] p-4 shadow-sm transition hover:border-[color:color-mix(in_srgb,var(--theme-primary)_45%,var(--theme-border))] hover:shadow-md hover:shadow-[color:color-mix(in_srgb,var(--theme-primary)_10%,transparent)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-lg font-medium text-[color:var(--theme-text)]">{d.title}</h2>
                <span className="shrink-0 rounded-full border border-[color:color-mix(in_srgb,var(--theme-border)_78%,var(--theme-primary)_22%)] bg-[color:color-mix(in_srgb,var(--theme-accent)_18%,var(--theme-surface-muted))] px-2 py-0.5 text-xs tabular-nums font-medium text-[color:var(--theme-text-secondary)]">
                  {d.itemCount} 题 · v{d.version}
                </span>
              </div>
              {d.description ? (
                <p className="mt-2 line-clamp-2 text-sm text-[color:var(--theme-text-muted)]">
                  {d.description}
                </p>
              ) : null}
              {d.tags.length > 0 ? (
                <p className="mt-2 text-xs text-[color:var(--theme-primary)]">{d.tags.join(' · ')}</p>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
      {filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={debouncedQuery.trim() ? '没有匹配的题库' : '目录为空'}
          description={
            debouncedQuery.trim()
              ? '试试更短的关键词，或清空搜索框浏览全部题库。'
              : '当前清单中没有可用题库，请检查网络或稍后重试。'
          }
        />
      ) : null}
    </div>
  )
}
