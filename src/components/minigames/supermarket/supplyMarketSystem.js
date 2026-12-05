// Hệ Thống Kho Hàng Riêng Từng Chi Nhánh, 4 Đại Lý Cung Cấp & Thị Trường Giá Biến Động 5 Phút (0đ Firebase)
import { getDeptWeatherMultiplier } from './weatherSystem';

export const MARKET_CYCLE_MS = 300000; // 5 phút đổi giá thị trường 1 lần
export const MAX_WAREHOUSE_LEVEL = 10;
export const INITIAL_MIGRATION_STOCK = 35;
export const FLASH_BROKER_MAX_PER_CYCLE = 30;
export const AUTO_RESTOCK_UNLOCK_LV = 4;
export const AUTO_RESTOCK_SURCHARGE = 1.18; // Phụ phí tiện lợi +18%

const WAREHOUSE_CAP_BY_LV = [45, 80, 120, 160, 200, 240, 285, 330, 375, 420];

// 4 Đại Lý Cung Cấp Chợ Đầu Mối
export const WHOLESALE_SUPPLIERS = [
  {
    id: 'budget_market',
    name: 'Chợ Đầu Mối',
    shortName: 'Bình Dân',
    priceMult: 0.85,
    baseEtaSec: 15,
    sellBonusMult: 1.0,
    qualityType: 'budget',
    shortageChance: 0.12, // 12% rủi ro móp/thiếu -10% số lượng
    shortageLossRate: 0.1,
    badge: '-15% giá',
    accent: '#22C55E',
    bg: '#DCFCE7',
    desc: 'Rẻ nhất (-15%), giao 15s • 12% rủi ro thiếu nhẹ 10% hàng.'
  },
  {
    id: 'mochi_depot',
    name: 'Tổng Kho Mochi',
    shortName: 'Tổng Kho',
    priceMult: 1.0,
    baseEtaSec: 8,
    sellBonusMult: 1.05,
    qualityType: 'standard',
    shortageChance: 0,
    shortageLossRate: 0,
    badge: 'Đủ 100% • 8s',
    accent: '#3B82F6',
    bg: '#DBEAFE',
    desc: 'Giá chuẩn, giao nhanh 8s • Đủ 100% hàng, bán +5% doanh thu.'
  },
  {
    id: 'organic_farm',
    name: 'Xưởng Hữu Cơ',
    shortName: 'Hữu Cơ',
    priceMult: 1.3,
    baseEtaSec: 22,
    sellBonusMult: 1.35,
    qualityType: 'premium',
    shortageChance: 0,
    shortageLossRate: 0,
    badge: '+35% bán ra',
    accent: '#10B981',
    bg: '#D1FAE5',
    desc: 'Hàng Thượng Hạng (+35% doanh thu & +0.01★ Maps), giao 22s.'
  },
  {
    id: 'flash_broker',
    name: 'Lái Buôn Xả Kho',
    shortName: 'Xả Kho 2s',
    priceMult: 1.0, // Biến động riêng 0.65x -> 1.40x theo chu kỳ!
    baseEtaSec: 2,
    sellBonusMult: 1.0,
    qualityType: 'flash',
    shortageChance: 0,
    shortageLossRate: 0,
    maxPerCycle: FLASH_BROKER_MAX_PER_CYCLE,
    badge: 'Giao 2s!',
    accent: '#F97316',
    bg: '#FFEDD5',
    desc: 'Giao tức thì 2s (tối đa 30/quầy/5p) • Giá dao động 0.65x–1.40x.'
  }
];

export function getSupplierById(supplierId) {
  return WHOLESALE_SUPPLIERS.find((s) => s.id === supplierId) || WHOLESALE_SUPPLIERS[1];
}

export function getWarehouseCapacity(warehouseLv = 1) {
  const idx = Math.max(0, Math.min(WAREHOUSE_CAP_BY_LV.length - 1, (Number(warehouseLv) || 1) - 1));
  return WAREHOUSE_CAP_BY_LV[idx];
}

export function getWarehouseUpgradeCost(warehouseLv = 1, branchCostFloor = 1) {
  if (warehouseLv >= MAX_WAREHOUSE_LEVEL) return 0;
  return Math.round(520 * branchCostFloor * Math.pow(2.15, Math.max(0, warehouseLv - 1)));
}

export function getDeliveryEtaSec(supplier, truckSpeedLv = 1) {
  if (!supplier) return 8;
  // Nâng cấp tốc độ Xe Tải giúp giảm tới -45% thời gian chờ giao hàng nhập kho
  const speedReduction = Math.min(0.45, Math.max(0, (Number(truckSpeedLv) || 1) - 1) * 0.05);
  const minEta = supplier.id === 'flash_broker' ? 1.5 : 3;
  return Math.max(minEta, Number((supplier.baseEtaSec * (1 - speedReduction)).toFixed(1)));
}

export function getMarketBucket(now = Date.now()) {
  return Math.floor(now / MARKET_CYCLE_MS);
}

export function getMarketCycleRemainingSec(now = Date.now()) {
  const remMs = MARKET_CYCLE_MS - (now % MARKET_CYCLE_MS);
  return Math.max(0, Math.ceil(remMs / 1000));
}

export function getMarketPreviewParam() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('marketPreview') === '1';
  } catch {
    return false;
  }
}

// Hàm băm chuỗi xác định (FNV-1a 32-bit) -> [0, 1) để 2 máy luôn thấy cùng 1 bảng giá
function hashToUnit(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function rawMarketMultForBucket(roomId, deptId, bucket) {
  const u1 = hashToUnit(`${roomId || 'mochi'}_${deptId}_${bucket}`);
  const u2 = hashToUnit(`${deptId}_wave_${bucket}`);
  // Phân bố mượt trong khoảng 0.65x -> 1.45x (có tỉ lệ hợp lý chạm Giá Đáy & Sốt Giá)
  const blended = u1 * 0.72 + u2 * 0.28;
  return Number((0.65 + blended * 0.8).toFixed(2));
}

export function getDeptMarketSnapshot(
  roomId = 'mochi',
  deptId = 'bakery',
  { now = Date.now(), weatherType = null, previewMode = false } = {}
) {
  const bucket = getMarketBucket(now);
  const history = [];
  for (let i = 5; i >= 0; i--) {
    let m = rawMarketMultForBucket(roomId, deptId, bucket - i);
    if (i === 0 && weatherType) {
      const wMult = getDeptWeatherMultiplier(deptId, weatherType);
      if (wMult >= 2) {
        m = Math.min(1.45, Number((m * 1.1).toFixed(2)));
      }
    }
    history.push(m);
  }

  let marketMult = history[history.length - 1];

  // Chế độ kiểm thử nhanh ?marketPreview=1: ép rõ Giá Đáy & Sốt Giá để kiểm tra trực quan
  if (previewMode) {
    if (deptId === 'bakery' || deptId === 'produce') {
      marketMult = deptId === 'produce' ? 0.68 : 0.76;
      history[history.length - 1] = marketMult;
    } else if (deptId === 'meat' || deptId === 'fish') {
      marketMult = 1.38;
      history[history.length - 1] = marketMult;
    }
  }

  // Hệ số riêng của Lái Buôn Xả Kho (0.65x -> 1.40x)
  const flashU = hashToUnit(`flash_${roomId || 'mochi'}_${deptId}_${bucket}`);
  let flashMult = Number((0.65 + flashU * 0.75).toFixed(2));
  if (previewMode && deptId === 'bakery') {
    flashMult = 0.72;
  }

  const status =
    marketMult <= 0.82 ? 'bottom' : marketMult >= 1.18 ? 'surge' : 'normal';

  return {
    bucket,
    deptId,
    marketMult,
    flashMult,
    history,
    status
  };
}

/**
 * Giá bán gốc thuần (chỉ gồm basePrice, level, qualityLv, starMult, branchMult — KHÔNG gồm buff tạm thời)
 * Đảm bảo biên lợi nhuận gộp luôn dương & chân thực ở cả 6 Chi Nhánh!
 */
export function getRawBaseSellPrice(deptDef, deptState, branchMult = 1, starMult = 1) {
  if (!deptDef || !deptState || (deptState.level || 0) <= 0) return deptDef?.basePrice || 5;
  const lvScale = 1 + (deptState.level - 1) * 0.16;
  const qualityMult = 1 + ((deptState.qualityLv || 1) - 1) * 0.18;
  return Math.max(1, Math.round(deptDef.basePrice * lvScale * qualityMult * starMult * branchMult));
}

export function getUnitPurchaseInfo(
  deptDef,
  deptState,
  { branchMult = 1, starMult = 1, supplierId = 'mochi_depot', marketSnap }
) {
  const rawSell = getRawBaseSellPrice(deptDef, deptState, branchMult, starMult);
  const baseUnitCost = Math.max(1, Math.round(rawSell * 0.36));
  const supplier = getSupplierById(supplierId);
  const effSupplierMult =
    supplier.id === 'flash_broker'
      ? marketSnap?.flashMult ?? 1.0
      : supplier.priceMult;
  const marketMult = marketSnap?.marketMult ?? 1.0;

  // Với Lái Buôn Xả Kho: dùng thẳng flashMult (dao động 0.65x-1.40x) so với giá gốc, tránh nhân kép quá đà
  const unitCost =
    supplier.id === 'flash_broker'
      ? Math.max(1, Math.round(baseUnitCost * effSupplierMult))
      : Math.max(1, Math.round(baseUnitCost * marketMult * effSupplierMult));

  const effectiveSell = Math.max(1, Math.round(rawSell * supplier.sellBonusMult));
  const marginPct = Math.max(
    10,
    Math.min(92, Math.round(((effectiveSell - unitCost) / effectiveSell) * 100))
  );

  return {
    rawSell,
    baseUnitCost,
    unitCost,
    effectiveSell,
    marginPct,
    effSupplierMult
  };
}

// =========================================================================
// QUẢN LÝ TỒN KHO RIÊNG TỪNG CHI NHÁNH (MIGRATION AN TOÀN + TIÊU HAO)
// =========================================================================
export function createDeptStockEntry(initialQty = INITIAL_MIGRATION_STOCK) {
  return {
    stock: Math.max(0, Math.floor(Number(initialQty) || 0)),
    standardStock: 0,
    premiumStock: 0
  };
}

export function normalizeBranchInventory(rawInv, departments = {}, defaultStock = INITIAL_MIGRATION_STOCK) {
  const inv = {};
  const src = rawInv && typeof rawInv === 'object' ? rawInv : {};
  Object.keys(departments || {}).forEach((deptId) => {
    const isUnlocked = (departments[deptId]?.level || 0) > 0;
    const entry = src[deptId];
    if (entry && typeof entry === 'object') {
      inv[deptId] = {
        stock: Math.max(0, Math.floor(Number(entry.stock ?? 0))),
        standardStock: Math.max(0, Math.floor(Number(entry.standardStock ?? 0))),
        premiumStock: Math.max(0, Math.floor(Number(entry.premiumStock ?? 0)))
      };
    } else {
      inv[deptId] = createDeptStockEntry(isUnlocked ? defaultStock : 0);
    }
  });
  return inv;
}

export function getDeptStockBreakdown(inventory, deptId) {
  const e = inventory?.[deptId];
  if (!e || typeof e !== 'object') {
    return { stock: 0, standardStock: 0, premiumStock: 0, total: 0 };
  }
  const stock = Math.max(0, Math.floor(Number(e.stock || 0)));
  const standardStock = Math.max(0, Math.floor(Number(e.standardStock || 0)));
  const premiumStock = Math.max(0, Math.floor(Number(e.premiumStock || 0)));
  return {
    stock,
    standardStock,
    premiumStock,
    total: stock + standardStock + premiumStock
  };
}

export function getDeptTotalStock(inventory, deptId) {
  return getDeptStockBreakdown(inventory, deptId).total;
}

/**
 * Tiêu hao tồn kho khi khách mua hàng (ưu tiên trừ hàng Hữu Cơ premium -> Chuẩn standard -> Thường stock)
 * Trả về { consumed, sellBonusMult, usedPremium, remainingTotal }
 */
export function consumeDeptStockInPlace(inventory, deptId, qty = 1) {
  if (!inventory) return { consumed: 0, sellBonusMult: 1, usedPremium: false, remainingTotal: 0 };
  if (!inventory[deptId]) {
    inventory[deptId] = createDeptStockEntry(0);
  }
  const e = inventory[deptId];
  let need = Math.max(1, Math.floor(Number(qty) || 1));
  let consumed = 0;
  let usedPremium = false;
  let usedStandard = false;

  if (e.premiumStock > 0 && need > 0) {
    const take = Math.min(e.premiumStock, need);
    e.premiumStock -= take;
    consumed += take;
    need -= take;
    usedPremium = true;
  }
  if (e.standardStock > 0 && need > 0) {
    const take = Math.min(e.standardStock, need);
    e.standardStock -= take;
    consumed += take;
    need -= take;
    usedStandard = true;
  }
  if (e.stock > 0 && need > 0) {
    const take = Math.min(e.stock, need);
    e.stock -= take;
    consumed += take;
    need -= take;
  }

  const sellBonusMult = usedPremium ? 1.35 : usedStandard ? 1.05 : 1.0;
  const remainingTotal = (e.stock || 0) + (e.standardStock || 0) + (e.premiumStock || 0);
  return { consumed, sellBonusMult, usedPremium, remainingTotal };
}

export function addDeptStockInPlace(inventory, deptId, qty, qualityType = 'budget', cap = 420) {
  if (!inventory) return 0;
  if (!inventory[deptId]) inventory[deptId] = createDeptStockEntry(0);
  const e = inventory[deptId];
  const currentTotal = (e.stock || 0) + (e.standardStock || 0) + (e.premiumStock || 0);
  const roomLeft = Math.max(0, cap - currentTotal);
  const addQty = Math.min(roomLeft, Math.max(0, Math.floor(Number(qty) || 0)));
  if (addQty <= 0) return 0;
  if (qualityType === 'premium') {
    e.premiumStock = (e.premiumStock || 0) + addQty;
  } else if (qualityType === 'standard') {
    e.standardStock = (e.standardStock || 0) + addQty;
  } else {
    e.stock = (e.stock || 0) + addQty;
  }
  return addQty;
}

export function getBranchInventorySummary(departments = {}, zones = {}, inventory = {}, warehouseLv = 1) {
  const cap = getWarehouseCapacity(warehouseLv);
  const outOfStockIds = [];
  const lowStockIds = [];
  let totalUnlocked = 0;

  Object.entries(departments || {}).forEach(([deptId, ds]) => {
    if (!ds || (ds.level || 0) <= 0) return;
    totalUnlocked += 1;
    const total = getDeptTotalStock(inventory, deptId);
    if (total <= 0) {
      outOfStockIds.push(deptId);
    } else if (total / cap < 0.15) {
      lowStockIds.push(deptId);
    }
  });

  return {
    cap,
    totalUnlocked,
    outOfStockIds,
    lowStockIds,
    hasAlert: outOfStockIds.length > 0 || lowStockIds.length > 0
  };
}
