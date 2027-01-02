import { expect, test } from 'vitest'
import { dateName, texts } from './i18n'
import { privacy, terms } from './legal'
import {
  addHome,
  type Bill,
  curve,
  editHome,
  type Data,
  homesOf,
  lastSixMonths,
  leftToPay,
  linkPath,
  money,
  monthOf,
  monthsBetween,
  nextReading,
  nextToRead,
  opens,
  parseNumber,
  putBill,
  readingBefore,
  readingDue,
  reminderDates,
  removeHome,
  switchHome,
  ticks,
  utilitiesOf,
} from './model'
import { parseData } from './storage'
import { electricityTariffs, estimate, waterTariffs } from './tariff'

const bill = (month: string, units: number, more: Partial<Bill> = {}): Bill => ({
  utility: 'electricity',
  month,
  units,
  days: 30,
  estimate: estimate(units, 30, electricityTariffs[0]),
  ...more,
})

test('replacing a month keeps its actual bill and the newest-first order', () => {
  const bills = putBill(putBill([], bill('2026-12', 50, { actual: 612 })), bill('2026-11', 70))
  const after = putBill(bills, bill('2026-12', 61))
  expect(after.map((b) => [b.month, b.units, b.actual])).toEqual([['2026-12', 61, 612], ['2026-11', 70, undefined]])
  expect(bills[0].units).toBe(50)
})

test('previous reading comes from the last earlier month that has one', () => {
  const bills = [bill('2027-01', 5, { current: 900 }), bill('2026-12', 50), bill('2026-11', 70, { current: 400 })]
  expect(readingBefore(bills, 'electricity', '2027-01')).toBe(400)
  expect(readingBefore(bills, 'electricity', '2026-11')).toBeUndefined()
})

test('reads only plain numbers of zero or more', () => {
  expect(['0', ' 12,460 ', '10.5', '.5'].map(parseNumber)).toEqual([0, 12460, 10.5, 0.5])
  for (const bad of ['', ' ', '-5', 'abc', '1e3', '1.2.3', '.', 'Infinity']) expect(parseNumber(bad)).toBeUndefined()
})

test('formats money and months', () => {
  expect([money(4850), money(950.5), money(0)]).toEqual(['Rs.\u00a04,850', 'Rs.\u00a0950.50', 'Rs.\u00a00'])
  expect(monthsBetween('2026-11', '2027-01')).toEqual(['2027-01', '2026-12', '2026-11'])
  expect(monthsBetween('2026-11', '2026-10')).toEqual([])
  expect([dateName('2026-05', 'en'), dateName('2026-05-11', 'en')]).toEqual(['May 2026', '11 May 2026'])
  expect([dateName('2026-05', 'si'), dateName('2026-05-11', 'si')]).toEqual(['2026 මැයි', '2026 මැයි 11'])
})

test('refuses saved data it does not understand', () => {
  expect(parseData(null).bills).toEqual([])
  for (const bad of ['{', '{}', 'null', '{"version":2,"bills":[]}']) expect(() => parseData(bad)).toThrow()
})

test('every translation is filled in and keeps its placeholders', () => {
  const slots = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
  for (const language of ['si', 'ta'] as const)
    for (const [key, english] of Object.entries(texts.en)) {
      const text = texts[language][key as keyof typeof texts.en]
      expect(text?.trim(), `${language}.${key}`).toBeTruthy()
      expect(slots(text), `${language}.${key}`).toEqual(slots(english))
    }
})

test('the Home chart spans six months across a new year and keeps missing months', () => {
  const months = lastSixMonths([bill('2027-01', 55), bill('2026-11', 70), bill('2026-07', 40)])
  expect(months.map((m) => m.month)).toEqual(['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01'])
  expect(months.map((m) => m.total !== undefined)).toEqual([false, false, false, true, false, true])
})

test('a released drawer follows a flick, or else the nearer side', () => {
  expect([opens(0.2, 0), opens(0.8, 0), opens(0.2, 0.9), opens(0.8, -0.9)]).toEqual([false, true, true, false])
})

test('Privacy and Terms have the same parts in every language', () => {
  for (const page of [privacy, terms]) {
    const shape = (l: 'en' | 'si' | 'ta') => page[l].map((s) => s.text.length)
    expect(shape('si')).toEqual(shape('en'))
    expect(shape('ta')).toEqual(shape('en'))
  }
})

test('electricity and water in one month stay separate and add up in the chart', () => {
  const water = bill('2027-01', 20, { utility: 'water', current: 77, estimate: estimate(20, 30, waterTariffs[0]) })
  const bills = putBill([bill('2027-01', 60), bill('2026-12', 50, { current: 900 })], water)
  expect(bills.map((b) => [b.month, b.utility])).toEqual([
    ['2027-01', 'electricity'],
    ['2027-01', 'water'],
    ['2026-12', 'electricity'],
  ])
  expect(readingBefore(bills, 'water', '2027-01')).toBeUndefined()
  expect([readingBefore(bills, 'water', '2027-02'), readingBefore(bills, 'electricity', '2027-02')]).toEqual([77, 900])
  expect(lastSixMonths(bills).at(-1)!.total).toBe(630 + 2301)
})

test('web links open only known screens', () => {
  const at = (path: string) => linkPath(`https://billprolk.web.app${path}`)
  expect(['/calc/water', '/privacy/', '/about?utm=x#si', '/'].map(at)).toEqual(['calc/water', 'privacy', 'about', ''])
  expect(['/bill/water/2027-01', '/calc/water/2027-01', '/calc/gas', '/x/privacy', '/__proto__'].map(at)).toEqual(Array(5).fill(''))
  expect(linkPath('not a link')).toBe('')
})

test('reminders come each month at 9, except in months already saved', () => {
  const water = (month: string) => bill(month, 10, { utility: 'water' })
  const now = new Date(2026, 11, 5, 10)
  const at = (day: number, bills: Bill[] = []) => reminderDates(day, { version: 1, bills }, now).map((d) => `${monthOf(d)}-${d.getDate()} ${d.getHours()}`)
  expect(at(5)).toHaveLength(12)
  expect(at(5).slice(0, 2)).toEqual(['2027-01-5 9', '2027-02-5 9'])
  expect(at(28)[2]).toBe('2027-02-28 9')
  expect(at(6, [bill('2026-12', 10)])[0]).toBe('2027-01-6 9')
  // Water was saved before, so this month still needs it.
  expect(at(6, [bill('2026-12', 10), water('2026-11')])[0]).toBe('2026-12-6 9')
  expect(nextToRead([bill('2026-12', 10), water('2026-11')], '2026-12')).toBe('water')
  const due = (day: number, on = true, bills: Bill[] = []) => readingDue({ version: 1, bills, reminder: { on, day } }, now)
  expect([due(5), due(6), due(5, false), due(5, true, [bill('2026-12', 10)])]).toEqual([true, false, false, false])
})

test('each home keeps its own bills', () => {
  const old: Data = { version: 1, language: 'si', bills: [bill('2026-12', 10)] }
  expect(homesOf(old)).toEqual([{ id: 1, name: '', bills: old.bills }])

  const two = addHome(old, { name: 'Kandy' })
  expect([two.home, two.bills]).toEqual([{ id: 2, name: 'Kandy' }, []])
  const saved = { ...two, bills: [bill('2026-11', 20)] }
  const back = switchHome(saved, 1)
  expect([back.bills, back.language]).toEqual([old.bills, 'si'])
  expect(switchHome(back, 2).bills).toEqual(saved.bills)
  expect(switchHome(back, 9)).toBe(back)

  expect(homesOf(editHome(editHome(back, 1, { name: 'Galle' }), 2, { name: 'Jaffna' })).map((h) => h.name)).toEqual(['Galle', 'Jaffna'])
  // Deleting the home on the screen shows the other one.
  expect(homesOf(removeHome(back, 1))).toEqual([{ id: 2, name: 'Kandy', bills: saved.bills }])
  expect(removeHome(back, 1).bills).toEqual(saved.bills)
  expect(removeHome(saved, 1).bills).toEqual(saved.bills)
  expect(removeHome(old, 1)).toBe(old)
})

test('account details stay with their home', () => {
  const details = { name: 'Kandy', numbers: { electricity: '123' }, holder: 'A Perera' }
  const two = addHome({ version: 1, bills: [] }, details)
  const edited = editHome(switchHome(two, 1), 1, { name: 'Galle', numbers: { water: '01/23' } })
  expect(edited.home).toEqual({ id: 1, name: 'Galle', numbers: { water: '01/23' } })
  expect(switchHome(edited, 2).home).toEqual({ id: 2, ...details })
})

test('what is left uses the actual bill, and a correction keeps the payment', () => {
  const total = bill('2026-12', 100).estimate.total
  expect(leftToPay([bill('2026-12', 100)])).toBe(total)
  expect(leftToPay([bill('2026-12', 100, { paid: total - 0.1 })])).toBe(0.1)
  expect(leftToPay([bill('2026-12', 100, { actual: 5000, paid: 1000 }), bill('2026-11', 100, { actual: 50, paid: 90 })])).toBe(4000)
  expect(leftToPay([])).toBe(0)
  const [corrected] = putBill([bill('2026-12', 100, { actual: 5000, paid: 1000 })], bill('2026-12', 110))
  expect([corrected.units, corrected.actual, corrected.paid]).toEqual([110, 5000, 1000])
  // Zero clears a payment.
  expect(putBill([corrected], { ...corrected, paid: 0 })[0].paid).toBe(0)
})

test('an account with one utility only asks for that one', () => {
  const two = addHome({ version: 1, bills: [bill('2026-12', 10)] }, { name: 'Shop', only: 'water' })
  expect(nextReading(two, '2026-12')).toEqual({ home: 2, utility: 'water' })
  expect(homesOf(two).map(utilitiesOf)).toEqual([['electricity', 'water'], ['water']])
  expect(utilitiesOf(editHome(two, 2, { name: 'Office' }).home)).toEqual(['water'])
})

test('the reminder waits for every home', () => {
  const two = switchHome(addHome({ version: 1, bills: [bill('2026-12', 10)] }, { name: 'Kandy' }), 1)
  expect(nextReading(two, '2026-12')).toEqual({ home: 2, utility: 'electricity' })
  expect(nextReading(removeHome(two, 2), '2026-12')).toBeUndefined()
  expect(monthOf(reminderDates(6, two, new Date(2026, 11, 5))[0])).toBe('2026-12')
})

test('the chart line starts from zero, skips months without a bill and needs two points', () => {
  expect(curve([undefined, 50], 50)).toEqual({ line: '', area: '' })
  expect(curve([0, 0], 0).line).toBe('M25 100C50 100 50 100 75 100')
  const { line, area } = curve([100, undefined, undefined, 50], 100)
  expect(line).toBe('M12.5 0C50 0 50 50 87.5 50')
  expect(area).toBe(`${line}L87.5 100L12.5 100Z`)
})

test('the chart scale uses round numbers around the values', () => {
  expect(ticks([177, 166, 193, 165, 159, 162])).toEqual([140, 160, 180, 200])
  expect(ticks([222])).toEqual([200, 300])
  expect(ticks([200])).toEqual([200, 300])
  expect(ticks([0])).toEqual([0, 1])
  expect(ticks([17, 20.5])).toEqual([16, 18, 20, 22])
})
