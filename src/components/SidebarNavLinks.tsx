import { NavLink } from 'react-router-dom'
import { BookMarked, LayoutGrid, Star } from 'lucide-react'
import { sidebarNavItemClass } from '../lib/sidebarNavItemClass'
import { cn } from '../lib/utils'

type SidebarNavLinksProps = {
  collapsed: boolean
  /** 例如抽屉内点击链接后关闭 */
  onNavigate?: () => void
  id?: string
  className?: string
}

export function SidebarNavLinks({ collapsed, onNavigate, id, className }: SidebarNavLinksProps) {
  return (
    <nav
      id={id}
      className={cn('flex flex-col gap-1', className)}
      aria-label="主导航"
    >
      <NavLink
        to="/"
        end
        title="题库目录"
        aria-label="题库目录"
        className={({ isActive }) => sidebarNavItemClass(isActive, collapsed)}
        onClick={onNavigate}
      >
        <LayoutGrid className="size-[1.35rem] shrink-0 opacity-80" aria-hidden />
        {!collapsed ? <span>题库目录</span> : null}
      </NavLink>
      <NavLink
        to="/my"
        title="我的题库"
        aria-label="我的题库"
        className={({ isActive }) => sidebarNavItemClass(isActive, collapsed)}
        onClick={onNavigate}
      >
        <BookMarked className="size-[1.35rem] shrink-0 opacity-80" aria-hidden />
        {!collapsed ? <span>我的题库</span> : null}
      </NavLink>
      <NavLink
        to="/favorites"
        title="收藏题目"
        aria-label="收藏题目"
        className={({ isActive }) => sidebarNavItemClass(isActive, collapsed)}
        onClick={onNavigate}
      >
        <Star className="size-[1.35rem] shrink-0 opacity-80" aria-hidden />
        {!collapsed ? <span>收藏题目</span> : null}
      </NavLink>
    </nav>
  )
}
