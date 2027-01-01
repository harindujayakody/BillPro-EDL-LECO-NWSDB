import { App } from '@capacitor/app'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const route = () => location.hash.slice(2)

const subscribe = (notify: () => void) => {
  addEventListener('hashchange', notify)
  return () => removeEventListener('hashchange', notify)
}

export const useRoute = () => useSyncExternalStore(subscribe, route)

export const go = (path: string) => {
  location.hash = `/${path}`
}

/** Changes screen without adding a Back step. Used by the tabs. */
export const swap = (path: string) => {
  history.replaceState(null, '', `#/${path}`)
  dispatchEvent(new Event('hashchange'))
}

export const back = () => history.back()

/** Android Back closes a sheet, then leaves the screen, then goes Home, then leaves the app. */
export const listenForAndroidBack = () =>
  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) back()
    else if (route() !== '') swap('')
    else App.minimizeApp()
  })

/** A sheet is a history step, so Android Back closes it. */
export function useSheet() {
  const [open, setOpen] = useState(false)
  const after = useRef<() => void>(undefined)

  useEffect(() => {
    if (!open) return
    const closed = () => {
      setOpen(false)
      after.current?.()
      after.current = undefined
    }
    addEventListener('popstate', closed)
    return () => removeEventListener('popstate', closed)
  }, [open])

  return {
    open,
    show: () => {
      history.pushState(null, '')
      setOpen(true)
    },
    /** `then` runs once the sheet has left the history. */
    hide: (then?: () => void) => {
      after.current = then
      back()
    },
  }
}

export type SheetState = ReturnType<typeof useSheet>
