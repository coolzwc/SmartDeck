import {
  createContext,
  useContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'

export const MobileHeaderSlotContext = createContext<
  Dispatch<SetStateAction<ReactNode | null>> | null
>(null)

export function useMobileHeaderSlotSetter() {
  return useContext(MobileHeaderSlotContext)
}
