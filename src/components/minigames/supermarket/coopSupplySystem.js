// Hệ thống "Ký Gửi Pate Nhà Làm (Bếp ↔ Siêu Thị)" & "Hộp Quà Tiếp Tế Cặp Đôi" (Phase 4)
// - Quầy Pate Đặc Sản: 1 mẻ bếp = 3 hũ (tối đa 12 hũ), giá bán x12 (Thường) / x15 (Pate 3⭐), rơi +2/+4 Xu Nhà Chung (trần 45 Xu/ngày/phòng)
// - Hộp Quà Tiếp Tế Cặp Đôi (Partner Drop): 3 gói/ngày (gói 1 miễn phí, hồi chiêu 60 phút), đặt ngay quảng trường trước cổng!

export const MAX_PATE_JARS = 12;
export const JARS_PER_CONSIGN = 3;
export const DAILY_PATE_COIN_CAP = 45;
export const MAX_DAILY_PARTNER_DROPS = 3;
export const PARTNER_DROP_COOLDOWN_MS = 60 * 60 * 1000; // 60 phút

export const PARTNER_DROP_PACKS = [
  {
    id: 'pack_coffee',
    name: 'Ly Cà Phê Tăng Lực',
    shortName: 'Cà Phê x3',
    bg: '#FFEDD5',
    border: '#EA580C',
    rewardDesc: 'x3.0 doanh thu toàn siêu thị (4 phút) + 30% tốc độ nhân viên',
    buff: {
      kind: 'coffeeRush',
      label: 'Cà Phê Cặp Đôi: x3.0 Tiền & +30% Tốc Độ',
      profitMult: 3.0,
      speedMult: 1.3,
      durSec: 240
    }
  },
  {
    id: 'pack_pastry',
    name: 'Hộp Bánh Ngọt Tri Ân',
    shortName: 'Bánh + Rương',
    bg: '#FEF3C7',
    border: '#D97706',
    rewardDesc: '+3 phút tiền mặt nóng & +1 Rương Gỗ cho Sếp Mochi!',
    cashMinutes: 3,
    woodChests: 1
  },
  {
    id: 'pack_basket',
    name: 'Giỏ Nguyên Liệu Bếp Chung',
    shortName: 'Giỏ Bếp x2',
    bg: '#DCFCE7',
    border: '#16A34A',
    rewardDesc: '+2 Nguyên liệu tươi vào Tủ Lạnh Bếp & x2.0 doanh thu (3 phút)',
    fridgeIngredients: 2,
    buff: {
      kind: 'basketWarmth',
      label: 'Giỏ Bếp Yêu Thương: x2.0 Doanh Thu',
      profitMult: 2.0,
      speedMult: 1.0,
      durSec: 180
    }
  }
];

export const DROP_PACK_BY_ID = Object.fromEntries(PARTNER_DROP_PACKS.map((p) => [p.id, p]));

export const QUICK_DROP_MESSAGES = [
  'Uống ly cà phê rồi bán tiếp nha~',
  'Để hộp quà trước cổng siêu thị nè!',
  'Cố lên sếp nhỏ ơi!',
  'Gửi thêm đồ bếp tối nấu Pate nhé!'
];

export function getSupplyPreviewFlag() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('supplyPreview') === '1';
  } catch {
    return false;
  }
}

export function createInitialCoopSupply(todayStr = '') {
  return {
    pateStand: {
      jars: 0,
      premiumJars: 0,
      dishName: 'Pate Mochi Nhà Làm',
      consignedBy: '',
      totalSold: 0,
      dailyCoins: { date: todayStr, earned: 0 }
    },
    partnerDrop: null, // { id, packId, fromName, fromRole, message, sentAt, claimed: false }
    partnerBuff: null, // { kind, label, profitMult, speedMult, expiresAt }
    sendHistory: { date: todayStr, count: 0, lastSentAt: 0 }
  };
}

export function normalizeCoopSupply(raw, todayStr = '') {
  const base = createInitialCoopSupply(todayStr);
  if (!raw || typeof raw !== 'object') return base;

  const ps = raw.pateStand || {};
  const jars = Math.max(0, Math.min(MAX_PATE_JARS, Math.floor(Number(ps.jars || 0))));
  const premiumJars = Math.max(0, Math.min(jars, Math.floor(Number(ps.premiumJars || 0))));
  const dailyCoins =
    ps.dailyCoins?.date === todayStr
      ? { date: todayStr, earned: Math.max(0, Math.floor(Number(ps.dailyCoins.earned || 0))) }
      : { date: todayStr, earned: 0 };

  const sh = raw.sendHistory || {};
  const sendHistory =
    sh.date === todayStr
      ? {
          date: todayStr,
          count: Math.max(0, Math.min(MAX_DAILY_PARTNER_DROPS, Number(sh.count || 0))),
          lastSentAt: Number(sh.lastSentAt || 0)
        }
      : { date: todayStr, count: 0, lastSentAt: Number(sh.lastSentAt || 0) };

  return {
    pateStand: {
      jars,
      premiumJars,
      dishName: ps.dishName || base.pateStand.dishName,
      consignedBy: ps.consignedBy || '',
      totalSold: Math.max(0, Math.floor(Number(ps.totalSold || 0))),
      dailyCoins
    },
    partnerDrop: raw.partnerDrop && raw.partnerDrop.id ? raw.partnerDrop : null,
    partnerBuff:
      raw.partnerBuff && Number(raw.partnerBuff.expiresAt || 0) > 0 ? raw.partnerBuff : null,
    sendHistory
  };
}

// Dữ liệu kiểm thử tức thì khi mở URL ?supplyPreview=1 (5 hũ Pate 3⭐ + 1 Hộp Quà chưa mở trước cổng!)
export function buildPreviewCoopSupply(todayStr, partnerName = 'Nửa Kia', nowMs = Date.now()) {
  const base = createInitialCoopSupply(todayStr);
  return {
    ...base,
    pateStand: {
      ...base.pateStand,
      jars: 5,
      premiumJars: 5,
      dishName: 'Pate Cá Hồi Hoàng Gia 3⭐',
      consignedBy: partnerName
    },
    partnerDrop: {
      id: `drop_preview_${nowMs}`,
      packId: 'pack_coffee',
      fromName: partnerName,
      fromRole: 'preview',
      message: 'Uống ly cà phê rồi bán tiếp nha~',
      sentAt: nowMs,
      claimed: false
    }
  };
}

// Chi phí gửi Hộp Quà Tiếp Tế: gói đầu trong ngày MIỄN PHÍ, gói 2-3 tốn nhẹ ~25s thu nhập
export function getPartnerDropSendCost(incomePerMin = 60, sentToday = 0) {
  if (sentToday <= 0) return 0;
  return Math.max(25, Math.round((incomePerMin / 60) * 25));
}
