export type ThemePreference = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'smartdeck:theme'

export function getStoredTheme(): ThemePreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch {
    /* ignore */
  }
  return 'system'
}

export function persistTheme(mode: ThemePreference) {
  try {
    localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    /* ignore */
  }
}

function syncThemeColorMeta() {
  const dark = document.documentElement.classList.contains('dark')
  const content = dark ? '#1a2332' : '#f1faee'
  let el = document.querySelector(
    'meta[name="theme-color"][data-smartdeck]'
  ) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', 'theme-color')
    el.setAttribute('data-smartdeck', '')
    document.head.appendChild(el)
  }
  el.content = content
}

/** 将偏好应用到 &lt;html&gt;（供首屏脚本与 React 共用） */
export function applyThemeToHtml(mode: ThemePreference) {
  const root = document.documentElement
  if (mode === 'light') {
    root.classList.remove('dark')
    root.classList.add('light')
    root.style.colorScheme = 'light'
  } else if (mode === 'dark') {
    root.classList.remove('light')
    root.classList.add('dark')
    root.style.colorScheme = 'dark'
  } else {
    root.classList.remove('light')
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    root.classList.toggle('dark', mq.matches)
    root.style.colorScheme = mq.matches ? 'dark' : 'light'
  }
  syncThemeColorMeta()
}
