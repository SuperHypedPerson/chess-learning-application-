import type { CapacitorConfig } from '@capacitor/cli';

// One codebase: the web build in dist/ is wrapped by Capacitor for Android.
// Application ID is a placeholder until the Play Store listing is set up with Teo.
const config: CapacitorConfig = {
  appId: 'app.chessdrills.training',
  appName: 'Chess Drills',
  webDir: 'dist',
  server: { androidScheme: 'https' },
};

export default config;
