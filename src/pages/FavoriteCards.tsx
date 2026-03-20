import { useEffect, useLayoutEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Star } from 'lucide-react'
import { getDeckIdsWithFavoriteCards, getFavoriteCardIds } from '../lib/favoriteCards'
import { getCachedDeck } from '../lib/deckCacheDb'
import { fetchManifest } from '../lib/manifest'
import type { DeckItem } from '../lib/schemas'
import { EmptyState } from '../components/EmptyState'
import { MobileHeaderCenteredTitle } from '../components/MobileHeaderCenteredTitle'
import { Button } from '../components/ui/button'
import { useMobileHeaderSlotSetter } from '../contexts/MobileHeaderSlotContext'
import { cn } from '../lib/utils'

/** 不少于该数量时显示折叠控件 */
const MIN_ITEMS_TO_COLLAPSE = 4
/** 超过该数量时默认收起列表 */
const DEFAULT_COLLAPSED_OVER = 8

interface Row {
  deckId: string
  deckTitle: string
  items: DeckItem[]
}

function isDeckListOpen(
  deckId: string,
  itemCount: number,
  expandedMap: Record<string, boolean>,
): boolean {
  const v = expandedMap[deckId]
  if (v !== undefined) return v
  return itemCount <= DEFAULT_COLLAPSED_OVER
}

export function FavoriteCards() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [deckExpanded, setDeckExpanded] = useState<Record<string, boolean>>({})
  const setMobileHeaderSlot = useMobileHeaderSlotSetter()

  function toggleDeckList(deckId: string, itemCount: number) {
    setDeckExpanded((prev) => {
      const cur = isDeckListOpen(deckId, itemCount, prev)
      return { ...prev, [deckId]: !cur }
    })
  }

  useLayoutEffect(() => {
    const set = setMobileHeaderSlot
    if (!set) return
    set(<MobileHeaderCenteredTitle>收藏题目</MobileHeaderCenteredTitle>)
    return () => set(null)
  }, [setMobileHeaderSlot])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const deckIds = getDeckIdsWithFavoriteCards()
      let manifestTitles: Record<string, string> = {}
      try {
        const m = await fetchManifest()
        manifestTitles = Object.fromEntries(m.decks.map((d) => [d.id, d.title]))
      } catch {
        /* 清单失败时仍展示 deckId */
      }
      const next: Row[] = []
      for (const deckId of deckIds) {
        const favIds = new Set(getFavoriteCardIds(deckId))
        if (favIds.size === 0) continue
        const cached = await getCachedDeck(deckId)
        if (!cached) {
          next.push({
            deckId,
            deckTitle: manifestTitles[deckId] ?? deckId,
            items: [],
          })
          continue
        }
        const items = cached.payload.items.filter((i) => favIds.has(i.id))
        if (items.length === 0) continue
        next.push({
          deckId,
          deckTitle: cached.payload.title,
          items,
        })
      }
      if (!cancelled) {
        setRows(next)
        setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const total = rows.reduce((n, r) => n + r.items.length, 0)

  if (loading) {
    return <p className="text-[color:var(--theme-text-muted)]">加载收藏题目…</p>
  }

  return (
    <div className="space-y-6">
      <div className="hidden md:block">
        <h1 className="text-2xl font-semibold text-[color:var(--theme-text)]">收藏题目</h1>
        <p className="mt-1 text-sm text-[color:var(--theme-text-muted)]">
          在学习页为题目点收藏后，会出现在此。按题库分组；同一库下题目较多时可折叠列表。点击「练习本库收藏」仅练该库已收藏卡片。
        </p>
      </div>

      {total === 0 ? (
        <EmptyState
          icon={Star}
          title="还没有收藏题目"
          description="在学习页为题目点收藏后，会出现在此。支持按题库分组，方便集中复习重点。"
        >
          <Button variant="outline" asChild>
            <Link to="/my">我的题库</Link>
          </Button>
          <Button asChild>
            <Link to="/">题库目录</Link>
          </Button>
        </EmptyState>
      ) : (
        <ul className="space-y-8">
          {rows.map((row) => {
            const n = row.items.length
            const collapsible = n >= MIN_ITEMS_TO_COLLAPSE
            const listOpen = collapsible ? isDeckListOpen(row.deckId, n, deckExpanded) : true

            return (
              <li key={row.deckId}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 max-w-full flex-1 items-center gap-2">
                    {collapsible ? (
                      <button
                        type="button"
                        aria-expanded={listOpen}
                        aria-controls={`fav-deck-${row.deckId}-list`}
                        aria-label={listOpen ? '收起题目列表' : '展开题目列表'}
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-surface-muted)_80%,var(--theme-surface))] text-[color:var(--theme-text)] transition hover:bg-[color:color-mix(in_srgb,var(--theme-accent)_14%,var(--theme-surface))]"
                        onClick={() => toggleDeckList(row.deckId, n)}
                      >
                        <ChevronDown
                          className={cn('size-5 transition-transform', !listOpen && '-rotate-90')}
                          aria-hidden
                        />
                      </button>
                    ) : null}
                    <h2
                      id={`fav-deck-${row.deckId}-title`}
                      className="min-w-0 text-lg font-medium text-[color:var(--theme-text)]"
                    >
                      {row.deckTitle}
                    </h2>
                    {collapsible ? (
                      <span className="shrink-0 text-xs tabular-nums text-[color:var(--theme-text-muted)]">
                        {n} 题
                      </span>
                    ) : null}
                  </div>
                  {row.items.length > 0 ? (
                    <Button size="sm" asChild>
                      <Link to={`/study/${row.deckId}?fav=1`}>练习本库收藏</Link>
                    </Button>
                  ) : (
                    <span className="text-sm font-medium text-[color:var(--theme-primary)]">
                      本地无题库正文，请到目录重新收藏该题库
                    </span>
                  )}
                </div>
                {row.items.length === 0 ? null : (
                  <ul
                    id={`fav-deck-${row.deckId}-list`}
                    hidden={collapsible && !listOpen}
                    className="divide-y divide-[color:color-mix(in_srgb,var(--theme-border)_72%,transparent)] overflow-hidden rounded-xl border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] shadow-sm"
                  >
                    {row.items.map((item) => (
                      <li key={item.id} className="px-4 py-3">
                        <p className="line-clamp-3 text-sm text-pretty text-[color:var(--theme-text-secondary)]">
                          {item.question.content}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
