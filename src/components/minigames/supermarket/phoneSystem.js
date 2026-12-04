// Hệ thống "Điện Thoại Sếp — MochiChat & Mochi Maps" (Phase 3)
// - 18 kịch bản tin nhắn tình huống A/B (5 nhóm: Nhập sỉ, PR, Nhân sự, Thời tiết, Đối tác Co-op)
// - Hệ thống chấm điểm Mochi Maps 1.0★ - 5.0★ theo thời gian thực + Buff doanh thu vĩnh viễn (+10% / +25% / +45% & x2 VIP Limo)
// - Sinh review ngữ cảnh (nhận diện đồ Sếp Mochi đang mặc, thời tiết, độ sạch, kẹt thu ngân) + nút AI review an toàn quota

import { DEPARTMENTS, BRANCHES } from './tycoonConfig';
import { GEAR_BY_ID } from './bossGearData';
import { WEATHER_META } from './weatherSystem';
import { AI_MODEL_CHAIN } from '../../../services/petBrain';

export const DILEMMA_EXPIRE_MS = 4 * 60 * 1000; // Hết hạn sau 4 phút nếu không mở xem
export const AI_REVIEW_COOLDOWN_MS = 5 * 60 * 1000; // Hồi chiêu xin review AI 5 phút
export const MAX_RECENT_CHATS = 8;
export const MAX_RECENT_REVIEWS = 12;

export const CONTACTS_META = {
  chef: { id: 'chef', name: 'Bếp Trưởng Mèo', role: 'Quản lý Khu Thực Phẩm', bg: '#FFE8CC' },
  fox: { id: 'fox', name: 'Nhà Cung Cấp Cáo', role: 'Đối tác Nhập Hàng Sỉ', bg: '#FFEDD5' },
  bunny: { id: 'bunny', name: 'TikToker Thỏ', role: 'Creator Review Ẩm Thực', bg: '#FCE7F3' },
  corgi: { id: 'corgi', name: 'Corgi Giám Đốc', role: 'Trưởng Phòng Nhân Sự', bg: '#FEF3C7' },
  persian: { id: 'persian', name: 'Đánh Giá Viên Ba Tư', role: 'Biên tập Mochi Maps', bg: '#E0F2FE' },
  partner: { id: 'partner', name: 'Nửa Kia', role: 'Đồng Chủ Nhà Chung', bg: '#FCE7F3' }
};

export function getPhonePreviewFlag() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('phonePreview') === '1';
  } catch {
    return false;
  }
}

export function createInitialPhoneState() {
  return {
    rating: 4.0,
    goodwill: 0.45, // 0..1 (tăng khi chọn khéo trong MochiChat & bấm trả lời review)
    activeBuff: null, // { kind, label, deptId?, mult?, expiresAt }
    pendingDilemma: null, // { uid, templateId, contactId, contactName, message, createdAt, expiresAt, optionA, optionB }
    recentChats: [], // tối đa 8 mục
    recentReviews: [], // tối đa 12 mục
    totalDecisions: 0,
    totalReplies: 0,
    reached5StarBranch: -1,
    aiReviewUsedAt: 0
  };
}

export function normalizePhoneState(raw) {
  const base = createInitialPhoneState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    rating: Math.max(1.0, Math.min(5.0, Number(raw.rating ?? base.rating))),
    goodwill: Math.max(0, Math.min(1, Number(raw.goodwill ?? base.goodwill))),
    activeBuff:
      raw.activeBuff && Number(raw.activeBuff.expiresAt || 0) > 0 ? raw.activeBuff : null,
    pendingDilemma:
      raw.pendingDilemma && Number(raw.pendingDilemma.expiresAt || 0) > 0
        ? raw.pendingDilemma
        : null,
    recentChats: Array.isArray(raw.recentChats) ? raw.recentChats.slice(0, MAX_RECENT_CHATS) : [],
    recentReviews: Array.isArray(raw.recentReviews)
      ? raw.recentReviews.slice(0, MAX_RECENT_REVIEWS)
      : [],
    totalDecisions: Math.max(0, Number(raw.totalDecisions || 0)),
    totalReplies: Math.max(0, Number(raw.totalReplies || 0)),
    reached5StarBranch: Number(raw.reached5StarBranch ?? -1),
    aiReviewUsedAt: Number(raw.aiReviewUsedAt || 0)
  };
}

// =========================================================================
// 1. NGÂN HÀNG 18 KỊCH BẢN TIN NHẮN TÌNH HUỐNG A/B (5 NHÓM THỰC TẾ)
// =========================================================================
export const MOCHI_DILEMMAS = [
  // --- NHÓM 1: KÈO NHẬP HÀNG SỈ (5 kịch bản) ---
  {
    id: 'wholesale_flour',
    group: 'wholesale',
    contactId: 'fox',
    reqDept: 'bakery',
    message: 'Sếp ơi! Lô bột mì Pháp bơ lạt vừa cập bến giá hời, chốt nhanh để Tiệm Bánh Ngọt bán bùng nổ x3 nhé?',
    optA: {
      title: 'Chốt đơn ngay',
      desc: 'Bánh Ngọt x3.0 doanh thu (3 phút)',
      costSec: 22,
      buff: { kind: 'stallBoost', deptId: 'bakery', mult: 3.0, durSec: 180, label: 'Bột Pháp: Bánh Ngọt x3' }
    },
    optB: {
      title: 'Từ chối lịch sự',
      desc: 'Tiết kiệm vốn (+10s thu nhập)',
      rewardSec: 10
    }
  },
  {
    id: 'wholesale_produce',
    group: 'wholesale',
    contactId: 'fox',
    reqDept: 'produce',
    message: 'Nông trại Đà Lạt vừa gửi lô dâu tây hữu cơ thơm lừng! Sếp có muốn nhập riêng cho quầy Rau Củ không?',
    optA: {
      title: 'Nhập lô dâu tươi',
      desc: 'Rau Củ x3.0 doanh thu (3 phút)',
      costSec: 24,
      buff: { kind: 'stallBoost', deptId: 'produce', mult: 3.0, durSec: 180, label: 'Dâu Hữu Cơ: Rau Củ x3' }
    },
    optB: {
      title: 'Để đợt sau nha',
      desc: 'Giữ ngân quỹ (+10s thu nhập)',
      rewardSec: 10
    }
  },
  {
    id: 'wholesale_fish',
    group: 'wholesale',
    contactId: 'fox',
    reqDept: 'fish',
    message: 'Tàu cá Na Uy vừa về mẻ cá hồi tươi rói! Chốt lô này quầy Hải Sản hốt bạc x3 luôn Sếp!',
    optA: {
      title: 'Chốt mẻ cá hồi',
      desc: 'Hải Sản x3.0 doanh thu (3 phút)',
      costSec: 28,
      buff: { kind: 'stallBoost', deptId: 'fish', mult: 3.0, durSec: 180, label: 'Cá Hồi Na Uy: Hải Sản x3' }
    },
    optB: {
      title: 'Hôm nay đủ hàng rồi',
      desc: 'Nhận thưởng tiết kiệm (+10s thu nhập)',
      rewardSec: 10
    }
  },
  {
    id: 'wholesale_cafe',
    group: 'wholesale',
    contactId: 'fox',
    reqDept: 'cafe',
    message: 'Em có lô hạt Arabica rang mộc + trân châu đường đen siêu thơm, Sếp nhập cho quầy Trà Sữa nhé?',
    optA: {
      title: 'Lấy ngay lô đặc biệt',
      desc: 'Trà Sữa x3.0 doanh thu (3 phút)',
      costSec: 26,
      buff: { kind: 'stallBoost', deptId: 'cafe', mult: 3.0, durSec: 180, label: 'Arabica: Trà Sữa x3' }
    },
    optB: {
      title: 'Cảm ơn, để lần tới',
      desc: 'Tiết kiệm vốn (+10s thu nhập)',
      rewardSec: 10
    }
  },
  {
    id: 'wholesale_jewelry',
    group: 'wholesale',
    contactId: 'fox',
    reqDept: 'jewelry',
    message: 'Xưởng chế tác Thụy Sĩ nhượng lại lô kim cương cắt giác hoàn hảo giá tốt cho quầy Trang Sức!',
    optA: {
      title: 'Chốt lô kim cương',
      desc: 'Trang Sức x3.0 doanh thu (3 phút)',
      costSec: 30,
      buff: { kind: 'stallBoost', deptId: 'jewelry', mult: 3.0, durSec: 180, label: 'Kim Cương: Trang Sức x3' }
    },
    optB: {
      title: 'Giữ dòng tiền an toàn',
      desc: 'Tiết kiệm vốn (+12s thu nhập)',
      rewardSec: 12
    }
  },

  // --- NHÓM 2: TRUYỀN THÔNG & PR ĐƯỜNG PHỐ (4 kịch bản) ---
  {
    id: 'pr_tiktok_vlog',
    group: 'pr',
    contactId: 'bunny',
    message: 'Hi Sếp Mochi! Kênh 500k follow của Thỏ muốn quay vlog review siêu thị, Sếp tài trợ trà sữa cho ekip nhé?',
    optA: {
      title: 'Tài trợ trà sữa luôn!',
      desc: '+60% khách & xe (2.5p) + 0.15★',
      costSec: 15,
      goodwillDelta: 0.08,
      buff: { kind: 'trafficBoost', mult: 1.6, durSec: 150, label: 'Vlog Thỏ Viral: +60% Khách' }
    },
    optB: {
      title: 'Thu phí địa điểm quay',
      desc: 'Nhận ngay +45s thu nhập (-0.05★)',
      rewardSec: 45,
      goodwillDelta: -0.04
    }
  },
  {
    id: 'pr_food_magazine',
    group: 'pr',
    contactId: 'persian',
    message: 'Tạp chí Ẩm Thực Phố Mochi muốn chụp ảnh trang bìa tại siêu thị! Sếp mời bữa bánh ngọt nhẹ chứ?',
    optA: {
      title: 'Đãi tiệc bánh ngọt',
      desc: '+60% khách (2.5p) + 0.15★',
      costSec: 16,
      goodwillDelta: 0.08,
      buff: { kind: 'trafficBoost', mult: 1.6, durSec: 150, label: 'Lên Bìa Tạp Chí: +60% Khách' }
    },
    optB: {
      title: 'Thu phí tác quyền ảnh',
      desc: 'Nhận nóng +45s thu nhập (-0.05★)',
      rewardSec: 45,
      goodwillDelta: -0.04
    }
  },
  {
    id: 'pr_street_livestream',
    group: 'pr',
    contactId: 'bunny',
    message: 'Trời đẹp quá, Thỏ xin mở góc livestream săn sale ngay trước cổng siêu thị, Sếp tặng voucher nhỏ nhé?',
    optA: {
      title: 'Tặng voucher cho fan',
      desc: '+60% lưu lượng khách (2.5p) + 0.12★',
      costSec: 15,
      goodwillDelta: 0.07,
      buff: { kind: 'trafficBoost', mult: 1.6, durSec: 150, label: 'Livestream Săn Sale: +60% Khách' }
    },
    optB: {
      title: 'Thu phí thuê góc cổng',
      desc: 'Nhận ngay +42s thu nhập (-0.05★)',
      rewardSec: 42,
      goodwillDelta: -0.04
    }
  },
  {
    id: 'pr_photo_booth',
    group: 'pr',
    contactId: 'bunny',
    message: 'Mọi người mê cổng tai mèo Mochi quá trời! Dựng thêm góc check-in pastel cho khách chụp ảnh nhé Sếp?',
    optA: {
      title: 'Dựng góc check-in!',
      desc: '+60% khách (2.5p) + 0.15★',
      costSec: 16,
      goodwillDelta: 0.09,
      buff: { kind: 'trafficBoost', mult: 1.6, durSec: 150, label: 'Góc Check-in Hot: +60% Khách' }
    },
    optB: {
      title: 'Bán khung ảnh lưu niệm',
      desc: 'Thu nóng +40s thu nhập',
      rewardSec: 40,
      goodwillDelta: 0.01
    }
  },

  // --- NHÓM 3: CHĂM LO NHÂN SỰ (3 kịch bản) ---
  {
    id: 'staff_boba',
    group: 'staff',
    contactId: 'corgi',
    message: 'Báo cáo Sếp! Giờ cao điểm anh em chạy hơi mệt, Sếp cho đặt chầu trà sữa tiếp năng lượng nhé?',
    optA: {
      title: 'Khao cả đội trà sữa!',
      desc: '+45% tốc độ toàn quán (3 phút)',
      costSec: 15,
      goodwillDelta: 0.06,
      buff: { kind: 'speedBoost', mult: 1.45, durSec: 180, label: 'Đội Ngũ Sung Sức: +45% Tốc Độ' }
    },
    optB: {
      title: 'Hô khẩu hiệu động viên',
      desc: 'Miễn phí: +15% tốc độ (90 giây)',
      buff: { kind: 'speedBoost', mult: 1.15, durSec: 90, label: 'Khí Thế Dâng Cao: +15% Tốc Độ' }
    }
  },
  {
    id: 'staff_lofi',
    group: 'staff',
    contactId: 'corgi',
    message: 'Nhân viên đề xuất nâng cấp dàn loa bật nhạc Lo-fi chill để phục vụ khách vui vẻ và nhanh tay hơn ạ!',
    optA: {
      title: 'Bật loa Lo-fi xịn!',
      desc: '+45% tốc độ phục vụ & thu ngân (3p)',
      costSec: 14,
      goodwillDelta: 0.05,
      buff: { kind: 'speedBoost', mult: 1.45, durSec: 180, label: 'Nhạc Lo-fi Chill: +45% Tốc Độ' }
    },
    optB: {
      title: 'Bật radio miễn phí',
      desc: 'Miễn phí: +15% tốc độ (90 giây)',
      buff: { kind: 'speedBoost', mult: 1.15, durSec: 90, label: 'Radio Vui Tai: +15% Tốc Độ' }
    }
  },
  {
    id: 'staff_snack',
    group: 'staff',
    contactId: 'chef',
    message: 'Bếp có mẻ bánh su kem mới ra lò, Sếp cho chia anh em ăn nhẹ giữa ca để tăng tốc phục vụ nhé?',
    optA: {
      title: 'Chia bánh khao cả team',
      desc: '+45% tốc độ toàn siêu thị (3 phút)',
      costSec: 15,
      goodwillDelta: 0.06,
      buff: { kind: 'speedBoost', mult: 1.45, durSec: 180, label: 'Tiệc Bánh Giữa Ca: +45% Tốc Độ' }
    },
    optB: {
      title: 'Khen thưởng bằng lời',
      desc: 'Miễn phí: +15% tốc độ (90 giây)',
      buff: { kind: 'speedBoost', mult: 1.15, durSec: 90, label: 'Tinh Thần Phấn Chấn: +15% Tốc Độ' }
    }
  },

  // --- NHÓM 4: TÌNH HUỐNG THEO THỜI TIẾT (3 kịch bản) ---
  {
    id: 'weather_rain_umbrella',
    group: 'weather',
    contactId: 'corgi',
    reqWeather: 'rain',
    message: 'Trời đang mưa rào Sếp ơi! Mình dựng quầy bán dù gấp trước cổng hay phát dù mượn miễn phí ạ?',
    optA: {
      title: 'Bán dù trước cổng',
      desc: 'Thu tiền nóng ngay (+35s thu nhập)',
      rewardSec: 35
    },
    optB: {
      title: 'Phát dù miễn phí!',
      desc: '+0.20★ Maps & +25% tiền tip (3p)',
      goodwillDelta: 0.11,
      buff: { kind: 'tipBoost', mult: 1.25, durSec: 180, label: 'Ấm Áp Ngày Mưa: +25% Tip' }
    }
  },
  {
    id: 'weather_sunny_drinks',
    group: 'weather',
    contactId: 'chef',
    reqWeather: 'sunny',
    message: 'Nắng đẹp quá Sếp ơi! Mở bàn dùng thử trà trái cây mát lạnh ngoài vỉa hè kéo khách chi tiêu mạnh nhé?',
    optA: {
      title: 'Mở bàn dùng thử mát!',
      desc: '+35% doanh thu toàn quán (2 phút)',
      costSec: 12,
      goodwillDelta: 0.05,
      buff: { kind: 'allProfit', mult: 1.35, durSec: 120, label: 'Trà Mát Mùa Hè: +35% Doanh Thu' }
    },
    optB: {
      title: 'Tiết kiệm đá lạnh',
      desc: 'Nhận nhẹ +12s thu nhập',
      rewardSec: 12
    }
  },
  {
    id: 'weather_breeze_sample',
    group: 'weather',
    contactId: 'persian',
    reqWeather: 'breeze',
    message: 'Gió thu se lạnh rất hợp phát mẫu thử hương thơm & bánh ấm ngoài sảnh! Sếp duyệt chương trình nhé?',
    optA: {
      title: 'Chạy chương trình ngay',
      desc: '+35% doanh thu toàn quán (2 phút)',
      costSec: 12,
      goodwillDelta: 0.06,
      buff: { kind: 'allProfit', mult: 1.35, durSec: 120, label: 'Hương Gió Thu: +35% Doanh Thu' }
    },
    optB: {
      title: 'Tập trung bán trong nhà',
      desc: 'Nhận nhẹ +12s thu nhập',
      rewardSec: 12
    }
  },

  // --- NHÓM 5: TIN NHẮN BẤT NGỜ TỪ ĐỐI TÁC CO-OP (3 kịch bản) ---
  {
    id: 'partner_love_coffee',
    group: 'partner',
    contactId: 'partner',
    message: 'Chủ siêu thị chăm chỉ quá đi! Mình gửi ly cà phê yêu thương tiếp sức cho siêu thị của tụi mình nè!',
    optA: {
      title: 'Nhận Buff Tình Yêu',
      desc: 'x2.0 doanh thu toàn siêu thị (2 phút)',
      goodwillDelta: 0.06,
      buff: { kind: 'allProfit', mult: 2.0, durSec: 120, label: 'Buff Tình Yêu: x2.0 Doanh Thu' }
    },
    optB: {
      title: 'Mở Hộp Quà Tiếp Tế',
      desc: '+30s tiền nóng + 25% rơi +1 Rương Gỗ!',
      rewardSec: 30,
      chestChance: 0.25
    }
  },
  {
    id: 'partner_mochi_cheer',
    group: 'partner',
    contactId: 'partner',
    message: 'Bé Mochi ở nhà vừa nhắn cổ vũ chủ bán đắt hàng! Chọn ngay một món quà tiếp sức nhé!',
    optA: {
      title: 'Nhận Buff Tình Yêu',
      desc: 'x2.0 doanh thu toàn siêu thị (2 phút)',
      goodwillDelta: 0.06,
      buff: { kind: 'allProfit', mult: 2.0, durSec: 120, label: 'Cổ Vũ Từ Nhà Chung: x2.0 Tiền' }
    },
    optB: {
      title: 'Mở Hộp Quà Tiếp Tế',
      desc: '+30s tiền nóng + 25% rơi +1 Rương Gỗ!',
      rewardSec: 30,
      chestChance: 0.25
    }
  },
  {
    id: 'partner_date_promise',
    group: 'partner',
    contactId: 'partner',
    message: 'Tối nay xong ca trực siêu thị đi ăn nướng cùng nhau nha! Tiếp thêm động lực làm việc nè!',
    optA: {
      title: 'Bật Buff Tình Yêu',
      desc: 'x2.0 doanh thu toàn siêu thị (2 phút)',
      goodwillDelta: 0.06,
      buff: { kind: 'allProfit', mult: 2.0, durSec: 120, label: 'Hẹn Hò Tối Nay: x2.0 Doanh Thu' }
    },
    optB: {
      title: 'Nhận Hộp Quà Tiếp Tế',
      desc: '+30s tiền nóng + 25% rơi +1 Rương Gỗ!',
      rewardSec: 30,
      chestChance: 0.25
    }
  }
];

export function pickNextDilemma(state, weatherType, partnerName, incomePerMin, nowMs = Date.now()) {
  const perSec = Math.max(2, (incomePerMin || 60) / 60);
  const eligible = MOCHI_DILEMMAS.filter((d) => {
    if (d.reqDept) {
      const deptDef = DEPARTMENTS.find((x) => x.id === d.reqDept);
      if (!deptDef || !state.zones?.[deptDef.zone] || (state.departments?.[d.reqDept]?.level || 0) < 1) {
        return false;
      }
    }
    if (d.reqWeather && d.reqWeather !== weatherType) return false;
    return true;
  });

  const pool = eligible.length > 0 ? eligible : MOCHI_DILEMMAS.filter((d) => !d.reqDept && !d.reqWeather);
  const tpl = pool[Math.floor(Math.random() * pool.length)];
  const contact = CONTACTS_META[tpl.contactId] || CONTACTS_META.corgi;
  const displayName = tpl.contactId === 'partner' ? partnerName || 'Nửa Kia' : contact.name;

  const hydrateOpt = (opt) => ({
    ...opt,
    costCash: opt.costSec ? Math.max(15, Math.round(perSec * opt.costSec)) : 0,
    rewardCash: opt.rewardSec ? Math.max(15, Math.round(perSec * opt.rewardSec)) : 0
  });

  return {
    uid: `dil_${nowMs}_${Math.random().toString(36).slice(2, 5)}`,
    templateId: tpl.id,
    contactId: tpl.contactId,
    contactName: displayName,
    contactRole: contact.role,
    message: tpl.message,
    createdAt: nowMs,
    expiresAt: nowMs + DILEMMA_EXPIRE_MS,
    optionA: hydrateOpt(tpl.optA),
    optionB: hydrateOpt(tpl.optB)
  };
}

// =========================================================================
// 2. HỆ THỐNG CHẤM ĐIỂM MOCHI MAPS (1.0★ -> 5.0★ & BUFF DOANH THU VĨNH VIỄN)
// =========================================================================
export function getMapsRatingTier(rating = 4.0) {
  if (rating >= 4.7) {
    return {
      id: 'five_star',
      title: 'Siêu Thị 5 Sao Đẳng Cấp',
      profitMult: 1.45,
      bonusLabel: '+45% Doanh thu & x2 Xe Limo VIP',
      vipRateMult: 2,
      bg: '#FEF08A',
      text: '#854D0E'
    };
  }
  if (rating >= 4.2) {
    return {
      id: 'favorite',
      title: 'Điểm Đến Yêu Thích',
      profitMult: 1.25,
      bonusLabel: '+25% Doanh thu toàn siêu thị',
      vipRateMult: 1,
      bg: '#DCFCE7',
      text: '#166534'
    };
  }
  if (rating >= 3.5) {
    return {
      id: 'local',
      title: 'Quán Quen Khu Phố',
      profitMult: 1.1,
      bonusLabel: '+10% Doanh thu toàn siêu thị',
      vipRateMult: 1,
      bg: '#E0F2FE',
      text: '#075985'
    };
  }
  return {
    id: 'opening',
    title: 'Mới Khai Trương',
    profitMult: 1.0,
    bonusLabel: 'Đạt 3.5★ để mở khóa +10% doanh thu',
    vipRateMult: 1,
    bg: '#F3ECE2',
    text: '#5C4735'
  };
}

export function computeMapsBreakdown(state, { cleanliness = 100, checkoutCongested = false } = {}) {
  const cleanScore = Math.max(0.2, Math.min(1, cleanliness / 100));
  const checkoutScore = checkoutCongested ? 0.55 : 0.96;

  const unlockedCount = DEPARTMENTS.filter(
    (d) => state.zones?.[d.zone] && (state.departments?.[d.id]?.level || 0) >= 1
  ).length;
  const equippedCount = ['hat', 'outfit', 'tool'].filter((k) => state.bossGear?.equipped?.[k]).length;
  const varietyScore = Math.min(1, 0.45 + unlockedCount * 0.08 + equippedCount * 0.12);

  const goodwillScore = Math.max(0.15, Math.min(1, state.phone?.goodwill ?? 0.45));

  // Tổng hợp điểm mục tiêu (1.0★ -> 5.0★)
  const weighted =
    cleanScore * 0.28 + checkoutScore * 0.24 + varietyScore * 0.22 + goodwillScore * 0.26;
  const targetRating = Number(Math.max(1.0, Math.min(5.0, 1.5 + weighted * 3.5)).toFixed(1));
  const tier = getMapsRatingTier(targetRating);

  return {
    rating: targetRating,
    cleanPct: Math.round(cleanScore * 100),
    checkoutPct: Math.round(checkoutScore * 100),
    varietyPct: Math.round(varietyScore * 100),
    goodwillPct: Math.round(goodwillScore * 100),
    tier
  };
}

// =========================================================================
// 3. SINH REVIEW NGỮ CẢNH THÔNG MINH + AI REVIEW AN TOÀN QUOTA
// =========================================================================
const REVIEWER_NAMES = [
  'Thỏ Bông',
  'Mèo Mướp',
  'Corgi Béo',
  'Shiba Vàng',
  'Gấu Trúc Nhỏ',
  'Cáo Đỏ',
  'Sóc Nâu',
  'Capybara Chill',
  'Vịt Trắng'
];

const QUICK_REPLIES = [
  ['Cảm ơn khách iu!', 'Sếp Mochi cảm ơn bạn nhiều lắm! Hẹn sớm gặp lại nhé!'],
  ['Gửi tặng kẹo Mochi!', 'Tặng bạn một viên kẹo Mochi ngọt ngào từ Sếp Mochi nha!']
];

export function generateContextualReview(
  state,
  { weatherType = 'sunny', cleanliness = 100, checkoutCongested = false, thiefCaught = false } = {},
  nowMs = Date.now()
) {
  const author = REVIEWER_NAMES[Math.floor(Math.random() * REVIEWER_NAMES.length)];
  const equipped = state.bossGear?.equipped || {};
  const equippedItems = ['hat', 'outfit', 'tool']
    .map((s) => (equipped[s] ? GEAR_BY_ID[equipped[s]] : null))
    .filter(Boolean);
  const fancyGear = equippedItems.find(
    (it) => it.rarity === 'rare' || it.rarity === 'epic' || it.rarity === 'legendary'
  );

  let stars = 5;
  let text = '';
  let tag = 'Trải nghiệm';

  if (thiefCaught) {
    stars = 5;
    tag = 'An ninh 5★';
    text = 'Trời ơi vừa thấy chú Bảo Vệ tóm gọn tên trộm Gấu Trúc cực ngầu! Đi siêu thị ở đây an tâm tuyệt đối!';
  } else if (cleanliness < 60) {
    stars = 3;
    tag = 'Góp ý vệ sinh';
    text = 'Đồ ăn ngon lắm nhưng sàn hơi có vài mẩu rác nè Sếp ơi, thuê thêm Lao công quét là 5 sao liền!';
  } else if (checkoutCongested) {
    stars = 3;
    tag = 'Góp ý thu ngân';
    text = 'Khách đông vui quá mà xếp hàng tính tiền hơi lâu xíu, Sếp mở thêm làn thu ngân nha!';
  } else if (fancyGear && Math.random() < 0.45) {
    stars = 5;
    tag = 'Fan Sếp Mochi';
    text = `Sếp Mochi đeo ${fancyGear.name} đi tuần tra nhìn oách xà lách luôn! Phục vụ nhanh như chớp!`;
  } else if (weatherType === 'rain') {
    stars = 5;
    tag = 'Ngày mưa ấm';
    text = 'Trời mưa bung ô đi dạo qua cổng kính vào siêu thị mua bánh nóng thích mê, phục vụ cực chu đáo!';
  } else if (weatherType === 'rainbow') {
    stars = 5;
    tag = 'Cầu vồng rực rỡ';
    text = 'Cầu vồng mọc ngay trên mái siêu thị Mochi đẹp xỉu! Mua sắm mà cứ ngỡ đang đi công viên cổ tích!';
  } else if (weatherType === 'breeze') {
    stars = 5;
    tag = 'Gió thu dễ chịu';
    text = 'Gió thu lá bay lãng mạn ghê, lối đi rộng rãi sạch bóng, chắc chắn sẽ quay lại mỗi ngày!';
  } else {
    stars = Math.random() < 0.8 ? 5 : 4;
    tag = 'Khách quen';
    text =
      stars === 5
        ? 'Bánh ngọt thơm phức, nhân viên mèo dễ thương xỉu! Xứng đáng 5 sao trên Mochi Maps!'
        : 'Siêu thị thoáng mát, bãi xe gọn gàng lắm, mong Sếp sớm mở thêm nhiều quầy mới nha!';
  }

  return {
    id: `rev_${nowMs}_${Math.random().toString(36).slice(2, 5)}`,
    author,
    stars,
    tag,
    text,
    replied: false,
    replyText: '',
    createdAt: nowMs,
    replies: QUICK_REPLIES
  };
}

// Tạo dữ liệu preview tức thì khi mở URL ?phonePreview=1
export function buildPreviewPhoneState(state, weatherType, partnerName, incomePerMin, nowMs = Date.now()) {
  const base = normalizePhoneState(state.phone);
  return {
    ...base,
    pendingDilemma: pickNextDilemma(state, weatherType, partnerName, incomePerMin, nowMs),
    recentReviews: [
      generateContextualReview(state, { weatherType, cleanliness: 100 }, nowMs),
      generateContextualReview(state, { weatherType: 'rain', cleanliness: 100 }, nowMs - 15000),
      generateContextualReview(state, { weatherType: 'rainbow', cleanliness: 100 }, nowMs - 30000)
    ]
  };
}

// Nút tùy chọn "Xin 1 Review Từ AI" (dùng Gemini key sẵn có + model rotation, fallback mượt nếu offline/hết quota!)
const SPECIAL_LOCAL_REVIEWS = [
  'Bãi đỗ xe thẳng tắp như kẻ chỉ, Sếp Mochi chạy tuần tra nhanh hơn cả xe thể thao! 10 điểm không có nhưng!',
  'Vừa bước qua cổng tai mèo là nghe mùi bánh nướng thơm lừng cả con phố, ví tiền tự động mở luôn!',
  'Đài phun nước ngoài sảnh mát rượi, nhân viên thu ngân bấm máy tít tít chuyên nghiệp hết nấc!'
];

export async function requestAiCustomerReview(state, { weatherType = 'sunny', cleanliness = 100 } = {}) {
  const nowMs = Date.now();
  const branch = BRANCHES[state.branchIndex || 0] || BRANCHES[0];
  const wMeta = WEATHER_META[weatherType] || WEATHER_META.sunny;
  const eq = state.bossGear?.equipped || {};
  const gearNames = ['hat', 'outfit', 'tool']
    .map((s) => (eq[s] ? GEAR_BY_ID[eq[s]]?.name : null))
    .filter(Boolean)
    .join(', ');

  let apiKey = '';
  try {
    apiKey = localStorage.getItem('mochi_gemini_api_key_v1') || import.meta.env.VITE_GEMINI_API_KEY || '';
  } catch {
    apiKey = '';
  }

  if (apiKey) {
    const prompt = `Viết 1 câu review hài hước, đáng yêu (tối đa 28 từ, tiếng Việt, không dùng emoji) của khách hàng trên Mochi Maps về siêu thị "${branch.name}", trời đang "${wMeta.name}", độ sạch ${cleanliness}%, Sếp Mochi mặc: ${gearNames || 'đồ mặc định'}.`;
    for (const model of AI_MODEL_CHAIN.slice(0, 3)) {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: ctrl.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { maxOutputTokens: 90, temperature: 0.9 }
            })
          }
        );
        clearTimeout(tid);
        if (!res.ok) continue;
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (rawText && rawText.length >= 10) {
          return {
            id: `rev_ai_${nowMs}`,
            author: 'Khách VIP AI',
            stars: cleanliness >= 65 ? 5 : 4,
            tag: 'Review AI Độc Quyền',
            text: rawText.replace(/^["']|["']$/g, ''),
            replied: false,
            replyText: '',
            createdAt: nowMs,
            replies: QUICK_REPLIES
          };
        }
      } catch {
        // Thử model tiếp theo hoặc fallback nội bộ
      }
    }
  }

  // Fallback mượt sang kho câu đặc biệt nội bộ (không bao giờ báo lỗi!)
  const fallbackText =
    SPECIAL_LOCAL_REVIEWS[Math.floor(Math.random() * SPECIAL_LOCAL_REVIEWS.length)];
  return {
    id: `rev_sp_${nowMs}`,
    author: 'Thực Khách Sành Điệu',
    stars: 5,
    tag: 'Review Đặc Biệt',
    text: fallbackText,
    replied: false,
    replyText: '',
    createdAt: nowMs,
    replies: QUICK_REPLIES
  };
}
