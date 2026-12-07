// Cấu hình Phase 4 "Tiệm Sushi Mochi": Quầy Mang Đi (Takeaway), Đội Xe Giao Hàng 2D,
// 36 Nhiệm Vụ Liên Hoàn + Ngọc Sao (Gems), 3 Quản Lý có Kỹ Năng Kích Hoạt, 4 Chiến Dịch Marketing & Khách Đặc Biệt
import { ITALY_DELIVERY_TEMPLATES } from './sushiItalyConfig';

export const TAKEAWAY_AREA = {
  x0: 8.8,
  y0: 10.9,
  x1: 11.8,
  y1: 12.5,
  gx: 10.3,
  gy: 11.7,
  unlockCost: 95000,
  staffSpot: { gx: 10.3, gy: 10.8 },
  queuePoints: [
    { gx: 10.3, gy: 12.15 },
    { gx: 11.15, gy: 12.15 },
    { gx: 12.0, gy: 12.15 },
    { gx: 12.85, gy: 12.15 },
    { gx: 13.7, gy: 12.15 },
    { gx: 14.55, gy: 12.15 }
  ]
};

export const DELIVERY_DOCK = {
  x0: 8.6,
  y0: 13.8,
  x1: 14.2,
  y1: 17.2,
  gx: 11.4,
  gy: 15.5,
  // 8 ô xe tay ga xếp 2 hàng gọn gàng (Hàng 1: 4 xe, Hàng 2: 4 xe mở rộng tại Phố Cổ!)
  slots: [
    { id: 0, gx: 9.4, gy: 14.6 },
    { id: 1, gx: 10.7, gy: 14.6 },
    { id: 2, gx: 12.0, gy: 14.6 },
    { id: 3, gx: 13.3, gy: 14.6 },
    { id: 4, gx: 9.4, gy: 16.3 },
    { id: 5, gx: 10.7, gy: 16.3 },
    { id: 6, gx: 12.0, gy: 16.3 },
    { id: 7, gx: 13.3, gy: 16.3 }
  ]
};

export const INVESTOR_SPOT = { gx: 2.2, gy: 12.2 };

// Điều kiện bắt buộc để mở khóa Chế Độ Tự Vận Hành Ngoại Tuyến (Offline Earnings) bằng Kim Cương
export const OFFLINE_UNLOCK_REQUIREMENTS = {
  gemCost: 30,
  minExpansionLv: 2,
  minManagers: 1,
  minReputation: 15,
  minStorageLv: 2
};

export function getOfflineUnlockStatus(state, reputationStars = 0) {
  const req = OFFLINE_UNLOCK_REQUIREMENTS;
  const locList = [state, ...Object.values(state?.locationsData || {})].filter(Boolean);

  let maxExpLv = 1;
  let maxStorageLv = 1;
  let totalManagers = 0;
  locList.forEach((loc) => {
    if ((loc.expansionLv || 1) > maxExpLv) maxExpLv = loc.expansionLv || 1;
    if ((loc.coldStorage?.storageLv || 1) > maxStorageLv) maxStorageLv = loc.coldStorage?.storageLv || 1;
    const mgrs = Object.values(loc.managers || {}).filter((m) => (m?.level || 0) > 0).length;
    if (mgrs > totalManagers) totalManagers = mgrs;
  });

  const cond1 = maxExpLv >= req.minExpansionLv;
  const cond2 = totalManagers >= req.minManagers;
  const cond3 = reputationStars >= req.minReputation && maxStorageLv >= req.minStorageLv;
  const allMet = cond1 && cond2 && cond3;
  const gems = Number(state?.gems || 0);
  const missingGems = Math.max(0, req.gemCost - gems);
  const canUnlock = !state?.offlineUnlocked && allMet && gems >= req.gemCost;

  return {
    gemCost: req.gemCost,
    maxExpLv,
    totalManagers,
    stars: reputationStars,
    maxStorageLv,
    cond1,
    cond2,
    cond3,
    allMet,
    gems,
    missingGems,
    canUnlock
  };
}

// Công thức nâng cấp Takeaway & Đội Xe Giao Hàng (Cân bằng tăng giá mạnh)
export function getTakeawaySpeedCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(420 * Math.pow(1.44, Math.max(0, lv - 1)));
}

export function getTakeawayPackSec(lv = 1) {
  const t = Math.max(0, Math.min(1, (lv - 1) / 19));
  return Number((2.2 - t * 1.4).toFixed(2)); // 2.2s -> 0.8s
}

export function getTakeawayQueueCost(cap = 3) {
  if (cap >= 8) return 0;
  return Math.round(540 * Math.pow(1.52, Math.max(0, cap - 3)));
}

const SCOOTER_COST_LADDER = [35000, 110000, 320000, 950000, 2800000, 8000000, 22000000];
export function getScooterBuyCost(curCount = 1, maxScooters = 8) {
  if (curCount >= maxScooters) return 0;
  const idx = Math.max(0, Math.min(SCOOTER_COST_LADDER.length - 1, curCount - 1));
  return SCOOTER_COST_LADDER[idx];
}

export function getDeliveryUpgradeCost(lv = 1) {
  if (lv >= 20) return 0;
  return Math.round(570 * Math.pow(1.46, Math.max(0, lv - 1)));
}

export function getDeliveryDurationSec(baseSec = 32, speedLv = 1) {
  const t = Math.max(0, Math.min(1, (speedLv - 1) / 19));
  return Math.max(12, Math.round(baseSec * (1 - t * 0.55)));
}

export function getDeliveryRewardMult(speedLv = 1) {
  const t = Math.max(0, Math.min(1, (speedLv - 1) / 19));
  return Number((1.35 + t * 0.3).toFixed(2)); // x1.35 -> x1.65
}

// =========================================================================
// 1. MẪU 3 ĐƠN HÀNG GIAO ĐI ĐẶC BIỆT (LUÂN PHIÊN)
// =========================================================================
const DELIVERY_TEMPLATES = [
  {
    key: 'office',
    title: 'Đơn Văn Phòng Trưa',
    summary: '4 Nigiri Cá Hồi + 2 Trà Matcha',
    req: { rice: 4, fish: 4, seaweed: 2 },
    baseCash: 420,
    baseSec: 22,
    gemChance: 0.45
  },
  {
    key: 'family',
    title: 'Đơn Tiệc Gia Đình',
    summary: '3 Ramen Nóng + 3 Tôm Tempura',
    req: { rice: 3, fish: 6, veggie: 5, seaweed: 3 },
    baseCash: 920,
    baseSec: 30,
    gemChance: 0.7
  },
  {
    key: 'vip_party',
    title: 'Đơn Tiệc Đại Gia',
    summary: '4 Otoro + 2 Unagi Don + Sake',
    req: { rice: 6, fish: 8, seaweed: 4 },
    baseCash: 1650,
    baseSec: 38,
    gemChance: 1.0
  },
  {
    key: 'sakura_picnic',
    title: 'Đơn Dã Ngoại Anh Đào',
    summary: '4 Maki + 3 Bánh Mochi Anh Đào',
    req: { rice: 5, veggie: 5, seaweed: 3 },
    baseCash: 680,
    baseSec: 25,
    gemChance: 0.6
  }
];

export function createDeliveryOrderSlot(slotIdx = 0, seq = 1, locIdx = 0) {
  const pool = Number(locIdx) === 1 ? ITALY_DELIVERY_TEMPLATES : DELIVERY_TEMPLATES;
  const tpl = pool[(slotIdx + seq) % pool.length];
  return {
    id: `ord_${slotIdx}_${seq}`,
    slotIdx,
    title: tpl.title,
    summary: tpl.summary,
    req: { ...tpl.req },
    baseCash: tpl.baseCash,
    baseSec: tpl.baseSec,
    gemChance: tpl.gemChance,
    status: 'ready', // 'ready' | 'delivering' | 'cooldown'
    timer: 0,
    duration: tpl.baseSec
  };
}

// =========================================================================
// 2. 3 QUẢN LÝ KHU VỰC CÓ KỸ NĂNG KÍCH HOẠT (MANAGERS)
// =========================================================================
export const SUSHI_MANAGERS = [
  {
    id: 'chef_manager',
    name: 'Bếp Trưởng Kuro',
    roleLabel: 'Giám sát Bếp',
    spot: { gx: 2.6, gy: 1.1 },
    hireCash: 35000,
    hireGems: 5,
    color: '#EF4444',
    accent: '#FEE2E2',
    passiveDesc: (lv) => `+${15 + (lv - 1) * 5}% tốc nấu toàn bộ 3 Trạm Bếp.`,
    skillName: 'Lửa Bếp Thần Tốc',
    skillDesc: '25s nấu nhanh x2.5 & KHÔNG tốn nguyên liệu Kho Lạnh!',
    skillDur: 25,
    cooldown: 120
  },
  {
    id: 'hall_manager',
    name: 'Quản Lý Sảnh Hana',
    roleLabel: 'Giám sát Sảnh',
    spot: { gx: 1.15, gy: 9.75 },
    hireCash: 55000,
    hireGems: 8,
    color: '#EC4899',
    accent: '#FCE7F3',
    passiveDesc: (lv) => `+${15 + (lv - 1) * 5}% tốc Bồi bàn & Lễ tân.`,
    skillName: 'Dịch Vụ Hoàng Gia',
    skillDesc: '30s dọn sạch tức thì mọi đĩa bẩn & x2.0 tiền tip!',
    skillDur: 30,
    cooldown: 120
  },
  {
    id: 'farm_manager',
    name: 'Quản Đốc Taro',
    roleLabel: 'Giám sát Nông Trại',
    spot: { gx: 2.0, gy: -5.9 },
    hireCash: 85000,
    hireGems: 10,
    color: '#16A34A',
    accent: '#DCFCE7',
    passiveDesc: (lv) => `+${20 + (lv - 1) * 6}% tốc chín & tốc vác Nông dân.`,
    skillName: 'Mùa Vàng Bội Thu',
    skillDesc: '25s chín tức thì 100% 4 khu vườn & x2 sản lượng!',
    skillDur: 25,
    cooldown: 120
  }
];

export function getManagerUpgradeCost(mgrId, lv = 1) {
  if (lv >= 10) return 0;
  const idx = SUSHI_MANAGERS.findIndex((m) => m.id === mgrId);
  const base = 12000 + Math.max(0, idx) * 8000;
  return Math.round(base * Math.pow(2.1, Math.max(0, lv - 1)));
}

// Từ Lv.5 trở lên (nâng Lv.5 -> Lv.6..Lv.10) tiêu hao thêm Kim Cương (4 -> 20 Kim Cương)
export function getManagerUpgradeGemCost(lv = 1) {
  if (lv < 5 || lv >= 10) return 0;
  return (lv - 4) * 4;
}

export function getManagerPassiveBoost(mgrId, lv = 0) {
  if (!lv || lv <= 0) return 0;
  if (mgrId === 'farm_manager') return (20 + (lv - 1) * 6) / 100;
  return (15 + (lv - 1) * 5) / 100;
}

// =========================================================================
// 3. 4 CHIẾN DỊCH MARKETING (NÂNG CẤP VĨNH VIỄN + BOOST 3 PHÚT)
// =========================================================================
export const MARKETING_CAMPAIGNS = [
  {
    id: 'flyers',
    name: 'Phát Tờ Rơi Phố Cổ',
    desc: '+20% khách đi bộ vãng lai & khách mua Mang Đi.',
    baseCost: 880,
    boostCost: 1400,
    boostDur: 180
  },
  {
    id: 'lantern_ads',
    name: 'Đèn Lồng & Loa Phố',
    desc: '+25% tần suất Xe Kei-car vào bãi đỗ mặt tiền.',
    baseCost: 1920,
    boostCost: 2600,
    boostDur: 180
  },
  {
    id: 'food_reviewer',
    name: 'Mời Food Reviewer',
    desc: 'Tăng mạnh tỉ lệ Khách VIP Kimono & giá trị Đơn Giao Hàng.',
    baseCost: 4400,
    boostCost: 4800,
    boostDur: 180
  },
  {
    id: 'empire_tv',
    name: 'Quảng Cáo TV Đế Chế',
    desc: 'x1.8 lượng khách toàn quán & tăng tỉ lệ Nhà Phê Bình Ẩm Thực.',
    baseCost: 10400,
    boostCost: 9600,
    boostDur: 180
  }
];

export function getMarketingUpgradeCost(campId, lv = 0) {
  const def = MARKETING_CAMPAIGNS.find((c) => c.id === campId);
  if (!def || lv >= 10) return 0;
  return Math.round(def.baseCost * Math.pow(1.52, Math.max(0, lv)));
}

// =========================================================================
// 4. 36 NHIỆM VỤ DẪN DẮT LIÊN HOÀN (PHASE 1 -> PHASE 4)
// =========================================================================
export const SUSHI_MISSIONS = [
  { id: 'm1', title: 'Phục vụ 10 đĩa Sushi', target: 10, rewardCash: 160, rewardGems: 2, panel: 'dining', getCur: (s) => s.dishesServed || 0 },
  { id: 'm2', title: 'Nâng Bàn 1 lên Lv.3', target: 3, rewardCash: 220, rewardGems: 2, panel: 'dining', sub: 'main', getCur: (s) => s.tables?.t1?.level || 1 },
  { id: 'm3', title: 'Tuyển Bồi bàn thứ 2', target: 2, rewardCash: 260, rewardGems: 2, panel: 'staff', sub: 'workers', getCur: (s) => s.staff?.waiters || 1 },
  { id: 'm4', title: 'Mở khóa Bàn 3', target: 3, rewardCash: 340, rewardGems: 3, panel: 'dining', sub: 'main', getCur: (s) => Object.values(s.tables || {}).filter((t) => t.unlocked).length },
  { id: 'm5', title: 'Mở món Maki Rong Biển', target: 1, rewardCash: 380, rewardGems: 3, panel: 'kitchen', sub: 'menu', getCur: (s) => (s.kitchen?.dishes?.maki_cucumber?.unlocked ? 1 : 0) },
  { id: 'm6', title: 'Nâng Kho Lạnh lên Lv.2', target: 2, rewardCash: 420, rewardGems: 3, panel: 'farm', sub: 'storage', getCur: (s) => s.coldStorage?.storageLv || 1 },
  { id: 'm7', title: 'Tuyển Đầu bếp thứ 2', target: 2, rewardCash: 480, rewardGems: 3, panel: 'staff', sub: 'workers', getCur: (s) => s.staff?.chefs || 1 },
  { id: 'm8', title: 'Phục vụ 35 đĩa Sushi', target: 35, rewardCash: 560, rewardGems: 4, panel: 'dining', getCur: (s) => s.dishesServed || 0 },
  { id: 'm9', title: 'Mở 4 ô Bãi Đỗ Xe', target: 4, rewardCash: 600, rewardGems: 3, panel: 'staff', sub: 'workers', getCur: (s) => s.parking?.slots || 3 },
  { id: 'm10', title: 'Mở Quầy Mang Đi (Takeaway)', target: 1, rewardCash: 850, rewardGems: 5, panel: 'business', sub: 'delivery', getCur: (s) => (s.takeaway?.unlocked ? 1 : 0) },
  { id: 'm11', title: 'Mở Quầy Băng Chuyền Sushi', target: 1, rewardCash: 1200, rewardGems: 6, panel: 'dining', sub: 'kaiten', getCur: (s) => (s.kaiten?.unlocked ? 1 : 0) },
  { id: 'm12', title: 'Mở 3 Khu Nông Trại', target: 3, rewardCash: 950, rewardGems: 4, panel: 'farm', sub: 'plots', getCur: (s) => Object.values(s.farm?.plots || {}).filter((p) => p.unlocked).length },
  { id: 'm13', title: 'Hoàn thành 1 Đơn Giao Hàng', target: 1, rewardCash: 1100, rewardGems: 5, panel: 'business', sub: 'delivery', getCur: (s) => s.stats?.deliveriesCompleted || 0 },
  { id: 'm14', title: 'Mở Khu Bếp Nóng Nhật Bản', target: 1, rewardCash: 1600, rewardGems: 6, panel: 'kitchen', sub: 'stations', getCur: (s) => (s.hotKitchen?.unlocked ? 1 : 0) },
  { id: 'm15', title: 'Mở món Mì Ramen Tonkotsu', target: 1, rewardCash: 1800, rewardGems: 5, panel: 'kitchen', sub: 'menu', getCur: (s) => (s.kitchen?.dishes?.ramen_tonkotsu?.unlocked ? 1 : 0) },
  { id: 'm16', title: 'Thuê Quản Lý đầu tiên', target: 1, rewardCash: 2200, rewardGems: 6, panel: 'staff', sub: 'managers', getCur: (s) => Object.values(s.managers || {}).filter((m) => m.level > 0).length },
  { id: 'm17', title: 'Mở Phòng Ăn VIP Tatami', target: 1, rewardCash: 2800, rewardGems: 8, panel: 'dining', sub: 'vip', getCur: (s) => (s.vipRoom?.unlocked ? 1 : 0) },
  { id: 'm18', title: 'Phục vụ 100 đĩa Sushi', target: 100, rewardCash: 2400, rewardGems: 6, panel: 'dining', getCur: (s) => s.dishesServed || 0 },
  { id: 'm19', title: 'Nâng cấp 1 Chiến Dịch Marketing', target: 1, rewardCash: 2000, rewardGems: 5, panel: 'business', sub: 'marketing', getCur: (s) => Object.values(s.marketing?.levels || {}).reduce((a, b) => a + (b || 0), 0) },
  { id: 'm20', title: 'Hoàn thành 3 Đơn Giao Hàng', target: 3, rewardCash: 2600, rewardGems: 6, panel: 'business', sub: 'delivery', getCur: (s) => s.stats?.deliveriesCompleted || 0 },
  { id: 'm21', title: 'Mở đủ 4 Khu Nông Trại', target: 4, rewardCash: 2500, rewardGems: 5, panel: 'farm', sub: 'plots', getCur: (s) => Object.values(s.farm?.plots || {}).filter((p) => p.unlocked).length },
  { id: 'm22', title: 'Tuyển 2 Nông Dân', target: 2, rewardCash: 2400, rewardGems: 5, panel: 'farm', sub: 'storage', getCur: (s) => s.farm?.farmers?.count || 1 },
  { id: 'm23', title: 'Mở 6 Ghế Quầy Băng Chuyền', target: 6, rewardCash: 3200, rewardGems: 6, panel: 'dining', sub: 'kaiten', getCur: (s) => s.kaiten?.seats || 4 },
  { id: 'm24', title: 'Mua Xe Tay Ga Giao Hàng thứ 2', target: 2, rewardCash: 3000, rewardGems: 6, panel: 'business', sub: 'delivery', getCur: (s) => s.delivery?.scooters || 1 },
  { id: 'm25', title: 'Đạt 5★ Nhà Phê Bình Ẩm Thực', target: 1, rewardCash: 4500, rewardGems: 10, panel: 'business', sub: 'stats', getCur: (s) => s.stats?.criticFiveStars || 0 },
  { id: 'm26', title: 'Nâng Nigiri Cá Hồi lên Lv.25 (1★)', target: 25, rewardCash: 4200, rewardGems: 8, panel: 'kitchen', sub: 'menu', getCur: (s) => s.kitchen?.dishes?.nigiri_salmon?.level || 1 },
  { id: 'm27', title: 'Mở khóa 6 Bàn Sảnh Chính', target: 6, rewardCash: 5000, rewardGems: 8, panel: 'dining', sub: 'main', getCur: (s) => Object.values(s.tables || {}).filter((t) => t.unlocked).length },
  { id: 'm28', title: 'Thuê đủ 2 Quản Lý Khu Vực', target: 2, rewardCash: 5500, rewardGems: 8, panel: 'staff', sub: 'managers', getCur: (s) => Object.values(s.managers || {}).filter((m) => m.level > 0).length },
  { id: 'm29', title: 'Phục vụ 250 đĩa Sushi', target: 250, rewardCash: 6000, rewardGems: 8, panel: 'dining', getCur: (s) => s.dishesServed || 0 },
  { id: 'm30', title: 'Mở Bàn VIP thứ 3', target: 3, rewardCash: 6500, rewardGems: 9, panel: 'dining', sub: 'vip', getCur: (s) => s.vipRoom?.tablesUnlocked || 2 },
  { id: 'm31', title: 'Mở món Cơm Lươn Unagi Don', target: 1, rewardCash: 7500, rewardGems: 10, panel: 'kitchen', sub: 'menu', getCur: (s) => (s.kitchen?.dishes?.unagi_don?.unlocked ? 1 : 0) },
  { id: 'm32', title: 'Hoàn thành 10 Đơn Giao Hàng', target: 10, rewardCash: 8500, rewardGems: 10, panel: 'business', sub: 'delivery', getCur: (s) => s.stats?.deliveriesCompleted || 0 },
  { id: 'm33', title: 'Thuê đủ cả 3 Quản Lý', target: 3, rewardCash: 9500, rewardGems: 12, panel: 'staff', sub: 'managers', getCur: (s) => Object.values(s.managers || {}).filter((m) => m.level > 0).length },
  { id: 'm34', title: 'Mở đủ 8 Bàn Sảnh Chính', target: 8, rewardCash: 12000, rewardGems: 12, panel: 'dining', sub: 'main', getCur: (s) => Object.values(s.tables || {}).filter((t) => t.unlocked).length },
  { id: 'm35', title: 'Mở đủ 12 Món Thực Đơn Nhật', target: 12, rewardCash: 15000, rewardGems: 15, panel: 'kitchen', sub: 'menu', getCur: (s) => Object.values(s.kitchen?.dishes || {}).filter((d) => d.unlocked).length },
  { id: 'm36', title: 'Phục vụ 500 đĩa Đế Chế Sushi', target: 500, rewardCash: 25000, rewardGems: 25, panel: 'business', sub: 'stats', getCur: (s) => s.dishesServed || 0 }
];

// =========================================================================
// 5. KHỞI TẠO & CHUẨN HÓA DỮ LIỆU PHASE 4 (TƯƠNG THÍCH NGƯỢC 100%)
// =========================================================================
export function createInitialPhase4State(previewMode = null) {
  const isP4 = previewMode === 'phase4';
  return {
    gems: isP4 ? 25 : 5,
    takeaway: {
      unlocked: isP4,
      speedLv: isP4 ? 4 : 1,
      queueCap: isP4 ? 5 : 3
    },
    delivery: {
      scooters: isP4 ? 2 : 1,
      speedLv: isP4 ? 4 : 1
    },
    marketing: {
      levels: {
        flyers: isP4 ? 2 : 0,
        lantern_ads: isP4 ? 1 : 0,
        food_reviewer: 0,
        empire_tv: 0
      },
      boostEndsAt: {}
    },
    managers: {
      chef_manager: { level: isP4 ? 2 : 0 },
      hall_manager: { level: isP4 ? 2 : 0 },
      farm_manager: { level: 0 }
    },
    missions: {
      currentIdx: 0,
      completedCount: 0
    },
    stats: {
      deliveriesCompleted: isP4 ? 2 : 0,
      criticFiveStars: 0,
      takeawayServed: isP4 ? 15 : 0
    }
  };
}

export function normalizePhase4State(raw, previewMode = null) {
  const base = createInitialPhase4State(previewMode);
  if (!raw || typeof raw !== 'object' || previewMode) return base;

  const rt = raw.takeaway || {};
  const rd = raw.delivery || {};
  const rm = raw.marketing || {};
  const rmg = raw.managers || {};
  const rms = raw.missions || {};
  const rst = raw.stats || {};

  return {
    gems: Math.max(0, Math.floor(Number(raw.gems ?? base.gems))),
    takeaway: {
      unlocked: Boolean(rt.unlocked),
      speedLv: Math.max(1, Math.min(20, Math.floor(Number(rt.speedLv || 1)))),
      queueCap: Math.max(3, Math.min(8, Math.floor(Number(rt.queueCap || 3))))
    },
    delivery: {
      scooters: Math.max(1, Math.min(8, Math.floor(Number(rd.scooters || 1)))),
      speedLv: Math.max(1, Math.min(20, Math.floor(Number(rd.speedLv || 1))))
    },
    marketing: {
      levels: {
        flyers: Math.max(0, Math.min(10, Math.floor(Number(rm.levels?.flyers || 0)))),
        lantern_ads: Math.max(0, Math.min(10, Math.floor(Number(rm.levels?.lantern_ads || 0)))),
        food_reviewer: Math.max(0, Math.min(10, Math.floor(Number(rm.levels?.food_reviewer || 0)))),
        empire_tv: Math.max(0, Math.min(10, Math.floor(Number(rm.levels?.empire_tv || 0))))
      },
      boostEndsAt: rm.boostEndsAt && typeof rm.boostEndsAt === 'object' ? { ...rm.boostEndsAt } : {}
    },
    managers: {
      chef_manager: { level: Math.max(0, Math.min(10, Math.floor(Number(rmg.chef_manager?.level || 0)))) },
      hall_manager: { level: Math.max(0, Math.min(10, Math.floor(Number(rmg.hall_manager?.level || 0)))) },
      farm_manager: { level: Math.max(0, Math.min(10, Math.floor(Number(rmg.farm_manager?.level || 0)))) }
    },
    missions: {
      currentIdx: Math.max(0, Math.min(SUSHI_MISSIONS.length, Math.floor(Number(rms.currentIdx || 0)))),
      completedCount: Math.max(0, Math.floor(Number(rms.completedCount || 0)))
    },
    stats: {
      deliveriesCompleted: Math.max(0, Math.floor(Number(rst.deliveriesCompleted || 0))),
      criticFiveStars: Math.max(0, Math.floor(Number(rst.criticFiveStars || 0))),
      takeawayServed: Math.max(0, Math.floor(Number(rst.takeawayServed || 0)))
    }
  };
}
