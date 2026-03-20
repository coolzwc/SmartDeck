import { cva } from 'class-variance-authority'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--theme-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--theme-canvas)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-[color:var(--theme-primary)] text-white shadow-sm hover:bg-[color:var(--theme-primary-hover)]',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
        outline:
          'border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] text-[color:var(--theme-text)] shadow-sm hover:bg-[color:var(--theme-surface-muted)]',
        secondary:
          'border border-[color:var(--theme-border)] bg-[color:var(--theme-surface-muted)] text-[color:var(--theme-text)] hover:bg-[color-mix(in_srgb,var(--theme-accent)_22%,var(--theme-surface))]',
        ghost:
          'text-[color:var(--theme-text)] hover:bg-[color-mix(in_srgb,var(--theme-text)_6%,var(--theme-canvas))]',
        link: 'text-[color:var(--theme-primary)] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)
