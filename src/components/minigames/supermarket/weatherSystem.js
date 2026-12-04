// Hệ thống Chu Kỳ Thời Tiết Đồng Bộ 0 Đồng (Deterministic Time-Bucket) & Sóng Nhu Cầu Thị Trường
// - 4 trạng thái: sunny (Nắng Đẹp), rain (Mưa Rào), breeze (Gió Thu), rainbow (Cầu Vồng Sau Mưa)
// - Khung 10 phút xác định từ (roomId + bucket) -> 2 máy luôn khớp 100% không tốn lượt ghi Firebase!
// - Hỗ trợ Override Firebase (Búp Bê Cầu Nắng) & URL ?weatherPreview=sunny|rain|breeze|rainbow

export const WEATHER_BUCKET_MS = 10 * 60 * 1000; // 10 phút / khung thời tiết
export const RAINBOW_DURATION_MS = 4 * 60 * 1000; // Cầu vồng kéo dài 4 phút
export const TERU_COOLDOWN_MS = 15 * 60 * 1000; // Hồi chiêu Búp Bê Cầu Nắng 15 phút

export const WEATHER_META = {
  sunny: {
    id: 'sunny',
    name: 'Nắng Đẹp Trong Xanh',
    shortName: 'Nắng',
    pillBg: '#FFF8D6',
    pillBorder: '#E5A93B',
    pillText: '#7C4A03',
    bannerBg: 'linear-gradient(135deg, #FFF7CC 0%, #FFE29A 100%)',
    effectSummary: '+25% lưu lượng xe vào bãi đỗ • 3 gian hàng x2.0 doanh thu',
    demandMult: 2.0,
    boostedDepts: ['cafe', 'produce', 'bakery'],
    allDeptsBoosted: false,
    carFlowMult: 1.25,
    outdoorWalkMult: 1.0,
    globalWalkMult: 1.0,
    tipMult: 1.0,
    badgeLabel: 'HOT x2'
  },
  rain: {
    id: 'rain',
    name: 'Mưa Rào Mát Mẻ',
    shortName: 'Mưa',
    pillBg: '#E0F2FE',
    pillBorder: '#0284C7',
    pillText: '#075985',
    bannerBg: 'linear-gradient(135deg, #DBEAFE 0%, #93C5FD 100%)',
    effectSummary: 'Khách ngoài trời bung ô 2D (-12% đi bộ) • 4 gian hàng x2.5 doanh thu',
    demandMult: 2.5,
    boostedDepts: ['cafe', 'bookstore', 'bakery', 'fashion'],
    allDeptsBoosted: false,
    carFlowMult: 1.0,
    outdoorWalkMult: 0.88,
    globalWalkMult: 1.0,
    tipMult: 1.0,
    badgeLabel: 'HOT x2.5'
  },
  breeze: {
    id: 'breeze',
    name: 'Gió Mùa Lá Bay',
    shortName: 'Gió Thu',
    pillBg: '#FFEDD5',
    pillBorder: '#EA580C',
    pillText: '#9A3412',
    bannerBg: 'linear-gradient(135deg, #FFEDD5 0%, #FDBA74 100%)',
    effectSummary: '+12% tốc độ đi bộ toàn siêu thị • 4 gian hàng x2.5 doanh thu',
    demandMult: 2.5,
    boostedDepts: ['perfume', 'petshop', 'toystore', 'meat'],
    allDeptsBoosted: false,
    carFlowMult: 1.0,
    outdoorWalkMult: 1.0,
    globalWalkMult: 1.12,
    tipMult: 1.0,
    badgeLabel: 'HOT x2.5'
  },
  rainbow: {
    id: 'rainbow',
    name: 'Cầu Vồng Sau Mưa',
    shortName: 'Cầu Vồng',
    pillBg: '#FDF2F8',
    pillBorder: '#EC4899',
    pillText: '#9D174D',
    bannerBg: 'linear-gradient(135deg, #FEF08A 0%, #FBCFE8 50%, #BAE6FD 100%)',
    effectSummary: 'TOÀN BỘ 12 gian hàng x2.0 doanh thu + 50% tiền tip Thu Ngân!',
    demandMult: 2.0,
    boostedDepts: [],
    allDeptsBoosted: true,
    carFlowMult: 1.15,
    outdoorWalkMult: 1.0,
    globalWalkMult: 1.08,
    tipMult: 1.5,
    badgeLabel: '★ x2'
  }
};

const VALID_WEATHERS = new Set(['sunny', 'rain', 'breeze', 'rainbow']);

// Đọc tham số kiểm thử URL ?weatherPreview=sunny|rain|breeze|rainbow
export function getWeatherPreviewOverride() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = new URLSearchParams(window.location.search).get('weatherPreview');
    if (raw && VALID_WEATHERS.has(raw)) return raw;
  } catch {
    // ignore
  }
  return null;
}

// Hàm băm xác định siêu nhẹ từ (roomId + bucket) -> số thực [0, 1)
function hashBucket(roomId, bucket, salt = 0) {
  const str = `${roomId || 'mochi'}_${bucket}_${salt}`;
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function getBaseBucketWeather(roomId, bucket) {
  const r = hashBucket(roomId, bucket, 1);
  if (r < 0.42) return 'sunny';
  if (r < 0.72) return 'rain';
  return 'breeze';
}

// Xác định thời tiết tự nhiên cho một khung bucket (có quy luật 45% Cầu Vồng 4 phút sau khung Mưa!)
function getNaturalBucketInfo(roomId, bucket, elapsedInBucketMs = 0) {
  const prevBase = getBaseBucketWeather(roomId, bucket - 1);
  if (prevBase === 'rain' && hashBucket(roomId, bucket, 7) < 0.45) {
    if (elapsedInBucketMs < RAINBOW_DURATION_MS) {
      return {
        type: 'rainbow',
        remainingSec: Math.max(1, Math.ceil((RAINBOW_DURATION_MS - elapsedInBucketMs) / 1000))
      };
    }
    return {
      type: 'sunny',
      remainingSec: Math.max(1, Math.ceil((WEATHER_BUCKET_MS - elapsedInBucketMs) / 1000))
    };
  }
  return {
    type: getBaseBucketWeather(roomId, bucket),
    remainingSec: Math.max(1, Math.ceil((WEATHER_BUCKET_MS - elapsedInBucketMs) / 1000))
  };
}

// Tính thời tiết hiện tại + thời gian còn lại + dự báo 2 khung kế tiếp
export function getCurrentWeatherSnapshot(roomId, weatherOverride = null, nowMs = Date.now()) {
  const preview = getWeatherPreviewOverride();
  const bucket = Math.floor(nowMs / WEATHER_BUCKET_MS);
  const elapsed = nowMs - bucket * WEATHER_BUCKET_MS;

  const forecast = [
    getNaturalBucketInfo(roomId, bucket + 1, 0).type,
    getNaturalBucketInfo(roomId, bucket + 2, 0).type
  ];

  if (preview) {
    return {
      type: preview,
      meta: WEATHER_META[preview],
      remainingSec: 240,
      isOverride: true,
      triggeredBy: null,
      forecast
    };
  }

  if (
    weatherOverride &&
    VALID_WEATHERS.has(weatherOverride.type) &&
    Number(weatherOverride.expiresAt || 0) > nowMs
  ) {
    return {
      type: weatherOverride.type,
      meta: WEATHER_META[weatherOverride.type],
      remainingSec: Math.max(1, Math.ceil((weatherOverride.expiresAt - nowMs) / 1000)),
      isOverride: true,
      triggeredBy: weatherOverride.triggeredBy || null,
      forecast
    };
  }

  const natural = getNaturalBucketInfo(roomId, bucket, elapsed);
  return {
    type: natural.type,
    meta: WEATHER_META[natural.type],
    remainingSec: natural.remainingSec,
    isOverride: false,
    triggeredBy: null,
    forecast
  };
}

// Hệ số tăng nhu cầu gian hàng theo thời tiết hiện tại (1.0 | 2.0 | 2.5)
export function getDeptWeatherMultiplier(deptId, weatherType) {
  const meta = WEATHER_META[weatherType];
  if (!meta) return 1;
  if (meta.allDeptsBoosted) return meta.demandMult;
  if (meta.boostedDepts.includes(deptId)) return meta.demandMult;
  return 1;
}

export function formatCountdownMmSs(totalSec) {
  const s = Math.max(0, Math.floor(totalSec || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
