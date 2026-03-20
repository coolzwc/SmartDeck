import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { cn } from '../lib/utils'
import { MobileHeaderSlotContext } from '../contexts/MobileHeaderSlotContext'
import { MobileShellContext } from '../contexts/MobileShellContext'
import { StudyCardDragProvider } from '../contexts/StudyCardDragContext'
import { AppSidebar } from './AppSidebar'
import { MobileBottomNav } from './MobileBottomNav'
import { MobileNavDrawer } from './MobileNavDrawer'
import { SiteFooter } from './SiteFooter'
import { ReloadPrompt } from './ReloadPrompt'
import { MobileHeaderMenuButton } from './MobileHeaderMenuButton'

export function Layout() {
  const [mobileHeaderSlot, setMobileHeaderSlot] = useState<ReactNode | null>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [studyCardDragging, setStudyCardDragging] = useState(false)
  const { pathname } = useLocation()
  const isDeckStudyRoute = pathname.startsWith('/study/')

  const studyCardDragCtx = useMemo(
    () => ({
      dragging: studyCardDragging,
      setDragging: setStudyCardDragging,
    }),
    [studyCardDragging],
  )

  const openMobileNav = useCallback(() => setMobileNavOpen(true), [])
  const mobileShellValue = useMemo(
    () => ({ openMobileNav, mobileNavOpen }),
    [openMobileNav, mobileNavOpen],
  )

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-1 bg-gradient-to-b from-[var(--theme-canvas)] to-[var(--theme-canvas-b)] text-[color:var(--theme-text)]">
      <ReloadPrompt />
      <AppSidebar />
      <MobileNavDrawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <MobileShellContext.Provider value={mobileShellValue}>
        <MobileHeaderSlotContext.Provider value={setMobileHeaderSlot}>
        <div
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-1 flex-col',
            isDeckStudyRoute && studyCardDragging ? 'overflow-visible' : 'overflow-hidden',
          )}
        >
          <header
            className={cn(
              'sticky top-0 z-30 flex h-[50px] shrink-0 items-center border-b border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-chrome)_92%,transparent)] backdrop-blur-md md:hidden',
              mobileHeaderSlot ? 'gap-x-1 px-2' : 'gap-2 px-3'
            )}
          >
            {mobileHeaderSlot ?? (
              <>
                <MobileHeaderMenuButton />
                <span className="min-w-0 truncate text-sm font-semibold tracking-tight text-[color:var(--theme-text)]">
                  SmartDeck
                </span>
              </>
            )}
          </header>
          <main
            className={cn(
              'min-h-0 w-full flex-1',
              isDeckStudyRoute
                ? cn(
                    'flex max-w-none flex-col px-4 py-3 pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:px-6 md:py-3 md:pb-4',
                    /* 高于顶栏 z-30、底栏 z-40、抽屉 z-50；低于 ConfirmDialog z-[100] */
                    studyCardDragging
                      ? 'relative z-[95] overflow-visible'
                      : 'overflow-hidden',
                  )
                : 'mx-auto w-full max-w-3xl self-center px-4 py-5 pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:py-8 md:pb-8 main-scroll-hidden overflow-x-hidden overflow-y-auto overscroll-y-contain'
            )}
          >
            {isDeckStudyRoute ? (
              <StudyCardDragProvider value={studyCardDragCtx}>
                <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                  <Outlet />
                </div>
              </StudyCardDragProvider>
            ) : (
              <Outlet />
            )}
            {!isDeckStudyRoute ? (
              <div className="mt-10">
                <SiteFooter />
              </div>
            ) : null}
          </main>
          <MobileBottomNav />
        </div>
        </MobileHeaderSlotContext.Provider>
      </MobileShellContext.Provider>
    </div>
  )
}
