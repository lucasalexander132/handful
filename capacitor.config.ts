import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.handful.app',
  appName: 'Handful',
  webDir: 'dist',
  ios: {
    contentInset: 'automatic'
  }
};

export default config;
