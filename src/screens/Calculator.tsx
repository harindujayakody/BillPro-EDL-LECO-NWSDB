import { Check } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useApp } from '../context'
import { dateName } from '../i18n'
import { type Bill, money, monthOf, monthsBetween, parseNumber, putBill, readingBefore, unitOf, units as unitText, type Utility } from '../model'
import { back, useSheet } from '../nav'
import { Amount, BlockWatch, Charges, Field, Selector, Sheet, TopBar, useHomeName } from '../parts'
import { track } from '../reports'
import { estimate, tariffOn, tariffsFor } from '../tariff'

const text = (n: number | undefined) => (n === undefined ? '' : String(n))

/** `bill` is the saved bill being corrected. Without it, this is a new reading. */
export function Calculator({ utility, bill }: { utility: Utility; bill?: Bill }) {
  const { data, update, t, language } = useApp()
  const thisMonth = monthOf(new Date())
  const [month, setMonth] = useState(bill?.month ?? thisMonth)
  const [mode, setMode] = useState<'readings' | 'units'>(bill && bill.current === undefined ? 'units' : 'readings')
  // Null until the user types, so it follows the chosen month.
  const [typedPrevious, setPrevious] = useState<string | null>(bill ? text(bill.previous) : null)
  const [current, setCurrent] = useState(text(bill?.current))
  const [typedUnits, setUnits] = useState(text(bill?.units))
  const [typedDays, setDays] = useState(String(bill?.days ?? 30))
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState<false | 'saving' | 'saved'>(false)
  // Shows the check, then leaves. Leaving earlier with Back cancels the timer.
  useEffect(() => {
    if (saving !== 'saved') return
    const timer = setTimeout(back, 600)
    return () => clearTimeout(timer)
  }, [saving])
  const replaceSheet = useSheet()
  const home = useHomeName()

  const previous = typedPrevious ?? text(readingBefore(data.bills, utility, month))
  const from = parseNumber(previous)
  const to = parseNumber(current)
  const lower = from !== undefined && to !== undefined && to < from
  const days = parseNumber(typedDays)
  const daysOk = days !== undefined && Number.isInteger(days) && days >= 1 && days <= 366
  const used =
    mode === 'units'
      ? parseNumber(typedUnits)
      : from !== undefined && to !== undefined && !lower
        ? Math.round((to - from) * 100) / 100
        : undefined

  // The rates at the end of the bill month. The month list starts where the rates start.
  const tariffs = tariffsFor[utility]
  const tariff = tariffOn(`${month}-31`, tariffs)!
  const result = used !== undefined && daysOk ? estimate(used, days, tariff) : undefined
  const made = result !== undefined
  useEffect(() => {
    if (made) track('estimate_made', { utility })
  }, [made, utility])
  // Waits for a pause in typing, so a screen reader does not say an amount for every digit.
  const total = result?.total
  const [spoken, setSpoken] = useState<number>()
  useEffect(() => {
    const timer = setTimeout(() => setSpoken(total), 1000)
    return () => clearTimeout(timer)
  }, [total])
  const months = monthsBetween(tariffs[0].effectiveFrom.slice(0, 7), thisMonth)
  const saved = bill ? undefined : data.bills.find((b) => b.utility === utility && b.month === month)

  const check = (name: string) => () => setChecked((c) => ({ ...c, [name]: true }))
  const numberError = (name: string, value: number | undefined) =>
    checked[name] && value === undefined ? t('errNumber') : undefined

  async function save() {
    if (!result) return
    setSaving('saving')
    const readings = mode === 'readings' ? { previous: from, current: to } : {}
    const next: Bill = {
      utility,
      month,
      units: result.units,
      days: result.days,
      ...readings,
      estimate: result,
    }
    const done = await update((d) => ({ ...d, bills: putBill(d.bills, next) }))
    if (done) track('reading_saved', { utility })
    setSaving(done ? 'saved' : false)
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (saving) return
    // Render the errors now, so focus can move to the first one.
    flushSync(() => setChecked({ previous: true, current: true, units: true, days: true }))
    if (!result) e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    else if (saved) replaceSheet.show()
    else save()
  }

  return (
    <main className="page">
      <TopBar title={[bill ? t('correct') : t(utility), home].filter(Boolean).join(', ')} />
      <form onSubmit={submit} noValidate>
        <output className={`hero ${utility}`}>
          <span>{t('estimate')}</span>
          <Amount value={result?.total} />
          <span>{result ? <span className="num">{unitText(result.units)} {unitOf[utility]}</span> : t('enterReading')}</span>
        </output>
        <fieldset className="segments">
          <legend className="label">{t('enterBy')}</legend>
          <div>
            {(['readings', 'units'] as const).map((m) => (
              <label key={m}>
                <input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} />
                <span>{t(m === 'readings' ? 'readings' : 'unitsMode')}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {mode === 'readings' ? (
          <>
            <Field
              label={t('previous')}
              value={previous}
              onChange={(e) => setPrevious(e.target.value)}
              onBlur={check('previous')}
              error={numberError('previous', from)}
            />
            <Field
              label={t('current')}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              onBlur={check('current')}
              error={checked.current && lower ? t('errLower', { previous: unitText(from) }) : numberError('current', to)}
            />
          </>
        ) : (
          <Field
            label={t('unitsUsed')}
            value={typedUnits}
            onChange={(e) => setUnits(e.target.value)}
            onBlur={check('units')}
            error={numberError('units', used)}
          />
        )}
        {utility === 'electricity' && result && result.units > 0 && <BlockWatch units={result.units} days={result.days} tariff={tariff} />}
        {bill ? (
          <p className="fixed-month">{dateName(month, language)}</p>
        ) : (
          <Selector
            label={t('billMonth')}
            value={month}
            options={months.map((m) => ({ value: m, label: dateName(m, language) }))}
            onPick={setMonth}
          />
        )}
        <Field
          label={t('billingDays')}
          inputMode="numeric"
          maxLength={3}
          value={typedDays}
          onChange={(e) => setDays(e.target.value)}
          onBlur={check('days')}
          error={checked.days && !daysOk ? t('errDays') : undefined}
          hint={utility === 'water' && daysOk && days !== 30 ? t('waterDays') : undefined}
        />

        {result && <Charges utility={utility} estimate={result} />}
        <p className="unseen" role="status">
          {spoken !== undefined && `${t('estimate')}, ${money(spoken)}`}
        </p>
        <div className="action" aria-live="polite">
          <button type="submit" className="primary">
            {saving === 'saved' && <Check aria-hidden />}
            {t(saving === 'saved' ? 'saved' : 'saveReading')}
          </button>
        </div>
      </form>

      {replaceSheet.open && saved && (
        <Sheet sheet={replaceSheet} title={t('replaceTitle', { month: dateName(month, language) })}>
          <p>{t('replaceBody', { estimate: money(saved.estimate.total) })}</p>
          <button type="button" className="primary" onClick={() => replaceSheet.hide(save)}>
            {t('replace')}
          </button>
          <button type="button" className="secondary" onClick={() => replaceSheet.hide()}>
            {t('cancel')}
          </button>
        </Sheet>
      )}
    </main>
  )
}
