import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, ArrowUpCircle, Check, Lock, Info } from 'lucide-react';
import {
  BOSS_GEAR_ITEMS,
  GEAR_BY_ID,
  GEAR_SLOTS,
  RARITY_META,
  MAX_GEAR_LEVEL,
  MAX_DAILY_WOOD_CHEST_BUY,
  computeBossGearStats,
  getGearUpgradeCost,
  getDailyWoodChestCost,
  formatGearStatLines
} from './bossGearData';
import { GearIconSVG, ChestSVG, BossMochiPreviewSVG } from './bossMochi2D';
import { formatMoney, getTodayStr } from './tycoonConfig';

export default function BossGearModal({
  open,
  state,
  incomePerMin,
  onClose,
  onOpenChest,
  onBuyWoodChest,
  onEquipGear,
  onUpgradeGear
}) {
  const [slotFilter, setSlotFilter] = useState('hat'); // 'hat' | 'outfit' | 'tool'
  const [previewOverride, setPreviewOverride] = useState(null);
  const [showRates, setShowRates] = useState(false);
  const [chestAnim, setChestAnim] = useState(null); // { type, phase: 'shaking'|'reveal', isEmpty, emptyMessage, drop, isDuplicate, shardsGained }
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  if (!open) return null;

  const bossGear = state.bossGear || {
    equipped: { hat: null, outfit: null, tool: null },
    unlocked: {},
    shards: 0,
    chests: { wood: 0, gold: 0 },
    dailyBuy: { date: getTodayStr(), count: 0 }
  };
  const stats = computeBossGearStats(bossGear);
  const woodCount = bossGear.chests?.wood || 0;
  const goldCount = bossGear.chests?.gold || 0;
  const today = getTodayStr();
  const boughtToday = bossGear.dailyBuy?.date === today ? bossGear.dailyBuy?.count || 0 : 0;
  const dailyChestCost = getDailyWoodChestCost(incomePerMin, boughtToday);
  const canBuyDaily = boughtToday < MAX_DAILY_WOOD_CHEST_BUY && state.cash >= dailyChestCost;

  const activeEquipped = previewOverride
    ? { ...bossGear.equipped, [previewOverride.slot]: previewOverride.id }
    : bossGear.equipped;

  const filteredItems = BOSS_GEAR_ITEMS.filter((it) => it.slot === slotFilter);

  const handleStartOpenChest = (chestType) => {
    if (chestAnim) return;
    const result = onOpenChest(chestType);
    if (!result) return;
    setChestAnim({ type: chestType, phase: 'shaking', ...result });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setChestAnim((prev) => (prev ? { ...prev, phase: 'reveal' } : null));
    }, 760);
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-end justify-center pointer-events-none">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#4A3525]/35 pointer-events-auto"
      />

      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.45 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 90 || info.velocity.y > 500) onClose();
        }}
        className="relative z-10 w-full max-w-[430px] max-h-[86dvh] flex flex-col bg-[#FFFDF9] rounded-t-[28px] border-t-[3px] border-x-[3px] border-[#4A3525] shadow-2xl pointer-events-auto overflow-hidden"
      >
        {/* Thanh kéo đóng */}
        <div className="pt-2 pb-1 flex justify-center bg-[#FFE082] cursor-grab">
          <div className="w-10 h-1.5 rounded-full bg-[#4A3525]/35" />
        </div>

        {/* Header */}
        <div className="px-4 pb-2.5 pt-0.5 bg-[#FFE082] border-b-2 border-[#4A3525] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[14px] font-black text-[#4A3525] leading-tight">
              Tủ Đồ Sếp Mochi & Rương Trang Bị
            </h3>
            <p className="text-[10px] font-extrabold text-[#4A3525]/80">
              Giữ vĩnh viễn qua 6 Chi nhánh • Mảnh Bản Vẽ: <span className="tabular-nums">{bossGear.shards}</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowRates((s) => !s)}
              title="Xem bảng tỉ lệ rơi Rương"
              className="w-8 h-8 rounded-full bg-[#FFFDF9] border-2 border-[#4A3525] flex items-center justify-center text-[#4A3525] active:scale-90"
            >
              <Info className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#FFFDF9] border-2 border-[#4A3525] flex items-center justify-center text-[#4A3525] active:scale-90"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bảng tỉ lệ minh bạch khi bấm nút (i) */}
        {showRates && (
          <div className="mx-3.5 mt-2 p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] text-[9.5px] font-bold text-[#5C4735] space-y-1 shrink-0">
            <div className="font-black text-[#4A3525]">Bảng Tỉ Lệ Mở Rương Minh Bạch:</div>
            <div>
              <strong>Rương Gỗ:</strong> 35% Rỗng (Xịt) • 45% Thường • 16% Hiếm • 3.5% Sử Thi • 0.5% Truyền Thuyết
            </div>
            <div>
              <strong>Rương Vàng:</strong> 15% Rỗng (Xịt) • 35% Thường • 33% Hiếm • 13% Sử Thi • 4% Truyền Thuyết
            </div>
          </div>
        )}

        {/* Nội dung cuộn */}
        <div
          style={{ overscrollBehavior: 'contain' }}
          className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3"
        >
          {/* 1. SÂN KHẤU XEM TRƯỚC SẾP MOCHI 2D + 3 Ô TRANG BỊ + 4 CHỈ SỐ TỔNG */}
          <div className="p-3 rounded-2xl bg-[#FFF8EC] border-2 border-[#4A3525] space-y-2.5">
            <div className="flex items-center gap-3">
              {/* Khung xem trước SVG lớn */}
              <div className="w-[104px] h-[104px] rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] flex items-center justify-center shrink-0 shadow-inner">
                <BossMochiPreviewSVG equipped={activeEquipped} size={98} />
              </div>

              {/* 3 Ô trang bị đang mặc */}
              <div className="flex-1 grid grid-cols-3 gap-1.5">
                {GEAR_SLOTS.map((sl) => {
                  const eqId = bossGear.equipped?.[sl.id];
                  const item = eqId ? GEAR_BY_ID[eqId] : null;
                  const rarity = item ? RARITY_META[item.rarity] : null;
                  const lv = eqId ? bossGear.unlocked?.[eqId] || 1 : 0;
                  return (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => {
                        setSlotFilter(sl.id);
                        setPreviewOverride(null);
                      }}
                      style={{
                        backgroundColor: rarity ? rarity.bg : '#F3ECE2',
                        borderColor: rarity ? rarity.border : '#B8A694'
                      }}
                      className="p-1.5 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 min-h-[82px] active:scale-95 transition-transform"
                    >
                      {item ? (
                        <>
                          <GearIconSVG itemId={item.id} size={36} />
                          <span className="text-[8.5px] font-black text-[#4A3525] tabular-nums">
                            Lv.{lv}
                          </span>
                        </>
                      ) : (
                        <span className="text-[9.5px] font-black text-[#8C7A68] text-center">
                          Trống
                        </span>
                      )}
                      <span className="text-[8.5px] font-extrabold text-[#5C4735]">{sl.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4 Chỉ số tổng */}
            <div className="grid grid-cols-4 gap-1 text-center">
              <div className="px-1.5 py-1 rounded-xl bg-[#FFFDF9] border border-[#4A3525]/25">
                <div className="text-[8.5px] font-bold text-[#7D6352]">Lợi nhuận</div>
                <div className="text-[11px] font-black text-[#2E9E5B] tabular-nums">
                  +{Math.round(stats.allProfit * 100)}%
                </div>
              </div>
              <div className="px-1.5 py-1 rounded-xl bg-[#FFFDF9] border border-[#4A3525]/25">
                <div className="text-[8.5px] font-bold text-[#7D6352]">Hoàn hảo x6</div>
                <div className="text-[11px] font-black text-[#D97706] tabular-nums">
                  {Math.round(stats.perfectChance * 100)}%
                </div>
              </div>
              <div className="px-1.5 py-1 rounded-xl bg-[#FFFDF9] border border-[#4A3525]/25">
                <div className="text-[8.5px] font-bold text-[#7D6352]">Tức thì</div>
                <div className="text-[11px] font-black text-[#0284C7] tabular-nums">
                  {Math.round(stats.instantChance * 100)}%
                </div>
              </div>
              <div className="px-1.5 py-1 rounded-xl bg-[#FFFDF9] border border-[#4A3525]/25">
                <div className="text-[8.5px] font-bold text-[#7D6352]">Tốc độ</div>
                <div className="text-[11px] font-black text-[#7C3AED] tabular-nums">
                  +{Math.round((stats.bossSpeed + stats.teamSpeed) * 100)}%
                </div>
              </div>
            </div>
          </div>

          {/* 2. THANH RƯƠNG GỖ & RƯƠNG VÀNG */}
          <div className="grid grid-cols-2 gap-2">
            {/* Rương Gỗ */}
            <div className="p-2.5 rounded-2xl bg-[#FAF1E4] border-2 border-[#4A3525] flex flex-col justify-between gap-2">
              <div className="flex items-center gap-2">
                <ChestSVG type="wood" size={44} />
                <div className="min-w-0">
                  <div className="text-[11.5px] font-black text-[#4A3525]">Rương Gỗ</div>
                  <div className="text-[9px] font-bold text-[#7D6352] leading-tight">
                    35% Xịt • Thường → T.Thuyết
                  </div>
                  <div className="text-[10.5px] font-black text-[#B45309] tabular-nums">
                    Đang có: {woodCount}
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  disabled={woodCount <= 0}
                  onClick={() => handleStartOpenChest('wood')}
                  className={`flex-1 py-1.5 rounded-xl border-2 border-[#4A3525] text-[10.5px] font-black active:scale-95 ${
                    woodCount > 0
                      ? 'bg-[#88C9A1] text-[#4A3525] shadow-sm'
                      : 'bg-[#E6DDD0] text-[#8C7A68] opacity-65'
                  }`}
                >
                  Mở Rương!
                </button>
                <button
                  type="button"
                  disabled={!canBuyDaily}
                  onClick={() => onBuyWoodChest(dailyChestCost)}
                  className={`px-2 py-1.5 rounded-xl border-2 border-[#4A3525] text-[9.5px] font-black tabular-nums active:scale-95 ${
                    canBuyDaily
                      ? 'bg-[#FFE082] text-[#4A3525]'
                      : 'bg-[#E6DDD0] text-[#8C7A68] opacity-65'
                  }`}
                  title={`Mua tối đa ${MAX_DAILY_WOOD_CHEST_BUY} Rương Gỗ/ngày`}
                >
                  {boughtToday >= MAX_DAILY_WOOD_CHEST_BUY
                    ? 'Hết/ngày'
                    : `$${formatMoney(dailyChestCost)}`}
                </button>
              </div>
            </div>

            {/* Rương Vàng */}
            <div className="p-2.5 rounded-2xl bg-[#FFF6D6] border-2 border-[#4A3525] flex flex-col justify-between gap-2">
              <div className="flex items-center gap-2">
                <ChestSVG type="gold" size={44} />
                <div className="min-w-0">
                  <div className="text-[11.5px] font-black text-[#854D0E]">Rương Vàng</div>
                  <div className="text-[9px] font-bold text-[#92400E] leading-tight">
                    15% Xịt • Tỉ lệ Hiếm/Vàng cao
                  </div>
                  <div className="text-[10.5px] font-black text-[#B45309] tabular-nums">
                    Đang có: {goldCount}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={goldCount <= 0}
                onClick={() => handleStartOpenChest('gold')}
                className={`w-full py-1.5 rounded-xl border-2 border-[#4A3525] text-[10.5px] font-black active:scale-95 ${
                  goldCount > 0
                    ? 'bg-[#FACC15] text-[#4A3525] shadow-sm animate-pulse'
                    : 'bg-[#E6DDD0] text-[#8C7A68] opacity-65'
                }`}
              >
                {goldCount > 0 ? 'Mở Rương Vàng!' : 'Nhận từ Co-op / Chi nhánh'}
              </button>
            </div>
          </div>

          {/* 3. KHO TRANG BỊ (3 BỘ LỌC: MŨ | ÁO | DỤNG CỤ) */}
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              {GEAR_SLOTS.map((sl) => (
                <button
                  key={sl.id}
                  type="button"
                  onClick={() => {
                    setSlotFilter(sl.id);
                    setPreviewOverride(null);
                  }}
                  className={`py-1.5 rounded-xl border-2 border-[#4A3525] text-[11px] font-black transition-all ${
                    slotFilter === sl.id
                      ? 'bg-[#FFE082] text-[#4A3525] shadow-xs'
                      : 'bg-[#FFF8F0] text-[#7D6352]'
                  }`}
                >
                  {sl.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 pb-2">
              {filteredItems.map((item) => {
                const rarity = RARITY_META[item.rarity];
                const lv = bossGear.unlocked?.[item.id] || 0;
                const isOwned = lv > 0;
                const isEquipped = bossGear.equipped?.[item.slot] === item.id;
                const upg = getGearUpgradeCost(item, lv || 1, state.branchIndex || 0);
                const canUpgrade =
                  isOwned && !upg.isMax && bossGear.shards >= upg.shards && state.cash >= upg.cash;
                const statLines = formatGearStatLines(item, Math.max(1, lv));

                return (
                  <div
                    key={item.id}
                    onClick={() => setPreviewOverride({ slot: item.slot, id: item.id })}
                    style={{
                      backgroundColor: isOwned ? rarity.bg : '#F5F1EC',
                      borderColor: isEquipped ? '#4A3525' : rarity.border
                    }}
                    className={`p-2.5 rounded-2xl border-2 flex items-center gap-2.5 transition-all cursor-pointer ${
                      isEquipped ? 'ring-2 ring-[#FACC15]' : ''
                    } ${!isOwned ? 'opacity-80' : ''}`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#FFFDF9] border-[1.6px] border-[#4A3525] flex items-center justify-center shrink-0 relative">
                      <GearIconSVG itemId={item.id} size={40} />
                      {!isOwned && (
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#4A3525] text-[#FFFDF9] flex items-center justify-center">
                          <Lock className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11.5px] font-black text-[#4A3525] truncate">
                          {item.name}
                        </span>
                        <span
                          style={{ backgroundColor: rarity.badgeBg, color: rarity.text }}
                          className="px-1.5 py-0.2 rounded-full text-[8.5px] font-black border border-current/30"
                        >
                          {rarity.label}
                        </span>
                        {isOwned && (
                          <span className="text-[9.5px] font-black text-[#4A3525] tabular-nums">
                            Lv.{lv}/{MAX_GEAR_LEVEL}
                          </span>
                        )}
                      </div>
                      <div className="text-[9.5px] font-extrabold text-[#5C4735] leading-snug mt-0.5">
                        {statLines.join(' • ')}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {isOwned ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onEquipGear(item)}
                            className={`px-2.5 py-1 rounded-xl border-[1.6px] border-[#4A3525] text-[10px] font-black flex items-center justify-center gap-1 active:scale-95 ${
                              isEquipped
                                ? 'bg-[#88C9A1] text-[#4A3525]'
                                : 'bg-[#FFFDF9] text-[#4A3525]'
                            }`}
                          >
                            {isEquipped ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Đang mặc</span>
                              </>
                            ) : (
                              <span>Mặc</span>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={!canUpgrade}
                            onClick={() => onUpgradeGear(item)}
                            className={`px-2 py-1 rounded-xl border-[1.6px] border-[#4A3525] text-[9px] font-black tabular-nums flex items-center justify-center gap-0.5 active:scale-95 ${
                              upg.isMax
                                ? 'bg-[#88C9A1] text-[#4A3525]'
                                : canUpgrade
                                ? 'bg-[#FFE082] text-[#4A3525]'
                                : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                            }`}
                          >
                            <ArrowUpCircle className="w-3 h-3 shrink-0" />
                            <span>
                              {upg.isMax ? 'MAX' : `${upg.shards}M • $${formatMoney(upg.cash)}`}
                            </span>
                          </button>
                        </>
                      ) : (
                        <span className="px-2 py-1 rounded-xl bg-[#E5DDD4] text-[9px] font-black text-[#7D6352] text-center">
                          Mở Rương
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 4. HOẠT ẢNH MỞ RƯƠNG 2D 60FPS (LẮC 3 NHỊP -> BẬT NẮP NỔ TIA SÁNG + LẬT THẺ!) */}
      <AnimatePresence>
        {chestAnim && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-[#2D1F14]/75 flex items-center justify-center p-5 pointer-events-auto"
            onClick={() => {
              if (chestAnim.phase === 'reveal') setChestAnim(null);
            }}
          >
            <div className="relative flex flex-col items-center justify-center max-w-[320px] w-full">
              {chestAnim.phase === 'shaking' ? (
                <motion.div
                  animate={{
                    rotate: [0, -8, 8, -12, 12, -16, 16, 0],
                    scale: [1, 1.04, 1.02, 1.09, 1.04, 1.15, 1.1, 1.18]
                  }}
                  transition={{ duration: 0.72, ease: 'easeInOut' }}
                  className="flex flex-col items-center gap-3"
                >
                  <div className="p-5 rounded-full bg-[#FDE047]/25 shadow-[0_0_45px_rgba(253,224,71,0.7)]">
                    <ChestSVG type={chestAnim.type} open={false} size={112} />
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-[#FFE082] border-2 border-[#4A3525] text-xs font-black text-[#4A3525]">
                    Đang mở {chestAnim.type === 'gold' ? 'Rương Vàng' : 'Rương Gỗ'}...
                  </div>
                </motion.div>
              ) : chestAnim.isEmpty ? (
                <motion.div
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full p-5 rounded-[26px] bg-[#EFEAE2] border-[3px] border-[#6B5E54] shadow-xl flex flex-col items-center text-center gap-2.5"
                >
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D6CEC2] border border-[#6B5E54] text-[10px] font-black text-[#5C4735]">
                    RƯƠNG RỖNG (0 ĐỒ)
                  </span>

                  <div className="w-24 h-24 rounded-2xl bg-[#E3DCD2] border-2 border-[#6B5E54] flex items-center justify-center relative overflow-hidden">
                    <svg viewBox="0 0 80 80" className="w-20 h-20" aria-hidden="true">
                      <path d="M80 0 L44 36 M80 18 L52 26 M62 0 L54 28" stroke="#7D7268" strokeWidth="1.4" opacity="0.65" />
                      <path d="M56 12 Q66 18 72 28 M48 22 Q60 28 68 38" fill="none" stroke="#7D7268" strokeWidth="1.3" opacity="0.6" />
                      <g stroke="#4A3525" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="20" y1="48" x2="60" y2="48" />
                        <path d="M22 48 L12 40 L15 48 L12 56 Z" fill="#FFFDF9" />
                        <ellipse cx="62" cy="48" rx="8" ry="6.5" fill="#FFFDF9" />
                        <path d="M59 46 L63 50 M63 46 L59 50" strokeWidth="1.8" />
                        <line x1="30" y1="39" x2="30" y2="57" />
                        <line x1="39" y1="37" x2="39" y2="59" />
                        <line x1="48" y1="39" x2="48" y2="57" />
                      </g>
                      <circle cx="22" cy="24" r="3" fill="#9E9388" opacity="0.55" />
                      <circle cx="32" cy="18" r="2" fill="#9E9388" opacity="0.45" />
                    </svg>
                  </div>

                  <div className="text-[15px] font-black text-[#4A3525]">
                    Trống Trơn Rồi!
                  </div>
                  <p className="text-[11px] font-bold text-[#6E5644] leading-snug">
                    {chestAnim.emptyMessage || 'Rương rỗng tuếch, chúc Sếp may mắn lần sau nha!'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setChestAnim(null)}
                    className="w-full py-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] text-xs font-black text-[#4A3525] active:scale-95"
                  >
                    Thử lại vận may
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0.4, rotateY: 90, opacity: 0 }}
                  animate={{ scale: 1, rotateY: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full flex flex-col items-center"
                >
                  {/* Tia sáng mặt trời xoay phía sau (60fps GPU transform!) */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
                    className="absolute -inset-10 pointer-events-none opacity-45"
                    style={{
                      background: `conic-gradient(from 0deg, transparent 0deg, ${
                        RARITY_META[chestAnim.drop.rarity].glow
                      } 20deg, transparent 40deg, ${
                        RARITY_META[chestAnim.drop.rarity].glow
                      } 80deg, transparent 100deg, ${
                        RARITY_META[chestAnim.drop.rarity].glow
                      } 140deg, transparent 160deg, ${
                        RARITY_META[chestAnim.drop.rarity].glow
                      } 220deg, transparent 240deg, ${
                        RARITY_META[chestAnim.drop.rarity].glow
                      } 300deg, transparent 320deg)`
                    }}
                  />

                  {/* Pháo giấy vàng rực rỡ cho Sử Thi / Truyền Thuyết */}
                  {(chestAnim.drop.rarity === 'epic' || chestAnim.drop.rarity === 'legendary') && (
                    <div className="absolute inset-0 pointer-events-none overflow-visible">
                      {Array.from({ length: 12 }).map((_, idx) => {
                        const ang = (idx / 12) * Math.PI * 2;
                        return (
                          <motion.div
                            key={idx}
                            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                            animate={{
                              x: Math.cos(ang) * 125,
                              y: Math.sin(ang) * 125,
                              opacity: 0,
                              scale: 0.4,
                              rotate: 240
                            }}
                            transition={{ duration: 1.0, ease: 'easeOut' }}
                            className="absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-sm"
                            style={{
                              backgroundColor: idx % 2 === 0 ? '#FACC15' : '#F472B6'
                            }}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Thẻ phần thưởng */}
                  <div
                    style={{
                      backgroundColor: RARITY_META[chestAnim.drop.rarity].bg,
                      borderColor: RARITY_META[chestAnim.drop.rarity].border,
                      boxShadow: `0 0 36px ${RARITY_META[chestAnim.drop.rarity].glow}`
                    }}
                    className="relative z-10 w-full p-5 rounded-[26px] border-[3px] flex flex-col items-center text-center gap-2.5"
                  >
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#D97706]" />
                      <span
                        style={{
                          backgroundColor: RARITY_META[chestAnim.drop.rarity].badgeBg,
                          color: RARITY_META[chestAnim.drop.rarity].text
                        }}
                        className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black border border-current/30"
                      >
                        {RARITY_META[chestAnim.drop.rarity].label.toUpperCase()}
                      </span>
                      <Sparkles className="w-4 h-4 text-[#D97706]" />
                    </div>

                    <div className="w-24 h-24 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] flex items-center justify-center shadow-md">
                      <GearIconSVG itemId={chestAnim.drop.id} size={74} />
                    </div>

                    <div className="text-[16px] font-black text-[#4A3525]">
                      {chestAnim.drop.name}
                    </div>

                    <div className="text-[11px] font-extrabold text-[#5C4735] leading-snug">
                      {formatGearStatLines(chestAnim.drop, 1).join(' • ')}
                    </div>

                    {chestAnim.isDuplicate ? (
                      <div className="px-3 py-1 rounded-xl bg-[#FFE082] border-[1.6px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525]">
                        Đã sở hữu → Đổi thành +{chestAnim.shardsGained} Mảnh Bản Vẽ!
                      </div>
                    ) : (
                      <div className="px-3 py-1 rounded-xl bg-[#88C9A1] border-[1.6px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525]">
                        Mở khóa mới ở Lv.1!
                      </div>
                    )}

                    <div className="flex gap-2 w-full pt-1">
                      {!chestAnim.isDuplicate && (
                        <button
                          type="button"
                          onClick={() => {
                            onEquipGear(chestAnim.drop);
                            setChestAnim(null);
                          }}
                          className="flex-1 py-2 rounded-2xl bg-[#FFE066] border-2 border-[#4A3525] text-xs font-black text-[#4A3525] active:scale-95"
                        >
                          Mặc ngay!
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setChestAnim(null)}
                        className="flex-1 py-2 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] text-xs font-black text-[#4A3525] active:scale-95"
                      >
                        Tuyệt vời!
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
