// Cấu hình Hiệu Năng Chuẩn VSync Android (Redmi Pad 2 / Mali-G57 GPU) & Điện thoại
// 3 mức sạch: 'turbo' (mặc định Tablet/APK 60fps), 'eco30' (khóa cứng 30fps đều), 'high' (Sắc nét 60fps)

const PERF_MODE_KEY = 'mochi_perf_mode_v2';
const LEGACY_PERF_KEY = 'mochi_perf_mode_v1';
const PERF_DEBUG_KEY = 'mochi_perf_debug_v1';

const modeListeners = new Set();
const debugListeners = new Set();

export function isNativeAndroidApp() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

export function isTabletViewport() {
  if (typeof window === 'undefined') return false;
  const maxDim = Math.max(window.innerWidth || 0, window.innerHeight || 0);
  const minDim = Math.min(window.innerWidth || 0, window.innerHeight || 0);
  return maxDim >= 850 || minDim >= 600;
}

export const PERF_PROFILES = {
  turbo: {
    id: 'turbo',
    label: 'Turbo 60',
    desc: 'Siêu mượt Tablet (72% scale, 60fps VSync, tắt hiệu ứng thừa)',
    renderScale: 0.72,
    maxDpr: 1.0,
    targetFps: 60,
    maxStaticTexSize: 1600,
    enableGlowLayer: false,
    enableWeatherParticles: false,
    enableWaterRipples: false,
    maxTrafficDecor: 0,
    maxFloatingTexts: 4
  },
  eco30: {
    id: 'eco30',
    label: 'Eco 30',
    desc: 'Tiết kiệm pin tối đa (75% scale, khóa cứng 30fps đều)',
    renderScale: 0.75,
    maxDpr: 1.0,
    targetFps: 30,
    maxStaticTexSize: 1600,
    enableGlowLayer: false,
    enableWeatherParticles: false,
    enableWaterRipples: false,
    maxTrafficDecor: 0,
    maxFloatingTexts: 4
  },
  high: {
    id: 'high',
    label: 'Sắc Nét',
    desc: 'Đồ họa sắc nét 60fps (hiệu ứng nhẹ)',
    renderScale: 1.0,
    maxDprPhone: 1.5,
    maxDprTablet: 1.15,
    targetFps: 60,
    maxStaticTexSize: 2400,
    enableGlowLayer: true,
    enableWeatherParticles: true,
    enableWaterRipples: true,
    maxTrafficDecor: 2,
    maxFloatingTexts: 10
  }
};

export function getPerfMode() {
  try {
    const val = localStorage.getItem(PERF_MODE_KEY);
    if (val === 'turbo' || val === 'eco30' || val === 'high') return val;
    const legacy = localStorage.getItem(LEGACY_PERF_KEY);
    if (legacy === 'smooth') return 'turbo';
    if (legacy === 'high' && !isNativeAndroidApp()) return 'high';
    // Mặc định tự động 'turbo' cho Android APK / Máy tính bảng lớn!
    if (isNativeAndroidApp() || isTabletViewport()) {
      return 'turbo';
    }
    return 'high';
  } catch {
    return isNativeAndroidApp() ? 'turbo' : 'high';
  }
}

export function setPerfMode(mode) {
  const next = mode === 'eco30' ? 'eco30' : mode === 'high' ? 'high' : 'turbo';
  try {
    localStorage.setItem(PERF_MODE_KEY, next);
    localStorage.setItem(LEGACY_PERF_KEY, next === 'high' ? 'high' : 'smooth');
  } catch {
    // ignore
  }
  modeListeners.forEach((cb) => {
    try {
      cb(next);
    } catch {
      // ignore
    }
  });
  return next;
}

export function subscribePerfMode(cb) {
  modeListeners.add(cb);
  return () => modeListeners.delete(cb);
}

export function getPerfProfile(modeOverride = null) {
  const mode = modeOverride || getPerfMode();
  const base = PERF_PROFILES[mode] || PERF_PROFILES.turbo;
  if (mode === 'high') {
    return {
      ...base,
      maxDpr: isTabletViewport() ? base.maxDprTablet : base.maxDprPhone
    };
  }
  return base;
}

// Hệ số tỷ lệ pixel thực tế cho Canvas buffer: cssWidth * effectiveScale
export function getEffectiveCanvasScale(modeOverride = null) {
  if (typeof window === 'undefined') return 1;
  const rawDpr = window.devicePixelRatio || 1;
  const prof = getPerfProfile(modeOverride);
  const clampedDpr = Math.min(rawDpr, prof.maxDpr || 1);
  return Number((prof.renderScale * clampedDpr).toFixed(3));
}

export function isLowOverheadPerfMode(modeOverride = null) {
  const mode = modeOverride || getPerfMode();
  return mode === 'turbo' || mode === 'eco30';
}

export function getPerfDebugEnabled() {
  try {
    return localStorage.getItem(PERF_DEBUG_KEY) === '1';
  } catch {
    return false;
  }
}

export function setPerfDebugEnabled(enabled) {
  const on = Boolean(enabled);
  try {
    localStorage.setItem(PERF_DEBUG_KEY, on ? '1' : '0');
  } catch {
    // ignore
  }
  debugListeners.forEach((cb) => {
    try {
      cb(on);
    } catch {
      // ignore
    }
  });
  return on;
}

export function subscribePerfDebug(cb) {
  debugListeners.add(cb);
  return () => debugListeners.delete(cb);
}
