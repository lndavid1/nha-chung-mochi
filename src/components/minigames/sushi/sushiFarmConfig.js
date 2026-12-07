// Cấu hình Phase 2 "Tiệm Sushi Mochi": 4 Khu Khai Thác Nguyên Liệu, Kho Lạnh Bếp & Đội Nông Dân
import { ITALY_INGREDIENTS, ITALY_FARM_PLOTS } from './sushiItalyConfig';

export const SUSHI_INGREDIENTS = [
  { id: 'rice', name: 'Gạo Sushi', short: 'Gạo', color: '#FACC15', accent: '#FEF9C3', plotId: 'rice_paddy' },
  { id: 'fish', name: 'Hải Sản Tươi', short: 'Cá', color: '#FB7185', accent: '#FFE4E6', plotId: 'fish_dock' },
  { id: 'veggie', name: 'Wasabi & Rau', short: 'Rau', color: '#22C55E', accent: '#DCFCE7', plotId: 'wasabi_garden' },
  { id: 'seaweed', name: 'Rong & Trà', short: 'Rong', color: '#15803D', accent: '#BBF7D0', plotId: 'nori_rack' }
];

export const FARM_AREA = {
  x0: -9.8,
  y0: -12.4,
  x1: 12.2,
  y1: -6.4,
  gateGx: 1.45,
  gateGy: -6.4
};

export const FARM_PLOTS = [
  {
    id: 'rice_paddy',
    ingredientId: 'rice',
    name: 'Ruộng Lúa Nhật',
    short: 'Ruộng Lúa',
    unlockCost: 0,
    baseGrowSec: 10,
    baseYield: 4,
    gx: 0.2,
    gy: -9.6,
    x0: -2.0,
    y0: -11.8,
    x1: 2.4,
    y1: -7.4,
    harvestSpot: { gx: 0.2, gy: -7.0 }
  },
  {
    id: 'fish_dock',
    ingredientId: 'fish',
    name: 'Bến Ao Cá Tươi',
    short: 'Bến Cá',
    unlockCost: 0,
    baseGrowSec: 12,
    baseYield: 3,
    gx: -6.2,
    gy: -9.2,
    x0: -9.2,
    y0: -11.6,
    x1: -3.4,
    y1: -7.0,
    harvestSpot: { gx: -3.0, gy: -8.6 }
  },
  {
    id: 'wasabi_garden',
    ingredientId: 'veggie',
    name: 'Vườn Wasabi & Rau',
    short: 'Vườn Rau',
    unlockCost: 4500,
    baseGrowSec: 11,
    baseYield: 4,
    gx: 5.3,
    gy: -9.6,
    x0: 3.4,
    y0: -11.8,
    x1: 7.2,
    y1: -7.4,
    harvestSpot: { gx: 5.3, gy: -7.0 }
  },
  {
    id: 'nori_rack',
    ingredientId: 'seaweed',
    name: 'Giàn Rong & Trà Xanh',
    short: 'Giàn Rong',
    unlockCost: 14000,
    baseGrowSec: 13,
    baseYield: 3,
    gx: 9.9,
    gy: -9.6,
    x0: 8.2,
    y0: -11.8,
    x1: 11.6,
    y1: -7.4,
    harvestSpot: { gx: 9.9, gy: -7.0 }
  }
];

// Tòa Nhà Kho Lạnh Độc Lập nằm trên sân đệm riêng giữa Nhà Hàng (gy=0) và Khu Vườn (gy=-6.4)
// Điểm nộp hàng cửa trệt (dropPoint) đặt ở sân đá phía trước-trái (gx: 0.85, gy: -2.35) — cách mái xanh >= 1.3 ô!
export const COLD_STORAGE_SPOT = {
  x0: 2.2,
  y0: -5.2,
  x1: 6.2,
  y1: -2.4,
  gx: 4.2,
  gy: -3.8,
  dropPoint: { gx: 0.85, gy: -2.35 },
  intakeDoor: { gx: 0.85, gy: -2.35 },
  exportDoor: { gx: 4.2, gy: -2.0 },
  doorSpot: { gx: 0.85, gy: -2.35 },
  corridorNodes: {
    farmAxisY: -6.95,
    gate: { gx: 0.85, gy: -6.4 },
    mid: { gx: 0.85, gy: -4.4 },
    drop: { gx: 0.85, gy: -2.35 }
  },
  acUnits: [
    { gx: 6.25, gy: -4.4 },
    { gx: 6.25, gy: -3.2 }
  ]
};

export function getIngredientsForLocation(locIdx = 0) {
  return Number(locIdx) === 1 ? ITALY_INGREDIENTS : SUSHI_INGREDIENTS;
}

export function getFarmPlotsForLocation(locIdx = 0) {
  return Number(locIdx) === 1 ? ITALY_FARM_PLOTS : FARM_PLOTS;
}

export function getIngredientById(id) {
  return (
    SUSHI_INGREDIENTS.find((i) => i.id === id) ||
    ITALY_INGREDIENTS.find((i) => i.id === id) ||
    SUSHI_INGREDIENTS[0]
  );
}

export function getFarmPlotById(plotId) {
  return (
    FARM_PLOTS.find((p) => p.id === plotId) ||
    ITALY_FARM_PLOTS.find((p) => p.id === plotId) ||
    FARM_PLOTS[0]
  );
}

export function getPlotGrowDurationSec(plotId, speedLv = 1) {
  const def = getFarmPlotById(plotId);
  const lv = Math.max(1, Math.min(30, Number(speedLv) || 1));
  const t = (lv - 1) / 29;
  return Number(Math.max(3.5, def.baseGrowSec - t * (def.baseGrowSec - 3.5)).toFixed(1));
}

export function getPlotYieldAmount(plotId, yieldLv = 1) {
  const def = getFarmPlotById(plotId);
  const lv = Math.max(1, Math.min(30, Number(yieldLv) || 1));
  return def.baseYield + Math.floor((lv - 1) * 0.75) + Math.floor((lv - 1) / 4);
}

export function getPlotYieldCost(plotId, yieldLv = 1) {
  if (yieldLv >= 30) return 0;
  let idx = FARM_PLOTS.findIndex((p) => p.id === plotId);
  if (idx < 0) idx = ITALY_FARM_PLOTS.findIndex((p) => p.id === plotId);
  const base = 135 + Math.max(0, idx) * 60;
  return Math.round(base * Math.pow(1.44, Math.max(0, yieldLv - 1)));
}

export function getPlotSpeedCost(plotId, speedLv = 1) {
  if (speedLv >= 30) return 0;
  let idx = FARM_PLOTS.findIndex((p) => p.id === plotId);
  if (idx < 0) idx = ITALY_FARM_PLOTS.findIndex((p) => p.id === plotId);
  const base = 150 + Math.max(0, idx) * 60;
  return Math.round(base * Math.pow(1.45, Math.max(0, speedLv - 1)));
}

export function getColdStorageCap(storageLv = 1) {
  const lv = Math.max(1, Math.min(20, Number(storageLv) || 1));
  const t = (lv - 1) / 19;
  return Math.round(30 + t * 290); // 30 (Lv.1) -> 320 (Lv.20)
}

export function getColdStorageCost(storageLv = 1) {
  if (storageLv >= 20) return 0;
  return Math.round(255 * Math.pow(1.48, Math.max(0, storageLv - 1)));
}

export function getHireFarmerCost(curCount = 1) {
  if (curCount >= 5) return 0;
  return Math.round(385 * Math.pow(2.75, Math.max(0, curCount - 1)));
}

export function getFarmerSpeedCost(speedLv = 1) {
  if (speedLv >= 15) return 0;
  return Math.round(180 * Math.pow(1.44, Math.max(0, speedLv - 1)));
}

export function getFarmerCarryCost(carryLv = 1) {
  if (carryLv >= 15) return 0;
  return Math.round(210 * Math.pow(1.46, Math.max(0, carryLv - 1)));
}

export function getFarmerMoveSpeed(speedLv = 1) {
  return 2.35 + (Math.max(1, speedLv) - 1) * 0.16;
}

export function getFarmerCarryCap(carryLv = 1) {
  const lv = Math.max(1, Math.min(15, Number(carryLv) || 1));
  const t = (lv - 1) / 14;
  return Math.round(4 + t * 20); // 4 (Lv.1) -> 24 (Lv.15)
}

export function createInitialFarmState(previewMode = null, locIdx = 0) {
  const isFarmPreview = previewMode === 'farm' || previewMode === 'italy';
  const isNormalPreview = previewMode === '1';
  const plotDefs = getFarmPlotsForLocation(locIdx);

  const plots = {};
  plotDefs.forEach((p, idx) => {
    plots[p.id] = {
      unlocked: isFarmPreview ? true : isNormalPreview ? idx < 3 : idx < 2,
      yieldLv: isFarmPreview ? 2 : 1,
      speedLv: isFarmPreview ? 2 : 1
    };
  });

  return {
    plots,
    farmers: {
      count: isFarmPreview ? 2 : 1,
      speedLv: isFarmPreview ? 2 : 1,
      carryLv: isFarmPreview ? 2 : 1
    }
  };
}

export function createInitialColdStorage(previewMode = null, locIdx = 0) {
  const isItaly = Number(locIdx) === 1;
  if (isItaly) {
    return {
      storageLv: previewMode === 'italy' ? 6 : 1,
      stock: {
        wheat: previewMode === 'italy' ? 55 : 25,
        tomato: previewMode === 'italy' ? 55 : 25,
        cheese: previewMode === 'italy' ? 50 : 25,
        truffle: previewMode === 'italy' ? 48 : 25
      }
    };
  }
  if (previewMode === 'farm') {
    // Cố tình đặt Cá Tươi = 0 để kiểm chứng cảnh báo Đầu bếp dừng nấu & chạm thu hoạch Bến Cá!
    return {
      storageLv: 2,
      stock: {
        rice: 16,
        fish: 0,
        veggie: 14,
        seaweed: 12
      }
    };
  }
  return {
    storageLv: 1,
    stock: {
      rice: 25,
      fish: 25,
      veggie: 25,
      seaweed: 25
    }
  };
}

export function normalizeFarmState(rawFarm, kitchenDishes, previewMode = null, locIdx = 0) {
  const base = createInitialFarmState(previewMode, locIdx);
  if (!rawFarm || typeof rawFarm !== 'object' || previewMode) return base;

  const plotDefs = getFarmPlotsForLocation(locIdx);
  const isItaly = Number(locIdx) === 1;
  const makiUnlocked = Boolean(kitchenDishes?.maki_cucumber?.unlocked);
  const matchaUnlocked = Boolean(kitchenDishes?.matcha_tea?.unlocked);
  const bruschettaUnlocked = Boolean(kitchenDishes?.bruschetta_fresh?.unlocked);
  const espressoUnlocked = Boolean(kitchenDishes?.espresso_italia?.unlocked);

  const plots = {};
  plotDefs.forEach((p, idx) => {
    const rp = rawFarm.plots?.[p.id];
    const autoOpen = isItaly
      ? idx < 2 ||
        (p.id === 'cheese_farm' && bruschettaUnlocked) ||
        (p.id === 'truffle_grove' && espressoUnlocked)
      : idx < 2 ||
        (p.id === 'wasabi_garden' && makiUnlocked) ||
        (p.id === 'nori_rack' && (makiUnlocked || matchaUnlocked));
    plots[p.id] = {
      unlocked: autoOpen ? true : Boolean(rp?.unlocked),
      yieldLv: Math.max(1, Math.min(30, Math.floor(Number(rp?.yieldLv || 1)))),
      speedLv: Math.max(1, Math.min(30, Math.floor(Number(rp?.speedLv || 1))))
    };
  });

  return {
    plots,
    farmers: {
      count: Math.max(1, Math.min(5, Math.floor(Number(rawFarm.farmers?.count || 1)))),
      speedLv: Math.max(1, Math.min(15, Math.floor(Number(rawFarm.farmers?.speedLv || 1)))),
      carryLv: Math.max(1, Math.min(15, Math.floor(Number(rawFarm.farmers?.carryLv || 1))))
    }
  };
}

export function normalizeColdStorage(rawStorage, previewMode = null, locIdx = 0) {
  const base = createInitialColdStorage(previewMode, locIdx);
  if (!rawStorage || typeof rawStorage !== 'object' || previewMode) return base;

  const storageLv = Math.max(1, Math.min(20, Math.floor(Number(rawStorage.storageLv || 1))));
  const cap = getColdStorageCap(storageLv);
  const rawStock = rawStorage.stock || {};
  const ings = getIngredientsForLocation(locIdx);
  const stock = {};
  ings.forEach((ing) => {
    stock[ing.id] = Math.max(0, Math.min(cap, Math.floor(Number(rawStock[ing.id] ?? 25))));
  });

  return {
    storageLv,
    stock
  };
}
