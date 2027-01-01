import { Droplet, Plus, Zap } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../context'
import icon from '../icon.png'
import { dateName, shortMonth } from '../i18n'
import { type Bill, lastSixMonths, money, units } from '../model'
import { go, swap } from '../nav'
import { Amount, BillRows, MainTitle } from '../parts'

/** One bar a month from zero. Tap a bar to see its amount. */
function Months({ bills }: { bills: Bill[] }) {
  const { t, language } = useApp()
  const [picked, setPicked] = useState(bills[0].month)
  // On a cold start the bars wait until the splash has uncovered the card.
  const [wait] = useState(() => (document.getElementById('splash') ? 240 : 0))
  const months = lastSixMonths(bills)
  const highest = Math.max(...months.map((m) => m.total ?? 0))
  const at = months.findIndex((m) => m.month === picked)
  const amount = months[at]?.total
  // Over its bar, but never past either edge of the chart.
  const share = `${at * 20}%`
  return (
    <div className="months" role="group" aria-label={t('recent')}>
      <p key={picked} className="picked num" aria-hidden style={{ left: share, transform: `translateX(-${share})` }}>
        {amount !== undefined && money(amount)}
      </p>
      {months.map(({ month, total }, i) => {
        const name = shortMonth(month, language)
        if (total === undefined) {
          return (
            <span key={month} className="month" aria-hidden>
              <span className="column" />
              {name}
            </span>
          )
        }
        return (
          <button
            key={month}
            type="button"
            className="month"
            aria-pressed={month === picked}
            aria-label={`${dateName(month, language)}, ${money(total)}`}
            onClick={() => setPicked(month)}
          >
            <span className="column">
              <i style={{ height: `${(total / highest) * 100}%`, animationDelay: `${wait + i * 30}ms` }} />
            </span>
            {name}
          </button>
        )
      })}
    </div>
  )
}

/** Against the month just before, in words. Nothing if that month has no bill. */
function Change({ bills }: { bills: Bill[] }) {
  const { t } = useApp()
  const [before, now] = lastSixMonths(bills).slice(-2)
  if (before.total === undefined || now.total === undefined) return null
  const change = Math.round((now.total - before.total) * 100) / 100
  if (change === 0) return <span className="hint">{t('changeNone')}</span>
  const amount = money(Math.abs(change))
  return (
    <span className={change < 0 ? 'down' : 'up'}>
      <span aria-hidden>{change < 0 ? '▼ ' : '▲ '}</span>
      {t(change < 0 ? 'changeLess' : 'changeMore', { amount })}
    </span>
  )
}

export function Home() {
  const { data, t, language } = useApp()
  const latest = data.bills[0]
  return (
    <main className="page">
      <MainTitle>
        <span className="brand">
          <img src={icon} alt="" />
          BillPro
        </span>
      </MainTitle>
      <div className="total">
        <button type="button" className="total-open" onClick={() => go(latest ? `bill/${latest.month}` : 'calc')}>
          <span>{latest ? t('estimatedTotal', { month: dateName(latest.month, language) }) : t('noReadings')}</span>
          <Amount value={latest?.estimate.total ?? 0} />
          <span className="hint">{latest ? t('electricityOnly') : t('addFirst')}</span>
          {latest && <Change bills={data.bills} />}
        </button>
        {latest && <Months bills={data.bills} />}
      </div>
      <div className="utilities">
        <button type="button" className="utility electricity" onClick={() => go('calc')}>
          <span className="utility-name">
            <Zap aria-hidden />
            {t('electricity')}
          </span>
          {latest && (
            <>
              <span className="amount-md num">{money(latest.estimate.total)}</span>
              <span className="num">{units(latest.units)} kWh</span>
            </>
          )}
          <span className="add">
            <Plus aria-hidden />
            {t('addReading')}
          </span>
        </button>
        <section className="utility water">
          <span className="utility-name">
            <Droplet aria-hidden />
            {t('water')}
          </span>
          <strong>{t('comingSoon')}</strong>
        </section>
      </div>
      {latest && (
        <section>
          <div className="section-head">
            <h2>{t('recent')}</h2>
            <button type="button" className="text-button" onClick={() => swap('history')}>
              {t('seeAll')}
            </button>
          </div>
          <BillRows bills={data.bills.slice(0, 3)} />
        </section>
      )}
    </main>
  )
}
