// Cầu nối tương thích ngược tới perfConfig.js + Wake Lock API cho Máy Tính Bảng
import {
  isNativeAndroidApp,
  getPerfMode,
  setPerfMode,
  subscribePerfMode,
  getPerfProfile,
  getEffectiveCanvasScale,
  isLowOverheadPerfMode,
  getPerfDebugEnabled,
  setPerfDebugEnabled,
  subscribePerfDebug
} from './perfConfig';

export {
  isNativeAndroidApp,
  getPerfMode,
  setPerfMode,
  subscribePerfMode,
  getPerfProfile,
  getEffectiveCanvasScale,
  isLowOverheadPerfMode,
  getPerfDebugEnabled,
  setPerfDebugEnabled,
  subscribePerfDebug
};

const WAKE_LOCK_KEY = 'mochi_keep_awake_v1';
let activeWakeLockSentinel = null;
let wakeLockVisBound = false;

export function getSmartCanvasDpr() {
  return getEffectiveCanvasScale();
}

export function isSmoothPerfMode() {
  return isLowOverheadPerfMode();
}

export function isWakeLockSupported() {
  return typeof navigator !== 'undefined' && 'wakeLock' in navigator && typeof navigator.wakeLock?.request === 'function';
}

export function getKeepAwakePref() {
  try {
    return localStorage.getItem(WAKE_LOCK_KEY) === '1';
  } catch {
    return false;
  }
}

async function acquireWakeLock() {
  if (!isWakeLockSupported()) return false;
  if (typeof document !== 'undefined' && document.hidden) return false;
  if (activeWakeLockSentinel && !activeWakeLockSentinel.released) return true;
  try {
    activeWakeLockSentinel = await navigator.wakeLock.request('screen');
    activeWakeLockSentinel.addEventListener?.('release', () => {
      activeWakeLockSentinel = null;
    });
    return true;
  } catch {
    activeWakeLockSentinel = null;
    return false;
  }
}

async function releaseWakeLock() {
  if (activeWakeLockSentinel) {
    try {
      await activeWakeLockSentinel.release();
    } catch {
      // ignore
    }
    activeWakeLockSentinel = null;
  }
}

export async function setKeepAwakePref(enabled) {
  const on = Boolean(enabled);
  try {
    localStorage.setItem(WAKE_LOCK_KEY, on ? '1' : '0');
  } catch {
    // ignore
  }
  if (on) {
    bindWakeLockVisibility();
    return acquireWakeLock();
  }
  await releaseWakeLock();
  return false;
}

function bindWakeLockVisibility() {
  if (wakeLockVisBound || typeof document === 'undefined') return;
  wakeLockVisBound = true;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && getKeepAwakePref()) {
      acquireWakeLock();
    }
  });
}

export function initWakeLockIfEnabled() {
  if (getKeepAwakePref()) {
    bindWakeLockVisibility();
    acquireWakeLock();
  }
}
