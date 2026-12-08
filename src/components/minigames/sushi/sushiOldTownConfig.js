// Cấu hình Đại Mở Rộng 8 Phân Khu Phố Cổ (loc_0 — Tiệm Sushi Phố Cổ Ban Ngày Mùa Xuân)
// Toàn bộ tọa độ Zero-Overlap trên lưới Isometric 3400x2200

// Ranh giới mặt đường nhựa 2 làn phía Nam (100% 8 phân khu kinh doanh nằm phía Bắc của vỉa hè/đường!)
export const ROAD_NORTH_EDGE_ROW = 17.6;
export const ROAD_SOUTH_EDGE_ROW = 21.0;

export const OLD_TOWN_AREAS = {
  souvenirMarket: {
    id: 'souvenirMarket',
    name: 'Chợ Phố Cổ & Đồ Lưu Niệm',
    short: 'Chợ Phố Cổ',
    x0: -7.6,
    y0: 2.2,
    x1: -1.2,
    y1: 10.2,
    gx: -4.4,
    gy: 6.2,
    unlockCost: 28000,
    baseUpgradeCost: 12000,
    costGrowth: 1.55,
    maxLv: 20,
    panel: 'business',
    sub: 'marketing'
  },
  processingPlant: {
    id: 'processingPlant',
    name: 'Xưởng Sơ Chế & Kho Lạnh Lớn',
    short: 'Xưởng Sơ Chế',
    x0: 13.4,
    y0: -10.8,
    x1: 21.8,
    y1: -2.4,
    gx: 17.6,
    gy: -6.6,
    unlockCost: 240000,
    baseUpgradeCost: 85000,
    costGrowth: 1.62,
    maxLv: 20,
    panel: 'farm',
    sub: 'storage'
  },
  gardenVip: {
    id: 'gardenVip',
    name: 'Phòng VIP Sân Vườn (3 Chòi)',
    short: 'VIP Sân Vườn',
    bridge: { x0: 18.9, y0: 4.2, x1: 20.6, y1: 5.8 },
    x0: 20.6,
    y0: 0.2,
    x1: 28.6,
    y1: 10.6,
    gx: 24.6,
    gy: 5.4,
    unlockCost: 650000,
    pavilions: [
      { id: 'pav1', gx: 23.0, gy: 2.4, x0: 21.5, y0: 1.1, x1: 24.5, y1: 3.7 },
      { id: 'pav2', gx: 26.4, gy: 5.4, x0: 24.9, y0: 4.1, x1: 27.9, y1: 6.7 },
      { id: 'pav3', gx: 23.0, gy: 8.4, x0: 21.5, y0: 7.1, x1: 24.5, y1: 9.7 }
    ],
    panel: 'dining',
    sub: 'vip'
  },
  sakeStage: {
    id: 'sakeStage',
    name: 'Sân Khấu & Quầy Bar Sake',
    short: 'Bar Sake',
    // Lùi hoàn toàn về phía sau vỉa hè (liền kề phía Bắc VIP Sân Vườn, cách Xưởng Sơ Chế 1.2 ô, cách Kênh 1.0 ô!)
    x0: 23.0,
    y0: -9.6,
    x1: 28.4,
    y1: -1.6,
    gx: 25.7,
    gy: -5.6,
    unlockCost: 1200000,
    baseUpgradeCost: 320000,
    costGrowth: 1.65,
    maxLv: 20,
    panel: 'dining',
    sub: 'sake'
  },
  staffLounge: {
    id: 'staffLounge',
    name: 'Phòng Nghỉ & Đào Tạo NV',
    short: 'Đào Tạo NV',
    // Lùi hoàn toàn về khu đất xanh phía Bắc Xưởng Sơ Chế & phía Đông Nông Trại (cách tối thiểu 1.8 ô!)
    x0: 14.0,
    y0: -17.6,
    x1: 19.2,
    y1: -12.6,
    gx: 16.6,
    gy: -15.1,
    unlockCost: 420000,
    baseUpgradeCost: 130000,
    costGrowth: 1.6,
    maxLv: 20,
    panel: 'staff',
    sub: 'training'
  }
};

export function getOldTownZoneCost(zoneId, curLv = 0) {
  const def = OLD_TOWN_AREAS[zoneId];
  if (!def) return 0;
  if (curLv <= 0) return def.unlockCost;
  if (curLv >= (def.maxLv || 20)) return 0;
  const growth = def.costGrowth || 1.6;
  return Math.round((def.baseUpgradeCost || 12000) * Math.pow(growth, curLv - 1));
}

export function getFarmQualityCost(curLv = 0) {
  if (curLv >= 10) return 0;
  return Math.round(25000 * Math.pow(1.75, Math.max(0, curLv)));
}

export function getPremiumFishCost(curLv = 0) {
  if (curLv >= 10) return 0;
  return Math.round(25000 * Math.pow(1.75, Math.max(0, curLv)));
}

export function createInitialOldTownZones(isFullPreview = false) {
  return {
    souvenirMarket: { level: isFullPreview ? 6 : 0 },
    processingPlant: { level: isFullPreview ? 6 : 0 },
    sakeStage: { level: isFullPreview ? 6 : 0 },
    staffLounge: { level: isFullPreview ? 6 : 0 },
    farmQualityLv: isFullPreview ? 5 : 0,
    premiumFishLv: isFullPreview ? 5 : 0
  };
}

export function normalizeOldTownZones(raw, isFullPreview = false) {
  const base = createInitialOldTownZones(isFullPreview);
  if (!raw || typeof raw !== 'object' || isFullPreview) return base;
  return {
    souvenirMarket: { level: Math.max(0, Math.min(20, Math.floor(Number(raw.souvenirMarket?.level || 0)))) },
    processingPlant: { level: Math.max(0, Math.min(20, Math.floor(Number(raw.processingPlant?.level || 0)))) },
    sakeStage: { level: Math.max(0, Math.min(20, Math.floor(Number(raw.sakeStage?.level || 0)))) },
    staffLounge: { level: Math.max(0, Math.min(20, Math.floor(Number(raw.staffLounge?.level || 0)))) },
    farmQualityLv: Math.max(0, Math.min(10, Math.floor(Number(raw.farmQualityLv || 0)))),
    premiumFishLv: Math.max(0, Math.min(10, Math.floor(Number(raw.premiumFishLv || 0))))
  };
}

// Tính toàn bộ buff gameplay từ 8 Phân Khu Phố Cổ (chỉ cộng hưởng khi ở loc_0 hoặc tương ứng)
export function getOldTownBuffs(oldTownZones = {}) {
  const z = oldTownZones || {};
  const mLv = z.souvenirMarket?.level || 0;
  const pLv = z.processingPlant?.level || 0;
  const sLv = z.sakeStage?.level || 0;
  const lLv = z.staffLounge?.level || 0;
  const qLv = z.farmQualityLv || 0;
  const fLv = z.premiumFishLv || 0;

  return {
    // 1. Chợ Phố Cổ: doanh thu thụ động/phút (được giới hạn trần chống lạm phát ở engine/estimate) & +15%..+65% lưu lượng khách
    marketPassivePerMin: mLv > 0 ? Math.round(75 * Math.pow(1.18, mLv - 1)) : 0,
    marketTrafficMult: mLv > 0 ? 1 + 0.15 + ((mLv - 1) / 19) * 0.5 : 1.0,
    // 2. Giống Hữu Cơ Trang Trại: +5%..+30% tỉ lệ nguyên liệu thượng hạng (+25% giá)
    organicChance: qLv > 0 ? Math.min(0.3, 0.05 + (qLv - 1) * (0.25 / 9)) : 0,
    // 3. Bể Hải Sản Cao Cấp: +10%..+50% giá món Sashimi/Otoro/Ikura/Unagi
    premiumFishMult: fLv > 0 ? 1 + 0.1 + ((fLv - 1) / 9) * 0.4 : 1.0,
    // 4. Xưởng Sơ Chế: +40..+400 sức chứa Kho Lạnh, -10%..-40% thời gian nấu, +20%..+60% hiệu suất nông trại
    extraStorageCap: pLv > 0 ? Math.round(40 + ((pLv - 1) / 19) * 360) : 0,
    cookTimeMult: pLv > 0 ? 1 - (0.1 + ((pLv - 1) / 19) * 0.3) : 1.0,
    farmSpeedMult: pLv > 0 ? 1 + 0.2 + ((pLv - 1) / 19) * 0.4 : 1.0,
    // 5. Sân Khấu & Quầy Bar Sake: doanh thu thụ động Bar (có trần chống lạm phát), +15%..+55% Tip, +4s..+10s kiên nhẫn VIP/Phê Bình
    sakePassivePerMin: sLv > 0 ? Math.round(110 * Math.pow(1.2, sLv - 1)) : 0,
    sakeTipMult: sLv > 0 ? 1 + 0.15 + ((sLv - 1) / 19) * 0.4 : 1.0,
    extraPatienceSec: sLv > 0 ? Math.round(4 + ((sLv - 1) / 19) * 6) : 0,
    // 6. Phòng Nghỉ & Đào Tạo NV: +10%..+50% tốc di chuyển/dọn bàn, +5%..+30% tỉ lệ Món Tuyệt Hảo x1.6!
    staffTrainSpeedMult: lLv > 0 ? 1 + 0.1 + ((lLv - 1) / 19) * 0.4 : 1.0,
    perfectDishChance: lLv > 0 ? Math.min(0.3, 0.05 + ((lLv - 1) / 19) * 0.25) : 0
  };
}
