// Hệ thống "Hội Chợ Cuối Tuần 48 Giờ (Co-op Event)" & 3 Món Nội Thất Giới Hạn Nhà Chung (Phase 6)
// Tự động xoay vòng theo giờ thực Việt Nam (UTC+7): Thứ 7 00:00 -> Chủ Nhật 23:59:59, 0 cần server!

export const FAIR_MAX_POINTS = 1000;
export const FESTIVAL_COOLDOWN_MS = 20 * 60 * 1000; // 20 phút / người
export const FESTIVAL_BUFF_DURATION_MS = 2 * 60 * 1000; // +35% doanh thu trong 2 phút
export const FESTIVAL_POINTS_REWARD = 45;

export const FAIR_THEMES = [
  {
    id: 'night_market',
    name: 'Chợ Đêm Ẩm Thực',
    shortName: 'Chợ Đêm',
    primary: '#E85D75',
    secondary: '#FACC15',
    bgSoft: '#FFF1F2',
    border: '#B91C1C',
    festivalBtnLabel: 'Thả Đèn Lồng Chợ Đêm',
    particleKind: 'lantern',
    boostedDepts: ['bakery', 'meat', 'cafe', 'pateStand'],
    boostDesc: '+25% doanh thu Tiệm Bánh, Thịt Tươi, Café & Quầy Pate',
    decorId: 'fair_lantern',
    decorName: 'Đèn Lồng Mèo Chợ Đêm',
    decorSlot: 'decor',
    decorDesc: 'Cột đèn gỗ treo 2 đèn lồng tai mèo tỏa ánh sáng ấm lung linh cho Phòng Khách'
  },
  {
    id: 'spring_blossom',
    name: 'Hội Chợ Hoa Xuân',
    shortName: 'Hoa Xuân',
    primary: '#F472B6',
    secondary: '#88C9A1',
    bgSoft: '#FDF2F8',
    border: '#BE185D',
    festivalBtnLabel: 'Tung Cánh Hoa Anh Đào',
    particleKind: 'petal',
    boostedDepts: ['produce', 'perfume', 'fashion', 'bookstore'],
    boostDesc: '+25% doanh thu Rau Củ, Nước Hoa, Thời Trang & Hiệu Sách',
    decorId: 'fair_sakura',
    decorName: 'Cây Anh Đào Bonsai',
    decorSlot: 'plant',
    decorDesc: 'Chậu gốm men xanh với tán hoa anh đào nhiều lớp và cánh hoa rơi nhẹ'
  },
  {
    id: 'seafood_fest',
    name: 'Lễ Hội Hải Sản',
    shortName: 'Hải Sản',
    primary: '#0EA5E9',
    secondary: '#FB923C',
    bgSoft: '#F0F9FF',
    border: '#0369A1',
    festivalBtnLabel: 'Thả Bong Bóng Đại Dương',
    particleKind: 'bubble',
    boostedDepts: ['fish', 'toystore', 'petshop', 'jewelry'],
    boostDesc: '+25% doanh thu Hải Sản, Đồ Chơi, Thú Cưng & Trang Sức',
    decorId: 'fair_aquarium',
    decorName: 'Bể Cá San Hô Mini',
    decorSlot: 'decor',
    decorDesc: 'Bể kính xanh ngọc trên tủ gỗ kem có san hô pastel, bong bóng & cá hề bơi lội'
  }
];

export const FAIR_THEME_BY_ID = Object.fromEntries(FAIR_THEMES.map((t) => [t.id, t]));

export const FAIR_MILESTONES = [
  { id: 1, req: 50, cashMins: 2, tokens: 1, label: '+2p tiền mặt & +1 Vé Gắp' },
  { id: 2, req: 120, woodChests: 1, coins: 5, label: '+1 Rương Gỗ & +5 Xu Chung' },
  { id: 3, req: 200, fridgeIngs: 2, label: '+2 Nguyên Liệu Tươi vào Tủ Lạnh' },
  { id: 4, req: 300, tokens: 2, cashMins: 4, label: '+2 Vé Gắp & +4p tiền mặt' },
  { id: 5, req: 420, goldChests: 1, coins: 10, label: '+1 Rương Vàng & +10 Xu Chung' },
  { id: 6, req: 550, fridgeIngs: 3, tokens: 2, label: '+3 Nguyên Liệu Tươi & +2 Vé Gắp' },
  { id: 7, req: 680, cashMins: 6, coins: 15, label: '+6p tiền mặt & +15 Xu Chung' },
  { id: 8, req: 800, goldChests: 1, tokens: 3, label: '+1 Rương Vàng & +3 Vé Gắp' },
  { id: 9, req: 900, coins: 25, goldChests: 1, label: '+25 Xu Chung & +1 Rương Vàng' },
  {
    id: 10,
    req: 1000,
    isGrand: true,
    coins: 30,
    label: 'Nội Thất Giới Hạn 2D + 30 Xu Chung!'
  }
];

export function getFairPreviewParam() {
  if (typeof window === 'undefined') return null;
  try {
    const val = new URLSearchParams(window.location.search).get('fairPreview');
    if (!val) return null;
    if (FAIR_THEME_BY_ID[val]) return val;
    if (val === '1' || val === 'true') return 'night_market';
    return null;
  } catch {
    return null;
  }
}

// Tính lịch Hội Chợ Cuối Tuần chuẩn giờ Việt Nam (UTC+7)
export function getWeekendFairSchedule(nowMs = Date.now()) {
  const previewThemeId = getFairPreviewParam();
  const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
  const vnDate = new Date(nowMs + VN_OFFSET_MS);

  // Tính số tuần ISO theo giờ VN
  const utcDay = vnDate.getUTCDay(); // 0 = CN, 6 = T7
  const yearStart = Date.UTC(vnDate.getUTCFullYear(), 0, 1);
  const daysSinceStart = Math.floor((vnDate.getTime() - yearStart) / 86400000);
  const weekNumber = Math.max(1, Math.ceil((daysSinceStart + new Date(yearStart).getUTCDay() + 1) / 7));
  const eventId = previewThemeId
    ? `preview-${previewThemeId}`
    : `${vnDate.getUTCFullYear()}-W${String(weekNumber).padStart(2, '0')}`;

  const autoTheme = FAIR_THEMES[weekNumber % FAIR_THEMES.length];
  const theme = previewThemeId ? FAIR_THEME_BY_ID[previewThemeId] : autoTheme;

  const isWeekend = utcDay === 6 || utcDay === 0;
  const isActive = Boolean(previewThemeId || isWeekend);

  // Tính thời gian còn lại tới cuối Chủ Nhật 23:59:59 VN (nếu đang mở) hoặc tới Thứ 7 00:00 VN (nếu ngày thường)
  const vnMidnightMs = Date.UTC(
    vnDate.getUTCFullYear(),
    vnDate.getUTCMonth(),
    vnDate.getUTCDate()
  );
  const elapsedTodayMs = vnDate.getTime() - vnMidnightMs;

  let remainMs = 0;
  if (previewThemeId) {
    remainMs = 36 * 60 * 60 * 1000 + 24 * 60 * 1000; // Hiển thị 36g 24p trong bản preview
  } else if (isWeekend) {
    const daysLeft = utcDay === 6 ? 2 : 1;
    remainMs = Math.max(0, daysLeft * 86400000 - elapsedTodayMs);
  } else {
    const daysUntilSat = 6 - utcDay;
    remainMs = Math.max(0, daysUntilSat * 86400000 - elapsedTodayMs);
  }

  return {
    isActive,
    isPreview: Boolean(previewThemeId),
    eventId,
    weekNumber,
    theme,
    remainMs
  };
}

export function formatFairCountdown(ms = 0) {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (days > 0) return `${days}n ${hours}g ${mins}p`;
  return `${hours}g ${String(mins).padStart(2, '0')}p`;
}

export function createInitialWeekendFair(eventId = '') {
  return {
    eventId,
    points: 0,
    contrib: { player1: 0, player2: 0 },
    claimedMilestones: [], // [1, 2, ...]
    festivalUsedAt: { player1: 0, player2: 0 },
    festivalBuffUntil: 0,
    unlockedDecors: [] // ['fair_lantern', 'fair_sakura', 'fair_aquarium'] — GIỮ VĨNH VIỄN!
  };
}

export function normalizeWeekendFair(raw, currentEventId = '') {
  const base = createInitialWeekendFair(currentEventId);
  if (!raw || typeof raw !== 'object') return base;

  const unlockedDecors = Array.isArray(raw.unlockedDecors)
    ? Array.from(new Set(raw.unlockedDecors.filter(Boolean)))
    : [];

  // Nếu bước sang kỳ hội chợ mới -> reset điểm & mốc nhận của kỳ cũ, nhưng GIỮ NGUYÊN 100% unlockedDecors!
  if (currentEventId && raw.eventId && raw.eventId !== currentEventId) {
    return {
      ...base,
      eventId: currentEventId,
      unlockedDecors
    };
  }

  return {
    eventId: raw.eventId || currentEventId,
    points: Math.max(0, Math.floor(Number(raw.points || 0))),
    contrib: {
      player1: Math.max(0, Math.floor(Number(raw.contrib?.player1 || 0))),
      player2: Math.max(0, Math.floor(Number(raw.contrib?.player2 || 0)))
    },
    claimedMilestones: Array.isArray(raw.claimedMilestones)
      ? Array.from(new Set(raw.claimedMilestones.map(Number).filter((n) => n >= 1 && n <= 10)))
      : [],
    festivalUsedAt: {
      player1: Number(raw.festivalUsedAt?.player1 || 0),
      player2: Number(raw.festivalUsedAt?.player2 || 0)
    },
    festivalBuffUntil: Number(raw.festivalBuffUntil || 0),
    unlockedDecors
  };
}

// Dữ liệu kiểm thử tức thì (?fairPreview=...): 955/1000 điểm, đã nhận Mốc 1..8, sẵn sàng nhận Mốc 9 & bấm Thả Đèn chạm Mốc 10!
export function buildPreviewWeekendFair(eventId) {
  return {
    eventId,
    points: 955,
    contrib: { player1: 520, player2: 435 },
    claimedMilestones: [1, 2, 3, 4, 5, 6, 7, 8],
    festivalUsedAt: { player1: 0, player2: 0 },
    festivalBuffUntil: 0,
    unlockedDecors: []
  };
}

export function getUnclaimedFairMilestones(fairState) {
  if (!fairState) return [];
  const pts = fairState.points || 0;
  const claimed = new Set(fairState.claimedMilestones || []);
  return FAIR_MILESTONES.filter((m) => pts >= m.req && !claimed.has(m.id));
}

export function getFairDeptMultiplier(deptId, schedule) {
  if (!schedule?.isActive || !schedule.theme) return 1;
  return schedule.theme.boostedDepts.includes(deptId) ? 1.25 : 1;
}
