// Cấu hình Độ Sắc Nét HD & Hiệu Năng Chuẩn VSync (Redmi Pad 2 / iPhone / PC)
// PERF_CONFIG_VERSION = 2: Tự động nâng cấp người dùng cũ từ 'turbo 0.72' sang 'crisp' sắc nét HD!

export const PERF_CONFIG_VERSION = 2;
const PERF_MODE_KEY = 'mochi_perf_mode_v3';
const PERF_VERSION_KEY = 'mochi_perf_cfg_ver';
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

export function isAndroidTabletDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (isNativeAndroidApp() || /Android/i.test(ua)) && isTabletViewport();
}

export const PERF_PROFILES = {
  crisp: {
    id: 'crisp',
    label: 'Sắc Nét HD',
    desc: 'Sắc nét ngang UI & mượt 60fps (1.5x Tablet / 2.0x Phone, Sprite 2.5x, Tile 2.0x)',
    renderScale: 1.0,
    maxDprPhone: 2.0,
    maxDprTablet: 1.5,
    spriteScale: 2.5,
    tileWorldScale: 2.0,
    smoothingQuality: 'medium',
    targetFps: 60,
    maxStaticTexSize: 2048,
    enableGlowLayer: false,
    enableWeatherParticles: false,
    enableWaterRipples: false,
    maxTrafficDecor: 0,
    maxFloatingTexts: 6
  },
  ultra: {
    id: 'ultra',
    label: 'Siêu Nét 2x',
    desc: 'Độ nét Retina tối đa 60fps (DPR 2.0x, Sprite 3.0x, Tile 2.5x + hiệu ứng nhẹ)',
    renderScale: 1.0,
    maxDprPhone: 2.0,
    maxDprTablet: 2.0,
    spriteScale: 3.0,
    tileWorldScale: 2.5,
    smoothingQuality: 'high',
    targetFps: 60,
    maxStaticTexSize: 2560,
    enableGlowLayer: true,
    enableWeatherParticles: true,
    enableWaterRipples: true,
    maxTrafficDecor: 2,
    maxFloatingTexts: 10
  },
  eco30: {
    id: 'eco30',
    label: 'Eco 30 HD',
    desc: 'Vẫn nét HD (1.25x, Sprite 2.0x), khóa cứng 30fps đều & mát máy',
    renderScale: 1.0,
    maxDprPhone: 1.25,
    maxDprTablet: 1.25,
    spriteScale: 2.0,
    tileWorldScale: 1.75,
    smoothingQuality: 'low',
    targetFps: 30,
    maxStaticTexSize: 1792,
    enableGlowLayer: false,
    enableWeatherParticles: false,
    enableWaterRipples: false,
    maxTrafficDecor: 0,
    maxFloatingTexts: 4
  }
};

export function getPerfMode() {
  try {
    const ver = Number(localStorage.getItem(PERF_VERSION_KEY) || 0);
    if (ver < PERF_CONFIG_VERSION) {
      localStorage.setItem(PERF_VERSION_KEY, String(PERF_CONFIG_VERSION));
      localStorage.setItem(PERF_MODE_KEY, 'crisp');
      return 'crisp';
    }
    const val = localStorage.getItem(PERF_MODE_KEY);
    if (val === 'crisp' || val === 'ultra' || val === 'eco30') return val;
    return 'crisp';
  } catch {
    return 'crisp';
  }
}

export function setPerfMode(mode) {
  const next = mode === 'ultra' ? 'ultra' : mode === 'eco30' ? 'eco30' : 'crisp';
  try {
    localStorage.setItem(PERF_VERSION_KEY, String(PERF_CONFIG_VERSION));
    localStorage.setItem(PERF_MODE_KEY, next);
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
  const base = PERF_PROFILES[mode] || PERF_PROFILES.crisp;
  const maxDpr = isAndroidTabletDevice() ? base.maxDprTablet : base.maxDprPhone;
  return {
    ...base,
    maxDpr
  };
}

// Hệ số tỷ lệ pixel thực tế cho Canvas buffer: cssWidth * effectiveDpr (KHÔNG BAO GIỜ hạ dưới 1.0!)
export function getEffectiveCanvasScale(modeOverride = null) {
  if (typeof window === 'undefined') return 1;
  const rawDpr = Math.max(1, window.devicePixelRatio || 1);
  const prof = getPerfProfile(modeOverride);
  const clampedDpr = Math.min(rawDpr, prof.maxDpr || 1.5);
  return Number(Math.max(1, (prof.renderScale || 1) * clampedDpr).toFixed(3));
}

export function isLowOverheadPerfMode(modeOverride = null) {
  const mode = modeOverride || getPerfMode();
  return mode === 'crisp' || mode === 'eco30';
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
