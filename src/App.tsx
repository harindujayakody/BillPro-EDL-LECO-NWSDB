import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AppContext } from './context'
import { phoneLanguage, translator } from './i18n'
import { type Data, monthOf, nextReading, switchHome } from './model'
import { Drawer } from './drawer'
import { keepPlace, listenForAndroidBack, listenForLinks, openPath, scrollToStart, useRoute, useSheet } from './nav'
import { listenForNews, type News, startNews, stopNews } from './news'
import { fontsReady, playOpening } from './opening'
import { Notice, TabBar } from './parts'
import { listenForReminder, planReminders } from './reminder'
import { setReports, track } from './reports'
import { BillDetails } from './screens/BillDetails'
import { Calculator } from './screens/Calculator'
import { Home } from './screens/Home'
import { Homes } from './screens/Homes'
import { About, ChooseLanguage, HistoryScreen, Legal, Reminders, Settings } from './screens/Other'
import { emptyData, loadData, saveData, setDamagedDataAside } from './storage'

export function App() {
  const [data, setData] = useState<Data | 'loading' | 'failed'>('loading')
  const [news, setNews] = useState<News>()
  const [saveFailed, setSaveFailed] = useState(false)
  // The newest data, so two quick saves never overwrite each other.
  const latest = useRef<Data>(emptyData)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const [screen, of, month] = useRoute().split('/')
  const menu = useSheet()

  const load = () =>
    Promise.all([loadData(), fontsReady()]).then(
      ([loaded]) => {
        latest.current = loaded
        setReports(loaded.reports !== false)
        setData(loaded)
        return true
      },
      () => {
        setData('failed')
        return false
      },
    )

  useEffect(() => {
    const loaded = load()
    /** A tap on the reminder opens the home and calculator that still need a reading. */
    const openReading = async () => {
      // Before loading there is only empty data, which must never be saved.
      if (!(await loaded)) return
      const next = nextReading(latest.current, monthOf(new Date()))
      if (next) await update((d) => switchHome(d, next.home))
      openPath(`calc/${next?.utility ?? 'electricity'}`)
    }
    const listeners = [listenForAndroidBack(), listenForLinks(), ...listenForNews(setNews), ...listenForReminder(openReading)]
    return () => listeners.forEach((listener) => listener.then((l) => l.remove()))
  }, [])

  const language = (typeof data === 'object' && data.language) || phoneLanguage()
  useLayoutEffect(() => {
    document.documentElement.lang = language
  }, [language])
  useLayoutEffect(() => {
    // Newer browsers return a promise here, so it must not be the effect's return value.
    scrollToStart()
  }, [screen, of, month])
  const choosing = typeof data === 'object' && !data.language
  const started = useRef(false)
  useLayoutEffect(() => {
    if (started.current) keepPlace()
    started.current = true
  }, [screen, of, month, choosing])

  const wantsNews = typeof data === 'object' && data.language ? data.news : undefined
  useEffect(() => {
    if (wantsNews) startNews(language)
    else if (wantsNews === false) stopNews()
  }, [wantsNews, language])

  useEffect(() => {
    if (typeof data !== 'object' || !data.language || !data.reminder) return
    const plan = () => void (document.hidden || planReminders(data, language))
    plan()
    // The permission or the clock can change while the app is in the background.
    document.addEventListener('visibilitychange', plan)
    return () => document.removeEventListener('visibilitychange', plan)
  }, [data, language])

  const ready = data !== 'loading'
  useLayoutEffect(() => {
    if (ready) playOpening()
  }, [ready])

  const screenName = typeof data === 'object' && (data.language ? [screen || 'home', of].filter(Boolean).join('_') : 'language')
  useEffect(() => {
    if (screenName) track('screen_view', { screen_name: screenName })
  }, [screenName])

  const update = (change: (data: Data) => Data): Promise<boolean> => {
    const save = async () => {
      const next = change(latest.current)
      try {
        await saveData(next)
      } catch {
        setSaveFailed(true)
        return false
      }
      latest.current = next
      setSaveFailed(false)
      setData(next)
      return true
    }
    const result = queue.current.then(save)
    queue.current = result
    return result
  }

  if (data === 'loading') return null
  const t = translator(language)

  if (data === 'failed') {
    return (
      <main className="page">
        <header className="topbar plain">
          <h1>{t('loadFailed')}</h1>
        </header>
        <p>{t('loadFailedBody')}</p>
        <div className="stack">
          <button type="button" className="primary" onClick={load}>
            {t('tryAgain')}
          </button>
          <button type="button" className="secondary" onClick={() => setDamagedDataAside().then(load, () => {})}>
            {t('startAgain')}
          </button>
        </div>
      </main>
    )
  }

  const alert = saveFailed && (
    <p className="alert" role="alert">
      {t('saveFailed')}
    </p>
  )

  if (!data.language) {
    return (
      <>
        {alert}
        <ChooseLanguage
          onDone={(picked) => {
            track('language_chosen', { language: picked })
            update((d) => ({ ...d, language: picked }))
          }}
        />
      </>
    )
  }

  // shortcut: a web link to the other utility opens the one this account has. Look for an account that has it if people miss it.
  const utility = data.home?.only ?? (of === 'water' ? 'water' : 'electricity')
  const bill = data.bills.find((b) => b.utility === utility && b.month === month)
  const inner =
    screen === 'calc' ? (
      <Calculator key={`${data.home?.id}/${utility}/${month}`} utility={utility} bill={bill} />
    ) : screen === 'bill' && bill ? (
      <BillDetails bill={bill} />
    ) : screen === 'homes' ? (
      <Homes />
    ) : screen === 'about' ? (
      <About />
    ) : screen === 'privacy' || screen === 'terms' ? (
      <Legal key={screen} page={screen} />
    ) : null

  return (
    <AppContext value={{ data, update, language, t, menu }}>
      {alert}
      {inner ?? (screen === 'history' ? <HistoryScreen /> : screen === 'reminders' ? <Reminders /> : screen === 'settings' ? <Settings /> : <Home />)}
      <Notice news={news} onClose={() => setNews(undefined)} />
      <TabBar />
      <Drawer />
    </AppContext>
  )
}
