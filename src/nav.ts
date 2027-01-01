import { App } from '@capacitor/app'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

const read = () => location.hash.slice(2)

// The route on screen. It changes inside the transition, after the old screen is captured.
let route = read()
const listeners = new Set<() => void>()
const show = () => {
  route = read()
  for (const notify of listeners) notify()
}

/** Tabs are level 0. Correcting a bill opens from that bill, so it is the deepest. */
const depth = (path: string) => (path.startsWith('calc/') ? 2 : /^(calc|bill)/.test(path) ? 1 : 0)

// App scrolls each new screen to the top. The browser would do it too early, on the old screen.
history.scrollRestoration = 'manual'

addEventListener('hashchange', () => {
  const change = depth(read()) - depth(route)
  // The styles choose the motion from this.
  document.documentElement.dataset.nav = change > 0 ? 'forward' : change < 0 ? 'back' : 'tab'
  if (change === 0 || !document.startViewTransition) show()
  else {
    const transition = document.startViewTransition(() => flushSync(show))
    // Rejects when a newer transition replaces this one. The screen still changes.
    transition.ready.catch(() => {})
  }
})

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => void listeners.delete(notify)
}

export const useRoute = () => useSyncExternalStore(subscribe, () => route)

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
    else if (read() !== '') swap('')
    else App.minimizeApp()
  })

/** A sheet is a history step, so Android Back closes it. */
export function useSheet() {
  const [state, setState] = useState<'open' | 'closing' | 'closed'>('closed')
  const after = useRef<() => void>(undefined)

  useEffect(() => {
    if (state === 'closing') {
      // As long as the closing motion in app.css.
      const timer = setTimeout(() => setState('closed'), 160)
      return () => clearTimeout(timer)
    }
    if (state !== 'open') return
    const closed = () => {
      setState('closing')
      after.current?.()
      after.current = undefined
    }
    addEventListener('popstate', closed)
    return () => removeEventListener('popstate', closed)
  }, [state])

  return {
    open: state !== 'closed',
    closing: state === 'closing',
    show: () => {
      history.pushState(null, '')
      setState('open')
    },
    /** `then` runs once the sheet has left the history. */
    hide: (then?: () => void) => {
      if (state !== 'open') return
      after.current = then
      back()
    },
  }
}

export type SheetState = ReturnType<typeof useSheet>
