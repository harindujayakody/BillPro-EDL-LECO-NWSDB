import { Droplet, Plus, Zap } from 'lucide-react'
import { useApp } from '../context'
import icon from '../icon.png'
import { dateName } from '../i18n'
import { type Bill, money, units } from '../model'
import { go, swap } from '../nav'
import { Amount, BillRows } from '../parts'

/** Six latest months, oldest first. Decorative: History has the values. */
function Trend({ bills }: { bills: Bill[] }) {
  const totals = bills.slice(0, 6).map((b) => b.estimate.total).reverse()
  if (totals.length < 2) return null
  const [low, high] = [Math.min(...totals), Math.max(...totals)]
  const points = totals.map(
    (v, i) => `${(i / (totals.length - 1)) * 100},${high === low ? 20 : 38 - ((v - low) / (high - low)) * 36}`,
  )
  return (
    <svg className="trend" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
      <polyline points={points.join(' ')} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Home() {
  const { data, t, language } = useApp()
  const latest = data.bills[0]
  return (
    <main className="page with-tabs">
      <h1 className="brand">
        <img src={icon} alt="" />
        BillPro
      </h1>
      <button type="button" className="total" onClick={() => go(latest ? `bill/${latest.month}` : 'calc')}>
        <span>{latest ? t('estimatedTotal', { month: dateName(latest.month, language) }) : t('noReadings')}</span>
        <Amount value={latest?.estimate.total ?? 0} />
        <span className="hint">{latest ? t('electricityOnly') : t('addFirst')}</span>
        <Trend bills={data.bills} />
      </button>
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
