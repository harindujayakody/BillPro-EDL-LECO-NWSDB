import { Check, Send, Share2 } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import { drawCard, sendCard } from '../card'
import { useApp } from '../context'
import { dateName } from '../i18n'
import { amountDue, type Bill, leftToPay, money, parseNumber, putBill, unitOf, units } from '../model'
import { back, go, useSheet } from '../nav'
import { Amount, BlockWatch, Charges, Field, Sheet, TopBar } from '../parts'
import { tariffById } from '../tariff'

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
      <Field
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

/** The user's own record of what they paid. */
function Payment({ bill }: { bill: Bill }) {
  const { update, t } = useApp()
  const [typed, setTyped] = useState(bill.paid ? String(bill.paid) : '')
  const [checked, setChecked] = useState(false)
  const amount = parseNumber(typed)
  const due = amountDue(bill)
  const left = leftToPay([bill])
  const over = Math.round(((bill.paid ?? 0) - due) * 100) / 100
  const save = (paid: number) => update((d) => ({ ...d, bills: putBill(d.bills, { ...bill, paid }) }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setChecked(true)
    if (amount !== undefined) await save(amount)
  }
  const payAll = () => {
    setTyped(String(due))
    void save(due)
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="left" role="status">
        <span>{t(left > 0 ? 'leftToPay' : 'paid')}</span>
        {left > 0 ? <Amount value={left} small /> : <Check aria-hidden />}
      </div>
      <Field
        label={t('amountPaid')}
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        error={checked && amount === undefined ? t('errNumber') : undefined}
        hint={over > 0 ? t('paidMore', { amount: money(over) }) : t('paidNote')}
      />
      <button type="submit" className="primary">
        {amount !== undefined && amount === bill.paid ? t('saved') : t('savePayment')}
      </button>
      {left > 0 && (
        <button type="button" className="secondary" onClick={payAll}>
          {t('payAll')}
        </button>
      )}
    </form>
  )
}

/** The picture is shown first. Nothing is shared until a button is tapped. */
function ShareCard({ bill }: { bill: Bill }) {
  const { t, language } = useApp()
  const [picture, setPicture] = useState<string>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    drawCard(bill, language).then(setPicture, () => setFailed(true))
  }, [bill, language])
  const send = (whatsapp: boolean) => {
    setFailed(false)
    sendCard(picture!, bill.month, whatsapp).catch(() => setFailed(true))
  }
  return (
    <>
      <div className="card-preview">
        {picture && <img src={picture} alt={`${t(bill.utility)}, ${t('estimate')}, ${dateName(bill.month, language)}, ${money(bill.estimate.total)}`} />}
      </div>
      {failed && (
        <p className="note error" role="alert">
          {t('shareFailed')}
        </p>
      )}
      <button type="button" className="primary" disabled={!picture} onClick={() => send(true)}>
        <Send aria-hidden />
        WhatsApp
      </button>
      <button type="button" className="secondary" disabled={!picture} onClick={() => send(false)}>
        {t('shareMore')}
      </button>
    </>
  )
}

export function BillDetails({ bill }: { bill: Bill }) {
  const { update, t, language } = useApp()
  const sheet = useSheet()
  const shareSheet = useSheet()
  const name = dateName(bill.month, language)
  const tariff = tariffById(bill.estimate.tariffId)

  async function remove() {
    const others = (b: Bill) => b.month !== bill.month || b.utility !== bill.utility
    if (await update((d) => ({ ...d, bills: d.bills.filter(others) }))) back()
  }

  return (
    <main className="page">
      <TopBar title={`${t(bill.utility)}, ${name}`} />
      <div className={`hero ${bill.utility}`}>
        <span>{t('estimate')}</span>
        <Amount value={bill.estimate.total} arrive={`${bill.utility}/${bill.month}`} />
        <span>
          <span className="num">{units(bill.units)} {unitOf[bill.utility]}</span> · {t('days', { n: String(bill.days) })}
        </span>
      </div>
      {bill.utility === 'electricity' && tariff && bill.units > 0 && <BlockWatch units={bill.units} days={bill.days} tariff={tariff} />}
      <ActualBill bill={bill} />
      <Payment bill={bill} />
      <Charges utility={bill.utility} estimate={bill.estimate} />
      <div className="stack">
        <button type="button" className="primary" onClick={shareSheet.show}>
          <Share2 aria-hidden />
          {t('share')}
        </button>
        <button type="button" className="secondary" onClick={() => go(`calc/${bill.utility}/${bill.month}`)}>
          {t('correct')}
        </button>
        <button type="button" className="secondary danger" onClick={sheet.show}>
          {t('delete')}
        </button>
      </div>
      {shareSheet.open && (
        <Sheet sheet={shareSheet} title={t('share')}>
          <ShareCard bill={bill} />
        </Sheet>
      )}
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
