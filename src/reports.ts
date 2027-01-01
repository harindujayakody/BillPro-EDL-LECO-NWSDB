import { registerPlugin } from '@capacitor/core'
import type { FirebaseAnalyticsPlugin } from '@capacitor-firebase/analytics'
import type { FirebaseCrashlyticsPlugin } from '@capacitor-firebase/crashlytics'

// Registered here instead of imported, so the web parts of Firebase stay out of the app.
const Analytics = registerPlugin<FirebaseAnalyticsPlugin>('FirebaseAnalytics')
const Crashlytics = registerPlugin<FirebaseCrashlyticsPlugin>('FirebaseCrashlytics')

// Browsers, and builds without google-services.json, have no Firebase. The app works the same.
const ignore = () => {}

/** Turns usage and crash reports on or off. Android keeps the choice after a restart. */
export function setReports(enabled: boolean) {
  Analytics.setEnabled({ enabled }).catch(ignore)
  Crashlytics.setEnabled({ enabled }).catch(ignore)
  if (!enabled) Crashlytics.deleteUnsentReports().catch(ignore)
}

type Events = {
  screen_view: { screen_name: string }
  estimate_made: { utility: string }
  reading_saved: { utility: string }
  language_chosen: { language: string }
}

/** Never add readings, units, amounts or months here. */
export const track = <E extends keyof Events>(name: E, params: Events[E]) =>
  void Analytics.logEvent({ name, params }).catch(ignore)

/** Error text can quote saved data, so only the kind of error, its wording without values, and the code lines are kept. */
export function describeError(error: unknown) {
  if (!(error instanceof Error)) return { message: 'Unknown error', stacktrace: [] }
  const words = error instanceof SyntaxError ? '' : `: ${error.message.replace(/"[^"]*"|\d[\d.,]*/g, '…')}`
  const frames = [...(error.stack ?? '').matchAll(/^\s+at (?:(.+?) \()?.*?([^/\s]+?):(\d+):\d+\)?$/gm)]
  return {
    message: error.name + words,
    stacktrace: frames.map(([, name, fileName, line]) => ({
      functionName: name ?? 'anonymous',
      fileName,
      lineNumber: Number(line),
    })),
  }
}

/** Crashlytics sees only Android crashes by itself. Most of the app is JavaScript. */
export function watchErrors() {
  const report = (error: unknown) => void Crashlytics.recordException(describeError(error)).catch(ignore)
  addEventListener('error', (e) => report(e.error))
  addEventListener('unhandledrejection', (e) => report(e.reason))
}
