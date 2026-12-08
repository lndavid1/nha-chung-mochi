// Kiến trúc nền PlayableDiningWing — Khu Mở Rộng Kinh Doanh Thực Thụ (Có Bàn, Bếp, Đầu Bếp, Phục Vụ & Khách Ăn Thật)
// Phase 1 (loc_0 Phố Cổ Kyoto): SẢNH BẾP NƯỚNG TEPPANYAKI (teppan_wing)

export const TEPPAN_WING_ID = 'teppan_wing';

export const TEPPAN_WING_CONFIG = {
  id: TEPPAN_WING_ID,
  locIdx: 0,
  name: 'Sảnh Bếp Nướng Teppanyaki',
  short: 'Sảnh Teppan',
  unlockCost: 85000,
  // Vị trí Cánh Tây-Bắc Zero-Overlap (cách Ao Koi, Chợ Phố Cổ, Nông Trại & Đường Nhựa >= 2.0 ô!)
  x0: -20.6,
  y0: -4.8,
  x1: -12.6,
  y1: 5.8,
  gx: -16.6,
  gy: 0.5,
  // Cửa vòm Noren đỏ son & hành lang lối đá nối thẳng xuống vỉa hè mặt tiền
  doorOut: { gx: -14.2, gy: 6.55 },
  doorIn: { gx: -14.2, gy: 5.15 },
  queueSlots: [
    { gx: -15.2, gy: 6.55 },
    { gx: -16.1, gy: 6.55 },
    { gx: -17.0, gy: 6.55 },
    { gx: -17.9, gy: 6.55 }
  ],
  // Quầy Bếp Gang Teppanyaki dọc tường hậu (y: -4.4..-2.6)
  kitchenArea: { x0: -20.0, y0: -4.3, x1: -13.2, y1: -2.6 },
  chefSpots: [
    { gx: -18.8, gy: -3.25 },
    { gx: -16.6, gy: -3.25 },
    { gx: -14.4, gy: -3.25 }
  ],
  pickupCounter: { gx: -16.6, gy: -2.15 },
  waiterIdleSpots: [
    { gx: -17.8, gy: -1.2 },
    { gx: -15.4, gy: -1.2 },
    { gx: -16.6, gy: 1.8 }
  ],
  // 6 Bàn Nướng Teppanyaki (2 hàng x 3 cột thông thoáng, khoảng cách >= 2.4 ô)
  tables: [
    { id: 't1', label: 'Bàn T1', gx: -19.0, gy: 0.5, unlockCost: 0 },
    { id: 't2', label: 'Bàn T2', gx: -16.6, gy: 0.5, unlockCost: 22000 },
    { id: 't3', label: 'Bàn T3', gx: -14.2, gy: 0.5, unlockCost: 55000 },
    { id: 't4', label: 'Bàn T4', gx: -19.0, gy: 3.3, unlockCost: 130000 },
    { id: 't5', label: 'Bàn T5', gx: -16.6, gy: 3.3, unlockCost: 280000 },
    { id: 't6', label: 'Bàn T6', gx: -14.2, gy: 3.3, unlockCost: 600000 }
  ],
  chefHireCosts: [0, 45000, 180000], // 1 -> 3 Đầu bếp nướng
  waiterHireCosts: [0, 38000, 150000], // 1 -> 3 Bồi bàn Teppan
  // 3 Món Đặc Sản Teppanyaki dùng nguyên liệu thật từ Kho Lạnh chung
  dishes: [
    {
      id: 'teppan_salmon',
      name: 'Cá Hồi Áp Chảo Bơ Tỏi',
      short: 'Cá Hồi Áp Chảo',
      unlockCost: 0,
      basePrice: 240,
      baseUpgradeCost: 3600,
      cookSec: 2.8,
      ingredients: { fish: 1, veggie: 1 },
      accent: '#FB923C'
    },
    {
      id: 'teppan_shrimp',
      name: 'Tôm Nướng Sốt Teriyaki',
      short: 'Tôm Teriyaki',
      unlockCost: 48000,
      basePrice: 420,
      baseUpgradeCost: 8500,
      cookSec: 3.2,
      ingredients: { fish: 1, seaweed: 1 },
      accent: '#EF4444'
    },
    {
      id: 'teppan_garlic_rice',
      name: 'Cơm Chiên Tỏi Bò Nhật',
      short: 'Cơm Tỏi Bò',
      unlockCost: 145000,
      basePrice: 680,
      baseUpgradeCost: 18000,
      cookSec: 3.6,
      ingredients: { rice: 1, veggie: 1 },
      accent: '#D97706'
    }
  ]
};

// 3 Lô Đất Quy Hoạch Sẵn Cho Phase 2, 3, 4 (Sắp mở — giữ bản đồ gọn đẹp & định hướng rõ ràng!)
export const FUTURE_WING_PLOTS = [
  {
    id: 'future_ramen',
    name: 'Quán Mì Ramen',
    subtitle: 'Sắp mở',
    x0: -6.2,
    y0: 23.4,
    x1: 2.0,
    y1: 28.4,
    gx: -2.1,
    gy: 25.9,
    accent: '#EF4444'
  },
  {
    id: 'future_tea',
    name: 'Vườn Trà Đạo',
    subtitle: 'Sắp mở',
    x0: 11.2,
    y0: -18.2,
    x1: 19.6,
    y1: -13.2,
    gx: 15.4,
    gy: -15.7,
    accent: '#16A34A'
  },
  {
    id: 'future_kaiseki',
    name: 'Sảnh Tiệc Kaiseki',
    subtitle: 'Sắp mở',
    x0: 36.2,
    y0: 6.2,
    x1: 43.2,
    y1: 12.8,
    gx: 39.7,
    gy: 9.5,
    accent: '#D97706'
  }
];

export function getTeppanDishById(id) {
  return TEPPAN_WING_CONFIG.dishes.find((d) => d.id === id) || TEPPAN_WING_CONFIG.dishes[0];
}

export function getTeppanTableUpgradeCost(level = 1) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv >= 50) return 0;
  return Math.round(4500 * Math.pow(1.34, lv - 1));
}

export function getTeppanTableTipMult(level = 1) {
  const lv = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  return Number((1 + (lv - 1) * 0.08).toFixed(2));
}

export function getTeppanChefHireCost(currentCount = 1) {
  return TEPPAN_WING_CONFIG.chefHireCosts[currentCount] || 0;
}

export function getTeppanWaiterHireCost(currentCount = 1) {
  return TEPPAN_WING_CONFIG.waiterHireCosts[currentCount] || 0;
}

export function getTeppanChefSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(14000 * Math.pow(1.48, Math.max(0, lv - 1)));
}

export function getTeppanWaiterSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(12000 * Math.pow(1.46, Math.max(0, lv - 1)));
}

export function getTeppanCookSec(dish, chefSpeedLv = 1) {
  const base = dish?.cookSec || 3.0;
  return Number(Math.max(0.85, base / (1 + (Math.max(1, chefSpeedLv) - 1) * 0.09)).toFixed(2));
}

export function getTeppanDishPrice(dish, lv = 1) {
  if (!dish) return 240;
  const n = Math.max(1, Math.min(100, Math.floor(Number(lv) || 1)));
  let mult = 1 + (n - 1) * 0.14;
  if (n >= 25) mult *= 1.65;
  if (n >= 50) mult *= 1.65;
  if (n >= 100) mult *= 1.65;
  return Math.round(dish.basePrice * mult);
}

export function getTeppanDishUpgradeCost(dish, lv = 1) {
  if (!dish || lv >= 100) return 0;
  return Math.round((dish.baseUpgradeCost || 3600) * Math.pow(1.24, Math.max(0, lv - 1)));
}

export function createInitialTeppanWing(isPreview = false) {
  const tables = {};
  TEPPAN_WING_CONFIG.tables.forEach((t, idx) => {
    tables[t.id] = {
      unlocked: isPreview ? idx < 4 : idx === 0,
      level: isPreview ? 5 : 1
    };
  });
  const dishes = {};
  TEPPAN_WING_CONFIG.dishes.forEach((d, idx) => {
    dishes[d.id] = {
      unlocked: isPreview ? idx < 2 : idx === 0,
      level: isPreview ? 10 : 1
    };
  });
  return {
    unlocked: Boolean(isPreview),
    tables,
    chefs: isPreview ? 2 : 1,
    chefSpeedLv: isPreview ? 5 : 1,
    waiters: isPreview ? 2 : 1,
    waiterSpeedLv: isPreview ? 5 : 1,
    dishes
  };
}

export function normalizeTeppanWing(raw, isPreview = false) {
  const base = createInitialTeppanWing(isPreview);
  if (!raw || typeof raw !== 'object' || isPreview) return base;
  const tables = {};
  TEPPAN_WING_CONFIG.tables.forEach((t, idx) => {
    const rt = raw.tables?.[t.id];
    tables[t.id] = {
      unlocked: idx === 0 ? true : Boolean(rt?.unlocked),
      level: Math.max(1, Math.min(50, Math.floor(Number(rt?.level || 1))))
    };
  });
  const dishes = {};
  TEPPAN_WING_CONFIG.dishes.forEach((d, idx) => {
    const rd = raw.dishes?.[d.id];
    dishes[d.id] = {
      unlocked: idx === 0 ? true : Boolean(rd?.unlocked),
      level: Math.max(1, Math.min(100, Math.floor(Number(rd?.level || 1))))
    };
  });
  return {
    unlocked: Boolean(raw.unlocked),
    tables,
    chefs: Math.max(1, Math.min(3, Math.floor(Number(raw.chefs || 1)))),
    chefSpeedLv: Math.max(1, Math.min(20, Math.floor(Number(raw.chefSpeedLv || 1)))),
    waiters: Math.max(1, Math.min(3, Math.floor(Number(raw.waiters || 1)))),
    waiterSpeedLv: Math.max(1, Math.min(20, Math.floor(Number(raw.waiterSpeedLv || 1)))),
    dishes
  };
}

export function createInitialWingsState(isPreview = false, locIdx = 0) {
  return {
    teppan_wing: createInitialTeppanWing(Boolean(isPreview && Number(locIdx) === 0))
  };
}

export function normalizeWingsState(raw, isPreview = false, locIdx = 0) {
  return {
    teppan_wing: normalizeTeppanWing(raw?.teppan_wing, Boolean(isPreview && Number(locIdx) === 0))
  };
}

export function getTeppanBakeSignature(wings) {
  const tw = wings?.teppan_wing;
  if (!tw || !tw.unlocked) return '0';
  let sig = '1:';
  for (let i = 0; i < TEPPAN_WING_CONFIG.tables.length; i++) {
    const t = TEPPAN_WING_CONFIG.tables[i];
    sig += tw.tables?.[t.id]?.unlocked ? '1' : '0';
  }
  return sig;
}

export function estimateTeppanIncomePerMin(wings) {
  const tw = wings?.teppan_wing;
  if (!tw || !tw.unlocked) return 0;
  let unlockedTables = 0;
  let tipSum = 0;
  TEPPAN_WING_CONFIG.tables.forEach((t) => {
    const st = tw.tables?.[t.id];
    if (st?.unlocked) {
      unlockedTables += 1;
      tipSum += getTeppanTableTipMult(st.level || 1);
    }
  });
  if (unlockedTables <= 0) return 0;
  const avgTip = tipSum / unlockedTables;
  let dishSum = 0;
  let dishCnt = 0;
  let avgCook = 3.0;
  let cookSum = 0;
  TEPPAN_WING_CONFIG.dishes.forEach((d) => {
    const st = tw.dishes?.[d.id];
    if (st?.unlocked) {
      dishSum += getTeppanDishPrice(d, st.level || 1);
      cookSum += getTeppanCookSec(d, tw.chefSpeedLv || 1);
      dishCnt += 1;
    }
  });
  const avgPrice = dishCnt > 0 ? dishSum / dishCnt : 240;
  avgCook = dishCnt > 0 ? cookSum / dishCnt : 2.8;
  const chefCapPerMin = (60 / Math.max(0.9, avgCook)) * (tw.chefs || 1);
  const tableCapPerMin = unlockedTables * (3.2 + (tw.waiterSpeedLv || 1) * 0.16) * Math.min(1.6, 0.75 + (tw.waiters || 1) * 0.35);
  const effectiveDishesPerMin = Math.min(chefCapPerMin, tableCapPerMin);
  return Math.round(effectiveDishesPerMin * avgPrice * avgTip);
}
