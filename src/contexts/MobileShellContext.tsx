import { createContext, useContext } from 'react'

export type MobileShellValue = {
  openMobileNav: () => void
  mobileNavOpen: boolean
}

export const MobileShellContext = createContext<MobileShellValue | null>(null)

export function useMobileShell(): MobileShellValue {
  const v = useContext(MobileShellContext)
  if (!v) {
    throw new Error('useMobileShell must be used within MobileShellContext.Provider')
  }
  return v
}
