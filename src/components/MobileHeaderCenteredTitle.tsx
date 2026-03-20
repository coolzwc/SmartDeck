import type { ReactNode } from 'react'

export function MobileHeaderCenteredTitle({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full min-w-0 items-center justify-center">
      <span className="max-w-full truncate text-center text-sm font-semibold tracking-tight text-[color:var(--theme-text)]">
        {children}
      </span>
    </div>
  )
}
