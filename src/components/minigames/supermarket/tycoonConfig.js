// Cấu hình MEGA EXPANSION cho "Siêu Thị Mochi Tycoon"
// 3 Khu vực • 12 Gian hàng • Lv 500 & 5 Bậc Tiến Hóa • 6 Chi Nhánh • Quản Lý • Vận Hành • Cây Công Nghệ 3 Nhánh • 52 Nhiệm Vụ
import { createInitialBossGear, normalizeBossGear, computeBossGearStats } from './bossGearData';
import { WEATHER_META, getDeptWeatherMultiplier } from './weatherSystem';
import {
  createInitialVipCodex,
  normalizeVipCodex,
  computeCodexPermanentStats
} from './vipCodexSystem';
import { getFairDeptMultiplier } from './weekendFairSystem';
import {
  INITIAL_MIGRATION_STOCK,
  MAX_WAREHOUSE_LEVEL,
  normalizeBranchInventory,
  getDeptStockBreakdown,
  getDeptTotalStock
} from './supplyMarketSystem';

export const MAX_DEPT_LEVEL = 500;
export const MAX_DEPT_STAFF = 6;
export const MAX_DEPT_QUALITY = 25;
export const MAX_DEPT_SPEED = 25;
export const MAX_PARKING_SLOTS = 40;
export const MAX_CHECKOUT_LANES = 10;
export const MAX_SELF_CHECKOUT_KIOSKS = 4;
export const MAX_JANITORS = 4;
export const MAX_GUARDS = 3;
export const MAX_MANAGER_LEVEL = 10;

// =========================================================================
// HỆ TỌA ĐỘ LƯỚI ISOMETRIC DUY NHẤT (ISO_LAYOUT — SINGLE SOURCE OF TRUTH)
// Dùng chung cho OffscreenCanvas nền tĩnh, tycoonEngine.js & IsometricCanvas.jsx
// Trục gx tăng -> xuống-phải (Khu 2 -> Khu 1 -> Khu 3)
// Trục gy tăng -> xuống-trái (Trong siêu thị -> Tường mặt tiền -> Vỉa hè -> Bãi xe -> Đường nhựa)
// =========================================================================
export const ISO_LAYOUT = {
  tileW: 34,
  tileH: 17,
  centerX: 5.0,

  // 3 Khu vực nội thất siêu thị (gy: 0.0 -> 7.2) + Sảnh thanh toán (gy: 7.2 -> 10.6)
  zones: {
    zone1: { minX: 0.0, maxX: 10.0, minY: 0.0, maxY: 7.2, aisleX: 5.0 },
    zone2: { minX: -9.0, maxX: 0.0, minY: 0.0, maxY: 7.2, aisleX: -4.5 },
    zone3: { minX: 10.0, maxX: 19.0, minY: 0.0, maxY: 7.2, aisleX: 14.5 }
  },
  // Lối đi nội bộ chuẩn hóa cho Waypoint Pathfinding (rộng >= 2.0 ô lưới)
  aisles: {
    row1Y: 3.35, // Hành lang ngang giữa dãy gian hàng 1 và dãy 2
    row2Y: 6.55, // Hành lang ngang chính phía trước dãy 2 nối 3 Khu
    concourseY: 7.15, // Sảnh phân luồng vào quầy thu ngân
    exitCorridorY: 9.25 // Lối ra sau quầy thu ngân dẫn về Cổng chính
  },

  // Bức tường mặt tiền tại ranh giới gy = 10.6 (chừa cửa ra vào gx: 3.8..6.2)
  hall: {
    minY: 7.2,
    maxY: 10.6,
    frontWallY: 10.6,
    doorMinX: 3.8,
    doorMaxX: 6.2
  },
  gate: { gx: 5.0, gy: 10.6 },

  // Hàng 10 Quầy Thu Ngân (chia 2 cụm Trái/Phải hoàn toàn BÊN TRONG bức tường mặt tiền!)
  checkout: {
    gy: 8.35,
    leftXs: [0.7, 1.48, 2.26, 3.04, 3.82],
    rightXs: [6.18, 6.96, 7.74, 8.52, 9.3],
    queueStartOffsetY: -0.62,
    queueStepY: -0.54
  },
  // 4 Máy Tự Thanh Toán nằm gọn trong sảnh bên phải (gy = 9.75, cách tường 0.85 ô)
  selfCheckout: {
    gy: 9.75,
    xs: [6.8, 7.65, 8.5, 9.35]
  },

  // Quầy Ký Gửi "Pate Nhà Làm Độc Quyền" (góc trái sảnh nội bộ, đối diện Self-Checkout)
  pateStand: {
    gx: 2.0,
    gy: 9.7
  },

  // Máy Gắp Thú Mochi 2D (góc phải sảnh nội bộ, đối xứng Quầy Pate qua cổng chào)
  clawMachineSpot: {
    gx: 8.0,
    gy: 10.15
  },

  // Điểm đặt Hộp Quà Tiếp Tế Cặp Đôi (Partner Drop) trên quảng trường vỉa hè trước cổng
  partnerDropSpot: {
    gx: 8.6,
    gy: 11.85
  },

  // Gian Hàng Hội Chợ Cuối Tuần 48h (quảng trường công viên bỏ túi cánh trái trước cổng)
  fairPavilionSpot: {
    gx: 0.9,
    gy: 11.75
  },

  // Vỉa hè mặt tiền (gy: 10.6 -> 12.75) & Lối đi bộ trung tâm (gx: 3.95..6.05)
  sidewalk: {
    minX: -10.5,
    maxX: 20.5,
    minY: 10.6,
    maxY: 12.75
  },
  centralWalkway: {
    minX: 3.95,
    maxX: 6.05,
    minY: 10.6,
    maxY: 17.75
  },

  // Bãi đỗ xe 40 ô chia 2 cánh Trái (0..19) & Phải (20..39)
  parking: {
    leftWing: { minX: -1.45, maxX: 3.95, minY: 12.75, maxY: 17.65, baseGx: -0.82 },
    rightWing: { minX: 6.05, maxX: 11.45, minY: 12.75, maxY: 17.65, baseGx: 6.66 },
    baseGy: 13.45,
    colStep: 1.04,
    rowStep: 1.16,
    slotW: 0.86,
    slotH: 0.98
  },

  // Vịnh xe tải giao hàng & Sân đáp Drone lát xi-măng riêng bên cánh trái nối thẳng đường nhựa
  deliveryBay: {
    minX: -6.6,
    maxX: -2.4,
    minY: 12.75,
    maxY: 17.75,
    vanGx: -4.2,
    vanGy: 15.15,
    dronePadGx: -5.55,
    dronePadGy: 13.75
  },

  // Trạm Xe Bus Du Lịch sát vỉa hè mép đường nhựa cánh phải (Chi nhánh 2+)
  busStop: {
    bayMinX: 12.4,
    bayMaxX: 16.8,
    bayMinY: 15.65,
    bayMaxY: 17.75,
    shelterGx: 14.6,
    shelterGy: 14.85,
    busStopGx: 14.6,
    busStopGy: 16.75
  },

  // Đường nhựa 2 làn rìa dưới-trái (gy: 17.75 -> 20.6)
  road: {
    minX: -16.5,
    maxX: 28.5,
    minY: 17.75,
    maxY: 20.6,
    centerLineY: 19.15,
    laneRightY: 18.48, // Làn trên chạy trái -> phải (+gx)
    laneLeftY: 19.82, // Làn dưới chạy phải -> trái (-gx)
    vipStopGx: 5.0,
    vipStopGy: 18.25
  },

  // Quảng trường Đài phun nước rìa vỉa hè góc phải mặt tiền (cách ô đỗ gần nhất > 2.2 ô!)
  fountain: { gx: 12.4, gy: 11.55, plazaRadius: 1.05 },

  // Đèn đường & Ghế chờ chỉ dọc mép ngoài vỉa hè và rìa góc khuôn viên (không đè bãi xe / lối đi!)
  lamps: [
    { gx: 3.25, gy: 11.65 },
    { gx: 6.75, gy: 11.65 },
    { gx: -1.95, gy: 17.25 },
    { gx: 11.95, gy: 17.25 }
  ],

  // Cây xanh ngoại vi quanh 4 góc khuôn viên
  trees: [
    { gx: -7.6, gy: 12.2 },
    { gx: -7.6, gy: 16.4 },
    { gx: -1.95, gy: 12.2 },
    { gx: 11.95, gy: 13.75 },
    { gx: 17.8, gy: 12.2 },
    { gx: 17.8, gy: 16.4 },
    { gx: -10.5, gy: 3.4 },
    { gx: 20.5, gy: 3.4 }
  ],

  // Tâm Quick Jump 5 khu vực khớp 100% bản đồ
  zoneCenters: [
    { id: 'parking', label: 'Bãi xe', gx: 5.0, gy: 15.1, zoom: 0.78 },
    { id: 'checkout', label: 'Thu ngân', gx: 5.0, gy: 9.1, zoom: 0.88 },
    { id: 'zone1', label: 'Khu 1', gx: 5.0, gy: 3.6, zoom: 0.86 },
    { id: 'zone2', label: 'Khu 2', gx: -4.5, gy: 3.6, zoom: 0.86 },
    { id: 'zone3', label: 'Khu 3', gx: 14.5, gy: 3.6, zoom: 0.86 }
  ]
};

// Danh sách tọa độ tâm 40 ô đỗ xe dựng sẵn từ ISO_LAYOUT
export const PARKING_SLOTS = Array.from({ length: MAX_PARKING_SLOTS }, (_, slotIndex) => {
  const isRightWing = slotIndex >= 20;
  const localIdx = isRightWing ? slotIndex - 20 : slotIndex;
  const row = Math.floor(localIdx / 5);
  const col = localIdx % 5;
  const baseGx = isRightWing ? ISO_LAYOUT.parking.rightWing.baseGx : ISO_LAYOUT.parking.leftWing.baseGx;
  return {
    index: slotIndex,
    isRightWing,
    row,
    col,
    gx: Number((baseGx + col * ISO_LAYOUT.parking.colStep).toFixed(3)),
    gy: Number((ISO_LAYOUT.parking.baseGy + row * ISO_LAYOUT.parking.rowStep).toFixed(3))
  };
});

export function getParkingSlotCoord(slotIndex) {
  const clamped = Math.max(0, Math.min(PARKING_SLOTS.length - 1, slotIndex || 0));
  return PARKING_SLOTS[clamped];
}

export function getCheckoutLaneCoord(laneIdx) {
  const idx = Math.max(0, Math.min(MAX_CHECKOUT_LANES - 1, laneIdx || 0));
  const gx = idx < 5 ? ISO_LAYOUT.checkout.leftXs[idx] : ISO_LAYOUT.checkout.rightXs[idx - 5];
  return { gx, gy: ISO_LAYOUT.checkout.gy };
}

export function getSelfCheckoutCoord(kioskIdx) {
  const idx = Math.max(0, Math.min(MAX_SELF_CHECKOUT_KIOSKS - 1, kioskIdx || 0));
  return { gx: ISO_LAYOUT.selfCheckout.xs[idx], gy: ISO_LAYOUT.selfCheckout.gy };
}

// 8 Mốc Sao Đột Phá (Lv 300 và Lv 500 nhân x3, các mốc còn lại nhân x2)
export const STAR_MILESTONES = [25, 50, 100, 150, 200, 300, 400, 500];

// 5 Bậc Tiến Hóa Ngoại Hình trên Bản Đồ
export const VISUAL_TIERS = [
  { tier: 1, minLv: 1, label: 'Quầy Gỗ Cơ Bản' },
  { tier: 2, minLv: 25, label: 'Quầy Ốp Gạch & Đèn Treo' },
  { tier: 3, minLv: 100, label: 'Kệ Đôi 2 Tầng Đầy Hàng' },
  { tier: 4, minLv: 200, label: 'Gian Hàng Biển Hiệu Sáng' },
  { tier: 5, minLv: 350, label: 'Gian Hàng Hoàng Kim' }
];

// 3 Khu vực liên thông trên bản đồ Isometric
export const ZONES = [
  {
    id: 'zone1',
    name: 'Khu 1 • Thực Phẩm Tươi',
    shortName: 'Khu 1',
    desc: 'Bánh ngọt, rau củ hữu cơ, thịt tươi & chợ hải sản',
    licenseCost: 0,
    reqStars: 0,
    accent: '#FFE082',
    floorColor: '#FFFDF9'
  },
  {
    id: 'zone2',
    name: 'Khu 2 • Đời Sống & Giải Trí',
    shortName: 'Khu 2',
    desc: 'Mở Rộng Cánh Trái: Trà sữa, Pet Shop Mochi, Hiệu Sách & Đồ Chơi',
    licenseCost: 65000,
    reqStars: 8,
    accent: '#FFB7C5',
    floorColor: '#FFF7F9'
  },
  {
    id: 'zone3',
    name: 'Khu 3 • Thương Mại Cao Cấp',
    shortName: 'Khu 3',
    desc: 'Mở Rộng Cánh Phải: Nước Hoa, Điện Máy, Thời Trang & Trang Sức',
    licenseCost: 1400000,
    reqStars: 18,
    accent: '#C792EA',
    floorColor: '#FBF7FF'
  }
];

// 12 Dạng Cửa Hàng chia 3 Khu vực
export const DEPARTMENTS = [
  // KHU 1: THỰC PHẨM TƯƠI SỐNG
  {
    id: 'bakery',
    zone: 'zone1',
    name: 'Tiệm Bánh Ngọt',
    shortName: 'Bánh Ngọt',
    desc: 'Bánh mì baguette, sừng bò & bánh kem thơm phức',
    spriteKey: 'stall_bakery',
    unlockCost: 0,
    baseCost: 26,
    basePrice: 6,
    baseServiceSec: 3.4,
    color: '#FFB76B',
    accent: '#FFF0D4',
    gx: 1.9,
    gy: 1.7
  },
  {
    id: 'produce',
    zone: 'zone1',
    name: 'Rau Củ & Trái Cây',
    shortName: 'Rau Củ',
    desc: 'Táo đỏ, bí đỏ, cà rốt & dâu tây hữu cơ',
    spriteKey: 'stall_produce',
    unlockCost: 480,
    baseCost: 190,
    basePrice: 19,
    baseServiceSec: 3.7,
    color: '#7AC98E',
    accent: '#E2F7E7',
    gx: 8.1,
    gy: 1.7
  },
  {
    id: 'meat',
    zone: 'zone1',
    name: 'Quầy Thịt Tươi',
    shortName: 'Thịt Tươi',
    desc: 'Thịt bò vân mỡ, xúc xích Đức & ức gà tươi',
    spriteKey: 'stall_meat',
    unlockCost: 3800,
    baseCost: 1200,
    basePrice: 58,
    baseServiceSec: 4.0,
    color: '#F28482',
    accent: '#FFE5E5',
    gx: 1.9,
    gy: 5.0
  },
  {
    id: 'fish',
    zone: 'zone1',
    name: 'Chợ Hải Sản',
    shortName: 'Hải Sản',
    desc: 'Quầy đá lạnh cá hồi Na Uy, tôm sú & cua biển',
    spriteKey: 'stall_fish',
    unlockCost: 24000,
    baseCost: 6200,
    basePrice: 175,
    baseServiceSec: 4.3,
    color: '#67B7E8',
    accent: '#DFF2FD',
    gx: 8.1,
    gy: 5.0
  },

  // KHU 2: ĐỜI SỐNG & GIẢI TRÍ (CÁNH TRÁI)
  {
    id: 'cafe',
    zone: 'zone2',
    name: 'Trà Sữa & Cà Phê',
    shortName: 'Trà Sữa',
    desc: 'Trà sữa trân châu kem trứng & bàn bar đứng ấm cúng',
    spriteKey: 'stall_cafe',
    unlockCost: 95000,
    baseCost: 22000,
    basePrice: 520,
    baseServiceSec: 4.4,
    color: '#D4A373',
    accent: '#FAF0E6',
    gx: -7.1,
    gy: 1.7
  },
  {
    id: 'petshop',
    zone: 'zone2',
    name: 'Cửa Hàng Thú Cưng',
    shortName: 'Pet Shop',
    desc: 'Pate Mochi thượng hạng, trụ cào móng & đồ chơi mèo',
    spriteKey: 'stall_petshop',
    unlockCost: 340000,
    baseCost: 75000,
    basePrice: 1550,
    baseServiceSec: 4.6,
    color: '#FF9B71',
    accent: '#FFF0E6',
    gx: -1.9,
    gy: 1.7
  },
  {
    id: 'bookstore',
    zone: 'zone2',
    name: 'Hiệu Sách & VPP',
    shortName: 'Hiệu Sách',
    desc: 'Kệ sách gỗ sồi, truyện tranh pastel & sổ tay xinh',
    spriteKey: 'stall_bookstore',
    unlockCost: 1100000,
    baseCost: 240000,
    basePrice: 4600,
    baseServiceSec: 4.8,
    color: '#88B4D8',
    accent: '#EBF4FC',
    gx: -7.1,
    gy: 5.0
  },
  {
    id: 'toystore',
    zone: 'zone2',
    name: 'Thế Giới Đồ Chơi',
    shortName: 'Đồ Chơi',
    desc: 'Gấu bông khổng lồ, bộ xếp hình lego & robot mini',
    spriteKey: 'stall_toystore',
    unlockCost: 3600000,
    baseCost: 780000,
    basePrice: 14000,
    baseServiceSec: 5.0,
    color: '#FFD166',
    accent: '#FFF8DF',
    gx: -1.9,
    gy: 5.0
  },

  // KHU 3: THƯƠNG MẠI CAO CẤP (CÁNH PHẢI)
  {
    id: 'perfume',
    zone: 'zone3',
    name: 'Nước Hoa & Mỹ Phẩm',
    shortName: 'Nước Hoa',
    desc: 'Tủ kính pastel nước hoa Pháp & mỹ phẩm dưỡng da',
    spriteKey: 'stall_perfume',
    unlockCost: 12000000,
    baseCost: 2500000,
    basePrice: 42000,
    baseServiceSec: 5.2,
    color: '#C792EA',
    accent: '#F5EAFF',
    gx: 11.9,
    gy: 1.7
  },
  {
    id: 'electronics',
    zone: 'zone3',
    name: 'Siêu Thị Điện Máy',
    shortName: 'Điện Máy',
    desc: 'TV 4K, điện thoại thông minh & máy chơi game console',
    spriteKey: 'stall_electronics',
    unlockCost: 42000000,
    baseCost: 8500000,
    basePrice: 130000,
    baseServiceSec: 5.4,
    color: '#6C8CEB',
    accent: '#E6ECFF',
    gx: 17.1,
    gy: 1.7
  },
  {
    id: 'fashion',
    zone: 'zone3',
    name: 'Boutique Thời Trang',
    shortName: 'Thời Trang',
    desc: 'Manơcanh váy thiết kế, giá treo áo khoác & túi xách',
    spriteKey: 'stall_fashion',
    unlockCost: 150000000,
    baseCost: 30000000,
    basePrice: 410000,
    baseServiceSec: 5.6,
    color: '#F48FB1',
    accent: '#FCE8F0',
    gx: 11.9,
    gy: 5.0
  },
  {
    id: 'jewelry',
    zone: 'zone3',
    name: 'Trang Sức & Đồng Hồ',
    shortName: 'Trang Sức',
    desc: 'Tủ kim cương lấp lánh & đồng hồ Thụy Sĩ đỉnh cao',
    spriteKey: 'stall_jewelry',
    unlockCost: 580000000,
    baseCost: 115000000,
    basePrice: 1350000,
    baseServiceSec: 5.8,
    color: '#F5C451',
    accent: '#FFF9DF',
    gx: 17.1,
    gy: 5.0
  }
];

// 3 Kỹ năng Chủ Động theo Khu vực (gắn với Quản Lý trưởng mỗi khu)
export const ZONE_SKILLS = {
  zone1: {
    id: 'zone1',
    managerName: 'Bếp Trưởng Mèo',
    skillName: 'Nướng Siêu Tốc',
    desc: 'Giảm 60% thời gian phục vụ toàn Khu 1 trong 30 giây',
    durationSec: 30,
    cooldownSec: 180,
    color: '#FF9B71',
    reqDeptIds: ['bakery', 'produce', 'meat', 'fish']
  },
  zone2: {
    id: 'zone2',
    managerName: 'Capybara Kế Toán',
    skillName: 'Giảm Giá Nâng Cấp',
    desc: 'Giảm 20% chi phí nâng cấp mọi gian hàng trong 45 giây',
    durationSec: 45,
    cooldownSec: 240,
    color: '#88C9A1',
    reqDeptIds: ['cafe', 'petshop', 'bookstore', 'toystore']
  },
  zone3: {
    id: 'zone3',
    managerName: 'Corgi Giám Đốc',
    skillName: 'Cơn Mưa Tiền Tip',
    desc: 'Khách chi tiêu x3 toàn siêu thị trong 25 giây',
    durationSec: 25,
    cooldownSec: 300,
    color: '#FFE066',
    reqDeptIds: ['perfume', 'electronics', 'fashion', 'jewelry']
  }
};

// Danh sách Quản Lý Thú cho 12 gian hàng (+25% doanh thu/cấp, 1 -> 10 sao)
export const MANAGERS_META = {
  bakery: { name: 'Mèo Bếp Trưởng', title: 'Chuyên gia Bánh Mì', hireBase: 900, color: '#FFB76B' },
  produce: { name: 'Thỏ Nông Dân', title: 'Quản lý Nông Sản', hireBase: 3200, color: '#7AC98E' },
  meat: { name: 'Gấu Đầu Bếp', title: 'Bậc thầy Thịt Tươi', hireBase: 14000, color: '#F28482' },
  fish: { name: 'Rái Cá Ngư Phủ', title: 'Thuyền trưởng Hải Sản', hireBase: 65000, color: '#67B7E8' },
  cafe: { name: 'Capybara Barista', title: 'Kế toán & Pha chế', hireBase: 260000, color: '#D4A373' },
  petshop: { name: 'Mèo Mochi Quản Ca', title: 'Đại sứ Thú Cưng', hireBase: 900000, color: '#FF9B71' },
  bookstore: { name: 'Cú Mèo Thủ Thư', title: 'Học giả Hiệu Sách', hireBase: 3000000, color: '#88B4D8' },
  toystore: { name: 'Gấu Trúc Thợ Máy', title: 'Nghệ nhân Đồ Chơi', hireBase: 9500000, color: '#FFD166' },
  perfume: { name: 'Cáo Đỏ Thời Thượng', title: 'Chuyên gia Nước Hoa', hireBase: 32000000, color: '#C792EA' },
  electronics: { name: 'Corgi Giám Đốc', title: 'Giám đốc Công Nghệ', hireBase: 110000000, color: '#6C8CEB' },
  fashion: { name: 'Mèo Ba Tư Stylist', title: 'Nhà tạo mẫu Cao Cấp', hireBase: 380000000, color: '#F48FB1' },
  jewelry: { name: 'Sư Tử Kim Hoàn', title: 'Chủ tịch Đá Quý', hireBase: 1400000000, color: '#F5C451' }
};

// Cây Công Nghệ Nghiên Cứu 3 Nhánh (21 Công nghệ)
export const RESEARCH_BRANCHES = [
  { id: 'commerce', label: 'Thương Mại', color: '#FFE082' },
  { id: 'operations', label: 'Vận Hành', color: '#CFEAF7' },
  { id: 'empire', label: 'Đế Chế', color: '#E9D5FF' }
];

export const RESEARCH_LIST = [
  // NHÁNH 1: THƯƠNG MẠI (7 công nghệ)
  {
    id: 'priceBoost',
    branch: 'commerce',
    name: 'Chất Lượng Sản Phẩm',
    desc: 'Tăng +16% giá bán cho toàn bộ 12 gian hàng mỗi cấp',
    maxLevel: 15,
    baseCost: 700,
    growth: 2.5
  },
  {
    id: 'comboBasket',
    branch: 'commerce',
    name: 'Giỏ Hàng Combo 2-3 Quầy',
    desc: 'Tăng +12% tỉ lệ khách mua thêm món thứ 2-3 trước khi ra quầy',
    maxLevel: 10,
    baseCost: 1400,
    growth: 2.6
  },
  {
    id: 'cashierTip',
    branch: 'commerce',
    name: 'Thẻ Thành Viên VIP',
    desc: 'Tăng +12% tiền tip & thưởng thêm tại quầy thu ngân',
    maxLevel: 12,
    baseCost: 950,
    growth: 2.55
  },
  {
    id: 'vipSpending',
    branch: 'commerce',
    name: 'Phòng Chờ Khách VIP',
    desc: 'Tăng +20% tiền thưởng từ Xe VIP, Xe Bus Du Lịch & Đánh Giá Viên',
    maxLevel: 8,
    baseCost: 3500,
    growth: 2.75
  },
  {
    id: 'freshPackaging',
    branch: 'commerce',
    name: 'Đóng Gói Cao Cấp Khu 1',
    desc: 'Tăng +22% giá bán riêng cho 4 gian hàng Khu 1',
    maxLevel: 10,
    baseCost: 1200,
    growth: 2.45
  },
  {
    id: 'lifestyleCurator',
    branch: 'commerce',
    name: 'Trưng Bày Nghệ Thuật Khu 2',
    desc: 'Tăng +25% giá bán riêng cho 4 gian hàng Khu 2',
    maxLevel: 10,
    baseCost: 95000,
    growth: 2.55
  },
  {
    id: 'luxuryConcierge',
    branch: 'commerce',
    name: 'Dịch Vụ Thượng Lưu Khu 3',
    desc: 'Tăng +28% giá bán riêng cho 4 gian hàng Khu 3',
    maxLevel: 10,
    baseCost: 1800000,
    growth: 2.65
  },

  // NHÁNH 2: VẬN HÀNH (7 công nghệ)
  {
    id: 'walkSpeed',
    branch: 'operations',
    name: 'Xe Đẩy Siêu Mượt',
    desc: 'Tăng +15% tốc độ di chuyển của khách trong siêu thị',
    maxLevel: 10,
    baseCost: 500,
    growth: 2.35
  },
  {
    id: 'barcodeScanner',
    branch: 'operations',
    name: 'Quét Mã Laser 360°',
    desc: 'Tăng +14% tốc độ quét mã tại Thu ngân & Trạm Tự Thanh Toán',
    maxLevel: 10,
    baseCost: 1100,
    growth: 2.45
  },
  {
    id: 'smartParking',
    branch: 'operations',
    name: 'Cảm Biến Đỗ Xe Thông Minh',
    desc: 'Tăng +14% tốc độ xe hơi ra vào bãi đỗ & tăng sức đón khách',
    maxLevel: 10,
    baseCost: 850,
    growth: 2.4
  },
  {
    id: 'janitorBot',
    branch: 'operations',
    name: 'Xe Lau Sàn Tự Động',
    desc: 'Tăng +25% tốc độ dọn rác của Lao công & giảm 15% rác thải',
    maxLevel: 8,
    baseCost: 2200,
    growth: 2.6
  },
  {
    id: 'securityRadar',
    branch: 'operations',
    name: 'Camera AI Chống Trộm',
    desc: 'Tăng tầm bắt trộm của Bảo vệ & +30% tiền thưởng khi tóm trộm',
    maxLevel: 8,
    baseCost: 3000,
    growth: 2.65
  },
  {
    id: 'managerTraining',
    branch: 'operations',
    name: 'Học Viện Quản Lý',
    desc: 'Giảm -8% hồi chiêu Kỹ năng Chủ động của Quản Lý mỗi cấp',
    maxLevel: 6,
    baseCost: 8500,
    growth: 2.9
  },
  {
    id: 'expressDrone',
    branch: 'operations',
    name: 'Tuyến Bay Drone Ưu Tiên',
    desc: 'Drone xuất hiện nhanh hơn & tăng +25% giá trị hộp quà Drone',
    maxLevel: 6,
    baseCost: 15000,
    growth: 2.8
  },

  // NHÁNH 3: ĐẾ CHẾ & OFFLINE (7 công nghệ)
  {
    id: 'offlineCap',
    branch: 'empire',
    name: 'Quản Lý Ca Đêm Offline',
    desc: 'Mở rộng trần tích lũy ngoại tuyến (2h → 4h → 8h → 12h → 24h)',
    maxLevel: 4,
    fixedCosts: [1200, 12000, 95000, 850000]
  },
  {
    id: 'offlineRate',
    branch: 'empire',
    name: 'Vận Hành Tự Động 24/7',
    desc: 'Tăng tỉ lệ doanh thu ngoại tuyến từ 45% lên tối đa 100%',
    maxLevel: 11,
    baseCost: 2400,
    growth: 2.65
  },
  {
    id: 'zoneDiscount',
    branch: 'empire',
    name: 'Quy Hoạch Mặt Bằng',
    desc: 'Giảm -6% chi phí mở Khu vực mới & chi phí chuyển Chi nhánh',
    maxLevel: 6,
    baseCost: 9000,
    growth: 2.9
  },
  {
    id: 'wholesaleBonus',
    branch: 'empire',
    name: 'Mạng Lưới Đối Tác Sỉ',
    desc: 'Tăng +25% thưởng rương tiền khi hoàn thành Hợp Đồng Giao Sỉ',
    maxLevel: 8,
    baseCost: 5500,
    growth: 2.6
  },
  {
    id: 'rushCharge',
    branch: 'empire',
    name: 'Năng Lượng Giờ Vàng',
    desc: 'Tích thanh Flash Sale nhanh hơn +20% mỗi cấp',
    maxLevel: 6,
    baseCost: 4200,
    growth: 2.7
  },
  {
    id: 'prestigeSynergy',
    branch: 'empire',
    name: 'Thương Hiệu Toàn Cầu',
    desc: 'Mỗi Huy Chương Chi Nhánh cộng thêm +10% doanh thu vĩnh viễn',
    maxLevel: 8,
    baseCost: 25000,
    growth: 3.0
  },
  {
    id: 'coopBond',
    branch: 'empire',
    name: 'Sức Mạnh Đồng Đội',
    desc: 'Tăng thêm +10% doanh thu thưởng khi kích hoạt Ca Trực Đôi Co-op',
    maxLevel: 5,
    baseCost: 6000,
    growth: 2.85
  }
];

// 6 Chiến Dịch Marketing
export const MARKETING_LIST = [
  {
    id: 'flyers',
    name: 'Phát Tờ Rơi Khu Phố',
    desc: 'Tăng +18% lượng xe hơi rẽ vào bãi đỗ xe',
    maxLevel: 10,
    baseCost: 340,
    growth: 2.15,
    flowBoost: 0.18
  },
  {
    id: 'loudspeaker',
    name: 'Xe Loa Khu Phố',
    desc: 'Tăng +28% lưu lượng xe & giảm thời gian chờ khách mới',
    maxLevel: 10,
    baseCost: 2000,
    growth: 2.35,
    flowBoost: 0.28
  },
  {
    id: 'blogger',
    name: 'Tài Trợ Blogger Mèo',
    desc: 'Tăng +40% lưu lượng khách trẻ & +6% giá trị giỏ hàng',
    maxLevel: 8,
    baseCost: 11000,
    growth: 2.55,
    flowBoost: 0.4,
    basketBoost: 0.06
  },
  {
    id: 'billboard',
    name: 'Biển Billboard Đại Lộ',
    desc: 'Tăng +55% lượng khách & tăng tần suất Xe Limo VIP',
    maxLevel: 8,
    baseCost: 58000,
    growth: 2.75,
    flowBoost: 0.55
  },
  {
    id: 'tvSocial',
    name: 'Quảng Cáo TV Toàn Quốc',
    desc: 'Tăng +75% khách hàng & +10% giá trị giỏ hàng mỗi cấp',
    maxLevel: 6,
    baseCost: 320000,
    growth: 2.95,
    flowBoost: 0.75,
    basketBoost: 0.1
  },
  {
    id: 'blimp',
    name: 'Khinh Khí Cầu Mochi',
    desc: 'Bay trên bầu trời siêu thị — +110% khách & +15% giá trị giỏ!',
    maxLevel: 5,
    baseCost: 2200000,
    growth: 3.3,
    flowBoost: 1.1,
    basketBoost: 0.15
  }
];

// 6 Chi Nhánh Thế Giới — KIẾN TRÚC ĐẾ CHẾ ĐA CHI NHÁNH (Giữ nguyên tiền + Mặt bằng giá sàn tăng vọt!)
export const BRANCHES = [
  {
    index: 0,
    name: 'Khu Phố Ấm Áp',
    shortName: 'Khu Phố',
    costFloorMult: 1,
    multiplier: 1,
    reqStars: 0,
    reqCash: 0,
    xuCap: 60,
    fridgeCap: 3,
    roofColor: '#4DA8DA',
    bgTop: '#D4F0C8',
    bgBottom: '#AEE0A0',
    roadColor: '#6B7280',
    apronColor: '#DDE3EA',
    desc: 'Siêu thị khởi nghiệp ấm cúng giữa công viên nắng sáng'
  },
  {
    index: 1,
    name: 'Ngoại Ô Mùa Thu',
    shortName: 'Ngoại Ô',
    costFloorMult: 18,
    multiplier: 6,
    reqStars: 8,
    reqCash: 180000,
    xuCap: 72,
    fridgeCap: 3,
    roofColor: '#FF9B71',
    bgTop: '#FDE8C9',
    bgBottom: '#E9C595',
    roadColor: '#6E665E',
    apronColor: '#EAE0D5',
    desc: 'Mở Trạm Xe Bus Du Lịch • Doanh thu x6 • Giá sàn x18!'
  },
  {
    index: 2,
    name: 'Trung Tâm Thành Phố',
    shortName: 'Thành Phố',
    costFloorMult: 300,
    multiplier: 40,
    reqStars: 20,
    reqCash: 4500000,
    xuCap: 84,
    fridgeCap: 4,
    roofColor: '#5EA87A',
    bgTop: '#DCE9F5',
    bgBottom: '#B8D0E6',
    roadColor: '#4F5969',
    apronColor: '#E2E8F0',
    desc: 'Đại lộ hiện đại sầm uất • Doanh thu x40 • Giá sàn x300!'
  },
  {
    index: 3,
    name: 'Đại Lộ Biển Đảo',
    shortName: 'Biển Đảo',
    costFloorMult: 5500,
    multiplier: 280,
    reqStars: 38,
    reqCash: 120000000,
    xuCap: 96,
    fridgeCap: 4,
    roofColor: '#2EC4B6',
    bgTop: '#B8F0F8',
    bgBottom: '#F7E7C4',
    roadColor: '#667580',
    apronColor: '#F3EFE6',
    desc: 'Khu nghỉ dưỡng cát trắng • Doanh thu x280 • Giá sàn x5.5K!'
  },
  {
    index: 4,
    name: 'Phố Đêm Tokyo',
    shortName: 'Đêm Tokyo',
    costFloorMult: 110000,
    multiplier: 2000,
    reqStars: 60,
    reqCash: 3500000000,
    xuCap: 108,
    fridgeCap: 5,
    roofColor: '#E85D9E',
    bgTop: '#312859',
    bgBottom: '#4E3978',
    roadColor: '#2D2A3E',
    apronColor: '#484066',
    desc: 'Chạng vạng đèn neon rực rỡ • Doanh thu x2K • Giá sàn x110K!'
  },
  {
    index: 5,
    name: 'Đại Đô Thị Hoàng Kim',
    shortName: 'Hoàng Kim',
    costFloorMult: 2500000,
    multiplier: 16000,
    reqStars: 90,
    reqCash: 120000000000,
    xuCap: 120,
    fridgeCap: 5,
    roofColor: '#E5A93B',
    bgTop: '#FFF3D6',
    bgBottom: '#F2D799',
    roadColor: '#5B534A',
    apronColor: '#F5EFE2',
    desc: 'Đỉnh cao Đế Chế Mochi • Doanh thu x16K • Giá sàn x2.5M!'
  }
];

export function getBranchCostFloor(branchIndex = 0) {
  return BRANCHES[branchIndex]?.costFloorMult || 1;
}

// Hợp Đồng Giao Sỉ (Wholesale Contracts)
export const WHOLESALE_CONTRACTS = [
  {
    id: 'c_fresh',
    name: 'Đơn Tiệc Sáng Khu Phố',
    desc: 'Phục vụ 25 lượt mua hàng tại Khu 1 trong 3 phút',
    targetCount: 25,
    durationSec: 180,
    rewardMinutes: 3.5,
    repBonus: 1,
    zoneFilter: 'zone1'
  },
  {
    id: 'c_rush',
    name: 'Cung Ứng Siêu Tốc Văn Phòng',
    desc: 'Phục vụ 55 lượt khách toàn siêu thị trong 4 phút',
    targetCount: 55,
    durationSec: 240,
    rewardMinutes: 5.5,
    repBonus: 2,
    zoneFilter: 'all'
  },
  {
    id: 'c_vip_bulk',
    name: 'Hợp Đồng Chuỗi Khách Sạn 5 Sao',
    desc: 'Phục vụ 95 lượt khách toàn siêu thị trong 5 phút',
    targetCount: 95,
    durationSec: 300,
    rewardMinutes: 9.0,
    repBonus: 3,
    zoneFilter: 'all'
  }
];

// Các mức Đổi Xu Nhà Chung & Nguyên Liệu Tủ Lạnh
export const TYCOON_DAILY_XU_CAP = 60; // fallback mặc định
export const TYCOON_DAILY_FRIDGE_CAP = 3; // fallback mặc định

export function getBranchDailyXuCap(branchIndex = 0) {
  return BRANCHES[branchIndex]?.xuCap || 60;
}

export function getBranchDailyFridgeCap(branchIndex = 0) {
  return BRANCHES[branchIndex]?.fridgeCap || 3;
}

export const XU_EXCHANGE_TIERS = [
  { id: 'xu_10', xu: 10, cost: 1200, label: '+10 Xu' },
  { id: 'xu_20', xu: 20, cost: 6500, label: '+20 Xu' },
  { id: 'xu_30', xu: 30, cost: 28000, label: '+30 Xu' }
];

export const FRIDGE_PERK_ITEMS = [
  { id: 'carrot', name: 'Cà Rốt Ngọt', cost: 800 },
  { id: 'pumpkin', name: 'Bí Đỏ Béo', cost: 800 },
  { id: 'chicken', name: 'Ức Gà Tươi', cost: 1400 },
  { id: 'catnip', name: 'Cỏ Mèo / Phô Mai', cost: 2200 },
  { id: 'shrimp', name: 'Tôm Sú Tươi', cost: 2800 },
  { id: 'salmon', name: 'Cá Hồi Na Uy', cost: 3500 }
];

export function getScaledVaultCost(baseCost, branchIndex = 0) {
  const mult = BRANCHES[branchIndex]?.multiplier || 1;
  return Math.round(baseCost * mult);
}

// Thành tựu vĩnh viễn (giữ lại qua các Chi nhánh)
export const ACHIEVEMENTS = [
  { id: 'a_first_star', name: 'Ngôi Sao Đầu Tiên', desc: 'Nâng bất kỳ gian hàng nào lên Lv.25', check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 25) },
  { id: 'a_zone2', name: 'Ông Trùm Cánh Trái', desc: 'Mở giấy phép Khu 2 • Đời Sống & Giải Trí', check: (s) => Boolean(s.zones?.zone2) },
  { id: 'a_zone3', name: 'Chủ Nhân Khu Thượng Lưu', desc: 'Mở giấy phép Khu 3 • Thương Mại Cao Cấp', check: (s) => Boolean(s.zones?.zone3) },
  { id: 'a_managers', name: 'Đội Ngũ Lãnh Đạo', desc: 'Tuyển ít nhất 4 Quản Lý gian hàng', check: (s) => Object.values(s.managers || {}).filter((m) => m?.hired).length >= 4 },
  { id: 'a_lv200', name: 'Bậc Thầy Bán Lẻ', desc: 'Đưa 1 gian hàng đạt Lv.200', check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 200) },
  { id: 'a_gold_tier', name: 'Gian Hàng Hoàng Kim', desc: 'Đưa 1 gian hàng đạt Bậc 5 (Lv.350)', check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 350) },
  { id: 'a_lv500', name: 'Huyền Thoại Lv.500', desc: 'Đưa 1 gian hàng chạm mốc tối đa Lv.500', check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 500) },
  { id: 'a_branch3', name: 'Chuỗi Siêu Thị Toàn Quốc', desc: 'Mở rộng tới Chi nhánh 3 trở lên', check: (s) => (s.branchIndex || 0) >= 2 },
  { id: 'a_branch6', name: 'Đế Chế Mochi Toàn Cầu', desc: 'Chinh phục Chi nhánh 6 (x1,000)', check: (s) => (s.branchIndex || 0) >= 5 }
];

// Chuỗi 52 Nhiệm Vụ Dẫn Đường xuyên suốt 3 Khu & 12 Gian Hàng
export const MISSIONS = [
  { id: 'm1', title: 'Nâng Tiệm Bánh lên Lv.5', reward: 65, check: (s) => (s.departments.bakery?.level || 0) >= 5 },
  { id: 'm2', title: 'Mở rộng Bãi Đỗ Xe lên 6 ô', reward: 100, check: (s) => (s.parking.slots || 4) >= 6 },
  { id: 'm3', title: 'Mở Quầy Rau Củ & Trái Cây', reward: 190, check: (s) => (s.departments.produce?.level || 0) >= 1 },
  { id: 'm4', title: 'Tuyển Thu Ngân thứ 2', reward: 240, check: (s) => (s.checkout.lanes || 1) >= 2 },
  { id: 'm5', title: 'Chạy Marketing Phát Tờ Rơi Lv.1', reward: 180, check: (s) => (s.marketing.flyers || 0) >= 1 },
  { id: 'm6', title: 'Nâng Tiệm Bánh đạt 1 Sao (Lv.25)', reward: 600, check: (s) => (s.departments.bakery?.level || 0) >= 25 },
  { id: 'm7', title: 'Tuyển Quản Lý Mèo cho Tiệm Bánh', reward: 500, check: (s) => Boolean(s.managers?.bakery?.hired) },
  { id: 'm8', title: 'Thuê 1 Nhân Viên Lao Công dọn vệ sinh', reward: 450, check: (s) => (s.operations?.janitors || 0) >= 1 },
  { id: 'm9', title: 'Mở Quầy Thịt Tươi', reward: 1050, check: (s) => (s.departments.meat?.level || 0) >= 1 },
  { id: 'm10', title: 'Mở rộng Bãi Đỗ Xe lên 10 ô', reward: 1200, check: (s) => (s.parking.slots || 4) >= 10 },
  { id: 'm11', title: 'Nghiên cứu Chất Lượng Sản Phẩm Lv.1', reward: 550, check: (s) => (s.research.priceBoost || 0) >= 1 },
  { id: 'm12', title: 'Thuê 1 Nhân Viên Bảo Vệ chống trộm', reward: 950, check: (s) => (s.operations?.guards || 0) >= 1 },
  { id: 'm13', title: 'Tuyển Thu Ngân thứ 3', reward: 1800, check: (s) => (s.checkout.lanes || 1) >= 3 },
  { id: 'm14', title: 'Lắp máy Tự Thanh Toán đầu tiên', reward: 2200, check: (s) => (s.selfCheckout?.kiosks || 0) >= 1 },
  { id: 'm15', title: 'Nâng Quầy Rau Củ đạt 1 Sao (Lv.25)', reward: 2600, check: (s) => (s.departments.produce?.level || 0) >= 25 },
  { id: 'm16', title: 'Mở Chợ Hải Sản (hoàn thiện Khu 1)', reward: 6200, check: (s) => (s.departments.fish?.level || 0) >= 1 },
  { id: 'm17', title: 'Hoàn thành 1 Hợp Đồng Giao Sỉ', reward: 4500, check: (s) => (s.wholesale?.completedCount || 0) >= 1 },
  { id: 'm18', title: 'Nâng Tiệm Bánh đạt 2 Sao (Lv.50)', reward: 8500, check: (s) => (s.departments.bakery?.level || 0) >= 50 },
  { id: 'm19', title: 'Mua giấy phép Mở Rộng Khu 2 (Cánh Trái)', reward: 18000, check: (s) => Boolean(s.zones?.zone2) },
  { id: 'm20', title: 'Mở Quầy Trà Sữa & Cà Phê', reward: 28000, check: (s) => (s.departments.cafe?.level || 0) >= 1 },
  { id: 'm21', title: 'Mở rộng Bãi Đỗ Xe lên 16 ô', reward: 22000, check: (s) => (s.parking.slots || 4) >= 16 },
  { id: 'm22', title: 'Tuyển 3 Quản Lý gian hàng', reward: 32000, check: (s) => Object.values(s.managers || {}).filter((m) => m?.hired).length >= 3 },
  { id: 'm23', title: 'Mở Chi Nhánh 2: Siêu Thị Ngoại Ô (x4)', reward: 40000, check: (s) => (s.branchIndex || 0) >= 1 },
  { id: 'm24', title: 'Mở Cửa Hàng Thú Cưng Mochi', reward: 90000, check: (s) => (s.departments.petshop?.level || 0) >= 1 },
  { id: 'm25', title: 'Tuyển Thu Ngân thứ 5', reward: 85000, check: (s) => (s.checkout.lanes || 1) >= 5 },
  { id: 'm26', title: 'Lắp 2 máy Tự Thanh Toán', reward: 110000, check: (s) => (s.selfCheckout?.kiosks || 0) >= 2 },
  { id: 'm27', title: 'Nâng Tiệm Bánh đạt Bậc 3 (Lv.100)', reward: 160000, check: (s) => (s.departments.bakery?.level || 0) >= 100 },
  { id: 'm28', title: 'Mở Hiệu Sách & Văn Phòng Phẩm', reward: 300000, check: (s) => (s.departments.bookstore?.level || 0) >= 1 },
  { id: 'm29', title: 'Mở rộng Bãi Đỗ Xe lên 24 ô (Mái Năng Lượng)', reward: 350000, check: (s) => (s.parking.slots || 4) >= 24 },
  { id: 'm30', title: 'Thuê 2 Lao Công & 2 Bảo Vệ', reward: 240000, check: (s) => (s.operations?.janitors || 0) >= 2 && (s.operations?.guards || 0) >= 2 },
  { id: 'm31', title: 'Mua giấy phép Mở Rộng Khu 3 (Cánh Phải)', reward: 420000, check: (s) => Boolean(s.zones?.zone3) },
  { id: 'm32', title: 'Mở Thế Giới Đồ Chơi (hoàn thiện Khu 2)', reward: 950000, check: (s) => (s.departments.toystore?.level || 0) >= 1 },
  { id: 'm33', title: 'Hoàn thành 3 Hợp Đồng Giao Sỉ', reward: 1100000, check: (s) => (s.wholesale?.completedCount || 0) >= 3 },
  { id: 'm34', title: 'Mở Chi Nhánh 3: Đại Siêu Thị Thành Phố (x15)', reward: 2200000, check: (s) => (s.branchIndex || 0) >= 2 },
  { id: 'm35', title: 'Mở Quầy Nước Hoa & Mỹ Phẩm', reward: 3200000, check: (s) => (s.departments.perfume?.level || 0) >= 1 },
  { id: 'm36', title: 'Nâng bất kỳ gian hàng lên Lv.150', reward: 5500000, check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 150) },
  { id: 'm37', title: 'Mở Siêu Thị Điện Máy', reward: 11000000, check: (s) => (s.departments.electronics?.level || 0) >= 1 },
  { id: 'm38', title: 'Tuyển Thu Ngân thứ 7', reward: 14000000, check: (s) => (s.checkout.lanes || 1) >= 7 },
  { id: 'm39', title: 'Mở rộng Bãi Đỗ Xe lên 32 ô', reward: 18000000, check: (s) => (s.parking.slots || 4) >= 32 },
  { id: 'm40', title: 'Kích hoạt Khinh Khí Cầu Mochi Lv.1', reward: 22000000, check: (s) => (s.marketing.blimp || 0) >= 1 },
  { id: 'm41', title: 'Mở Boutique Thời Trang', reward: 40000000, check: (s) => (s.departments.fashion?.level || 0) >= 1 },
  { id: 'm42', title: 'Nâng 1 gian hàng đạt Bậc 4 (Lv.200)', reward: 55000000, check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 200) },
  { id: 'm43', title: 'Mở Chi Nhánh 4: Tổ Hợp Mall Biển Đảo (x60)', reward: 110000000, check: (s) => (s.branchIndex || 0) >= 3 },
  { id: 'm44', title: 'Mở Trang Sức & Đồng Hồ (đủ 12/12 Cửa Hàng!)', reward: 160000000, check: (s) => (s.departments.jewelry?.level || 0) >= 1 },
  { id: 'm45', title: 'Lắp tối đa 4 máy Tự Thanh Toán', reward: 220000000, check: (s) => (s.selfCheckout?.kiosks || 0) >= 4 },
  { id: 'm46', title: 'Tuyển đủ 4 Lao Công & 3 Bảo Vệ', reward: 300000000, check: (s) => (s.operations?.janitors || 0) >= 4 && (s.operations?.guards || 0) >= 3 },
  { id: 'm47', title: 'Mở tối đa 40 ô Bãi Đỗ Xe & 10 Làn Thu Ngân', reward: 600000000, check: (s) => (s.parking.slots || 4) >= 40 && (s.checkout.lanes || 1) >= 10 },
  { id: 'm48', title: 'Nâng 1 gian hàng lên mốc x3 Lv.300', reward: 1500000000, check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 300) },
  { id: 'm49', title: 'Mở Chi Nhánh 5: Siêu Trung Tâm Đêm Tokyo (x250)', reward: 6500000000, check: (s) => (s.branchIndex || 0) >= 4 },
  { id: 'm50', title: 'Đạt Gian Hàng Hoàng Kim Bậc 5 (Lv.350)', reward: 25000000000, check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 350) },
  { id: 'm51', title: 'Mở Chi Nhánh 6: Đế Chế Mochi Toàn Cầu (x1,000)', reward: 400000000000, check: (s) => (s.branchIndex || 0) >= 5 },
  { id: 'm52', title: 'Chạm đỉnh Huyền Thoại Lv.500 trên 1 gian hàng', reward: 1500000000000, check: (s) => DEPARTMENTS.some((d) => (s.departments[d.id]?.level || 0) >= 500) }
];

// Định dạng tiền mặt hỗ trợ tới K, M, B, T, Qa, Qi
export function formatMoney(val) {
  const n = Number(val) || 0;
  if (!Number.isFinite(n) || n < 0) return '0';
  if (n >= 1e18) return `${(n / 1e18).toFixed(2).replace(/\.00$/, '')}Qi`;
  if (n >= 1e15) return `${(n / 1e15).toFixed(2).replace(/\.00$/, '')}Qa`;
  if (n >= 1e12) return `${(n / 1e12).toFixed(2).replace(/\.00$/, '')}T`;
  if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace(/\.00$/, '')}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.00$/, '')}M`;
  if (n >= 1e4) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(2).replace(/\.00$/, '')}K`;
  return String(Math.floor(n));
}

export function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

// Sinh Đơn Hàng Hợp Lực Hàng Ngày (Daily Co-op Mega Order) dựa theo ngày cố định
export function createDailyCoopOrder(today = getTodayStr()) {
  const dayNum = Number(today.replace(/-/g, '')) || 1;
  const templates = [
    { kind: 'customers', title: 'Cùng nhau phục vụ 180 lượt khách', target: 180 },
    { kind: 'upgrades', title: 'Cùng nhau thực hiện 18 lần nâng cấp', target: 18 },
    { kind: 'customers', title: 'Đạt 240 lượt thanh toán thành công', target: 240 },
    { kind: 'upgrades', title: 'Cải tiến siêu thị 25 lần trong ngày', target: 25 }
  ];
  const tpl = templates[dayNum % templates.length];
  return {
    date: today,
    kind: tpl.kind,
    title: tpl.title,
    target: tpl.target,
    progress: 0,
    rewardXu: 30,
    claimed: false
  };
}

export function createInitialTycoonState(branchIndex = 0) {
  const today = getTodayStr();
  const mult = BRANCHES[branchIndex]?.multiplier || 1;
  const depts = {};
  const managers = {};
  DEPARTMENTS.forEach((d) => {
    depts[d.id] = {
      level: d.id === 'bakery' ? 1 : 0,
      staff: 1,
      qualityLv: 1,
      speedLv: 1
    };
    managers[d.id] = { hired: false, level: 1 };
  });

  const research = {};
  RESEARCH_LIST.forEach((r) => {
    research[r.id] = 0;
  });

  const marketing = {};
  MARKETING_LIST.forEach((m) => {
    marketing[m.id] = 0;
  });

  return {
    cash: Math.round(35 * mult),
    totalEarned: Math.round(35 * mult),
    branchIndex,
    branchMedals: branchIndex,
    zones: { zone1: true, zone2: false, zone3: false },
    departments: depts,
    managers,
    zoneSkillsUsedAt: { zone1: 0, zone2: 0, zone3: 0 },
    parking: { slots: 4, barrierLv: 1 },
    checkout: { lanes: 1, speedLv: 1 },
    selfCheckout: { kiosks: 0, speedLv: 1 },
    operations: { janitors: 0, guards: 0, cleanliness: 100 },
    delivery: { capacityLv: 1, speedLv: 1 },
    wholesale: { activeContract: null, completedCount: 0 },
    research,
    marketing,
    rushHour: { energy: 0, activeUntil: 0 },
    inspectorBonusUntil: 0,
    achievements: {},
    missionIndex: 0,
    petPromoUsedAt: 0,
    lastTickAt: Date.now(),
    contributions: { player1: 0, player2: 0 },
    dailyExchange: { date: today, xuClaimed: 0, fridgeClaims: 0 },
    coopOrder: createDailyCoopOrder(today),
    bossGear: createInitialBossGear(today),
    vipCodex: createInitialVipCodex(today),
    unlockedBranches: [branchIndex],
    branchesData: {
      [branchIndex]: {
        zones: { zone1: true, zone2: false, zone3: false },
        departments: depts,
        parking: { slots: 4, barrierLv: 1 },
        checkout: { lanes: 1, speedLv: 1 },
        selfCheckout: { kiosks: 0, speedLv: 1 },
        operations: { janitors: 0, guards: 0, cleanliness: 100 },
        delivery: { capacityLv: 1, speedLv: 1 },
        marketing: { ...marketing },
        rating: 3.0,
        goodwill: 0.35
      }
    },
    weatherOverride: null,
    teruUsedAt: 0,
    activeInMart: { player1: false, player2: false }
  };
}

/**
 * Tương thích ngược 100% với dữ liệu Firebase cũ (/minigames/supermarketTycoon):
 * - Migrate butcher -> meat, seafood -> fish, salaryLv -> speedLv, radio -> loudspeaker
 * - Giữ nguyên cash, branchIndex, cấp gian hàng đã nâng, tiến độ đóng góp!
 */
export function normalizeTycoonState(raw) {
  const bIdx = Math.max(0, Math.min(BRANCHES.length - 1, Number(raw?.branchIndex || 0)));
  const base = createInitialTycoonState(bIdx);
  if (!raw || typeof raw !== 'object') return base;

  const today = getTodayStr();
  const daily =
    raw.dailyExchange?.date === today
      ? {
          date: today,
          xuClaimed: Number(raw.dailyExchange.xuClaimed || 0),
          fridgeClaims: Number(raw.dailyExchange.fridgeClaims || 0)
        }
      : { date: today, xuClaimed: 0, fridgeClaims: 0 };

  const coopOrder =
    raw.coopOrder?.date === today
      ? { ...createDailyCoopOrder(today), ...raw.coopOrder }
      : createDailyCoopOrder(today);

  const rawDepts = raw.departments || {};
  const depts = {};
  DEPARTMENTS.forEach((d) => {
    let src = rawDepts[d.id];
    // Migrate ID cũ từ bản 6 gian hàng
    if (!src && d.id === 'meat' && rawDepts.butcher) src = rawDepts.butcher;
    if (!src && d.id === 'fish' && rawDepts.seafood) src = rawDepts.seafood;

    depts[d.id] = {
      level: Number(src?.level ?? base.departments[d.id].level),
      staff: Math.max(1, Math.min(MAX_DEPT_STAFF, Number(src?.staff || 1))),
      qualityLv: Math.max(1, Math.min(MAX_DEPT_QUALITY, Number(src?.qualityLv || 1))),
      speedLv: Math.max(
        1,
        Math.min(MAX_DEPT_SPEED, Number(src?.speedLv ?? src?.salaryLv ?? 1))
      )
    };
  });

  // Nếu dữ liệu cũ đã có Perfume hoặc Electronics > 0 thì mở sẵn Khu 3 để không mất đồ!
  const zones = {
    zone1: true,
    zone2: Boolean(
      raw.zones?.zone2 ||
        depts.cafe.level > 0 ||
        depts.petshop.level > 0 ||
        depts.bookstore.level > 0 ||
        depts.toystore.level > 0
    ),
    zone3: Boolean(
      raw.zones?.zone3 ||
        depts.perfume.level > 0 ||
        depts.electronics.level > 0 ||
        depts.fashion.level > 0 ||
        depts.jewelry.level > 0
    )
  };

  const managers = {};
  DEPARTMENTS.forEach((d) => {
    const rawM = raw.managers?.[d.id];
    managers[d.id] = {
      hired: Boolean(rawM?.hired),
      level: Math.max(1, Math.min(MAX_MANAGER_LEVEL, Number(rawM?.level || 1)))
    };
  });

  const research = { ...base.research, ...(raw.research || {}) };
  const rawMkt = raw.marketing || {};
  const marketing = {
    ...base.marketing,
    ...rawMkt,
    loudspeaker: Number(rawMkt.loudspeaker ?? rawMkt.radio ?? 0)
  };

  return {
    ...base,
    ...raw,
    cash: Number(raw.cash ?? base.cash),
    totalEarned: Number(raw.totalEarned ?? base.totalEarned),
    branchIndex: bIdx,
    branchMedals: Math.max(bIdx, Number(raw.branchMedals ?? bIdx)),
    zones,
    departments: depts,
    managers,
    zoneSkillsUsedAt: { ...base.zoneSkillsUsedAt, ...(raw.zoneSkillsUsedAt || {}) },
    parking: {
      slots: Math.max(4, Math.min(MAX_PARKING_SLOTS, Number(raw.parking?.slots || 4))),
      barrierLv: Math.max(1, Number(raw.parking?.barrierLv || 1))
    },
    checkout: {
      lanes: Math.max(1, Math.min(MAX_CHECKOUT_LANES, Number(raw.checkout?.lanes || 1))),
      speedLv: Math.max(1, Number(raw.checkout?.speedLv || 1))
    },
    selfCheckout: {
      kiosks: Math.max(
        0,
        Math.min(MAX_SELF_CHECKOUT_KIOSKS, Number(raw.selfCheckout?.kiosks || 0))
      ),
      speedLv: Math.max(1, Number(raw.selfCheckout?.speedLv || 1))
    },
    operations: {
      janitors: Math.max(0, Math.min(MAX_JANITORS, Number(raw.operations?.janitors || 0))),
      guards: Math.max(0, Math.min(MAX_GUARDS, Number(raw.operations?.guards || 0))),
      cleanliness: Math.max(0, Math.min(100, Number(raw.operations?.cleanliness ?? 100)))
    },
    delivery: { ...base.delivery, ...(raw.delivery || {}) },
    wholesale: {
      activeContract: raw.wholesale?.activeContract || null,
      completedCount: Number(raw.wholesale?.completedCount || 0)
    },
    research,
    marketing,
    rushHour: {
      energy: Math.max(0, Math.min(100, Number(raw.rushHour?.energy || 0))),
      activeUntil: Number(raw.rushHour?.activeUntil || 0)
    },
    inspectorBonusUntil: Number(raw.inspectorBonusUntil || 0),
    achievements: { ...(raw.achievements || {}) },
    missionIndex: Math.min(MISSIONS.length, Math.max(0, Number(raw.missionIndex || 0))),
    petPromoUsedAt: Number(raw.petPromoUsedAt || 0),
    lastTickAt: Number(raw.lastTickAt || Date.now()),
    contributions: { ...base.contributions, ...(raw.contributions || {}) },
    dailyExchange: daily,
    coopOrder,
    bossGear: normalizeBossGear(raw.bossGear, today),
    vipCodex: normalizeVipCodex(raw.vipCodex, today),
    warehouseLv: Math.max(
      1,
      Math.min(
        MAX_WAREHOUSE_LEVEL,
        Number(raw.warehouseLv ?? raw.branchesData?.[bIdx]?.warehouseLv ?? 1)
      )
    ),
    inventory: normalizeBranchInventory(
      raw.inventory ?? raw.branchesData?.[bIdx]?.inventory,
      depts,
      INITIAL_MIGRATION_STOCK
    ),
    pendingShipments: Array.isArray(raw.pendingShipments)
      ? raw.pendingShipments
      : Array.isArray(raw.branchesData?.[bIdx]?.pendingShipments)
      ? raw.branchesData[bIdx].pendingShipments
      : [],
    autoRestockEnabled: Boolean(raw.autoRestockEnabled ?? raw.branchesData?.[bIdx]?.autoRestockEnabled),
    flashBought:
      raw.flashBought && typeof raw.flashBought === 'object'
        ? { ...raw.flashBought }
        : raw.branchesData?.[bIdx]?.flashBought && typeof raw.branchesData[bIdx].flashBought === 'object'
        ? { ...raw.branchesData[bIdx].flashBought }
        : {},
    unlockedBranches:
      Array.isArray(raw.unlockedBranches) && raw.unlockedBranches.length > 0
        ? Array.from(new Set(raw.unlockedBranches.map(Number).filter((n) => n >= 0 && n < BRANCHES.length))).sort((a, b) => a - b)
        : Array.from({ length: bIdx + 1 }, (_, i) => i),
    branchesData: (() => {
      const existing = raw.branchesData && typeof raw.branchesData === 'object' ? { ...raw.branchesData } : {};
      // Đảm bảo mọi chi nhánh cũ đều được migrate inventory (35 món/quầy đã mở) & warehouseLv: 1
      Object.keys(existing).forEach((k) => {
        const snap = existing[k];
        if (!snap || typeof snap !== 'object') return;
        existing[k] = {
          ...snap,
          warehouseLv: Math.max(1, Math.min(MAX_WAREHOUSE_LEVEL, Number(snap.warehouseLv || 1))),
          inventory: normalizeBranchInventory(snap.inventory, snap.departments || {}, INITIAL_MIGRATION_STOCK),
          pendingShipments: Array.isArray(snap.pendingShipments) ? snap.pendingShipments : [],
          autoRestockEnabled: Boolean(snap.autoRestockEnabled),
          flashBought: snap.flashBought && typeof snap.flashBought === 'object' ? { ...snap.flashBought } : {}
        };
      });
      const activeWarehouseLv = Math.max(1, Math.min(MAX_WAREHOUSE_LEVEL, Number(raw.warehouseLv ?? existing[bIdx]?.warehouseLv ?? 1)));
      const activeInventory = normalizeBranchInventory(raw.inventory ?? existing[bIdx]?.inventory, depts, INITIAL_MIGRATION_STOCK);
      const activePending = Array.isArray(raw.pendingShipments)
        ? raw.pendingShipments
        : Array.isArray(existing[bIdx]?.pendingShipments)
        ? existing[bIdx].pendingShipments
        : [];
      // Migrate an toàn chi nhánh hiện tại của phòng cũ vào branchesData[bIdx]
      existing[bIdx] = {
        zones,
        departments: depts,
        parking: {
          slots: Math.max(4, Math.min(MAX_PARKING_SLOTS, Number(raw.parking?.slots || 4))),
          barrierLv: Math.max(1, Number(raw.parking?.barrierLv || 1))
        },
        checkout: {
          lanes: Math.max(1, Math.min(MAX_CHECKOUT_LANES, Number(raw.checkout?.lanes || 1))),
          speedLv: Math.max(1, Number(raw.checkout?.speedLv || 1))
        },
        selfCheckout: {
          kiosks: Math.max(0, Math.min(MAX_SELF_CHECKOUT_KIOSKS, Number(raw.selfCheckout?.kiosks || 0))),
          speedLv: Math.max(1, Number(raw.selfCheckout?.speedLv || 1))
        },
        operations: {
          janitors: Math.max(0, Math.min(MAX_JANITORS, Number(raw.operations?.janitors || 0))),
          guards: Math.max(0, Math.min(MAX_GUARDS, Number(raw.operations?.guards || 0))),
          cleanliness: Math.max(0, Math.min(100, Number(raw.operations?.cleanliness ?? 100)))
        },
        delivery: { ...base.delivery, ...(raw.delivery || {}) },
        marketing,
        rating: Number(raw.phone?.rating ?? existing[bIdx]?.rating ?? 3.0),
        goodwill: Number(raw.phone?.goodwill ?? existing[bIdx]?.goodwill ?? 0.35),
        warehouseLv: activeWarehouseLv,
        inventory: activeInventory,
        pendingShipments: activePending,
        autoRestockEnabled: Boolean(raw.autoRestockEnabled ?? existing[bIdx]?.autoRestockEnabled),
        flashBought:
          raw.flashBought && typeof raw.flashBought === 'object'
            ? { ...raw.flashBought }
            : existing[bIdx]?.flashBought || {}
      };
      return existing;
    })(),
    weatherOverride: raw.weatherOverride || null,
    teruUsedAt: Number(raw.teruUsedAt || 0),
    activeInMart: { ...base.activeInMart, ...(raw.activeInMart || {}) }
  };
}

// =========================================================================
// CÔNG THỨC CÂN BẰNG KINH TẾ QUY MÔ LỚN (LV 500 • 5 BẬC • 6 CHI NHÁNH)
// =========================================================================

export function createFreshBranchData() {
  const departments = {};
  DEPARTMENTS.forEach((d, idx) => {
    departments[d.id] = { level: idx === 0 ? 1 : 0, staff: 1, qualityLv: 1, speedLv: 1 };
  });
  const marketing = {};
  MARKETING_LIST.forEach((m) => {
    marketing[m.id] = 0;
  });
  return {
    zones: { zone1: true, zone2: false, zone3: false },
    departments,
    parking: { slots: 4, barrierLv: 1 },
    checkout: { lanes: 1, speedLv: 1 },
    selfCheckout: { kiosks: 0, speedLv: 1 },
    operations: { janitors: 0, guards: 0, cleanliness: 100 },
    delivery: { capacityLv: 1, speedLv: 1 },
    marketing,
    rating: 3.0,
    goodwill: 0.35,
    warehouseLv: 1,
    inventory: normalizeBranchInventory(null, departments, INITIAL_MIGRATION_STOCK),
    pendingShipments: [],
    autoRestockEnabled: false,
    flashBought: {}
  };
}

export function extractBranchSnapshot(state) {
  const clonedInv = {};
  Object.entries(state.inventory || {}).forEach(([k, v]) => {
    clonedInv[k] = { ...(v || { stock: 0, standardStock: 0, premiumStock: 0 }) };
  });
  return {
    zones: { ...(state.zones || { zone1: true, zone2: false, zone3: false }) },
    departments: { ...(state.departments || {}) },
    parking: { ...(state.parking || { slots: 4, barrierLv: 1 }) },
    checkout: { ...(state.checkout || { lanes: 1, speedLv: 1 }) },
    selfCheckout: { ...(state.selfCheckout || { kiosks: 0, speedLv: 1 }) },
    operations: { ...(state.operations || { janitors: 0, guards: 0, cleanliness: 100 }) },
    delivery: { ...(state.delivery || { capacityLv: 1, speedLv: 1 }) },
    marketing: { ...(state.marketing || {}) },
    rating: Number(state.phone?.rating ?? 3.0),
    goodwill: Number(state.phone?.goodwill ?? 0.35),
    warehouseLv: Math.max(1, Math.min(MAX_WAREHOUSE_LEVEL, Number(state.warehouseLv || 1))),
    inventory: clonedInv,
    pendingShipments: Array.isArray(state.pendingShipments) ? [...state.pendingShipments] : [],
    autoRestockEnabled: Boolean(state.autoRestockEnabled),
    flashBought: state.flashBought ? { ...state.flashBought } : {}
  };
}

export function applyBranchSnapshot(state, targetIdx, snap) {
  const safeSnap = snap || createFreshBranchData();
  const safeInv = normalizeBranchInventory(
    safeSnap.inventory,
    safeSnap.departments || {},
    INITIAL_MIGRATION_STOCK
  );
  const nextBranchesData = {
    ...(state.branchesData || {}),
    [state.branchIndex || 0]: extractBranchSnapshot(state),
    [targetIdx]: { ...safeSnap, inventory: safeInv }
  };
  return {
    ...state,
    branchIndex: targetIdx,
    zones: { ...safeSnap.zones },
    departments: { ...safeSnap.departments },
    parking: { ...safeSnap.parking },
    checkout: { ...safeSnap.checkout },
    selfCheckout: { ...safeSnap.selfCheckout },
    operations: { ...safeSnap.operations },
    delivery: { ...safeSnap.delivery },
    marketing: { ...safeSnap.marketing },
    warehouseLv: Math.max(1, Math.min(MAX_WAREHOUSE_LEVEL, Number(safeSnap.warehouseLv || 1))),
    inventory: safeInv,
    pendingShipments: Array.isArray(safeSnap.pendingShipments) ? [...safeSnap.pendingShipments] : [],
    autoRestockEnabled: Boolean(safeSnap.autoRestockEnabled),
    flashBought: safeSnap.flashBought ? { ...safeSnap.flashBought } : {},
    phone: {
      ...(state.phone || {}),
      rating: Number(safeSnap.rating ?? 3.0),
      goodwill: Number(safeSnap.goodwill ?? 0.35)
    },
    branchesData: nextBranchesData
  };
}

export function getDeptVisualTier(level) {
  let tier = 1;
  for (const t of VISUAL_TIERS) {
    if (level >= t.minLv) tier = t.tier;
  }
  return tier;
}

export function getDeptStarInfo(level) {
  let stars = 0;
  let starMult = 1;
  let prevMilestone = 0;
  let nextMilestone = STAR_MILESTONES[0];

  for (let i = 0; i < STAR_MILESTONES.length; i++) {
    const ms = STAR_MILESTONES[i];
    if (level >= ms) {
      stars = i + 1;
      // Mốc 300 và 500 nhân x3, các mốc còn lại nhân x2
      starMult *= ms === 300 || ms === 500 ? 3 : 2;
      prevMilestone = ms;
      nextMilestone = STAR_MILESTONES[i + 1] || MAX_DEPT_LEVEL;
    } else {
      nextMilestone = ms;
      break;
    }
  }

  const nextMultLabel = nextMilestone === 300 || nextMilestone === 500 ? 'x3' : 'x2';
  const progressPct =
    nextMilestone > prevMilestone
      ? Math.min(100, Math.round(((level - prevMilestone) / (nextMilestone - prevMilestone)) * 100))
      : 100;

  return { stars, starMult, prevMilestone, nextMilestone, nextMultLabel, progressPct };
}

export function getZoneLicenseCost(zoneDef, state) {
  if (!zoneDef || zoneDef.licenseCost <= 0) return 0;
  const branchScale = getBranchCostFloor(state.branchIndex || 0);
  const discount = Math.max(0.55, 1 - (state.research?.zoneDiscount || 0) * 0.06);
  return Math.round(zoneDef.licenseCost * branchScale * discount);
}

export function getBranchReqCash(branch, state) {
  if (!branch || branch.reqCash <= 0) return 0;
  const discount = Math.max(0.6, 1 - (state.research?.zoneDiscount || 0) * 0.06);
  return Math.round(branch.reqCash * discount);
}

export function getDeptPrice(deptDef, state, activeBuffs = {}) {
  const ds = state.departments[deptDef.id];
  if (!ds || ds.level <= 0) return 0;

  const branchMult = BRANCHES[state.branchIndex || 0]?.multiplier || 1;
  const { starMult } = getDeptStarInfo(ds.level);

  // Tăng giá theo level + chất lượng hàng riêng của quầy
  const lvScale = 1 + (ds.level - 1) * 0.16;
  const qualityMult = 1 + ((ds.qualityLv || 1) - 1) * 0.18;

  // Quản lý gian hàng (+25% mỗi cấp)
  const mgr = state.managers?.[deptDef.id];
  const managerMult = mgr?.hired ? 1 + (mgr.level || 1) * 0.25 : 1;

  // Cây nghiên cứu
  const r = state.research || {};
  const globalPriceMult = 1 + (r.priceBoost || 0) * 0.16;
  const tipMult = 1 + (r.cashierTip || 0) * 0.12;
  const comboMult = 1 + (r.comboBasket || 0) * 0.12;
  const zoneResMult =
    deptDef.zone === 'zone1'
      ? 1 + (r.freshPackaging || 0) * 0.22
      : deptDef.zone === 'zone2'
      ? 1 + (r.lifestyleCurator || 0) * 0.25
      : 1 + (r.luxuryConcierge || 0) * 0.28;
  const prestigeMult = 1 + (state.branchMedals || 0) * (r.prestigeSynergy || 0) * 0.1;

  // Marketing basket bonus
  const m = state.marketing || {};
  const mktBasketMult =
    1 +
    (m.blogger || 0) * 0.06 +
    (m.tvSocial || 0) * 0.1 +
    (m.blimp || 0) * 0.15;

  // Buff chủ động đang chạy
  let activeMult = 1;
  if (activeBuffs.zone3TipActive) activeMult *= 3;
  if (activeBuffs.inspectorActive) activeMult *= 1.3;
  if (activeBuffs.rushHourActive) activeMult *= 2.5;

  // Trang bị Sếp Mochi (+Lợi nhuận & +Tiền Tip vĩnh viễn)
  const gear = computeBossGearStats(state.bossGear);
  const gearProfitMult = (1 + gear.allProfit) * (1 + gear.tipBonus);

  // Sóng nhu cầu thời tiết (x2.0 / x2.5) + Tiền tip Cầu Vồng (+50%)
  const weatherDemandMult = activeBuffs.weatherType
    ? getDeptWeatherMultiplier(deptDef.id, activeBuffs.weatherType)
    : 1;
  const weatherTipMult = activeBuffs.weatherType
    ? WEATHER_META[activeBuffs.weatherType]?.tipMult || 1
    : 1;

  // Uy tín Mochi Maps (3.5★: +10%, 4.2★: +25%, 4.7★+: +45%) + Buff Điện Thoại Sếp (MochiChat)
  const mapsRating = Number(state.phone?.rating ?? 4.0);
  const mapsProfitMult =
    mapsRating >= 4.7 ? 1.45 : mapsRating >= 4.2 ? 1.25 : mapsRating >= 3.5 ? 1.1 : 1.0;
  const pb = activeBuffs.phoneBuff;
  let phonePriceMult = 1;
  if (pb) {
    if (pb.kind === 'allProfit' || pb.kind === 'tipBoost') phonePriceMult *= pb.mult || 1;
    if (pb.kind === 'stallBoost' && pb.deptId === deptDef.id) phonePriceMult *= pb.mult || 1;
  }

  // Buff Hộp Quà Tiếp Tế Cặp Đôi (Partner Drop: x2 ~ x3 lợi nhuận)
  const partnerProfitMult = activeBuffs.partnerBuff?.profitMult || 1;

  // Buff Hội Chợ Cuối Tuần 48h (+25% 4 gian hàng chủ đề & +35% toàn quán khi Thả Đèn/Pháo Hoa!)
  const fairDeptMult = activeBuffs.fairSchedule
    ? getFairDeptMultiplier(deptDef.id, activeBuffs.fairSchedule)
    : 1;
  const fairFestivalMult = activeBuffs.fairFestivalActive ? 1.35 : 1;

  // Sổ Tay 20 Khách VIP & 12 Bùa May Mắn (vĩnh viễn xuyên suốt 6 Chi Nhánh)
  const codex = computeCodexPermanentStats(state.vipCodex);
  const codexProfitMult =
    (1 + codex.allProfit) *
    (1 + (codex.deptProfit[deptDef.id] || 0)) *
    (1 + codex.tipBonus);
  const weatherCodexBoost =
    weatherDemandMult > 1 ? 1 + (weatherDemandMult - 1) * (1 + codex.weatherBonus + codex.envBuffBoost) : 1;
  const phoneCodexBoost =
    phonePriceMult > 1 ? 1 + (phonePriceMult - 1) * (1 + codex.envBuffBoost) : 1;

  return Math.max(
    1,
    Math.round(
      deptDef.basePrice *
        lvScale *
        qualityMult *
        starMult *
        branchMult *
        managerMult *
        globalPriceMult *
        tipMult *
        comboMult *
        zoneResMult *
        prestigeMult *
        mktBasketMult *
        activeMult *
        gearProfitMult *
        weatherCodexBoost *
        weatherTipMult *
        mapsProfitMult *
        phoneCodexBoost *
        partnerProfitMult *
        fairDeptMult *
        fairFestivalMult *
        codexProfitMult
    )
  );
}

export function getDeptServiceSec(deptDef, deptState, activeBuffs = {}) {
  const speedLv = deptState?.speedLv || 1;
  let sec = deptDef.baseServiceSec / (1 + (speedLv - 1) * 0.11);
  if (deptDef.zone === 'zone1' && activeBuffs.zone1SpeedActive) {
    sec *= 0.4; // Giảm 60% thời gian phục vụ!
  }
  return Math.max(0.45, Number(sec.toFixed(2)));
}

// Đường cong chi phí nâng cấp Hardcore nhân trực tiếp Mặt Bằng Giá Sàn từng Chi Nhánh (x1 -> x2.5M)
export function getDeptSingleLevelCost(deptDef, level, branchIndex = 0, discountActive = false) {
  const branchScale = getBranchCostFloor(branchIndex);
  const discMult = discountActive ? 0.8 : 1;
  if (level <= 0) return Math.round(deptDef.unlockCost * branchScale * discMult);

  let growth = 1;
  if (level <= 100) {
    growth = Math.pow(1.16, level);
  } else if (level <= 250) {
    growth = Math.pow(1.16, 100) * Math.pow(1.11, level - 100);
  } else {
    growth = Math.pow(1.16, 100) * Math.pow(1.11, 150) * Math.pow(1.075, level - 250);
  }
  return Math.round(deptDef.baseCost * branchScale * growth * discMult);
}

export function getDeptMultiUpgrade(deptDef, state, mode = 'x1', discountActive = false) {
  const curLv = state.departments[deptDef.id]?.level || 0;
  const branchIndex = state.branchIndex || 0;
  if (curLv <= 0) {
    const cost = getDeptSingleLevelCost(deptDef, 0, branchIndex, discountActive);
    return { count: 1, cost, isUnlock: true, isMax: false };
  }
  if (curLv >= MAX_DEPT_LEVEL) return { count: 0, cost: 0, isUnlock: false, isMax: true };

  const targetCount =
    mode === 'x25'
      ? 25
      : mode === 'x10'
      ? 10
      : mode === 'max'
      ? MAX_DEPT_LEVEL - curLv
      : 1;

  let totalCost = 0;
  let bought = 0;
  for (let i = 0; i < targetCount && curLv + i < MAX_DEPT_LEVEL; i++) {
    const c = getDeptSingleLevelCost(deptDef, curLv + i, branchIndex, discountActive);
    if (mode === 'max' && bought > 0 && totalCost + c > state.cash) break;
    totalCost += c;
    bought += 1;
    if (mode === 'max' && totalCost > state.cash) break;
  }
  return { count: Math.max(1, bought), cost: totalCost, isUnlock: false, isMax: false };
}

export function getDeptStaffCost(deptDef, curStaff, branchIndex = 0) {
  const branchScale = getBranchCostFloor(branchIndex);
  return Math.round(Math.max(150, deptDef.baseCost * 5.0) * branchScale * Math.pow(3.2, curStaff - 1));
}

export function getDeptQualityCost(deptDef, qualityLv, branchIndex = 0) {
  const branchScale = getBranchCostFloor(branchIndex);
  return Math.round(Math.max(120, deptDef.baseCost * 3.8) * branchScale * Math.pow(1.85, qualityLv - 1));
}

export function getDeptSpeedCost(deptDef, speedLv, branchIndex = 0) {
  const branchScale = getBranchCostFloor(branchIndex);
  return Math.round(Math.max(100, deptDef.baseCost * 3.2) * branchScale * Math.pow(1.78, speedLv - 1));
}

export function getManagerCost(deptId, mgrState, branchIndex = 0) {
  const meta = MANAGERS_META[deptId];
  const base = meta?.hireBase || 1000;
  const branchScale = Math.pow(2.4, branchIndex);
  if (!mgrState?.hired) return Math.round(base * branchScale);
  return Math.round(base * branchScale * Math.pow(2.6, mgrState.level || 1));
}

export function getParkingSlotCost(curSlots, branchIndex = 0) {
  const step = Math.floor((curSlots - 4) / 2);
  return Math.round(180 * getBranchCostFloor(branchIndex) * Math.pow(1.78, step));
}

export function getParkingBarrierCost(barrierLv, branchIndex = 0) {
  return Math.round(150 * getBranchCostFloor(branchIndex) * Math.pow(1.75, barrierLv - 1));
}

export function getCheckoutLaneCost(curLanes, branchIndex = 0) {
  return Math.round(420 * getBranchCostFloor(branchIndex) * Math.pow(2.85, curLanes - 1));
}

export function getCheckoutSpeedCost(speedLv, branchIndex = 0) {
  return Math.round(170 * getBranchCostFloor(branchIndex) * Math.pow(1.72, speedLv - 1));
}

export function getSelfCheckoutCost(curKiosks, branchIndex = 0) {
  return Math.round(2800 * getBranchCostFloor(branchIndex) * Math.pow(3.8, curKiosks));
}

export function getJanitorCost(curJanitors, branchIndex = 0) {
  return Math.round(850 * getBranchCostFloor(branchIndex) * Math.pow(3.5, curJanitors));
}

export function getGuardCost(curGuards, branchIndex = 0) {
  return Math.round(1600 * getBranchCostFloor(branchIndex) * Math.pow(4.2, curGuards));
}

export function getDeliveryUpgradeCost(level, isCapacity, branchIndex = 0) {
  const base = isCapacity ? 450 : 380;
  return Math.round(base * getBranchCostFloor(branchIndex) * Math.pow(1.9, level - 1));
}

export function getResearchCost(item, curLv) {
  if (item.fixedCosts) return item.fixedCosts[curLv] ?? 999999999999;
  return Math.round(item.baseCost * Math.pow(item.growth || 2.5, curLv));
}

export function getMarketingCost(item, curLv, branchIndex = 0) {
  return Math.round(item.baseCost * getBranchCostFloor(branchIndex) * Math.pow(item.growth || 2.3, curLv));
}

export function getOfflineMaxHours(offlineCapLv = 0) {
  return [2, 4, 8, 12, 24][Math.min(4, offlineCapLv)] || 2;
}

export function getOfflineEfficiencyRate(offlineRateLv = 0) {
  return Math.min(1.0, 0.45 + offlineRateLv * 0.05);
}

export function getReputationStars(state) {
  let total = 0;
  DEPARTMENTS.forEach((d) => {
    const lv = state.departments[d.id]?.level || 0;
    if (lv > 0) total += 1 + getDeptStarInfo(lv).stars;
  });
  total += Math.floor(((state.parking?.slots || 4) - 4) / 6);
  total += Math.max(0, (state.checkout?.lanes || 1) - 1);
  total += state.selfCheckout?.kiosks || 0;
  total += (state.wholesale?.completedCount || 0) * 1;
  if (state.zones?.zone2) total += 2;
  if (state.zones?.zone3) total += 3;
  return total;
}

// Ước tính thu nhập mỗi phút thực tế dựa trên 3 nút thắt cổ chai (Bãi xe + Bus, 12 Gian hàng, Thu ngân + Self-Checkout)
export function estimateIncomePerMin(
  state,
  { isCoopShift = false, isVipBoost = false, activeBuffs = {} } = {}
) {
  const unlocked = DEPARTMENTS.filter(
    (d) =>
      state.zones?.[d.zone] &&
      (state.departments[d.id]?.level || 0) > 0 &&
      (!state.inventory || getDeptTotalStock(state.inventory, d.id) > 0)
  );
  if (unlocked.length === 0) return 0;

  // Giá giỏ trung bình (tính cả +35% Hữu Cơ / +5% Tổng Kho nếu quầy đang có hàng thượng hạng)
  const totalPrices = unlocked.reduce((sum, d) => {
    const bd = state.inventory ? getDeptStockBreakdown(state.inventory, d.id) : null;
    const qualMult = bd?.premiumStock > 0 ? 1.35 : bd?.standardStock > 0 ? 1.05 : 1.0;
    return sum + Math.round(getDeptPrice(d, state, activeBuffs) * qualMult);
  }, 0);
  const avgBasket = totalPrices / unlocked.length;

  // 1. Lưu lượng khách đến từ Bãi đỗ xe + Marketing + Xe Bus Du Lịch (Chi nhánh 2+)
  const codex = computeCodexPermanentStats(state.vipCodex);
  const m = state.marketing || {};
  const mktBoost =
    1 +
    MARKETING_LIST.reduce((acc, item) => acc + (m[item.id] || 0) * (item.flowBoost || 0.2), 0);
  const smartParkMult = (1 + (state.research?.smartParking || 0) * 0.14) * (1 + codex.carFlow);
  const weatherMeta = activeBuffs.weatherType ? WEATHER_META[activeBuffs.weatherType] : null;
  const phoneTrafficMult = activeBuffs.phoneBuff?.kind === 'trafficBoost' ? activeBuffs.phoneBuff.mult || 1 : 1;
  const phoneSpeedMult = activeBuffs.phoneBuff?.kind === 'speedBoost' ? activeBuffs.phoneBuff.mult || 1 : 1;
  const weatherCarFlowMult = (weatherMeta?.carFlowMult || 1) * phoneTrafficMult;
  const busBonusPerMin = (state.branchIndex || 0) >= 1 ? 6 * (1 + (state.research?.vipSpending || 0) * 0.12) : 0;
  const parkingCapPerMin =
    Math.min(
      (state.parking?.slots || 4) * 2.2 * weatherCarFlowMult,
      7.5 * mktBoost * (1 + ((state.parking?.barrierLv || 1) - 1) * 0.1) * smartParkMult * weatherCarFlowMult
    ) + busBonusPerMin;

  // 2. Công suất 12 gian hàng (khách/phút) — tính gộp Trang bị Sếp Mochi, Buff Điện Thoại, Hộp Quà & Bùa May Mắn
  const gear = computeBossGearStats(state.bossGear);
  const totalInstantChance = Math.min(0.75, gear.instantChance + codex.instantChance);
  const instantSpeedMult =
    1 + totalInstantChance * (gear.teamInstant || codex.instantChance > 0 ? 1.15 : 0.45);
  const partnerSpeedMult = activeBuffs.partnerBuff?.speedMult || 1;
  const teamSpeedMult =
    (1 + gear.teamSpeed + codex.serviceSpeed) * phoneSpeedMult * partnerSpeedMult;
  const deptCapPerMin = unlocked.reduce((sum, d) => {
    const ds = state.departments[d.id];
    return sum + (60 / getDeptServiceSec(d, ds, activeBuffs)) * (ds.staff || 1) * teamSpeedMult * instantSpeedMult;
  }, 0);

  // 3. Công suất Thu ngân + Trạm Tự Thanh Toán (Self-Checkout)
  const laserMult =
    (1 + (state.research?.barcodeScanner || 0) * 0.14) *
    (1 + gear.checkoutSpeed + codex.checkoutSpeed) *
    teamSpeedMult;
  const scanSec = Math.max(
    0.4,
    2.9 / ((1 + ((state.checkout?.speedLv || 1) - 1) * 0.14) * laserMult)
  );
  const regularCheckoutCap = (60 / scanSec) * (state.checkout?.lanes || 1);
  const selfKioskCap = (state.selfCheckout?.kiosks || 0) * (60 / (1.5 / laserMult));
  const checkoutCapPerMin = regularCheckoutCap + selfKioskCap;

  // Độ sạch ảnh hưởng nhẹ nếu bẩn nặng
  const cleanFactor = (state.operations?.cleanliness ?? 100) < 55 ? 0.85 : 1;

  const effectiveCustomersPerMin =
    Math.min(parkingCapPerMin, deptCapPerMin, checkoutCapPerMin) * cleanFactor;

  const coopMult = isCoopShift ? 2.5 + (state.research?.coopBond || 0) * 0.1 : 1;
  const vipMult = isVipBoost ? 2 : 1;
  // Kỳ vọng bán Hoàn Hảo (x6 + bonus Vương Miện Tỷ Phú Mini) từ Trang bị Sếp Mochi & Bùa May Mắn
  const totalPerfectChance = Math.min(0.75, gear.perfectChance + codex.perfectChance);
  const effectivePerfectRate =
    gear.teamPerfect || codex.perfectChance > 0 ? totalPerfectChance : totalPerfectChance * 0.4;
  const perfectMultiplier = 6 + codex.perfectMultAdd;
  const perfectExpectedMult = 1 + effectivePerfectRate * (perfectMultiplier - 1);

  return Math.max(
    8,
    Math.round(effectiveCustomersPerMin * avgBasket * coopMult * vipMult * perfectExpectedMult)
  );
}

// Ước tính doanh thu riêng của 1 Chi Nhánh bất kỳ (từ branchesData hoặc state đang mở)
export function estimateBranchIncomePerMin(state, branchIdx, opts = {}) {
  const activeIdx = state.branchIndex || 0;
  if (branchIdx === activeIdx) {
    return estimateIncomePerMin(state, opts);
  }
  const snap = state.branchesData?.[branchIdx];
  if (!snap) return 0;
  const virtualState = {
    ...state,
    branchIndex: branchIdx,
    zones: snap.zones || { zone1: true, zone2: false, zone3: false },
    departments: snap.departments || {},
    parking: snap.parking || { slots: 4, barrierLv: 1 },
    checkout: snap.checkout || { lanes: 1, speedLv: 1 },
    selfCheckout: snap.selfCheckout || { kiosks: 0, speedLv: 1 },
    operations: snap.operations || { janitors: 0, guards: 0, cleanliness: 100 },
    marketing: snap.marketing || {},
    warehouseLv: snap.warehouseLv || 1,
    inventory: snap.inventory || null,
    phone: { ...(state.phone || {}), rating: Number(snap.rating ?? 3.0) }
  };
  return estimateIncomePerMin(virtualState, opts);
}

// Tổng doanh thu Đế Chế Đa Chi Nhánh: 100% chi nhánh đang đứng + 60% tổng các chi nhánh khác đã mở!
export function estimateEmpireIncomePerMin(state, opts = {}) {
  const activeIdx = state.branchIndex || 0;
  const unlocked =
    Array.isArray(state.unlockedBranches) && state.unlockedBranches.length > 0
      ? state.unlockedBranches
      : [activeIdx];
  const byBranch = {};
  let activePerMin = 0;
  let passiveOtherPerMin = 0;
  unlocked.forEach((bIdx) => {
    const val = estimateBranchIncomePerMin(state, bIdx, opts);
    byBranch[bIdx] = val;
    if (bIdx === activeIdx) {
      activePerMin = val;
    } else {
      passiveOtherPerMin += Math.round(val * 0.6);
    }
  });
  return {
    totalPerMin: activePerMin + passiveOtherPerMin,
    activePerMin,
    passiveOtherPerMin,
    byBranch
  };
}

export function computeTycoonOfflineEarnings(state, now = Date.now()) {
  const maxHours = getOfflineMaxHours(state.research?.offlineCap || 0);
  const effRate = getOfflineEfficiencyRate(state.research?.offlineRate || 0);
  const codex = computeCodexPermanentStats(state.vipCodex);
  const rawElapsedSec = Math.max(0, (now - (state.lastTickAt || now)) / 1000);
  const cappedSec = Math.min(rawElapsedSec, maxHours * 3600);
  const { totalPerMin } = estimateEmpireIncomePerMin(state, { isCoopShift: false, isVipBoost: false });
  const earned = Math.floor((cappedSec / 60) * totalPerMin * effRate * (1 + codex.offlineBonus));
  return {
    elapsedSec: Math.floor(cappedSec),
    earned,
    maxHours,
    effPct: Math.round(effRate * 100),
    isFull: rawElapsedSec >= maxHours * 3600 * 0.95
  };
}
