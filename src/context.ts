import { createContext, useContext } from 'react'
import type { T } from './i18n'
import type { Data, Language } from './model'
import type { SheetState } from './nav'

type AppState = {
  data: Data
  /** Saves first, then shows the change. Resolves to false when the phone could not save. */
  update: (change: (data: Data) => Data) => Promise<boolean>
  language: Language
  t: T
  /** The drawer. */
  menu: SheetState
}

export const AppContext = createContext<AppState | null>(null)

export const useApp = () => useContext(AppContext)!
