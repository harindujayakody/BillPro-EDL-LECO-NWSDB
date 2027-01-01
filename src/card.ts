import { registerPlugin } from '@capacitor/core'
import { dateName, translator } from './i18n'
import iconUrl from './icon.png'
import { type Bill, digits, type Language, money, unitOf, units } from './model'
import { tariffById } from './tariff'

const WIDTH = 1080
const EDGE = 72

/** Draws one bill as a PNG data URL. Its height follows the content. Nothing leaves the phone here. */
export async function drawCard(bill: Bill, language: Language): Promise<string> {
  const t = translator(language)
  const style = getComputedStyle(document.documentElement)
  const css = (name: string) => style.getPropertyValue(name).trim()
  const [words, numbers] = [css('--font-text'), css('--font-number')]
  const [white, quiet, line, amber, graphite] = [
    '--surface',
    '--on-graphite-secondary',
    '--chart-quiet',
    '--amber',
    '--graphite',
  ].map(css)
  const tariff = tariffById(bill.estimate.tariffId)
  const unit = unitOf[bill.utility]
  const fixedName = t(bill.utility === 'water' ? 'serviceCharge' : 'fixedCharge')
  const vat = bill.estimate.vat

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  // Drawn at the end, once the height is known. Changing the size clears a canvas.
  const steps: (() => void)[] = []
  const text = (value: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') =>
    steps.push(() => {
      ctx.font = font
      ctx.fillStyle = color
      ctx.textAlign = align
      ctx.fillText(value, x, y)
    })
  const widthOf = (value: string, font: string) => {
    ctx.font = font
    return ctx.measureText(value).width
  }
  /** The largest size, up to `size`, at which the text fits. */
  const fit = (value: string, weight: number, size: number, family: string, room: number) => {
    const wide = widthOf(value, `${weight} ${size}px ${family}`)
    return `${weight} ${Math.floor(size * Math.min(1, room / wide))}px ${family}`
  }
  const wrap = (value: string, font: string) => {
    const lines = ['']
    for (const word of value.split(' ')) {
      const longer = `${lines.at(-1)} ${word}`.trim()
      if (widthOf(longer, font) <= WIDTH - 2 * EDGE) lines[lines.length - 1] = longer
      else lines.push(word)
    }
    return lines
  }

  const ratesFrom = tariff && t(bill.utility === 'water' ? 'waterRatesFrom' : 'ratesFrom', { date: dateName(tariff.effectiveFrom, language) })
  const sample = [t(bill.utility), fixedName, t('vat', { n: '' }), t('estimate'), t('actualBill'), t('cardNote'), ratesFrom].join('')
  const icon = new Image()
  icon.src = iconUrl
  await Promise.all([
    icon.decode(),
    ...[500, 700].map((w) => document.fonts.load(`${w} 40px ${words}`, sample + dateName(bill.month, language))),
    ...[500, 700].map((w) => document.fonts.load(`${w} 40px ${numbers}`)),
  ])

  const right = WIDTH - EDGE
  const room = WIDTH - 2 * EDGE

  steps.push(() => {
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(EDGE, 64, 80, 80, 18)
    ctx.clip()
    ctx.drawImage(icon, EDGE, 64, 80, 80)
    ctx.restore()
  })
  text('BillPro', EDGE + 100, 120, `700 46px ${words}`, white)
  const tag = `700 36px ${words}`
  const tagWidth = widthOf(t('estimate'), tag) + 56
  steps.push(() => {
    ctx.fillStyle = amber
    ctx.beginPath()
    ctx.roundRect(right - tagWidth, 68, tagWidth, 72, 24)
    ctx.fill()
  })
  text(t('estimate'), right - 28, 117, tag, graphite, 'right')

  const title = `${t(bill.utility)} · ${dateName(bill.month, language)}`
  text(title, EDGE, 250, fit(title, 700, 48, words, room), white)
  const total = digits(bill.estimate.total)
  text('Rs.', EDGE, 420, `700 56px ${words}`, white)
  const rs = widthOf('Rs.', `700 56px ${words}`) + 18
  text(total, EDGE + rs, 420, fit(total, 700, 168, numbers, room - rs), white)
  const use = `${units(bill.units)} ${unit} · ${t('days', { n: String(bill.days) })}`
  text(use, EDGE, 496, `500 40px ${words}`, quiet)

  let y = 560
  const row = (name: string, amount: string, bold = false, family = words) => {
    const weight = bold ? 700 : 500
    const top = y
    steps.push(() => {
      ctx.fillStyle = bold ? white : line
      ctx.fillRect(EDGE, top, room, bold ? 3 : 1)
    })
    const amountFont = `${weight} 40px ${numbers}`
    text(amount, right, y + 60, amountFont, white, 'right')
    text(name, EDGE, y + 60, fit(name, weight, 40, family, room - widthOf(amount, amountFont) - 30), white)
    y += 88
  }
  for (const part of bill.estimate.lines) {
    row(`${units(part.units)} ${unit} × ${digits(part.rate)}`, money(part.amount), false, numbers)
  }
  row(fixedName, money(bill.estimate.fixedCharge))
  if (vat) row(t('vat', { n: String(vat.percent) }), money(vat.amount))
  row(t('estimate'), money(bill.estimate.total), true)
  if (bill.actual !== undefined) row(t('actualBill'), money(bill.actual), true)

  y += 30
  const small = `500 32px ${words}`
  for (const part of [ratesFrom, t('cardNote')]) {
    for (const value of part ? wrap(part, small) : []) {
      y += 50
      text(value, EDGE, y, small, quiet)
    }
  }

  canvas.width = WIDTH
  canvas.height = y + EDGE
  ctx.fillStyle = graphite
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (const step of steps) step()
  return canvas.toDataURL('image/png')
}

const BillShare = registerPlugin<{ send: (options: { image: string; month: string; whatsapp: boolean }) => Promise<void> }>(
  'BillShare',
)

/** Hands the picture to WhatsApp, or to Android's share menu. The user still picks who gets it. */
export const sendCard = (picture: string, month: string, whatsapp: boolean) =>
  BillShare.send({ image: picture.slice(picture.indexOf(',') + 1), month, whatsapp })
