import { NavLink, useLocation } from 'react-router-dom'
import { BookMarked, LayoutGrid, Star } from 'lucide-react'
import { cn } from '../lib/utils'

function tabForPath(pathname: string): 'catalog' | 'my' | 'favorites' {
  if (pathname.startsWith('/favorites')) return 'favorites'
  if (pathname.startsWith('/study')) return 'my'
  if (pathname.startsWith('/my')) return 'my'
  return 'catalog'
}

export function MobileBottomNav() {
  const { pathname } = useLocation()
  const tab = tabForPath(pathname)

  const item = (active: boolean) =>
    cn(
      'flex min-h-11 flex-1 flex-col items-center justify-center gap-0 py-1 text-[10px] font-medium leading-tight transition-colors',
      active
        ? 'text-[color:var(--theme-primary)]'
        : 'text-[color:var(--theme-text-muted)] hover:text-[color:var(--theme-text)]'
    )

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-chrome)_94%,transparent)] pb-[max(0.25rem,env(safe-area-inset-bottom))] pt-0.5 backdrop-blur-md md:hidden"
      aria-label="主导航"
    >
      <NavLink to="/" end className={() => item(tab === 'catalog')}>
        <LayoutGrid className="size-5" strokeWidth={tab === 'catalog' ? 2.25 : 1.75} aria-hidden />
        题库
      </NavLink>
      <NavLink to="/my" className={() => item(tab === 'my')}>
        <BookMarked className="size-5" strokeWidth={tab === 'my' ? 2.25 : 1.75} aria-hidden />
        我的
      </NavLink>
      <NavLink to="/favorites" className={() => item(tab === 'favorites')}>
        <Star
          className="size-5"
          strokeWidth={tab === 'favorites' ? 2.25 : 1.75}
          fill={tab === 'favorites' ? 'currentColor' : 'none'}
          aria-hidden
        />
        收藏
      </NavLink>
    </nav>
  )
}
