// Cấu hình Phase 3 "Tiệm Sushi Mochi": Quầy Băng Chuyền (Kaiten-zushi), Bếp Nóng & Phòng Ăn VIP Tatami

export const KAITEN_AREA = {
  x0: 10.4,
  y0: 3.4,
  x1: 13.7,
  y1: 7.8,
  gx: 12.05,
  gy: 5.6,
  unlockCost: 950,
  chefSpot: { gx: 12.05, gy: 5.55 },
  // Quỹ đạo ray băng chuyền hình chữ nhật bo góc (4 cạnh chạy vòng khép kín t ∈ [0, 1))
  trackX0: 11.15,
  trackY0: 4.15,
  trackX1: 12.95,
  trackY1: 7.05
};

// Tính tọa độ (gx, gy) trên ray băng chuyền khép kín từ t ∈ [0, 1)
export function getKaitenBeltPoint(t) {
  const norm = ((t % 1) + 1) % 1;
  const { trackX0, trackY0, trackX1, trackY1 } = KAITEN_AREA;
  const w = trackX1 - trackX0;
  const h = trackY1 - trackY0;
  const perim = 2 * (w + h);
  let d = norm * perim;

  if (d <= w) return { gx: trackX0 + d, gy: trackY0 };
  d -= w;
  if (d <= h) return { gx: trackX1, gy: trackY0 + d };
  d -= h;
  if (d <= w) return { gx: trackX1 - d, gy: trackY1 };
  d -= w;
  return { gx: trackX0, gy: trackY1 - d };
}

// 10 Ghế đẩu gỗ tròn dọc viền ngoài Quầy Băng Chuyền (gắn chính xác beltT để khách tự nhấc đĩa!)
export const KAITEN_SEATS = [
  { id: 'ks0', gx: 10.72, gy: 4.55, beltT: 0.94 },
  { id: 'ks1', gx: 10.72, gy: 5.35, beltT: 0.85 },
  { id: 'ks2', gx: 10.72, gy: 6.15, beltT: 0.77 },
  { id: 'ks3', gx: 10.72, gy: 6.95, beltT: 0.69 },
  { id: 'ks4', gx: 11.55, gy: 7.45, beltT: 0.61 },
  { id: 'ks5', gx: 12.55, gy: 7.45, beltT: 0.52 },
  { id: 'ks6', gx: 13.38, gy: 6.85, beltT: 0.43 },
  { id: 'ks7', gx: 13.38, gy: 6.05, beltT: 0.35 },
  { id: 'ks8', gx: 13.38, gy: 5.25, beltT: 0.27 },
  { id: 'ks9', gx: 13.38, gy: 4.45, beltT: 0.19 }
];

export const HOT_KITCHEN_AREA = {
  x0: 10.4,
  y0: 0.2,
  x1: 13.7,
  y1: 2.8,
  gx: 12.05,
  gy: 1.5,
  unlockCost: 1400,
  passSpot: { gx: 11.1, gy: 2.55 },
  chefSpots: [
    { gx: 11.1, gy: 1.15 },
    { gx: 12.1, gy: 1.15 },
    { gx: 13.05, gy: 1.15 }
  ]
};

export const VIP_ROOM_AREA = {
  x0: -2.6,
  y0: 3.3,
  x1: -0.1,
  y1: 7.9,
  gx: -1.35,
  gy: 5.6,
  unlockCost: 2200,
  doorSpot: { gx: 0.1, gy: 6.2 }
};

export const VIP_TABLES = [
  { id: 'vip1', name: 'Bàn VIP 1', gx: -1.85, gy: 4.2, unlockCost: 0 },
  { id: 'vip2', name: 'Bàn VIP 2', gx: -0.8, gy: 4.5, unlockCost: 0 },
  { id: 'vip3', name: 'Bàn VIP 3', gx: -1.85, gy: 6.2, unlockCost: 1800 },
  { id: 'vip4', name: 'Bàn VIP 4', gx: -0.8, gy: 6.5, unlockCost: 3400 }
];

// Công thức nâng cấp Quầy Băng Chuyền
export function getKaitenSeatCost(curSeats = 4) {
  if (curSeats >= 10) return 0;
  return Math.round(280 * Math.pow(1.48, Math.max(0, curSeats - 4)));
}

export function getKaitenBeltSpeedCost(lv = 1) {
  if (lv >= 15) return 0;
  return Math.round(180 * Math.pow(1.34, Math.max(0, lv - 1)));
}

export function getKaitenChefSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(210 * Math.pow(1.33, Math.max(0, lv - 1)));
}

export function getKaitenGoldPlateCost(lv = 0) {
  if (lv >= 10) return 0;
  return Math.round(320 * Math.pow(1.45, Math.max(0, lv)));
}

export function getKaitenBeltSpeed(lv = 1) {
  return 0.055 + (Math.max(1, lv) - 1) * 0.0065; // vòng/giây
}

export function getKaitenChefIntervalSec(lv = 1) {
  const t = Math.max(0, Math.min(1, (lv - 1) / 19));
  return Number((2.4 - t * 1.5).toFixed(2)); // 2.4s -> 0.9s
}

export function getKaitenGoldPlateChance(lv = 0) {
  return Math.min(0.3, Math.max(0, Number(lv) || 0) * 0.03); // 0% -> 30%
}

// Công thức nâng cấp Bếp Nóng
export function getHotChefHireCost(curChefs = 1) {
  if (curChefs >= 3) return 0;
  return Math.round(450 * Math.pow(2.4, Math.max(0, curChefs - 1)));
}

export function getHotKitchenSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(220 * Math.pow(1.34, Math.max(0, lv - 1)));
}

export function getHotCookDurationSec(lv = 1) {
  const t = Math.max(0, Math.min(1, (lv - 1) / 19));
  return Number((2.7 - t * 1.65).toFixed(2)); // 2.7s -> 1.05s
}

// Công thức nâng cấp Phòng VIP Tatami
export function getVipLuxuryMultiplier(lv = 1) {
  const t = Math.max(0, Math.min(1, (lv - 1) / 29));
  return Number((3.0 + t * 1.5).toFixed(2)); // x3.0 -> x4.5
}

export function getVipLuxuryCost(lv = 1) {
  if (lv >= 30) return 0;
  return Math.round(360 * Math.pow(1.32, Math.max(0, lv - 1)));
}

export function createInitialPhase3State(previewMode = null) {
  const isP3 = previewMode === 'phase3';
  return {
    kaiten: {
      unlocked: isP3,
      seats: isP3 ? 6 : 4,
      beltSpeedLv: isP3 ? 4 : 1,
      chefSpeedLv: isP3 ? 4 : 1,
      goldPlateLv: isP3 ? 4 : 0
    },
    hotKitchen: {
      unlocked: isP3,
      chefs: isP3 ? 2 : 1,
      speedLv: isP3 ? 3 : 1
    },
    vipRoom: {
      unlocked: isP3,
      tablesUnlocked: isP3 ? 2 : 2,
      luxuryLv: isP3 ? 3 : 1
    }
  };
}

export function normalizePhase3State(raw, previewMode = null) {
  const base = createInitialPhase3State(previewMode);
  if (!raw || typeof raw !== 'object' || previewMode) return base;

  const rk = raw.kaiten || {};
  const rh = raw.hotKitchen || {};
  const rv = raw.vipRoom || {};

  return {
    kaiten: {
      unlocked: Boolean(rk.unlocked),
      seats: Math.max(4, Math.min(10, Math.floor(Number(rk.seats || 4)))),
      beltSpeedLv: Math.max(1, Math.min(15, Math.floor(Number(rk.beltSpeedLv || 1)))),
      chefSpeedLv: Math.max(1, Math.min(20, Math.floor(Number(rk.chefSpeedLv || 1)))),
      goldPlateLv: Math.max(0, Math.min(10, Math.floor(Number(rk.goldPlateLv || 0))))
    },
    hotKitchen: {
      unlocked: Boolean(rh.unlocked),
      chefs: Math.max(1, Math.min(3, Math.floor(Number(rh.chefs || 1)))),
      speedLv: Math.max(1, Math.min(20, Math.floor(Number(rh.speedLv || 1))))
    },
    vipRoom: {
      unlocked: Boolean(rv.unlocked),
      tablesUnlocked: Math.max(2, Math.min(4, Math.floor(Number(rv.tablesUnlocked || 2)))),
      luxuryLv: Math.max(1, Math.min(30, Math.floor(Number(rv.luxuryLv || 1))))
    }
  };
}
