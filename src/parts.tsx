import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Droplet,
  History,
  House,
  Menu,
  SlidersHorizontal,
  TriangleAlert,
  X,
  Zap,
} from 'lucide-react'
import { type ComponentProps, Fragment, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useApp } from './context'
import { dateName } from './i18n'
import { type Bill, digits, homesOf, leftToPay, money, readingDue, switchHome, unitOf, units as unitText, type Utility, utilitiesOf } from './model'
import { back, go, openLink, openTab, type SheetState, useRoute, useSheet, useTab } from './nav'
import type { News } from './news'
import { blockLimits, type Estimate, nextJump, type Tariff, tariffById } from './tariff'

const arrived = new Set<string>()

/** `arrive` names an amount that fades in the first time it is seen after the app opens. */
export function Amount({ value, arrive, small }: { value: number | undefined; arrive?: string; small?: boolean }) {
  const [first] = useState(() => arrive !== undefined && !arrived.has(arrive))
  useEffect(() => {
    if (arrive) arrived.add(arrive)
  }, [arrive])
  const text = value === undefined ? '–' : digits(value)
  const size = small ? 'amount-md' : text.length <= 6 ? 'amount' : text.length <= 8 ? 'amount amount-long' : 'amount amount-longest'
  return (
    <span className={`num ${size}${first ? ' arrive' : ''}`}>
      <span className="rs">Rs.</span>
      {/* A comma in Geist Mono is as wide as a digit, which splits a large number in two. */}
      {text.split(',').map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="comma">,</span>}
          {part}
        </Fragment>
      ))}
    </span>
  )
}

function MenuButton() {
  const { t, menu } = useApp()
  return (
    <button type="button" className="icon-button menu-button" aria-label={t('menu')} aria-haspopup="dialog" onClick={menu.show}>
      <Menu aria-hidden />
    </button>
  )
}

/** The header of a main page. */
export function MainTitle({ children, end }: { children: ReactNode; end?: ReactNode }) {
  return (
    <header className="topbar">
      <MenuButton />
      <h1>{children}</h1>
      {end}
    </header>
  )
}

export function TopBar({ title }: { title: string }) {
  const { t } = useApp()
  return (
    <header className="topbar">
      <button type="button" className="icon-button" aria-label={t('back')} onClick={back}>
        <ArrowLeft aria-hidden />
      </button>
      <h1>{title}</h1>
      <MenuButton />
    </header>
  )
}

export function Sheet({ sheet, title, children }: { sheet: SheetState; title: string; children: ReactNode }) {
  const { t } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const dragFrom = useRef<number>(undefined)
  const id = useId()
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    // Closing it, not only removing it, returns focus to the button that opened it.
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={sheet.closing ? 'sheet closing' : 'sheet'}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        sheet.hide()
      }}
      onClick={(e) => e.target === ref.current && sheet.hide()}
    >
      <div className="sheet-body">
        <div
          className="sheet-head"
          onTouchStart={(e) => {
            dragFrom.current = e.touches[0].clientY
          }}
          onTouchEnd={(e) => {
            if (e.changedTouches[0].clientY - (dragFrom.current ?? Infinity) > 60) sheet.hide()
          }}
        >
          <h2 id={id}>{title}</h2>
          <button type="button" className="icon-button" aria-label={t('close')} onClick={() => sheet.hide()}>
            <X aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

/** `note` shows below the label in the list. */
type Option<V extends string> = { value: V; label: string; lang?: string; note?: string }

export function Options<V extends string>(props: { options: Option<V>[]; value: V; onPick: (value: V) => void }) {
  return (
    <ul className="options">
      {props.options.map((o) => (
        <li key={o.value}>
          <button type="button" lang={o.lang} aria-pressed={o.value === props.value} onClick={() => props.onPick(o.value)}>
            <span>
              {o.label}
              {o.note && <small>{o.note}</small>}
            </span>
            {o.value === props.value && <Check aria-hidden />}
          </button>
        </li>
      ))}
    </ul>
  )
}

/** The only selector in the app. Native select and date popups are not used. An icon replaces the label on the screen. */
export function Selector<V extends string>(props: {
  label: string
  icon?: ReactNode
  options: Option<V>[]
  value: V
  onPick: (value: V) => void
}) {
  const sheet = useSheet()
  const id = useId()
  const picked = props.options.find((o) => o.value === props.value)
  return (
    <div className="field">
      <span className={props.icon ? 'unseen' : 'label'} id={`${id}-label`}>
        {props.label}
      </span>
      <button
        type="button"
        className={props.icon ? 'box selector picker' : 'box selector'}
        id={id}
        aria-haspopup="dialog"
        aria-labelledby={`${id}-label ${id}`}
        onClick={sheet.show}
      >
        {props.icon}
        <span lang={picked?.lang}>{picked?.label}</span>
        <ChevronDown aria-hidden />
      </button>
      {sheet.open && (
        <Sheet sheet={sheet} title={props.label}>
          <Options
            options={props.options}
            value={props.value}
            onPick={(value) => sheet.hide(() => props.onPick(value))}
          />
        </Sheet>
      )}
    </div>
  )
}

const iconOf = { electricity: Zap, water: Droplet }

/** A house for an account with both utilities. */
export function HomeIcon({ only }: { only?: Utility }) {
  const Icon = only ? iconOf[only] : House
  return <Icon aria-hidden />
}

/** Changes the account on the screen. Nothing while there is only one. With `utility`, it lists only accounts that have it, as a full field. */
export function HomePicker({ utility }: { utility?: Utility }) {
  const { data, update, t } = useApp()
  const homes = homesOf(data).filter((h) => !utility || utilitiesOf(h).includes(utility))
  if (homes.length === 1) return null
  return (
    <Selector
      label={t('house')}
      icon={utility ? undefined : <HomeIcon only={data.home?.only} />}
      options={homes.map((h) => ({ value: String(h.id), label: h.name || t('myHome'), note: t(h.only ?? 'bothUtilities') }))}
      value={String(data.home?.id)}
      onPick={(id) => update((d) => switchHome(d, Number(id)))}
    />
  )
}

/** The name of the home on the screen, when there are more. */
export function useHomeName() {
  const { data, t } = useApp()
  return data.otherHomes?.length ? data.home?.name || t('myHome') : undefined
}

/** A few choices side by side. */
export function Segments<V extends string>(props: { legend: string; options: { value: V; label: string }[]; value: V; onPick: (value: V) => void }) {
  const name = useId()
  return (
    <fieldset className="segments">
      <legend className="label">{props.legend}</legend>
      <div>
        {props.options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={o.value === props.value} onChange={() => props.onPick(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Field({
  label,
  error,
  hint,
  ...input
}: { label: string; error?: string; hint?: string } & ComponentProps<'input'>) {
  const id = useId()
  const note = error ?? hint
  return (
    <div className="field">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="box num"
        inputMode="decimal"
        autoComplete="off"
        maxLength={10}
        aria-invalid={error !== undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        {...input}
      />
      {note && (
        <p id={`${id}-note`} className={error ? 'note error' : 'note'}>
          {note}
        </p>
      )}
    </div>
  )
}

export function BlockWatch({ units, days, tariff }: { units: number; days: number; tariff: Tariff }) {
  const { t } = useApp()
  const limits = blockLimits(days, tariff)
  const last = limits[limits.length - 1]
  const end = last * 1.2
  const jump = nextJump(units, days, tariff)
  const near = jump !== undefined && jump.unitsLeft <= jump.limit * 0.1

  const [head, detail] = !jump
    ? [t('passed', { n: unitText(last) }), t('passedDetail')]
    : jump.unitsLeft === 0
      ? [t('atLimit'), t('nextAdds', { cost: money(jump.cost) })]
      : [
          jump.unitsLeft === 1 ? t('unitLeft') : t('unitsLeft', { n: unitText(jump.unitsLeft) }),
          t('beforeJump', { cost: money(jump.cost) }),
        ]

  return (
    <section className={near ? 'watch near' : 'watch'} aria-label={t('watch')}>
      <p>
        {near && <TriangleAlert aria-hidden />}
        <span>
          <strong>{head}</strong> {detail}
        </span>
      </p>
      <div className="track" aria-hidden>
        {[...limits, end].map((limit, i) => {
          const start = limits[i - 1] ?? 0
          return <span key={limit} className={units > start ? 'on' : ''} style={{ flexGrow: limit - start }} />
        })}
        <i style={{ left: `${Math.min(units / end, 1) * 100}%` }} />
      </div>
      <div className="track-labels num" aria-hidden>
        {limits.map((limit) => (
          <span key={limit} style={{ left: `${(limit / end) * 100}%` }}>
            {limit}
          </span>
        ))}
      </div>
    </section>
  )
}

export function Charges({ utility, estimate }: { utility: Utility; estimate: Estimate }) {
  const { t, language } = useApp()
  const tariff = tariffById(estimate.tariffId)
  return (
    <section>
      <h2>{t('charges')}</h2>
      <dl className="charges">
        {estimate.lines.map((line) => (
          <div key={line.rate}>
            <dt className="num">
              {unitText(line.units)} {unitOf[utility]} × {digits(line.rate)}
            </dt>
            <dd className="num">{money(line.amount)}</dd>
          </div>
        ))}
        <div>
          <dt>{t(utility === 'water' ? 'serviceCharge' : 'fixedCharge')}</dt>
          <dd className="num">{money(estimate.fixedCharge)}</dd>
        </div>
        {estimate.vat && (
          <div>
            <dt>{t('vat', { n: String(estimate.vat.percent) })}</dt>
            <dd className="num">{money(estimate.vat.amount)}</dd>
          </div>
        )}
        <div className="sum">
          <dt>{t('estimate')}</dt>
          <dd className="num">{money(estimate.total)}</dd>
        </div>
      </dl>
      {tariff && (
        <p className="note">
          <a href={tariff.source} target="_blank" rel="noreferrer">
            {t(utility === 'water' ? 'waterRatesFrom' : 'ratesFrom', { date: dateName(tariff.effectiveFrom, language) })}
          </a>
        </p>
      )}
      {utility === 'water' && <p className="note">{t('waterScope')}</p>}
    </section>
  )
}

export function BillRows({ bills }: { bills: Bill[] }) {
  const { t, language } = useApp()
  const status = (b: Bill) => {
    if (b.paid) return leftToPay([b]) > 0 ? t('leftShort', { amount: money(leftToPay([b])) }) : <b className="done">{t('paid')}</b>
    return b.actual === undefined ? t('estimate') : t('actualShort', { amount: money(b.actual) })
  }
  return (
    <ul className="rows">
      {bills.map((b) => (
        <li key={`${b.utility}/${b.month}`}>
          <button type="button" onClick={() => go(`bill/${b.utility}/${b.month}`)}>
            <b className={`badge ${b.utility}`}>{b.utility === 'water' ? <Droplet aria-hidden /> : <Zap aria-hidden />}</b>
            <span>
              <strong>{dateName(b.month, language)}</strong>
              <small>
                {t(b.utility)} · <span className="num">{unitText(b.units)} {unitOf[b.utility]}</span>
              </small>
            </span>
            <span className="end">
              <strong className="num">{money(b.estimate.total)}</strong>
              <small>{status(b)}</small>
            </span>
            <ChevronRight aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  )
}

export const tabs = [
  { path: '', key: 'home', Icon: House },
  { path: 'history', key: 'history', Icon: History },
  { path: 'reminders', key: 'reminders', Icon: Bell },
  { path: 'settings', key: 'settings', Icon: SlidersHorizontal },
] as const

// Browsers do not report the keyboard, so a typing field on a much shorter window means it is open.
let [width, height] = [innerWidth, innerHeight]
addEventListener('resize', () => {
  if (innerWidth !== width) [width, height] = [innerWidth, innerHeight]
  height = Math.max(height, innerHeight)
  const typing = document.activeElement?.matches('input:not([type="radio"])') && innerHeight < height - 150
  document.documentElement.toggleAttribute('data-typing', !!typing)
})

/** Reminders joins in M4. */
type SwitchProps = { title: string; note: string; on: boolean; onChange: () => void; children?: ReactNode }

/** The children say why it cannot be turned on. */
export function Switch({ title, note, on, onChange, children }: SwitchProps) {
  const id = useId()
  return (
    <div>
      <label className="switch">
        <span>
          <strong>{title}</strong>
          <small id={id}>{note}</small>
        </span>
        <input type="checkbox" role="switch" aria-describedby={id} checked={on} onChange={onChange} />
      </label>
      <p className="note error" role="status">
        {children}
      </p>
    </div>
  )
}

/** A push message that arrived while the app was open. */
export function Notice({ news, onClose }: { news?: News; onClose: () => void }) {
  const { t } = useApp()
  const link = news?.link
  return (
    <div role="status">
      {news && (
        <div className="notice">
          <div>
            <strong>{news.title}</strong>
            <p>{news.body}</p>
            {link && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  onClose()
                  openLink(link)
                }}
              >
                {t('open')}
              </button>
            )}
          </div>
          <button type="button" className="icon-button" aria-label={t('close')} onClick={onClose}>
            <X aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}

export function TabBar() {
  const { t, data } = useApp()
  // The day can change while the app waits in the background.
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const look = () => setNow(new Date())
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [])
  const due = readingDue(data, now)
  const route = useRoute()
  const selected = useTab()
  const bar = useRef<HTMLElement>(null)
  // Pages and the main button keep clear of the bar, which grows with the text size.
  useLayoutEffect(() => {
    const root = document.documentElement.style
    const observer = new ResizeObserver(() =>
      root.setProperty('--bar', `calc(${bar.current!.offsetHeight + 12}px + env(safe-area-inset-bottom))`),
    )
    observer.observe(bar.current!)
    return () => {
      observer.disconnect()
      root.removeProperty('--bar')
    }
  }, [])
  return (
    <nav className="tabbar" ref={bar}>
      <span
        className="marker"
        aria-hidden
        style={{
          width: `${100 / tabs.length}%`,
          transform: `translateX(${tabs.findIndex((tab) => tab.path === selected) * 100}%)`,
        }}
      />
      {tabs.map(({ path, key, Icon }) => (
        <button
          key={path}
          type="button"
          className={`tab-${key}`}
          aria-label={key === 'reminders' && due ? `${t(key)}, ${t('readingDue')}` : undefined}
          aria-current={route === path ? 'page' : selected === path ? 'true' : undefined}
          onClick={() => openTab(path)}
        >
          <Icon className="tab-icon" aria-hidden />
          {key === 'reminders' && due && <span className="due" aria-hidden />}
          {t(key)}
        </button>
      ))}
    </nav>
  )
}
