// Cấu hình Màn 2 (loc_1): Quảng Trường Tuscany — Trattoria Ý (Pure data module — 0 circular imports)
// 4 Nguyên Liệu Ý • 4 Khu Khai Thác • 12 Món Ăn Ý (giá chuẩn 1x bằng €) • 3 Quản Lý Ý • 4 Chiến Dịch Marketing • 26 Nhiệm Vụ Tuscany • 8 Phân Khu Địa Trung Hải

// =========================================================================
// 1. 4 NGUYÊN LIỆU & 4 KHU KHAI THÁC ĐẶC TRƯNG NƯỚC Ý (Tọa độ Zero-Overlap chuẩn)
// =========================================================================
export const ITALY_INGREDIENTS = [
  { id: 'wheat', name: 'Lúa Mì Ý', short: 'Lúa Mì', color: '#EAB308', accent: '#FEF9C3', plotId: 'wheat_field' },
  { id: 'tomato', name: 'Cà Chua San Marzano', short: 'Cà Chua', color: '#EF4444', accent: '#FEE2E2', plotId: 'tomato_garden' },
  { id: 'cheese', name: 'Phô Mai Mozzarella', short: 'Phô Mai', color: '#FACC15', accent: '#FEF3C7', plotId: 'cheese_farm' },
  { id: 'truffle', name: 'Nấm Truffle & Nho Ý', short: 'Truffle', color: '#7C3AED', accent: '#EDE9FE', plotId: 'truffle_grove' }
];

export const ITALY_FARM_PLOTS = [
  {
    id: 'wheat_field',
    ingredientId: 'wheat',
    name: 'Cánh Đồng Lúa Mì Vàng',
    short: 'Đồng Lúa Mì',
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
    id: 'tomato_garden',
    ingredientId: 'tomato',
    name: 'Vườn Cà Chua Đỏ',
    short: 'Vườn Cà Chua',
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
    id: 'cheese_farm',
    ingredientId: 'cheese',
    name: 'Trang Trại Phô Mai',
    short: 'Trại Phô Mai',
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
    id: 'truffle_grove',
    ingredientId: 'truffle',
    name: 'Vườn Ô-liu & Nấm Truffle',
    short: 'Vườn Truffle',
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

// =========================================================================
// 2. 12 MÓN ĂN Ý CHUẨN VỊ (3 NHÓM — GIÁ MỞ KHÓA & TĂNG TRƯỞNG CHUẨN 1X BẰNG €)
// =========================================================================
export const ITALY_DISH_GROUPS = [
  { id: 'sushi', name: 'Lò Pizza Củi Đá & Bar Antipasti' },
  { id: 'hot', name: 'Bếp Nóng Pasta & Risotto' },
  { id: 'tea', name: 'Quầy Cà Phê & Tráng Miệng Ý' }
];

export const ITALY_DISHES = [
  // Nhóm 1: Lò Pizza Củi Đá & Quầy Bar Antipasti (5 món)
  {
    id: 'pizza_margherita',
    group: 'sushi',
    plateTier: 'blue',
    name: 'Pizza Margherita Cổ Điển',
    desc: 'Đế bánh nướng củi giòn rụm, sốt cà chua đỏ, phô mai & lá húng quế.',
    unlockCost: 0,
    basePrice: 18,
    baseUpgradeCost: 35,
    color: '#EF4444',
    accent: '#FEF08A',
    ingredients: { wheat: 1, tomato: 1 }
  },
  {
    id: 'bruschetta_fresh',
    group: 'sushi',
    plateTier: 'blue',
    name: 'Bánh Mì Nướng Bruschetta',
    desc: 'Bánh mì nướng dầu ô-liu phủ cà chua tươi thái hạt lựu & phô mai.',
    unlockCost: 2400,
    basePrice: 32,
    baseUpgradeCost: 75,
    color: '#F97316',
    accent: '#FFEDD5',
    ingredients: { wheat: 1, tomato: 1, cheese: 1 }
  },
  {
    id: 'pizza_quattro',
    group: 'sushi',
    plateTier: 'red',
    name: 'Pizza 4 Loại Phô Mai',
    desc: 'Quattro Formaggi béo ngậy tan chảy từ 4 loại phô mai Ý tuyển chọn.',
    unlockCost: 9500,
    basePrice: 58,
    baseUpgradeCost: 160,
    color: '#FACC15',
    accent: '#FEF9C3',
    ingredients: { wheat: 1, cheese: 2 }
  },
  {
    id: 'pizza_prosciutto',
    group: 'sushi',
    plateTier: 'red',
    name: 'Pizza Thịt Nguội & Cà Chua',
    desc: 'Lát thịt nguội Parma mỏng tan phủ sốt cà chua San Marzano.',
    unlockCost: 55000,
    basePrice: 92,
    baseUpgradeCost: 260,
    color: '#E11D48',
    accent: '#FFE4E6',
    ingredients: { wheat: 1, tomato: 1, cheese: 1 }
  },
  {
    id: 'pizza_truffle',
    group: 'sushi',
    plateTier: 'red',
    name: 'Pizza Nấm Truffle Hoàng Gia',
    desc: 'Pizza kem phô mai bào lát nấm Truffle đen thơm nức Tuscany.',
    unlockCost: 120000,
    basePrice: 138,
    baseUpgradeCost: 410,
    color: '#78350F',
    accent: '#FDE68A',
    ingredients: { wheat: 1, cheese: 2, truffle: 1 }
  },

  // Nhóm 2: Bếp Nóng Pasta & Risotto (4 món — yêu cầu xây Bếp Nóng Ý €180,000)
  {
    id: 'pasta_carbonara',
    group: 'hot',
    plateTier: 'red',
    name: 'Mì Ý Carbonara',
    desc: 'Sợi mì Spaghetti phủ sốt trứng kem vàng mượt & phô mai bào.',
    unlockCost: 160000,
    basePrice: 115,
    baseUpgradeCost: 340,
    color: '#F59E0B',
    accent: '#FEF3C7',
    ingredients: { wheat: 1, cheese: 1 }
  },
  {
    id: 'pasta_bolognese',
    group: 'hot',
    plateTier: 'red',
    name: 'Mì Ý Sốt Bò Bằm Bolognese',
    desc: 'Sốt cà chua hầm bò bằm chậm 6 giờ đậm vị vùng Bologna.',
    unlockCost: 260000,
    basePrice: 160,
    baseUpgradeCost: 480,
    color: '#DC2626',
    accent: '#FEE2E2',
    ingredients: { wheat: 1, tomato: 2 }
  },
  {
    id: 'lasagna_baked',
    group: 'hot',
    plateTier: 'red',
    name: 'Lasagna Đút Lò Phô Mai',
    desc: 'Nhiều lớp mì lá xen kẽ sốt cà chua & phô mai đút lò vàng óng.',
    unlockCost: 340000,
    basePrice: 210,
    baseUpgradeCost: 640,
    color: '#EA580C',
    accent: '#FFEDD5',
    ingredients: { wheat: 1, tomato: 1, cheese: 2 }
  },
  {
    id: 'risotto_truffle',
    group: 'hot',
    plateTier: 'gold',
    name: 'Cơm Risotto Nấm Truffle',
    desc: 'Cơm Ý nấu rượu vang trắng béo ngậy kết hợp nấm Truffle thượng hạng.',
    unlockCost: 750000,
    basePrice: 310,
    baseUpgradeCost: 920,
    color: '#92400E',
    accent: '#FEF3C7',
    ingredients: { wheat: 1, cheese: 1, truffle: 2 }
  },

  // Nhóm 3: Quầy Cà Phê & Tráng Miệng Ý (3 món)
  {
    id: 'espresso_italia',
    group: 'tea',
    plateTier: 'blue',
    name: 'Cà Phê Espresso Ý',
    desc: 'Tách Espresso pha máy áp suất chuẩn Ý có lớp crema sánh mịn.',
    unlockCost: 18000,
    basePrice: 74,
    baseUpgradeCost: 210,
    color: '#78350F',
    accent: '#FDE68A',
    ingredients: { truffle: 1 }
  },
  {
    id: 'gelato_tuscany',
    group: 'tea',
    plateTier: 'red',
    name: 'Kem Gelato Tuscany',
    desc: '3 viên Gelato thủ công vị dâu, vani & hạt dẻ cười thanh mát.',
    unlockCost: 480000,
    basePrice: 128,
    baseUpgradeCost: 370,
    color: '#F472B6',
    accent: '#FCE7F3',
    ingredients: { cheese: 1, truffle: 1 }
  },
  {
    id: 'tiramisu_classic',
    group: 'tea',
    plateTier: 'gold',
    name: 'Bánh Tiramisu Cổ Điển',
    desc: 'Bánh ladyfinger thấm Espresso phủ kem Mascarpone & bột cacao.',
    unlockCost: 1100000,
    basePrice: 245,
    baseUpgradeCost: 720,
    color: '#9A3412',
    accent: '#FFEDD5',
    ingredients: { wheat: 1, cheese: 1, truffle: 1 }
  }
];

export const ITALY_PREMIUM_DISH_IDS = new Set([
  'pizza_prosciutto',
  'pizza_truffle',
  'lasagna_baked',
  'risotto_truffle',
  'tiramisu_classic'
]);

// =========================================================================
// 3. 3 QUẢN LÝ Ý, 4 CHIẾN DỊCH MARKETING Ý & 4 ĐƠN GIAO HÀNG VESPA
// =========================================================================
export const ITALY_MANAGERS = [
  {
    id: 'chef_manager',
    name: 'Bếp Trưởng Marco',
    roleLabel: 'Giám sát Lò Pizza & Bếp',
    spot: { gx: 2.6, gy: 1.1 },
    hireCash: 35000,
    hireGems: 5,
    color: '#DC2626',
    accent: '#FEE2E2',
    passiveDesc: (lv) => `+${15 + (lv - 1) * 5}% tốc nướng Lò Pizza, Bếp Pasta & Bar Antipasti.`,
    skillName: 'Lò Củi Rực Lửa',
    skillDesc: '25s nấu nhanh x2.5 & KHÔNG tốn nguyên liệu Hầm Kho Lạnh!',
    skillDur: 25,
    cooldown: 120
  },
  {
    id: 'hall_manager',
    name: 'Quản Lý Sảnh Sofia',
    roleLabel: 'Giám sát Sảnh Trattoria',
    spot: { gx: 1.15, gy: 9.75 },
    hireCash: 55000,
    hireGems: 8,
    color: '#BE123C',
    accent: '#FFE4E6',
    passiveDesc: (lv) => `+${15 + (lv - 1) * 5}% tốc Bồi bàn Bistro & Lễ tân.`,
    skillName: 'Dạ Tiệc La Dolce Vita',
    skillDesc: '30s dọn sạch tức thì mọi đĩa bẩn & x2.0 tiền tip!',
    skillDur: 30,
    cooldown: 120
  },
  {
    id: 'farm_manager',
    name: 'Điền Chủ Luigi',
    roleLabel: 'Giám sát Nông Trại Tuscany',
    spot: { gx: 2.0, gy: -5.9 },
    hireCash: 85000,
    hireGems: 10,
    color: '#15803D',
    accent: '#DCFCE7',
    passiveDesc: (lv) => `+${20 + (lv - 1) * 6}% tốc chín & tốc vác Nông dân Ý.`,
    skillName: 'Mùa Nho Bội Thu',
    skillDesc: '25s chín tức thì 100% 4 khu vườn Tuscany & x2 sản lượng!',
    skillDur: 25,
    cooldown: 120
  }
];

export const ITALY_MARKETING_CAMPAIGNS = [
  {
    id: 'flyers',
    name: 'Phát Tờ Rơi Quảng Trường',
    desc: '+20% khách dạo phố Piazza & khách mua Pizza Mang Đi.',
    baseCost: 880,
    boostCost: 1400,
    boostDur: 180
  },
  {
    id: 'lantern_ads',
    name: 'Biển Đèn Trattoria & Chuông Nhà Thờ',
    desc: '+25% tần suất xe cổ Fiat 500 vào bãi đỗ quảng trường.',
    baseCost: 1920,
    boostCost: 2600,
    boostDur: 180
  },
  {
    id: 'food_reviewer',
    name: 'Mời Food Blogger Du Lịch Ý',
    desc: 'Tăng mạnh tỉ lệ Quý Tộc Ý VIP & giá trị Đơn Vespa Giao Pizza.',
    baseCost: 4400,
    boostCost: 4800,
    boostDur: 180
  },
  {
    id: 'empire_tv',
    name: 'Lễ Hội Ẩm Thực Tuscany',
    desc: 'x1.8 lượng khách toàn quán & tăng tỉ lệ Nhà Phê Bình Ẩm Thực.',
    baseCost: 10400,
    boostCost: 9600,
    boostDur: 180
  }
];

export const ITALY_DELIVERY_TEMPLATES = [
  {
    key: 'piazza_lunch',
    title: 'Đơn Pizza Văn Phòng Piazza',
    summary: '4 Pizza Margherita + 2 Espresso Ý',
    req: { wheat: 4, tomato: 4, truffle: 2 },
    baseCash: 420,
    baseSec: 22,
    gemChance: 0.45
  },
  {
    key: 'villa_family',
    title: 'Đơn Tiệc Biệt Thự Tuscany',
    summary: '3 Mì Ý Carbonara + 3 Bruschetta',
    req: { wheat: 4, tomato: 4, cheese: 5 },
    baseCash: 920,
    baseSec: 30,
    gemChance: 0.7
  },
  {
    key: 'nobility_feast',
    title: 'Đơn Dạ Tiệc Quý Tộc Ý',
    summary: '4 Pizza Truffle + 2 Risotto + Tiramisu',
    req: { wheat: 6, cheese: 7, truffle: 4 },
    baseCash: 1650,
    baseSec: 38,
    gemChance: 1.0
  },
  {
    key: 'gelato_picnic',
    title: 'Đơn Dã Ngoại Đồi Ô-liu',
    summary: '3 Lasagna + 3 Kem Gelato Tuscany',
    req: { wheat: 4, tomato: 4, cheese: 5, truffle: 2 },
    baseCash: 680,
    baseSec: 25,
    gemChance: 0.6
  }
];

// =========================================================================
// 4. 26 NHIỆM VỤ RIÊNG CỦA NƯỚC Ý (QUẢNG TRƯỜNG TUSCANY — THƯỞNG € + 💎)
// =========================================================================
export const ITALY_MISSIONS = [
  { id: 'it1', title: 'Phục vụ 10 chiếc Pizza Margherita', target: 10, rewardCash: 180, rewardGems: 2, panel: 'dining', getCur: (s) => s.dishesServed || 0 },
  { id: 'it2', title: 'Nâng Bàn Trattoria 1 lên Lv.3', target: 3, rewardCash: 250, rewardGems: 2, panel: 'dining', sub: 'main', getCur: (s) => s.tables?.t1?.level || 1 },
  { id: 'it3', title: 'Tuyển Bồi bàn Bistro thứ 2', target: 2, rewardCash: 320, rewardGems: 2, panel: 'staff', sub: 'workers', getCur: (s) => s.staff?.waiters || 1 },
  { id: 'it4', title: 'Mở khóa Bàn Trattoria 3', target: 3, rewardCash: 450, rewardGems: 3, panel: 'dining', sub: 'main', getCur: (s) => Object.values(s.tables || {}).filter((t) => t.unlocked).length },
  { id: 'it5', title: 'Mở món Bánh Mì Bruschetta', target: 1, rewardCash: 600, rewardGems: 3, panel: 'kitchen', sub: 'menu', getCur: (s) => (s.kitchen?.dishes?.bruschetta_fresh?.unlocked ? 1 : 0) },
  { id: 'it6', title: 'Nâng Hầm Kho Lạnh Ý lên Lv.2', target: 2, rewardCash: 650, rewardGems: 3, panel: 'farm', sub: 'storage', getCur: (s) => s.coldStorage?.storageLv || 1 },
  { id: 'it7', title: 'Tuyển Đầu bếp Pizza thứ 2', target: 2, rewardCash: 800, rewardGems: 3, panel: 'staff', sub: 'workers', getCur: (s) => s.staff?.chefs || 1 },
  { id: 'it8', title: 'Phục vụ 35 món Ẩm Thực Ý', target: 35, rewardCash: 950, rewardGems: 4, panel: 'dining', getCur: (s) => s.dishesServed || 0 },
  { id: 'it9', title: 'Mở 4 ô Bãi Đỗ Xe Fiat 500', target: 4, rewardCash: 1100, rewardGems: 3, panel: 'staff', sub: 'workers', getCur: (s) => s.parking?.slots || 3 },
  { id: 'it10', title: 'Mở Trang Trại Phô Mai (3 khu vườn)', target: 3, rewardCash: 1500, rewardGems: 4, panel: 'farm', sub: 'plots', getCur: (s) => Object.values(s.farm?.plots || {}).filter((p) => p.unlocked).length },
  { id: 'it11', title: 'Mở món Pizza 4 Loại Phô Mai', target: 1, rewardCash: 2200, rewardGems: 4, panel: 'kitchen', sub: 'menu', getCur: (s) => (s.kitchen?.dishes?.pizza_quattro?.unlocked ? 1 : 0) },
  { id: 'it12', title: 'Mở Chợ Nông Sản Mercato', target: 1, rewardCash: 3500, rewardGems: 5, panel: 'business', sub: 'marketing', getCur: (s) => ((s.oldTownZones?.souvenirMarket?.level || 0) > 0 ? 1 : 0) },
  { id: 'it13', title: 'Mở Rộng Trattoria lên Cấp 2', target: 2, rewardCash: 5000, rewardGems: 6, panel: 'dining', sub: 'main', getCur: (s) => s.expansionLv || 1 },
  { id: 'it14', title: 'Mở Quầy Bar Antipasti Tự Chọn', target: 1, rewardCash: 6500, rewardGems: 6, panel: 'dining', sub: 'kaiten', getCur: (s) => (s.kaiten?.unlocked ? 1 : 0) },
  { id: 'it15', title: 'Mở Cửa Sổ Pizza Mang Đi', target: 1, rewardCash: 8000, rewardGems: 6, panel: 'business', sub: 'delivery', getCur: (s) => (s.takeaway?.unlocked ? 1 : 0) },
  { id: 'it16', title: 'Hoàn thành 1 Đơn Vespa Giao Pizza', target: 1, rewardCash: 6000, rewardGems: 5, panel: 'business', sub: 'delivery', getCur: (s) => s.stats?.deliveriesCompleted || 0 },
  { id: 'it17', title: 'Thuê Quản Lý Ý đầu tiên (Marco/Sofia/Luigi)', target: 1, rewardCash: 7500, rewardGems: 6, panel: 'staff', sub: 'managers', getCur: (s) => Object.values(s.managers || {}).filter((m) => m.level > 0).length },
  { id: 'it18', title: 'Mở Khu Bếp Nóng Pasta & Espresso', target: 1, rewardCash: 12000, rewardGems: 7, panel: 'kitchen', sub: 'stations', getCur: (s) => (s.hotKitchen?.unlocked ? 1 : 0) },
  { id: 'it19', title: 'Mở món Mì Ý Carbonara', target: 1, rewardCash: 14000, rewardGems: 6, panel: 'kitchen', sub: 'menu', getCur: (s) => (s.kitchen?.dishes?.pasta_carbonara?.unlocked ? 1 : 0) },
  { id: 'it20', title: 'Mở Xưởng Bột Mì & Hầm Ủ Lớn', target: 1, rewardCash: 18000, rewardGems: 7, panel: 'farm', sub: 'storage', getCur: (s) => ((s.oldTownZones?.processingPlant?.level || 0) > 0 ? 1 : 0) },
  { id: 'it21', title: 'Mở Học Viện Đầu Bếp Ý', target: 1, rewardCash: 22000, rewardGems: 8, panel: 'staff', sub: 'training', getCur: (s) => ((s.oldTownZones?.staffLounge?.level || 0) > 0 ? 1 : 0) },
  { id: 'it22', title: 'Mở Sân Vườn VIP Pergola Vườn Nho', target: 1, rewardCash: 30000, rewardGems: 10, panel: 'dining', sub: 'vip', getCur: (s) => (s.vipRoom?.unlocked ? 1 : 0) },
  { id: 'it23', title: 'Hoàn thành 5 Đơn Vespa Giao Pizza', target: 5, rewardCash: 25000, rewardGems: 8, panel: 'business', sub: 'delivery', getCur: (s) => s.stats?.deliveriesCompleted || 0 },
  { id: 'it24', title: 'Mở Sân Khấu Violin & Quầy Vang Ý', target: 1, rewardCash: 45000, rewardGems: 12, panel: 'dining', sub: 'sake', getCur: (s) => ((s.oldTownZones?.sakeStage?.level || 0) > 0 ? 1 : 0) },
  { id: 'it25', title: 'Mở đủ 12 Món Ẩm Thực Ý', target: 12, rewardCash: 60000, rewardGems: 15, panel: 'kitchen', sub: 'menu', getCur: (s) => Object.values(s.kitchen?.dishes || {}).filter((d) => d.unlocked).length },
  { id: 'it26', title: 'Phục vụ 500 món Trattoria Tuscany', target: 500, rewardCash: 90000, rewardGems: 25, panel: 'business', sub: 'stats', getCur: (s) => s.dishesServed || 0 }
];

// =========================================================================
// 5. NHÃN HIỂN THỊ & BẢN ĐỊA HÓA ĐA QUỐC GIA (getCountryContent(locIdx))
// =========================================================================
export const JAPAN_LABELS = {
  countryId: 'japan',
  currencySymbol: '$',
  restaurantTitle: 'Tiệm Sushi Phố Cổ',
  mainHallTab: 'Sảnh Chính',
  kaitenTab: 'Băng Chuyền',
  kaitenTitle: 'Quầy Băng Chuyền Sushi (Kaiten-zushi)',
  kaitenDesc: 'Đĩa Sushi trượt vòng tròn 60fps! Khách tự nhấc đĩa ăn không cần Bồi bàn bưng món, có cơ hội xuất hiện Đĩa Vàng Kim x1.8!',
  kaitenBtn: 'Mở Quầy Băng Chuyền',
  kaitenChefTitle: '3. Đầu Bếp Băng Chuyền',
  vipTab: 'VIP Vườn',
  vipTitle: 'Phòng Ăn VIP Sân Vườn (3 Chòi Tatami)',
  vipDesc: 'Đón Khách VIP mặc Kimono trả x2.2 → x3.5 giá gốc + thưởng thêm +35% Tip Vàng nếu phục vụ kịp trong 18s!',
  vipBtn: 'Mở Phòng VIP Tatami',
  vipTableSub: 'Sơn Mài Chabudai',
  vipTableDesc: 'Đang đón Khách VIP Kimono',
  sakeTab: 'Bar Sake',
  sakeTitle: 'Sân Khấu Shamisen & Quầy Bar Sake',
  sakeDesc: 'Nghệ sĩ Mèo gảy đàn Shamisen đón khách uống Sake: tăng Tiền Tip, tăng Kiên Nhẫn VIP/Phê Bình & tạo thu nhập Sake thụ động mỗi 5 giây!',
  sakeStatLabel: 'Bán Sake',
  sakeFloaterTag: 'Sake',
  kitchenPanelTitle: 'Nhà Bếp & Thực Đơn Sushi',
  mainKitchenTitle: '1. Bếp Chính Sushi',
  hotKitchenTitle: '2. Bếp Nóng Nhật Bản (Ramen • Tempura • Unagi)',
  hotKitchenDesc: 'Mở khóa khu Bếp Nóng chuyên nấu 4 món nóng cao cấp, giảm tải cho Bếp Sushi Chính!',
  hotKitchenBtn: 'Mở Bếp Nóng',
  hotKitchenActiveTitle: '2. Bếp Nóng Nhật Bản (Đang Hoạt Động)',
  needHotTag: 'Cần Mở Bếp Nóng',
  farmPanelTitle: 'Nông Trại & Kho Lạnh',
  storageTitle: 'Kho Lạnh Bếp',
  plantTitle: 'Xưởng Sơ Chế & 2 Xe Nâng',
  farmQualityTitle: 'Giống Hữu Cơ',
  premiumFishTitle: 'Hải Sản Cao Cấp',
  premiumFishDesc: 'giá Sashimi/Unagi',
  loungeTab: 'Đào Tạo NV',
  loungeTitle: 'Phòng Nghỉ & Đào Tạo NV',
  loungeDesc: 'Huấn luyện đội ngũ Đầu bếp & Bồi bàn với bảng trắng chuyên môn và bàn trà: chạy nhanh hơn & nấu ra món ★ Tuyệt Hảo x1.6 giá!',
  marketTitle: 'Chợ Phố Cổ & Đồ Lưu Niệm',
  marketDesc: '4 gian hàng lưu niệm & quà phố cổ: tạo doanh thu thụ động mỗi 5 giây và kéo thêm khách dạo phố vào quán!',
  takeawayTitle: 'Quầy Mang Đi (Takeaway) & Đội Xe Giao Hàng',
  takeawayDesc: 'Khách vãng lai mua túi Sushi mang đi + Mở khóa 3 Đơn Hàng Đặc Biệt giao bằng Xe Tay Ga 2D nhận tiền lớn & Kim Cương!',
  takeawayBtn: 'Mở Quầy Mang Đi',
  scooterLabel: 'Xe Tay Ga Giao Hàng',
  carLabel: 'xe Kei-car',
  chefLabel: 'Đầu Bếp Sushi',
  waiterLabel: 'Bồi Bàn',
  farmerLabel: 'Nông Dân',
  expansionNames: [
    'Tiệm Phố Cổ Nhỏ',
    'Mở Rộng Sảnh & Băng Chuyền',
    'Gian Bếp Nóng & Mang Đi',
    'Đại Nhà Hàng Hoàng Gia & VIP'
  ],
  cameraPresets: [
    { id: 'shop', label: 'Quán', gx: 5.2, gy: 5.6, zoom: 0.52, bg: 'bg-[#FEF3C7]', dot: 'bg-[#D97706]' },
    { id: 'market', label: 'Chợ & Xe', gx: -3.5, gy: 9.5, zoom: 0.52, bg: 'bg-[#FFE4E6]', dot: 'bg-[#E11D48]' },
    { id: 'farm', label: 'Vườn & Xưởng', gx: 6.5, gy: -7.0, zoom: 0.44, bg: 'bg-[#DCFCE7]', dot: 'bg-[#16A34A]' },
    { id: 'vipbar', label: 'VIP & Bar', gx: 23.0, gy: 9.5, zoom: 0.48, bg: 'bg-[#E0F2FE]', dot: 'bg-[#0284C7]' }
  ]
};

export const ITALY_LABELS = {
  countryId: 'italy',
  currencySymbol: '€',
  restaurantTitle: 'Trattoria Tuscany',
  mainHallTab: 'Sảnh Chính',
  kaitenTab: 'Quầy Osteria',
  kaitenTitle: 'Quầy Bar Osteria & Antipasti (Đá Cẩm Thạch)',
  kaitenDesc: 'Quầy bar đá cẩm thạch hình chữ U với 14 ghế bar đệm đỏ, Đầu bếp Pizzaiolo trực tiếp phục vụ Pizza cắt lát, Bruschetta & khai vị Antipasti ngay tại quầy!',
  kaitenBtn: 'Mở Quầy Bar Osteria',
  kaitenChefTitle: '3. Đầu Bếp Pizzaiolo Osteria',
  vipTab: 'VIP Pergola',
  vipTitle: 'Sân Vườn VIP Pergola Vườn Nho (3 Giàn)',
  vipDesc: 'Đón Quý Tộc Ý trả x2.2 → x3.5 giá gốc dưới giàn nho tím & đài phun nước đá + thưởng +35% Tip Vàng nếu phục vụ kịp trong 18s!',
  vipBtn: 'Mở Sân Vườn VIP Pergola',
  vipTableSub: 'Đá Cẩm Thạch Ý',
  vipTableDesc: 'Đang đón Quý Tộc Ý VIP',
  sakeTab: 'Vang & Violin',
  sakeTitle: 'Sân Khấu Violin & Quầy Vang Ý',
  sakeDesc: 'Nhạc công Mèo kéo đàn Violin bên quầy thùng gỗ sồi vang Tuscany: tăng Tiền Tip, tăng Kiên Nhẫn VIP/Phê Bình & tạo thu nhập Vang Ý mỗi 5 giây!',
  sakeStatLabel: 'Bán Vang Ý',
  sakeFloaterTag: 'Vang Ý',
  kitchenPanelTitle: 'Lò Pizza & Thực Đơn Ý',
  mainKitchenTitle: '1. Lò Pizza Củi Đá (Forno a Legna)',
  hotKitchenTitle: '2. Bếp Nóng Pasta & Espresso (Carbonara • Lasagna • Risotto)',
  hotKitchenDesc: 'Mở khóa khu Bếp Nóng đồng thau chuyên nấu 4 món Pasta & Risotto cao cấp, giảm tải cho Lò Pizza Chính!',
  hotKitchenBtn: 'Mở Bếp Nóng Ý',
  hotKitchenActiveTitle: '2. Bếp Nóng Pasta & Espresso (Đang Hoạt Động)',
  needHotTag: 'Cần Mở Bếp Pasta',
  farmPanelTitle: 'Nông Trại Tuscany & Hầm Kho',
  storageTitle: 'Hầm Kho Lạnh Ý',
  plantTitle: 'Xưởng Bột Mì & Cối Xay (2 Xe Nâng)',
  farmQualityTitle: 'Giống Hữu Cơ Ý',
  premiumFishTitle: 'Ủ Phô Mai & Truffle',
  premiumFishDesc: 'giá Pizza Truffle/Risotto',
  loungeTab: 'Học Viện NV',
  loungeTitle: 'Học Viện Đầu Bếp Ý & Phòng Nghỉ NV',
  loungeDesc: 'Huấn luyện đội ngũ Đầu bếp Pizza & Bồi bàn Bistro với bảng công thức Ý: chạy nhanh hơn & nướng ra món ★ Tuyệt Hảo x1.6 giá!',
  marketTitle: 'Chợ Nông Sản Mercato & Xe Kem Gelato',
  marketDesc: '4 gian bạt sọc bán ô-liu, gốm vẽ tay, bánh mì & xe đẩy Gelato: tạo thu nhập € thụ động mỗi 5 giây và kéo thêm khách Piazza vào quán!',
  takeawayTitle: 'Cửa Sổ Pizza Mang Đi & Đội Vespa Shipper',
  takeawayDesc: 'Khách dạo quảng trường mua hộp Pizza mang đi + Mở khóa 3 Đơn Hàng Đặc Biệt giao bằng Xe Vespa 2D nhận € lớn & Kim Cương!',
  takeawayBtn: 'Mở Cửa Sổ Pizza Mang Đi',
  scooterLabel: 'Xe Tay Ga Vespa Giao Pizza',
  carLabel: 'xe cổ Fiat 500',
  chefLabel: 'Đầu Bếp Pizza',
  waiterLabel: 'Bồi Bàn Bistro',
  farmerLabel: 'Nông Dân Tuscany',
  expansionNames: [
    'Trattoria Nhỏ Tuscany',
    'Mở Rộng Sảnh & Bar Antipasti',
    'Bếp Pasta & Cửa Sổ Pizza Mang Đi',
    'Đại Trattoria Hoàng Gia & VIP Pergola'
  ],
  cameraPresets: [
    { id: 'shop', label: 'Quán', gx: 5.2, gy: 5.6, zoom: 0.52, bg: 'bg-[#FEF3C7]', dot: 'bg-[#C2410C]' },
    { id: 'market', label: 'Chợ & Vespa', gx: -3.5, gy: 9.5, zoom: 0.52, bg: 'bg-[#FFE4E6]', dot: 'bg-[#DC2626]' },
    { id: 'farm', label: 'Vườn & Xưởng', gx: 6.5, gy: -7.0, zoom: 0.44, bg: 'bg-[#DCFCE7]', dot: 'bg-[#15803D]' },
    { id: 'vipbar', label: 'VIP & Vang', gx: 23.0, gy: 9.5, zoom: 0.48, bg: 'bg-[#F3E8FF]', dot: 'bg-[#7C3AED]' }
  ]
};

// Helper thuần dữ liệu để tra món ăn/nguyên liệu Ý không tạo circular dependency
export function getItalyDishById(dishId) {
  return ITALY_DISHES.find((d) => d.id === dishId) || null;
}

export function getItalyIngredientById(ingId) {
  return ITALY_INGREDIENTS.find((i) => i.id === ingId) || null;
}

export function getItalyPlotById(plotId) {
  return ITALY_FARM_PLOTS.find((p) => p.id === plotId) || null;
}
