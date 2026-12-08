// Cấu hình Phase 3 "Tiệm Sushi Mochi": Quầy Băng Chuyền (Kaiten-zushi), Bếp Nóng & Phòng Ăn VIP Tatami

export const KAITEN_AREA = {
  x0: 12.2,
  y0: 4.2,
  x1: 18.9,
  y1: 12.3,
  gx: 15.55,
  gy: 8.25,
  unlockCost: 65000,
  doorSpot: { gx: 12.2, gy: 7.6 },
  chefSpot: { gx: 15.1, gy: 7.5 },
  // Quỹ đạo ray băng chuyền thu gọn nhẹ + nới rộng sàn Kaiten (+1.1 ô Đông & Nam) -> 14 ghế cách tường >= 0.88 ô!
  trackX0: 13.7,
  trackY0: 5.2,
  trackX1: 16.5,
  trackY1: 9.8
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

// 14 Ghế đẩu gỗ tròn phân bổ đều cả 3 cạnh ngoài Quầy Băng Chuyền (khoảng cách tối thiểu >= 0.95 ô, không chụm góc!)
export const KAITEN_SEATS = [
  // Cạnh trái (5 ghế, căn đều tăm tắp cách mép gỗ băng chuyền 0.62 ô & cách tường 0.68 ô!)
  { id: 'ks0', gx: 12.88, gy: 5.65, beltT: 0.94 },
  { id: 'ks1', gx: 12.88, gy: 6.58, beltT: 0.88 },
  { id: 'ks2', gx: 12.88, gy: 7.50, beltT: 0.82 },
  { id: 'ks3', gx: 12.88, gy: 8.42, beltT: 0.76 },
  { id: 'ks4', gx: 12.88, gy: 9.35, beltT: 0.70 },
  // Cạnh dưới (4 ghế, cách nhau 1.0 ô)
  { id: 'ks5', gx: 13.5, gy: 10.65, beltT: 0.64 },
  { id: 'ks6', gx: 14.5, gy: 10.65, beltT: 0.58 },
  { id: 'ks7', gx: 15.5, gy: 10.65, beltT: 0.52 },
  { id: 'ks8', gx: 16.5, gy: 10.65, beltT: 0.46 },
  // Cạnh phải (5 ghế, cách nhau 1.0 ô)
  { id: 'ks9', gx: 17.25, gy: 9.5, beltT: 0.40 },
  { id: 'ks10', gx: 17.25, gy: 8.5, beltT: 0.34 },
  { id: 'ks11', gx: 17.25, gy: 7.5, beltT: 0.28 },
  { id: 'ks12', gx: 17.25, gy: 6.5, beltT: 0.22 },
  { id: 'ks13', gx: 17.25, gy: 5.5, beltT: 0.16 }
];

export const HOT_KITCHEN_AREA = {
  x0: 12.2,
  y0: 0.0,
  x1: 17.8,
  y1: 3.8,
  gx: 15.0,
  gy: 1.9,
  unlockCost: 180000,
  passSpot: { gx: 13.4, gy: 3.35 },
  chefSpots: [
    { gx: 13.1, gy: 1.25 },
    { gx: 14.35, gy: 1.25 },
    { gx: 15.6, gy: 1.25 },
    { gx: 16.85, gy: 1.25 }
  ]
};

// Gian Phòng VIP Tatami riêng biệt cánh Tây nối bằng Hành Lang Gỗ Engawa (tách hoàn toàn khỏi Ao Cá Koi!)
export const VIP_BRIDGE_AREA = {
  x0: -1.8,
  y0: 4.9,
  x1: 0.0,
  y1: 6.7
};

export const VIP_ROOM_AREA = {
  x0: -6.4,
  y0: 1.8,
  x1: -1.8,
  y1: 8.8,
  gx: -4.1,
  gy: 5.3,
  unlockCost: 650000,
  doorSpot: { gx: -0.9, gy: 5.8 }
};

export const VIP_TABLES = [
  { id: 'vip1', name: 'Bàn VIP 1', gx: -5.0, gy: 3.45, unlockCost: 0 },
  { id: 'vip2', name: 'Bàn VIP 2', gx: -3.1, gy: 3.45, unlockCost: 0 },
  { id: 'vip3', name: 'Bàn VIP 3', gx: -5.0, gy: 5.55, unlockCost: 1400000 },
  { id: 'vip4', name: 'Bàn VIP 4', gx: -3.1, gy: 5.55, unlockCost: 2300000 },
  { id: 'vip5', name: 'Bàn VIP 5', gx: -5.0, gy: 7.55, unlockCost: 3600000 },
  { id: 'vip6', name: 'Bàn VIP 6', gx: -3.1, gy: 7.55, unlockCost: 5900000 }
];

// 6 Bàn sơn mài VIP nằm đúng trong 3 Chòi Tatami Sân Vườn cánh Đông của Phố Cổ (giãn ra xa Kaiten +1.7 ô!)
export const GARDEN_VIP_TABLES = [
  { id: 'vip1', name: 'Bàn VIP 1 (Chòi 1)', gx: 22.5, gy: 2.4, unlockCost: 0 },
  { id: 'vip2', name: 'Bàn VIP 2 (Chòi 1)', gx: 23.5, gy: 2.4, unlockCost: 0 },
  { id: 'vip3', name: 'Bàn VIP 3 (Chòi 2)', gx: 25.9, gy: 5.4, unlockCost: 1400000 },
  { id: 'vip4', name: 'Bàn VIP 4 (Chòi 2)', gx: 26.9, gy: 5.4, unlockCost: 2300000 },
  { id: 'vip5', name: 'Bàn VIP 5 (Chòi 3)', gx: 22.5, gy: 8.4, unlockCost: 3600000 },
  { id: 'vip6', name: 'Bàn VIP 6 (Chòi 3)', gx: 23.5, gy: 8.4, unlockCost: 5900000 }
];

export function getVipTablesForLocation(locIdx = 0) {
  if (Number(locIdx) === 1) {
    return GARDEN_VIP_TABLES.map((t, i) => ({
      ...t,
      name: `Bàn VIP ${i + 1} (Giàn Pergola ${Math.floor(i / 2) + 1})`
    }));
  }
  return Number(locIdx) === 0 ? GARDEN_VIP_TABLES : VIP_TABLES;
}

// Công thức nâng cấp Quầy Băng Chuyền (tối đa 14 ghế)
export function getKaitenSeatCost(curSeats = 4) {
  if (curSeats >= 14) return 0;
  return Math.round(18000 * Math.pow(1.65, Math.max(0, curSeats - 4)));
}

export function getKaitenBeltSpeedCost(lv = 1) {
  if (lv >= 15) return 0;
  return Math.round(540 * Math.pow(1.44, Math.max(0, lv - 1)));
}

export function getKaitenChefSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(630 * Math.pow(1.45, Math.max(0, lv - 1)));
}

export function getKaitenGoldPlateCost(lv = 0) {
  if (lv >= 10) return 0;
  return Math.round(1200 * Math.pow(1.52, Math.max(0, lv)));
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

// Công thức nâng cấp Bếp Nóng (tối đa 4 đầu bếp nóng)
const HOT_CHEF_LADDER = [60000, 240000, 950000];
export function getHotChefHireCost(curChefs = 1) {
  if (curChefs >= 4) return 0;
  const idx = Math.max(0, Math.min(HOT_CHEF_LADDER.length - 1, curChefs - 1));
  return HOT_CHEF_LADDER[idx];
}

export function getHotKitchenSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(750 * Math.pow(1.46, Math.max(0, lv - 1)));
}

export function getHotCookDurationSec(lv = 1) {
  const t = Math.max(0, Math.min(1, (lv - 1) / 19));
  return Number((2.7 - t * 1.65).toFixed(2)); // 2.7s -> 1.05s
}

// Công thức nâng cấp Phòng VIP Tatami (cân bằng chống lạm phát: x2.2 -> x3.5)
export function getVipLuxuryMultiplier(lv = 1) {
  const t = Math.max(0, Math.min(1, (lv - 1) / 29));
  return Number((2.2 + t * 1.3).toFixed(2)); // x2.2 -> x3.5
}

export function getVipLuxuryCost(lv = 1) {
  if (lv >= 30) return 0;
  return Math.round(18000 * Math.pow(1.65, Math.max(0, lv - 1)));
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
      seats: Math.max(4, Math.min(14, Math.floor(Number(rk.seats || 4)))),
      beltSpeedLv: Math.max(1, Math.min(15, Math.floor(Number(rk.beltSpeedLv || 1)))),
      chefSpeedLv: Math.max(1, Math.min(20, Math.floor(Number(rk.chefSpeedLv || 1)))),
      goldPlateLv: Math.max(0, Math.min(10, Math.floor(Number(rk.goldPlateLv || 0))))
    },
    hotKitchen: {
      unlocked: Boolean(rh.unlocked),
      chefs: Math.max(1, Math.min(4, Math.floor(Number(rh.chefs || 1)))),
      speedLv: Math.max(1, Math.min(20, Math.floor(Number(rh.speedLv || 1))))
    },
    vipRoom: {
      unlocked: Boolean(rv.unlocked),
      tablesUnlocked: Math.max(2, Math.min(6, Math.floor(Number(rv.tablesUnlocked || 2)))),
      luxuryLv: Math.max(1, Math.min(30, Math.floor(Number(rv.luxuryLv || 1))))
    }
  };
}
