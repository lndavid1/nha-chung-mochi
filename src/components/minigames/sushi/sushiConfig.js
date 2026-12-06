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
import {
  createInitialPhase3State,
  normalizePhase3State,
  getKaitenChefIntervalSec,
  getKaitenGoldPlateChance,
  getHotCookDurationSec,
  getVipLuxuryMultiplier
} from './sushiPhase3Config';
import {
  createInitialPhase4State,
  normalizePhase4State,
  getTakeawayPackSec
} from './sushiBusinessConfig';
import { SUSHI_LOCATIONS, getLocationByIndex } from './sushiLocationsConfig';
import { getResearchBuffs } from './sushiResearchConfig';

export const WORLD_W = 1660;
export const WORLD_H = 1040;
export const ORIGIN_X = 760;
export const ORIGIN_Y = 215;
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
    if (val === 'palace' || val === 'phase5' || val === 'phase4' || val === 'phase3' || val === 'farm' || val === '1') return val;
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
  if (n >= 1000000000) return `$${(n / 1000000000).toFixed(2)}B`;
  if (n >= 1000000) return `$${(n / 1000000).toFixed(2)}M`;
  if (n >= 10000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

// =========================================================================
// 1. THỰC ĐƠN 12 MÓN NHẬT (3 NHÓM — Lv.1 -> Lv.100, MỐC SAO x2 TẠI Lv.25 / 50 / 100)
// =========================================================================
export const SUSHI_DISH_GROUPS = [
  { id: 'sushi', name: 'Bếp Sushi & Băng Chuyền' },
  { id: 'hot', name: 'Bếp Nóng Nhật Bản' },
  { id: 'tea', name: 'Quầy Trà Đạo & Tráng Miệng' }
];

export const SUSHI_DISHES = [
  // Nhóm 1: Bếp Sushi & Băng Chuyền (5 món)
  {
    id: 'nigiri_salmon',
    group: 'sushi',
    plateTier: 'blue',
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
    group: 'sushi',
    plateTier: 'blue',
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
    group: 'sushi',
    plateTier: 'red',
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
    id: 'nigiri_otoro',
    group: 'sushi',
    plateTier: 'red',
    name: 'Nigiri Cá Ngừ Otoro',
    desc: 'Phần bụng cá ngừ vây xanh vân mỡ cẩm thạch tan chảy.',
    unlockCost: 1100,
    basePrice: 92,
    baseUpgradeCost: 260,
    color: '#F43F5E',
    accent: '#FFE4E6',
    ingredients: { rice: 1, fish: 2 }
  },
  {
    id: 'temaki_ikura',
    group: 'sushi',
    plateTier: 'red',
    name: 'Temaki Trứng Cá Hồi',
    desc: 'Cuộn tay rong biển giòn đầy ắp trứng cá hồi Ikura óng ánh.',
    unlockCost: 2200,
    basePrice: 138,
    baseUpgradeCost: 410,
    color: '#EA580C',
    accent: '#FDBA74',
    ingredients: { rice: 1, fish: 2, seaweed: 1 }
  },

  // Nhóm 2: Bếp Nóng Nhật Bản (4 món — yêu cầu xây Bếp Nóng)
  {
    id: 'ramen_tonkotsu',
    group: 'hot',
    plateTier: 'red',
    name: 'Mì Ramen Tonkotsu',
    desc: 'Nước dùng hầm xương béo, trứng lòng đào, thịt Chashu & rong biển.',
    unlockCost: 1600,
    basePrice: 115,
    baseUpgradeCost: 340,
    color: '#F59E0B',
    accent: '#FEF3C7',
    ingredients: { rice: 1, veggie: 1, seaweed: 1 }
  },
  {
    id: 'tempura_ebi',
    group: 'hot',
    plateTier: 'red',
    name: 'Tôm Tempura Giòn',
    desc: '2 con tôm sú chiên bột Tempura vàng rộm trên khay lưới tre.',
    unlockCost: 2600,
    basePrice: 160,
    baseUpgradeCost: 480,
    color: '#EAB308',
    accent: '#FEF9C3',
    ingredients: { fish: 2, veggie: 1 }
  },
  {
    id: 'gyoza_pan',
    group: 'hot',
    plateTier: 'red',
    name: 'Bánh Gyoza Áp Chảo',
    desc: '3 chiếc há cảo Nhật áp chảo cánh vàng giòn rụm.',
    unlockCost: 3800,
    basePrice: 210,
    baseUpgradeCost: 640,
    color: '#D97706',
    accent: '#FFEDD5',
    ingredients: { rice: 1, veggie: 2 }
  },
  {
    id: 'unagi_don',
    group: 'hot',
    plateTier: 'gold',
    name: 'Cơm Lươn Unagi Don',
    desc: 'Hộp sơn mài đen đỏ, lươn nướng than phủ sốt Kabayaki bóng mượt.',
    unlockCost: 6200,
    basePrice: 310,
    baseUpgradeCost: 920,
    color: '#B45309',
    accent: '#FDE68A',
    ingredients: { rice: 2, fish: 2, seaweed: 1 }
  },

  // Nhóm 3: Quầy Trà Đạo & Tráng Miệng (3 món)
  {
    id: 'matcha_tea',
    group: 'tea',
    plateTier: 'blue',
    name: 'Trà Đạo Matcha',
    desc: 'Trà xanh Uji đánh bông mịn thanh mát hậu vị.',
    unlockCost: 850,
    basePrice: 74,
    baseUpgradeCost: 210,
    color: '#84CC16',
    accent: '#ECFCCB',
    ingredients: { seaweed: 1 }
  },
  {
    id: 'sakura_mochi',
    group: 'tea',
    plateTier: 'red',
    name: 'Bánh Mochi Anh Đào',
    desc: 'Bánh gạo hồng pastel nhân đậu đỏ bọc lá anh đào muối thơm.',
    unlockCost: 1900,
    basePrice: 128,
    baseUpgradeCost: 370,
    color: '#F472B6',
    accent: '#FCE7F3',
    ingredients: { rice: 1, veggie: 1 }
  },
  {
    id: 'cold_sake',
    group: 'tea',
    plateTier: 'gold',
    name: 'Rượu Sake Gốm Lạnh',
    desc: 'Bình Tokkuri gốm thủ công kèm 2 chén Sake ướp lạnh thượng hạng.',
    unlockCost: 4500,
    basePrice: 245,
    baseUpgradeCost: 720,
    color: '#38BDF8',
    accent: '#E0F2FE',
    ingredients: { rice: 2, seaweed: 1 }
  }
];

export function getDishStarCount(level = 1) {
  if (level >= 100) return 3;
  if (level >= 50) return 2;
  if (level >= 25) return 1;
  return 0;
}

export function getDishNextMilestone(level = 1) {
  if (level < 25) return 25;
  if (level < 50) return 50;
  return 100;
}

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
  const lv = Math.max(1, Math.min(100, Number(level) || 1));
  const stars = getDishStarCount(lv);
  const starMult = Math.pow(2, stars); // Mốc Lv.25 (x2), Lv.50 (x4), Lv.100 (x8)!
  return Math.round(def.basePrice * (1 + (lv - 1) * 0.18) * starMult);
}

export function getDishUpgradeCost(dishId, level = 1) {
  const def = SUSHI_DISHES.find((d) => d.id === dishId) || SUSHI_DISHES[0];
  if (level >= 100) return 0;
  return Math.round(def.baseUpgradeCost * Math.pow(1.19, Math.max(0, level - 1)));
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

// Ước tính doanh thu/phút cho 1 nhà hàng cụ thể (đã nhân hệ số địa điểm & Nghiên Cứu Vĩnh Viễn!)
export function estimateLocationIncomePerMinute(locState, locIndex = 0, research = {}) {
  if (!locState) return 0;
  const loc = getLocationByIndex(locIndex);
  const rb = getResearchBuffs(research);
  const openTables = Object.values(locState.tables || {}).filter((t) => t.unlocked);
  if (openTables.length === 0) return 0;
  const avgTip =
    (openTables.reduce((s, t) => s + getTableTipMultiplier(t.level), 0) / openTables.length) * rb.tipMult;

  const unlockedDishes = SUSHI_DISHES.filter((d) => locState.kitchen?.dishes?.[d.id]?.unlocked);
  const avgDishPrice =
    (unlockedDishes.length > 0
      ? unlockedDishes.reduce(
          (s, d) => s + getDishPrice(d.id, locState.kitchen.dishes[d.id].level),
          0
        ) / unlockedDishes.length
      : 18) * rb.priceMult;

  const chefThroughput =
    (locState.staff?.chefs || 1) * (60 / Math.max(0.6, getCookDurationSec(locState.kitchen?.speedLevel || 1) / rb.cookSpeedMult));
  const waiterThroughput = (locState.staff?.waiters || 1) * (6.2 + (locState.staff?.waiterSpeedLv || 1) * 0.45) * rb.staffSpeedMult;
  const tableThroughput = openTables.length * 5.2;

  let farmThroughput = 999;
  if (locState.farm?.plots) {
    let totalPerMin = 0;
    FARM_PLOTS.forEach((p) => {
      const ps = locState.farm.plots[p.id];
      if (!ps?.unlocked) return;
      const dur = getPlotGrowDurationSec(p.id, ps.speedLv);
      const yld = getPlotYieldAmount(p.id, ps.yieldLv) * rb.farmYieldMult;
      totalPerMin += (60 / dur) * yld;
    });
    if (totalPerMin > 0) farmThroughput = totalPerMin * 0.78;
  }

  const effectiveDishesPerMin = Math.min(chefThroughput, waiterThroughput, tableThroughput, farmThroughput);
  let totalIncome = Math.max(12, Math.round(effectiveDishesPerMin * avgDishPrice * avgTip));

  if (locState.kaiten?.unlocked) {
    const kDishesPerMin = Math.min(
      (locState.kaiten.seats || 4) * 4.5,
      60 / Math.max(0.6, getKaitenChefIntervalSec(locState.kaiten.chefSpeedLv || 1) / rb.cookSpeedMult)
    );
    const goldBoost = 1 + getKaitenGoldPlateChance(locState.kaiten.goldPlateLv || 0) * 1.5;
    const kaitenSpec = loc.specialtyKind === 'kaiten_delivery' ? 1.45 : 1.0;
    totalIncome += Math.round(kDishesPerMin * avgDishPrice * 0.85 * goldBoost * kaitenSpec);
  }
  if (locState.hotKitchen?.unlocked) {
    const hotDishesPerMin =
      (locState.hotKitchen.chefs || 1) * (60 / Math.max(0.7, getHotCookDurationSec(locState.hotKitchen.speedLv || 1) / rb.cookSpeedMult));
    const hotSpec = loc.specialtyKind === 'hot_tea' ? 1.35 : 1.0;
    totalIncome += Math.round(hotDishesPerMin * avgDishPrice * 0.45 * hotSpec);
  }
  if (locState.vipRoom?.unlocked) {
    const vipMult = getVipLuxuryMultiplier(locState.vipRoom.luxuryLv || 1) * rb.tipMult;
    const vipDishesPerMin = (locState.vipRoom.tablesUnlocked || 2) * 2.2;
    const vipSpec = loc.specialtyKind === 'vip_all' ? 1.5 : 1.0;
    totalIncome += Math.round(vipDishesPerMin * avgDishPrice * vipMult * vipSpec);
  }
  if (locState.takeaway?.unlocked) {
    const packPerMin = 60 / Math.max(0.6, getTakeawayPackSec(locState.takeaway.speedLv || 1));
    const twSpec = loc.specialtyKind === 'kaiten_delivery' ? 1.45 : 1.0;
    totalIncome += Math.round(packPerMin * 0.45 * avgDishPrice * twSpec);
  }

  const allSpec = loc.specialtyKind === 'vip_all' ? 1.35 : loc.specialtyKind === 'farm_sushi' ? 1.25 : 1.0;
  return Math.round(totalIncome * loc.incomeMult * allSpec);
}

// Tính tổng doanh thu toàn Đế Chế = Quán đang xem + 60% thu nhập nền từ các quán đã mở khác!
export function estimateEmpireIncome(state) {
  if (!state) return { activePerMin: 0, bgPerMin: 0, totalPerMin: 0 };
  const curIdx = state.currentLocation || 0;
  const research = state.research || {};
  const activePerMin = estimateLocationIncomePerMinute(state, curIdx, research);

  let bgPerMin = 0;
  const unlocked = Array.isArray(state.unlockedLocations) ? state.unlockedLocations : [0];
  unlocked.forEach((idx) => {
    if (idx === curIdx) return;
    const locSnap = state.locationsData?.[idx];
    if (locSnap) {
      bgPerMin += Math.round(estimateLocationIncomePerMinute(locSnap, idx, research) * 0.6);
    }
  });
  return { activePerMin, bgPerMin, totalPerMin: activePerMin + bgPerMin };
}

export function estimateIncomePerMinute(state) {
  return estimateEmpireIncome(state).totalPerMin;
}

// Tính tổng Sao Danh Tiếng tích lũy toàn đế chế (dùng để mở khóa 5 Nhà Hàng: 25★, 65★, 130★, 220★!)
export function getReputationStars(state) {
  if (!state) return 1;
  if (state.reputationOverride) return state.reputationOverride;
  const unlocked = Array.isArray(state.unlockedLocations) ? state.unlockedLocations : [0];
  let total = 0;
  unlocked.forEach((idx) => {
    const locObj = idx === (state.currentLocation || 0) ? state : state.locationsData?.[idx];
    if (!locObj) return;
    const openTables = Object.values(locObj.tables || {}).filter((t) => t.unlocked).length;
    const openDishes = SUSHI_DISHES.filter((d) => locObj.kitchen?.dishes?.[d.id]?.unlocked).length;
    const staffScore = (locObj.staff?.waiters || 1) + (locObj.staff?.chefs || 1);
    const p3Bonus =
      (locObj.kaiten?.unlocked ? 5 : 0) +
      (locObj.hotKitchen?.unlocked ? 5 : 0) +
      (locObj.vipRoom?.unlocked ? 8 : 0) +
      (locObj.takeaway?.unlocked ? 4 : 0);
    total += openTables * 2 + openDishes * 2 + staffScore + p3Bonus;
  });
  total += (state.missions?.completedCount || 0) * 2 + (state.stats?.criticFiveStars || 0) * 5;
  return Math.max(1, Math.round(total));
}

// =========================================================================
// 5. KHỞI TẠO & CHUẨN HÓA DỮ LIỆU FIREBASE (TƯƠNG THÍCH NGƯỢC 100% PHASE 1 -> 2)
// =========================================================================
// Trích xuất snapshot riêng của 1 nhà hàng (để lưu vào locationsData[locIdx])
export function extractLocationSnapshot(s) {
  return {
    tables: s.tables,
    kitchen: s.kitchen,
    staff: s.staff,
    reception: s.reception,
    parking: s.parking,
    farm: s.farm,
    coldStorage: s.coldStorage,
    kaiten: s.kaiten,
    hotKitchen: s.hotKitchen,
    vipRoom: s.vipRoom,
    takeaway: s.takeaway,
    delivery: s.delivery,
    marketing: s.marketing,
    managers: s.managers
  };
}

export function createFreshLocationSnapshot(isFullDemo = false) {
  const tables = {};
  SUSHI_TABLES.forEach((t, idx) => {
    tables[t.id] = { unlocked: isFullDemo ? idx < 5 : idx < 2, level: isFullDemo ? 4 : 1 };
  });
  const dishes = {};
  SUSHI_DISHES.forEach((d, idx) => {
    dishes[d.id] = { unlocked: isFullDemo ? idx < 10 : idx === 0, level: isFullDemo ? 8 : 1 };
  });
  const p3 = createInitialPhase3State(isFullDemo ? 'phase3' : null);
  const p4 = createInitialPhase4State(isFullDemo ? 'phase4' : null);
  return {
    tables,
    kitchen: { speedLevel: isFullDemo ? 6 : 1, dishes },
    staff: {
      waiters: isFullDemo ? 4 : 1,
      chefs: isFullDemo ? 2 : 1,
      waiterSpeedLv: isFullDemo ? 5 : 1,
      waiterCleanLv: isFullDemo ? 4 : 1
    },
    reception: { speedLevel: isFullDemo ? 4 : 1, queueCapacity: isFullDemo ? 8 : 4 },
    parking: { slots: isFullDemo ? 7 : 3, rateLevel: isFullDemo ? 4 : 1 },
    farm: createInitialFarmState(isFullDemo ? 'farm' : null),
    coldStorage: { storageLv: isFullDemo ? 6 : 1, stock: { rice: 30, fish: 30, veggie: 30, seaweed: 30 } },
    kaiten: p3.kaiten,
    hotKitchen: p3.hotKitchen,
    vipRoom: p3.vipRoom,
    takeaway: p4.takeaway,
    delivery: p4.delivery,
    marketing: p4.marketing,
    managers: p4.managers
  };
}

export function createInitialSushiState(previewMode = null, now = Date.now()) {
  const isPreview = Boolean(previewMode);
  const isFarmPreview = previewMode === 'farm';
  const isPhase5Preview = previewMode === 'phase5';
  const isPalacePreview = previewMode === 'palace';
  const isPhase4Preview = previewMode === 'phase4' || isPhase5Preview || isPalacePreview;
  const isPhase3Preview = previewMode === 'phase3' || isPhase4Preview;

  const tables = {};
  SUSHI_TABLES.forEach((t, idx) => {
    tables[t.id] = {
      unlocked: isPhase3Preview ? idx < 5 : isPreview ? idx < 4 : idx < 2,
      level: isPreview && idx < 2 ? 3 : 1
    };
  });

  const p3UnlockedSet = new Set([
    'nigiri_salmon',
    'maki_cucumber',
    'sashimi_shrimp',
    'nigiri_otoro',
    'ramen_tonkotsu',
    'tempura_ebi',
    'gyoza_pan',
    'matcha_tea',
    'sakura_mochi'
  ]);
  const farmUnlockedSet = new Set(['nigiri_salmon', 'maki_cucumber', 'sashimi_shrimp', 'matcha_tea']);
  const p1UnlockedSet = new Set(['nigiri_salmon', 'maki_cucumber', 'sashimi_shrimp']);

  const dishes = {};
  SUSHI_DISHES.forEach((d, idx) => {
    const unlocked = isPalacePreview
      ? true
      : isPhase3Preview
      ? p3UnlockedSet.has(d.id)
      : isFarmPreview
      ? farmUnlockedSet.has(d.id)
      : isPreview
      ? p1UnlockedSet.has(d.id)
      : idx === 0;
    dishes[d.id] = {
      unlocked,
      level: isPhase3Preview && d.id === 'nigiri_salmon' ? 25 : isPreview && idx === 0 ? 3 : 1
    };
  });

  const p3 = createInitialPhase3State(isPhase3Preview ? 'phase3' : previewMode);
  const p4 = createInitialPhase4State(isPhase4Preview ? 'phase4' : previewMode);
  const farmMode = isPhase3Preview ? 'farm' : previewMode;
  const farmInit = createInitialFarmState(farmMode);
  const storageInit = isPhase3Preview
    ? { storageLv: 6, stock: { rice: 55, fish: 55, veggie: 50, seaweed: 48 } }
    : createInitialColdStorage(previewMode);

  const curLoc = isPalacePreview ? 4 : isPhase5Preview ? 1 : 0;
  const unlockedLocations = isPalacePreview ? [0, 1, 2, 3, 4] : isPhase5Preview ? [0, 1, 2] : [0];

  const baseState = {
    cash: isPalacePreview ? 250000000 : isPhase5Preview ? 800000 : isPhase4Preview ? 60000 : isPhase3Preview ? 25000 : isFarmPreview ? 6000 : isPreview ? 2500 : 120,
    totalEarned: isPalacePreview ? 500000000 : isPhase5Preview ? 1500000 : isPhase4Preview ? 95000 : isPhase3Preview ? 48000 : isPreview ? 3200 : 0,
    dishesServed: isPhase4Preview ? 220 : isPhase3Preview ? 210 : isPreview ? 42 : 0,
    tables,
    kitchen: {
      speedLevel: isPhase3Preview ? 5 : isPreview ? 3 : 1,
      dishes
    },
    staff: {
      waiters: isPhase3Preview ? 4 : isPreview ? 3 : 1,
      chefs: isPreview ? 2 : 1,
      waiterSpeedLv: isPhase3Preview ? 5 : isPreview ? 3 : 1,
      waiterCleanLv: isPhase3Preview ? 4 : isPreview ? 2 : 1
    },
    reception: {
      speedLevel: isPhase3Preview ? 4 : isPreview ? 2 : 1,
      queueCapacity: isPhase3Preview ? 8 : isPreview ? 6 : 4
    },
    parking: {
      slots: isPhase3Preview ? 7 : isPreview ? 5 : 3,
      rateLevel: isPhase3Preview ? 4 : isPreview ? 2 : 1
    },
    farm: farmInit,
    coldStorage: storageInit,
    kaiten: p3.kaiten,
    hotKitchen: p3.hotKitchen,
    vipRoom: p3.vipRoom,
    ...p4,
    gems: isPalacePreview ? 120 : isPhase5Preview ? 60 : p4.gems,
    currentLocation: curLoc,
    unlockedLocations,
    research: isPhase5Preview || isPalacePreview ? { global_price: 2, global_cook_speed: 2, offline_cap: 2 } : {},
    reputationOverride: isPalacePreview ? 260 : isPhase5Preview ? 140 : 0,
    locationsData: {},
    lastSavedAt: now
  };

  unlockedLocations.forEach((lIdx) => {
    baseState.locationsData[lIdx] =
      lIdx === curLoc ? extractLocationSnapshot(baseState) : createFreshLocationSnapshot(true);
  });

  return baseState;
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
    const rd = raw.kitchen?.dishes?.[d.id] || raw.menu?.[d.id];
    dishes[d.id] = {
      unlocked: idx === 0 ? true : Boolean(rd?.unlocked),
      level: Math.max(1, Math.min(100, Math.floor(Number(rd?.level || 1))))
    };
  });

  const p3 = normalizePhase3State(raw, null);
  const p4 = normalizePhase4State(raw, null);

  const curLoc = Math.max(0, Math.min(SUSHI_LOCATIONS.length - 1, Math.floor(Number(raw.currentLocation || 0))));
  const unlockedLocations = Array.isArray(raw.unlockedLocations) && raw.unlockedLocations.length > 0
    ? Array.from(new Set([0, ...raw.unlockedLocations]))
    : [0];

  const normalized = {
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
    kaiten: p3.kaiten,
    hotKitchen: p3.hotKitchen,
    vipRoom: p3.vipRoom,
    ...p4,
    currentLocation: curLoc,
    unlockedLocations,
    research: raw.research && typeof raw.research === 'object' ? { ...raw.research } : {},
    reputationOverride: 0,
    locationsData: raw.locationsData && typeof raw.locationsData === 'object' ? { ...raw.locationsData } : {},
    lastSavedAt: Number(raw.lastSavedAt || now)
  };

  // Tự động migrate phòng cũ Phase 1-4 vào locationsData[curLoc] an toàn 100%
  if (!normalized.locationsData[curLoc]) {
    normalized.locationsData[curLoc] = extractLocationSnapshot(normalized);
  }
  return normalized;
}
