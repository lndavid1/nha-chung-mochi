// Cấu hình chuẩn "Tiệm Sushi Mochi" (Sushi Empire Tycoon — Phase 1 & 2)
// Tọa độ Isometric 2:1 • 8 Bàn Ăn • 4 Món Sushi + Công Thức Nguyên Liệu • Bếp • Lễ Tân • Bãi Đỗ Xe • Nông Trại & Kho Lạnh
import {
  FARM_PLOTS,
  getFarmPlotsForLocation,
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
import {
  SUSHI_LOCATIONS,
  getLocationByIndex,
  getCurrencySymbol,
  formatCurrency
} from './sushiLocationsConfig';
import { ITALY_DISHES, ITALY_MISSIONS } from './sushiItalyConfig';
import { getResearchBuffs } from './sushiResearchConfig';
import {
  createInitialOldTownZones,
  normalizeOldTownZones,
  getOldTownBuffs
} from './sushiOldTownConfig';
import {
  createInitialDistrictZones,
  normalizeDistrictZones
} from './sushiDistrictConfig';
import {
  createInitialWingsState,
  normalizeWingsState,
  estimateTeppanIncomePerMin
} from './sushiWingsConfig';

export { getCurrencySymbol, formatCurrency };

export const WORLD_W = 3400;
export const WORLD_H = 2200;
export const ORIGIN_X = 1660;
export const ORIGIN_Y = 660;
export const TILE_W = 54;
export const TILE_H = 27;

// Phiên bản lưu trữ riêng của Tiệm Sushi Mochi (tự động reset 1 lần duy nhất dữ liệu cũ trên server!)
export const SUSHI_SAVE_VERSION = 'sushi_fresh_v2';

export function clearSushiLocalStorage() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const toRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && /^(sushi_|mochi_sushi_|sushiEmpire)/i.test(k)) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}

// =========================================================================
// HỆ THỐNG MỞ RỘNG MẶT BẰNG NHÀ HÀNG (4 CẤP QUY MÔ THẬT — expansionLv: 1 -> 4)
// =========================================================================
export const EXPANSION_LEVELS = [
  {
    level: 1,
    name: 'Tiệm Phố Cổ Nhỏ',
    baseCost: 0,
    maxTables: 6,
    maxChefs: 2,
    maxWaiters: 3,
    maxParking: 6,
    maxFarmPlots: 2,
    maxKaitenSeats: 0,
    allowKaiten: false,
    allowHotKitchen: false,
    allowTakeaway: false,
    allowVip: false,
    hallMaxX: 8.8,
    summary: 'Sảnh 6 bàn • 2 Đầu bếp • 3 Bồi bàn • 6 ô đỗ xe • 2 khu nông trại.'
  },
  {
    level: 2,
    name: 'Mở Rộng Sảnh & Băng Chuyền',
    baseCost: 45000,
    maxTables: 10,
    maxChefs: 4,
    maxWaiters: 5,
    maxParking: 10,
    maxFarmPlots: 4,
    maxKaitenSeats: 10,
    allowKaiten: true,
    allowHotKitchen: false,
    allowTakeaway: false,
    allowVip: false,
    hallMaxX: 12.2,
    summary: 'Đập tường mở Sảnh 10 bàn • Mở Cánh Băng Chuyền (10 ghế) • Đủ 4 Khu Vườn!'
  },
  {
    level: 3,
    name: 'Gian Bếp Nóng & Mang Đi',
    baseCost: 380000,
    maxTables: 13,
    maxChefs: 5,
    maxWaiters: 6,
    maxParking: 13,
    maxFarmPlots: 4,
    maxKaitenSeats: 14,
    allowKaiten: true,
    allowHotKitchen: true,
    allowTakeaway: true,
    allowVip: false,
    hallMaxX: 12.2,
    summary: 'Xây Gian Bếp Nóng (4 đầu bếp) • Cửa Sổ Mang Đi & 4 Xe Giao • 13 bàn!'
  },
  {
    level: 4,
    name: 'Đại Nhà Hàng Hoàng Gia & VIP',
    baseCost: 2800000,
    maxTables: 16,
    maxChefs: 6,
    maxWaiters: 8,
    maxParking: 16,
    maxFarmPlots: 4,
    maxKaitenSeats: 14,
    allowKaiten: true,
    allowHotKitchen: true,
    allowTakeaway: true,
    allowVip: true,
    hallMaxX: 12.2,
    summary: 'Xây Gian VIP Tatami 6 bàn ngắm Ao Koi • 16 bàn thường • Mái viền vàng kim!'
  }
];

export function getExpansionConfig(lv = 1) {
  const idx = Math.max(0, Math.min(EXPANSION_LEVELS.length - 1, (Number(lv) || 1) - 1));
  return EXPANSION_LEVELS[idx];
}

export function getNextExpansionCost(curLv = 1, locIdx = 0) {
  if (curLv >= 4) return 0;
  const nextDef = EXPANSION_LEVELS[curLv];
  if (!nextDef) return 0;
  const loc = getLocationByIndex(locIdx);
  return Math.round(nextDef.baseCost * (loc.costFloorMult || 1));
}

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
    if (
      val === 'italy' ||
      val === 'oldtown' ||
      val === 'palace' ||
      val === 'phase5' ||
      val === 'phase4' ||
      val === 'phase3' ||
      val === 'farm' ||
      val === '1'
    ) {
      return val;
    }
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
// 1. THỰC ĐƠN 12 MÓN NHẬT (3 NHÓM — Lv.1 -> Lv.100, MỐC SAO x1.65 TẠI Lv.25 / 50 / 100)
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
    unlockCost: 2400,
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
    unlockCost: 9500,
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
    unlockCost: 55000,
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
    unlockCost: 120000,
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
    unlockCost: 160000,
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
    unlockCost: 260000,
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
    unlockCost: 340000,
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
    unlockCost: 750000,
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
    unlockCost: 18000,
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
    unlockCost: 480000,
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
    unlockCost: 1100000,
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

export function getDishesForLocation(locIdx = 0) {
  return Number(locIdx) === 1 ? ITALY_DISHES : SUSHI_DISHES;
}

export function getDishById(dishId) {
  return (
    SUSHI_DISHES.find((d) => d.id === dishId) ||
    ITALY_DISHES.find((d) => d.id === dishId) ||
    SUSHI_DISHES[0]
  );
}

// Kiểm tra kho lạnh có đủ nguyên liệu nấu 1 món (chỉ trừ loại nguyên liệu mà khu vườn tương ứng đã mở!)
export function checkDishIngredients(dishId, state) {
  const dish = getDishById(dishId);
  const req = dish.ingredients || {};
  const stock = state?.coldStorage?.stock || {};
  const plots = state?.farm?.plots || {};
  const plotDefs = getFarmPlotsForLocation(state?.currentLocation || 0);
  const missing = [];

  for (const ingId of Object.keys(req)) {
    const plotDef = plotDefs.find((p) => p.ingredientId === ingId);
    if (plotDef && !plots[plotDef.id]?.unlocked) continue;
    const need = req[ingId] || 1;
    if ((stock[ingId] ?? 0) < need) {
      missing.push(ingId);
    }
  }
  return { ok: missing.length === 0, missing };
}

export function getDishPrice(dishId, level = 1) {
  const def = getDishById(dishId);
  const lv = Math.max(1, Math.min(100, Number(level) || 1));
  const stars = getDishStarCount(lv);
  const starMult = Math.pow(1.65, stars); // Mốc Lv.25 (x1.65), Lv.50 (x2.72), Lv.100 (x4.49)!
  return Math.round(def.basePrice * (1 + (lv - 1) * 0.18) * starMult);
}

export function getDishUpgradeCost(dishId, level = 1) {
  const def = getDishById(dishId);
  if (level >= 100) return 0;
  return Math.round(def.baseUpgradeCost * 2.5 * Math.pow(1.24, Math.max(0, level - 1)));
}

// =========================================================================
// 2. 16 BÀN ĂN PHÒNG CHÍNH — LƯỚI 4x4 ĐỀU NHAU (ZERO OVERLAP, CÁCH BẾP/TAKEAWAY >= 1.8 Ô!)
// =========================================================================
export const SUSHI_TABLES = [
  // Cấp 1 (t1..t6 — gọn trong sảnh gx: 0..8.8)
  { id: 't1', name: 'Bàn 1', gx: 1.8, gy: 3.5, unlockCost: 0, reqExp: 1, seats: 2 },
  { id: 't2', name: 'Bàn 2', gx: 4.5, gy: 3.5, unlockCost: 0, reqExp: 1, seats: 2 },
  { id: 't3', name: 'Bàn 3', gx: 7.2, gy: 3.5, unlockCost: 1200, reqExp: 1, seats: 2 },
  { id: 't4', name: 'Bàn 4', gx: 1.8, gy: 5.25, unlockCost: 3200, reqExp: 1, seats: 4 },
  { id: 't5', name: 'Bàn 5', gx: 4.5, gy: 5.25, unlockCost: 7500, reqExp: 1, seats: 2 },
  { id: 't6', name: 'Bàn 6', gx: 7.2, gy: 5.25, unlockCost: 16000, reqExp: 1, seats: 4 },
  // Cấp 2 (t7..t10 — mở rộng sảnh sang phải gx: 10.1 & hàng 3)
  { id: 't7', name: 'Bàn 7', gx: 10.1, gy: 3.5, unlockCost: 34000, reqExp: 2, seats: 4 },
  { id: 't8', name: 'Bàn 8', gx: 10.1, gy: 5.25, unlockCost: 68000, reqExp: 2, seats: 4 },
  { id: 't9', name: 'Bàn 9', gx: 1.8, gy: 7.0, unlockCost: 130000, reqExp: 2, seats: 4 },
  { id: 't10', name: 'Bàn 10', gx: 4.5, gy: 7.0, unlockCost: 240000, reqExp: 2, seats: 4 },
  // Cấp 3 (t11..t13)
  { id: 't11', name: 'Bàn 11', gx: 7.2, gy: 7.0, unlockCost: 460000, reqExp: 3, seats: 4 },
  { id: 't12', name: 'Bàn 12', gx: 10.1, gy: 7.0, unlockCost: 850000, reqExp: 3, seats: 4 },
  { id: 't13', name: 'Bàn 13', gx: 4.5, gy: 8.75, unlockCost: 1500000, reqExp: 3, seats: 4 },
  // Cấp 4 (t14..t16)
  { id: 't14', name: 'Bàn 14', gx: 1.8, gy: 8.75, unlockCost: 2600000, reqExp: 4, seats: 4 },
  { id: 't15', name: 'Bàn 15', gx: 7.2, gy: 8.75, unlockCost: 4200000, reqExp: 4, seats: 4 },
  { id: 't16', name: 'Bàn 16', gx: 10.1, gy: 8.75, unlockCost: 6800000, reqExp: 4, seats: 4 }
];

export function getTableUpgradeCost(idx, level = 1) {
  if (level >= 50) return 0;
  const base = 120 + idx * 75;
  return Math.round(base * Math.pow(1.34, Math.max(0, level - 1)));
}

export function getTableTipMultiplier(level = 1) {
  const lv = Math.max(1, Math.min(50, Number(level) || 1));
  return Number((1 + (lv - 1) * 0.08).toFixed(2));
}

// =========================================================================
// 3. TỌA ĐỘ CÁC ĐIỂM VẬN HÀNH & HÀNH LANG WAYPOINT CHỐNG XUYÊN TƯỜNG
// =========================================================================
// 12 Ô Xếp Hàng Chuyên Biệt Chính Giữa Lòng Hành Lang (Slot 0 cách ngưỡng cửa 0.95 ô & lùi khỏi trụ cửa trái, giãn đều 0.80 ô, chừa nửa phải gx=4.45 làm Luồng Đi Ra!)
export const ENTRANCE_QUEUE_SLOTS = Array.from({ length: 12 }, (_, i) => ({
  gx: Number((2.72 - i * 0.8).toFixed(2)),
  gy: 12.15
}));

export const SUSHI_SPOTS = {
  entranceOut: { gx: 2.72, gy: 12.15 },
  entranceIn: { gx: 3.3, gy: 10.2 },
  exitDoorIn: { gx: 4.45, gy: 10.35 },
  exitDoorOut: { gx: 4.45, gy: 12.7 },
  sidewalkDespawn: { gx: 17.5, gy: 12.9 },
  queueEntry: { gx: -6.5, gy: 12.15 },
  receptionDesk: { gx: 2.1, gy: 9.75 },
  receptionWait: { gx: 3.4, gy: 9.9 },
  kitchenBackDoor: { gx: 4.2, gy: 0.2 },
  kitchenCenter: { gx: 6.5, gy: 1.2 },
  kitchenPass: { gx: 5.8, gy: 2.25 }, // Cửa ra đồ Bếp Chính
  kitchenSink: { gx: 3.6, gy: 2.0 },  // Bồn rửa đĩa bẩn
  // Tọa độ các cửa thông phòng hợp lệ cho hệ thống Waypoint chống xuyên tường
  doors: {
    mainEntrance: { gx: 3.4, gy: 11.2 },
    mainExit: { gx: 4.45, gy: 11.2 },
    vipEntryHall: { gx: 0.55, gy: 5.8 },
    vipEntryRoom: { gx: -2.05, gy: 5.8 },
    kaitenEntryHall: { gx: 11.6, gy: 7.6 },
    kaitenEntryRoom: { gx: 12.5, gy: 7.6 },
    farmGate: { gx: 0.85, gy: -6.4 },
    coldDrop: { gx: 0.85, gy: -2.35 }
  },
  chefSpots: [
    { gx: 4.4, gy: 1.05 },
    { gx: 5.8, gy: 1.05 },
    { gx: 7.2, gy: 1.05 },
    { gx: 8.6, gy: 1.05 },
    { gx: 10.0, gy: 1.05 },
    { gx: 11.2, gy: 1.05 }
  ],
  waiterIdleSpots: [
    { gx: 4.5, gy: 2.65 },
    { gx: 5.6, gy: 2.65 },
    { gx: 6.7, gy: 2.65 },
    { gx: 7.8, gy: 2.65 },
    { gx: 3.2, gy: 4.4 },
    { gx: 5.9, gy: 4.4 },
    { gx: 8.6, gy: 4.4 },
    { gx: 8.6, gy: 6.15 }
  ],
  queuePoints: ENTRANCE_QUEUE_SLOTS,
  // 16 ô đỗ xe lớn (2 hàng x 8 ô) phía Tây-Nam tách hẳn khỏi Cổng Noren & Bến Xe Tay Ga!
  parkingSlots: [
    { id: 0, gx: -9.6, gy: 14.3 },
    { id: 1, gx: -8.0, gy: 14.3 },
    { id: 2, gx: -6.4, gy: 14.3 },
    { id: 3, gx: -4.8, gy: 14.3 },
    { id: 4, gx: -3.2, gy: 14.3 },
    { id: 5, gx: -1.6, gy: 14.3 },
    { id: 6, gx: 0.0, gy: 14.3 },
    { id: 7, gx: 1.6, gy: 14.3 },
    { id: 8, gx: -9.6, gy: 16.3 },
    { id: 9, gx: -8.0, gy: 16.3 },
    { id: 10, gx: -6.4, gy: 16.3 },
    { id: 11, gx: -4.8, gy: 16.3 },
    { id: 12, gx: -3.2, gy: 16.3 },
    { id: 13, gx: -1.6, gy: 16.3 },
    { id: 14, gx: 0.0, gy: 16.3 },
    { id: 15, gx: 1.6, gy: 16.3 }
  ]
};

// =========================================================================
// 4. CÔNG THỨC NÂNG CẤP NHÂN SỰ, BẾP, LỄ TÂN & BÃI ĐỖ XE (CÂN BẰNG TĂNG GIÁ MẠNH!)
// =========================================================================
export function getHireWaiterCost(curCount) {
  if (curCount >= 8) return 0;
  return Math.round(315 * Math.pow(2.75, Math.max(0, curCount - 1)));
}

export function getHireChefCost(curCount) {
  if (curCount >= 6) return 0;
  return Math.round(455 * Math.pow(2.75, Math.max(0, curCount - 1)));
}

export function getWaiterSpeedCost(lv) {
  if (lv >= 20) return 0;
  return Math.round(165 * Math.pow(1.44, Math.max(0, lv - 1)));
}

export function getWaiterCleanCost(lv) {
  if (lv >= 15) return 0;
  return Math.round(195 * Math.pow(1.45, Math.max(0, lv - 1)));
}

export function getKitchenSpeedCost(lv) {
  if (lv >= 20) return 0;
  return Math.round(210 * Math.pow(1.46, Math.max(0, lv - 1)));
}

export function getReceptionSpeedCost(lv) {
  if (lv >= 15) return 0;
  return Math.round(180 * Math.pow(1.44, Math.max(0, lv - 1)));
}

export function getReceptionQueueCost(curCap) {
  if (curCap >= 12) return 0;
  return Math.round(240 * Math.pow(1.5, Math.max(0, curCap - 4)));
}

export function getParkingSlotCost(curSlots) {
  if (curSlots >= 16) return 0;
  return Math.round(285 * Math.pow(1.52, Math.max(0, curSlots - 3)));
}

export function getParkingRateCost(lv) {
  if (lv >= 15) return 0;
  return Math.round(225 * Math.pow(1.46, Math.max(0, lv - 1)));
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

// Ước tính doanh thu/phút cho 1 nhà hàng cụ thể (hệ số cộng dồn chống lạm phát + trần thu nhập thụ động 22%!)
export function estimateLocationIncomePerMinute(locState, locIndex = 0, research = {}) {
  if (!locState) return 0;
  const loc = getLocationByIndex(locIndex);
  if (loc.comingSoon) return 0;
  const rb = getResearchBuffs(research);
  const hasEightZones = Number(locIndex) === 0 || Number(locIndex) === 1;
  const ot = hasEightZones && locState.oldTownZones ? getOldTownBuffs(locState.oldTownZones) : getOldTownBuffs(null);
  const openTables = Object.values(locState.tables || {}).filter((t) => t.unlocked);
  if (openTables.length === 0) return 0;

  // Hệ số Tip cộng dồn (Additive): 1 + (bàn - 1) + (nghiên cứu - 1) + (bar sake/vang - 1)
  const avgTableTip = openTables.reduce((s, t) => s + getTableTipMultiplier(t.level), 0) / openTables.length;
  const avgTip = 1 + (avgTableTip - 1) + (rb.tipMult - 1) + (ot.sakeTipMult - 1);

  // Hệ số Giá Món cộng dồn (Additive): 1 + (nghiên cứu - 1) + (đặc sản cao cấp) + (hữu cơ) + (món tuyệt hảo x1.6)
  const dishDefs = getDishesForLocation(locIndex);
  const unlockedDishes = dishDefs.filter((d) => locState.kitchen?.dishes?.[d.id]?.unlocked);
  const rawAvgDishPrice =
    unlockedDishes.length > 0
      ? unlockedDishes.reduce(
          (s, d) => s + getDishPrice(d.id, locState.kitchen.dishes[d.id].level),
          0
        ) / unlockedDishes.length
      : 18;
  const additivePriceMult =
    1 +
    (rb.priceMult - 1) +
    (ot.premiumFishMult - 1) * 0.35 +
    ot.organicChance * 0.25 +
    ot.perfectDishChance * 0.6;
  const avgDishPrice = rawAvgDishPrice * additivePriceMult;

  const cookTimeFactor = Math.max(0.55, ot.cookTimeMult);
  const chefThroughput =
    (locState.staff?.chefs || 1) *
    (60 / Math.max(0.6, (getCookDurationSec(locState.kitchen?.speedLevel || 1) * cookTimeFactor) / rb.cookSpeedMult));
  const waiterThroughput =
    (locState.staff?.waiters || 1) *
    (6.2 + (locState.staff?.waiterSpeedLv || 1) * 0.45) *
    rb.staffSpeedMult *
    ot.staffTrainSpeedMult;
  const tableThroughput = openTables.length * 5.2;

  let farmThroughput = 999;
  const plotDefs = getFarmPlotsForLocation(locIndex);
  if (locState.farm?.plots) {
    let totalPerMin = 0;
    plotDefs.forEach((p) => {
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
    // Đĩa Vàng x1.8 (+0.8 thưởng cộng dồn)
    const goldBoost = 1 + getKaitenGoldPlateChance(locState.kaiten.goldPlateLv || 0) * 0.8;
    const kaitenSpec = loc.specialtyKind === 'kaiten_delivery' ? 1.45 : 1.0;
    totalIncome += Math.round(kDishesPerMin * avgDishPrice * 0.85 * goldBoost * kaitenSpec);
  }
  if (locState.hotKitchen?.unlocked) {
    const hotDishesPerMin =
      (locState.hotKitchen.chefs || 1) *
      (60 / Math.max(0.7, (getHotCookDurationSec(locState.hotKitchen.speedLv || 1) * cookTimeFactor) / rb.cookSpeedMult));
    const hotSpec = loc.specialtyKind === 'hot_tea' ? 1.35 : 1.0;
    totalIncome += Math.round(hotDishesPerMin * avgDishPrice * 0.45 * hotSpec);
  }
  if (locState.vipRoom?.unlocked) {
    const vipMult = getVipLuxuryMultiplier(locState.vipRoom.luxuryLv || 1) + (rb.tipMult - 1) + (ot.sakeTipMult - 1);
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
  const activeServiceIncome = Math.round(totalIncome * loc.incomeMult * allSpec);
  const teppanPerMin = Number(locIndex) === 0 ? estimateTeppanIncomePerMin(locState.wings) : 0;

  // Cộng thu nhập thụ động Chợ & Bar (<= 22% doanh thu chính) + doanh thu thật từ Sảnh Teppanyaki
  if (hasEightZones && locState.oldTownZones) {
    const rawPassive = ot.marketPassivePerMin + ot.sakePassivePerMin;
    const cappedPassive = Math.min(rawPassive, Math.round(activeServiceIncome * 0.22));
    return activeServiceIncome + cappedPassive + teppanPerMin;
  }
  return activeServiceIncome + teppanPerMin;
}

// Tính doanh thu tách biệt cho từng quốc gia (KHÔNG cộng dồn tiền tệ khác nhau vào chung 1 ví!)
export function estimateEmpireIncome(state) {
  if (!state) return { activePerMin: 0, bgPerMin: 0, totalPerMin: 0, perLocation: [] };
  const curIdx = state.currentLocation || 0;
  const research = state.research || {};
  const activePerMin = estimateLocationIncomePerMinute(state, curIdx, research);
  const perLocation = [];

  const unlocked = Array.isArray(state.unlockedLocations) ? state.unlockedLocations : [0];
  let bgPerMin = 0;
  unlocked.forEach((idx) => {
    const locDef = getLocationByIndex(idx);
    if (locDef.comingSoon) return;
    if (idx === curIdx) {
      perLocation.push({
        locIdx: idx,
        countryName: locDef.countryName,
        currencySymbol: locDef.currencySymbol || '$',
        perMin: activePerMin,
        isActive: true
      });
      return;
    }
    const locSnap = state.locationsData?.[idx];
    if (locSnap) {
      const bg = Math.round(estimateLocationIncomePerMinute(locSnap, idx, research) * 0.6);
      bgPerMin += bg;
      perLocation.push({
        locIdx: idx,
        countryName: locDef.countryName,
        currencySymbol: locDef.currencySymbol || '$',
        perMin: bg,
        isActive: false
      });
    }
  });
  return { activePerMin, bgPerMin, totalPerMin: activePerMin, perLocation };
}

export function estimateIncomePerMinute(state) {
  return estimateEmpireIncome(state).activePerMin;
}

// Tính Thu Nhập Ngoại Tuyến TÁCH VÍ THEO TỪNG QUỐC GIA — CHẶN TUYỆT ĐỐI nếu offlineUnlocked !== true!
export function calculateOfflineEarnings(state, lastSavedAt = 0, now = Date.now()) {
  const elapsedMs = Math.max(0, now - Number(lastSavedAt || 0));
  const elapsedMin = Math.floor(elapsedMs / 60000);
  if (!state || state.offlineUnlocked !== true) {
    return { unlocked: false, elapsedMin, minutes: 0, maxHours: 0, activeGain: 0, bgGain: 0, gain: 0, perLocation: [] };
  }
  if (elapsedMin < 2) {
    return {
      unlocked: true,
      elapsedMin,
      minutes: 0,
      maxHours: getResearchBuffs(state.research).offlineHoursCap,
      activeGain: 0,
      bgGain: 0,
      gain: 0,
      perLocation: []
    };
  }
  const rb = getResearchBuffs(state.research);
  const maxMin = rb.offlineHoursCap * 60;
  const cappedMin = Math.min(maxMin, elapsedMin);
  const emp = estimateEmpireIncome(state);
  const perLocation = (emp.perLocation || []).map((entry) => ({
    locIdx: entry.locIdx,
    countryName: entry.countryName,
    currencySymbol: entry.currencySymbol,
    isActive: entry.isActive,
    gain: Math.max(entry.isActive ? 10 : 0, Math.round(entry.perMin * cappedMin * 0.65))
  }));
  const activeEntry = perLocation.find((p) => p.isActive);
  const activeGain = activeEntry ? activeEntry.gain : 0;
  const bgGain = perLocation.filter((p) => !p.isActive).reduce((s, p) => s + p.gain, 0);
  return {
    unlocked: true,
    elapsedMin,
    minutes: cappedMin,
    maxHours: rb.offlineHoursCap,
    activeGain,
    bgGain,
    gain: activeGain + bgGain,
    perLocation
  };
}

// Tính tổng Sao Danh Tiếng tích lũy toàn đế chế (dùng để mở khóa 5 Nhà Hàng: 25★, 65★, 130★, 220★!)
export function getReputationStars(state) {
  if (!state) return 1;
  if (state.reputationOverride) return state.reputationOverride;
  const unlocked = Array.isArray(state.unlockedLocations) ? state.unlockedLocations : [0];
  let total = 0;
  unlocked.forEach((idx) => {
    if (getLocationByIndex(idx).comingSoon) return;
    const locObj = idx === (state.currentLocation || 0) ? state : state.locationsData?.[idx];
    if (!locObj) return;
    const openTables = Object.values(locObj.tables || {}).filter((t) => t.unlocked).length;
    const dishDefs = getDishesForLocation(idx);
    const openDishes = dishDefs.filter((d) => locObj.kitchen?.dishes?.[d.id]?.unlocked).length;
    const staffScore = (locObj.staff?.waiters || 1) + (locObj.staff?.chefs || 1);
    const p3Bonus =
      (locObj.kaiten?.unlocked ? 5 : 0) +
      (locObj.hotKitchen?.unlocked ? 5 : 0) +
      (locObj.vipRoom?.unlocked ? 8 : 0) +
      (locObj.takeaway?.unlocked ? 4 : 0) +
      (locObj.wings?.ramen_wing?.unlocked ? 3 : 0) +
      (locObj.wings?.pasta_wing?.unlocked ? 3 : 0) +
      (locObj.wings?.teahouse_wing?.unlocked ? 4 : 0) +
      (locObj.wings?.kaiseki_wing?.unlocked ? 8 : 0) +
      (locObj.wings?.kaiseki_wing?.bonusStarsEarned || 0);
    const missionScore = (locObj.missions?.completedCount || 0) * 2 + (locObj.stats?.criticFiveStars || 0) * 5;
    total += openTables * 2 + openDishes * 2 + staffScore + p3Bonus + missionScore;
  });
  return Math.max(1, Math.round(total));
}

// =========================================================================
// 5. KHỞI TẠO & CHUẨN HÓA DỮ LIỆU FIREBASE (TƯƠNG THÍCH NGƯỢC 100% PHASE 1 -> 2)
// =========================================================================
// Trích xuất snapshot độc lập của 1 quốc gia (BAO GỒM VÍ TIỀN RIÊNG cash, nhiệm vụ riêng & thống kê riêng!)
export function extractLocationSnapshot(s) {
  return {
    cash: Math.max(0, Math.floor(Number(s.cash ?? 0))),
    totalEarned: Math.max(0, Math.floor(Number(s.totalEarned ?? 0))),
    dishesServed: Math.max(0, Math.floor(Number(s.dishesServed ?? 0))),
    expansionLv: s.expansionLv || 1,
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
    managers: s.managers,
    missions: s.missions || { currentIdx: 0, completedCount: 0 },
    stats: s.stats || { deliveriesCompleted: 0, criticFiveStars: 0, takeawayServed: 0 },
    oldTownZones: s.oldTownZones,
    districtZones: s.districtZones || createInitialDistrictZones(false),
    wings: s.wings || createInitialWingsState(false, s.currentLocation || 0)
  };
}

export function createFreshLocationSnapshot(isFullDemo = false, locIdx = 0) {
  const locDef = getLocationByIndex(locIdx);
  const dishDefs = getDishesForLocation(locIdx);
  const tables = {};
  SUSHI_TABLES.forEach((t, idx) => {
    tables[t.id] = { unlocked: isFullDemo ? idx < 10 : idx < 2, level: isFullDemo ? 4 : 1 };
  });
  const dishes = {};
  dishDefs.forEach((d, idx) => {
    dishes[d.id] = { unlocked: isFullDemo ? idx < 10 : idx === 0, level: isFullDemo ? 8 : 1 };
  });
  const p3 = createInitialPhase3State(isFullDemo ? 'phase3' : null);
  const p4 = createInitialPhase4State(isFullDemo ? 'phase4' : null);
  const storage = createInitialColdStorage(isFullDemo && Number(locIdx) === 1 ? 'italy' : null, locIdx);
  if (isFullDemo && Number(locIdx) !== 1) {
    storage.storageLv = 6;
    Object.keys(storage.stock).forEach((k) => {
      storage.stock[k] = 35;
    });
  }
  return {
    cash: isFullDemo ? 50000 : locDef.startingCash ?? 120,
    totalEarned: isFullDemo ? 120000 : 0,
    dishesServed: isFullDemo ? 160 : 0,
    expansionLv: isFullDemo ? 4 : 1,
    tables,
    kitchen: { speedLevel: isFullDemo ? 6 : 1, dishes },
    staff: {
      waiters: isFullDemo ? 4 : 1,
      chefs: isFullDemo ? 2 : 1,
      waiterSpeedLv: isFullDemo ? 5 : 1,
      waiterCleanLv: isFullDemo ? 4 : 1
    },
    reception: { speedLevel: isFullDemo ? 4 : 1, queueCapacity: isFullDemo ? 8 : 4 },
    parking: { slots: isFullDemo ? 10 : 3, rateLevel: isFullDemo ? 4 : 1 },
    farm: createInitialFarmState(isFullDemo ? (Number(locIdx) === 1 ? 'italy' : 'farm') : null, locIdx),
    coldStorage: storage,
    kaiten: p3.kaiten,
    hotKitchen: p3.hotKitchen,
    vipRoom: p3.vipRoom,
    takeaway: p4.takeaway,
    delivery: isFullDemo ? { scooters: 8, speedLv: 8 } : p4.delivery,
    marketing: p4.marketing,
    managers: p4.managers,
    missions: { currentIdx: 0, completedCount: 0 },
    stats: { deliveriesCompleted: 0, criticFiveStars: 0, takeawayServed: 0 },
    oldTownZones: createInitialOldTownZones(isFullDemo),
    districtZones: createInitialDistrictZones(false),
    wings: createInitialWingsState(isFullDemo, locIdx)
  };
}

export function createInitialSushiState(previewMode = null, now = Date.now()) {
  const isPreview = Boolean(previewMode);
  const isFarmPreview = previewMode === 'farm';
  const isOldTownPreview = previewMode === 'oldtown';
  const isItalyPreview = previewMode === 'italy';
  const isPhase5Preview = previewMode === 'phase5';
  const isPalacePreview = previewMode === 'palace';
  const isPhase4Preview = previewMode === 'phase4' || isPhase5Preview || isPalacePreview || isOldTownPreview || isItalyPreview;
  const isPhase3Preview = previewMode === 'phase3' || isPhase4Preview;

  const curLoc = isItalyPreview ? 1 : isPalacePreview ? 4 : isPhase5Preview ? 1 : 0;
  const unlockedLocations = isItalyPreview ? [0, 1] : isPalacePreview ? [0, 1, 2, 3, 4] : isPhase5Preview ? [0, 1] : [0];
  const dishDefs = getDishesForLocation(curLoc);

  const tables = {};
  SUSHI_TABLES.forEach((t, idx) => {
    tables[t.id] = {
      unlocked: isItalyPreview ? idx < 10 : isPhase3Preview ? idx < 5 : isPreview ? idx < 4 : idx < 2,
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
  dishDefs.forEach((d, idx) => {
    const unlocked = isItalyPreview
      ? true
      : isPalacePreview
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
      level: isItalyPreview && idx === 0 ? 15 : isPhase3Preview && d.id === 'nigiri_salmon' ? 25 : isPreview && idx === 0 ? 3 : 1
    };
  });

  const p3 = createInitialPhase3State(isPhase3Preview ? 'phase3' : previewMode);
  const p4 = createInitialPhase4State(isPhase4Preview ? 'phase4' : previewMode);
  const farmMode = isItalyPreview ? 'italy' : isPhase3Preview ? 'farm' : previewMode;
  const farmInit = createInitialFarmState(farmMode, curLoc);
  const storageInit = isItalyPreview
    ? createInitialColdStorage('italy', 1)
    : isPhase3Preview
    ? { storageLv: 6, stock: { rice: 55, fish: 55, veggie: 50, seaweed: 48 } }
    : createInitialColdStorage(previewMode, curLoc);

  const baseState = {
    saveVersion: SUSHI_SAVE_VERSION,
    resetNonce: now,
    offlineUnlocked: false,
    expansionLv: isPhase3Preview ? 4 : 1,
    cash: isItalyPreview
      ? 50000
      : isPalacePreview
      ? 250000000
      : isPhase5Preview
      ? 800000
      : isOldTownPreview
      ? 120000
      : isPhase4Preview
      ? 60000
      : isPhase3Preview
      ? 25000
      : isFarmPreview
      ? 6000
      : isPreview
      ? 2500
      : 120,
    totalEarned: isItalyPreview ? 120000 : isPalacePreview ? 500000000 : isPhase5Preview ? 1500000 : isPhase4Preview ? 95000 : isPhase3Preview ? 48000 : isPreview ? 3200 : 0,
    dishesServed: isItalyPreview ? 180 : isPhase4Preview ? 220 : isPhase3Preview ? 210 : isPreview ? 42 : 0,
    reputation: 0,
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
      slots: isItalyPreview ? 10 : isPhase3Preview ? 7 : isPreview ? 5 : 3,
      rateLevel: isPhase3Preview ? 4 : isPreview ? 2 : 1
    },
    farm: farmInit,
    coldStorage: storageInit,
    kaiten: p3.kaiten,
    hotKitchen: p3.hotKitchen,
    vipRoom: p3.vipRoom,
    ...p4,
    delivery: isOldTownPreview || isItalyPreview ? { scooters: 8, speedLv: 8 } : p4.delivery,
    oldTownZones: createInitialOldTownZones(isOldTownPreview || isItalyPreview),
    districtZones: createInitialDistrictZones(false),
    wings: createInitialWingsState(isOldTownPreview, curLoc),
    gems: isPalacePreview ? 120 : isPhase5Preview || isOldTownPreview || isItalyPreview ? 60 : p4.gems,
    currentLocation: curLoc,
    unlockedLocations,
    research: isPhase5Preview || isPalacePreview || isItalyPreview ? { global_price: 2, global_cook_speed: 2, offline_cap: 2 } : {},
    reputationOverride: isPalacePreview ? 260 : isPhase5Preview ? 140 : 0,
    locationsData: {},
    lastSavedAt: now
  };

  unlockedLocations.forEach((lIdx) => {
    baseState.locationsData[lIdx] =
      lIdx === curLoc ? extractLocationSnapshot(baseState) : createFreshLocationSnapshot(true, lIdx);
  });

  return baseState;
}

// Tạo trạng thái khởi đầu mới tinh sạch hoàn toàn (chơi lại từ đầu Cấp 1 — Quán 1 Phố Cổ)
export function createFreshSushiSaveState(now = Date.now()) {
  const fresh = createInitialSushiState(null, now);
  fresh.saveVersion = SUSHI_SAVE_VERSION;
  fresh.resetNonce = now;
  fresh.offlineUnlocked = false;
  fresh.gems = 0;
  fresh.reputation = 0;
  fresh.lastSavedAt = now;
  fresh.locationsData = {
    0: extractLocationSnapshot(fresh)
  };
  return fresh;
}

export function normalizeSushiState(raw, previewMode = null, now = Date.now()) {
  const mode = previewMode === true ? '1' : previewMode || null;
  const base = createInitialSushiState(mode, now);
  if (!raw || typeof raw !== 'object' || mode) return base;
  // Tự động khởi tạo sạch nếu dữ liệu cũ chưa đạt SUSHI_SAVE_VERSION
  if (raw.saveVersion !== SUSHI_SAVE_VERSION) {
    return createFreshSushiSaveState(now);
  }

  const rawCurLoc = Math.max(0, Math.min(SUSHI_LOCATIONS.length - 1, Math.floor(Number(raw.currentLocation || 0))));
  const needsFallbackToLoc0 = rawCurLoc !== 0 && Boolean(getLocationByIndex(rawCurLoc)?.comingSoon);
  const activeSource = needsFallbackToLoc0 && raw.locationsData?.[0] ? raw.locationsData[0] : raw;
  const curLoc = needsFallbackToLoc0 ? 0 : rawCurLoc;
  const dishDefs = getDishesForLocation(curLoc);

  const tables = {};
  SUSHI_TABLES.forEach((t, idx) => {
    const rt = activeSource.tables?.[t.id];
    tables[t.id] = {
      unlocked: idx < 2 ? true : Boolean(rt?.unlocked),
      level: Math.max(1, Math.min(50, Math.floor(Number(rt?.level || 1))))
    };
  });

  const dishes = {};
  dishDefs.forEach((d, idx) => {
    const rd = activeSource.kitchen?.dishes?.[d.id] || activeSource.menu?.[d.id];
    dishes[d.id] = {
      unlocked: idx === 0 ? true : Boolean(rd?.unlocked),
      level: Math.max(1, Math.min(100, Math.floor(Number(rd?.level || 1))))
    };
  });

  const p3 = normalizePhase3State(activeSource, null);
  const p4 = normalizePhase4State(
    {
      ...activeSource,
      gems: raw.gems,
      missions: activeSource.missions || raw.missions,
      stats: activeSource.stats || raw.stats
    },
    null
  );
  // Clamp missions.currentIdx theo số lượng nhiệm vụ của đúng quốc gia đang đứng
  const maxMissions = curLoc === 1 ? ITALY_MISSIONS.length : 36;
  p4.missions.currentIdx = Math.max(0, Math.min(maxMissions, p4.missions.currentIdx));

  // Chỉ kích hoạt các quốc gia chưa bị gắn cờ comingSoon (giữ nguyên toàn bộ locationsData cũ không xóa!)
  const unlockedLocations = Array.isArray(raw.unlockedLocations) && raw.unlockedLocations.length > 0
    ? Array.from(new Set([0, ...raw.unlockedLocations.filter((idx) => !getLocationByIndex(idx)?.comingSoon)]))
    : [0];

  const openTablesCount = Object.values(tables).filter((t) => t.unlocked).length;
  let inferredExp = Math.max(1, Math.min(4, Math.floor(Number(activeSource.expansionLv || 1))));
  if (p3.vipRoom?.unlocked || openTablesCount > 13) inferredExp = Math.max(inferredExp, 4);
  else if (p3.hotKitchen?.unlocked || p4.takeaway?.unlocked || openTablesCount > 10) inferredExp = Math.max(inferredExp, 3);
  else if (p3.kaiten?.unlocked || openTablesCount > 6) inferredExp = Math.max(inferredExp, 2);

  // Tương thích ngược save cũ: nếu locationsData[0].cash chưa tồn tại thì chuyển raw.cash sang ví Nhật Bản (loc_0)!
  const activeCash =
    activeSource.cash !== undefined && activeSource.cash !== null
      ? Math.max(0, Math.floor(Number(activeSource.cash)))
      : curLoc === 0
      ? Math.max(0, Math.floor(Number(raw.cash ?? base.cash)))
      : getLocationByIndex(curLoc).startingCash ?? 250;

  const locationsData = raw.locationsData && typeof raw.locationsData === 'object' ? { ...raw.locationsData } : {};
  if (locationsData[0] && (locationsData[0].cash === undefined || locationsData[0].cash === null)) {
    locationsData[0] = {
      ...locationsData[0],
      cash: Math.max(0, Math.floor(Number(raw.cash ?? base.cash))),
      totalEarned: Math.max(0, Math.floor(Number(locationsData[0].totalEarned ?? raw.totalEarned ?? 0))),
      dishesServed: Math.max(0, Math.floor(Number(locationsData[0].dishesServed ?? raw.dishesServed ?? 0)))
    };
  }

  const normalized = {
    saveVersion: SUSHI_SAVE_VERSION,
    resetNonce: Number(raw.resetNonce || 0),
    offlineUnlocked: Boolean(raw.offlineUnlocked),
    expansionLv: inferredExp,
    cash: activeCash,
    totalEarned: Math.max(0, Math.floor(Number(activeSource.totalEarned ?? raw.totalEarned ?? 0))),
    dishesServed: Math.max(0, Math.floor(Number(activeSource.dishesServed ?? raw.dishesServed ?? 0))),
    tables,
    kitchen: {
      speedLevel: Math.max(1, Math.min(20, Math.floor(Number(activeSource.kitchen?.speedLevel || 1)))),
      dishes
    },
    staff: {
      waiters: Math.max(1, Math.min(8, Math.floor(Number(activeSource.staff?.waiters || 1)))),
      chefs: Math.max(1, Math.min(6, Math.floor(Number(activeSource.staff?.chefs || 1)))),
      waiterSpeedLv: Math.max(1, Math.min(20, Math.floor(Number(activeSource.staff?.waiterSpeedLv || 1)))),
      waiterCleanLv: Math.max(1, Math.min(15, Math.floor(Number(activeSource.staff?.waiterCleanLv || 1))))
    },
    reception: {
      speedLevel: Math.max(1, Math.min(15, Math.floor(Number(activeSource.reception?.speedLevel || 1)))),
      queueCapacity: Math.max(4, Math.min(12, Math.floor(Number(activeSource.reception?.queueCapacity || 4))))
    },
    parking: {
      slots: Math.max(3, Math.min(16, Math.floor(Number(activeSource.parking?.slots || 3)))),
      rateLevel: Math.max(1, Math.min(15, Math.floor(Number(activeSource.parking?.rateLevel || 1))))
    },
    farm: normalizeFarmState(activeSource.farm, dishes, null, curLoc),
    coldStorage: normalizeColdStorage(activeSource.coldStorage, null, curLoc),
    kaiten: p3.kaiten,
    hotKitchen: p3.hotKitchen,
    vipRoom: p3.vipRoom,
    ...p4,
    oldTownZones: normalizeOldTownZones(activeSource.oldTownZones, false),
    districtZones: normalizeDistrictZones(activeSource.districtZones, false),
    wings: normalizeWingsState(activeSource.wings, false, curLoc),
    currentLocation: curLoc,
    unlockedLocations,
    research: raw.research && typeof raw.research === 'object' ? { ...raw.research } : {},
    reputationOverride: 0,
    locationsData,
    lastSavedAt: Number(raw.lastSavedAt || now)
  };

  // Tự động đồng bộ snapshot cho quốc gia hiện tại (có đầy đủ ví tiền riêng cash!)
  normalized.locationsData[curLoc] = extractLocationSnapshot(normalized);
  return normalized;
}
