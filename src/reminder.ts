import { Capacitor, registerPlugin } from '@capacitor/core'
import type { LocalNotificationsPlugin } from '@capacitor/local-notifications'
import { translator } from './i18n'
import { type Data, monthOf, nextReading, reminderDates } from './model'
import { inOrder, notificationsAllowed } from './news'

// Registered here instead of imported, like the other plugins that do nothing in a browser.
const Local = registerPlugin<LocalNotificationsPlugin>('LocalNotifications')

const next = inOrder()

const idOf = (month: string) => Number(month.replace('-', ''))

/** Plans the coming year again. Runs each time the app is opened or changed, so saved months drop out and the language is right. */
export const planReminders = (data: Data, language: NonNullable<Data['language']>) =>
  next(async () => {
    const t = translator(language)
    const { notifications: planned } = await Local.getPending()
    if (planned.length > 0) await Local.cancel({ notifications: planned.map(({ id }) => ({ id })) })
    const month = monthOf(new Date())
    // The reading is in, so a reminder still on screen is out of date.
    if (nextReading(data, month) === undefined) await Local.removeDeliveredNotificationsById({ ids: [idOf(month)] })
    // Planning without permission would make the plugin ask for it.
    if (!data.reminder?.on || !(await notificationsAllowed())) return
    await Local.createChannel({ id: 'reminder', name: t('reminders'), importance: 3 })
    // shortcut: a phone that is off at reminder time skips that month, because the plugin counts it as shown. Needs our own restart receiver if people miss it.
    await Local.schedule({
      notifications: reminderDates(data.reminder.day, data, new Date()).map((at) => ({
        id: idOf(monthOf(at)),
        title: t('reminderTitle'),
        body: t('reminderBody'),
        channelId: 'reminder',
        isExactNotification: false,
        schedule: { at, allowWhileIdle: true },
      })),
    })
  })

export function listenForReminder(open: () => void) {
  // Not in a browser.
  if (!Capacitor.isPluginAvailable('LocalNotifications')) return []
  return [Local.addListener('localNotificationActionPerformed', open)]
}
