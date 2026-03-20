import { useId } from 'react'
import { cn } from '../lib/utils'

type BrandLogoProps = {
  /** 侧栏折叠时仅显示图形标 */
  collapsed?: boolean
  className?: string
}

/** Ocean Depths：深海 Navy + Teal + Seafoam 图形标与字标 */
export function BrandLogo({ collapsed, className }: BrandLogoProps) {
  const rawId = useId()
  const gid = `sd-${rawId.replace(/:/g, '')}`

  const mark = (
    <svg
      viewBox="0 0 32 32"
      className="size-8 shrink-0"
      aria-hidden
    >
      <defs>
        <linearGradient id={`${gid}-fill`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1a2332" />
          <stop offset="50%" stopColor="#2d8b8b" />
          <stop offset="100%" stopColor="#a8dadc" />
        </linearGradient>
        <linearGradient id={`${gid}-glow`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2d8b8b" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#a8dadc" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gid}-glow)`} />
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="7.5"
        fill="none"
        stroke={`url(#${gid}-fill)`}
        strokeWidth="1.5"
        opacity="0.92"
      />
      <path
        fill={`url(#${gid}-fill)`}
        d="M9 10.5h14v2.25H9V10.5zm0 5.25h11v2.25H9v-2.25zm0 5.25h8.5v2.25H9v-2.25z"
      />
    </svg>
  )

  if (collapsed) {
    return (
      <span className={cn('flex shrink-0 items-center justify-center', className)} aria-hidden>
        {mark}
      </span>
    )
  }

  return (
    <div className={cn('flex min-w-0 items-center gap-2.5', className)}>
      {mark}
      <span
        className={cn(
          'truncate bg-gradient-to-r from-[#1a2332] via-[#2d8b8b] to-[#1a5c5c] bg-clip-text text-lg font-bold tracking-tight text-transparent',
          'dark:from-[#a8dadc] dark:via-[#7ec4c4] dark:to-[#52b8b8]'
        )}
      >
        SmartDeck
      </span>
    </div>
  )
}
