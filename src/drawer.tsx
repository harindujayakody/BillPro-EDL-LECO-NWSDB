import { Building2, FileText, Info, ShieldCheck, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { useApp } from './context'
import icon from './icon.png'
import { opens } from './model'
import { keepPlace, openPage, openTab, useRoute } from './nav'
import { EASE, lessMotion } from './opening'
import { tabs } from './parts'

const pages = [
  { path: 'homes', key: 'homes', Icon: Building2 },
  { path: 'about', key: 'about', Icon: Info },
  { path: 'privacy', key: 'privacy', Icon: ShieldCheck },
  { path: 'terms', key: 'terms', Icon: FileText },
] as const

const slide = (at: number) => `translateX(${(at - 1) * 100}%)`

/** Opens from the left by the menu button, or a drag from the left side of the page. */
export function Drawer() {
  const { t, menu } = useApp()
  const route = useRoute()
  const dialog = useRef<HTMLDialogElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const held = useRef(false)
  const leaving = useRef(false)
  const now = useRef(menu)
  now.current = menu

  const place = (at: number) => {
    for (const a of dialog.current!.getAnimations({ subtree: true })) a.cancel()
    panel.current!.style.transform = slide(at)
    scrim.current!.style.opacity = String(at)
  }
  // The scrim moves in step with the panel, so it also tells how far a running motion has got.
  const at = () => Number(getComputedStyle(scrim.current!).opacity)
  const settle = (to: 0 | 1) => {
    const from = at()
    if (lessMotion()) {
      if (to) place(1)
      dialog.current!.animate([{ opacity: 1 - to }, { opacity: to }], { duration: 120, fill: 'forwards' })
      return
    }
    place(to)
    const timing = { duration: (to ? 240 : 160) * Math.abs(to - from), easing: EASE }
    panel.current!.animate([{ transform: slide(from) }, { transform: slide(to) }], timing)
    scrim.current!.animate([{ opacity: from }, { opacity: to }], timing)
  }

  useEffect(() => {
    if (menu.closing) settle(0)
    else if (menu.open) {
      leaving.current = false
      if (!dialog.current!.open) {
        // Closing the dialog returns focus here, also after a drag.
        document.querySelector<HTMLElement>('.menu-button')?.focus({ preventScroll: true })
        dialog.current!.showModal()
        place(0)
      }
      if (!held.current) settle(1)
    } else {
      place(0)
      if (!dialog.current!.open) return
      dialog.current!.close()
      keepPlace()
    }
  }, [menu.open, menu.closing])

  useEffect(() => {
    let start: { id: number; x: number; y: number; at: number; caught: boolean } | undefined
    let recent: { x: number; time: number }[] = []

    const keys = () => document.documentElement.removeAttribute('data-touch')
    const down = (e: PointerEvent) => {
      document.documentElement.setAttribute('data-touch', '')
      if (e.pointerType !== 'touch' || !e.isPrimary || leaving.current) return
      const shown = dialog.current!.open
      // The chart has its own sideways drag.
      const canOpen = e.clientX < 72 && !(e.target as Element).closest('.trend') && document.querySelector('.menu-button') && !document.querySelector('dialog[open]')
      if (!shown && !canOpen) return
      const from = shown ? at() : 0
      const caught = shown && dialog.current!.getAnimations({ subtree: true }).length > 0
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, at: from, caught }
      recent = []
      if (caught) {
        held.current = true
        place(from)
        // It was on its way out and has already left the history.
        if (now.current.closing) flushSync(now.current.show)
      }
    }

    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return
      const [dx, dy] = [e.clientX - start.x, e.clientY - start.y]
      if (!held.current || start.caught) {
        if (Math.hypot(dx, dy) < 10) return
        const sideways = Math.abs(dx) > Math.abs(dy) * 1.5
        if (!start.caught && (!sideways || (!now.current.open && dx < 0))) {
          start = undefined
          return
        }
        // Counts from here, so the drawer does not jump by the distance already moved.
        start = { ...start, x: e.clientX, caught: false }
        held.current = true
        if (!now.current.open) flushSync(now.current.show)
      }
      recent = [...recent.filter((r) => e.timeStamp - r.time < 100), { x: e.clientX, time: e.timeStamp }]
      place(Math.min(1, Math.max(0, start.at + (e.clientX - start.x) / panel.current!.offsetWidth)))
    }

    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return
      start = undefined
      if (!held.current) return
      held.current = false
      const first = recent.find((r) => e.timeStamp - r.time < 100)
      const speed = first && e.timeStamp > first.time ? (e.clientX - first.x) / (e.timeStamp - first.time) : 0
      if (opens(at(), e.type === 'pointercancel' ? 0 : speed)) settle(1)
      else now.current.hide()
    }

    addEventListener('keydown', keys)
    addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      removeEventListener('keydown', keys)
      removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [])

  const pick = (path: string, open: (path: string) => void) => {
    if (path === route) return menu.hide()
    leaving.current = true
    menu.hide(() => open(path))
  }

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-label={t('menu')}
      onCancel={(e) => {
        e.preventDefault()
        menu.hide()
      }}
    >
      <div ref={scrim} className="scrim" onClick={() => menu.hide()} />
      <div ref={panel} className="drawer-panel">
        <div className="drawer-head">
          <button type="button" className="icon-button" aria-label={t('close')} onClick={() => menu.hide()}>
            <X aria-hidden />
          </button>
          <p className="brand">
            <img src={icon} alt="" />
            BillPro
          </p>
        </div>
        {[
          { items: tabs, open: openTab },
          { items: pages, open: openPage },
        ].map(({ items, open }, i) => (
          <ul key={i}>
            {items.map(({ path, key, Icon }) => (
              <li key={path}>
                <button type="button" aria-current={path === route ? 'page' : undefined} onClick={() => pick(path, open)}>
                  <Icon aria-hidden />
                  <span>{t(key)}</span>
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </dialog>
  )
}
