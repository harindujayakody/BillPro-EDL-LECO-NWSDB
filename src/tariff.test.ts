import { expect, test } from 'vitest'
import { electricityTariffs, estimate, nextJump, tariffOn } from './tariff'

const tariff = electricityTariffs[0]

// Expected values come from PUCSL's calculator: https://www.pucsl.gov.lk/calculator/
test.each([
  [0, 30, 0, 80],
  [30, 30, 150, 80],
  [31, 30, 159, 210],
  [60, 30, 420, 210],
  [61, 30, 860, 400],
  [90, 30, 1440, 400],
  [91, 30, 1468, 1000],
  [120, 30, 2280, 1000],
  [121, 30, 2324, 1500],
  [180, 30, 4920, 1500],
  [181, 30, 5950, 2500],
  [56, 28, 392, 210],
  [57, 28, 804, 400],
  [62, 31, 434, 210],
  [63, 31, 888, 400],
  [120, 60, 840, 210],
  [121, 60, 1700, 400],
])('%d units over %d days', (units, days, usageCharge, fixedCharge) => {
  expect(estimate(units, days, tariff)).toMatchObject({
    tariffId: tariff.id,
    usageCharge,
    fixedCharge,
    total: usageCharge + fixedCharge,
  })
})

test('lines add up to the units and the usage charge', () => {
  const { lines, usageCharge } = estimate(100.5, 30, tariff)
  expect(lines.map((l) => [l.units, l.rate])).toEqual([[60, 14], [30, 20], [10.5, 28]])
  expect(lines.reduce((sum, l) => sum + l.amount, 0)).toBe(usageCharge)
})

test('rejects bad input', () => {
  for (const units of [-1, NaN, Infinity]) expect(() => estimate(units, 30, tariff)).toThrow(RangeError)
  for (const days of [0, -5, 29.5, NaN]) expect(() => estimate(10, days, tariff)).toThrow(RangeError)
})

test('block watch gives units left and the cost of crossing', () => {
  expect(nextJump(52, 30, tariff)).toEqual({ limit: 60, unitsLeft: 8, cost: 630 })
  expect(nextJump(60, 30, tariff)).toEqual({ limit: 60, unitsLeft: 0, cost: 630 })
  expect(nextJump(180, 30, tariff)).toEqual({ limit: 180, unitsLeft: 0, cost: 2030 })
  expect(nextJump(181, 30, tariff)).toBeUndefined()
  expect(nextJump(50, 28, tariff)?.limit).toBe(56)
})

test('picks the tariff in force on a date', () => {
  const later = { ...tariff, id: 'later', effectiveFrom: '2027-04-01' }
  const all = [tariff, later]
  expect(tariffOn('2026-05-10', all)).toBeUndefined()
  expect(tariffOn('2026-05-11', all)).toBe(tariff)
  expect(tariffOn('2027-03-31', all)).toBe(tariff)
  expect(tariffOn('2027-04-01', all)).toBe(later)
})
