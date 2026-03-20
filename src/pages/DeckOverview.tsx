import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { fetchManifest } from '../lib/manifest'
import type { ManifestDeckEntry } from '../lib/schemas'
import { isDeckFavorite } from '../lib/favoriteDecks'
import { favoriteAndDownloadDeck } from '../lib/deckActions'
import { getCachedDeck } from '../lib/deckCacheDb'
import { Button } from '../components/ui/button'
import { useMobileHeaderSlotSetter } from '../contexts/MobileHeaderSlotContext'

function DeckOverviewMobileHeader({ title }: { title: string }) {
  return (
    <div className="relative w-full min-w-0">
      <Button
        variant="ghost"
        size="icon"
        className="relative z-10 h-9 w-9 shrink-0 text-[color:var(--theme-text-muted)]"
        asChild
      >
        <Link to="/" aria-label="返回题库">
          <ChevronLeft className="size-5" aria-hidden />
        </Link>
      </Button>
      <p
        className="absolute inset-y-0 left-9 right-9 flex min-w-0 items-center justify-center text-center text-sm font-semibold tracking-tight text-[color:var(--theme-text)]"
        title={title}
      >
        <span className="min-w-0 max-w-full truncate">{title}</span>
      </p>
    </div>
  )
}

export function DeckOverview() {
  const { deckId } = useParams<{ deckId: string }>()
  const navigate = useNavigate()
  const [entry, setEntry] = useState<ManifestDeckEntry | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [fav, setFav] = useState(false)

  useEffect(() => {
    if (!deckId) return
    setFav(isDeckFavorite(deckId))
  }, [deckId])

  useEffect(() => {
    if (!deckId) {
      setError('缺少题库 id')
      setLoading(false)
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const m = await fetchManifest()
        const e = m.decks.find((x) => x.id === deckId)
        if (!e) {
          if (!cancelled) setError('未找到该题库')
        } else if (!cancelled) {
          setEntry(e)
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : '加载失败')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [deckId])

  const mobileHeaderTitle =
    entry?.title ?? (loading ? '加载中…' : error ?? '题库')

  const setMobileHeaderSlot = useMobileHeaderSlotSetter()

  useLayoutEffect(() => {
    const set = setMobileHeaderSlot
    if (!set) return
    set(<DeckOverviewMobileHeader title={mobileHeaderTitle} />)
    return () => set(null)
  }, [setMobileHeaderSlot, mobileHeaderTitle])

  async function onFavorite() {
    if (!deckId || !entry) return
    setBusy(true)
    setError(null)
    try {
      await favoriteAndDownloadDeck(deckId, entry.file, entry.version)
      setFav(true)
      navigate(`/study/${deckId}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : '收藏失败')
    } finally {
      setBusy(false)
    }
  }

  async function goStudyIfCached() {
    if (!deckId) return
    const c = await getCachedDeck(deckId)
    if (c) navigate(`/study/${deckId}`)
  }

  if (loading) return <p className="text-zinc-500">加载总览…</p>
  if (error && !entry) return <p className="text-red-600 dark:text-red-400">{error}</p>
  if (!entry) return null

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 hidden text-[color:var(--theme-primary)] md:inline-flex"
        asChild
      >
        <Link to="/">← 返回题库</Link>
      </Button>
      <div>
        <h1 className="hidden text-2xl font-semibold text-[color:var(--theme-text)] md:block">{entry.title}</h1>
        <p className="mt-2 text-sm text-zinc-500">
          {entry.itemCount} 题 · 清单版本 v{entry.version}
        </p>
        {entry.description ? (
          <p className="mt-4 text-zinc-700 dark:text-zinc-300">{entry.description}</p>
        ) : null}
        {entry.tags.length > 0 ? (
          <p className="mt-3 text-sm text-[color:var(--theme-primary)]">{entry.tags.join(' · ')}</p>
        ) : null}
      </div>
      {entry.samplePreview && entry.samplePreview.length > 0 ? (
        <div className="rounded-xl border border-[color:var(--theme-card-shell-border)] bg-[color:var(--theme-card-shell-bg)] p-4 shadow-[var(--theme-card-shadow)]">
          <h2 className="text-sm font-medium text-[color:var(--theme-text-muted)]">内容预览</h2>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-[color:var(--theme-text-secondary)] marker:text-[color:var(--theme-primary)]">
            {entry.samplePreview.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      <div className="flex w-full flex-wrap items-center justify-center gap-3">
        {!fav ? (
          <Button type="button" disabled={busy} onClick={() => void onFavorite()}>
            {busy ? '正在下载…' : '收藏题库（下载到本地）'}
          </Button>
        ) : (
          <>
            <Button type="button" onClick={() => void goStudyIfCached()}>
              开始学习
            </Button>
            <span className="text-sm text-zinc-500">已在「我的题库」中</span>
          </>
        )}
      </div>
    </div>
  )
}
