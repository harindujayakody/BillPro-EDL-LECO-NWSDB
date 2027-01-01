import { App as AppInfo } from '@capacitor/app'
import { ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useApp } from '../context'
import { dateName, languageNames, phoneLanguage, translator } from '../i18n'
import { contact, legalUpdated, privacy, terms } from '../legal'
import type { Language } from '../model'
import { go } from '../nav'
import { askForNews, newsAllowed } from '../news'
import { BillRows, MainTitle, Options, Selector, Switch, TopBar } from '../parts'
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
      <h1>{t('chooseLanguage')}</h1>
      <Options options={languages} value={language} onPick={setLanguage} />
      <div className="action">
        <button type="button" className="primary" onClick={() => onDone(language)}>
          {t('continue')}
        </button>
      </div>
    </main>
  )
}

export function HistoryScreen() {
  const { data, t } = useApp()
  return (
    <main className="page">
      <MainTitle>{t('history')}</MainTitle>
      {data.bills.length > 0 ? (
        <BillRows bills={data.bills} />
      ) : (
        <div className="empty">
          <p>{t('historyEmpty')}</p>
          <button type="button" className="primary" onClick={() => go('calc/electricity')}>
            {t('addFirst')}
          </button>
        </div>
      )}
    </main>
  )
}

/** Android asks for permission only when this is turned on. The phone's settings can take it back later. */
function NewsSwitch() {
  const { data, update, t } = useApp()
  const [allowed, setAllowed] = useState(true)
  const [asked, setAsked] = useState(false)
  useEffect(() => {
    const check = () => void newsAllowed().then(setAllowed)
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])
  const on = data.news === true && allowed
  const turn = async () => {
    const yes = !on && (await askForNews())
    if (!on) {
      setAsked(true)
      setAllowed(yes)
      if (!yes) return
    }
    await update((d) => ({ ...d, news: yes }))
  }
  return (
    <Switch title={t('news')} note={t('newsNote')} on={on} onChange={turn}>
      {!allowed && (asked || data.news) && t('newsBlocked')}
    </Switch>
  )
}

export function Settings() {
  const { data, update, t, language } = useApp()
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
      <NewsSwitch />
      <Switch title={t('reports')} note={t('reportsNote')} on={reports} onChange={turnReports} />
      <ul className="rows">
        {(['about', 'privacy', 'terms'] as const).map((page) => (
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
