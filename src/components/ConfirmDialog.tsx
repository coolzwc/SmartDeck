import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './ui/button'

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void
  /** 为 true 时禁止通过遮罩或 Esc 关闭（由父组件在提交中时传入） */
  blockDismiss?: boolean
  confirmPending?: boolean
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = '确定',
  cancelLabel = '取消',
  onConfirm,
  blockDismiss = false,
  confirmPending = false,
}: ConfirmDialogProps) {
  const titleId = useId()
  const descId = useId()
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !blockDismiss && !confirmPending) {
        onOpenChange(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onOpenChange, blockDismiss, confirmPending])

  useEffect(() => {
    if (open) {
      cancelRef.current?.focus()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-zinc-950/50 backdrop-blur-[3px] transition-opacity dark:bg-black/60"
        aria-hidden
        tabIndex={-1}
        disabled={blockDismiss || confirmPending}
        onClick={() => {
          if (!blockDismiss && !confirmPending) onOpenChange(false)
        }}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="relative z-10 w-full max-w-[min(100%,26rem)] rounded-2xl border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] p-6 shadow-2xl"
      >
        <h2 id={titleId} className="text-lg font-semibold tracking-tight text-[color:var(--theme-text)]">
          {title}
        </h2>
        <p id={descId} className="mt-2 text-sm leading-relaxed text-[color:var(--theme-text-muted)]">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          <Button
            ref={cancelRef}
            type="button"
            variant="outline"
            disabled={confirmPending}
            className="border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] text-[color:var(--theme-text)] hover:bg-[color:var(--theme-surface-muted)]"
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            disabled={confirmPending}
            className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500"
            onClick={() => onConfirm()}
          >
            {confirmPending ? '处理中…' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}
