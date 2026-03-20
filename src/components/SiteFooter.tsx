const url = import.meta.env.VITE_GITHUB_REPO_URL

export function SiteFooter() {
  if (!url) return null
  return (
    <footer className="mt-auto border-t border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-surface-muted)_70%,var(--theme-canvas))] px-4 py-3 text-center text-sm text-[color:var(--theme-text-muted)]">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[color:var(--theme-primary)] underline-offset-2 hover:underline"
      >
        源码（GitHub）
      </a>
    </footer>
  )
}
