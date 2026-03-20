import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
  return (
    <div
      className="mx-auto flex w-full max-w-lg flex-col items-center rounded-2xl border border-dashed border-[color:var(--theme-border)] bg-gradient-to-b from-[color:color-mix(in_srgb,var(--theme-accent)_18%,var(--theme-canvas))] via-[var(--theme-surface)] to-[var(--theme-canvas-b)] px-6 py-14 text-center shadow-sm sm:px-10"
      role="status"
    >
      <div
        className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[color:color-mix(in_srgb,var(--theme-accent)_45%,var(--theme-surface))] to-[color:color-mix(in_srgb,var(--theme-primary)_15%,var(--theme-surface))] text-[color:var(--theme-primary)] ring-1 ring-[color:color-mix(in_srgb,var(--theme-primary)_35%,var(--theme-border))]"
        aria-hidden
      >
        <Icon className="size-8" strokeWidth={1.5} />
      </div>
      <h2 className="text-lg font-semibold tracking-tight text-[color:var(--theme-text)]">{title}</h2>
      <p className="mt-2 max-w-sm text-pretty text-sm leading-relaxed text-[color:var(--theme-text-muted)]">
        {description}
      </p>
      {children ? <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div> : null}
    </div>
  )
}
