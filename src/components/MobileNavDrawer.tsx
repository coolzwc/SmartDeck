import { useEffect } from 'react'
import { MOBILE_NAV_DRAWER_ID } from '../lib/mobileNavDrawerId'
import { BrandLogo } from './BrandLogo'
import { SidebarNavLinks } from './SidebarNavLinks'
import { ThemeSettingsMenu } from './ThemeSettingsMenu'
import { cn } from '../lib/utils'

type MobileNavDrawerProps = {
  open: boolean
  onClose: () => void
}

export function MobileNavDrawer({ open, onClose }: MobileNavDrawerProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div className="md:hidden" aria-hidden={!open}>
      <button
        type="button"
        className={cn(
          'fixed inset-0 z-40 bg-[color:color-mix(in_srgb,var(--theme-text)_45%,transparent)] transition-opacity',
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        )}
        aria-label="关闭菜单"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
      <aside
        id={MOBILE_NAV_DRAWER_ID}
        inert={!open ? true : undefined}
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[min(85vw,15rem)] flex-col border-r border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-chrome)_98%,var(--theme-canvas))] shadow-xl backdrop-blur-sm transition-transform duration-200 ease-out',
          open ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        )}
        aria-label="主导航菜单"
        aria-hidden={!open}
      >
        <div className="flex h-12 shrink-0 items-center border-b border-[color:var(--theme-border)] px-2">
          <BrandLogo collapsed={false} className="px-0.5" />
        </div>
        <SidebarNavLinks
          collapsed={false}
          onNavigate={onClose}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-2"
        />
        <div className="flex shrink-0 flex-col gap-1 border-t border-[color:var(--theme-border)] p-2">
          <div className="flex flex-row items-center justify-end gap-1">
            <ThemeSettingsMenu collapsed={false} />
          </div>
        </div>
      </aside>
    </div>
  )
}
