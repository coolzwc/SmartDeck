import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Monitor, Moon, Settings2, Sun } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'
import type { ThemePreference } from '../lib/themePreference'
import { cn } from '../lib/utils'
import { Button } from './ui/button'

type ThemeSettingsMenuProps = {
  collapsed: boolean
}

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: '浅色', Icon: Sun },
  { value: 'dark', label: '深色', Icon: Moon },
  { value: 'system', label: '跟随系统', Icon: Monitor },
]

const MENU_Z = 100

function applyMenuPosition(
  menuEl: HTMLElement,
  triggerEl: HTMLElement,
  collapsed: boolean
) {
  const rect = triggerEl.getBoundingClientRect()
  menuEl.style.position = 'fixed'
  menuEl.style.zIndex = String(MENU_Z)
  if (collapsed) {
    // 与触发按钮右侧对齐；侧栏折叠时外层容器 full-width，不能用容器 rect.right
    menuEl.style.left = `${rect.right + 6}px`
    const estH = menuEl.offsetHeight || 220
    let top = rect.top
    const maxTop = window.innerHeight - estH - 8
    if (top > maxTop) top = Math.max(8, maxTop)
    menuEl.style.top = `${top}px`
    menuEl.style.width = '176px'
    menuEl.style.bottom = ''
    menuEl.style.maxWidth = ''
  } else {
    menuEl.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 220))}px`
    menuEl.style.bottom = `${window.innerHeight - rect.top + 6}px`
    menuEl.style.top = ''
    menuEl.style.width = '208px'
    menuEl.style.maxWidth = 'min(13rem, calc(100vw - 1rem))'
  }
}

export function ThemeSettingsMenu({ collapsed }: ThemeSettingsMenuProps) {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useLayoutEffect(() => {
    if (!open) return
    const menu = menuRef.current
    const trigger = triggerRef.current
    if (!menu || !trigger) return
    applyMenuPosition(menu, trigger, collapsed)
  }, [open, collapsed])

  useEffect(() => {
    if (!open) return
    const run = () => {
      const menu = menuRef.current
      const trigger = triggerRef.current
      if (!menu || !trigger) return
      applyMenuPosition(menu, trigger, collapsed)
    }
    window.addEventListener('scroll', run, true)
    window.addEventListener('resize', run)
    return () => {
      window.removeEventListener('scroll', run, true)
      window.removeEventListener('resize', run)
    }
  }, [open, collapsed])

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      const t = e.target as Node
      if (wrapRef.current?.contains(t)) return
      if (menuRef.current?.contains(t)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const menu = open ? (
    <div
      ref={menuRef}
      id={menuId}
      role="menu"
      aria-label="主题"
      className="rounded-xl border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] p-1.5 shadow-lg"
    >
      <p className="px-2 pb-1 pt-0.5 text-[10px] font-medium uppercase tracking-wide text-[color:var(--theme-text-muted)]">
        主题
      </p>
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="menuitemradio"
          aria-checked={theme === value}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-[color:var(--theme-text)]',
            'hover:bg-[color-mix(in_srgb,var(--theme-text)_6%,var(--theme-surface))]',
            theme === value && 'bg-[color:var(--theme-nav-active-bg)]'
          )}
          onClick={() => {
            setTheme(value)
            setOpen(false)
          }}
        >
          <Icon className="size-4 shrink-0 opacity-80" aria-hidden />
          <span className="min-w-0 flex-1">{label}</span>
          {theme === value ? (
            <Check className="size-4 shrink-0 text-[color:var(--theme-primary)]" aria-hidden />
          ) : (
            <span className="size-4 shrink-0" aria-hidden />
          )}
        </button>
      ))}
    </div>
  ) : null

  return (
    <div
      ref={wrapRef}
      className={cn(
        'relative inline-flex shrink-0',
        collapsed && 'w-full justify-center'
      )}
    >
      <Button
        ref={triggerRef}
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0 text-[color:var(--theme-text-muted)]"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        title="主题设置"
        onClick={() => setOpen((o) => !o)}
      >
        <Settings2 className="size-5" aria-hidden />
      </Button>

      {menu ? createPortal(menu, document.body) : null}
    </div>
  )
}
