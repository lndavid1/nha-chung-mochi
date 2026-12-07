// Quản lý hiệu năng 60fps chuyên biệt cho Máy Tính Bảng:
// - Smart DPR Capping (Tablet >= 900px: max 1.5; Chế độ Mượt 60fps/Tiết kiệm pin: 1.25; Điện thoại: max 2.0)
// - Lưu cấu hình perfMode ('high' | 'smooth') & keepAwake (Wake Lock API) vào localStorage

const PERF_MODE_KEY = 'mochi_perf_mode_v1';
const WAKE_LOCK_KEY = 'mochi_keep_awake_v1';

const perfListeners = new Set();
let activeWakeLockSentinel = null;
let wakeLockVisBound = false;

export function isNativeAndroidApp() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

export function getPerfMode() {
  try {
    const val = localStorage.getItem(PERF_MODE_KEY);
    if (val === 'smooth' || val === 'high') return val;
    if (typeof window !== 'undefined' && isNativeAndroidApp()) {
      const maxDim = Math.max(window.innerWidth || 0, window.innerHeight || 0);
      if (maxDim >= 850) return 'smooth';
    }
    return 'high';
  } catch {
    return 'high';
  }
}

export function setPerfMode(mode) {
  const next = mode === 'smooth' ? 'smooth' : 'high';
  try {
    localStorage.setItem(PERF_MODE_KEY, next);
  } catch {
    // ignore
  }
  perfListeners.forEach((cb) => {
    try {
      cb(next);
    } catch {
      // ignore
    }
  });
  return next;
}

export function subscribePerfMode(cb) {
  perfListeners.add(cb);
  return () => perfListeners.delete(cb);
}

// Smart DPR Capping: bảo vệ GPU/Fill-rate trên màn hình lớn máy tính bảng (điện thoại max 2.0, tablet max 1.5, smooth max 1.25)
export function getSmartCanvasDpr() {
  if (typeof window === 'undefined') return 1;
  const raw = window.devicePixelRatio || 1;
  const mode = getPerfMode();
  if (mode === 'smooth') {
    return Math.min(raw, 1.25);
  }
  const maxDim = Math.max(window.innerWidth || 0, window.innerHeight || 0);
  if (maxDim >= 900) {
    return Math.min(raw, 1.5);
  }
  return Math.min(raw, 2.0);
}

export function isSmoothPerfMode() {
  return getPerfMode() === 'smooth';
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

// Gọi 1 lần khi App khởi động để khôi phục Wake Lock nếu người dùng đã bật trước đó
export function initWakeLockIfEnabled() {
  if (getKeepAwakePref()) {
    bindWakeLockVisibility();
    acquireWakeLock();
  }
}
