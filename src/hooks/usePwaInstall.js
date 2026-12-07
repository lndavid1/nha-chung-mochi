import { useState, useEffect, useCallback } from 'react';

// Lưu global deferredPrompt phòng trường hợp beforeinstallprompt bắn sớm trước khi hook mount
let globalDeferredPrompt = null;
const promptListeners = new Set();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    globalDeferredPrompt = e;
    promptListeners.forEach((fn) => fn(e));
  });
  window.addEventListener('appinstalled', () => {
    globalDeferredPrompt = null;
    promptListeners.forEach((fn) => fn(null));
  });
}

export function detectIsNativeCapacitor() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

export function detectIsStandalonePwa() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    detectIsNativeCapacitor() ||
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
      window.navigator?.standalone === true
  );
}

export function detectIsIosOrIpad() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)
  );
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(() => globalDeferredPrompt);
  const [isStandalone, setIsStandalone] = useState(() => detectIsStandalonePwa());
  const [showManualGuide, setShowManualGuide] = useState(false);

  useEffect(() => {
    const onPrompt = (ev) => setDeferredPrompt(ev);
    promptListeners.add(onPrompt);

    const mq = window.matchMedia?.('(display-mode: standalone)');
    const onMqChange = () => setIsStandalone(detectIsStandalonePwa());
    mq?.addEventListener?.('change', onMqChange);

    const onInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setShowManualGuide(false);
    };
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      promptListeners.delete(onPrompt);
      mq?.removeEventListener?.('change', onMqChange);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt && typeof deferredPrompt.prompt === 'function') {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          globalDeferredPrompt = null;
          setDeferredPrompt(null);
          return { status: 'accepted' };
        }
        return { status: 'dismissed' };
      } catch {
        setShowManualGuide(true);
        return { status: 'guide' };
      }
    }
    setShowManualGuide(true);
    return { status: 'guide' };
  }, [deferredPrompt]);

  return {
    isStandalone,
    canNativePrompt: Boolean(deferredPrompt),
    isIosLike: detectIsIosOrIpad(),
    showManualGuide,
    setShowManualGuide,
    triggerInstall
  };
}
