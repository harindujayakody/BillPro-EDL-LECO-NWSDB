import { type FormEvent, useState } from 'react'
import { useApp } from '../context'
import { dateName } from '../i18n'
import { type Bill, money, parseNumber, putBill, units } from '../model'
import { back, go, useSheet } from '../nav'
import { Amount, BlockWatch, Charges, NumberField, Sheet, TopBar } from '../parts'
import { electricityTariffs } from '../tariff'

function ActualBill({ bill }: { bill: Bill }) {
  const { update, t } = useApp()
  const [typed, setTyped] = useState(bill.actual === undefined ? '' : String(bill.actual))
  const [checked, setChecked] = useState(false)
  const amount = parseNumber(typed)
  const gap = amount === undefined ? undefined : Math.round((amount - bill.estimate.total) * 100) / 100

  async function submit(e: FormEvent) {
    e.preventDefault()
    setChecked(true)
    if (amount !== undefined) await update((d) => ({ ...d, bills: putBill(d.bills, { ...bill, actual: amount }) }))
  }

  const compare =
    gap === undefined
      ? t('actualHint')
      : gap === 0
        ? t('exact')
        : t(gap > 0 ? 'more' : 'less', { amount: money(Math.abs(gap)) })

  return (
    <form onSubmit={submit} noValidate>
      <NumberField
        label={t('actualBill')}
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        error={checked && amount === undefined ? t('errNumber') : undefined}
        hint={compare}
      />
      <button type="submit" className="primary">
        {amount !== undefined && amount === bill.actual ? t('saved') : t('saveActual')}
      </button>
    </form>
  )
}

export function BillDetails({ bill }: { bill: Bill }) {
  const { update, t, language } = useApp()
  const sheet = useSheet()
  const name = dateName(bill.month, language)
  const tariff = electricityTariffs.find((x) => x.id === bill.estimate.tariffId)

  async function remove() {
    const others = (b: Bill) => b.month !== bill.month || b.utility !== bill.utility
    if (await update((d) => ({ ...d, bills: d.bills.filter(others) }))) back()
  }

  return (
    <main className="page">
      <TopBar title={name} />
      <div className="hero">
        <span>{t('estimate')}</span>
        <Amount value={bill.estimate.total} arrive={bill.month} />
        <span>
          <span className="num">{units(bill.units)} kWh</span> · {t('days', { n: String(bill.days) })}
        </span>
      </div>
      {tariff && bill.units > 0 && <BlockWatch units={bill.units} days={bill.days} tariff={tariff} />}
      <ActualBill bill={bill} />
      <Charges estimate={bill.estimate} />
      <div className="stack">
        <button type="button" className="secondary" onClick={() => go(`calc/${bill.month}`)}>
          {t('correct')}
        </button>
        <button type="button" className="secondary danger" onClick={sheet.show}>
          {t('delete')}
        </button>
      </div>
      {sheet.open && (
        <Sheet sheet={sheet} title={t('deleteTitle', { month: name })}>
          <p>{t('deleteBody')}</p>
          <button type="button" className="primary danger" onClick={() => sheet.hide(remove)}>
            {t('delete')}
          </button>
          <button type="button" className="secondary" onClick={() => sheet.hide()}>
            {t('cancel')}
          </button>
        </Sheet>
      )}
    </main>
  )
}
