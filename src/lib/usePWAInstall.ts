import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallDeviceKind = 'ios' | 'android' | 'desktop';
export type BrowserHint = 'safari' | 'chromium' | 'firefox' | 'inapp';

// Capture early beforeinstallprompt fired before React mounts
let cachedPromptEvent: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<(e: BeforeInstallPromptEvent | null) => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    cachedPromptEvent = e as BeforeInstallPromptEvent;
    promptListeners.forEach((cb) => cb(cachedPromptEvent));
  });
  window.addEventListener('appinstalled', () => {
    cachedPromptEvent = null;
    promptListeners.forEach((cb) => cb(null));
  });
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const displayModes = [
    '(display-mode: standalone)',
    '(display-mode: fullscreen)',
    '(display-mode: minimal-ui)',
    '(display-mode: window-controls-overlay)',
  ];
  const matchesMedia = displayModes.some(
    (q) => typeof window.matchMedia === 'function' && window.matchMedia(q).matches
  );
  const iosStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  const androidTwa =
    typeof document !== 'undefined' &&
    document.referrer.startsWith('android-app://');
  return matchesMedia || iosStandalone || androidTwa;
}

function detectDeviceInfo(): {
  deviceKind: InstallDeviceKind;
  isTablet: boolean;
  browserHint: BrowserHint;
} {
  if (typeof window === 'undefined') {
    return { deviceKind: 'desktop', isTablet: false, browserHint: 'chromium' };
  }
  const ua = window.navigator.userAgent || '';
  const uaLower = ua.toLowerCase();

  const isIPadOS =
    navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const isIOS = /iphone|ipad|ipod/i.test(uaLower) || isIPadOS;
  const isAndroid = /android/i.test(uaLower);

  const deviceKind: InstallDeviceKind = isIOS
    ? 'ios'
    : isAndroid
      ? 'android'
      : 'desktop';

  const isTablet =
    /ipad/i.test(uaLower) ||
    isIPadOS ||
    (isAndroid && !/mobile/i.test(uaLower)) ||
    (!isIOS &&
      !isAndroid &&
      navigator.maxTouchPoints > 1 &&
      window.innerWidth >= 768);

  const isInApp =
    /(fban|fbav|instagram|whatsapp|snapchat|tiktok|musical_ly|line\/|micromessenger)/i.test(
      uaLower
    );
  const isFirefox = /firefox|fxios/i.test(uaLower);
  const isSafari =
    isIOS && /safari/i.test(uaLower) && !/crios|fxios|edgios|opios/i.test(uaLower);

  const browserHint: BrowserHint = isInApp
    ? 'inapp'
    : isFirefox
      ? 'firefox'
      : isSafari
        ? 'safari'
        : 'chromium';

  return { deviceKind, isTablet, browserHint };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() => cachedPromptEvent);
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    detectStandalone()
  );
  const [deviceInfo, setDeviceInfo] = useState(() => detectDeviceInfo());

  useEffect(() => {
    setIsInstalled(detectStandalone());
    setDeviceInfo(detectDeviceInfo());
    setDeferredPrompt(cachedPromptEvent);

    const onPromptChange = (ev: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(ev);
    };
    promptListeners.add(onPromptChange);

    const onInstalled = () => {
      cachedPromptEvent = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
    };
    window.addEventListener('appinstalled', onInstalled);

    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayModeChange = () => {
      setIsInstalled(detectStandalone());
    };
    standaloneQuery?.addEventListener?.('change', onDisplayModeChange);

    return () => {
      promptListeners.delete(onPromptChange);
      window.removeEventListener('appinstalled', onInstalled);
      standaloneQuery?.removeEventListener?.('change', onDisplayModeChange);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    const promptEvent = deferredPrompt ?? cachedPromptEvent;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      cachedPromptEvent = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS: deviceInfo.deviceKind === 'ios',
    deviceKind: deviceInfo.deviceKind,
    isTablet: deviceInfo.isTablet,
    browserHint: deviceInfo.browserHint,
    install,
  };
}
