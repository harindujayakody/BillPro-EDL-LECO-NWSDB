import { ChevronRight, Droplet, Plus, Zap } from 'lucide-react'
import { type PointerEvent, useState } from 'react'
import { useApp } from '../context'
import icon from '../icon.png'
import { dateName, shortMonth } from '../i18n'
import { type Bill, curve, lastSixMonths, money, unitOf, units, type Utility } from '../model'
import { go, swap } from '../nav'
import { Amount, BillRows, HomePicker, MainTitle } from '../parts'

const utilities = ['electricity', 'water'] as const

const totalOf = (bills: Bill[], utility: Utility, month: string) =>
  bills.find((b) => b.utility === utility && b.month === month)?.estimate.total

/** One line for each utility, from zero. Tap a month or slide over the chart to choose it. */
function Trend({ bills, picked, onPick }: { bills: Bill[]; picked: string; onPick: (month: string) => void }) {
  const { t, language } = useApp()
  // On a cold start the lines wait until the splash has uncovered them.
  const [wait] = useState(() => (document.getElementById('splash') ? 240 : 0))
  const months = lastSixMonths(bills)
  const at = months.findIndex((m) => m.month === picked)
  const lines = utilities.map((utility) => ({ utility, values: months.map((m) => totalOf(bills, utility, m.month)) }))
  const highest = Math.max(...lines.flatMap((l) => l.values.map((v) => v ?? 0)), 1)
  const slide = (e: PointerEvent<HTMLElement>) => {
    if (!e.buttons) return
    const { left, width } = e.currentTarget.getBoundingClientRect()
    const under = months[Math.floor(((e.clientX - left) / width) * months.length)]
    if (under?.total !== undefined && under.month !== picked) onPick(under.month)
  }
  return (
    <div className="trend" role="group" aria-label={t('recent')} onPointerDown={slide} onPointerMove={slide}>
      <span className="beam" aria-hidden style={{ transform: `translateX(${at * 100}%)` }} />
      <div className="plot" aria-hidden>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ animationDelay: `${wait}ms` }}>
          {lines.map(({ utility, values }) => {
            const { line, area } = curve(values, highest)
            return (
              <g key={utility} className={`line-${utility}`}>
                <linearGradient id={`under-${utility}`} x2="0" y2="1">
                  <stop stopColor="currentColor" stopOpacity="0.3" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
                <path d={area} fill={`url(#under-${utility})`} />
                <path d={line} className="line" />
              </g>
            )
          })}
        </svg>
        {lines.map(({ utility, values }) => {
          const value = values[at]
          return (
            value !== undefined && (
              <i
                key={utility}
                className={`dot line-${utility}`}
                style={{ left: `${((at + 0.5) / months.length) * 100}%`, top: `${100 - (value / highest) * 100}%` }}
              />
            )
          )
        })}
      </div>
      {months.map(({ month, total }) => {
        const name = shortMonth(month, language)
        return total === undefined ? (
          <span key={month} className="month" aria-hidden>
            {name}
          </span>
        ) : (
          <button
            key={month}
            type="button"
            className="month"
            aria-pressed={month === picked}
            aria-label={`${dateName(month, language)}, ${money(total)}`}
            onClick={() => onPick(month)}
          >
            {name}
          </button>
        )
      })}
    </div>
  )
}

/** Against the month just before, in words. Nothing unless both months have bills for the same utilities. */
function Change({ bills, month }: { bills: Bill[]; month: string }) {
  const { t } = useApp()
  const months = lastSixMonths(bills)
  const at = months.findIndex((m) => m.month === month)
  const [before, now] = [months[at - 1], months[at]]
  const saved = (month: string) => bills.filter((b) => b.month === month).map((b) => b.utility).join()
  if (before?.total === undefined || now.total === undefined || saved(before.month) !== saved(now.month)) return null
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

/** One utility in the chosen month. The whole card opens its calculator. */
function UtilityCard({ utility, month }: { utility: Utility; month?: string }) {
  const { data, t } = useApp()
  const saved = data.bills.filter((b) => b.utility === utility)
  const bill = saved.find((b) => b.month === month)
  const Icon = utility === 'water' ? Droplet : Zap
  return (
    <button type="button" className={`utility ${utility}`} onClick={() => go(`calc/${utility}`)}>
      <span className="utility-name">
        <Icon aria-hidden />
        {t(utility)}
      </span>
      {saved.length > 0 ? (
        <>
          <Amount value={bill?.estimate.total} small />
          <span className="num">
            {bill ? units(bill.units) : '–'} {unitOf[utility]}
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

function Overview() {
  const { data, t, language } = useApp()
  const { bills } = data
  const [picked, setPicked] = useState<string>()
  // A bill can be deleted or added while its month is chosen.
  const month = bills.some((b) => b.month === picked) ? picked : bills[0]?.month
  const chosen = bills.filter((b) => b.month === month)
  const open = () => {
    if (!month) go('calc/electricity')
    else if (chosen.length > 1) swap('history')
    else go(`bill/${chosen[0].utility}/${month}`)
  }
  return (
    <>
      <div className="total tall">
        <button type="button" className="total-open" onClick={open}>
          <span className="hint">{month ? t('estimatedTotal', { month: dateName(month, language) }) : t('noReadings')}</span>
          <Amount value={month ? lastSixMonths(bills).find((m) => m.month === month)?.total : 0} />
          {chosen.length < 2 && <span>{t(!month ? 'addFirst' : chosen[0].utility === 'water' ? 'waterOnly' : 'electricityOnly')}</span>}
          {month && <Change bills={bills} month={month} />}
        </button>
        {month && <Trend bills={bills} picked={month} onPick={setPicked} />}
      </div>
      <div className="utilities">
        {utilities.map((utility) => (
          <UtilityCard key={utility} utility={utility} month={month} />
        ))}
      </div>
    </>
  )
}

export function Home() {
  const { data, t } = useApp()
  return (
    <main className="page">
      <MainTitle end={<HomePicker />}>
        <span className="brand">
          <img src={icon} alt="" />
          BillPro
        </span>
      </MainTitle>
      <Overview key={data.home?.id} />
      {data.bills.length > 0 && (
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
