// Dữ liệu & công thức hệ thống "Sếp Mochi Tuần Tra" & "Rương Trang Bị 3 Ô"
// 15 món trang bị (5 Mũ, 5 Trang phục, 5 Dụng cụ) • 4 bậc hiếm • Lv.1 -> Lv.20 (+12%/cấp)
// Giữ vĩnh viễn 100% xuyên suốt 6 Chi nhánh!

export const MAX_GEAR_LEVEL = 20;
export const MAX_DAILY_WOOD_CHEST_BUY = 2;

export const RARITY_META = {
  common: {
    id: 'common',
    label: 'Thường',
    bg: '#FAF3E6',
    border: '#B59E84',
    badgeBg: '#E6D5BE',
    text: '#5C4735',
    glow: 'rgba(196, 172, 140, 0.45)',
    shards: 6
  },
  rare: {
    id: 'rare',
    label: 'Hiếm',
    bg: '#E8F6FE',
    border: '#38BDF8',
    badgeBg: '#BAE6FD',
    text: '#0369A1',
    glow: 'rgba(56, 189, 248, 0.5)',
    shards: 15
  },
  epic: {
    id: 'epic',
    label: 'Sử Thi',
    bg: '#F5ECFF',
    border: '#A855F7',
    badgeBg: '#E9D5FF',
    text: '#6B21A8',
    glow: 'rgba(168, 85, 247, 0.55)',
    shards: 35
  },
  legendary: {
    id: 'legendary',
    label: 'Truyền Thuyết',
    bg: '#FFF8DB',
    border: '#EAB308',
    badgeBg: '#FDE047',
    text: '#854D0E',
    glow: 'rgba(234, 179, 8, 0.72)',
    shards: 90
  }
};

export const GEAR_SLOTS = [
  { id: 'hat', label: 'Mũ' },
  { id: 'outfit', label: 'Áo' },
  { id: 'tool', label: 'Dụng cụ' }
];

// 15 Món Trang Bị chuẩn 3 ô (Mũ - Trang phục - Dụng cụ)
export const BOSS_GEAR_ITEMS = [
  // ======================== 5 MŨ (HAT) ========================
  {
    id: 'hat_visor',
    slot: 'hat',
    rarity: 'common',
    name: 'Mũ Lưỡi Trai Xanh',
    stats: { perfectChance: 0.08, allProfit: 0.15 }
  },
  {
    id: 'hat_chef',
    slot: 'hat',
    rarity: 'rare',
    name: 'Mũ Bếp Trưởng Mochi',
    stats: { perfectChance: 0.16, allProfit: 0.35 }
  },
  {
    id: 'hat_beret',
    slot: 'hat',
    rarity: 'rare',
    name: 'Mũ Nồi Họa Sĩ Kem',
    stats: { perfectChance: 0.12, instantChance: 0.10, allProfit: 0.30 }
  },
  {
    id: 'hat_captain',
    slot: 'hat',
    rarity: 'epic',
    name: 'Mũ Thuyền Trưởng Thương Cảng',
    stats: { perfectChance: 0.28, allProfit: 0.65, teamSpeed: 0.12 }
  },
  {
    id: 'hat_crown',
    slot: 'hat',
    rarity: 'legendary',
    name: 'Vương Miện Đế Chế Mochi',
    teamPerfect: true, // Áp dụng Perfect x6 cho CẢ nhân viên!
    stats: { perfectChance: 0.45, allProfit: 1.20 }
  },

  // ======================== 5 TRANG PHỤC (OUTFIT) ========================
  {
    id: 'outfit_apron',
    slot: 'outfit',
    rarity: 'common',
    name: 'Tạp Dề Vải Bố',
    stats: { bossSpeed: 0.15, instantChance: 0.10 }
  },
  {
    id: 'outfit_barista',
    slot: 'outfit',
    rarity: 'rare',
    name: 'Đồng Phục Barista Mint',
    stats: { bossSpeed: 0.25, instantChance: 0.22 }
  },
  {
    id: 'outfit_suit',
    slot: 'outfit',
    rarity: 'rare',
    name: 'Áo Vest Quản Lý Navy',
    stats: { teamSpeed: 0.20, allProfit: 0.25 }
  },
  {
    id: 'outfit_kimono',
    slot: 'outfit',
    rarity: 'epic',
    name: 'Happi Lễ Hội Tokyo',
    stats: { teamSpeed: 0.35, instantChance: 0.35 }
  },
  {
    id: 'outfit_royal',
    slot: 'outfit',
    rarity: 'legendary',
    name: 'Áo Choàng Tỷ Phú Hoàng Kim',
    teamInstant: true, // Áp dụng Tức Thì cho CẢ nhân viên!
    stats: { teamSpeed: 0.50, instantChance: 0.50 }
  },

  // ======================== 5 DỤNG CỤ CẦM TAY (TOOL) ========================
  {
    id: 'tool_whisk',
    slot: 'tool',
    rarity: 'common',
    name: 'Phới Lồng Làm Bánh',
    stats: { instantChance: 0.12, allProfit: 0.15 }
  },
  {
    id: 'tool_scanner',
    slot: 'tool',
    rarity: 'rare',
    name: 'Máy Quét Mã Laser',
    stats: { instantChance: 0.25, checkoutSpeed: 0.20 }
  },
  {
    id: 'tool_clipboard',
    slot: 'tool',
    rarity: 'rare',
    name: 'Bảng Kẹp KPI Vàng',
    stats: { perfectChance: 0.18, allProfit: 0.40 }
  },
  {
    id: 'tool_bell',
    slot: 'tool',
    rarity: 'epic',
    name: 'Chuông Vàng Gọi Khách VIP',
    stats: { perfectChance: 0.30, instantChance: 0.35, tipBonus: 0.15 }
  },
  {
    id: 'tool_scepter',
    slot: 'tool',
    rarity: 'legendary',
    name: 'Quyền Trượng Cá Hồi Kim Cương',
    stats: { perfectChance: 0.40, instantChance: 0.45, allProfit: 1.50 }
  }
];

export const GEAR_BY_ID = Object.fromEntries(BOSS_GEAR_ITEMS.map((item) => [item.id, item]));

export function createInitialBossGear(todayStr = '') {
  return {
    equipped: { hat: null, outfit: null, tool: null },
    unlocked: {},
    shards: 0,
    chests: { wood: 1, gold: 0 }, // Tặng sẵn 1 Rương Gỗ miễn phí cho lần đầu trải nghiệm!
    dailyBuy: { date: todayStr, count: 0 }
  };
}

export function normalizeBossGear(raw, todayStr = '') {
  const base = createInitialBossGear(todayStr);
  if (!raw || typeof raw !== 'object') return base;

  const unlocked = {};
  if (raw.unlocked && typeof raw.unlocked === 'object') {
    Object.entries(raw.unlocked).forEach(([id, lv]) => {
      if (GEAR_BY_ID[id]) {
        unlocked[id] = Math.max(1, Math.min(MAX_GEAR_LEVEL, Number(lv) || 1));
      }
    });
  }

  const eq = raw.equipped || {};
  const equipped = {
    hat: eq.hat && unlocked[eq.hat] ? eq.hat : null,
    outfit: eq.outfit && unlocked[eq.outfit] ? eq.outfit : null,
    tool: eq.tool && unlocked[eq.tool] ? eq.tool : null
  };

  const dailyBuy =
    raw.dailyBuy?.date === todayStr
      ? { date: todayStr, count: Math.max(0, Math.min(MAX_DAILY_WOOD_CHEST_BUY, Number(raw.dailyBuy.count || 0))) }
      : { date: todayStr, count: 0 };

  return {
    equipped,
    unlocked,
    shards: Math.max(0, Math.floor(Number(raw.shards || 0))),
    chests: {
      wood: Math.max(0, Math.floor(Number(raw.chests?.wood ?? 0))),
      gold: Math.max(0, Math.floor(Number(raw.chests?.gold ?? 0)))
    },
    dailyBuy
  };
}

// Hệ số theo cấp trang bị: Lv.1 = 1.0, mỗi cấp tiếp theo tăng +12%
export function getGearLevelMult(level = 1) {
  return 1 + Math.max(0, (level || 1) - 1) * 0.12;
}

export function getScaledItemStats(item, level = 1) {
  if (!item) return {};
  const mult = getGearLevelMult(level);
  const out = {};
  Object.entries(item.stats || {}).forEach(([k, v]) => {
    out[k] = Number((v * mult).toFixed(4));
  });
  return out;
}

// Tổng hợp chỉ số thực chiến từ 3 ô trang bị đang mặc
export function computeBossGearStats(bossGear) {
  const totals = {
    allProfit: 0,
    perfectChance: 0,
    instantChance: 0,
    bossSpeed: 0,
    teamSpeed: 0,
    checkoutSpeed: 0,
    tipBonus: 0,
    teamPerfect: false,
    teamInstant: false
  };
  if (!bossGear?.equipped) return totals;

  ['hat', 'outfit', 'tool'].forEach((slot) => {
    const id = bossGear.equipped[slot];
    if (!id) return;
    const item = GEAR_BY_ID[id];
    const lv = bossGear.unlocked?.[id] || 0;
    if (!item || lv <= 0) return;

    const scaled = getScaledItemStats(item, lv);
    Object.entries(scaled).forEach(([k, v]) => {
      if (typeof totals[k] === 'number') totals[k] += v;
    });
    if (item.teamPerfect) totals.teamPerfect = true;
    if (item.teamInstant) totals.teamInstant = true;
  });

  // Kẹp xác suất hợp lý tối đa 95%
  totals.perfectChance = Math.min(0.95, totals.perfectChance);
  totals.instantChance = Math.min(0.95, totals.instantChance);
  return totals;
}

// Chi phí nâng cấp món đồ từ level -> level + 1 (Mảnh Bản Vẽ + Tiền Siêu Thị tăng chiều sâu Hardcore)
export function getGearUpgradeCost(item, curLevel, branchIndex = 0) {
  if (!item || curLevel >= MAX_GEAR_LEVEL) return { shards: 0, cash: 0, isMax: true };
  const rarityMult =
    item.rarity === 'legendary' ? 2.5 : item.rarity === 'epic' ? 1.75 : item.rarity === 'rare' ? 1.3 : 1;
  const shards = Math.round((10 + (curLevel - 1) * 8) * rarityMult);
  const cash = Math.round(150 * Math.pow(1.48, curLevel - 1) * rarityMult * Math.pow(2.2, branchIndex));
  return { shards, cash, isMax: false };
}

// Giá mua Rương Gỗ hàng ngày (tối đa 2 rương/ngày, tỉ lệ theo thu nhập/phút hiện tại)
export function getDailyWoodChestCost(incomePerMin = 60, boughtToday = 0) {
  const base = Math.max(350, Math.round(incomePerMin * 4.5));
  return boughtToday === 0 ? base : Math.round(base * 1.8);
}

const EMPTY_CHEST_QUIPS = [
  'Hụt rồi! Trong rương chỉ có mỗi chú nhện con đang dệt tơ...',
  'Rương rỗng tuếch, chúc Sếp Mochi may mắn lần sau nha!',
  'Ối! Chỉ còn một khúc xương cá khô nằm lăn lóc đáy rương!',
  'Mở nắp ra toàn bụi bay — hôm nay thần may mắn đi vắng rồi!'
];

// Tỉ lệ mở Rương Hardcore (có Rương Rỗng 0 đồ!):
// - Rương Gỗ: 35% Rỗng | 45% Thường | 16% Hiếm | 3.5% Sử Thi | 0.5% Truyền Thuyết
// - Rương Vàng: 15% Rỗng | 35% Thường | 33% Hiếm | 13% Sử Thi | 4% Truyền Thuyết
export function rollChestDrop(chestType = 'wood') {
  const r = Math.random();
  let rarity = 'common';
  if (chestType === 'gold') {
    if (r < 0.15) {
      return {
        empty: true,
        chestType: 'gold',
        emptyMessage: EMPTY_CHEST_QUIPS[Math.floor(Math.random() * EMPTY_CHEST_QUIPS.length)]
      };
    }
    if (r < 0.50) rarity = 'common';
    else if (r < 0.83) rarity = 'rare';
    else if (r < 0.96) rarity = 'epic';
    else rarity = 'legendary';
  } else {
    if (r < 0.35) {
      return {
        empty: true,
        chestType: 'wood',
        emptyMessage: EMPTY_CHEST_QUIPS[Math.floor(Math.random() * EMPTY_CHEST_QUIPS.length)]
      };
    }
    if (r < 0.80) rarity = 'common';
    else if (r < 0.96) rarity = 'rare';
    else if (r < 0.995) rarity = 'epic';
    else rarity = 'legendary';
  }

  const pool = BOSS_GEAR_ITEMS.filter((i) => i.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)] || BOSS_GEAR_ITEMS[0];
}

// Mô tả ngắn gọn từng chỉ số món đồ để hiển thị đẹp trong UI
export function formatGearStatLines(item, level = 1) {
  const s = getScaledItemStats(item, level);
  const lines = [];
  if (s.allProfit) lines.push(`+${Math.round(s.allProfit * 100)}% Lợi nhuận`);
  if (s.perfectChance) {
    lines.push(
      `+${Math.round(s.perfectChance * 100)}% Hoàn hảo x6${item.teamPerfect ? ' (Toàn đội)' : ''}`
    );
  }
  if (s.instantChance) {
    lines.push(
      `+${Math.round(s.instantChance * 100)}% Tức thì${item.teamInstant ? ' (Toàn đội)' : ''}`
    );
  }
  if (s.teamSpeed) lines.push(`+${Math.round(s.teamSpeed * 100)}% Tốc độ toàn quán`);
  if (s.bossSpeed) lines.push(`+${Math.round(s.bossSpeed * 100)}% Tốc độ Sếp`);
  if (s.checkoutSpeed) lines.push(`+${Math.round(s.checkoutSpeed * 100)}% Tốc độ thu ngân`);
  if (s.tipBonus) lines.push(`+${Math.round(s.tipBonus * 100)}% Tiền Tip`);
  return lines;
}
