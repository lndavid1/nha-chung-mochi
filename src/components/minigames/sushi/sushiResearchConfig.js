// Cây Nghiên Cứu Vĩnh Viễn 3 Nhánh (9 Hạng Mục Lv.0 -> Lv.10 — Áp dụng toàn cục cả 5 Nhà Hàng!)

export const RESEARCH_BRANCHES = [
  { id: 'culinary', name: 'Tinh Hoa Ẩm Thực', bg: '#FEF3C7', border: '#D97706', text: '#92400E' },
  { id: 'operations', name: 'Vận Hành Đỉnh Cao', bg: '#E0F2FE', border: '#0284C7', text: '#0369A1' },
  { id: 'brand', name: 'Mùa Vàng & Thương Hiệu', bg: '#DCFCE7', border: '#16A34A', text: '#15803D' }
];

export const SUSHI_RESEARCH_ITEMS = [
  // Nhánh 1: Tinh Hoa Ẩm Thực
  {
    id: 'global_price',
    branch: 'culinary',
    name: 'Bí Truyền Cơm Giấm',
    baseCash: 20000,
    perLvPct: 12,
    desc: (lv) => `+${lv * 12}% giá bán toàn bộ 12 món (tối đa +120%).`
  },
  {
    id: 'global_cook_speed',
    branch: 'culinary',
    name: 'Dao Bếp Huyền Thoại',
    baseCash: 26000,
    perLvPct: 10,
    desc: (lv) => `+${lv * 10}% tốc độ nấu cả 3 Trạm Bếp.`
  },
  {
    id: 'ingredient_save',
    branch: 'culinary',
    name: 'Sơ Chế Tinh Xảo',
    baseCash: 36000,
    perLvPct: 4,
    desc: (lv) => `${lv * 4}% tỉ lệ nấu KHÔNG tốn nguyên liệu Kho Lạnh.`
  },

  // Nhánh 2: Vận Hành Đỉnh Cao
  {
    id: 'global_staff_speed',
    branch: 'operations',
    name: 'Tác Phong Omotenashi',
    baseCash: 22000,
    perLvPct: 8,
    desc: (lv) => `+${lv * 8}% tốc Bồi bàn, Nông dân & Lễ tân.`
  },
  {
    id: 'manager_boost',
    branch: 'operations',
    name: 'Lãnh Đạo Tài Ba',
    baseCash: 34000,
    perLvPct: 15,
    desc: (lv) => `+${lv * 15}% thời lượng & -${lv * 5}% hồi chiêu Quản Lý.`
  },
  {
    id: 'offline_cap',
    branch: 'operations',
    name: 'Quản Trị Từ Xa',
    baseCash: 42000,
    perLvPct: 1,
    desc: (lv) => `Giới hạn thu nhập ngoại tuyến: ${2 + lv} giờ (tối đa 12h).`
  },

  // Nhánh 3: Mùa Vàng & Thương Hiệu
  {
    id: 'global_farm_yield',
    branch: 'brand',
    name: 'Giống Lúa & Cá Thượng Hạng',
    baseCash: 28000,
    perLvPct: 12,
    desc: (lv) => `+${lv * 12}% sản lượng Nông Trại & sức chứa Kho Lạnh.`
  },
  {
    id: 'global_tip_bonus',
    branch: 'brand',
    name: 'Nghệ Thuật Tiếp Khách',
    baseCash: 48000,
    perLvPct: 15,
    desc: (lv) => `+${lv * 15}% tiền Tip bàn ăn, Tip VIP & Đơn Giao Hàng.`
  },
  {
    id: 'special_guest_boost',
    branch: 'brand',
    name: 'Danh Tiếng Lẫy Lừng',
    baseCash: 65000,
    perLvPct: 12,
    desc: (lv) => `+${lv * 12}% thưởng Nhà Phê Bình & Nhà Đầu Tư.`
  }
];

export function getResearchUpgradeCost(itemId, curLv = 0) {
  const def = SUSHI_RESEARCH_ITEMS.find((r) => r.id === itemId);
  if (!def || curLv >= 10) return { cash: 0, gems: 0 };
  const cash = Math.round(def.baseCash * Math.pow(2.35, Math.max(0, curLv)));
  // Từ Lv.6 trở lên (curLv >= 5) kết hợp Tiền + 5..25 Kim Cương để tạo giá trị thật cho Kim Cương!
  const gems = curLv >= 5 ? 5 + (curLv - 5) * 5 : 0;
  return { cash, gems };
}

export function getResearchBuffs(research = {}) {
  const r = research || {};
  return {
    priceMult: 1 + (r.global_price || 0) * 0.12,
    cookSpeedMult: 1 + (r.global_cook_speed || 0) * 0.1,
    ingredientSaveChance: Math.min(0.4, (r.ingredient_save || 0) * 0.04),
    staffSpeedMult: 1 + (r.global_staff_speed || 0) * 0.08,
    managerDurMult: 1 + (r.manager_boost || 0) * 0.15,
    managerCdMult: Math.max(0.5, 1 - (r.manager_boost || 0) * 0.05),
    offlineHoursCap: 2 + Math.min(10, r.offline_cap || 0),
    farmYieldMult: 1 + (r.global_farm_yield || 0) * 0.12,
    tipMult: 1 + (r.global_tip_bonus || 0) * 0.15,
    specialGuestMult: 1 + (r.special_guest_boost || 0) * 0.12
  };
}
