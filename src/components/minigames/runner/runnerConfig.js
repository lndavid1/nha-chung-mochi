// Cấu hình Đại Tu Toàn Diện "Tôm Chạy Phố" (5 Cung Đường 2D • 6 Ván Trượt • 4 Nâng Cấp • x1->x20 • Co-op Đề Thi Ngày & Tiếp Sức Tuần)

export const MOCHI_LETTERS = ['M', 'O', 'C', 'H', 'I'];
export const MAX_SCORE_MULTIPLIER = 20;
export const MAX_UPGRADE_LEVEL = 8;
export const REVIVE_FISH_COST = 150;
export const BOARD_DURATION_SEC = 15;
export const BOARD_COOLDOWN_SEC = 25;
export const MAX_DAILY_BOSS_CROSS_BAGS = 3;

// Giờ Việt Nam UTC+7 (0 đồng server, đồng bộ tuyệt đối 2 máy)
export function getVnDateObj(now = Date.now()) {
  const vnMs = now + 7 * 3600 * 1000;
  return new Date(vnMs);
}

export function getVnDateKey(now = Date.now()) {
  const d = getVnDateObj(now);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getVnWeekKey(now = Date.now()) {
  const d = getVnDateObj(now);
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((target - yearStart) / 86400000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getRunnerPreviewParam() {
  if (typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get('runnerPreview');
  } catch {
    return null;
  }
}

// =========================================================================
// 1. 5 CUNG ĐƯỜNG CHUYỂN CẢNH ĐỘNG 2D VECTOR
// =========================================================================
export const RUNNER_ZONES = [
  {
    id: 'cozy_street',
    index: 0,
    minDist: 0,
    name: 'Khu Phố Ấm Áp',
    subtitle: 'Nắng kem trong trẻo',
    scoreMult: 1,
    skyTop: '#BDE6F7',
    skyMid: '#FFEEDB',
    skyBot: '#FFF8EC',
    groundBg: '#D8ECC2',
    roadFill: '#7D746D',
    roadEdge: '#FFF4E6',
    stripe: '#FFE082',
    curb: '#E9DCCB',
    gateColor: '#FF9B71',
    accent: '#FF9B71'
  },
  {
    id: 'night_market',
    index: 1,
    minDist: 600,
    name: 'Chợ Đêm Ẩm Thực',
    subtitle: 'Đèn lồng hoàng hôn',
    scoreMult: 1,
    skyTop: '#5B2C6F',
    skyMid: '#C0392B',
    skyBot: '#F39C12',
    groundBg: '#5C3A2E',
    roadFill: '#524948',
    roadEdge: '#FDE68A',
    stripe: '#F59E0B',
    curb: '#D97706',
    gateColor: '#EF4444',
    accent: '#F59E0B'
  },
  {
    id: 'tokyo_neon',
    index: 2,
    minDist: 1400,
    name: 'Phố Đêm Tokyo',
    subtitle: 'Ray tàu điện Neon',
    scoreMult: 1,
    skyTop: '#0F172A',
    skyMid: '#312E81',
    skyBot: '#6D28D9',
    groundBg: '#1E1B4B',
    roadFill: '#334155',
    roadEdge: '#38BDF8',
    stripe: '#F472B6',
    curb: '#475569',
    gateColor: '#EC4899',
    accent: '#38BDF8'
  },
  {
    id: 'island_boulevard',
    index: 3,
    minDist: 2300,
    name: 'Đại Lộ Biển Đảo',
    subtitle: 'Gió bão & Bóng biển',
    scoreMult: 1,
    skyTop: '#38BDF8',
    skyMid: '#7DD3FC',
    skyBot: '#FEF3C7',
    groundBg: '#FDE68A',
    roadFill: '#64748B',
    roadEdge: '#FFFDF9',
    stripe: '#38BDF8',
    curb: '#FBBF24',
    gateColor: '#0EA5E9',
    accent: '#0284C7'
  },
  {
    id: 'golden_skyway',
    index: 4,
    minDist: 3300,
    name: 'Cầu Vượt Hoàng Kim',
    subtitle: 'Cực hạn • Điểm x2!',
    scoreMult: 2,
    skyTop: '#1E3A8A',
    skyMid: '#F59E0B',
    skyBot: '#FEF08A',
    groundBg: '#E0F2FE',
    roadFill: '#92400E',
    roadEdge: '#FACC15',
    stripe: '#FEF08A',
    curb: '#F59E0B',
    gateColor: '#EAB308',
    accent: '#EAB308'
  }
];

export function getZoneForDistance(dist = 0) {
  let found = RUNNER_ZONES[0];
  for (let i = 0; i < RUNNER_ZONES.length; i++) {
    if (dist >= RUNNER_ZONES[i].minDist) found = RUNNER_ZONES[i];
  }
  return found;
}

// =========================================================================
// 2. KHO 6 VÁN TRƯỢT 2D VECTOR (15s Cưỡi, 25s Hồi Chiêu, Đỡ 1 Va Chạm + Sóng Xung Kích)
// =========================================================================
export const RUNNER_BOARDS = [
  {
    id: 'board_wood',
    name: 'Ván Gỗ Mochi',
    price: 0,
    color: '#D97706',
    accent: '#FDE68A',
    perk: 'Đỡ 1 va chạm + Sóng xung kích dọn đường.',
    jumpBonus: 0,
    slowFall: false,
    scoreBonus: 0,
    autoSmashCrates: false,
    sideMagnet: false,
    fullMagnet: false,
    doubleShockScore: false
  },
  {
    id: 'board_salmon',
    name: 'Lướt Sóng Cá Hồi',
    price: 450,
    color: '#FB7185',
    accent: '#FFE4E6',
    perk: '+25% độ cao nhảy — nhảy thẳng lên nóc xe/tàu!',
    jumpBonus: 0.25,
    slowFall: false,
    scoreBonus: 0,
    autoSmashCrates: false,
    sideMagnet: false,
    fullMagnet: false,
    doubleShockScore: false
  },
  {
    id: 'board_cloud',
    name: 'Thảm Bay Mây Trắng',
    price: 950,
    color: '#38BDF8',
    accent: '#F0F9FF',
    perk: 'Rơi chậm lơ lửng trên không, né bẫy đôi cực dễ.',
    jumpBonus: 0.08,
    slowFall: true,
    scoreBonus: 0,
    autoSmashCrates: false,
    sideMagnet: false,
    fullMagnet: false,
    doubleShockScore: false
  },
  {
    id: 'board_neon',
    name: 'Ván Neon Tokyo',
    price: 1600,
    color: '#EC4899',
    accent: '#22D3EE',
    perk: 'Vệt sáng Neon + tăng +25% điểm quãng đường.',
    jumpBonus: 0,
    slowFall: false,
    scoreBonus: 0.25,
    autoSmashCrates: false,
    sideMagnet: false,
    fullMagnet: false,
    doubleShockScore: false
  },
  {
    id: 'board_scooter',
    name: 'Scooter Bếp Nướng',
    price: 2400,
    color: '#F97316',
    accent: '#FEF08A',
    perk: 'Tự húc vỡ Thùng Gỗ + hút Cá Vàng làn kề cạnh.',
    jumpBonus: 0,
    slowFall: false,
    scoreBonus: 0.1,
    autoSmashCrates: true,
    sideMagnet: true,
    fullMagnet: false,
    doubleShockScore: false
  },
  {
    id: 'board_imperial',
    name: 'Hoàng Kim Đế Chế',
    price: 4000,
    color: '#EAB308',
    accent: '#FEF9C3',
    perk: 'Nam Châm 3 làn suốt 15s + Sóng xung kích x2 điểm!',
    jumpBonus: 0.12,
    slowFall: false,
    scoreBonus: 0.2,
    autoSmashCrates: true,
    sideMagnet: true,
    fullMagnet: true,
    doubleShockScore: true
  }
];

export function getBoardById(id) {
  return RUNNER_BOARDS.find((b) => b.id === id) || RUNNER_BOARDS[0];
}

// =========================================================================
// 3. 4 VẬT PHẨM NÂNG CẤP (Lv.1 -> Lv.8 bằng Cá Vàng)
// =========================================================================
export const RUNNER_UPGRADES = [
  {
    id: 'magnet',
    name: 'Nam Châm Cá Vàng',
    minDur: 6,
    maxDur: 16,
    baseCost: 120,
    color: '#EF4444',
    desc: 'Hút toàn bộ Cá Vàng cả 3 làn vào người Tôm.'
  },
  {
    id: 'spring_shoes',
    name: 'Giày Lò Xo',
    minDur: 7,
    maxDur: 17,
    baseCost: 140,
    color: '#22C55E',
    desc: 'Nhảy siêu cao thẳng lên nóc tàu không cần dốc.'
  },
  {
    id: 'jetpack',
    name: 'Balo Phản Lực',
    minDur: 5,
    maxDur: 12,
    baseCost: 200,
    color: '#3B82F6',
    desc: 'Bay vút lên tầng mây ăn dải Cá Vàng an toàn 100%.'
  },
  {
    id: 'double_score',
    name: 'Huy Hiệu x2 Điểm',
    minDur: 7,
    maxDur: 18,
    baseCost: 160,
    color: '#F59E0B',
    desc: 'Nhân đôi toàn bộ điểm số đạt được.'
  }
];

export function getUpgradeDuration(upgId, level = 1) {
  const def = RUNNER_UPGRADES.find((u) => u.id === upgId);
  if (!def) return 6;
  const lv = Math.max(1, Math.min(MAX_UPGRADE_LEVEL, Number(level) || 1));
  const t = (lv - 1) / (MAX_UPGRADE_LEVEL - 1);
  return Number((def.minDur + (def.maxDur - def.minDur) * t).toFixed(1));
}

export function getUpgradeCost(upgId, level = 1) {
  const def = RUNNER_UPGRADES.find((u) => u.id === upgId);
  if (!def || level >= MAX_UPGRADE_LEVEL) return 0;
  return Math.round(def.baseCost * Math.pow(1.65, Math.max(0, level - 1)));
}

// =========================================================================
// 4. CHUỖI NHIỆM VỤ KỸ NĂNG NÂNG HỆ SỐ ĐIỂM (x1 -> x20)
// =========================================================================
const MISSION_TEMPLATES = [
  { id: 'near_miss', label: (t) => `Lách sát nút ${t} lần`, statKey: 'nearMiss', base: 4, step: 2 },
  { id: 'smash_crates', label: (t) => `Đập vỡ ${t} Thùng Gỗ`, statKey: 'cratesSmashed', base: 3, step: 2 },
  { id: 'fast_drop', label: (t) => `Dùng Fast-Drop ${t} lần`, statKey: 'fastDrops', base: 5, step: 2 },
  { id: 'collect_fish', label: (t) => `Nhặt ${t} Cá Vàng`, statKey: 'fishCollected', base: 60, step: 35 },
  { id: 'run_distance', label: (t) => `Chạy tổng ${t}m`, statKey: 'distance', base: 700, step: 400 },
  { id: 'use_board', label: (t) => `Cưỡi Ván Trượt ${t} lần`, statKey: 'boardsUsed', base: 2, step: 1 },
  { id: 'defeat_boss', label: (t) => `Hạ Trộm Gấu Trúc ${t} lần`, statKey: 'bossDefeated', base: 1, step: 1 },
  { id: 'no_coin_sprint', label: (t) => `Chạy ${t}m không nhặt Cá (1 ván)`, statKey: 'bestNoCoinRun', base: 250, step: 60, singleRun: true }
];

export function getActiveMissionsForSet(setIdx = 0) {
  const tier = Math.max(0, Number(setIdx) || 0);
  const picks = [];
  for (let i = 0; i < 3; i++) {
    const tpl = MISSION_TEMPLATES[(tier * 3 + i) % MISSION_TEMPLATES.length];
    const target = tpl.base + Math.floor(tier / 2) * tpl.step;
    picks.push({
      key: `m_${tier}_${i}_${tpl.id}`,
      id: tpl.id,
      statKey: tpl.statKey,
      target,
      singleRun: Boolean(tpl.singleRun),
      title: tpl.label(target)
    });
  }
  return picks;
}

// =========================================================================
// 5. TIẾP SỨC TUẦN CO-OP (WEEKLY RELAY — 3 MỐC THƯỞNG CHÉO)
// =========================================================================
export const WEEKLY_RELAY_MILESTONES = [
  {
    id: 'w1',
    meters: 5000,
    title: 'Mốc 5.000m',
    rewardDesc: '+15 Xu Nhà • +200 Cá Vàng • +1 Vé Gắp Thú',
    roomCoins: 15,
    fishCoins: 200,
    clawTokens: 1,
    woodChests: 0,
    goldChests: 0,
    fridgeItems: 0,
    unlockImperial: false
  },
  {
    id: 'w2',
    meters: 15000,
    title: 'Mốc 15.000m',
    rewardDesc: '+25 Xu Nhà • +1 Rương Gỗ • +2 Nguyên Liệu Bếp',
    roomCoins: 25,
    fishCoins: 0,
    clawTokens: 0,
    woodChests: 1,
    goldChests: 0,
    fridgeItems: 2,
    unlockImperial: false
  },
  {
    id: 'w3',
    meters: 35000,
    title: 'Mốc 35.000m',
    rewardDesc: '+40 Xu Nhà • +1 Rương Vàng • +3 Vé Gắp • Ván Hoàng Kim!',
    roomCoins: 40,
    fishCoins: 800, // Nếu đã sở hữu Ván Hoàng Kim sẽ cộng 800 Cá Vàng
    clawTokens: 3,
    woodChests: 0,
    goldChests: 1,
    fridgeItems: 0,
    unlockImperial: true
  }
];

// =========================================================================
// 6. KHỞI TẠO & MIGRATE DỮ LIỆU FIREBASE AN TOÀN 100%
// =========================================================================
export function createInitialRunnerProgress(now = Date.now()) {
  const today = getVnDateKey(now);
  const week = getVnWeekKey(now);
  return {
    fishCoins: 120,
    ownedBoards: ['board_wood'],
    equippedBoard: 'board_wood',
    upgrades: {
      magnet: 1,
      spring_shoes: 1,
      jetpack: 1,
      double_score: 1
    },
    scoreMultiplier: 1,
    missionSetIdx: 0,
    missionProgress: {},
    freeReviveDate: today,
    freeReviveUsed: false,
    bossCrossDate: today,
    bossCrossCount: 0,
    records: {
      player1: { name: 'Chủ 1', bestScore: 0, bestDistance: 0, avgSpeed: 22 },
      player2: { name: 'Chủ 2', bestScore: 0, bestDistance: 0, avgSpeed: 22 }
    },
    daily: {
      [today]: {
        p1: { score: 0, distance: 0 },
        p2: { score: 0, distance: 0 },
        lettersCollected: [],
        mochiClaimed: false
      }
    },
    weekly: {
      [week]: {
        p1Meters: 0,
        p2Meters: 0,
        claimedMilestones: []
      }
    }
  };
}

export function normalizeRunnerProgress(rawRunner, legacySubway, playerRole = 'player1', now = Date.now()) {
  const base = createInitialRunnerProgress(now);
  const today = getVnDateKey(now);
  const week = getVnWeekKey(now);
  const raw = rawRunner && typeof rawRunner === 'object' ? rawRunner : {};

  // Bảo toàn kỷ lục cũ từ /minigames/subwayRun/highScores nếu có
  const legP1 = legacySubway?.highScores?.player1 || {};
  const legP2 = legacySubway?.highScores?.player2 || {};
  const rawRec = raw.records || {};

  const p1Rec = {
    name: rawRec.player1?.name || 'Chủ 1',
    bestScore: Math.max(Number(rawRec.player1?.bestScore || 0), Number(legP1.score || 0)),
    bestDistance: Math.max(Number(rawRec.player1?.bestDistance || 0), Number(legP1.distance || 0)),
    avgSpeed: Math.max(16, Number(rawRec.player1?.avgSpeed || 22))
  };
  const p2Rec = {
    name: rawRec.player2?.name || 'Chủ 2',
    bestScore: Math.max(Number(rawRec.player2?.bestScore || 0), Number(legP2.score || 0)),
    bestDistance: Math.max(Number(rawRec.player2?.bestDistance || 0), Number(legP2.distance || 0)),
    avgSpeed: Math.max(16, Number(rawRec.player2?.avgSpeed || 22))
  };

  const ownedBoards = Array.isArray(raw.ownedBoards) && raw.ownedBoards.length > 0
    ? Array.from(new Set(['board_wood', ...raw.ownedBoards]))
    : ['board_wood'];

  const rawDailyToday = raw.daily?.[today] || {};
  const dailyToday = {
    p1: {
      score: Number(rawDailyToday.p1?.score || 0),
      distance: Number(rawDailyToday.p1?.distance || 0)
    },
    p2: {
      score: Number(rawDailyToday.p2?.score || 0),
      distance: Number(rawDailyToday.p2?.distance || 0)
    },
    lettersCollected: Array.isArray(rawDailyToday.lettersCollected)
      ? Array.from(new Set(rawDailyToday.lettersCollected.filter((ch) => MOCHI_LETTERS.includes(ch))))
      : [],
    mochiClaimed: Boolean(rawDailyToday.mochiClaimed)
  };

  const rawWeekCur = raw.weekly?.[week] || {};
  const weekCur = {
    p1Meters: Math.max(0, Math.floor(Number(rawWeekCur.p1Meters || 0))),
    p2Meters: Math.max(0, Math.floor(Number(rawWeekCur.p2Meters || 0))),
    claimedMilestones: Array.isArray(rawWeekCur.claimedMilestones)
      ? Array.from(new Set(rawWeekCur.claimedMilestones))
      : []
  };

  return {
    ...base,
    fishCoins: raw.fishCoins !== undefined ? Math.max(0, Math.floor(Number(raw.fishCoins))) : base.fishCoins,
    ownedBoards,
    equippedBoard: ownedBoards.includes(raw.equippedBoard) ? raw.equippedBoard : 'board_wood',
    upgrades: {
      magnet: Math.max(1, Math.min(MAX_UPGRADE_LEVEL, Number(raw.upgrades?.magnet || 1))),
      spring_shoes: Math.max(1, Math.min(MAX_UPGRADE_LEVEL, Number(raw.upgrades?.spring_shoes || 1))),
      jetpack: Math.max(1, Math.min(MAX_UPGRADE_LEVEL, Number(raw.upgrades?.jetpack || 1))),
      double_score: Math.max(1, Math.min(MAX_UPGRADE_LEVEL, Number(raw.upgrades?.double_score || 1)))
    },
    scoreMultiplier: Math.max(1, Math.min(MAX_SCORE_MULTIPLIER, Number(raw.scoreMultiplier || 1))),
    missionSetIdx: Math.max(0, Math.floor(Number(raw.missionSetIdx || 0))),
    missionProgress: raw.missionProgress && typeof raw.missionProgress === 'object' ? { ...raw.missionProgress } : {},
    freeReviveDate: today,
    freeReviveUsed: raw.freeReviveDate === today ? Boolean(raw.freeReviveUsed) : false,
    bossCrossDate: today,
    bossCrossCount: raw.bossCrossDate === today ? Math.max(0, Math.floor(Number(raw.bossCrossCount || 0))) : 0,
    records: { player1: p1Rec, player2: p2Rec },
    daily: { [today]: dailyToday },
    weekly: { [week]: weekCur }
  };
}
