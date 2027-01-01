import type { Utility } from './model'

export type Block = { upTo: number; rate: number; fixed: number }

/**
 * A dated price list. Limits are units for a 30-day bill.
 * Total use picks one band, and that band's blocks price every unit from zero.
 * That is why crossing a band limit makes the earlier units dearer too.
 */
export type Tariff = {
  id: string
  effectiveFrom: string
  source: string
  bands: { upTo: number; blocks: Block[] }[]
  /** Added to the usage and fixed charges. */
  vatPercent?: number
}

export type Estimate = {
  tariffId: string
  units: number
  days: number
  lines: { units: number; rate: number; amount: number }[]
  usageCharge: number
  fixedCharge: number
  vat?: { percent: number; amount: number }
  total: number
}

// Add a new entry when rates change. Never edit an old one: saved estimates point to it by id.
export const electricityTariffs: Tariff[] = [
  {
    id: 'electricity-domestic-2026-05-11',
    effectiveFrom: '2026-05-11',
    source: 'https://www.pucsl.gov.lk/end-user-tariff-decisions/',
    bands: [
      {
        upTo: 60,
        blocks: [
          { upTo: 30, rate: 5, fixed: 80 },
          { upTo: 60, rate: 9, fixed: 210 },
        ],
      },
      {
        upTo: 180,
        blocks: [
          { upTo: 60, rate: 14, fixed: 400 },
          { upTo: 90, rate: 20, fixed: 400 },
          { upTo: 120, rate: 28, fixed: 1000 },
          { upTo: 180, rate: 44, fixed: 1500 },
        ],
      },
      {
        upTo: Infinity,
        blocks: [
          { upTo: 180, rate: 32.5, fixed: 2500 },
          { upTo: Infinity, rate: 100, fixed: 2500 },
        ],
      },
    ],
  },
]

/**
 * Gazette Extraordinary 2398/19 of 21 August 2024, tariff table 02: homes other than Samurdhi and tenement gardens.
 * The gazette adds VAT to home bills but leaves out the rate, which has been 18% since January 2024.
 */
export const waterTariffs: Tariff[] = [
  {
    id: 'water-domestic-2024-08-21',
    effectiveFrom: '2024-08-21',
    source: 'https://www.waterboard.lk/current-water-tariff_/',
    vatPercent: 18,
    bands: [
      {
        upTo: Infinity,
        blocks: [
          { upTo: 5, rate: 50, fixed: 300 },
          { upTo: 10, rate: 70, fixed: 300 },
          { upTo: 15, rate: 90, fixed: 300 },
          { upTo: 20, rate: 100, fixed: 400 },
          { upTo: 25, rate: 120, fixed: 500 },
          { upTo: 30, rate: 150, fixed: 600 },
          { upTo: 40, rate: 170, fixed: 1500 },
          { upTo: 50, rate: 195, fixed: 3000 },
          { upTo: 75, rate: 225, fixed: 3500 },
          { upTo: 100, rate: 250, fixed: 4000 },
          { upTo: Infinity, rate: 280, fixed: 4500 },
        ],
      },
    ],
  },
]

export const tariffsFor: Record<Utility, Tariff[]> = { electricity: electricityTariffs, water: waterTariffs }

export const tariffById = (id: string) => [...electricityTariffs, ...waterTariffs].find((t) => t.id === id)

/** The tariff in force on an ISO date (YYYY-MM-DD), or undefined if the date is before the first one. */
// shortcut: a bill that spans a rate change uses one tariff, split it when a second tariff is added
export function tariffOn(date: string, tariffs: Tariff[]): Tariff | undefined {
  return tariffs
    .filter((t) => t.effectiveFrom <= date)
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0]
}

// PUCSL rounds scaled limits down and does not scale the fixed charge.
// shortcut: water follows the same rule, change it when NWSDB or real bills show how it treats other than 30 days
const scaled = (limit: number, days: number) => Math.floor((limit * days) / 30)

const cents = (amount: number) => Math.round(amount * 100) / 100

export function estimate(units: number, days: number, tariff: Tariff): Estimate {
  if (!Number.isFinite(units) || units < 0) throw new RangeError('Units must be zero or more')
  if (!Number.isInteger(days) || days < 1) throw new RangeError('Days must be a whole number of 1 or more')

  const { blocks } = tariff.bands.find((band) => units <= scaled(band.upTo, days))!
  const lines: Estimate['lines'] = []
  let from = 0
  let fixedCharge = 0
  for (const block of blocks) {
    const used = Math.min(units, scaled(block.upTo, days)) - from
    fixedCharge = block.fixed
    lines.push({ units: used, rate: block.rate, amount: cents(used * block.rate) })
    from += used
    if (from >= units) break
  }

  const usageCharge = cents(lines.reduce((sum, line) => sum + line.amount, 0))
  const net = usageCharge + fixedCharge
  const percent = tariff.vatPercent
  const vat = percent === undefined ? undefined : { percent, amount: cents((net * percent) / 100) }
  const total = cents(net + (vat?.amount ?? 0))
  return { tariffId: tariff.id, units, days, lines, usageCharge, fixedCharge, ...(vat && { vat }), total }
}

/** Every unit count where the price changes, lowest first. */
export const blockLimits = (days: number, tariff: Tariff) =>
  [...new Set(tariff.bands.flatMap((band) => band.blocks.map((block) => scaled(block.upTo, days))))]
    .filter((limit) => limit !== Infinity)
    .sort((a, b) => a - b)

/** Block watch: units left before the next limit, and what the first unit past it adds. Undefined past the last limit. */
export function nextJump(units: number, days: number, tariff: Tariff) {
  const limit = blockLimits(days, tariff).find((l) => l >= units)
  if (limit === undefined) return undefined
  const cost = estimate(limit + 1, days, tariff).total - estimate(limit, days, tariff).total
  return { limit, unitsLeft: limit - units, cost: cents(cost) }
}
