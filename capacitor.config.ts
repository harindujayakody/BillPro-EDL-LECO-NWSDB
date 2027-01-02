import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // Can change until the first Play upload, never after it.
  appId: 'lk.infiax.billpro',
  appName: 'BillPro',
  webDir: 'dist',
  plugins: {
    LocalNotifications: { smallIcon: 'ic_notification', iconColor: '#7a1030' },
    SystemBars: {
      // Dark bar icons, because the app is always light.
      style: 'LIGHT',
      // The page runs under the bars from the first frame, so the splash never shifts.
      initialViewportFitValueHint: 'cover',
    },
  },
}

export default config
