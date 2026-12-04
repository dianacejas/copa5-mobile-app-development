import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.copa5.torneos',
  appName: 'Copa 5 Torneos',
  webDir: 'dist',
  backgroundColor: '#15070a',
  server: {
    androidScheme: 'https',
  },
}

export default config
