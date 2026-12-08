// Kiến trúc nền PlayableDiningWing — Khu Mở Rộng Kinh Doanh Thực Thụ (Có Bàn, Bếp, Đầu Bếp, Phục Vụ & Khách Ăn Thật)
// Phase 1 (loc_0 Phố Cổ Kyoto): SẢNH BẾP NƯỚNG TEPPANYAKI (teppan_wing)
// Phase 2 (loc_0 Phố Cổ Kyoto): QUÁN MÌ RAMEN & GYOZA (ramen_wing)
// Phase 3 (loc_0 Phố Cổ Kyoto): VƯỜN TRÀ ĐẠO & BÁNH MOCHI (teahouse_wing)
// Phase 4 (loc_0 Phố Cổ Kyoto): SẢNH TIỆC KAISEKI VEN KÊNH (kaiseki_wing) — Mảnh ghép cuối 4/4!

export const TEPPAN_WING_ID = 'teppan_wing';
export const RAMEN_WING_ID = 'ramen_wing';
export const TEAHOUSE_WING_ID = 'teahouse_wing';
export const KAISEKI_WING_ID = 'kaiseki_wing';
export const PASTA_WING_ID = 'pasta_wing';

export const TEPPAN_WING_CONFIG = {
  id: TEPPAN_WING_ID,
  locIdx: 0,
  name: 'Sảnh Bếp Nướng Teppanyaki',
  short: 'Sảnh Teppan',
  unlockCost: 85000,
  // Vị trí Cánh Tây-Bắc giãn rộng Zero-Overlap (lùi Tây-Bắc dx=-1.2, dy=-2.4 -> cách bờ Ao Koi >= 1.5 ô cỏ xanh!)
  x0: -21.8,
  y0: -7.2,
  x1: -13.8,
  y1: 3.4,
  gx: -17.8,
  gy: -1.9,
  // Cửa vòm Noren đỏ son & hành lang lối đá đi thẳng phía Tây bờ Ao Koi xuống vỉa hè mặt tiền
  doorOut: { gx: -15.4, gy: 4.3 },
  doorIn: { gx: -15.4, gy: 2.75 },
  queueSlots: [
    { gx: -16.6, gy: 4.3 },
    { gx: -17.42, gy: 4.3 },
    { gx: -18.24, gy: 4.3 },
    { gx: -19.06, gy: 4.3 }
  ],
  // Quầy Bếp Gang Teppanyaki dọc tường hậu (y: -6.7..-5.0)
  kitchenArea: { x0: -21.2, y0: -6.7, x1: -14.4, y1: -5.0 },
  chefSpots: [
    { gx: -20.0, gy: -5.65 },
    { gx: -17.8, gy: -5.65 },
    { gx: -15.6, gy: -5.65 }
  ],
  pickupCounter: { gx: -17.8, gy: -4.55 },
  waiterIdleSpots: [
    { gx: -19.0, gy: -3.6 },
    { gx: -16.6, gy: -3.6 },
    { gx: -17.8, gy: -0.6 }
  ],
  // 6 Bàn Nướng Teppanyaki (2 hàng x 3 cột thông thoáng, khoảng cách >= 2.4 ô)
  tables: [
    { id: 't1', label: 'Bàn T1', gx: -20.2, gy: -1.9, unlockCost: 0 },
    { id: 't2', label: 'Bàn T2', gx: -17.8, gy: -1.9, unlockCost: 22000 },
    { id: 't3', label: 'Bàn T3', gx: -15.4, gy: -1.9, unlockCost: 55000 },
    { id: 't4', label: 'Bàn T4', gx: -20.2, gy: 0.9, unlockCost: 130000 },
    { id: 't5', label: 'Bàn T5', gx: -17.8, gy: 0.9, unlockCost: 280000 },
    { id: 't6', label: 'Bàn T6', gx: -15.4, gy: 0.9, unlockCost: 600000 }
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

// Phase 2 (loc_0 Phố Cổ Kyoto): QUÁN MÌ RAMEN & GYOZA — Cánh Phía Nam Đối Diện Đường Nhựa
export const RAMEN_WING_CONFIG = {
  id: RAMEN_WING_ID,
  locIdx: 0,
  name: 'Quán Mì Ramen & Gyoza',
  short: 'Quán Ramen',
  unlockCost: 260000,
  reputationBonus: 3,
  // Vị trí Cánh Phía Nam Zero-Overlap: y0 = 22.8 >= ROAD_SOUTH_EDGE_ROW (21.0) + 1.8, cách nhà hàng xóm >= 2.2 ô!
  x0: -4.8,
  y0: 22.8,
  x1: 5.0,
  y1: 30.8,
  gx: 0.1,
  gy: 26.8,
  // Vạch qua đường Zebra Crosswalk (gx: 3.1..5.2, gy: 17.6..21.0) nối thẳng sang cửa Quán Mì
  crosswalkNorth: { gx: 4.15, gy: 17.1 },
  crosswalkSouth: { gx: 4.15, gy: 21.55 },
  doorOut: { gx: 2.6, gy: 21.92 },
  doorIn: { gx: 2.6, gy: 23.45 },
  queueSlots: [
    { gx: 1.45, gy: 21.92 },
    { gx: 0.65, gy: 21.92 },
    { gx: -0.15, gy: 21.92 },
    { gx: -0.95, gy: 21.92 }
  ],
  // Bếp Hầm Nước Dùng & Chảo Gyoza dọc tường Tây (x: -4.4..-2.5, y: 23.6..29.8)
  kitchenArea: { x0: -4.4, y0: 23.6, x1: -2.5, y1: 29.8 },
  barCounter: { x0: -2.1, y0: 24.0, x1: -1.3, y1: 29.4 },
  chefSpots: [
    { gx: -3.15, gy: 24.9 },
    { gx: -3.15, gy: 26.8 },
    { gx: -3.15, gy: 28.7 }
  ],
  pickupCounter: { gx: -1.35, gy: 26.7 },
  waiterIdleSpots: [
    { gx: -0.1, gy: 26.6 },
    { gx: 2.6, gy: 26.7 },
    { gx: 0.8, gy: 24.2 }
  ],
  // 6 Vị Trí Ngồi: R1–R2 Quầy Bar Mì (ăn nhanh +10%) & R3–R6 Bàn Nhóm Gỗ (lưới 2x2 thông thoáng!)
  tables: [
    { id: 'r1', label: 'Quầy Bar R1', isBar: true, gx: -0.45, gy: 25.0, unlockCost: 0 },
    { id: 'r2', label: 'Quầy Bar R2', isBar: true, gx: -0.45, gy: 28.2, unlockCost: 65000 },
    { id: 'r3', label: 'Bàn Nhóm R3', isBar: false, gx: 1.5, gy: 25.2, unlockCost: 140000 },
    { id: 'r4', label: 'Bàn Nhóm R4', isBar: false, gx: 3.8, gy: 25.2, unlockCost: 310000 },
    { id: 'r5', label: 'Bàn Nhóm R5', isBar: false, gx: 1.5, gy: 28.4, unlockCost: 680000 },
    { id: 'r6', label: 'Bàn Nhóm R6', isBar: false, gx: 3.8, gy: 28.4, unlockCost: 1450000 }
  ],
  chefHireCosts: [0, 110000, 420000], // 1 -> 3 Đầu bếp Ramen
  waiterHireCosts: [0, 95000, 360000], // 1 -> 3 Bồi bàn Ramen
  // 4 Món Đặc Sản Ramen & Gyoza tiêu hao nguyên liệu thật từ Kho Lạnh chung
  dishes: [
    {
      id: 'ramen_shoyu',
      name: 'Mì Shoyu Truyền Thống',
      short: 'Mì Shoyu',
      unlockCost: 0,
      basePrice: 460,
      baseUpgradeCost: 6500,
      cookSec: 2.6,
      ingredients: { rice: 1, seaweed: 1 },
      accent: '#B45309'
    },
    {
      id: 'ramen_gyoza_set',
      name: 'Combo Gyoza Áp Chảo & Mì Miso',
      short: 'Gyoza & Miso',
      unlockCost: 125000,
      basePrice: 780,
      baseUpgradeCost: 14000,
      cookSec: 3.0,
      ingredients: { rice: 1, veggie: 1 },
      accent: '#D97706'
    },
    {
      id: 'ramen_tonkotsu_deluxe',
      name: 'Ramen Tonkotsu Trứng Lòng Đào',
      short: 'Ramen Tonkotsu',
      unlockCost: 340000,
      basePrice: 1250,
      baseUpgradeCost: 28000,
      cookSec: 3.5,
      ingredients: { rice: 1, fish: 1, veggie: 1 },
      accent: '#EA580C'
    },
    {
      id: 'ramen_seafood_spicy',
      name: 'Ramen Hải Sản Cay Hoàng Gia',
      short: 'Ramen Hải Sản',
      unlockCost: 820000,
      basePrice: 1950,
      baseUpgradeCost: 56000,
      cookSec: 4.0,
      ingredients: { rice: 1, fish: 1, seaweed: 1, veggie: 1 },
      accent: '#DC2626'
    }
  ]
};

// Phase 3 (loc_0 Phố Cổ Kyoto): VƯỜN TRÀ ĐẠO & BÁNH MOCHI — Bờ Nam Đường Nhựa (Ngay Bên Phải Quán Mì Ramen!)
export const TEAHOUSE_WING_CONFIG = {
  id: TEAHOUSE_WING_ID,
  locIdx: 0,
  name: 'Vườn Trà Đạo & Bánh Mochi',
  short: 'Vườn Trà Đạo',
  unlockCost: 750000,
  reputationBonus: 4,
  wingTipBonus: 0.2, // +20% tiền Tip nền cho toàn bộ Vườn Trà Đạo!
  outdoorTipBonus: 0.15, // +15% Tip riêng cho 2 ghế Dù Đỏ Wagasa ngoài trời!
  // Vị trí Bờ Nam Đường Nhựa Zero-Overlap: cách Quán Ramen (x1=5.0) đúng 1.2 ô, cách Đường (21.0) 1.8 ô, cách Kênh (29.4) 11.6 ô!
  x0: 6.2,
  y0: 22.8,
  x1: 17.8,
  y1: 31.4,
  gx: 12.0,
  gy: 27.1,
  // Tuyến qua vạch Zebra Crosswalk -> vỉa hè bờ Nam -> Cổng Tre Shiori-do -> Sân Vườn Zen
  crosswalkNorth: { gx: 4.15, gy: 17.1 },
  crosswalkSouth: { gx: 4.15, gy: 21.55 },
  gateOut: { gx: 8.4, gy: 21.92 },
  gateIn: { gx: 8.4, gy: 23.45 },
  queueSlots: [
    { gx: 9.75, gy: 21.92 },
    { gx: 10.55, gy: 21.92 },
    { gx: 11.35, gy: 21.92 },
    { gx: 12.15, gy: 21.92 }
  ],
  // Sân Vườn Zen sỏi cào phía trước mặt tiền Bắc (y: 22.8..25.8) & Nhà Trà cắt lớp phía sau (y: 25.8..31.4)
  gardenArea: { x0: 6.2, y0: 22.8, x1: 17.8, y1: 25.8 },
  teahouseArea: { x0: 6.2, y0: 25.8, x1: 17.8, y1: 31.4 },
  kitchenArea: { x0: 6.7, y0: 26.2, x1: 8.4, y1: 30.8 },
  chefSpots: [
    { gx: 7.55, gy: 27.1 },
    { gx: 7.55, gy: 28.6 },
    { gx: 7.55, gy: 30.1 }
  ],
  pickupCounter: { gx: 8.9, gy: 28.5 },
  waiterIdleSpots: [
    { gx: 9.8, gy: 28.4 },
    { gx: 12.4, gy: 28.4 },
    { gx: 11.0, gy: 25.6 }
  ],
  // 6 Vị Trí Ngồi: M1–M2 Ghế Dù Đỏ Wagasa (+15% Tip) ngoài sân trước & M3–M6 Bàn Chiếu Tatami trong Nhà Trà!
  tables: [
    { id: 'm1', label: 'Ghế Dù Đỏ M1', isOutdoor: true, gx: 11.0, gy: 24.3, unlockCost: 0 },
    { id: 'm2', label: 'Ghế Dù Đỏ M2', isOutdoor: true, gx: 14.2, gy: 24.3, unlockCost: 180000 },
    { id: 'm3', label: 'Bàn Tatami M3', isOutdoor: false, gx: 11.0, gy: 27.2, unlockCost: 390000 },
    { id: 'm4', label: 'Bàn Tatami M4', isOutdoor: false, gx: 14.8, gy: 27.2, unlockCost: 820000 },
    { id: 'm5', label: 'Bàn Tatami M5', isOutdoor: false, gx: 11.0, gy: 29.8, unlockCost: 1700000 },
    { id: 'm6', label: 'Bàn Tatami M6', isOutdoor: false, gx: 14.8, gy: 29.8, unlockCost: 3400000 }
  ],
  chefHireCosts: [0, 280000, 980000], // 1 -> 3 Thợ Pha Trà & Làm Mochi
  waiterHireCosts: [0, 240000, 850000], // 1 -> 3 Phục Vụ Trà Đạo
  // 4 Món Trà Đạo & Bánh Mochi cao cấp tiêu hao nguyên liệu thật từ Kho Lạnh chung
  dishes: [
    {
      id: 'tea_matcha_set',
      name: 'Trà Matcha & Dango 3 Màu',
      short: 'Matcha & Dango',
      unlockCost: 0,
      basePrice: 920,
      baseUpgradeCost: 14000,
      cookSec: 2.5,
      ingredients: { rice: 1, veggie: 1 },
      accent: '#16A34A'
    },
    {
      id: 'tea_sakura_mochi',
      name: 'Bánh Mochi Anh Đào Thượng Hạng',
      short: 'Mochi Anh Đào',
      unlockCost: 320000,
      basePrice: 1550,
      baseUpgradeCost: 32000,
      cookSec: 3.0,
      ingredients: { rice: 2, veggie: 1 },
      accent: '#EC4899'
    },
    {
      id: 'tea_warabi_parfait',
      name: 'Parfait Matcha & Warabi Mochi',
      short: 'Parfait Matcha',
      unlockCost: 780000,
      basePrice: 2450,
      baseUpgradeCost: 65000,
      cookSec: 3.4,
      ingredients: { rice: 1, seaweed: 1, veggie: 1 },
      accent: '#15803D'
    },
    {
      id: 'tea_imperial_wagashi',
      name: 'Khay Ngự Thiện Wagashi & Trà Gyokuro',
      short: 'Ngự Thiện Wagashi',
      unlockCost: 1850000,
      basePrice: 3900,
      baseUpgradeCost: 135000,
      cookSec: 4.0,
      ingredients: { rice: 2, fish: 1, seaweed: 1, veggie: 2 },
      accent: '#B45309'
    }
  ]
};

// Phase 4 (loc_0 Phố Cổ Kyoto): SẢNH TIỆC KAISEKI VEN KÊNH — Mảnh Ghép Cuối Bờ Kênh Đông-Nam (Qua Cầu Gỗ Đỏ!)
export const KAISEKI_WING_CONFIG = {
  id: KAISEKI_WING_ID,
  locIdx: 0,
  name: 'Sảnh Tiệc Kaiseki Ven Kênh',
  short: 'Sảnh Kaiseki',
  unlockCost: 2400000,
  reputationBonus: 8,
  wingTipBonus: 0.3, // +30% tiền Tip nền cho toàn bộ Sảnh Kaiseki!
  balconyTipBonus: 0.2, // +20% Tip riêng cho 2 Chòi Ban Công Ven Kênh Kawayuka!
  vipChance: 0.6, // 60% khách bước vào Sảnh Kaiseki là Khách VIP Kimono/Yukata!
  reputationEveryServes: 5, // Cứ 5 lượt phục vụ hoàn tất tự cộng +1★ Danh Tiếng!
  completionGemReward: 15, // Hoàn thiện 4/4 Cánh Phố Cổ nhận +15 Kim Cương!
  // Vị trí Bờ Kênh Đông-Nam Zero-Overlap (phía Đông Kênh Shirakawa x=35.2, cách Cầu Đường Bộ y=17.6 đúng 4.0 ô!)
  x0: 35.6,
  y0: 4.0,
  x1: 45.4,
  y1: 13.6,
  gx: 40.5,
  gy: 8.8,
  // Tuyến Cầu Gỗ Vòm Đỏ Taiko-bashi bắc ngang kênh (gx: 28.8..35.8, gy: 8.6) nối thẳng vào Cổng Son Sảnh Kaiseki!
  bridgeWest: { gx: 28.4, gy: 8.6 },
  bridgeMid: { gx: 32.3, gy: 8.6 },
  bridgeEast: { gx: 35.5, gy: 8.6 },
  doorOut: { gx: 36.2, gy: 8.6 },
  doorIn: { gx: 37.5, gy: 8.6 },
  queueSlots: [
    { gx: 35.65, gy: 10.15 },
    { gx: 35.65, gy: 10.95 },
    { gx: 35.65, gy: 11.75 },
    { gx: 35.65, gy: 12.55 }
  ],
  // Sàn Ban Công Ven Kênh Kawayuka (x: 35.6..38.0) & Đại Sảnh Hoàng Gia (x: 38.0..45.4)
  balconyArea: { x0: 35.6, y0: 4.0, x1: 38.0, y1: 13.6 },
  hallArea: { x0: 38.0, y0: 4.0, x1: 45.4, y1: 13.6 },
  kitchenArea: { x0: 43.2, y0: 4.6, x1: 45.0, y1: 12.8 },
  chefSpots: [
    { gx: 43.9, gy: 6.2 },
    { gx: 43.9, gy: 8.7 },
    { gx: 43.9, gy: 11.2 }
  ],
  pickupCounter: { gx: 42.6, gy: 8.7 },
  waiterIdleSpots: [
    { gx: 41.4, gy: 7.4 },
    { gx: 41.4, gy: 10.0 },
    { gx: 38.6, gy: 8.6 }
  ],
  // 6 Bàn Tiệc Kaiseki: K1–K2 Chòi Ven Kênh Kawayuka (+20% Tip) & K3–K6 Bàn Sơn Mài Đại Sảnh (lưới 2x2!)
  tables: [
    { id: 'k1', label: 'Chòi Ven Kênh K1', isBalcony: true, gx: 36.8, gy: 5.8, unlockCost: 0 },
    { id: 'k2', label: 'Chòi Ven Kênh K2', isBalcony: true, gx: 36.8, gy: 11.4, unlockCost: 550000 },
    { id: 'k3', label: 'Bàn Tiệc K3', isBalcony: false, gx: 39.2, gy: 6.2, unlockCost: 1200000 },
    { id: 'k4', label: 'Bàn Tiệc K4', isBalcony: false, gx: 41.6, gy: 6.2, unlockCost: 2600000 },
    { id: 'k5', label: 'Bàn Tiệc K5', isBalcony: false, gx: 39.2, gy: 11.0, unlockCost: 5400000 },
    { id: 'k6', label: 'Bàn Tiệc K6', isBalcony: false, gx: 41.6, gy: 11.0, unlockCost: 11000000 }
  ],
  chefHireCosts: [0, 750000, 2500000], // 1 -> 3 Nghệ Nhân Kaiseki
  waiterHireCosts: [0, 620000, 2100000], // 1 -> 3 Phục Vụ Okami
  // 4 Đại Tiệc Kaiseki cao cấp tiêu hao nguyên liệu thật từ Kho Lạnh chung
  dishes: [
    {
      id: 'kaiseki_hassun',
      name: 'Khai Vị Bốn Mùa Hassun',
      short: 'Khai Vị Hassun',
      unlockCost: 0,
      basePrice: 2200,
      baseUpgradeCost: 36000,
      cookSec: 3.0,
      ingredients: { rice: 1, fish: 1, veggie: 1 },
      accent: '#D97706'
    },
    {
      id: 'kaiseki_otsukuri',
      name: 'Thuyền Sashimi Ngự Thiện Otsukuri',
      short: 'Thuyền Sashimi',
      unlockCost: 950000,
      basePrice: 3800,
      baseUpgradeCost: 82000,
      cookSec: 3.5,
      ingredients: { fish: 2, seaweed: 1, veggie: 1 },
      accent: '#DC2626'
    },
    {
      id: 'kaiseki_wagyu_nabe',
      name: 'Lẩu Bò Wagyu & Nấm Matsutake',
      short: 'Lẩu Wagyu',
      unlockCost: 2400000,
      basePrice: 6200,
      baseUpgradeCost: 175000,
      cookSec: 4.0,
      ingredients: { rice: 1, fish: 1, veggie: 2 },
      accent: '#991B1B'
    },
    {
      id: 'kaiseki_imperial_feast',
      name: 'Đại Tiệc Hoàng Gia Kaiseki 9 Món',
      short: 'Đại Tiệc 9 Món',
      unlockCost: 5800000,
      basePrice: 10500,
      baseUpgradeCost: 380000,
      cookSec: 4.8,
      ingredients: { rice: 2, fish: 2, seaweed: 2, veggie: 2 },
      accent: '#7C3AED'
    }
  ]
};

// Cả 4 Cánh Ẩm Thực Phố Cổ Kyoto đã hoàn thiện 100% — không còn ô đất chờ!
export const FUTURE_WING_PLOTS = [];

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

// =========================================================================
// CÔNG THỨC KINH TẾ 1X CHO QUÁN MÌ RAMEN & GYOZA (ramen_wing)
// =========================================================================
export function getRamenDishById(id) {
  return RAMEN_WING_CONFIG.dishes.find((d) => d.id === id) || RAMEN_WING_CONFIG.dishes[0];
}

export function getRamenTableUpgradeCost(level = 1) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv >= 50) return 0;
  return Math.round(12000 * Math.pow(1.34, lv - 1));
}

export function getRamenTableTipMult(level = 1) {
  const lv = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  return Number((1 + (lv - 1) * 0.08).toFixed(2));
}

export function getRamenChefHireCost(currentCount = 1) {
  return RAMEN_WING_CONFIG.chefHireCosts[currentCount] || 0;
}

export function getRamenWaiterHireCost(currentCount = 1) {
  return RAMEN_WING_CONFIG.waiterHireCosts[currentCount] || 0;
}

export function getRamenChefSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(32000 * Math.pow(1.48, Math.max(0, lv - 1)));
}

export function getRamenWaiterSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(28000 * Math.pow(1.46, Math.max(0, lv - 1)));
}

export function getRamenWaiterCapacity(waiterSpeedLv = 1) {
  return (Number(waiterSpeedLv) || 1) >= 6 ? 2 : 1;
}

export function getRamenCookSec(dish, chefSpeedLv = 1) {
  const base = dish?.cookSec || 3.0;
  return Number(Math.max(0.85, base / (1 + (Math.max(1, chefSpeedLv) - 1) * 0.09)).toFixed(2));
}

export function getRamenDishPrice(dish, lv = 1) {
  if (!dish) return 460;
  const n = Math.max(1, Math.min(100, Math.floor(Number(lv) || 1)));
  let mult = 1 + (n - 1) * 0.14;
  if (n >= 25) mult *= 1.65;
  if (n >= 50) mult *= 1.65;
  if (n >= 100) mult *= 1.65;
  return Math.round(dish.basePrice * mult);
}

export function getRamenDishUpgradeCost(dish, lv = 1) {
  if (!dish || lv >= 100) return 0;
  return Math.round((dish.baseUpgradeCost || 6500) * Math.pow(1.24, Math.max(0, lv - 1)));
}

export function createInitialRamenWing(isPreview = false) {
  const tables = {};
  RAMEN_WING_CONFIG.tables.forEach((t, idx) => {
    tables[t.id] = {
      unlocked: isPreview ? idx < 4 : idx === 0,
      level: isPreview ? 5 : 1
    };
  });
  const dishes = {};
  RAMEN_WING_CONFIG.dishes.forEach((d, idx) => {
    dishes[d.id] = {
      unlocked: isPreview ? idx < 3 : idx === 0,
      level: isPreview ? 10 : 1
    };
  });
  return {
    unlocked: Boolean(isPreview),
    tables,
    chefs: isPreview ? 2 : 1,
    chefSpeedLv: isPreview ? 5 : 1,
    waiters: isPreview ? 2 : 1,
    waiterSpeedLv: isPreview ? 6 : 1,
    dishes
  };
}

export function normalizeRamenWing(raw, isPreview = false) {
  const base = createInitialRamenWing(isPreview);
  if (!raw || typeof raw !== 'object' || isPreview) return base;
  const tables = {};
  RAMEN_WING_CONFIG.tables.forEach((t, idx) => {
    const rt = raw.tables?.[t.id];
    tables[t.id] = {
      unlocked: idx === 0 ? true : Boolean(rt?.unlocked),
      level: Math.max(1, Math.min(50, Math.floor(Number(rt?.level || 1))))
    };
  });
  const dishes = {};
  RAMEN_WING_CONFIG.dishes.forEach((d, idx) => {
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

// =========================================================================
// CÔNG THỨC KINH TẾ 1X CHO VƯỜN TRÀ ĐẠO & BÁNH MOCHI (teahouse_wing)
// =========================================================================
export function getTeahouseDishById(id) {
  return TEAHOUSE_WING_CONFIG.dishes.find((d) => d.id === id) || TEAHOUSE_WING_CONFIG.dishes[0];
}

export function getTeahouseTableUpgradeCost(level = 1) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv >= 50) return 0;
  return Math.round(32000 * Math.pow(1.34, lv - 1));
}

export function getTeahouseTableTipMult(level = 1, isOutdoor = false) {
  const lv = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  // Cộng gộp Additive: +20% Tip nền Vườn Trà + 15% Tip ghế Dù Đỏ ngoài trời + 8%/cấp!
  const base = 1 + TEAHOUSE_WING_CONFIG.wingTipBonus + (isOutdoor ? TEAHOUSE_WING_CONFIG.outdoorTipBonus : 0);
  return Number((base + (lv - 1) * 0.08).toFixed(2));
}

export function getTeahouseChefHireCost(currentCount = 1) {
  return TEAHOUSE_WING_CONFIG.chefHireCosts[currentCount] || 0;
}

export function getTeahouseWaiterHireCost(currentCount = 1) {
  return TEAHOUSE_WING_CONFIG.waiterHireCosts[currentCount] || 0;
}

export function getTeahouseChefSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(75000 * Math.pow(1.48, Math.max(0, lv - 1)));
}

export function getTeahouseWaiterSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(65000 * Math.pow(1.46, Math.max(0, lv - 1)));
}

export function getTeahouseWaiterCapacity(waiterSpeedLv = 1) {
  return (Number(waiterSpeedLv) || 1) >= 6 ? 2 : 1;
}

export function getTeahouseCookSec(dish, chefSpeedLv = 1) {
  const base = dish?.cookSec || 3.0;
  return Number(Math.max(0.85, base / (1 + (Math.max(1, chefSpeedLv) - 1) * 0.09)).toFixed(2));
}

export function getTeahouseDishPrice(dish, lv = 1) {
  if (!dish) return 920;
  const n = Math.max(1, Math.min(100, Math.floor(Number(lv) || 1)));
  let mult = 1 + (n - 1) * 0.14;
  if (n >= 25) mult *= 1.65;
  if (n >= 50) mult *= 1.65;
  if (n >= 100) mult *= 1.65;
  return Math.round(dish.basePrice * mult);
}

export function getTeahouseDishUpgradeCost(dish, lv = 1) {
  if (!dish || lv >= 100) return 0;
  return Math.round((dish.baseUpgradeCost || 14000) * Math.pow(1.24, Math.max(0, lv - 1)));
}

export function createInitialTeahouseWing(isPreview = false) {
  const tables = {};
  TEAHOUSE_WING_CONFIG.tables.forEach((t, idx) => {
    tables[t.id] = {
      unlocked: isPreview ? idx < 4 : idx === 0,
      level: isPreview ? 5 : 1
    };
  });
  const dishes = {};
  TEAHOUSE_WING_CONFIG.dishes.forEach((d, idx) => {
    dishes[d.id] = {
      unlocked: isPreview ? idx < 3 : idx === 0,
      level: isPreview ? 10 : 1
    };
  });
  return {
    unlocked: Boolean(isPreview),
    tables,
    chefs: isPreview ? 2 : 1,
    chefSpeedLv: isPreview ? 5 : 1,
    waiters: isPreview ? 2 : 1,
    waiterSpeedLv: isPreview ? 6 : 1,
    dishes
  };
}

export function normalizeTeahouseWing(raw, isPreview = false) {
  const base = createInitialTeahouseWing(isPreview);
  if (!raw || typeof raw !== 'object' || isPreview) return base;
  const tables = {};
  TEAHOUSE_WING_CONFIG.tables.forEach((t, idx) => {
    const rt = raw.tables?.[t.id];
    tables[t.id] = {
      unlocked: idx === 0 ? true : Boolean(rt?.unlocked),
      level: Math.max(1, Math.min(50, Math.floor(Number(rt?.level || 1))))
    };
  });
  const dishes = {};
  TEAHOUSE_WING_CONFIG.dishes.forEach((d, idx) => {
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

// =========================================================================
// CÔNG THỨC KINH TẾ 1X CHO SẢNH TIỆC KAISEKI VEN KÊNH (kaiseki_wing)
// =========================================================================
export function getKaisekiDishById(id) {
  return KAISEKI_WING_CONFIG.dishes.find((d) => d.id === id) || KAISEKI_WING_CONFIG.dishes[0];
}

export function getKaisekiTableUpgradeCost(level = 1) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv >= 50) return 0;
  return Math.round(85000 * Math.pow(1.34, lv - 1));
}

export function getKaisekiTableTipMult(level = 1, isBalcony = false) {
  const lv = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  // Cộng gộp Additive: +30% Tip nền Sảnh Kaiseki + 20% Tip Chòi Ven Kênh Kawayuka + 8%/cấp!
  const base = 1 + KAISEKI_WING_CONFIG.wingTipBonus + (isBalcony ? KAISEKI_WING_CONFIG.balconyTipBonus : 0);
  return Number((base + (lv - 1) * 0.08).toFixed(2));
}

export function getKaisekiChefHireCost(currentCount = 1) {
  return KAISEKI_WING_CONFIG.chefHireCosts[currentCount] || 0;
}

export function getKaisekiWaiterHireCost(currentCount = 1) {
  return KAISEKI_WING_CONFIG.waiterHireCosts[currentCount] || 0;
}

export function getKaisekiChefSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(190000 * Math.pow(1.48, Math.max(0, lv - 1)));
}

export function getKaisekiWaiterSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(165000 * Math.pow(1.46, Math.max(0, lv - 1)));
}

export function getKaisekiWaiterCapacity(waiterSpeedLv = 1) {
  return (Number(waiterSpeedLv) || 1) >= 6 ? 2 : 1;
}

export function getKaisekiCookSec(dish, chefSpeedLv = 1) {
  const base = dish?.cookSec || 3.5;
  return Number(Math.max(0.9, base / (1 + (Math.max(1, chefSpeedLv) - 1) * 0.09)).toFixed(2));
}

export function getKaisekiDishPrice(dish, lv = 1) {
  if (!dish) return 2200;
  const n = Math.max(1, Math.min(100, Math.floor(Number(lv) || 1)));
  let mult = 1 + (n - 1) * 0.14;
  if (n >= 25) mult *= 1.65;
  if (n >= 50) mult *= 1.65;
  if (n >= 100) mult *= 1.65;
  return Math.round(dish.basePrice * mult);
}

export function getKaisekiDishUpgradeCost(dish, lv = 1) {
  if (!dish || lv >= 100) return 0;
  return Math.round((dish.baseUpgradeCost || 36000) * Math.pow(1.24, Math.max(0, lv - 1)));
}

export function createInitialKaisekiWing(isPreview = false) {
  const tables = {};
  KAISEKI_WING_CONFIG.tables.forEach((t, idx) => {
    tables[t.id] = {
      unlocked: isPreview ? idx < 4 : idx === 0,
      level: isPreview ? 5 : 1
    };
  });
  const dishes = {};
  KAISEKI_WING_CONFIG.dishes.forEach((d, idx) => {
    dishes[d.id] = {
      unlocked: isPreview ? idx < 3 : idx === 0,
      level: isPreview ? 10 : 1
    };
  });
  return {
    unlocked: Boolean(isPreview),
    tables,
    chefs: isPreview ? 2 : 1,
    chefSpeedLv: isPreview ? 5 : 1,
    waiters: isPreview ? 2 : 1,
    waiterSpeedLv: isPreview ? 6 : 1,
    dishes,
    servesCompleted: 0,
    bonusStarsEarned: 0
  };
}

export function normalizeKaisekiWing(raw, isPreview = false) {
  const base = createInitialKaisekiWing(isPreview);
  if (!raw || typeof raw !== 'object' || isPreview) return base;
  const tables = {};
  KAISEKI_WING_CONFIG.tables.forEach((t, idx) => {
    const rt = raw.tables?.[t.id];
    tables[t.id] = {
      unlocked: idx === 0 ? true : Boolean(rt?.unlocked),
      level: Math.max(1, Math.min(50, Math.floor(Number(rt?.level || 1))))
    };
  });
  const dishes = {};
  KAISEKI_WING_CONFIG.dishes.forEach((d, idx) => {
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
    dishes,
    servesCompleted: Math.max(0, Math.floor(Number(raw.servesCompleted || 0))),
    bonusStarsEarned: Math.max(0, Math.floor(Number(raw.bonusStarsEarned || 0)))
  };
}

export function countKyotoUnlockedWings(wings) {
  if (!wings) return 0;
  return (
    (wings.teppan_wing?.unlocked ? 1 : 0) +
    (wings.ramen_wing?.unlocked ? 1 : 0) +
    (wings.teahouse_wing?.unlocked ? 1 : 0) +
    (wings.kaiseki_wing?.unlocked ? 1 : 0)
  );
}

export function isKyotoAllWingsUnlocked(wings) {
  return countKyotoUnlockedWings(wings) >= 4;
}

// =========================================================================
// MAP 2 (loc_1 QUẢNG TRƯỜNG TUSCANY — Ý): CÁNH KINH DOANH THỰC THỤ #1
// SẢNH MÌ TƯƠI PASTA FRESCA (pasta_wing — KINH TẾ CHUẨN 1X BẰNG €!)
// =========================================================================
export const PASTA_WING_CONFIG = {
  id: PASTA_WING_ID,
  locIdx: 1,
  name: 'Sảnh Mì Tươi Pasta Fresca',
  short: 'Sảnh Pasta',
  unlockCost: 85000,
  reputationBonus: 3,
  // Vị trí Cánh Tây-Bắc Tuscany Zero-Overlap (tách rời >= 1.5 ô khỏi Mercato, Đài Phun Nước & Đồng Lúa Mì!)
  x0: -21.8,
  y0: -7.2,
  x1: -13.8,
  y1: 3.4,
  gx: -17.8,
  gy: -1.9,
  doorOut: { gx: -15.4, gy: 4.3 },
  doorIn: { gx: -15.4, gy: 2.75 },
  queueSlots: [
    { gx: -16.6, gy: 4.3 },
    { gx: -17.42, gy: 4.3 },
    { gx: -18.24, gy: 4.3 },
    { gx: -19.06, gy: 4.3 }
  ],
  kitchenArea: { x0: -21.2, y0: -6.7, x1: -14.4, y1: -5.0 },
  chefSpots: [
    { gx: -20.0, gy: -5.65 },
    { gx: -17.8, gy: -5.65 },
    { gx: -15.6, gy: -5.65 }
  ],
  pickupCounter: { gx: -17.8, gy: -4.55 },
  waiterIdleSpots: [
    { gx: -19.0, gy: -3.6 },
    { gx: -16.6, gy: -3.6 },
    { gx: -17.8, gy: -0.6 }
  ],
  // 6 Bàn Ăn Gia Đình Ý khăn trải bàn caro xanh dương-trắng (P1..P6)
  tables: [
    { id: 'p1', label: 'Bàn P1', gx: -20.2, gy: -1.9, unlockCost: 0 },
    { id: 'p2', label: 'Bàn P2', gx: -17.8, gy: -1.9, unlockCost: 22000 },
    { id: 'p3', label: 'Bàn P3', gx: -15.4, gy: -1.9, unlockCost: 55000 },
    { id: 'p4', label: 'Bàn P4', gx: -20.2, gy: 0.9, unlockCost: 130000 },
    { id: 'p5', label: 'Bàn P5', gx: -17.8, gy: 0.9, unlockCost: 280000 },
    { id: 'p6', label: 'Bàn P6', gx: -15.4, gy: 0.9, unlockCost: 600000 }
  ],
  chefHireCosts: [0, 45000, 180000],
  waiterHireCosts: [0, 38000, 150000],
  // 3 Món Mì Tươi Thủ Công dùng nguyên liệu thật từ Hầm Kho Lạnh Ý (wheat / tomato / cheese / truffle)
  dishes: [
    {
      id: 'wing_tagliatelle_ragu',
      name: 'Mì Dẹt Tagliatelle Sốt Bò Bằm',
      short: 'Tagliatelle Ragù',
      unlockCost: 0,
      basePrice: 240,
      baseUpgradeCost: 3600,
      cookSec: 2.8,
      ingredients: { wheat: 1, tomato: 1 },
      accent: '#DC2626'
    },
    {
      id: 'wing_ravioli_ricotta',
      name: 'Bánh Xếp Ravioli Nhân Phô Mai & Bơ Xô Thơm',
      short: 'Ravioli Phô Mai',
      unlockCost: 48000,
      basePrice: 420,
      baseUpgradeCost: 8500,
      cookSec: 3.2,
      ingredients: { wheat: 1, cheese: 1 },
      accent: '#F59E0B'
    },
    {
      id: 'wing_truffle_gnocchi',
      name: 'Gnocchi Khoai Tây Sốt Kem Nấm Truffle',
      short: 'Gnocchi Truffle',
      unlockCost: 145000,
      basePrice: 680,
      baseUpgradeCost: 18000,
      cookSec: 3.6,
      ingredients: { wheat: 1, cheese: 1, truffle: 1 },
      accent: '#78350F'
    }
  ]
};

// 3 Lô đất quy hoạch sẵn cho Phase 2, 3, 4 của Quảng Trường Tuscany (loc_1)
export const ITALY_FUTURE_WING_PLOTS = [
  {
    id: 'gelateria_plot',
    name: 'Tiệm Kem Gelateria',
    subtitle: 'Sắp mở',
    x0: -4.8,
    y0: 22.8,
    x1: 5.0,
    y1: 30.8,
    gx: 0.1,
    gy: 26.8,
    accent: '#EC4899'
  },
  {
    id: 'pasticceria_plot',
    name: 'Tiệm Bánh Pasticceria',
    subtitle: 'Sắp mở',
    x0: 6.2,
    y0: 22.8,
    x1: 17.8,
    y1: 31.4,
    gx: 12.0,
    gy: 27.1,
    accent: '#D97706'
  },
  {
    id: 'enoteca_plot',
    name: 'Hầm Tiệc Vang Enoteca',
    subtitle: 'Sắp mở',
    x0: 35.6,
    y0: 4.0,
    x1: 45.4,
    y1: 13.6,
    gx: 40.5,
    gy: 8.8,
    accent: '#9F1239'
  }
];

export function getPastaDishById(id) {
  return PASTA_WING_CONFIG.dishes.find((d) => d.id === id) || PASTA_WING_CONFIG.dishes[0];
}

export function getPastaTableUpgradeCost(level = 1) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv >= 50) return 0;
  return Math.round(4500 * Math.pow(1.34, lv - 1));
}

export function getPastaTableTipMult(level = 1) {
  const lv = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  return Number((1 + (lv - 1) * 0.08).toFixed(2));
}

export function getPastaChefHireCost(currentCount = 1) {
  return PASTA_WING_CONFIG.chefHireCosts[currentCount] || 0;
}

export function getPastaWaiterHireCost(currentCount = 1) {
  return PASTA_WING_CONFIG.waiterHireCosts[currentCount] || 0;
}

export function getPastaChefSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(14000 * Math.pow(1.48, Math.max(0, lv - 1)));
}

export function getPastaWaiterSpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(12000 * Math.pow(1.46, Math.max(0, lv - 1)));
}

export function getPastaWaiterCapacity(waiterSpeedLv = 1) {
  return (Number(waiterSpeedLv) || 1) >= 6 ? 2 : 1;
}

export function getPastaCookSec(dish, chefSpeedLv = 1) {
  const base = dish?.cookSec || 2.8;
  return Number(Math.max(0.85, base / (1 + (Math.max(1, chefSpeedLv) - 1) * 0.09)).toFixed(2));
}

export function getPastaDishPrice(dish, lv = 1) {
  if (!dish) return 240;
  const n = Math.max(1, Math.min(100, Math.floor(Number(lv) || 1)));
  let mult = 1 + (n - 1) * 0.14;
  if (n >= 25) mult *= 1.65;
  if (n >= 50) mult *= 1.65;
  if (n >= 100) mult *= 1.65;
  return Math.round(dish.basePrice * mult);
}

export function getPastaDishUpgradeCost(dish, lv = 1) {
  if (!dish || lv >= 100) return 0;
  return Math.round((dish.baseUpgradeCost || 3600) * Math.pow(1.24, Math.max(0, lv - 1)));
}

export function createInitialPastaWing(isPreview = false) {
  const tables = {};
  PASTA_WING_CONFIG.tables.forEach((t, idx) => {
    tables[t.id] = {
      unlocked: isPreview ? idx < 4 : idx === 0,
      level: isPreview ? 5 : 1
    };
  });
  const dishes = {};
  PASTA_WING_CONFIG.dishes.forEach((d, idx) => {
    dishes[d.id] = {
      unlocked: isPreview ? true : idx === 0,
      level: isPreview ? 10 : 1
    };
  });
  return {
    unlocked: Boolean(isPreview),
    tables,
    chefs: isPreview ? 2 : 1,
    chefSpeedLv: isPreview ? 5 : 1,
    waiters: isPreview ? 2 : 1,
    waiterSpeedLv: isPreview ? 6 : 1,
    dishes
  };
}

export function normalizePastaWing(raw, isPreview = false) {
  const base = createInitialPastaWing(isPreview);
  if (!raw || typeof raw !== 'object' || isPreview) return base;
  const tables = {};
  PASTA_WING_CONFIG.tables.forEach((t, idx) => {
    const rt = raw.tables?.[t.id];
    tables[t.id] = {
      unlocked: idx === 0 ? true : Boolean(rt?.unlocked),
      level: Math.max(1, Math.min(50, Math.floor(Number(rt?.level || 1))))
    };
  });
  const dishes = {};
  PASTA_WING_CONFIG.dishes.forEach((d, idx) => {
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
  const openKyoto = Boolean(isPreview && Number(locIdx) === 0);
  const openItaly = Boolean(isPreview && Number(locIdx) === 1);
  return {
    teppan_wing: createInitialTeppanWing(openKyoto),
    ramen_wing: createInitialRamenWing(openKyoto),
    teahouse_wing: createInitialTeahouseWing(openKyoto),
    kaiseki_wing: createInitialKaisekiWing(openKyoto),
    pasta_wing: createInitialPastaWing(openItaly),
    kyotoWingsCompletedRewarded: Boolean(openKyoto)
  };
}

export function normalizeWingsState(raw, isPreview = false, locIdx = 0) {
  const openKyoto = Boolean(isPreview && Number(locIdx) === 0);
  const openItaly = Boolean(isPreview && Number(locIdx) === 1);
  return {
    teppan_wing: normalizeTeppanWing(raw?.teppan_wing, openKyoto),
    ramen_wing: normalizeRamenWing(raw?.ramen_wing, openKyoto),
    teahouse_wing: normalizeTeahouseWing(raw?.teahouse_wing, openKyoto),
    kaiseki_wing: normalizeKaisekiWing(raw?.kaiseki_wing, openKyoto),
    pasta_wing: normalizePastaWing(raw?.pasta_wing, openItaly),
    kyotoWingsCompletedRewarded: Boolean(raw?.kyotoWingsCompletedRewarded || openKyoto)
  };
}

export function getTeppanBakeSignature(wings) {
  const tw = wings?.teppan_wing;
  const rw = wings?.ramen_wing;
  const mw = wings?.teahouse_wing;
  const kw = wings?.kaiseki_wing;
  let sig = 'T';
  if (!tw || !tw.unlocked) {
    sig += '0';
  } else {
    sig += '1:';
    for (let i = 0; i < TEPPAN_WING_CONFIG.tables.length; i++) {
      sig += tw.tables?.[TEPPAN_WING_CONFIG.tables[i].id]?.unlocked ? '1' : '0';
    }
  }
  sig += '|R';
  if (!rw || !rw.unlocked) {
    sig += '0';
  } else {
    sig += '1:';
    for (let i = 0; i < RAMEN_WING_CONFIG.tables.length; i++) {
      sig += rw.tables?.[RAMEN_WING_CONFIG.tables[i].id]?.unlocked ? '1' : '0';
    }
  }
  sig += '|M';
  if (!mw || !mw.unlocked) {
    sig += '0';
  } else {
    sig += '1:';
    for (let i = 0; i < TEAHOUSE_WING_CONFIG.tables.length; i++) {
      sig += mw.tables?.[TEAHOUSE_WING_CONFIG.tables[i].id]?.unlocked ? '1' : '0';
    }
  }
  sig += '|K';
  if (!kw || !kw.unlocked) {
    sig += '0';
  } else {
    sig += '1:';
    for (let i = 0; i < KAISEKI_WING_CONFIG.tables.length; i++) {
      sig += kw.tables?.[KAISEKI_WING_CONFIG.tables[i].id]?.unlocked ? '1' : '0';
    }
  }
  const pw = wings?.pasta_wing;
  sig += '|P';
  if (!pw || !pw.unlocked) {
    sig += '0';
  } else {
    sig += '1:';
    for (let i = 0; i < PASTA_WING_CONFIG.tables.length; i++) {
      sig += pw.tables?.[PASTA_WING_CONFIG.tables[i].id]?.unlocked ? '1' : '0';
    }
  }
  return sig;
}

export function estimatePastaIncomePerMin(wings) {
  const pw = wings?.pasta_wing;
  if (!pw || !pw.unlocked) return 0;
  let unlockedTables = 0;
  let tipSum = 0;
  PASTA_WING_CONFIG.tables.forEach((t) => {
    const st = pw.tables?.[t.id];
    if (st?.unlocked) {
      unlockedTables += 1;
      tipSum += getPastaTableTipMult(st.level || 1);
    }
  });
  if (unlockedTables <= 0) return 0;
  const avgTip = tipSum / unlockedTables;
  let dishSum = 0;
  let dishCnt = 0;
  let cookSum = 0;
  PASTA_WING_CONFIG.dishes.forEach((d) => {
    const st = pw.dishes?.[d.id];
    if (st?.unlocked) {
      dishSum += getPastaDishPrice(d, st.level || 1);
      cookSum += getPastaCookSec(d, pw.chefSpeedLv || 1);
      dishCnt += 1;
    }
  });
  const avgPrice = dishCnt > 0 ? dishSum / dishCnt : 240;
  const avgCook = dishCnt > 0 ? cookSum / dishCnt : 2.8;
  const capMult = getPastaWaiterCapacity(pw.waiterSpeedLv || 1) >= 2 ? 1.25 : 1.0;
  const chefCapPerMin = (60 / Math.max(0.85, avgCook)) * (pw.chefs || 1);
  const tableCapPerMin =
    unlockedTables *
    (3.2 + (pw.waiterSpeedLv || 1) * 0.16) *
    Math.min(1.85, (0.75 + (pw.waiters || 1) * 0.35) * capMult);
  const effectiveDishesPerMin = Math.min(chefCapPerMin, tableCapPerMin);
  return Math.round(effectiveDishesPerMin * avgPrice * avgTip);
}

export function estimateKaisekiIncomePerMin(wings) {
  const kw = wings?.kaiseki_wing;
  if (!kw || !kw.unlocked) return 0;
  let unlockedSeats = 0;
  let tipSum = 0;
  KAISEKI_WING_CONFIG.tables.forEach((t) => {
    const st = kw.tables?.[t.id];
    if (st?.unlocked) {
      unlockedSeats += 1;
      tipSum += getKaisekiTableTipMult(st.level || 1, Boolean(t.isBalcony));
    }
  });
  if (unlockedSeats <= 0) return 0;
  const avgTip = tipSum / unlockedSeats;
  let dishSum = 0;
  let dishCnt = 0;
  let cookSum = 0;
  KAISEKI_WING_CONFIG.dishes.forEach((d) => {
    const st = kw.dishes?.[d.id];
    if (st?.unlocked) {
      dishSum += getKaisekiDishPrice(d, st.level || 1);
      cookSum += getKaisekiCookSec(d, kw.chefSpeedLv || 1);
      dishCnt += 1;
    }
  });
  const avgPrice = dishCnt > 0 ? dishSum / dishCnt : 2200;
  const avgCook = dishCnt > 0 ? cookSum / dishCnt : 3.0;
  const capMult = getKaisekiWaiterCapacity(kw.waiterSpeedLv || 1) >= 2 ? 1.25 : 1.0;
  const chefCapPerMin = (60 / Math.max(0.9, avgCook)) * (kw.chefs || 1);
  const seatCapPerMin =
    unlockedSeats *
    (3.1 + (kw.waiterSpeedLv || 1) * 0.16) *
    Math.min(1.85, (0.75 + (kw.waiters || 1) * 0.35) * capMult);
  const effectiveDishesPerMin = Math.min(chefCapPerMin, seatCapPerMin);
  return Math.round(effectiveDishesPerMin * avgPrice * avgTip);
}

export function estimateTeahouseIncomePerMin(wings) {
  const mw = wings?.teahouse_wing;
  if (!mw || !mw.unlocked) return 0;
  let unlockedSeats = 0;
  let tipSum = 0;
  TEAHOUSE_WING_CONFIG.tables.forEach((t) => {
    const st = mw.tables?.[t.id];
    if (st?.unlocked) {
      unlockedSeats += 1;
      tipSum += getTeahouseTableTipMult(st.level || 1, Boolean(t.isOutdoor));
    }
  });
  if (unlockedSeats <= 0) return 0;
  const avgTip = tipSum / unlockedSeats;
  let dishSum = 0;
  let dishCnt = 0;
  let cookSum = 0;
  TEAHOUSE_WING_CONFIG.dishes.forEach((d) => {
    const st = mw.dishes?.[d.id];
    if (st?.unlocked) {
      dishSum += getTeahouseDishPrice(d, st.level || 1);
      cookSum += getTeahouseCookSec(d, mw.chefSpeedLv || 1);
      dishCnt += 1;
    }
  });
  const avgPrice = dishCnt > 0 ? dishSum / dishCnt : 920;
  const avgCook = dishCnt > 0 ? cookSum / dishCnt : 2.5;
  const capMult = getTeahouseWaiterCapacity(mw.waiterSpeedLv || 1) >= 2 ? 1.25 : 1.0;
  const chefCapPerMin = (60 / Math.max(0.85, avgCook)) * (mw.chefs || 1);
  const seatCapPerMin =
    unlockedSeats *
    (3.3 + (mw.waiterSpeedLv || 1) * 0.16) *
    Math.min(1.85, (0.75 + (mw.waiters || 1) * 0.35) * capMult);
  const effectiveDishesPerMin = Math.min(chefCapPerMin, seatCapPerMin);
  return Math.round(effectiveDishesPerMin * avgPrice * avgTip);
}

export function estimateRamenIncomePerMin(wings) {
  const rw = wings?.ramen_wing;
  if (!rw || !rw.unlocked) return 0;
  let unlockedSeats = 0;
  let tipSum = 0;
  RAMEN_WING_CONFIG.tables.forEach((t) => {
    const st = rw.tables?.[t.id];
    if (st?.unlocked) {
      unlockedSeats += 1;
      tipSum += getRamenTableTipMult(st.level || 1) * (t.isBar ? 1.06 : 1.0);
    }
  });
  if (unlockedSeats <= 0) return 0;
  const avgTip = tipSum / unlockedSeats;
  let dishSum = 0;
  let dishCnt = 0;
  let cookSum = 0;
  RAMEN_WING_CONFIG.dishes.forEach((d) => {
    const st = rw.dishes?.[d.id];
    if (st?.unlocked) {
      dishSum += getRamenDishPrice(d, st.level || 1);
      cookSum += getRamenCookSec(d, rw.chefSpeedLv || 1);
      dishCnt += 1;
    }
  });
  const avgPrice = dishCnt > 0 ? dishSum / dishCnt : 460;
  const avgCook = dishCnt > 0 ? cookSum / dishCnt : 2.6;
  const capMult = getRamenWaiterCapacity(rw.waiterSpeedLv || 1) >= 2 ? 1.25 : 1.0;
  const chefCapPerMin = (60 / Math.max(0.85, avgCook)) * (rw.chefs || 1);
  const seatCapPerMin =
    unlockedSeats *
    (3.4 + (rw.waiterSpeedLv || 1) * 0.16) *
    Math.min(1.85, (0.75 + (rw.waiters || 1) * 0.35) * capMult);
  const effectiveDishesPerMin = Math.min(chefCapPerMin, seatCapPerMin);
  return Math.round(effectiveDishesPerMin * avgPrice * avgTip);
}

export function estimateTeppanIncomePerMin(wings) {
  const tw = wings?.teppan_wing;
  let total =
    estimateRamenIncomePerMin(wings) +
    estimateTeahouseIncomePerMin(wings) +
    estimateKaisekiIncomePerMin(wings) +
    estimatePastaIncomePerMin(wings);
  if (!tw || !tw.unlocked) return total;
  let unlockedTables = 0;
  let tipSum = 0;
  TEPPAN_WING_CONFIG.tables.forEach((t) => {
    const st = tw.tables?.[t.id];
    if (st?.unlocked) {
      unlockedTables += 1;
      tipSum += getTeppanTableTipMult(st.level || 1);
    }
  });
  if (unlockedTables <= 0) return total;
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
  return total + Math.round(effectiveDishesPerMin * avgPrice * avgTip);
}
