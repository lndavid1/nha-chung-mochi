// Bản Đồ 5 Phố Nướng (100 Màn: Màn 1 -> 100) + Cửa Hàng Dụng Cụ + Migrate Dữ Liệu Bếp Nướng Mochi (Phase 1)

export const MAX_GRILL_LEVEL = 100;

export const GRILL_CHAPTERS = [
  {
    id: 1,
    name: 'Bếp Vỉa Hè Ấm Áp',
    shortName: 'Phố 1',
    range: [1, 20],
    bgGrad: 'linear-gradient(180deg, #FAF3E8 0%, #F5E6D3 100%)',
    boardBg: '#FFF8EE',
    grillRim: '#8C6239',
    accent: '#FF9B71',
    headerBg: '#FFE8D1',
    minTypes: 6,
    maxTypes: 10,
    unlockedPool: [
      'burger', 'veggie', 'pineapple', 'mochi', 'carrot', 'pizza',
      'squid', 'donut', 'naruto', 'corn', 'avocado', 'corndog'
    ]
  },
  {
    id: 2,
    name: 'Phố Nướng Sài Gòn',
    shortName: 'Phố 2',
    range: [21, 40],
    bgGrad: 'linear-gradient(180deg, #FFF5D6 0%, #FCE1B6 100%)',
    boardBg: '#FFFBF0',
    grillRim: '#B45309',
    accent: '#F59E0B',
    headerBg: '#FDE68A',
    minTypes: 9,
    maxTypes: 13,
    newSkewers: ['octopus', 'corn_butter', 'snail'],
    unlockedPool: [
      'burger', 'veggie', 'pineapple', 'mochi', 'carrot', 'pizza',
      'squid', 'donut', 'naruto', 'corn', 'avocado', 'corndog',
      'octopus', 'corn_butter', 'snail'
    ]
  },
  {
    id: 3,
    name: 'Hẻm Izakaya Tokyo',
    shortName: 'Phố 3',
    range: [41, 60],
    bgGrad: 'linear-gradient(180deg, #F5E6DC 0%, #E8C7B7 100%)',
    boardBg: '#FFF5F2',
    grillRim: '#991B1B',
    accent: '#DC2626',
    headerBg: '#FECACA',
    minTypes: 11,
    maxTypes: 15,
    newSkewers: ['drumstick', 'mushroom'],
    unlockedPool: [
      'burger', 'veggie', 'pineapple', 'mochi', 'carrot', 'pizza',
      'squid', 'donut', 'naruto', 'corn', 'avocado', 'corndog',
      'octopus', 'corn_butter', 'snail', 'drumstick', 'mushroom'
    ]
  },
  {
    id: 4,
    name: 'Chợ Đêm Đài Bắc',
    shortName: 'Phố 4',
    range: [61, 80],
    bgGrad: 'linear-gradient(180deg, #EFE5FA 0%, #DEC9F5 100%)',
    boardBg: '#FBF7FF',
    grillRim: '#6B21A8',
    accent: '#A855F7',
    headerBg: '#E9D5FF',
    minTypes: 13,
    maxTypes: 17,
    newSkewers: ['scallop', 'wing', 'sausage'],
    unlockedPool: [
      'burger', 'veggie', 'pineapple', 'mochi', 'carrot', 'pizza',
      'squid', 'donut', 'naruto', 'corn', 'avocado', 'corndog',
      'octopus', 'corn_butter', 'snail', 'drumstick', 'mushroom',
      'scallop', 'wing', 'sausage'
    ]
  },
  {
    id: 5,
    name: 'Lò Nướng Hoàng Gia',
    shortName: 'Phố 5',
    range: [81, 100],
    bgGrad: 'linear-gradient(180deg, #DCE8FA 0%, #C2D6F5 100%)',
    boardBg: '#F4F8FF',
    grillRim: '#1E3A8A',
    accent: '#EAB308',
    headerBg: '#FEF08A',
    minTypes: 16,
    maxTypes: 20,
    unlockedPool: [
      'burger', 'veggie', 'pineapple', 'mochi', 'carrot', 'pizza',
      'squid', 'donut', 'naruto', 'corn', 'avocado', 'corndog',
      'octopus', 'corn_butter', 'snail', 'drumstick', 'mushroom',
      'scallop', 'wing', 'sausage'
    ]
  }
];

export const BOOSTER_SHOP_ITEMS = [
  {
    id: 'spatula',
    name: 'Xẻng Xúc',
    desc: 'Gom nhanh 1 bộ 3 xiên cùng loại hoàn thành ngay 1 khay đơn!',
    price: 45,
    bg: '#FFE8D1'
  },
  {
    id: 'shuffle',
    name: 'Đảo Xiên',
    desc: 'Xáo trộn toàn bộ xiên trên mặt bếp để mở ra nước đi mới!',
    price: 35,
    bg: '#E0F2FE'
  },
  {
    id: 'pack',
    name: 'Dọn Chỗ',
    desc: 'Gói tạm 3 xiên giống nhau đang lộ diện để giải phóng ô trống!',
    price: 55,
    bg: '#FEF9C3'
  },
  {
    id: 'undo',
    name: 'Hoàn Tác',
    desc: 'Quay lại nước kéo gần nhất (hoàn trả cả lượt kéo trên màn Boss)!',
    price: 25,
    bg: '#DCFCE7'
  }
];

export const REVIVE_GRILL_COINS_COST = 40;

export function getChapterForLevel(level = 1) {
  const safe = Math.max(1, Math.min(MAX_GRILL_LEVEL, Number(level) || 1));
  return GRILL_CHAPTERS.find((c) => safe >= c.range[0] && safe <= c.range[1]) || GRILL_CHAPTERS[0];
}

export function getLevelDifficulty(level = 1) {
  const safe = Math.max(1, Number(level) || 1);
  if (safe % 10 === 0) return 'boss';
  if (safe % 5 === 0) return 'hard';
  return 'normal';
}

// Bộ sinh số ngẫu nhiên cố định theo seed (Mulberry32) — 2 người chơi gặp cùng 1 đề ở Màn N!
export function createSeededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getGrillPreviewParam() {
  if (typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get('grillPreview');
  } catch {
    return null;
  }
}

export function createInitialGrillProgress() {
  return {
    unlockedLevel: 1,
    levelStars: {}, // { [lv]: 1|2|3 }
    claimedMilestones: [], // [5, 10, 15, ...]
    grillCoins: 100, // Tặng sẵn 100 Điểm Bếp
    boosters: {
      spatula: 3,
      shuffle: 3,
      pack: 3,
      undo: 3
    },
    bestScore: 0
  };
}

// Migrate tương thích ngược 100% từ dữ liệu cũ (/rooms/{roomId}/minigames/grillSort)
export function normalizeGrillProgress(rawRoot, playerRole = 'player1') {
  const base = createInitialGrillProgress();
  if (!rawRoot || typeof rawRoot !== 'object') return base;

  const legacyP1 = Number(rawRoot.player1?.maxLevel || 0);
  const legacyP2 = Number(rawRoot.player2?.maxLevel || 0);
  const legacySelf = Number(rawRoot[playerRole]?.maxLevel || 0);
  const legacyUnlocked = Math.min(MAX_GRILL_LEVEL, Math.max(1, legacySelf + 1, legacyP1 + 1, legacyP2 + 1));

  const unlockedLevel = Math.max(
    1,
    Math.min(MAX_GRILL_LEVEL, Number(rawRoot.unlockedLevel || legacyUnlocked || 1))
  );

  const hasNewBoosters = rawRoot.boosters && typeof rawRoot.boosters === 'object';
  const boosters = hasNewBoosters
    ? {
        spatula: Math.max(0, Math.floor(Number(rawRoot.boosters.spatula ?? 3))),
        shuffle: Math.max(0, Math.floor(Number(rawRoot.boosters.shuffle ?? 3))),
        pack: Math.max(0, Math.floor(Number(rawRoot.boosters.pack ?? 3))),
        undo: Math.max(0, Math.floor(Number(rawRoot.boosters.undo ?? 3)))
      }
    : { ...base.boosters };

  const levelStars = {};
  if (rawRoot.levelStars && typeof rawRoot.levelStars === 'object') {
    Object.entries(rawRoot.levelStars).forEach(([k, v]) => {
      const s = Math.max(1, Math.min(3, Math.floor(Number(v) || 0)));
      if (s > 0) levelStars[k] = s;
    });
  }

  return {
    unlockedLevel,
    levelStars,
    claimedMilestones: Array.isArray(rawRoot.claimedMilestones)
      ? Array.from(new Set(rawRoot.claimedMilestones.map(Number).filter((n) => n > 0)))
      : [],
    grillCoins:
      rawRoot.grillCoins !== undefined
        ? Math.max(0, Math.floor(Number(rawRoot.grillCoins)))
        : base.grillCoins,
    boosters,
    bestScore: Math.max(
      Number(rawRoot.bestScore || 0),
      Number(rawRoot[playerRole]?.bestScore || 0)
    )
  };
}
