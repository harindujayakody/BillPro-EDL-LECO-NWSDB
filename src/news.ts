import { Capacitor, registerPlugin } from '@capacitor/core'
import type { FirebaseMessagingPlugin } from '@capacitor-firebase/messaging'
import { languageNames, translator } from './i18n'
import type { Language } from './model'
import { openLink } from './nav'

// Registered here instead of imported, so the web parts of Firebase stay out of the app.
const Messaging = registerPlugin<FirebaseMessagingPlugin>('FirebaseMessaging')

const ignore = () => {}

export type News = { title: string; body: string; link?: string }

const granted = (answer: Promise<{ receive: string }>) => answer.then((a) => a.receive === 'granted', () => false)

/** Permission for every kind of notification. */
export const notificationsAllowed = () => granted(Messaging.checkPermissions())
export const askForNotifications = () => granted(Messaging.requestPermissions())

/** Runs jobs one at a time, so a late "on" never undoes an "off". */
export function inOrder() {
  let last: Promise<unknown> = Promise.resolve()
  return (job: () => Promise<unknown>) => void (last = last.then(job).catch(ignore))
}

const next = inOrder()

/** Signs up for one language's news. Repeated at each start, to finish what a lost connection stopped. */
export const startNews = (language: Language) =>
  next(async () => {
    // Messages arrive in this Android channel, named in the manifest too.
    await Messaging.createChannel({ id: 'news', name: translator(language)('news'), importance: 3 })
    for (const l of Object.keys(languageNames)) {
      const topic = { topic: `news_${l}` }
      await (l === language ? Messaging.subscribeToTopic(topic) : Messaging.unsubscribeFromTopic(topic))
    }
  })

/** Without its token, Firebase cannot reach this phone. Does nothing when there is no token. */
export const stopNews = () => next(() => Messaging.deleteToken())

/** Android shows nothing while the app is open, so `show` must. A tap on a notification opens its link. */
export function listenForNews(show: (news: News) => void) {
  // Not in a browser.
  if (!Capacitor.isPluginAvailable('FirebaseMessaging')) return []
  const linkIn = (data: unknown) => (data as { link?: string } | undefined)?.link
  return [
    Messaging.addListener('notificationReceived', ({ notification: { title, body, data } }) => {
      if (title || body) show({ title: title ?? 'BillPro', body: body ?? '', link: linkIn(data) })
    }),
    Messaging.addListener('notificationActionPerformed', ({ notification }) => {
      const link = linkIn(notification.data)
      if (link) openLink(link)
    }),
  ]
}
