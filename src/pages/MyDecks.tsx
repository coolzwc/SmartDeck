import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchManifest } from '../lib/manifest'
import { getFavoriteDeckIds } from '../lib/favoriteDecks'
import { getCachedDeck } from '../lib/deckCacheDb'
import { checkUpdateAvailable, unfavoriteDeck, updateCachedDeckFromRemote } from '../lib/deckActions'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { MobileHeaderCenteredTitle } from '../components/MobileHeaderCenteredTitle'
import { Button } from '../components/ui/button'
import { useMobileHeaderSlotSetter } from '../contexts/MobileHeaderSlotContext'
import { BookMarked } from 'lucide-react'

interface RowState {
  deckId: string
  title: string
  file: string
  remoteVersion: number
  cachedVersion: number | null
  updateAvailable: boolean
}

export function MyDecks() {
  const [rows, setRows] = useState<RowState[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [removeTarget, setRemoveTarget] = useState<{ deckId: string; title: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const manifest = await fetchManifest()
      const favIds = getFavoriteDeckIds()
      const next: RowState[] = []
      for (const id of favIds) {
        const entry = manifest.decks.find((d) => d.id === id)
        if (!entry) continue
        const cached = await getCachedDeck(id)
        const cachedVersion = cached?.cachedVersion ?? null
        const updateAvailable = await checkUpdateAvailable(id, entry.version)
        next.push({
          deckId: id,
          title: entry.title,
          file: entry.file,
          remoteVersion: entry.version,
          cachedVersion,
          updateAvailable,
        })
      }
      setRows(next)
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const setMobileHeaderSlot = useMobileHeaderSlotSetter()

  useLayoutEffect(() => {
    const set = setMobileHeaderSlot
    if (!set) return
    set(<MobileHeaderCenteredTitle>我的题库</MobileHeaderCenteredTitle>)
    return () => set(null)
  }, [setMobileHeaderSlot])

  async function onUpdate(deckId: string, file: string, remoteVersion: number) {
    setBusyId(deckId)
    setError(null)
    try {
      await updateCachedDeckFromRemote(deckId, file, remoteVersion)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : '更新失败')
    } finally {
      setBusyId(null)
    }
  }

  async function confirmRemove() {
    if (!removeTarget) return
    const { deckId } = removeTarget
    setBusyId(deckId)
    try {
      await unfavoriteDeck(deckId)
      setRemoveTarget(null)
      await load()
    } finally {
      setBusyId(null)
    }
  }

  const removePending =
    removeTarget !== null && busyId === removeTarget.deckId

  if (loading) {
    return <p className="text-[color:var(--theme-text-muted)]">加载…</p>
  }

  return (
    <div className="space-y-6">
      <ConfirmDialog
        open={removeTarget !== null}
        onOpenChange={(next) => {
          if (!next && removePending) return
          if (!next) setRemoveTarget(null)
        }}
        title="取消收藏该题库？"
        description={
          removeTarget
            ? `「${removeTarget.title}」将从本机移除，已下载内容与该库下的题目收藏也会被清除，且不可恢复。`
            : ''
        }
        confirmLabel="确认取消收藏"
        cancelLabel="保留"
        onConfirm={() => void confirmRemove()}
        confirmPending={removePending}
        blockDismiss={removePending}
      />
      <div className="hidden md:block">
        <h1 className="text-2xl font-semibold text-[color:var(--theme-text)]">我的题库</h1>
        <p className="mt-1 text-sm text-[color:var(--theme-text-muted)]">
          仅已收藏题库会保存在本机。清单版本高于本地时显示更新提示，需手动点更新。
        </p>
      </div>
      {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
      {rows.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="还没有收藏题库"
          description="在题库目录中打开任意题库总览，点击收藏即可下载到本机。收藏后会出现在这里，可随时学习与更新。"
        >
          <Button asChild>
            <Link to="/">去题库目录</Link>
          </Button>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li
              key={r.deckId}
              className="flex flex-col gap-3 rounded-xl border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] p-4 shadow-sm transition sm:flex-row sm:items-center sm:justify-between hover:border-[color:color-mix(in_srgb,var(--theme-primary)_45%,var(--theme-border))] hover:shadow-md hover:shadow-[color:color-mix(in_srgb,var(--theme-primary)_10%,transparent)]"
            >
              <div>
                <h2 className="font-medium text-[color:var(--theme-text)]">{r.title}</h2>
                <p className="mt-1 text-xs text-[color:var(--theme-text-muted)]">
                  本地 v{r.cachedVersion ?? '—'} · 远端 v{r.remoteVersion}
                  {r.updateAvailable ? (
                    <span className="ml-2 font-medium text-[color:var(--theme-accent-strong)]">有更新</span>
                  ) : null}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" asChild>
                  <Link to={`/study/${r.deckId}`}>学习</Link>
                </Button>
                {r.updateAvailable ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="border-[color:color-mix(in_srgb,var(--theme-accent-strong)_55%,var(--theme-border))] bg-[color:color-mix(in_srgb,var(--theme-accent)_28%,var(--theme-surface))] text-[color:var(--theme-text)] hover:bg-[color:color-mix(in_srgb,var(--theme-accent)_38%,var(--theme-surface-muted))]"
                    disabled={busyId === r.deckId}
                    onClick={() => void onUpdate(r.deckId, r.file, r.remoteVersion)}
                  >
                    {busyId === r.deckId ? '更新中…' : '更新到最新'}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyId === r.deckId}
                  onClick={() => setRemoveTarget({ deckId: r.deckId, title: r.title })}
                >
                  取消收藏
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
