import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Brain,
  HelpCircle,
  Library,
  MoreVertical,
} from 'lucide-react'
import { getCachedDeck } from '../lib/deckCacheDb'
import type { DeckItem } from '../lib/schemas'
import { defaultFeynmanBlock } from '../constants/feynman'
import {
  getFavoriteCardIds,
  isCardFavorite,
  toggleCardFavorite,
} from '../lib/favoriteCards'
import { readStudyCheckpoint, writeStudyCheckpoint } from '../lib/studyProgress'
import { CardMarkdown } from '../components/CardMarkdown'
import { Button } from '../components/ui/button'
import { markdownToPlainPreview } from '../lib/markdown/stackPreview'
import { useMobileHeaderSlotSetter } from '../contexts/MobileHeaderSlotContext'
import { useStudyCardDrag } from '../contexts/StudyCardDragContext'
import { cn } from '../lib/utils'

const SHORTCUTS_KEY = 'smartdeck:shortcuts-seen'

type StudyMode = 'question' | 'memory'

const SWIPE_THRESHOLD = 64
const EXIT_DURATION = 0.2
/** 拖拽约此距离时底层卡接近与顶层对齐（层叠「展开」） */
const STACK_PULL_PX = 168
/** 超过此位移才开始显示层叠预览，静止时不露出下层卡 */
const STACK_REVEAL_MIN_PX = 14

/**
 * 与可视区高度比较时的容差。用「内层 scrollHeight vs 外层 clientHeight」，并留足余量，
 * 避免 flex/亚像素/行高盒与 scrollHeight 不一致导致短题误开 overflow:auto（仍出现滚动条/滚动槽）。
 */
const CARD_SCROLL_OVERFLOW_SLOP_PX = 12
/** 连续点击间隔小于此值且 ≥2 次视为双击，用于收藏；略大于系统双击间隔以兼顾触控 */
const CARD_DOUBLE_ACTIVATION_MS = 340

function isStudyCardInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(target.closest('a,button,[role="link"],input,textarea,select,label'))
}

/** 仅在正文真实溢出时允许纵向滚动，避免短题也出现滚动条/滚动槽 */
function CardFaceScroll({
  measureKey,
  children,
}: {
  measureKey: string
  children: ReactNode
}) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return

    const sync = () => {
      const available = outer.clientHeight
      if (available <= 0) return
      const contentH = inner.scrollHeight
      const needs = contentH > available + CARD_SCROLL_OVERFLOW_SLOP_PX
      outer.style.overflowY = needs ? 'auto' : 'hidden'
      if (needs) {
        outer.classList.add('card-body-scroll--active')
      } else {
        outer.classList.remove('card-body-scroll--active')
      }
    }

    const syncSoon = () => {
      sync()
      requestAnimationFrame(() => {
        sync()
        requestAnimationFrame(() => {
          sync()
        })
      })
    }

    syncSoon()

    const ro = new ResizeObserver(() => {
      requestAnimationFrame(sync)
    })
    ro.observe(outer)
    ro.observe(inner)

    let cancelled = false
    void document.fonts?.ready?.then(() => {
      if (!cancelled) requestAnimationFrame(sync)
    })

    return () => {
      cancelled = true
      outer.classList.remove('card-body-scroll--active')
      ro.disconnect()
    }
  }, [measureKey])

  return (
    <div
      ref={outerRef}
      className="card-body-scroll min-h-0 min-w-0 flex-1"
    >
      {/* flow-root：避免子元素 margin 与外层折叠导致高度量错 */}
      <div ref={innerRef} className="min-w-0 [display:flow-root]">
        {children}
      </div>
    </div>
  )
}

type StudyMobileHeaderCompactProps = {
  title: string
  mode: StudyMode
  setMode: (m: StudyMode) => void
  setFlipped: Dispatch<SetStateAction<boolean>>
  onlyFav: boolean
  setOnlyFav: (v: boolean) => void
  setIndex: Dispatch<SetStateAction<number>>
  starredNow: boolean
  toggleStar: () => void
}

/** 移动端顶栏：返回 + 题库名 + 收藏本卡 + 更多（页码在卡片区展示） */
function StudyMobileHeaderCompact({
  title,
  mode,
  setMode,
  setFlipped,
  onlyFav,
  setOnlyFav,
  setIndex,
  starredNow,
  toggleStar,
}: StudyMobileHeaderCompactProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const closePointer = (e: MouseEvent) => {
      if (wrapRef.current?.contains(e.target as Node)) return
      setMenuOpen(false)
    }
    const closeKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', closePointer)
    document.addEventListener('keydown', closeKey)
    return () => {
      document.removeEventListener('mousedown', closePointer)
      document.removeEventListener('keydown', closeKey)
    }
  }, [menuOpen])

  return (
    <div ref={wrapRef} className="relative flex w-full min-w-0 items-center gap-2">
      <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" asChild>
        <Link to="/my" aria-label="返回我的题库">
          <ChevronLeft className="size-5" />
        </Link>
      </Button>
      <p
        className="min-w-0 flex-1 truncate px-1 text-center text-sm font-medium text-[color:var(--theme-text)]"
        title={title}
      >
        {title}
      </p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          'h-9 w-9 shrink-0',
          starredNow ? 'text-amber-500' : 'text-zinc-400 dark:text-zinc-500'
        )}
        onClick={toggleStar}
        aria-label={starredNow ? '取消收藏本卡' : '收藏本卡'}
        aria-pressed={starredNow}
      >
        <Star className="size-5" fill={starredNow ? 'currentColor' : 'none'} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0 text-zinc-600 dark:text-zinc-300"
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label="更多选项"
        onClick={() => setMenuOpen((o) => !o)}
      >
        <MoreVertical className="size-5" />
      </Button>

      {menuOpen ? (
        <div
          className="absolute right-0 top-[calc(100%+6px)] z-50 min-w-[12.5rem] rounded-xl border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] py-2 shadow-lg"
          role="menu"
        >
          <div className="px-2 pb-2 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
            学习模式
          </div>
          <div className="flex gap-1 px-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMode('question')
                setFlipped(false)
                setMenuOpen(false)
              }}
              className={cn(
                'flex flex-1 items-center justify-center gap-1 rounded-lg py-2 text-xs font-medium',
                mode === 'question'
                  ? 'bg-[color:var(--theme-nav-active-bg)] text-[color:var(--theme-primary)]'
                  : 'text-[color:var(--theme-text-muted)] hover:bg-[color-mix(in_srgb,var(--theme-text)_6%,var(--theme-surface))]'
              )}
            >
              <HelpCircle className="size-3.5 shrink-0" aria-hidden />
              问题
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMode('memory')
                setFlipped(false)
                setMenuOpen(false)
              }}
              className={cn(
                'flex flex-1 items-center justify-center gap-1 rounded-lg py-2 text-xs font-medium',
                mode === 'memory'
                  ? 'bg-[color:var(--theme-nav-active-bg)] text-[color:var(--theme-primary)]'
                  : 'text-[color:var(--theme-text-muted)] hover:bg-[color-mix(in_srgb,var(--theme-text)_6%,var(--theme-surface))]'
              )}
            >
              <Brain className="size-3.5 shrink-0" aria-hidden />
              记忆
            </button>
          </div>
          <div className="my-2 border-t border-zinc-100 dark:border-zinc-800" />
          <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800/80">
            <input
              type="checkbox"
              className="accent-[color:var(--theme-primary)]"
              checked={onlyFav}
              onChange={(e) => {
                setOnlyFav(e.target.checked)
                setIndex(0)
                setFlipped(false)
              }}
            />
            仅练收藏卡片
          </label>
          <Link
            to="/favorites"
            role="menuitem"
            className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-800/80"
            onClick={() => setMenuOpen(false)}
          >
            <Library className="size-4 shrink-0 opacity-70" aria-hidden />
            收藏题目
          </Link>
        </div>
      ) : null}
    </div>
  )
}

export function DeckStudy() {
  const { deckId } = useParams<{ deckId: string }>()
  const [searchParams] = useSearchParams()
  const validId = Boolean(deckId?.trim())
  const [items, setItems] = useState<DeckItem[]>([])
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(validId)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mode, setMode] = useState<StudyMode>('question')
  const [onlyFav, setOnlyFav] = useState(() => {
    const v = searchParams.get('fav')
    return v === '1' || v?.toLowerCase() === 'true'
  })
  const [starTick, setStarTick] = useState(0)
  const [showShortcuts, setShowShortcuts] = useState(() => {
    try {
      return localStorage.getItem(SHORTCUTS_KEY) !== '1'
    } catch {
      return false
    }
  })

  const [navHint, setNavHint] = useState<string | null>(null)
  const navHintTimerRef = useRef<number>(0)
  const prevStudyIndexRef = useRef<number | null>(null)
  const didRestoreStudyRef = useRef(false)
  const cardClickTimerRef = useRef<number>(0)
  const cardClickCountRef = useRef(0)

  const showNavHint = useCallback((message: string) => {
    window.clearTimeout(navHintTimerRef.current)
    setNavHint(message)
    navHintTimerRef.current = window.setTimeout(() => {
      setNavHint(null)
      navHintTimerRef.current = 0
    }, 2600)
  }, [])

  useEffect(() => {
    return () => window.clearTimeout(navHintTimerRef.current)
  }, [])

  useLayoutEffect(() => {
    prevStudyIndexRef.current = null
    didRestoreStudyRef.current = false
    if (!validId || !deckId) return
    setLoading(true)
    setLoadError(null)
    setItems([])
  }, [deckId, validId])

  useEffect(() => {
    return () => window.clearTimeout(cardClickTimerRef.current)
  }, [])

  /** 与 Tailwind `md:` 对齐：桌面端用简单切卡 + 平滑过渡，不做飞出与横滑拖拽 */
  const [isMdUp, setIsMdUp] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : false,
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const sync = () => setIsMdUp(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-12, 12])

  /** 向左滑（下一张）：下层卡仅在 x 明显为负时渐显并跟上 */
  const nextStackScale = useTransform(x, [-STACK_PULL_PX, 0], [0.99, 0.9])
  const nextStackX = useTransform(x, [-STACK_PULL_PX, 0], [0, 26])
  const nextStackY = useTransform(x, [-STACK_PULL_PX, 0], [2, 14])
  const nextStackOpacity = useTransform(x, (v) => {
    if (v >= -STACK_REVEAL_MIN_PX) return 0
    const span = STACK_PULL_PX - STACK_REVEAL_MIN_PX
    return Math.max(0, Math.min(1, (-v - STACK_REVEAL_MIN_PX) / span))
  })

  /** 向右滑（上一张）：下层卡仅在 x 明显为正时渐显并跟上 */
  const prevStackScale = useTransform(x, [0, STACK_PULL_PX], [0.9, 0.99])
  const prevStackX = useTransform(x, [0, STACK_PULL_PX], [-26, 0])
  const prevStackY = useTransform(x, [0, STACK_PULL_PX], [14, 2])
  const prevStackOpacity = useTransform(x, (v) => {
    if (v <= STACK_REVEAL_MIN_PX) return 0
    const span = STACK_PULL_PX - STACK_REVEAL_MIN_PX
    return Math.max(0, Math.min(1, (v - STACK_REVEAL_MIN_PX) / span))
  })

  const { dragging: studyCardDragging, setDragging: setStudyCardDragging } = useStudyCardDrag()

  useEffect(() => {
    return () => {
      setStudyCardDragging(false)
    }
  }, [setStudyCardDragging])

  useEffect(() => {
    const v = searchParams.get('fav')
    setOnlyFav(v === '1' || v?.toLowerCase() === 'true')
  }, [searchParams])

  useEffect(() => {
    if (!validId || !deckId) return
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    ;(async () => {
      const cached = await getCachedDeck(deckId)
      if (cancelled) return
      if (!cached) {
        setLoadError('本地无该题库，请先在总览中收藏下载。')
        setItems([])
        setLoading(false)
        return
      }
      setTitle(cached.payload.title)
      setItems(cached.payload.items)
      setLoadError(null)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [deckId, validId])

  const visibleItems = useMemo(() => {
    if (!deckId || !onlyFav) return items
    const fav = new Set(getFavoriteCardIds(deckId))
    return items.filter((i) => fav.has(i.id))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- starTick 用于在收藏后刷新「仅练收藏」列表
  }, [items, onlyFav, deckId, starTick])

  const total = visibleItems.length
  const safeIndex = total > 0 ? Math.min(Math.max(0, index), total - 1) : 0
  const current = total > 0 ? visibleItems[safeIndex] : null

  useEffect(() => {
    cardClickCountRef.current = 0
    window.clearTimeout(cardClickTimerRef.current)
    cardClickTimerRef.current = 0
  }, [current?.id])

  useEffect(() => {
    if (total <= 0) return
    const p = prevStudyIndexRef.current
    if (p !== null) {
      if (p < total - 1 && safeIndex === total - 1) showNavHint('已是最后一张')
      if (p > 0 && safeIndex === 0) showNavHint('已是第一张')
    }
    prevStudyIndexRef.current = safeIndex
  }, [safeIndex, showNavHint, total])

  /** 须在恢复 checkpoint 的 layout 之前执行，避免 onlyFav 从 URL 异步同步后无法二次恢复 */
  useLayoutEffect(() => {
    didRestoreStudyRef.current = false
  }, [onlyFav])

  useLayoutEffect(() => {
    if (!deckId || loading || loadError !== null || total <= 0) return
    if (didRestoreStudyRef.current) return
    const ck = readStudyCheckpoint(deckId, onlyFav)
    if (ck) {
      setIndex(Math.min(ck.index, total - 1))
      setFlipped(ck.flipped)
      setMode(ck.mode)
    }
    didRestoreStudyRef.current = true
  }, [deckId, onlyFav, loading, loadError, total])

  useEffect(() => {
    if (!deckId || loading || loadError !== null || total <= 0 || !didRestoreStudyRef.current) return
    writeStudyCheckpoint(deckId, onlyFav, { index: safeIndex, flipped, mode })
  }, [deckId, onlyFav, loading, loadError, total, safeIndex, flipped, mode])

  const nextCard = total > 0 && safeIndex < total - 1 ? visibleItems[safeIndex + 1] : null
  const prevCard = total > 0 && safeIndex > 0 ? visibleItems[safeIndex - 1] : null

  const modeGroup = useMemo(
    () => (
      <div
        className="inline-flex shrink-0 rounded-full border border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-surface-muted)_88%,var(--theme-canvas))] p-0.5 md:p-1"
        role="group"
        aria-label="学习模式"
      >
        <button
          type="button"
          onClick={() => {
            setMode('question')
            setFlipped(false)
          }}
          className={cn(
            'flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium transition-all md:gap-1.5 md:px-3 md:py-1.5 md:text-xs',
            mode === 'question'
              ? 'bg-[color:var(--theme-surface)] text-[color:var(--theme-primary)] shadow-sm'
              : 'text-[color:var(--theme-text-muted)] hover:text-[color:var(--theme-text)]'
          )}
        >
          <HelpCircle className="size-3 md:size-3.5" aria-hidden />
          <span className="hidden min-[400px]:inline">问题</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('memory')
            setFlipped(false)
          }}
          className={cn(
            'flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium transition-all md:gap-1.5 md:px-3 md:py-1.5 md:text-xs',
            mode === 'memory'
              ? 'bg-[color:var(--theme-surface)] text-[color:var(--theme-primary)] shadow-sm'
              : 'text-[color:var(--theme-text-muted)] hover:text-[color:var(--theme-text)]'
          )}
        >
          <Brain className="size-3 md:size-3.5" aria-hidden />
          <span className="hidden min-[400px]:inline">记忆</span>
        </button>
      </div>
    ),
    [mode]
  )

  const onlyFavControl = useMemo(
    () => (
      <label className="flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-transparent px-1.5 py-1 text-[10px] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 md:gap-2 md:px-2 md:text-xs">
        <input
          type="checkbox"
          className="accent-[color:var(--theme-primary)]"
          checked={onlyFav}
          onChange={(e) => {
            setOnlyFav(e.target.checked)
            setIndex(0)
            setFlipped(false)
          }}
        />
        <span className="hidden min-[380px]:inline md:inline">仅收藏</span>
      </label>
    ),
    [onlyFav]
  )

  const setMobileHeaderSlot = useMobileHeaderSlotSetter()

  const go = useCallback(
    (delta: number) => {
      if (total <= 0) return
      setFlipped(false)
      setIndex((i) => {
        const cur = Math.min(Math.max(0, i), total - 1)
        const next = cur + delta
        if (next < 0) return 0
        if (next >= total) return total - 1
        return next
      })
    },
    [total]
  )

  const edgeShake = useCallback(() => {
    void animate(x, [0, 14, -14, 10, -10, 0], { duration: 0.42 })
  }, [x])

  const flyThenGo = useCallback(
    async (delta: number) => {
      if (total <= 0) return
      const cur = safeIndex
      if (delta < 0 && cur <= 0) {
        edgeShake()
        showNavHint('已是第一张')
        return
      }
      if (delta > 0 && cur >= total - 1) {
        edgeShake()
        showNavHint('已是最后一张')
        return
      }
      if (isMdUp) {
        go(delta)
        return
      }
      const w = typeof window !== 'undefined' ? window.innerWidth : 400
      const target = delta < 0 ? w * 0.92 : -w * 0.92
      await animate(x, target, {
        type: 'tween',
        duration: EXIT_DURATION,
        ease: [0.22, 1, 0.36, 1],
      })
      // 先归零再切题，避免新卡首帧继承上一张的 x
      x.set(0)
      go(delta)
    },
    [edgeShake, go, isMdUp, safeIndex, showNavHint, total, x],
  )

  const runFlyThenGo = useCallback(
    async (delta: number) => {
      if (isMdUp) {
        await flyThenGo(delta)
        return
      }
      setStudyCardDragging(true)
      try {
        await flyThenGo(delta)
      } finally {
        setStudyCardDragging(false)
      }
    },
    [flyThenGo, isMdUp, setStudyCardDragging],
  )

  useEffect(() => {
    x.set(0)
    setStudyCardDragging(false)
  }, [current?.id, setStudyCardDragging, x])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
      if (e.key === 'ArrowLeft') void runFlyThenGo(-1)
      if (e.key === 'ArrowRight') void runFlyThenGo(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [runFlyThenGo])

  function dismissShortcuts() {
    localStorage.setItem(SHORTCUTS_KEY, '1')
    setShowShortcuts(false)
  }

  const toggleStar = useCallback(() => {
    if (!deckId || !current) return
    toggleCardFavorite(deckId, current.id)
    setStarTick((t) => t + 1)
  }, [deckId, current])

  const scheduleCardTapFlipOrFavorite = useCallback(
    (e: React.MouseEvent) => {
      if (isStudyCardInteractiveTarget(e.target)) return
      window.clearTimeout(cardClickTimerRef.current)
      cardClickCountRef.current += 1
      cardClickTimerRef.current = window.setTimeout(() => {
        const c = cardClickCountRef.current
        cardClickCountRef.current = 0
        cardClickTimerRef.current = 0
        if (c === 1) setFlipped((f) => !f)
        else toggleStar()
      }, CARD_DOUBLE_ACTIVATION_MS)
    },
    [toggleStar],
  )

  useLayoutEffect(() => {
    const set = setMobileHeaderSlot
    if (!set) return

    if (!validId) {
      set(null)
      return () => set(null)
    }

    if (loading) {
      set(
        <div className="flex w-full min-w-0 items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" asChild>
            <Link to="/my" aria-label="返回我的题库">
              <ChevronLeft className="size-5" />
            </Link>
          </Button>
          <span className="min-w-0 flex-1 truncate text-center text-xs text-zinc-500">
            加载本地题库…
          </span>
        </div>
      )
      return () => set(null)
    }

    if (loadError) {
      set(
        <div className="flex w-full min-w-0 items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" asChild>
            <Link to="/my" aria-label="返回我的题库">
              <ChevronLeft className="size-5" />
            </Link>
          </Button>
          <span className="min-w-0 flex-1 truncate text-center text-xs text-red-600 dark:text-red-400">
            加载失败
          </span>
        </div>
      )
      return () => set(null)
    }

    if (!deckId || !current) {
      const emptyHint =
        onlyFav && items.length > 0
          ? '无已收藏卡片'
          : '暂无题目'
      set(
        <div className="flex w-full min-w-0 items-center gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" asChild>
            <Link to="/my" aria-label="返回我的题库">
              <ChevronLeft className="size-5" />
            </Link>
          </Button>
          <span className="min-w-0 flex-1 truncate text-center text-xs text-zinc-500">{emptyHint}</span>
        </div>
      )
      return () => set(null)
    }

    const starredNow = isCardFavorite(deckId, current.id)
    set(
      <StudyMobileHeaderCompact
        title={title}
        mode={mode}
        setMode={setMode}
        setFlipped={setFlipped}
        onlyFav={onlyFav}
        setOnlyFav={setOnlyFav}
        setIndex={setIndex}
        starredNow={starredNow}
        toggleStar={toggleStar}
      />
    )
    return () => set(null)
  }, [
    setMobileHeaderSlot,
    validId,
    loading,
    loadError,
    deckId,
    current,
    onlyFav,
    items.length,
    mode,
    title,
    starTick,
    toggleStar,
  ])

  if (!validId) {
    return <p className="text-red-600 dark:text-red-400">缺少题库 id</p>
  }

  if (loading) {
    return <p className="text-zinc-500">加载本地题库…</p>
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <p className="text-red-600 dark:text-red-400">{loadError}</p>
        <Link to="/" className="text-[color:var(--theme-primary)] hover:underline">
          返回目录
        </Link>
      </div>
    )
  }

  if (!deckId || !current) {
    return (
      <p className="text-zinc-500">
        {onlyFav && items.length > 0 ? '当前没有已收藏卡片，请关闭筛选或先收藏题目。' : '暂无题目。'}
      </p>
    )
  }

  const frontText =
    mode === 'question'
      ? current.question.content
      : current.feynmanPrompt?.trim() || defaultFeynmanBlock()

  const backMain = current.answer.content
  const backExtra =
    mode === 'memory' ? (
      <div className="mt-5 border-t border-[color:var(--theme-border)] pt-4">
        <p className="mb-2 text-sm font-medium text-[color:var(--theme-primary)]">题干回顾</p>
        <CardMarkdown className="text-sm leading-relaxed text-[color:var(--theme-text-secondary)] md:text-sm">
          {current.question.content}
        </CardMarkdown>
      </div>
    ) : null

  const starred = isCardFavorite(deckId, current.id)

  return (
    <div className="flex h-full min-h-0 min-w-0 w-full flex-1 flex-col">
      {/* 桌面端顶栏（移动端工具栏在 Layout 顶栏 slot） */}
      <header className="mb-2 shrink-0 hidden md:mb-3 md:flex md:flex-wrap md:items-center md:gap-2">
        <Button variant="ghost" size="icon" className="shrink-0" asChild>
          <Link to="/my" aria-label="返回我的题库">
            <ChevronLeft className="size-5" />
          </Link>
        </Button>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-sm font-medium text-[color:var(--theme-text)]">{title}</p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleStar}
            className={starred ? 'text-amber-500' : 'text-zinc-400'}
            aria-label={starred ? '取消收藏卡片' : '收藏卡片'}
          >
            <Star className="size-5" fill={starred ? 'currentColor' : 'none'} />
          </Button>
        </div>
      </header>

      {/* 桌面端：模式与筛选单独一行 */}
      <div className="mb-2 shrink-0 hidden flex-wrap items-center justify-center gap-2 md:mb-3 md:flex">
        {modeGroup}
        {onlyFavControl}
      </div>

      {showShortcuts ? (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2 shrink-0 rounded-xl border border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-accent)_22%,var(--theme-surface))] px-3 py-2 text-center text-xs text-[color:var(--theme-text)] md:mb-3"
        >
          <span className="text-[color:var(--theme-text-secondary)]">
            <span className="md:hidden">左右滑或键盘切卡 · 点卡翻面 · 快速连点两次收藏</span>
            <span className="hidden md:inline">键盘左右键或卡片两侧按钮切卡 · 点卡翻面 · 快速连点两次收藏</span>
          </span>
          <button
            type="button"
            className="ml-2 text-[color:var(--theme-primary)] underline"
            onClick={dismissShortcuts}
          >
            知道了
          </button>
        </motion.div>
      ) : null}

      {/* 卡片区：滑动时抬升整页 z-index 并 overflow 放开；此处同步放开避免裁切 */}
      <div
        className={cn(
          'relative flex min-h-0 w-full max-w-none flex-1 flex-col px-0 sm:px-1 md:px-2',
          studyCardDragging ? 'overflow-visible' : 'overflow-x-hidden',
        )}
      >
        <div className="flex min-h-0 w-full max-w-full flex-1 flex-col md:flex-row md:items-stretch md:justify-center md:gap-3">
          <div className="hidden shrink-0 md:flex md:items-center md:justify-end">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className={cn(
                'rounded-full border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-chrome)_92%,transparent)] text-[color:var(--theme-text)] shadow-md backdrop-blur-md',
                safeIndex <= 0 && 'opacity-40',
              )}
              aria-label={safeIndex <= 0 ? '上一张（已在第一张）' : '上一张'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                void runFlyThenGo(-1)
              }}
            >
              <ChevronLeft className="size-5" />
            </Button>
          </div>

          <div className="flex min-h-0 min-w-0 w-full max-w-2xl flex-1 flex-col md:min-w-0 md:self-stretch">
          <div className="relative min-h-0 min-w-0 flex-1">
          {prevCard ? (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-x-2 top-2 bottom-2 z-0 origin-bottom overflow-hidden rounded-2xl border border-[color:color-mix(in_srgb,var(--theme-border)_50%,transparent)] bg-[color:color-mix(in_srgb,var(--theme-surface-muted)_88%,var(--theme-canvas))] shadow-sm"
              style={{
                opacity: prevStackOpacity,
                scale: prevStackScale,
                x: prevStackX,
                y: prevStackY,
              }}
            >
              <p className="line-clamp-5 px-4 pb-3 pt-4 text-left text-xs leading-relaxed text-[color:var(--theme-text-muted)] sm:px-5 sm:pt-5">
                {markdownToPlainPreview(prevCard.question.content)}
              </p>
            </motion.div>
          ) : null}
          {nextCard ? (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-x-2 top-2 bottom-2 z-[1] origin-bottom overflow-hidden rounded-2xl border border-[color:color-mix(in_srgb,var(--theme-border)_50%,transparent)] bg-[color:color-mix(in_srgb,var(--theme-surface-muted)_88%,var(--theme-canvas))] shadow-sm"
              style={{
                opacity: nextStackOpacity,
                scale: nextStackScale,
                x: nextStackX,
                y: nextStackY,
              }}
            >
              <p className="line-clamp-5 px-4 pb-3 pt-4 text-left text-xs leading-relaxed text-[color:var(--theme-text-muted)] sm:px-5 sm:pt-5">
                {markdownToPlainPreview(nextCard.question.content)}
              </p>
            </motion.div>
          ) : null}

          <div
            className={cn(
              'relative z-10 flex min-h-0 h-full min-w-0 flex-col rounded-2xl',
              studyCardDragging ? 'overflow-visible' : 'overflow-hidden',
            )}
          >
            <motion.div
              key={current.id}
              className="relative min-h-0 h-full min-w-0 perspective-[1400px]"
              initial={
                isMdUp
                  ? { opacity: 0, y: 10 }
                  : { opacity: 0.94, y: 12, scale: 0.985 }
              }
              animate={isMdUp ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, scale: 1 }}
              transition={
                isMdUp
                  ? { duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }
                  : { type: 'spring', stiffness: 560, damping: 38, mass: 0.72 }
              }
            >
              <motion.div
                style={{ x, rotate }}
                drag={isMdUp ? false : 'x'}
                dragElastic={0.22}
                dragMomentum={false}
                dragConstraints={{ left: 0, right: 0 }}
                onDragStart={() => setStudyCardDragging(true)}
                onDragEnd={async (_, info) => {
                  const off = info.offset.x
                  const vel = info.velocity.x
                  if ((off > SWIPE_THRESHOLD || vel > 420) && safeIndex > 0) {
                    await runFlyThenGo(-1)
                  } else if ((off < -SWIPE_THRESHOLD || vel < -420) && safeIndex < total - 1) {
                    await runFlyThenGo(1)
                  } else {
                    await animate(x, 0, { type: 'spring', stiffness: 620, damping: 40 })
                    setStudyCardDragging(false)
                  }
                }}
                className={cn(
                  'h-full min-h-0 w-full min-w-0',
                  !isMdUp && 'cursor-grab active:cursor-grabbing',
                  studyCardDragging && 'relative z-[120]',
                )}
              >
            <div
              role="button"
              tabIndex={0}
              onClick={scheduleCardTapFlipOrFavorite}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setFlipped((f) => !f)
                }
              }}
              aria-label={`第 ${safeIndex + 1} 张，共 ${total} 张，单击翻面，快速连点两次收藏或取消收藏`}
              className="relative h-full min-h-0 w-full min-w-0 touch-manipulation outline-none"
              style={{ perspective: '1400px' }}
            >
              <motion.div
                className="relative h-full min-h-0 w-full min-w-0 rounded-2xl border border-[color:var(--theme-card-shell-border)] bg-[color:var(--theme-card-shell-bg)] shadow-[var(--theme-card-shadow)]"
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={
                  isMdUp
                    ? { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }
                    : { type: 'spring', stiffness: 280, damping: 28 }
                }
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* 正面：题面 — 干净纸感 + 右下角极淡海沫 */}
                <div
                  className="absolute inset-0 flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--theme-card-front-from)] via-[var(--theme-card-front-via)] to-[var(--theme-card-front-to)] p-6 sm:p-8"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  <CardFaceScroll
                    measureKey={`${current.id}|${mode}|${frontText.length}|${frontText.slice(0, 120)}`}
                  >
                    <CardMarkdown>{frontText}</CardMarkdown>
                  </CardFaceScroll>
                </div>
                {/* 背面：解析 — 略多 Seafoam / Teal，与正面可区分 */}
                <div
                  className="absolute inset-0 flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl bg-gradient-to-bl from-[var(--theme-card-back-from)] via-[var(--theme-card-back-via)] to-[var(--theme-card-back-to)] p-6 sm:p-8"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <CardFaceScroll
                    measureKey={`${current.id}|${mode}|${backMain.length}|${current.question.content.length}|${flipped ? '1' : '0'}|${backMain.slice(0, 120)}`}
                  >
                    <CardMarkdown>{backMain}</CardMarkdown>
                    {backExtra}
                  </CardFaceScroll>
                </div>
              </motion.div>
            </div>
              </motion.div>
            </motion.div>
          </div>
          </div>
          {navHint ? (
            <p
              role="status"
              aria-live="polite"
              className="mx-auto max-w-full shrink-0 px-2 pt-2 text-center text-xs font-medium text-[color:var(--theme-primary)]"
            >
              {navHint}
            </p>
          ) : null}
          <p
            className="mx-auto w-fit max-w-full shrink-0 pt-2 text-center text-xs font-medium tabular-nums text-[color:var(--theme-text-muted)]"
            aria-hidden
          >
            {safeIndex + 1} / {total}
          </p>
          </div>

          <div className="hidden shrink-0 md:flex md:items-center md:justify-start">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className={cn(
                'rounded-full border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-chrome)_92%,transparent)] text-[color:var(--theme-text)] shadow-md backdrop-blur-md',
                safeIndex >= total - 1 && 'opacity-40',
              )}
              aria-label={safeIndex >= total - 1 ? '下一张（已在最后一张）' : '下一张'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                void runFlyThenGo(1)
              }}
            >
              <ChevronRight className="size-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
