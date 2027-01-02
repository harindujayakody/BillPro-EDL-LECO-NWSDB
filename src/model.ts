import type { Estimate } from './tariff'

export type Language = 'en' | 'si' | 'ta'

export type Utility = 'electricity' | 'water'

export const utilities = ['electricity', 'water'] as const

export const unitOf: Record<Utility, string> = { electricity: 'kWh', water: 'm³' }

export type Bill = {
  utility: Utility
  /** YYYY-MM */
  month: string
  units: number
  days: number
  /** Meter readings. Missing when the user typed units. */
  previous?: number
  current?: number
  /** Saved in full, so an old bill keeps its amounts when rates change. */
  estimate: Estimate
  actual?: number
  /** What the user says they paid so far. BillPro takes no payments. */
  paid?: number
}

/**
 * `reports` is usage and crash reports. They are on unless it is false.
 * `news` is push messages. They are off unless it is true.
 * `reminder.day` is 1 to 28, so every month has it.
 * `bills` belong to `home`, the one on the screen. The other homes wait in `otherHomes` with their own bills.
 */
export type Data = { version: 1; language?: Language; reports?: boolean; news?: boolean; reminder?: { on: boolean; day: number }; home?: HomeName; bills: Bill[]; otherHomes?: HomeRecord[] }

/** An empty name shows as "My home" in the user's language. The account numbers and the name on the bill are optional. `only` is set when the account has one utility. */
type HomeName = { id: number; name: string; only?: Utility; numbers?: Partial<Record<Utility, string>>; holder?: string }

/** The utilities this account takes readings for. */
export const utilitiesOf = (home?: { only?: Utility }): readonly Utility[] => (home?.only ? [home.only] : utilities)

/** What the user can change about a home. */
export type HomeEdit = Omit<HomeName, 'id'>

export type HomeRecord = HomeName & { bills: Bill[] }

/** Adds a bill, or replaces that utility's one for the month and keeps its actual amount and payment. Newest first. */
export function putBill(bills: Bill[], bill: Bill): Bill[] {
  const same = (b: Bill) => b.utility === bill.utility && b.month === bill.month
  const old = bills.find(same)
  return [...bills.filter((b) => !same(b)), { ...bill, actual: bill.actual ?? old?.actual, paid: bill.paid ?? old?.paid }].sort(
    (a, b) => b.month.localeCompare(a.month) || a.utility.localeCompare(b.utility),
  )
}

/** The actual bill when it is known, otherwise the estimate. */
export const amountDue = (bill: Bill) => bill.actual ?? bill.estimate.total

/** What is still to pay for these bills. Paying too much for one does not lower another. */
export const leftToPay = (bills: Bill[]) =>
  Math.round(bills.reduce((sum, b) => sum + Math.max(0, amountDue(b) - (b.paid ?? 0)), 0) * 100) / 100

/** The last reading of that utility's meter saved before a month, to fill in "previous". */
export const readingBefore = (bills: Bill[], utility: Utility, month: string) =>
  bills.find((b) => b.utility === utility && b.month < month && b.current !== undefined)?.current

/** Zero or more, commas allowed. Undefined for anything else. */
export function parseNumber(text: string): number | undefined {
  const clean = text.replaceAll(',', '').trim()
  return /^(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : undefined
}

export const digits = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })

/** The no-break space keeps "Rs." and the amount on one line. */
export const money = (n: number) => `Rs.\u00a0${digits(n)}`

export const units = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })

export const monthOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

/** Months from `first` to `last`, newest first. */
export function monthsBetween(first: string, last: string): string[] {
  const months: string[] = []
  let [year, month] = last.split('-').map(Number)
  for (;;) {
    const value = `${year}-${String(month).padStart(2, '0')}`
    if (value < first) return months
    months.push(value)
    if (--month === 0) [year, month] = [year - 1, 12]
  }
}

/** The six months up to the newest bill, oldest first. `total` is undefined for a month with no bill. */
export function lastSixMonths(bills: Bill[]): { month: string; total: number | undefined }[] {
  const last = bills[0].month
  const [year, month] = last.split('-').map(Number)
  return monthsBetween(monthOf(new Date(year, month - 6, 1)), last)
    .map((m) => ({ month: m, saved: bills.filter((b) => b.month === m) }))
    .map(({ month, saved }) => ({
      month,
      total: saved.length > 0 ? Math.round(saved.reduce((sum, b) => sum + b.estimate.total, 0) * 100) / 100 : undefined,
    }))
    .reverse()
}

/** Round numbers for the side of a chart, from just below the lowest value to just above the highest. */
export function ticks(values: number[]): number[] {
  const [low, high] = [Math.min(...values), Math.max(...values)]
  const rough = Math.max((high - low || high) / 3, 1)
  const size = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((n) => n * size).find((n) => n >= rough)!
  const first = Math.floor(low / step)
  const last = Math.max(Math.ceil(high / step), first + 1)
  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step)
}

/** A smooth line through the months that have a value, on a 100 by 100 chart from zero to `highest`. It never goes past a point. */
export function curve(values: (number | undefined)[], highest: number): { line: string; area: string } {
  const points = values.flatMap((v, i) => (v === undefined ? [] : [{ x: ((i + 0.5) / values.length) * 100, y: 100 - (v / (highest || 1)) * 100 }]))
  if (points.length < 2) return { line: '', area: '' }
  const line = points
    .map(({ x, y }, i) => {
      if (i === 0) return `M${x} ${y}`
      const before = points[i - 1]
      const middle = (before.x + x) / 2
      return `C${middle} ${before.y} ${middle} ${y} ${x} ${y}`
    })
    .join('')
  return { line, area: `${line}L${points.at(-1)!.x} 100L${points[0].x} 100Z` }
}

/** Where a released drawer goes. `at` is 0 shut to 1 open, `speed` is px per ms, positive to the right. */
export const opens = (at: number, speed: number) => (Math.abs(speed) > 0.4 ? speed > 0 : at > 0.5)

/** The screen a web link opens. Anything else opens Home, and the rest of the link is ignored. */
export function linkPath(url: string): string {
  // URL.parse and URL.canParse are missing from older web views.
  const path = /^https:\/\/[^/?#]+\/([^?#]*?)\/?([?#]|$)/.exec(url)?.[1] ?? ''
  return /^(calc\/(electricity|water)|history|settings|about|privacy|terms)$/.test(path) ? path : ''
}

/** The utility with no bill for the month, among those the user saves. Undefined when all are done. */
export function nextToRead(bills: Bill[], month: string, only?: Utility): Utility | undefined {
  const used = new Set(bills.map((b) => b.utility))
  if (used.size === 0) return only ?? 'electricity'
  return (['electricity', 'water'] as const).find((u) => used.has(u) && !bills.some((b) => b.utility === u && b.month === month))
}

const currentHome = ({ home = { id: 1, name: '' }, bills }: Data): HomeRecord => ({ ...home, bills })

/** All homes, in the order they were added. */
export const homesOf = (data: Data): HomeRecord[] => [currentHome(data), ...(data.otherHomes ?? [])].sort((a, b) => a.id - b.id)

export function switchHome(data: Data, id: number): Data {
  const homes = homesOf(data)
  const next = homes.find((h) => h.id === id)
  if (!next) return data
  const { bills, ...home } = next
  return { ...data, home, bills, otherHomes: homes.filter((h) => h !== next) }
}

/** The new home is shown next, so the first reading goes into it. */
export function addHome(data: Data, edit: HomeEdit): Data {
  const id = homesOf(data).at(-1)!.id + 1
  return switchHome({ ...data, otherHomes: [...(data.otherHomes ?? []), { ...edit, id, bills: [] }] }, id)
}

export const editHome = (data: Data, id: number, edit: HomeEdit): Data =>
  currentHome(data).id === id
    ? { ...data, home: { ...data.home, ...edit, id } }
    : { ...data, otherHomes: data.otherHomes?.map((h) => (h.id === id ? { ...h, ...edit } : h)) }

/** Removes a home and its bills. The last home stays. */
export function removeHome(data: Data, id: number): Data {
  const other = homesOf(data).find((h) => h.id !== id)
  if (!other) return data
  const shown = currentHome(data).id === id ? switchHome(data, other.id) : data
  return { ...shown, otherHomes: shown.otherHomes?.filter((h) => h.id !== id) }
}

/** The first missing reading of the month. Looks at the home on the screen first. */
export function nextReading(data: Data, month: string): { home: number; utility: Utility } | undefined {
  for (const { id, bills, only } of [currentHome(data), ...(data.otherHomes ?? [])]) {
    const utility = nextToRead(bills, month, only)
    if (utility) return { home: id, utility }
  }
}

/** The next 12 reminders, at 9 in the morning. A month with all its readings saved in every home has none. */
export const reminderDates = (day: number, data: Data, now: Date): Date[] =>
  Array.from({ length: 13 }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i, day, 9))
    .filter((at) => at > now && nextReading(data, monthOf(at)) !== undefined)
    .slice(0, 12)

/** The day has come and this month still needs a reading. */
export const readingDue = (data: Data, now: Date) =>
  data.reminder?.on === true && now.getDate() >= data.reminder.day && nextReading(data, monthOf(now)) !== undefined
