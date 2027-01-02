import { App } from '@capacitor/app'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { linkPath } from './model'

const read = () => location.hash.slice(2)

// The route on screen. It changes inside the transition, after the old screen is captured.
let route = read()
let tab = ''
const listeners = new Set<() => void>()
const show = () => {
  route = read()
  if (depth(route) === 0) tab = route
  for (const notify of listeners) notify()
}

/** Tabs are level 0. Correcting a bill opens from that bill, so it is the deepest. */
const depth = (path: string) => (/^calc\/\w+\//.test(path) ? 2 : /^(calc|bill|homes|about|privacy|terms)/.test(path) ? 1 : 0)

if (depth(route) === 0) tab = route

// App sets the scroll position. The browser would do it too early, on the old screen.
history.scrollRestoration = 'manual'

// Where each screen was scrolled to, for coming back to it.
const scrolled = new Map<string, number>()
let top = 0
export const scrollToStart = () => scrollTo(0, top)

/** Opening a screen removes the focused button, and a screen reader loses its place. Starts it at the new heading. */
export function keepPlace() {
  const focused = document.activeElement
  // A button in a sidebar that just closed keeps the focus for a moment, but has no box.
  if (focused && focused !== document.body && focused.getClientRects().length > 0) return
  const heading = document.querySelector('h1')
  if (!heading) return
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

// The tab to show once the inner screens above it have left the history.
let nextTab: string | undefined

let moving: ViewTransition | undefined

addEventListener('hashchange', () => {
  const change = depth(read()) - depth(route)
  const chosen = nextTab
  nextTab = undefined
  if (chosen !== undefined) history.replaceState(null, '', `#/${chosen}`)
  const toOtherTab = change === 0 || (chosen !== undefined && chosen !== tab)
  if (change > 0) scrolled.set(route, scrollY)
  top = change < 0 && !toOtherTab ? (scrolled.get(read()) ?? 0) : 0
  // The styles choose the motion from this.
  const root = document.documentElement
  // A drawer or sheet is still closing above the page, so the page only fades in below it.
  const under = document.querySelector('dialog[open]') !== null
  root.dataset.nav = toOtherTab ? 'tab' : under ? 'under' : change > 0 ? 'forward' : 'back'
  // Only between Home and the calculator is there a card at both ends to grow from and into.
  const [home, card] = [route, read()].sort()
  if (home === '' && /^calc\/\w+$/.test(card)) root.dataset.grow = card.slice(5)
  else delete root.dataset.grow
  if (toOtherTab || under || !document.startViewTransition) show()
  else {
    const transition = document.startViewTransition(() => flushSync(show))
    // Rejects when a newer transition replaces this one. The screen still changes.
    transition.ready.catch(() => {})
    moving = transition
    transition.finished.finally(() => {
      if (moving === transition) moving = undefined
    })
  }
})

// Moving screens are pictures on top of the page. A tap on them ends the motion and goes to what is below.
addEventListener('click', async ({ target, clientX, clientY }) => {
  if (!moving || target !== document.documentElement) return
  const { finished } = moving
  moving.skipTransition()
  await finished
  const tapped = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('button, a, input, label')
  tapped?.focus()
  tapped?.click()
})

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => void listeners.delete(notify)
}

export const useRoute = () => useSyncExternalStore(subscribe, () => route)

/** The selected tab. Inner screens keep the one they were opened from. */
export const useTab = () => useSyncExternalStore(subscribe, () => tab)

export const go = (path: string) => {
  location.hash = `/${path}`
}

/** Changes screen without adding a Back step. */
export const swap = (path: string) => {
  history.replaceState(null, '', `#/${path}`)
  dispatchEvent(new Event('hashchange'))
}

/** Opens a page from the sidebar. From an inner screen it takes that screen's place, so Back still leads to the tab. */
export const openPage = (path: string) => (depth(read()) === 0 ? go(path) : swap(path))

/** Leaves any inner screens first, so Android Back never returns to them. */
export const openTab = (path: string) => {
  const inner = depth(read())
  if (inner === 0) {
    if (path === read()) scrollTo({ top: 0 })
    else swap(path)
  } else if (nextTab !== undefined) nextTab = path
  // Opened straight on an inner screen, so there is nothing to go back to.
  else if (history.length <= inner) swap(path)
  else {
    nextTab = path
    history.go(-inner)
  }
}

export const back = () => history.back()

/** Android Back closes a sheet, then leaves the screen, then goes Home, then leaves the app. */
export const listenForAndroidBack = () =>
  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) back()
    else if (read() !== '') swap('')
    else App.minimizeApp()
  })

export const openLink = (url: string) => openPath(linkPath(url))

/** Opens a screen from outside the app. Everything above the tab leaves the history, so Back goes Home. */
export function openPath(path: string) {
  const open = () => {
    if (depth(path) === 0) return openTab(path)
    if (read() !== '') history.replaceState(null, '', '#/')
    go(path)
  }
  const steps = depth(read()) + (history.state?.sheet ? 1 : 0)
  if (steps === 0 || history.length <= steps) return open()
  // Waits for the hash change that follows, so the two moves stay in order.
  addEventListener('popstate', () => setTimeout(open), { once: true })
  history.go(-steps)
}

/** Also runs for the link that started the app. */
export const listenForLinks = () => App.addListener('appUrlOpen', ({ url }) => openLink(url))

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
      history.pushState({ sheet: true }, '')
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
