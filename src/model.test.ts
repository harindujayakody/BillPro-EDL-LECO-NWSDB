import { expect, test } from 'vitest'
import { dateName, texts } from './i18n'
import { privacy, terms } from './legal'
import { type Bill, lastSixMonths, linkPath, money, monthsBetween, opens, parseNumber, putBill, readingBefore } from './model'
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
