import { createContext, useContext, type ReactNode } from 'react'

export type StudyCardDragContextValue = {
  dragging: boolean
  setDragging: (v: boolean) => void
}

const StudyCardDragContext = createContext<StudyCardDragContextValue | null>(null)

export function StudyCardDragProvider({
  value,
  children,
}: {
  value: StudyCardDragContextValue
  children: ReactNode
}) {
  return (
    <StudyCardDragContext.Provider value={value}>{children}</StudyCardDragContext.Provider>
  )
}

export function useStudyCardDrag(): StudyCardDragContextValue {
  const ctx = useContext(StudyCardDragContext)
  if (!ctx) {
    throw new Error('useStudyCardDrag must be used within StudyCardDragProvider')
  }
  return ctx
}
