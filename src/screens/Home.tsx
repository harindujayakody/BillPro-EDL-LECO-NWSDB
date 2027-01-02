import { ChevronRight, Droplet, Plus, Zap } from 'lucide-react'
import { type CSSProperties, useState } from 'react'
import { useApp } from '../context'
import icon from '../icon.png'
import { dateName, shortMonth } from '../i18n'
import { type Bill, lastSixMonths, money, unitOf, units, type Utility } from '../model'
import { go, swap } from '../nav'
import { Amount, BillRows, HomePicker, MainTitle } from '../parts'

/** One bar a month from zero. Tap a bar to see its amount, and its electricity and water in their colours. */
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
        const electricity = bills.find((b) => b.month === month && b.utility === 'electricity')?.estimate.total ?? 0
        const bar = {
          height: `${(total / highest) * 100}%`,
          animationDelay: `${wait + i * 30}ms`,
          '--electricity': `${(electricity / total) * 100}%`,
        } as CSSProperties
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
              <i style={bar} />
            </span>
            {name}
          </button>
        )
      })}
    </div>
  )
}

/** Against the month just before, in words. Nothing unless both months have bills for the same utilities. */
function Change({ bills }: { bills: Bill[] }) {
  const { t } = useApp()
  const [before, now] = lastSixMonths(bills).slice(-2)
  const utilities = (month: string) => bills.filter((b) => b.month === month).map((b) => b.utility).join()
  if (before.total === undefined || now.total === undefined || utilities(before.month) !== utilities(now.month)) return null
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

/** The newest bill of one utility. The whole card opens its calculator. */
function UtilityCard({ utility }: { utility: Utility }) {
  const { data, t } = useApp()
  const latest = data.bills.find((b) => b.utility === utility)
  const Icon = utility === 'water' ? Droplet : Zap
  return (
    <button type="button" className={`utility ${utility}`} onClick={() => go(`calc/${utility}`)}>
      <span className="utility-name">
        <Icon aria-hidden />
        {t(utility)}
      </span>
      {latest ? (
        <>
          <Amount value={latest.estimate.total} small />
          <span className="num">
            {units(latest.units)} {unitOf[utility]}
          </span>
        </>
      ) : (
        <span>{t('noReadings')}</span>
      )}
      <span className="add">
        <Plus aria-hidden />
        <span>{t('addReading')}</span>
      </span>
    </button>
  )
}

export function Home() {
  const { data, t, language } = useApp()
  const latest = data.bills[0]
  const newest = data.bills.filter((b) => b.month === latest.month)
  const open = () => {
    if (!latest) go('calc/electricity')
    else if (newest.length > 1) swap('history')
    else go(`bill/${latest.utility}/${latest.month}`)
  }
  return (
    <main className="page">
      <MainTitle>
        <span className="brand">
          <img src={icon} alt="" />
          BillPro
        </span>
      </MainTitle>
      <HomePicker />
      <div className="total">
        <button type="button" className="total-open" onClick={open}>
          <span>{latest ? t('estimatedTotal', { month: dateName(latest.month, language) }) : t('noReadings')}</span>
          <Amount value={latest ? lastSixMonths(data.bills).at(-1)!.total : 0} />
          <span className="hint">{!latest ? t('addFirst') : newest.length > 1 ? t('bothUtilities') : t(latest.utility === 'water' ? 'waterOnly' : 'electricityOnly')}</span>
          {latest && <Change bills={data.bills} />}
        </button>
        {latest && <Months key={data.home?.id} bills={data.bills} />}
      </div>
      <div className="utilities">
        <UtilityCard utility="electricity" />
        <UtilityCard utility="water" />
      </div>
      {latest && (
        <section>
          <div className="section-head">
            <h2>{t('recent')}</h2>
            <button type="button" className="text-button" onClick={() => swap('history')}>
              {t('seeAll')}
              <ChevronRight aria-hidden />
            </button>
          </div>
          <BillRows bills={data.bills.slice(0, 3)} />
        </section>
      )}
    </main>
  )
}
