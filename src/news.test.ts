import { expect, test, vi } from 'vitest'

const calls: string[] = []
vi.mock('./nav', () => ({ openLink: () => {} }))
vi.mock('@capacitor/core', () => ({
  Capacitor: {},
  registerPlugin: () => ({
    createChannel: async () => {},
    subscribeToTopic: async ({ topic }: { topic: string }) => {
      await new Promise((done) => setTimeout(done, 5))
      calls.push(`+${topic}`)
    },
    unsubscribeFromTopic: async ({ topic }: { topic: string }) => void calls.push(`-${topic}`),
    deleteToken: async () => {
      calls.push('delete')
      throw new Error('offline')
    },
  }),
}))

test('news is in one language, and turning it off always comes last', async () => {
  const { startNews, stopNews } = await import('./news')
  startNews('si')
  stopNews()
  startNews('ta')
  await vi.waitFor(() => expect(calls).toHaveLength(7))
  expect(calls).toEqual(['-news_en', '+news_si', '-news_ta', 'delete', '-news_en', '-news_si', '+news_ta'])
})
