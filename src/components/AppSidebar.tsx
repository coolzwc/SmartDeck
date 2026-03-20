import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { SidebarNavLinks } from './SidebarNavLinks'
import { ThemeSettingsMenu } from './ThemeSettingsMenu'
import { cn } from '../lib/utils'
import { Button } from './ui/button'

const SIDEBAR_COLLAPSED_KEY = 'smartdeck:sidebar-collapsed'

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [collapsed])

  return (
    <aside
      className={cn(
        'hidden h-full min-h-0 shrink-0 flex-col border-r border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-chrome)_96%,transparent)] backdrop-blur-sm transition-[width] duration-200 ease-out md:flex',
        collapsed ? 'w-[4.25rem]' : 'w-56'
      )}
    >
      <div className="flex h-14 shrink-0 items-center border-b border-[color:var(--theme-border)] px-2">
        <div className={cn('flex min-w-0 flex-1 items-center', collapsed ? 'justify-center' : 'justify-start')}>
          <BrandLogo collapsed={collapsed} className={collapsed ? undefined : 'px-0.5'} />
        </div>
      </div>
      <SidebarNavLinks
        collapsed={collapsed}
        id="app-sidebar-nav"
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-2"
      />
      <div className="shrink-0 border-t border-[color:var(--theme-border)] px-2 py-2.5">
        <div
          className={cn(
            'flex w-full items-center',
            collapsed ? 'flex-col gap-2' : 'flex-row justify-between gap-2'
          )}
        >
          <ThemeSettingsMenu collapsed={collapsed} />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 text-[color:var(--theme-text-muted)]"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-controls="app-sidebar-nav"
            title={collapsed ? '展开侧栏' : '折叠侧栏'}
          >
            {collapsed ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
          </Button>
        </div>
      </div>
    </aside>
  )
}
