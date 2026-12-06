// Cấu hình chuẩn "Tiệm Sushi Mochi" (Sushi Empire Tycoon — Phase 1 & 2)
// Tọa độ Isometric 2:1 • 8 Bàn Ăn • 4 Món Sushi + Công Thức Nguyên Liệu • Bếp • Lễ Tân • Bãi Đỗ Xe • Nông Trại & Kho Lạnh
import {
  FARM_PLOTS,
  createInitialFarmState,
  createInitialColdStorage,
  normalizeFarmState,
  normalizeColdStorage,
  getPlotGrowDurationSec,
  getPlotYieldAmount
} from './sushiFarmConfig';

export const WORLD_W = 1480;
export const WORLD_H = 1020;
export const ORIGIN_X = 720;
export const ORIGIN_Y = 210;
export const TILE_W = 58;
export const TILE_H = 29;

export function isoToScreen(gx, gy) {
  return {
    x: ORIGIN_X + (gx - gy) * (TILE_W * 0.5),
    y: ORIGIN_Y + (gx + gy) * (TILE_H * 0.5)
  };
}

export function screenToIso(sx, sy) {
  const dx = (sx - ORIGIN_X) / (TILE_W * 0.5);
  const dy = (sy - ORIGIN_Y) / (TILE_H * 0.5);
  return {
    gx: (dx + dy) * 0.5,
    gy: (dy - dx) * 0.5
  };
}

export function getSushiPreviewMode() {
  if (typeof window === 'undefined') return null;
  try {
    const val = new URLSearchParams(window.location.search).get('sushiPreview');
    if (val === 'farm' || val === '1') return val;
    return null;
  } catch {
    return null;
  }
}

export function getSushiPreviewParam() {
  return Boolean(getSushiPreviewMode());
}

export function formatCash(val) {
  const n = Math.floor(Number(val) || 0);
  if (n >= 1000000) return `$${(n / 1000000).toFixed(2)}M`;
  if (n >= 10000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

// =========================================================================
// 1. 4 MÓN SUSHI KHỞI ĐẦU (PHASE 1–2 — Lv.1 -> Lv.50 & CÔNG THỨC NGUYÊN LIỆU)
// =========================================================================
export const SUSHI_DISHES = [
  {
    id: 'nigiri_salmon',
    name: 'Nigiri Cá Hồi',
    desc: 'Cơm giấm dẻo phủ lát cá hồi Na Uy béo ngậy.',
    unlockCost: 0,
    basePrice: 18,
    baseUpgradeCost: 35,
    color: '#FB7185',
    accent: '#FED7AA',
    ingredients: { rice: 1, fish: 1 }
  },
  {
    id: 'maki_cucumber',
    name: 'Maki Rong Biển',
    desc: 'Cuộn rong biển giòn nhân dưa leo & trứng cuộn vàng.',
    unlockCost: 140,
    basePrice: 32,
    baseUpgradeCost: 75,
    color: '#22C55E',
    accent: '#FEF08A',
    ingredients: { rice: 1, veggie: 1, seaweed: 1 }
  },
  {
    id: 'sashimi_shrimp',
    name: 'Sashimi Tôm Ngọt',
    desc: 'Tôm ngọt tươi rói xếp trên đá bào kèm lá tía tô.',
    unlockCost: 480,
    basePrice: 58,
    baseUpgradeCost: 160,
    color: '#F97316',
    accent: '#FFEDD5',
    ingredients: { fish: 2, veggie: 1 }
  },
  {
    id: 'matcha_tea',
    name: 'Trà Đạo Matcha',
    desc: 'Trà xanh Uji đánh bông mịn thanh mát hậu vị.',
    unlockCost: 1200,
    basePrice: 95,
    baseUpgradeCost: 320,
    color: '#84CC16',
    accent: '#ECFCCB',
    ingredients: { seaweed: 1 }
  }
];

export function getDishById(dishId) {
  return SUSHI_DISHES.find((d) => d.id === dishId) || SUSHI_DISHES[0];
}

// Kiểm tra kho lạnh có đủ nguyên liệu nấu 1 món (chỉ trừ loại nguyên liệu mà khu vườn tương ứng đã mở!)
export function checkDishIngredients(dishId, state) {
  const dish = getDishById(dishId);
  const req = dish.ingredients || {};
  const stock = state?.coldStorage?.stock || {};
  const plots = state?.farm?.plots || {};
  const missing = [];

  for (const ingId of Object.keys(req)) {
    const plotDef = FARM_PLOTS.find((p) => p.ingredientId === ingId);
    if (plotDef && !plots[plotDef.id]?.unlocked) continue;
    const need = req[ingId] || 1;
    if ((stock[ingId] ?? 0) < need) {
      missing.push(ingId);
    }
  }
  return { ok: missing.length === 0, missing };
}

export function getDishPrice(dishId, level = 1) {
  const def = SUSHI_DISHES.find((d) => d.id === dishId) || SUSHI_DISHES[0];
  const lv = Math.max(1, Math.min(50, Number(level) || 1));
  return Math.round(def.basePrice * (1 + (lv - 1) * 0.24));
}

export function getDishUpgradeCost(dishId, level = 1) {
  const def = SUSHI_DISHES.find((d) => d.id === dishId) || SUSHI_DISHES[0];
  if (level >= 50) return 0;
  return Math.round(def.baseUpgradeCost * Math.pow(1.26, Math.max(0, level - 1)));
}

// =========================================================================
// 2. 8 BÀN ĂN PHÒNG CHÍNH (Mở sẵn Bàn 1–2, Bàn 3–8 mua trực tiếp trên bản đồ)
// =========================================================================
export const SUSHI_TABLES = [
  { id: 't1', name: 'Bàn 1', gx: 1.8, gy: 3.3, unlockCost: 0, seats: 2 },
  { id: 't2', name: 'Bàn 2', gx: 4.1, gy: 3.3, unlockCost: 0, seats: 2 },
  { id: 't3', name: 'Bàn 3', gx: 6.4, gy: 3.3, unlockCost: 120, seats: 2 },
  { id: 't4', name: 'Bàn 4', gx: 8.6, gy: 3.6, unlockCost: 320, seats: 4 },
  { id: 't5', name: 'Bàn 5', gx: 1.8, gy: 5.3, unlockCost: 750, seats: 2 },
  { id: 't6', name: 'Bàn 6', gx: 4.1, gy: 5.3, unlockCost: 1500, seats: 4 },
  { id: 't7', name: 'Bàn 7', gx: 6.4, gy: 5.3, unlockCost: 3000, seats: 4 },
  { id: 't8', name: 'Bàn 8', gx: 8.6, gy: 5.6, unlockCost: 5800, seats: 4 }
];

export function getTableUpgradeCost(idx, level = 1) {
  if (level >= 50) return 0;
  const base = 40 + idx * 25;
  return Math.round(base * Math.pow(1.24, Math.max(0, level - 1)));
}

export function getTableTipMultiplier(level = 1) {
  const lv = Math.max(1, Math.min(50, Number(level) || 1));
  return Number((1 + (lv - 1) * 0.08).toFixed(2));
}

// =========================================================================
// 3. TỌA ĐỘ CÁC ĐIỂM VẬN HÀNH TRONG QUÁN & PHỐ
// =========================================================================
export const SUSHI_SPOTS = {
  entranceOut: { gx: 3.2, gy: 8.7 },
  entranceIn: { gx: 3.2, gy: 7.4 },
  receptionDesk: { gx: 2.3, gy: 6.8 },
  receptionWait: { gx: 3.5, gy: 6.9 },
  kitchenCenter: { gx: 7.5, gy: 1.2 },
  kitchenPass: { gx: 6.2, gy: 2.15 }, // Cửa ra đồ
  kitchenSink: { gx: 4.8, gy: 1.9 },  // Bồn rửa đĩa bẩn
  chefSpots: [
    { gx: 5.8, gy: 1.05 },
    { gx: 7.0, gy: 1.05 },
    { gx: 8.2, gy: 1.05 },
    { gx: 9.2, gy: 1.05 }
  ],
  waiterIdleSpots: [
    { gx: 4.9, gy: 2.5 },
    { gx: 5.7, gy: 2.5 },
    { gx: 6.5, gy: 2.5 },
    { gx: 7.3, gy: 2.5 },
    { gx: 5.3, gy: 4.3 },
    { gx: 7.4, gy: 4.3 }
  ],
  queuePoints: [
    { gx: 3.4, gy: 7.1 },
    { gx: 3.8, gy: 7.5 },
    { gx: 4.2, gy: 7.9 },
    { gx: 4.6, gy: 8.3 },
    { gx: 5.0, gy: 8.7 },
    { gx: 5.4, gy: 9.0 }
  ],
  // 10 ô đỗ xe phía dưới-trái mặt tiền
  parkingSlots: [
    { id: 0, gx: -4.2, gy: 9.6 },
    { id: 1, gx: -2.8, gy: 9.6 },
    { id: 2, gx: -1.4, gy: 9.6 },
    { id: 3, gx: 0.0, gy: 9.6 },
    { id: 4, gx: 1.4, gy: 9.6 },
    { id: 5, gx: -4.2, gy: 11.4 },
    { id: 6, gx: -2.8, gy: 11.4 },
    { id: 7, gx: -1.4, gy: 11.4 },
    { id: 8, gx: 0.0, gy: 11.4 },
    { id: 9, gx: 1.4, gy: 11.4 }
  ]
};

// =========================================================================
// 4. CÔNG THỨC NÂNG CẤP NHÂN SỰ, BẾP, LỄ TÂN & BÃI ĐỖ XE
// =========================================================================
export function getHireWaiterCost(curCount) {
  if (curCount >= 6) return 0;
  return Math.round(90 * Math.pow(2.35, Math.max(0, curCount - 1)));
}

export function getHireChefCost(curCount) {
  if (curCount >= 4) return 0;
  return Math.round(130 * Math.pow(2.55, Math.max(0, curCount - 1)));
}

export function getWaiterSpeedCost(lv) {
  if (lv >= 20) return 0;
  return Math.round(55 * Math.pow(1.32, Math.max(0, lv - 1)));
}

export function getWaiterCleanCost(lv) {
  if (lv >= 15) return 0;
  return Math.round(65 * Math.pow(1.34, Math.max(0, lv - 1)));
}

export function getKitchenSpeedCost(lv) {
  if (lv >= 20) return 0;
  return Math.round(70 * Math.pow(1.34, Math.max(0, lv - 1)));
}

export function getReceptionSpeedCost(lv) {
  if (lv >= 15) return 0;
  return Math.round(60 * Math.pow(1.33, Math.max(0, lv - 1)));
}

export function getReceptionQueueCost(curCap) {
  if (curCap >= 12) return 0;
  return Math.round(80 * Math.pow(1.45, Math.max(0, curCap - 4)));
}

export function getParkingSlotCost(curSlots) {
  if (curSlots >= 10) return 0;
  return Math.round(95 * Math.pow(1.62, Math.max(0, curSlots - 3)));
}

export function getParkingRateCost(lv) {
  if (lv >= 15) return 0;
  return Math.round(75 * Math.pow(1.35, Math.max(0, lv - 1)));
}

// Tốc độ thực tế của các bước 7-step loop
export function getCookDurationSec(kitchenSpeedLv = 1) {
  const t = Math.max(0, Math.min(1, (kitchenSpeedLv - 1) / 19));
  return Number((2.8 - t * 1.8).toFixed(2)); // 2.8s -> 1.0s
}

export function getReceptionDurationSec(recLv = 1) {
  const t = Math.max(0, Math.min(1, (recLv - 1) / 14));
  return Number((1.8 - t * 1.25).toFixed(2)); // 1.8s -> 0.55s
}

export function getWaiterMoveSpeed(speedLv = 1) {
  return 2.6 + (Math.max(1, speedLv) - 1) * 0.16; // tiles/sec
}

export function getWaiterCleanDurationSec(cleanLv = 1) {
  const t = Math.max(0, Math.min(1, (cleanLv - 1) / 14));
  return Number((1.4 - t * 0.9).toFixed(2)); // 1.4s -> 0.5s
}

// Ước tính doanh thu/phút để hiển thị HUD & tính thu nhập ngoại tuyến
export function estimateIncomePerMinute(state) {
  if (!state) return 0;
  const openTables = Object.values(state.tables || {}).filter((t) => t.unlocked);
  if (openTables.length === 0) return 0;
  const avgTip =
    openTables.reduce((s, t) => s + getTableTipMultiplier(t.level), 0) / openTables.length;

  const unlockedDishes = SUSHI_DISHES.filter((d) => state.kitchen?.dishes?.[d.id]?.unlocked);
  const avgDishPrice =
    unlockedDishes.length > 0
      ? unlockedDishes.reduce(
          (s, d) => s + getDishPrice(d.id, state.kitchen.dishes[d.id].level),
          0
        ) / unlockedDishes.length
      : 18;

  const chefThroughput =
    (state.staff?.chefs || 1) * (60 / Math.max(0.9, getCookDurationSec(state.kitchen?.speedLevel || 1)));
  const waiterThroughput = (state.staff?.waiters || 1) * (6.2 + (state.staff?.waiterSpeedLv || 1) * 0.45);
  const tableThroughput = openTables.length * 5.2;

  // Cân bằng năng lực cung ứng nông trại/phút (Phase 2)
  let farmThroughput = 999;
  if (state.farm?.plots) {
    let totalPerMin = 0;
    FARM_PLOTS.forEach((p) => {
      const ps = state.farm.plots[p.id];
      if (!ps?.unlocked) return;
      const dur = getPlotGrowDurationSec(p.id, ps.speedLv);
      const yld = getPlotYieldAmount(p.id, ps.yieldLv);
      totalPerMin += (60 / dur) * yld;
    });
    if (totalPerMin > 0) farmThroughput = totalPerMin * 0.72;
  }

  const effectiveDishesPerMin = Math.min(chefThroughput, waiterThroughput, tableThroughput, farmThroughput);

  return Math.max(12, Math.round(effectiveDishesPerMin * avgDishPrice * avgTip));
}

export function getReputationStars(state) {
  if (!state) return 1.0;
  const openTables = Object.values(state.tables || {}).filter((t) => t.unlocked).length;
  const openDishes = SUSHI_DISHES.filter((d) => state.kitchen?.dishes?.[d.id]?.unlocked).length;
  const staffScore = (state.staff?.waiters || 1) + (state.staff?.chefs || 1);
  const raw = 1.0 + (openTables - 2) * 0.28 + (openDishes - 1) * 0.42 + (staffScore - 2) * 0.18;
  return Number(Math.min(5.0, Math.max(1.0, raw)).toFixed(1));
}

// =========================================================================
// 5. KHỞI TẠO & CHUẨN HÓA DỮ LIỆU FIREBASE (TƯƠNG THÍCH NGƯỢC 100% PHASE 1 -> 2)
// =========================================================================
export function createInitialSushiState(previewMode = null, now = Date.now()) {
  const isPreview = Boolean(previewMode);
  const isFarmPreview = previewMode === 'farm';

  const tables = {};
  SUSHI_TABLES.forEach((t, idx) => {
    tables[t.id] = {
      unlocked: isPreview ? idx < 4 : idx < 2,
      level: isPreview && idx < 2 ? 3 : 1
    };
  });

  const dishes = {};
  SUSHI_DISHES.forEach((d, idx) => {
    dishes[d.id] = {
      unlocked: isFarmPreview ? idx < 4 : isPreview ? idx < 3 : idx === 0,
      level: isPreview && idx === 0 ? 3 : 1
    };
  });

  return {
    cash: isFarmPreview ? 6000 : isPreview ? 2500 : 120,
    totalEarned: isPreview ? 3200 : 0,
    dishesServed: isPreview ? 42 : 0,
    tables,
    kitchen: {
      speedLevel: isPreview ? 3 : 1,
      dishes
    },
    staff: {
      waiters: isPreview ? 3 : 1,
      chefs: isPreview ? 2 : 1,
      waiterSpeedLv: isPreview ? 3 : 1,
      waiterCleanLv: isPreview ? 2 : 1
    },
    reception: {
      speedLevel: isPreview ? 2 : 1,
      queueCapacity: isPreview ? 6 : 4
    },
    parking: {
      slots: isPreview ? 5 : 3,
      rateLevel: isPreview ? 2 : 1
    },
    farm: createInitialFarmState(previewMode),
    coldStorage: createInitialColdStorage(previewMode),
    lastSavedAt: now
  };
}

export function normalizeSushiState(raw, previewMode = null, now = Date.now()) {
  const mode = previewMode === true ? '1' : previewMode || null;
  const base = createInitialSushiState(mode, now);
  if (!raw || typeof raw !== 'object' || mode) return base;

  const tables = {};
  SUSHI_TABLES.forEach((t, idx) => {
    const rt = raw.tables?.[t.id];
    tables[t.id] = {
      unlocked: idx < 2 ? true : Boolean(rt?.unlocked),
      level: Math.max(1, Math.min(50, Math.floor(Number(rt?.level || 1))))
    };
  });

  const dishes = {};
  SUSHI_DISHES.forEach((d, idx) => {
    const rd = raw.kitchen?.dishes?.[d.id];
    dishes[d.id] = {
      unlocked: idx === 0 ? true : Boolean(rd?.unlocked),
      level: Math.max(1, Math.min(50, Math.floor(Number(rd?.level || 1))))
    };
  });

  return {
    cash: Math.max(0, Math.floor(Number(raw.cash ?? base.cash))),
    totalEarned: Math.max(0, Math.floor(Number(raw.totalEarned ?? 0))),
    dishesServed: Math.max(0, Math.floor(Number(raw.dishesServed ?? 0))),
    tables,
    kitchen: {
      speedLevel: Math.max(1, Math.min(20, Math.floor(Number(raw.kitchen?.speedLevel || 1)))),
      dishes
    },
    staff: {
      waiters: Math.max(1, Math.min(6, Math.floor(Number(raw.staff?.waiters || 1)))),
      chefs: Math.max(1, Math.min(4, Math.floor(Number(raw.staff?.chefs || 1)))),
      waiterSpeedLv: Math.max(1, Math.min(20, Math.floor(Number(raw.staff?.waiterSpeedLv || 1)))),
      waiterCleanLv: Math.max(1, Math.min(15, Math.floor(Number(raw.staff?.waiterCleanLv || 1))))
    },
    reception: {
      speedLevel: Math.max(1, Math.min(15, Math.floor(Number(raw.reception?.speedLevel || 1)))),
      queueCapacity: Math.max(4, Math.min(12, Math.floor(Number(raw.reception?.queueCapacity || 4))))
    },
    parking: {
      slots: Math.max(3, Math.min(10, Math.floor(Number(raw.parking?.slots || 3)))),
      rateLevel: Math.max(1, Math.min(15, Math.floor(Number(raw.parking?.rateLevel || 1))))
    },
    farm: normalizeFarmState(raw.farm, dishes, null),
    coldStorage: normalizeColdStorage(raw.coldStorage, null),
    lastSavedAt: Number(raw.lastSavedAt || now)
  };
}
