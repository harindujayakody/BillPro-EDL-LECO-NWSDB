import { Bell, ChevronRight, Droplet, Plus, Zap } from 'lucide-react'
import { type PointerEvent, useState } from 'react'
import { useApp } from '../context'
import icon from '../icon.png'
import { dateName, shortMonth } from '../i18n'
import { type Bill, curve, lastSixMonths, leftToPay, money, readingDue, ticks, unitOf, units, type Utility, utilitiesOf } from '../model'
import { go, openTab, swap, useSheet } from '../nav'
import { Amount, BillRows, HomeIcon, HomePicker, MainTitle } from '../parts'
import { HomeSheet } from './Homes'

const billOf = (bills: Bill[], utility: Utility, month: string) => bills.find((b) => b.utility === utility && b.month === month)

/** A pylon, its wires and water, drawn for BillPro. It must stay unlike any utility's logo or artwork. */
function Scene() {
  return (
    <svg className="scene" viewBox="0 0 360 240" preserveAspectRatio="xMaxYMid slice" aria-hidden>
      <g className="wires">
        <path d="M-10 34Q150 104 282 76Q330 70 380 30M-10 62Q150 134 276 104Q330 96 380 62M-10 88Q160 148 340 104L380 92" />
      </g>
      <g className="pylon" transform="translate(38 0)">
        <path d="M270 34L258 120 238 216M270 34L282 120 302 216M240 68H300M234 96H306M262 68L282 96M278 68L258 96M259 96L285 128M281 96L255 128M255 128H285M255 128L294 172M285 128L246 172M246 172H294M246 172L302 216M294 172L238 216M240 68L270 46 300 68M234 96L264 78M306 96L276 78" />
        <path className="insulators" d="M244 68V76M296 68V76M238 96V104M302 96V104" />
      </g>
      <g className="waves">
        <path d="M-10 206Q35 190 80 206T170 206T260 206T350 206T440 206M-10 222Q35 206 80 222T170 222T260 222T350 222T440 222M-10 238Q35 222 80 238T170 238T260 238T350 238T440 238" />
      </g>
    </svg>
  )
}

/** The units of one utility for each month. Tap a month or slide over the chart to choose it. */
function Usage({ bills, picked, onPick }: { bills: Bill[]; picked: string; onPick: (month: string) => void }) {
  const { data, t, language } = useApp()
  const shown = utilitiesOf(data.home)
  const [utility, setUtility] = useState<Utility>(() => (bills.some((b) => b.utility === 'electricity') ? 'electricity' : 'water'))
  // Long enough for the eye to reach the chart. On a cold start the splash also has to uncover it first.
  const [wait, setWait] = useState(() => (document.getElementById('splash') ? 600 : 300))
  const months = lastSixMonths(bills)
  const at = months.findIndex((m) => m.month === picked)
  const values = months.map((m) => billOf(bills, utility, m.month)?.units)
  const known = values.filter((v) => v !== undefined)
  const scale = known.length > 0 ? ticks(known) : []
  const low = scale[0] ?? 0
  const height = (scale.at(-1) ?? 1) - low
  const { line, area } = curve(values.map((v) => (v === undefined ? v : v - low)), height)
  const top = (value: number) => `${100 - ((value - low) / height) * 100}%`
  const slide = (e: PointerEvent<HTMLElement>) => {
    if (!e.buttons) return
    const { left, width } = e.currentTarget.getBoundingClientRect()
    const under = months[Math.floor(((e.clientX - left) / width) * months.length)]
    if (under?.total !== undefined && under.month !== picked) onPick(under.month)
  }
  const choose = (next: Utility) => {
    setUtility(next)
    setWait(100)
  }
  const used = (value: number | undefined) => `${value === undefined ? '–' : units(value)} ${unitOf[utility]}`
  return (
    <section className={`usage line-${utility}`}>
      <h2>{t('usage')}</h2>
      <p className="reading">
        {shortMonth(picked, language)}
        <span className="pill">
          {t('used')} <span className="num">{used(values[at])}</span>
        </span>
      </p>
      <div className="chart">
        <div className="scale num" aria-hidden>
          {scale.map((value) => (
            <span key={value} style={{ top: top(value) }}>
              {units(value)}
            </span>
          ))}
        </div>
        <div className="trend" role="group" aria-label={t('usage')} onPointerDown={slide} onPointerMove={slide}>
          <div className="plot" aria-hidden>
            {scale.map((value) => (
              <hr key={value} style={{ top: top(value) }} />
            ))}
            {months.map(({ month }, i) => (
              <hr key={month} className="upright" style={{ left: `${((i + 0.5) / months.length) * 100}%` }} />
            ))}
            {known.length === 0 && <p>{t('noReadings')}</p>}
            {/* The key draws it again when the utility changes. */}
            <div key={utility} className="drawing" style={{ animationDelay: `${wait}ms` }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <linearGradient id="under" x2="0" y2="1">
                  <stop stopColor="currentColor" stopOpacity="0.28" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
                <path d={area} fill="url(#under)" />
                <path d={line} className="line" />
              </svg>
              {values.map(
                (value, i) =>
                  value !== undefined && (
                    <i
                      key={months[i].month}
                      className={i === at ? 'dot picked' : 'dot'}
                      style={{ left: `${((i + 0.5) / months.length) * 100}%`, top: top(value) }}
                    />
                  ),
              )}
            </div>
          </div>
          {months.map(({ month, total }, i) => {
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
                aria-label={`${dateName(month, language)}, ${used(values[i])}`}
                onClick={() => onPick(month)}
              >
                {name}
              </button>
            )
          })}
        </div>
      </div>
      {known.length === 1 && <p className="note">{t('oneMonth')}</p>}
      {shown.length > 1 && <div className="switcher">
        {shown.map((u) => {
          const Icon = u === 'water' ? Droplet : Zap
          return (
            <button key={u} type="button" className={`line-${u}`} aria-pressed={u === utility} onClick={() => choose(u)}>
              <b className={`badge ${u}`}>
                <Icon aria-hidden />
              </b>
              <span>
                {t(u)}
                <Amount value={billOf(bills, u, picked)?.estimate.total} small />
              </span>
            </button>
          )
        })}
      </div>}
    </section>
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

/** With one home, this leads to where more can be added. */
function HomeName() {
  const { data, t } = useApp()
  if (data.otherHomes?.length) return <HomePicker />
  return (
    <button type="button" className="box selector picker" onClick={() => go('homes')}>
      <HomeIcon only={data.home?.only} />
      <span>{data.home?.name || t('myHome')}</span>
      <ChevronRight aria-hidden />
    </button>
  )
}

/** The name on the bill and the account numbers, when they were added. */
function AccountDetails() {
  const { data, t } = useApp()
  const { holder, numbers = {} } = data.home ?? {}
  const known = utilitiesOf(data.home).filter((u) => numbers[u])
  if (!holder && known.length === 0) return null
  return (
    <div className="account">
      {holder && <strong>{holder}</strong>}
      {known.map((u) => (
        <span key={u}>
          {t(u)} <span className="num">{numbers[u]}</span>
        </span>
      ))}
    </div>
  )
}

function Overview() {
  const { data, t, language } = useApp()
  const { bills } = data
  const shown = utilitiesOf(data.home)
  const sheet = useSheet()
  const [picked, setPicked] = useState<string>()
  // A bill can be deleted or added while its month is chosen.
  const month = bills.some((b) => b.month === picked) ? picked : bills[0]?.month
  const chosen = bills.filter((b) => b.month === month)
  const left = leftToPay(chosen)
  const open = () => {
    if (!month) go(`calc/${shown[0]}`)
    else if (chosen.length > 1) swap('history')
    else go(`bill/${chosen[0].utility}/${month}`)
  }
  return (
    <>
      <div className="total scenic">
        <Scene />
        <div className="total-top">
          <HomeName />
          <button type="button" className="add-account" onClick={sheet.show}>
            {t('addHome')}
            <Plus aria-hidden />
          </button>
        </div>
        <AccountDetails />
        <button type="button" className="total-open" onClick={open}>
          <span className="total-head">
            <span className="hint">{month ? t('estimatedTotal', { month: dateName(month, language) }) : t('noReadings')}</span>
            {month && (
              <span className="details" aria-hidden>
                {t('billDetails')}
                <ChevronRight />
              </span>
            )}
          </span>
          <Amount value={month ? lastSixMonths(bills).find((m) => m.month === month)?.total : 0} />
          {(!month || (chosen.length < 2 && shown.length > 1)) && <span>{t(!month ? 'addFirst' : chosen[0].utility === 'water' ? 'waterOnly' : 'electricityOnly')}</span>}
          {month && <Change bills={bills} month={month} />}
          {month && (
            <span className="to-pay">{left > 0 ? t('leftAmount', { amount: money(left) }) : t('paid')}</span>
          )}
        </button>
        <div className="utilities" role="group" aria-label={t('addReading')}>
          {shown.map((utility) => (
            <button
              key={utility}
              type="button"
              className={`utility ${utility}`}
              aria-label={`${t('addReading')}, ${t(utility)}`}
              onClick={() => go(`calc/${utility}`)}
            >
              <Plus aria-hidden />
              <span>{t(utility)}</span>
            </button>
          ))}
        </div>
      </div>
      {month && <Usage bills={bills} picked={month} onPick={setPicked} />}
      {sheet.open && <HomeSheet sheet={sheet} />}
    </>
  )
}

const greeting = (hour: number) => (hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening')

export function Home() {
  const { data, t } = useApp()
  const now = new Date()
  const due = readingDue(data, now)
  return (
    <main className="page">
      <MainTitle
        end={
          <button
            type="button"
            className="icon-button bell"
            aria-label={due ? `${t('reminders')}, ${t('readingDue')}` : t('reminders')}
            onClick={() => openTab('reminders')}
          >
            <Bell aria-hidden />
            {due && <span className="due" aria-hidden />}
          </button>
        }
      >
        <span className="brand">
          <img src={icon} alt="" />
          <span>
            BillPro <small>{t(greeting(now.getHours()))}</small>
          </span>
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
