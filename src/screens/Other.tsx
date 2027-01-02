import { App as AppInfo } from '@capacitor/app'
import { registerPlugin } from '@capacitor/core'
import { ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useApp } from '../context'
import { aboutLines, dateName, languageNames, phoneLanguage, translator } from '../i18n'
import { contact, legalUpdated, privacy, terms } from '../legal'
import { type Bill, type Data, type Language, leftToPay, money, monthOf, reminderDates, unitOf, units, utilitiesOf } from '../model'
import { go } from '../nav'
import { askForNotifications, notificationsAllowed } from '../news'
import { Amount, BillRows, HomePicker, MainTitle, Options, Selector, Switch, TopBar, useHomeName } from '../parts'
import { setReports, track } from '../reports'
import { electricityTariffs, waterTariffs } from '../tariff'

const languages = (Object.keys(languageNames) as Language[]).map((value) => ({
  value,
  label: languageNames[value],
  lang: value,
}))

export function ChooseLanguage({ onDone }: { onDone: (language: Language) => void }) {
  const [language, setLanguage] = useState(phoneLanguage)
  const t = translator(language)
  return (
    <main className="page choose" lang={language}>
      <header className="topbar plain">
        <h1>{t('chooseLanguage')}</h1>
      </header>
      <Options options={languages} value={language} onPick={setLanguage} />
      <div className="action">
        <button type="button" className="primary" onClick={() => onDone(language)}>
          {t('continue')}
        </button>
      </div>
    </main>
  )
}

const PrintPage = registerPlugin<{ print: (options: { name: string }) => Promise<void> }>('PrintPage')

/** Today, as YYYY-MM-DD. */
const today = () => `${monthOf(new Date())}-${String(new Date().getDate()).padStart(2, '0')}`

/** What the PDF shows. Hidden on the screen. Android prints the page, so Sinhala and Tamil letters keep their shape. */
function Report({ bills }: { bills: Bill[] }) {
  const { t, language } = useApp()
  const home = useHomeName()
  return (
    <section className="report">
      <h1>{t('pdfTitle')}</h1>
      <p>{['BillPro', home, dateName(today(), language)].filter(Boolean).join(' · ')}</p>
      <table>
        <thead>
          <tr>
            <th>{t('billMonth')}</th>
            <th />
            <th>{t('unitsMode')}</th>
            <th>{t('billingDays')}</th>
            <th>{t('estimate')}</th>
            <th>{t('actualBill')}</th>
            <th>{t('paid')}</th>
          </tr>
        </thead>
        <tbody>
          {bills.map((b) => (
            <tr key={`${b.utility}/${b.month}`}>
              <td>{dateName(b.month, language)}</td>
              <td>{t(b.utility)}</td>
              <td className="num">
                {units(b.units)} {unitOf[b.utility]}
              </td>
              <td className="num">{b.days}</td>
              <td className="num">{money(b.estimate.total)}</td>
              <td className="num">{b.actual === undefined ? '–' : money(b.actual)}</td>
              <td className="num">{b.paid ? money(b.paid) : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{t('disclosure')}</p>
    </section>
  )
}

export function HistoryScreen() {
  const { data, t } = useApp()
  const [failed, setFailed] = useState(false)
  const left = leftToPay(data.bills)
  // shortcut: open to everyone. It moves behind Pro when the purchase exists.
  const print = () => {
    setFailed(false)
    PrintPage.print({ name: `BillPro-${today()}` }).catch(() => setFailed(true))
  }
  return (
    <main className="page">
      <MainTitle end={<HomePicker />}>{t('history')}</MainTitle>
      {data.bills.length > 0 ? (
        <>
          <div className="total">
            <span>{t('leftToPay')}</span>
            <Amount value={left} />
            <span className="hint">{t(left > 0 ? 'leftNote' : 'allPaid')}</span>
          </div>
          <BillRows bills={data.bills} />
          {failed && (
            <p className="note error" role="alert">
              {t('pdfFailed')}
            </p>
          )}
          <button type="button" className="secondary" onClick={print}>
            {t('savePdf')}
          </button>
          <Report bills={data.bills} />
        </>
      ) : (
        <div className="empty">
          <p>{t('historyEmpty')}</p>
          <button type="button" className="primary" onClick={() => go(`calc/${utilitiesOf(data.home)[0]}`)}>
            {t('addFirst')}
          </button>
        </div>
      )}
    </main>
  )
}

/** The phone's settings can take the permission back at any time. */
function usePermission() {
  const [allowed, setAllowed] = useState(true)
  const [asked, setAsked] = useState(false)
  useEffect(() => {
    const check = () => void notificationsAllowed().then(setAllowed)
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])
  const ask = async () => {
    const yes = await askForNotifications()
    setAsked(true)
    setAllowed(yes)
    return yes
  }
  return { allowed, asked, ask }
}

/** Android asks for permission only when this is turned on. */
function NotificationSwitch(props: {
  title: string
  note: string
  wanted: boolean
  permission: ReturnType<typeof usePermission>
  onSave: (on: boolean) => Promise<unknown>
}) {
  const { t } = useApp()
  const { allowed, asked, ask } = props.permission
  const on = props.wanted && allowed
  const turn = async () => {
    if (on) await props.onSave(false)
    else if (await ask()) await props.onSave(true)
  }
  return (
    <Switch title={props.title} note={props.note} on={on} onChange={turn}>
      {!allowed && (asked || props.wanted) && t('notificationsBlocked')}
    </Switch>
  )
}

const days = Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))

export function Reminders() {
  const { data, update, t, language } = useApp()
  const { on, day } = data.reminder ?? { on: false, day: 1 }
  const save = (change: Partial<NonNullable<Data['reminder']>>) =>
    update((d) => ({ ...d, reminder: { on: false, day: 1, ...d.reminder, ...change } }))
  const permission = usePermission()
  const active = on && permission.allowed
  const [next] = reminderDates(day, data, new Date())
  return (
    <main className="page">
      <MainTitle>{t('reminders')}</MainTitle>
      <div className="total">
        <span>{t(active ? 'nextReminder' : 'reminderOff')}</span>
        <span className="amount num">{day}</span>
        <span className="hint">{active ? dateName(`${monthOf(next)}-${day}`, language) : t('reminderDay')}</span>
      </div>
      <Selector label={t('reminderDay')} options={days} value={String(day)} onPick={(value) => save({ day: Number(value) })} />
      <NotificationSwitch title={t('remindMe')} note={t('remindNote')} wanted={on} permission={permission} onSave={(value) => save({ on: value })} />
    </main>
  )
}

export function Settings() {
  const { data, update, t, language } = useApp()
  const permission = usePermission()
  const reports = data.reports !== false
  const turnReports = async () => {
    // Off at once, even if the phone cannot save the choice.
    if (reports) setReports(false)
    const saved = await update((d) => ({ ...d, reports: !reports }))
    if (saved && !reports) setReports(true)
  }
  return (
    <main className="page">
      <MainTitle>{t('settings')}</MainTitle>
      <Selector
        label={t('language')}
        options={languages}
        value={language}
        onPick={(value) => {
          track('language_chosen', { language: value })
          update((d) => ({ ...d, language: value }))
        }}
      />
      <NotificationSwitch
        title={t('news')}
        note={t('newsNote')}
        wanted={data.news === true}
        permission={permission}
        onSave={(news) => update((d) => ({ ...d, news }))}
      />
      <Switch title={t('reports')} note={t('reportsNote')} on={reports} onChange={turnReports} />
      <ul className="rows">
        {(['homes', 'about', 'privacy', 'terms'] as const).map((page) => (
          <li key={page}>
            <button type="button" onClick={() => go(page)}>
              <strong>{t(page)}</strong>
              <ChevronRight aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

function Contact() {
  const { t } = useApp()
  return (
    <section>
      <h2>{t('contact')}</h2>
      <p>
        {t('publishedBy', { name: contact.publisher })}
        <br />
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </p>
    </section>
  )
}

export function About() {
  const { t, language } = useApp()
  const [version, setVersion] = useState<string>()
  useEffect(() => {
    // Only the installed app has a version.
    AppInfo.getInfo().then((info) => setVersion(info.version), () => {})
  }, [])
  return (
    <main className="page">
      <TopBar title={t('about')} />
      <section>
        <h2>{t('aboutWhat')}</h2>
        {aboutLines.map((line) => (
          <p key={line}>{t(line)}</p>
        ))}
      </section>
      <p>{t('disclosure')}</p>
      <section>
        <h2>{t('rates')}</h2>
        {(
          [
            ['ratesFrom', 'ratesSource', electricityTariffs.at(-1)!],
            ['waterRatesFrom', 'waterSource', waterTariffs.at(-1)!],
          ] as const
        ).map(([from, source, tariff]) => (
          <p key={from}>
            {t(from, { date: dateName(tariff.effectiveFrom, language) })}
            <br />
            <a href={tariff.source} target="_blank" rel="noreferrer">
              {t(source)}
            </a>
          </p>
        ))}
        <p>{t('waterScope')}</p>
      </section>
      <Contact />
      {version && <p className="note">{t('version', { n: version })}</p>}
    </main>
  )
}

export function Legal({ page }: { page: 'privacy' | 'terms' }) {
  const { t, language } = useApp()
  return (
    <main className="page">
      <TopBar title={t(page)} />
      {(page === 'privacy' ? privacy : terms)[language].map(({ heading, text }) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {text.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      ))}
      {page === 'privacy' && <Contact />}
      <p className="note">{t('updated', { date: dateName(legalUpdated, language) })}</p>
    </main>
  )
}
