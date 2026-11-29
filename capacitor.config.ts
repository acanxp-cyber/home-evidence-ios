import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.homeevidence.app',
  appName: 'Home Evidence',
  webDir: 'dist',
  ios: {
    contentInset: 'always',
    backgroundColor: '#F7F5EF',
    limitsNavigationsToAppBoundDomains: false,
    preferredContentMode: 'mobile',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
    },
  },
};

export default config;
