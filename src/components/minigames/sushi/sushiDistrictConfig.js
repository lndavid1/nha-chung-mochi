// Cấu hình 15 Khu Vực Kinh Doanh Mở Rộng (District Zones) cho cả Màn 1 Nhật Bản ($) & Màn 2 Ý (€)
// Kinh tế chuẩn 1x, không nhân lạm phát, toàn bộ Buff cộng gộp Additive (1 + sum(bonuses))

export const DISTRICT_MAX_LV = 25;

export const DISTRICT_CLUSTERS = [
  { id: 'all', labelJp: 'Tất cả (15)', labelIt: 'Tất cả (15)', gx: 6.0, gy: 6.0, zoom: 0.56 },
  { id: 'south', labelJp: 'Phố Nam (4)', labelIt: 'Phố Nam (4)', gx: 2.0, gy: 24.5, zoom: 0.66 },
  { id: 'northwest', labelJp: 'Tây-Bắc (4)', labelIt: 'Tây-Bắc (4)', gx: -15.5, gy: 1.0, zoom: 0.66 },
  { id: 'northeast', labelJp: 'Bắc-Đông (4)', labelIt: 'Bắc-Đông (4)', gx: 17.0, gy: -13.5, zoom: 0.64 },
  { id: 'canal', labelJp: 'Bờ Kênh (3)', labelIt: 'Bờ Kênh (3)', gx: 38.5, gy: 12.0, zoom: 0.62 }
];

// Toàn bộ tọa độ lưới Isometric Zero-Overlap (đệm lối đi >= 1.2 ô, không chạm đường 17.6..21.0, không chạm kênh 29.4..35.2)
export const DISTRICT_ZONES = [
  // ================= CỤM 1: PHỐ NAM (south — đối diện bờ Nam đường nhựa gy: 23.4..28.0) =================
  {
    id: 'zone_bakery',
    cluster: 'south',
    nameJp: 'Tiệm Bánh Mochi & Dango',
    shortJp: 'Tiệm Mochi',
    nameIt: 'Tiệm Tiramisu & Cannoli',
    shortIt: 'Tiệm Tiramisu',
    unlockCost: 18000,
    baseUpgrade: 8500,
    baseIncome: 650,
    buffType: 'guestSpawnRate',
    perLv: 0.015,
    buffLabel: (lv) => `Khách đến +${(lv * 1.5).toFixed(1)}%`,
    accent: '#F472B6',
    x0: -14.0,
    y0: 23.4,
    x1: -8.4,
    y1: 28.0,
    gx: -11.2,
    gy: 25.7
  },
  {
    id: 'zone_arcade',
    cluster: 'south',
    nameJp: 'Phố Đèn Lồng & Gacha',
    shortJp: 'Phố Gacha',
    nameIt: 'Phố Tranh & Tiệm Hoa',
    shortIt: 'Phố Hoa Ý',
    unlockCost: 140000,
    baseUpgrade: 58000,
    baseIncome: 3200,
    buffType: 'queuePatienceSec',
    perLv: 0.5,
    buffLabel: (lv) => `Kiên nhẫn +${(lv * 0.5).toFixed(1)}s`,
    accent: '#FB923C',
    x0: -6.8,
    y0: 23.4,
    x1: -1.2,
    y1: 28.0,
    gx: -4.0,
    gy: 25.7
  },
  {
    id: 'zone_grill',
    cluster: 'south',
    nameJp: 'Quán Xiên Yakitori',
    shortJp: 'Quán Yakitori',
    nameIt: 'Quán Tapas & Phô Mai',
    shortIt: 'Quán Tapas',
    unlockCost: 480000,
    baseUpgrade: 185000,
    baseIncome: 9500,
    buffType: 'repGainBonus',
    perLv: 0.02,
    buffLabel: (lv) => `Danh tiếng +${lv * 2}% • +1★/3p`,
    accent: '#EF4444',
    x0: 4.4,
    y0: 23.4,
    x1: 10.0,
    y1: 28.0,
    gx: 7.2,
    gy: 25.7
  },
  {
    id: 'zone_museum',
    cluster: 'south',
    nameJp: 'Bảo Tàng Ẩm Thực Cổ',
    shortJp: 'Bảo Tàng',
    nameIt: 'Phòng Trưng Bày Tuscany',
    shortIt: 'Phòng Tranh',
    unlockCost: 1800000,
    baseUpgrade: 650000,
    baseIncome: 28000,
    buffType: 'tipBonus',
    perLv: 0.016,
    buffLabel: (lv) => `Tiền Tip +${(lv * 1.6).toFixed(1)}%`,
    accent: '#6366F1',
    x0: 11.8,
    y0: 23.4,
    x1: 17.8,
    y1: 28.0,
    gx: 14.8,
    gy: 25.7
  },

  // ================= CỤM 2: PHỐ TÂY-BẮC (northwest — cụm 2x2 quanh phố đi bộ Tây-Bắc) =================
  {
    id: 'zone_teahouse',
    cluster: 'northwest',
    nameJp: 'Trà Đạo & Wagashi',
    shortJp: 'Trà Đạo',
    nameIt: 'Tiệm Bánh Mì & Cà Phê',
    shortIt: 'Tiệm Cà Phê',
    unlockCost: 35000,
    baseUpgrade: 16000,
    baseIncome: 1150,
    buffType: 'eatSpeedBonus',
    perLv: 0.012,
    buffLabel: (lv) => `Ăn nhanh +${(lv * 1.2).toFixed(1)}%`,
    accent: '#22C55E',
    x0: -20.2,
    y0: 1.8,
    x1: -14.8,
    y1: 6.4,
    gx: -17.5,
    gy: 4.1
  },
  {
    id: 'zone_streetfood',
    cluster: 'northwest',
    nameJp: 'Hẻm Ramen & Takoyaki',
    shortJp: 'Hẻm Ramen',
    nameIt: 'Tiệm Kem Gelateria',
    shortIt: 'Gelateria',
    unlockCost: 90000,
    baseUpgrade: 38000,
    baseIncome: 2400,
    buffType: 'walkInGuests',
    perLv: 0.015,
    buffLabel: (lv) => `Khách đi bộ +${(lv * 1.5).toFixed(1)}%`,
    accent: '#F59E0B',
    x0: -20.2,
    y0: 8.0,
    x1: -14.8,
    y1: 12.6,
    gx: -17.5,
    gy: 10.3
  },
  {
    id: 'zone_craft',
    cluster: 'northwest',
    nameJp: 'Tiệm Thuê Kimono',
    shortJp: 'Tiệm Kimono',
    nameIt: 'Xưởng Gốm Địa Trung Hải',
    shortIt: 'Xưởng Gốm',
    unlockCost: 220000,
    baseUpgrade: 92000,
    baseIncome: 5200,
    buffType: 'vipChanceBonus',
    perLv: 0.012,
    buffLabel: (lv) => `Tỷ lệ VIP +${(lv * 1.2).toFixed(1)}%`,
    accent: '#EC4899',
    x0: -20.2,
    y0: -5.4,
    x1: -14.8,
    y1: -0.8,
    gx: -17.5,
    gy: -3.1
  },
  {
    id: 'zone_mill',
    cluster: 'northwest',
    nameJp: 'Xưởng Matcha & Đậu Phụ',
    shortJp: 'Xưởng Matcha',
    nameIt: 'Xưởng Ép Dầu Ô-liu',
    shortIt: 'Xưởng Ô-liu',
    unlockCost: 520000,
    baseUpgrade: 210000,
    baseIncome: 11000,
    buffType: 'drinkDessertPrice',
    perLv: 0.02,
    buffLabel: (lv) => `Giá đồ uống/bánh +${lv * 2}%`,
    accent: '#16A34A',
    x0: -13.2,
    y0: -11.4,
    x1: -7.8,
    y1: -6.8,
    gx: -10.5,
    gy: -9.1
  },

  // ================= CỤM 3: SẢN XUẤT BẮC & ĐÔNG-BẮC (northeast — phía Bắc/Đông-Bắc Nông Trại & Xưởng) =================
  {
    id: 'zone_brewery',
    cluster: 'northeast',
    nameJp: 'Hầm Ủ Sake Gia Truyền',
    shortJp: 'Hầm Sake',
    nameIt: 'Hầm Vang Đỏ Tuscany',
    shortIt: 'Hầm Vang',
    unlockCost: 850000,
    baseUpgrade: 340000,
    baseIncome: 17500,
    buffType: 'vipSpendBonus',
    perLv: 0.018,
    buffLabel: (lv) => `VIP chi tiêu +${(lv * 1.8).toFixed(1)}%`,
    accent: '#9F1239',
    x0: 5.2,
    y0: -18.2,
    x1: 10.8,
    y1: -13.6,
    gx: 8.0,
    gy: -15.9
  },
  {
    id: 'zone_seasoning',
    cluster: 'northeast',
    nameJp: 'Xưởng Nước Tương Cổ',
    shortJp: 'Xưởng Tương',
    nameIt: 'Xưởng Giấm Balsamic',
    shortIt: 'Xưởng Giấm',
    unlockCost: 1400000,
    baseUpgrade: 520000,
    baseIncome: 24000,
    buffType: 'allDishPrice',
    perLv: 0.015,
    buffLabel: (lv) => `Giá mọi món +${(lv * 1.5).toFixed(1)}%`,
    accent: '#92400E',
    x0: 12.4,
    y0: -18.2,
    x1: 18.0,
    y1: -13.6,
    gx: 15.2,
    gy: -15.9
  },
  {
    id: 'zone_greenhouse',
    cluster: 'northeast',
    nameJp: 'Nhà Kính Wasabi Quý',
    shortJp: 'Nhà Kính',
    nameIt: 'Nhà Kính Nấm & Cà Chua',
    shortIt: 'Nhà Kính Ý',
    unlockCost: 2200000,
    baseUpgrade: 780000,
    baseIncome: 32000,
    buffType: 'autoStockPerMin',
    perLv: 1,
    buffLabel: (lv) => `Tự nhập +${1 + Math.floor(lv / 5)} mỗi NL/p`,
    accent: '#0D9488',
    x0: 19.6,
    y0: -18.2,
    x1: 25.4,
    y1: -13.6,
    gx: 22.5,
    gy: -15.9
  },
  {
    id: 'zone_export',
    cluster: 'northeast',
    nameJp: 'Trạm Xuất Khẩu Đặc Sản',
    shortJp: 'Trạm Xuất Khẩu',
    nameIt: 'Trạm Xuất Khẩu Hàng Ý',
    shortIt: 'Xuất Khẩu Ý',
    unlockCost: 3800000,
    baseUpgrade: 1350000,
    baseIncome: 56000,
    buffType: 'deliveryRewardBonus',
    perLv: 0.025,
    buffLabel: (lv) => `Thưởng giao hàng +${(lv * 2.5).toFixed(1)}%`,
    accent: '#0284C7',
    x0: 23.0,
    y0: -10.4,
    x1: 28.2,
    y1: -5.2,
    gx: 25.6,
    gy: -7.8
  },

  // ================= CỤM 4: BỜ KÊNH ĐÔNG-NAM (canal — bờ Đông kênh nước x >= 35.6) =================
  {
    id: 'zone_spa',
    cluster: 'canal',
    nameJp: 'Suối Onsen & Ryokan',
    shortJp: 'Suối Onsen',
    nameIt: 'Biệt Thự Villa Spa',
    shortIt: 'Villa Spa',
    unlockCost: 3200000,
    baseUpgrade: 1150000,
    baseIncome: 48000,
    buffType: 'criticFreqBonus',
    perLv: 0.015,
    buffLabel: (lv) => `Phê Bình nhanh +${(lv * 1.5).toFixed(1)}%`,
    accent: '#06B6D4',
    x0: 36.2,
    y0: -1.4,
    x1: 42.2,
    y1: 4.4,
    gx: 39.2,
    gy: 1.5
  },
  {
    id: 'zone_cruise',
    cluster: 'canal',
    nameJp: 'Bến Thuyền Thưởng Trà',
    shortJp: 'Bến Thuyền',
    nameIt: 'Bến Thuyền Gondola',
    shortIt: 'Bến Gondola',
    unlockCost: 5500000,
    baseUpgrade: 1950000,
    baseIncome: 78000,
    buffType: 'tipBonus',
    perLv: 0.02,
    buffLabel: (lv) => `Tip +${lv * 2}% • Mở thuyền kênh`,
    accent: '#2563EB',
    x0: 35.6,
    y0: 6.4,
    x1: 41.2,
    y1: 11.4,
    gx: 38.4,
    gy: 8.9
  },
  {
    id: 'zone_landmark',
    cluster: 'canal',
    nameJp: 'Quảng Trường Tháp Ngũ Trùng',
    shortJp: 'Tháp Ngũ Trùng',
    nameIt: 'Quảng Trường Tháp Chuông',
    shortIt: 'Tháp Chuông',
    unlockCost: 9500000,
    baseUpgrade: 3400000,
    baseIncome: 135000,
    buffType: 'globalRevenueBonus',
    perLv: 0.02,
    buffLabel: (lv) => `Doanh thu +${lv * 2}% • Tốc NV +${lv}%`,
    accent: '#D97706',
    x0: 36.2,
    y0: 22.6,
    x1: 43.2,
    y1: 29.2,
    gx: 39.7,
    gy: 25.9
  }
];

export const DISTRICT_ZONE_BY_ID = Object.fromEntries(DISTRICT_ZONES.map((z) => [z.id, z]));

export function getDistrictZoneMeta(zone, locIdx = 0) {
  const isIt = Number(locIdx) === 1;
  return {
    name: isIt ? zone.nameIt : zone.nameJp,
    short: isIt ? zone.shortIt : zone.shortJp
  };
}

export function getDistrictVisualTier(lv = 0) {
  const n = Math.max(0, Math.floor(Number(lv) || 0));
  if (n <= 0) return 0;
  if (n <= 4) return 1;
  if (n <= 12) return 2;
  return 3;
}

export function getDistrictUpgradeCost(zone, curLv = 0) {
  if (!zone) return 0;
  const lv = Math.max(0, Math.floor(Number(curLv) || 0));
  if (lv <= 0) return zone.unlockCost;
  if (lv >= DISTRICT_MAX_LV) return 0;
  return Math.round(zone.baseUpgrade * Math.pow(1.48, lv - 1));
}

export function getDistrictIncomePerMin(zone, lv = 0) {
  if (!zone) return 0;
  const n = Math.max(0, Math.floor(Number(lv) || 0));
  if (n <= 0) return 0;
  return Math.round(zone.baseIncome * n * Math.pow(1.16, n - 1));
}

export function getTotalDistrictIncomePerMin(districtZones) {
  if (!districtZones || typeof districtZones !== 'object') return 0;
  let total = 0;
  for (let i = 0; i < DISTRICT_ZONES.length; i++) {
    const z = DISTRICT_ZONES[i];
    const lv = Math.max(0, Math.floor(Number(districtZones[z.id] || 0)));
    if (lv > 0) total += getDistrictIncomePerMin(z, lv);
  }
  return total;
}

export function countUnlockedDistrictZones(districtZones) {
  if (!districtZones || typeof districtZones !== 'object') return 0;
  let count = 0;
  for (let i = 0; i < DISTRICT_ZONES.length; i++) {
    if (Number(districtZones[DISTRICT_ZONES[i].id] || 0) > 0) count++;
  }
  return count;
}

export function createInitialDistrictZones(isFullPreview = false) {
  const out = {};
  const previewLvs = [3, 8, 15];
  DISTRICT_ZONES.forEach((z, idx) => {
    out[z.id] = isFullPreview ? previewLvs[idx % previewLvs.length] : 0;
  });
  return out;
}

export function normalizeDistrictZones(raw, isFullPreview = false) {
  const base = createInitialDistrictZones(isFullPreview);
  if (!raw || typeof raw !== 'object' || isFullPreview) return base;
  DISTRICT_ZONES.forEach((z) => {
    const v = Math.floor(Number(raw[z.id] || 0));
    base[z.id] = Math.max(0, Math.min(DISTRICT_MAX_LV, Number.isFinite(v) ? v : 0));
  });
  return base;
}

// Tính toàn bộ Buff cộng gộp Additive (1 + sum(bonuses)) từ 15 khu
export function getDistrictBuffs(districtZones) {
  const b = {
    guestSpawnMult: 1,
    queuePatienceSec: 0,
    repGainMult: 1,
    hasAutoStar: false,
    tipBonus: 0,
    eatSpeedMult: 1,
    walkInBonus: 0,
    vipChanceBonus: 0,
    drinkDessertMult: 1,
    vipSpendMult: 1,
    allDishPriceMult: 1,
    autoStockPerMin: 0,
    deliveryRewardMult: 1,
    criticFreqMult: 1,
    hasCruiseBoats: false,
    globalRevenueMult: 1,
    staffSpeedMult: 1
  };
  if (!districtZones || typeof districtZones !== 'object') return b;

  for (let i = 0; i < DISTRICT_ZONES.length; i++) {
    const z = DISTRICT_ZONES[i];
    const lv = Math.max(0, Math.min(DISTRICT_MAX_LV, Math.floor(Number(districtZones[z.id] || 0))));
    if (lv <= 0) continue;
    switch (z.buffType) {
      case 'guestSpawnRate':
        b.guestSpawnMult += lv * z.perLv;
        break;
      case 'queuePatienceSec':
        b.queuePatienceSec += lv * z.perLv;
        break;
      case 'repGainBonus':
        b.repGainMult += lv * z.perLv;
        b.hasAutoStar = true;
        break;
      case 'tipBonus':
        b.tipBonus += lv * z.perLv;
        if (z.id === 'zone_cruise') b.hasCruiseBoats = true;
        break;
      case 'eatSpeedBonus':
        b.eatSpeedMult += lv * z.perLv;
        break;
      case 'walkInGuests':
        b.walkInBonus += lv * z.perLv;
        break;
      case 'vipChanceBonus':
        b.vipChanceBonus += lv * z.perLv;
        break;
      case 'drinkDessertPrice':
        b.drinkDessertMult += lv * z.perLv;
        break;
      case 'vipSpendBonus':
        b.vipSpendMult += lv * z.perLv;
        break;
      case 'allDishPrice':
        b.allDishPriceMult += lv * z.perLv;
        break;
      case 'autoStockPerMin':
        b.autoStockPerMin += 1 + Math.floor(lv / 5);
        break;
      case 'deliveryRewardBonus':
        b.deliveryRewardMult += lv * z.perLv;
        break;
      case 'criticFreqBonus':
        b.criticFreqMult += lv * z.perLv;
        break;
      case 'globalRevenueBonus':
        b.globalRevenueMult += lv * z.perLv;
        b.staffSpeedMult += lv * 0.01;
        break;
      default:
        break;
    }
  }
  return b;
}

// Chữ ký ngoại hình 15 khu (chỉ thay đổi khi đổi visualTier 0/1/2/3 -> Bake đứng yên = 1 khi đang chơi!)
export function getDistrictBakeSignature(districtZones) {
  if (!districtZones || typeof districtZones !== 'object') return '000000000000000';
  let sig = '';
  for (let i = 0; i < DISTRICT_ZONES.length; i++) {
    sig += String(getDistrictVisualTier(districtZones[DISTRICT_ZONES[i].id] || 0));
  }
  return sig;
}
