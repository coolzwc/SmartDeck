import { Menu } from 'lucide-react'
import { useMobileShell } from '../contexts/MobileShellContext'
import { MOBILE_NAV_DRAWER_ID } from '../lib/mobileNavDrawerId'
import { Button } from './ui/button'

export function MobileHeaderMenuButton() {
  const { openMobileNav, mobileNavOpen } = useMobileShell()

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-9 w-9 shrink-0 text-[color:var(--theme-text-muted)]"
      aria-expanded={mobileNavOpen}
      aria-controls={MOBILE_NAV_DRAWER_ID}
      title="打开菜单"
      onClick={openMobileNav}
    >
      <Menu className="size-5" aria-hidden />
    </Button>
  )
}
