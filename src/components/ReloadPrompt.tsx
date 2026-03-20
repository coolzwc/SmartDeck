import { useRegisterSW } from 'virtual:pwa-register/react'

export function ReloadPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null

  return (
    <div
      role="status"
      className="fixed bottom-[calc(4.35rem+env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center justify-center gap-3 rounded-lg border border-[color:var(--theme-border)] bg-[color:var(--theme-surface)] px-4 py-3 shadow-lg md:bottom-6"
    >
      <span className="text-sm text-[color:var(--theme-text-secondary)]">应用有新版本</span>
      <button
        type="button"
        className="rounded-md bg-[color:var(--theme-primary)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[color:var(--theme-primary-hover)]"
        onClick={() => {
          void updateServiceWorker(true)
          setNeedRefresh(false)
        }}
      >
        刷新更新
      </button>
      <button
        type="button"
        className="text-sm text-[color:var(--theme-text-muted)] underline"
        onClick={() => setNeedRefresh(false)}
      >
        稍后
      </button>
    </div>
  )
}
