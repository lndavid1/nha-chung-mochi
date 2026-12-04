// Hệ thống "Sổ Tay 20 Khách VIP (Customer Codex)" & "Máy Gắp Thú Gacha 12 Bùa May Mắn (Relics)" (Phase 5)
// 100% dữ liệu chuẩn hóa, 0 paywall, giữ nguyên vĩnh viễn xuyên suốt 6 Chi Nhánh (Prestige)!

export const MAX_CHARM_LEVEL = 10;
export const MAX_DAILY_TOKEN_BUY = 2;
export const VIP_TIER_THRESHOLDS = [1, 10, 30]; // Bậc 1 (Đồng): 1 | Bậc 2 (Bạc): 10 | Bậc 3 (Vàng): 30

// Mảnh cần để nâng cấp Bùa từ cấp hiện tại lên cấp tiếp theo (Lv1->Lv2: 2 mảnh, ..., Lv9->Lv10: 12 mảnh)
export const CHARM_UPGRADE_COPIES = [0, 2, 3, 4, 5, 6, 7, 8, 10, 12];

export const CHARM_RARITY_META = {
  common: {
    id: 'common',
    label: 'Thường',
    bg: '#EEF9F2',
    badgeBg: '#88C9A1',
    border: '#3F8F5F',
    text: '#235A39',
    weight: 60
  },
  rare: {
    id: 'rare',
    label: 'Hiếm',
    bg: '#E0F2FE',
    badgeBg: '#38BDF8',
    border: '#0284C7',
    text: '#0C4A6E',
    weight: 30
  },
  legendary: {
    id: 'legendary',
    label: 'Huyền Thoại',
    bg: '#FEF9C3',
    badgeBg: '#FACC15',
    border: '#CA8A04',
    text: '#854D0E',
    weight: 10
  }
};

// =========================================================================
// 1. 20 VỊ KHÁCH VIP CỐT TRUYỆN (MỖI VIP CÓ 3 BẬC ĐỒNG -> BẠC -> VÀNG)
// =========================================================================
export const VIP_CUSTOMERS = [
  {
    id: 'vip_baker_bear',
    name: 'Bác Gấu Mũ Nồi',
    species: 'bear',
    fur: '#B68255',
    accent: '#FFFDF9',
    accessory: 'chef_hat',
    favoriteStall: 'bakery',
    unlockHint: 'Mở Tiệm Bánh Mì để đón Bác Gấu ghé thăm',
    bio: 'Từng là thợ làm bánh mì bơ tỏi nổi tiếng nhất khu phố cũ, sáng nào cũng mê mùi bánh mới ra lò.',
    buff: { kind: 'deptProfit', deptId: 'bakery', values: [0.05, 0.1, 0.18], unit: 'doanh thu Tiệm Bánh' },
    condition: (s) => (s.departments?.bakery?.level || 0) >= 1
  },
  {
    id: 'vip_farmer_bunny',
    name: 'Cô Thỏ Giỏ Táo',
    species: 'bunny',
    fur: '#F8EAE0',
    accent: '#FF8FA3',
    accessory: 'straw_hat',
    favoriteStall: 'produce',
    unlockHint: 'Mở Quầy Rau Củ để đón Cô Thỏ',
    bio: 'Chủ nông trại cà rốt hữu cơ ngoại ô, luôn chọn những trái táo đỏ mọng nhất cho bữa sáng.',
    buff: { kind: 'deptProfit', deptId: 'produce', values: [0.05, 0.1, 0.18], unit: 'doanh thu Rau Củ' },
    condition: (s) => (s.departments?.produce?.level || 0) >= 1
  },
  {
    id: 'vip_chef_shiba',
    name: 'Đầu Bếp Shiba',
    species: 'shiba',
    fur: '#E6A15C',
    accent: '#EF4444',
    accessory: 'bandana',
    favoriteStall: 'meat',
    unlockHint: 'Mở Quầy Thịt Tươi để đón Đầu Bếp Shiba',
    bio: 'Bậc thầy nướng thịt BBQ của phố Mochi, rất kỹ tính trong việc chọn từng thớ thịt mềm ngọt.',
    buff: { kind: 'deptProfit', deptId: 'meat', values: [0.05, 0.1, 0.18], unit: 'doanh thu Thịt Tươi' },
    condition: (s) => (s.departments?.meat?.level || 0) >= 1
  },
  {
    id: 'vip_captain_seal',
    name: 'Thuyền Trưởng Hải Cẩu',
    species: 'seal',
    fur: '#94A3B8',
    accent: '#1D4ED8',
    accessory: 'captain_cap',
    favoriteStall: 'fish',
    unlockHint: 'Mở Quầy Hải Sản để đón Thuyền Trưởng',
    bio: 'Vừa cập bến sau chuyến hải trình dài, cực kỳ thích cá hồi tươi và tôm sú ngọt thịt.',
    buff: { kind: 'deptProfit', deptId: 'fish', values: [0.05, 0.1, 0.18], unit: 'doanh thu Hải Sản' },
    condition: (s) => (s.departments?.fish?.level || 0) >= 1
  },
  {
    id: 'vip_boba_duck',
    name: 'Cậu Vịt Trùm Trà Sữa',
    species: 'duck',
    fur: '#FFE066',
    accent: '#8B5CF6',
    accessory: 'beanie',
    favoriteStall: 'cafe',
    unlockHint: 'Mở Quầy Café (Khu 2) để đón Cậu Vịt',
    bio: 'Sành điệu nhất hội trà sữa trân châu đường đen, đi đâu cũng gọi thêm 2 phần kem cheese.',
    buff: { kind: 'deptProfit', deptId: 'cafe', values: [0.06, 0.12, 0.2], unit: 'doanh thu Café' },
    condition: (s) => Boolean(s.zones?.zone2) && (s.departments?.cafe?.level || 0) >= 1
  },
  {
    id: 'vip_cat_lover',
    name: 'Chị Cáo Yêu Mèo',
    species: 'fox',
    fur: '#F97316',
    accent: '#F472B6',
    accessory: 'bow',
    favoriteStall: 'petshop',
    unlockHint: 'Mở Cửa Hàng Thú Cưng để đón Chị Cáo',
    bio: 'Nuôi tận 5 bé mèo mập ở nhà, lần nào ghé cũng gom đầy xe đồ chơi cần câu và cỏ mèo.',
    buff: { kind: 'deptProfit', deptId: 'petshop', values: [0.06, 0.12, 0.2], unit: 'doanh thu Thú Cưng' },
    condition: (s) => Boolean(s.zones?.zone2) && (s.departments?.petshop?.level || 0) >= 1
  },
  {
    id: 'vip_postman_owl',
    name: 'Bác Cú Đưa Thư',
    species: 'owl',
    fur: '#9B7653',
    accent: '#38BDF8',
    accessory: 'glasses',
    favoriteStall: 'bookstore',
    unlockHint: 'Mở Hiệu Sách để đón Bác Cú Đưa Thư',
    bio: 'Sau mỗi ca giao thư đêm, bác thích nhâm nhi trà nóng và sưu tầm tiểu thuyết trinh thám.',
    buff: { kind: 'deptProfit', deptId: 'bookstore', values: [0.06, 0.12, 0.2], unit: 'doanh thu Hiệu Sách' },
    condition: (s) => Boolean(s.zones?.zone2) && (s.departments?.bookstore?.level || 0) >= 1
  },
  {
    id: 'vip_kid_panda',
    name: 'Bé Gấu Trúc Mê Lego',
    species: 'panda',
    fur: '#FFFDF9',
    accent: '#34D399',
    accessory: 'propeller_cap',
    favoriteStall: 'toystore',
    unlockHint: 'Mở Thế Giới Đồ Chơi để đón Bé Gấu Trúc',
    bio: 'Chuyên gia lắp ráp tàu vũ trụ 2000 mảnh, mắt luôn sáng rực mỗi khi đứng trước kệ đồ chơi.',
    buff: { kind: 'deptProfit', deptId: 'toystore', values: [0.06, 0.12, 0.2], unit: 'doanh thu Đồ Chơi' },
    condition: (s) => Boolean(s.zones?.zone2) && (s.departments?.toystore?.level || 0) >= 1
  },
  {
    id: 'vip_diva_swan',
    name: 'Tiểu Thư Thiên Nga',
    species: 'swan',
    fur: '#FFFDF9',
    accent: '#C084FC',
    accessory: 'tiara',
    favoriteStall: 'perfume',
    unlockHint: 'Mở Nước Hoa (Khu 3) để đón Tiểu Thư Thiên Nga',
    bio: 'Ngôi sao ballet thanh lịch của nhà hát thành phố, chỉ chọn mùi hương hoa nhài bản giới hạn.',
    buff: { kind: 'deptProfit', deptId: 'perfume', values: [0.08, 0.15, 0.25], unit: 'doanh thu Nước Hoa' },
    condition: (s) => Boolean(s.zones?.zone3) && (s.departments?.perfume?.level || 0) >= 1
  },
  {
    id: 'vip_gamer_hamster',
    name: 'Streamer Chuột Hamster',
    species: 'hamster',
    fur: '#FDBA74',
    accent: '#6366F1',
    accessory: 'headset',
    favoriteStall: 'electronics',
    unlockHint: 'Mở Siêu Thị Điện Máy để đón Streamer Hamster',
    bio: 'Phá đảo mọi tựa game tốc độ trên bàn phím cơ siêu nhỏ, đang tìm màn hình 4K 240Hz mới.',
    buff: { kind: 'deptProfit', deptId: 'electronics', values: [0.08, 0.15, 0.25], unit: 'doanh thu Điện Máy' },
    condition: (s) => Boolean(s.zones?.zone3) && (s.departments?.electronics?.level || 0) >= 1
  },
  {
    id: 'vip_model_deer',
    name: 'Người Mẫu Hươu Sao',
    species: 'deer',
    fur: '#D49B6A',
    accent: '#EC4899',
    accessory: 'beret',
    favoriteStall: 'fashion',
    unlockHint: 'Mở Boutique Thời Trang để đón Hươu Sao',
    bio: 'Gương mặt trang bìa tuần lễ thời trang mùa thu, luôn tạo trend mới sau mỗi lần ghé shop.',
    buff: { kind: 'deptProfit', deptId: 'fashion', values: [0.08, 0.15, 0.25], unit: 'doanh thu Thời Trang' },
    condition: (s) => Boolean(s.zones?.zone3) && (s.departments?.fashion?.level || 0) >= 1
  },
  {
    id: 'vip_lady_persian',
    name: 'Quý Bà Mèo Ba Tư',
    species: 'persian',
    fur: '#F3ECE4',
    accent: '#F59E0B',
    accessory: 'pearl',
    favoriteStall: 'jewelry',
    unlockHint: 'Mở Trang Sức & Đồng Hồ để đón Quý Bà Ba Tư',
    bio: 'Nhà sưu tầm kim cương nổi tiếng, sẵn sàng chi mạnh tay nếu siêu thị phục vụ thật chu đáo.',
    buff: { kind: 'deptProfit', deptId: 'jewelry', values: [0.1, 0.18, 0.3], unit: 'doanh thu Trang Sức' },
    condition: (s) => Boolean(s.zones?.zone3) && (s.departments?.jewelry?.level || 0) >= 1
  },
  {
    id: 'vip_rain_frog',
    name: 'Chú Ếch Áo Mưa Vàng',
    species: 'frog',
    fur: '#6BCB77',
    accent: '#FACC15',
    accessory: 'rain_hood',
    favoriteStall: 'produce',
    unlockHint: 'Xuất hiện khi ngoài trời đang có Mưa Rào',
    bio: 'Trời càng mưa rào chú càng vui nhảy chân sáo vào siêu thị tránh mưa và mua sắm rộn ràng.',
    buff: { kind: 'weatherBonus', values: [0.08, 0.15, 0.25], unit: 'thưởng doanh thu Thời Tiết' },
    condition: (_s, ctx) => ctx?.weatherType === 'rain'
  },
  {
    id: 'vip_sunny_corgi',
    name: 'Corgi Kính Râm',
    species: 'corgi',
    fur: '#F4A261',
    accent: '#0EA5E9',
    accessory: 'sunglasses',
    favoriteStall: 'bakery',
    unlockHint: 'Xuất hiện khi ngoài trời đang Nắng Đẹp',
    bio: 'Thích lái xe mui trần đi dạo ngày nắng vàng, mang theo nguồn năng lượng rạng rỡ cho bãi đỗ.',
    buff: { kind: 'carFlow', values: [0.05, 0.1, 0.15], unit: 'tốc độ sinh xe Bãi Đỗ' },
    condition: (_s, ctx) => ctx?.weatherType === 'sunny'
  },
  {
    id: 'vip_autumn_squirrel',
    name: 'Sóc Nâu Quàng Khăn',
    species: 'squirrel',
    fur: '#C67D4B',
    accent: '#E11D48',
    accessory: 'scarf',
    favoriteStall: 'bakery',
    unlockHint: 'Xuất hiện khi ngoài trời đang có Gió Thu',
    bio: 'Mỗi độ lá phong bay là chú lại chạy thoăn thoắt đi tích trữ hạt dẻ và bánh nướng thơm lừng.',
    buff: { kind: 'walkSpeed', values: [0.05, 0.1, 0.15], unit: 'tốc độ đi bộ toàn quán' },
    condition: (_s, ctx) => ctx?.weatherType === 'autumn'
  },
  {
    id: 'vip_rainbow_unicorn',
    name: 'Kỳ Lân Cầu Vồng Mini',
    species: 'unicorn',
    fur: '#FCE7F3',
    accent: '#A855F7',
    accessory: 'horn',
    favoriteStall: 'bakery',
    unlockHint: 'Xuất hiện khi Cầu Vồng Sau Mưa tỏa sáng',
    bio: 'Chỉ xuất hiện trong khoảnh khắc cầu vồng rực rỡ, để lại những đồng tiền tip lấp lánh may mắn.',
    buff: { kind: 'tipBonus', values: [0.1, 0.2, 0.35], unit: 'Tiền Tip Thu Ngân' },
    condition: (_s, ctx) => ctx?.weatherType === 'rainbow'
  },
  {
    id: 'vip_gourmet_cat',
    name: 'Thực Thần Mèo Mướp',
    species: 'tabby',
    fur: '#D6A77A',
    accent: '#F59E0B',
    accessory: 'bib',
    favoriteStall: 'pateStand',
    unlockHint: 'Bán ít nhất 1 hũ Pate Nhà Làm (hoặc đang bày Pate trên kệ)',
    bio: 'Ngửi thấy mùi Pate tự nấu cách 3 con phố, sẵn sàng trả giá cao gấp bội cho món ngon nhà làm.',
    buff: { kind: 'patePrice', values: [0.1, 0.2, 0.35], unit: 'giá bán Quầy Pate' },
    condition: (s) =>
      (s.coopSupply?.pateStand?.totalSold || 0) >= 1 || (s.coopSupply?.pateStand?.jars || 0) >= 1
  },
  {
    id: 'vip_critic_penguin',
    name: 'Nhà Phê Bình Cánh Cụt',
    species: 'penguin',
    fur: '#334155',
    accent: '#FACC15',
    accessory: 'monocle',
    favoriteStall: 'bakery',
    unlockHint: 'Đạt uy tín Mochi Maps từ 4.3★ trở lên',
    bio: 'Cây bút ẩm thực khó tính nhất thành phố, một khi đã khen là khách kéo đến nườm nượp.',
    buff: { kind: 'allProfit', values: [0.06, 0.12, 0.22], unit: 'doanh thu toàn siêu thị' },
    condition: (s) => Number(s.phone?.rating || 0) >= 4.3
  },
  {
    id: 'vip_mayor_lion',
    name: 'Thị Trưởng Sư Tử',
    species: 'lion',
    fur: '#E9A84C',
    accent: '#1E3A8A',
    accessory: 'top_hat',
    favoriteStall: 'bakery',
    unlockHint: 'Mở Chi Nhánh 2 (Phố Ven Biển) trở lên',
    bio: 'Người luôn ủng hộ mô hình siêu thị xanh ấm cúng của cặp đôi Mochi trên khắp thành phố.',
    buff: { kind: 'allProfit', values: [0.08, 0.16, 0.28], unit: 'doanh thu toàn siêu thị' },
    condition: (s) => (s.branchIndex || 0) >= 1
  },
  {
    id: 'vip_tycoon_capybara',
    name: 'Tỷ Phú Capybara Vàng',
    species: 'capybara',
    fur: '#D99B52',
    accent: '#FACC15',
    accessory: 'crown',
    favoriteStall: 'bakery',
    unlockHint: 'Đạt Chi Nhánh 3 hoặc sưu tầm từ 8 Khách VIP trở lên',
    bio: 'Thong dong thưởng trà trên đỉnh cao sự nghiệp, chỉ ghé những siêu thị đạt đẳng cấp huyền thoại.',
    buff: { kind: 'tycoonAll', values: [0.1, 0.2, 0.35], unit: 'thu nhập toàn siêu thị & ngoại tuyến' },
    condition: (s) => {
      if ((s.branchIndex || 0) >= 2) return true;
      const unlockedCount = Object.values(s.vipCodex?.vips || {}).filter((v) => (v?.count || 0) >= 1).length;
      return unlockedCount >= 8;
    }
  }
];

export const VIP_BY_ID = Object.fromEntries(VIP_CUSTOMERS.map((v) => [v.id, v]));

// =========================================================================
// 2. 12 BÙA MAY MẮN GACHA (RELICS — NÂNG LV.1 -> LV.10 VĨNH VIỄN)
// =========================================================================
export const MOCHI_CHARMS = [
  // 5 Thường (60%)
  {
    id: 'charm_maneki',
    name: 'Mèo Thần Tài Vẫy Tay',
    rarity: 'common',
    desc: '+8% doanh thu toàn siêu thị / cấp',
    perLevel: { allProfit: 0.08 }
  },
  {
    id: 'charm_clover',
    name: 'Cỏ Bốn Lá Thủy Tinh',
    rarity: 'common',
    desc: '+3% tỉ lệ Bán Hoàn Hảo (toàn đội) / cấp',
    perLevel: { perfectChance: 0.03 }
  },
  {
    id: 'charm_bell',
    name: 'Chuông Gió Gốm Pastel',
    rarity: 'common',
    desc: '+5% tốc độ thanh toán Thu Ngân / cấp',
    perLevel: { checkoutSpeed: 0.05 }
  },
  {
    id: 'charm_piggy',
    name: 'Heo Đất Tiết Kiệm',
    rarity: 'common',
    desc: '+8% thu nhập ngoại tuyến / cấp',
    perLevel: { offlineBonus: 0.08 }
  },
  {
    id: 'charm_sneaker',
    name: 'Giày Chạy Bộ Mini',
    rarity: 'common',
    desc: '+4% tốc độ đi bộ toàn siêu thị / cấp',
    perLevel: { walkSpeed: 0.04 }
  },
  // 4 Hiếm (30%)
  {
    id: 'charm_koi',
    name: 'Tượng Cá Koi Hổ Phách',
    rarity: 'rare',
    desc: '+14% doanh thu toàn siêu thị / cấp',
    perLevel: { allProfit: 0.14 }
  },
  {
    id: 'charm_compass',
    name: 'La Bàn Dẫn Khách VIP',
    rarity: 'rare',
    desc: '+10% tỉ lệ xuất hiện Khách VIP & Limo / cấp',
    perLevel: { vipRate: 0.1 }
  },
  {
    id: 'charm_teapot',
    name: 'Ấm Trà Bếp Chung',
    rarity: 'rare',
    desc: '+12% hiệu lực buff Thời Tiết & Điện Thoại / cấp',
    perLevel: { envBuffBoost: 0.12 }
  },
  {
    id: 'charm_magnet',
    name: 'Nam Châm Tiền Tip',
    rarity: 'rare',
    desc: '+15% Tiền Tip Thu Ngân / cấp',
    perLevel: { tipBonus: 0.15 }
  },
  // 3 Huyền Thoại (10%)
  {
    id: 'charm_crown_mini',
    name: 'Vương Miện Tỷ Phú Mini',
    rarity: 'legendary',
    desc: '+25% doanh thu toàn quán & +0.3x hệ số Hoàn Hảo / cấp',
    perLevel: { allProfit: 0.25, perfectMultAdd: 0.3 }
  },
  {
    id: 'charm_hourglass',
    name: 'Đồng Hồ Cát Thời Gian',
    rarity: 'legendary',
    desc: '+8% tốc độ phục vụ & -4% hồi chiêu Kỹ Năng / cấp',
    perLevel: { serviceSpeed: 0.08, skillCdReduce: 0.04 }
  },
  {
    id: 'charm_star_lantern',
    name: 'Đèn Lồng Sao Mochi',
    rarity: 'legendary',
    desc: '+20% doanh thu toàn quán & +6% Tức Thì toàn đội / cấp',
    perLevel: { allProfit: 0.2, instantChance: 0.06 }
  }
];

export const CHARM_BY_ID = Object.fromEntries(MOCHI_CHARMS.map((c) => [c.id, c]));

// =========================================================================
// 3. KHỞI TẠO, CHUẨN HÓA, TÍNH CHỈ SỐ & ROLL GACHA
// =========================================================================
export function getCodexPreviewFlag() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('codexPreview') === '1';
  } catch {
    return false;
  }
}

export function createInitialVipCodex(todayStr = '') {
  return {
    vips: {}, // { [vipId]: { count, claimedTier } }
    charms: {}, // { [charmId]: { level, copies } }
    tokens: 3, // Tặng sẵn 3 Vé Gắp Thú miễn phí cho cả phòng cũ & mới!
    dailyFreeDate: '',
    dailyBuy: { date: todayStr, count: 0 }
  };
}

export function normalizeVipCodex(raw, todayStr = '') {
  const base = createInitialVipCodex(todayStr);
  if (!raw || typeof raw !== 'object') return base;

  const vips = {};
  if (raw.vips && typeof raw.vips === 'object') {
    Object.entries(raw.vips).forEach(([id, entry]) => {
      if (!VIP_BY_ID[id] || !entry) return;
      const count = Math.max(0, Math.floor(Number(entry.count || 0)));
      const tier = getVipTier(count);
      vips[id] = {
        count,
        claimedTier: Math.max(tier, Math.floor(Number(entry.claimedTier || 0)))
      };
    });
  }

  const charms = {};
  if (raw.charms && typeof raw.charms === 'object') {
    Object.entries(raw.charms).forEach(([id, entry]) => {
      if (!CHARM_BY_ID[id] || !entry) return;
      const level = Math.max(0, Math.min(MAX_CHARM_LEVEL, Math.floor(Number(entry.level || 0))));
      const copies = Math.max(0, Math.floor(Number(entry.copies || 0)));
      if (level > 0 || copies > 0) {
        charms[id] = { level: Math.max(1, level), copies };
      }
    });
  }

  const db = raw.dailyBuy || {};
  const dailyBuy =
    db.date === todayStr
      ? { date: todayStr, count: Math.max(0, Math.min(MAX_DAILY_TOKEN_BUY, Number(db.count || 0))) }
      : { date: todayStr, count: 0 };

  return {
    vips,
    charms,
    tokens: Math.max(0, Math.floor(Number(raw.tokens ?? base.tokens))),
    dailyFreeDate: String(raw.dailyFreeDate || ''),
    dailyBuy
  };
}

// Chế độ kiểm thử nhanh ?codexPreview=1: mở khóa sẵn 4 VIP mẫu & 5 Vé Gắp Thú!
export function buildPreviewVipCodex(todayStr = '') {
  const base = createInitialVipCodex(todayStr);
  return {
    ...base,
    tokens: 5,
    dailyFreeDate: '', // Để vẫn thấy nút Nhận 1 Vé Free Hôm Nay
    vips: {
      vip_baker_bear: { count: 12, claimedTier: 2 },
      vip_farmer_bunny: { count: 3, claimedTier: 1 },
      vip_sunny_corgi: { count: 1, claimedTier: 1 },
      vip_gourmet_cat: { count: 31, claimedTier: 3 }
    },
    charms: {
      charm_maneki: { level: 1, copies: 2 },
      charm_bell: { level: 1, copies: 0 }
    }
  };
}

export function getVipTier(count = 0) {
  if (count >= VIP_TIER_THRESHOLDS[2]) return 3;
  if (count >= VIP_TIER_THRESHOLDS[1]) return 2;
  if (count >= VIP_TIER_THRESHOLDS[0]) return 1;
  return 0;
}

export function getVipNextMilestone(count = 0) {
  if (count < VIP_TIER_THRESHOLDS[0]) return VIP_TIER_THRESHOLDS[0];
  if (count < VIP_TIER_THRESHOLDS[1]) return VIP_TIER_THRESHOLDS[1];
  return VIP_TIER_THRESHOLDS[2];
}

export function getCharmCopiesNeeded(level = 1) {
  if (level >= MAX_CHARM_LEVEL) return 0;
  return CHARM_UPGRADE_COPIES[Math.max(1, Math.min(CHARM_UPGRADE_COPIES.length - 1, level))] || 12;
}

export function getClawTokenBuyCost(boughtToday = 0, incomePerMin = 60) {
  const base = Math.max(180, Math.round(incomePerMin * 2.5));
  return boughtToday <= 0 ? base : Math.round(base * 1.8);
}

// Roll 1 lượt Gắp Thú thực tế (có Trượt Càng & Tuột Bóng giữa đường!):
// - 'miss': Hụt khoảng không (0 Bùa, tốn 1 Vé)
// - 'normal': 55% Tuột bóng (0 Bùa) | 45% Trúng (75% Thường / 22% Hiếm / 3% Huyền Thoại)
// - 'gold' (Tâm Vàng hẹp 14%): 20% Tuột bóng | 80% Trúng (45% Thường / 40% Hiếm / 15% Huyền Thoại)
export function rollClawAttempt(zone = 'normal') {
  if (zone === 'miss') {
    return {
      outcome: 'miss',
      charm: null,
      isGold: false,
      message: 'Hụt mất rồi! Càng gắp kẹp vào khoảng không!'
    };
  }
  const isGold = zone === 'gold';
  const slipChance = isGold ? 0.20 : 0.55;
  if (Math.random() < slipChance) {
    return {
      outcome: 'slip',
      charm: null,
      isGold,
      message: isGold ? 'Á! Tuột bóng ngay sát miệng tủ!' : 'Á! Tuột tay mất rồi!'
    };
  }
  const r = Math.random() * 100;
  let rarity = 'common';
  if (isGold) {
    if (r < 15) rarity = 'legendary';
    else if (r < 55) rarity = 'rare';
    else rarity = 'common';
  } else {
    if (r < 3) rarity = 'legendary';
    else if (r < 25) rarity = 'rare';
    else rarity = 'common';
  }
  const pool = MOCHI_CHARMS.filter((c) => c.rarity === rarity);
  const charm = pool[Math.floor(Math.random() * pool.length)] || MOCHI_CHARMS[0];
  return { outcome: 'win', charm, isGold, message: '' };
}

// Mô phỏng Gắp Nhanh x5 đúng xác suất thực (có lượt hụt / tuột thật!)
export function rollClawFastFive(count = 5) {
  const results = [];
  for (let i = 0; i < count; i++) {
    const zRoll = Math.random();
    const zone = zRoll < 0.20 ? 'miss' : zRoll < 0.85 ? 'normal' : 'gold';
    results.push(rollClawAttempt(zone));
  }
  return results;
}

// Giữ tương thích ngược nếu nơi nào gọi trực tiếp
export function rollClawCharm(isGoldZone = false) {
  const res = rollClawAttempt(isGoldZone ? 'gold' : 'normal');
  if (res.charm) return res.charm;
  return MOCHI_CHARMS[Math.floor(Math.random() * MOCHI_CHARMS.length)];
}

// Lọc các Khách VIP đủ điều kiện xuất hiện ở trạng thái hiện tại
export function getEligibleVipCustomers(state, ctx = {}) {
  return VIP_CUSTOMERS.filter((v) => {
    try {
      return Boolean(v.condition(state, ctx));
    } catch {
      return false;
    }
  });
}

// Tổng hợp toàn bộ chỉ số vĩnh viễn từ 20 Khách VIP & 12 Bùa May Mắn (Zero-GC friendly, gọi nhẹ)
export function computeCodexPermanentStats(vipCodex) {
  const stats = {
    allProfit: 0,
    deptProfit: {}, // { [deptId]: bonus }
    weatherBonus: 0,
    carFlow: 0,
    walkSpeed: 0,
    tipBonus: 0,
    patePrice: 0,
    offlineBonus: 0,
    perfectChance: 0,
    perfectMultAdd: 0,
    checkoutSpeed: 0,
    vipRate: 0,
    envBuffBoost: 0,
    serviceSpeed: 0,
    skillCdReduce: 0,
    instantChance: 0,
    unlockedVipCount: 0,
    unlockedCharmCount: 0
  };
  if (!vipCodex) return stats;

  // 1. Buff từ Sổ Tay 20 Khách VIP
  const vips = vipCodex.vips || {};
  for (let i = 0; i < VIP_CUSTOMERS.length; i++) {
    const v = VIP_CUSTOMERS[i];
    const count = vips[v.id]?.count || 0;
    const tier = getVipTier(count);
    if (tier <= 0) continue;
    stats.unlockedVipCount += 1;
    const val = v.buff.values[tier - 1] || 0;
    switch (v.buff.kind) {
      case 'deptProfit':
        stats.deptProfit[v.buff.deptId] = (stats.deptProfit[v.buff.deptId] || 0) + val;
        break;
      case 'weatherBonus':
        stats.weatherBonus += val;
        break;
      case 'carFlow':
        stats.carFlow += val;
        break;
      case 'walkSpeed':
        stats.walkSpeed += val;
        break;
      case 'tipBonus':
        stats.tipBonus += val;
        break;
      case 'patePrice':
        stats.patePrice += val;
        break;
      case 'allProfit':
        stats.allProfit += val;
        break;
      case 'tycoonAll':
        stats.allProfit += val;
        stats.offlineBonus += val;
        break;
      default:
        break;
    }
  }

  // 2. Buff từ 12 Bùa May Mắn
  const charms = vipCodex.charms || {};
  for (let i = 0; i < MOCHI_CHARMS.length; i++) {
    const c = MOCHI_CHARMS[i];
    const lv = charms[c.id]?.level || 0;
    if (lv <= 0) continue;
    stats.unlockedCharmCount += 1;
    const p = c.perLevel;
    if (p.allProfit) stats.allProfit += p.allProfit * lv;
    if (p.perfectChance) stats.perfectChance += p.perfectChance * lv;
    if (p.perfectMultAdd) stats.perfectMultAdd += p.perfectMultAdd * lv;
    if (p.checkoutSpeed) stats.checkoutSpeed += p.checkoutSpeed * lv;
    if (p.offlineBonus) stats.offlineBonus += p.offlineBonus * lv;
    if (p.walkSpeed) stats.walkSpeed += p.walkSpeed * lv;
    if (p.vipRate) stats.vipRate += p.vipRate * lv;
    if (p.envBuffBoost) stats.envBuffBoost += p.envBuffBoost * lv;
    if (p.tipBonus) stats.tipBonus += p.tipBonus * lv;
    if (p.serviceSpeed) stats.serviceSpeed += p.serviceSpeed * lv;
    if (p.skillCdReduce) stats.skillCdReduce += p.skillCdReduce * lv;
    if (p.instantChance) stats.instantChance += p.instantChance * lv;
  }

  // Kẹp an toàn
  stats.perfectChance = Math.min(0.65, stats.perfectChance);
  stats.instantChance = Math.min(0.65, stats.instantChance);
  stats.skillCdReduce = Math.min(0.45, stats.skillCdReduce);
  return stats;
}
