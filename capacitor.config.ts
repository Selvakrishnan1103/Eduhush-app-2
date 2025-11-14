import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.eduhush.app',
  appName: 'Eduhush',
  webDir: 'public',
  server: {
    url: 'https://eduhush.vercel.app/',
    cleartext: false
  }
};

export default config;
