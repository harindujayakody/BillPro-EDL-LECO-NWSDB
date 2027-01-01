import { Preferences } from '@capacitor/preferences'
import type { Data } from './model'

const KEY = 'billpro'

export const emptyData: Data = { version: 1, bills: [] }

/** Throws when saved data cannot be read, so the app never saves over it by accident. */
export function parseData(text: string | null): Data {
  if (text === null) return emptyData
  const data = JSON.parse(text)
  // Migrate older versions here when version 2 exists.
  if (data?.version !== 1 || !Array.isArray(data.bills) || !Array.isArray(data.otherHomes ?? [])) throw new Error('Unknown saved data')
  return data
}

export const loadData = async () => parseData((await Preferences.get({ key: KEY })).value)

export const saveData = (data: Data) => Preferences.set({ key: KEY, value: JSON.stringify(data) })

/** Keeps a copy of unreadable data before starting again. */
export async function setDamagedDataAside() {
  const { value } = await Preferences.get({ key: KEY })
  if (value !== null) await Preferences.set({ key: `${KEY}-damaged-${Date.now()}`, value })
  await Preferences.remove({ key: KEY })
}
