'use client';

import { useEffect } from 'react';
import { StatusBar, Style } from '@capacitor/status-bar';

export default function StatusBarController() {
  useEffect(() => {
    async function setupStatusBar() {
      try {
        // Makes content appear below the status bar
        await StatusBar.setOverlaysWebView({ overlay: false });

        // Optional: change text/icons color
        await StatusBar.setStyle({ style: Style.Dark });
      } catch (err) {
        console.error('StatusBar error:', err);
      }
    }

    setupStatusBar();
  }, []);

  return null;
}
