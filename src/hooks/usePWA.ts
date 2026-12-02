import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function isNativeMobileApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export function useServiceWorkerReadiness() {
  const nativeApp = isNativeMobileApp();
  const [isSwSupported] = useState<boolean>(
    () => typeof navigator !== 'undefined' && 'serviceWorker' in navigator
  );
  const [isSwActive, setIsSwActive] = useState<boolean>(() => {
    if (nativeApp) return true;
    return (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      Boolean(navigator.serviceWorker.controller)
    );
  });
  const [swError, setSwError] = useState<string | null>(null);

  useEffect(() => {
    // Native Capacitor APK bundles all static assets directly inside the app package
    if (nativeApp) {
      setIsSwActive(true);
      return;
    }

    if (!isSwSupported) return;

    let mounted = true;

    const updateControllerState = () => {
      if (!mounted) return;
      setIsSwActive(Boolean(navigator.serviceWorker.controller));
    };

    const registerSw = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        });

        if (registration.active && navigator.serviceWorker.controller) {
          updateControllerState();
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'activated') {
              updateControllerState();
            }
          });
        });

        await navigator.serviceWorker.ready;
        updateControllerState();
      } catch (err) {
        if (mounted) {
          setSwError(
            err instanceof Error
              ? err.message
              : 'Gagal mendaftarkan Service Worker'
          );
        }
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', updateControllerState);
    registerSw();

    return () => {
      mounted = false;
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        updateControllerState
      );
    };
  }, [isSwSupported, nativeApp]);

  return { isSwSupported, isSwActive, isNativeApp: nativeApp, swError };
}

export function usePWAInstall() {
  const nativeApp = isNativeMobileApp();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(nativeApp);
  const [isIOS, setIsIOS] = useState<boolean>(false);

  useEffect(() => {
    const isStandalone =
      nativeApp ||
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIOS(iosDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [nativeApp]);

  const install = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: !nativeApp && Boolean(deferredPrompt),
    isInstalled,
    isNativeApp: nativeApp,
    isIOS,
    install,
  };
}
