import { cn } from './utils'

export function sidebarNavItemClass(active: boolean, collapsed: boolean) {
  return cn(
    'flex items-center rounded-lg text-sm font-medium transition-colors',
    collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5',
    active
      ? 'border border-[color:var(--theme-nav-active-border)] bg-[color:var(--theme-nav-active-bg)] text-[color:var(--theme-text)] shadow-sm'
      : 'border border-transparent text-[color:var(--theme-text-muted)] hover:bg-[color-mix(in_srgb,var(--theme-text)_6%,var(--theme-chrome))]'
  )
}
