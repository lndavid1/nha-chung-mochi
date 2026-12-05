import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Lock, Flame, ShoppingBag, Map, Star } from 'lucide-react';
import {
  GRILL_CHAPTERS,
  BOOSTER_SHOP_ITEMS,
  getChapterForLevel,
  getLevelDifficulty
} from './grillChapters';
import {
  BoosterIconSvg,
  BossSkullSvg,
  GrillCoinSvg,
  MilestoneChestSvg,
  SkewerSvg
} from './grillAssets';

export default function GrillMapModal({
  open,
  initialTab = 'map', // 'map' | 'shop'
  currentLevel = 1,
  progress,
  onSelectLevel,
  onBuyBooster,
  onClose
}) {
  const [tab, setTab] = useState(initialTab);
  const [chapterId, setChapterId] = useState(() => getChapterForLevel(currentLevel).id);
  const dragStartYRef = useRef(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  useEffect(() => {
    if (open) {
      setTab(initialTab || 'map');
      setChapterId(getChapterForLevel(currentLevel).id);
    }
  }, [open, initialTab, currentLevel]);

  if (!open) return null;

  const unlockedLevel = progress?.unlockedLevel || 1;
  const levelStars = progress?.levelStars || {};
  const claimedMilestones = new Set(progress?.claimedMilestones || []);
  const grillCoins = progress?.grillCoins || 0;
  const boosters = progress?.boosters || { spatula: 0, shuffle: 0, pack: 0, undo: 0 };
  const activeChapter = GRILL_CHAPTERS.find((c) => c.id === chapterId) || GRILL_CHAPTERS[0];
  const levels = Array.from({ length: 20 }, (_, i) => activeChapter.range[0] + i);

  const totalStars = Object.values(levelStars).reduce((s, n) => s + (Number(n) || 0), 0);

  return (
    <div
      className="fixed inset-0 z-[96] flex items-end sm:items-center justify-center bg-[#4A3525]/55 backdrop-blur-sm p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.96 }}
        animate={{ opacity: 1, y: dragOffsetY, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[392px] max-h-[88dvh] rounded-[28px] bg-[#FFF8F0] border-[2.6px] border-[#4A3525] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header kéo xuống để đóng */}
        <div
          onPointerDown={(e) => {
            dragStartYRef.current = e.clientY;
          }}
          onPointerMove={(e) => {
            if (dragStartYRef.current === null) return;
            setDragOffsetY(Math.max(0, e.clientY - dragStartYRef.current));
          }}
          onPointerUp={() => {
            if (dragOffsetY > 65) onClose();
            dragStartYRef.current = null;
            setDragOffsetY(0);
          }}
          onPointerCancel={() => {
            dragStartYRef.current = null;
            setDragOffsetY(0);
          }}
          style={{ backgroundColor: activeChapter.headerBg }}
          className="px-3.5 py-2.5 border-b-[2px] border-[#4A3525] flex items-center justify-between gap-2 touch-none cursor-grab shrink-0"
        >
          <div className="min-w-0">
            <div className="text-[13px] font-black text-[#4A3525] truncate">
              Bản Đồ 5 Phố Nướng & Dụng Cụ
            </div>
            <div className="text-[10px] font-bold text-[#6E5644] flex items-center gap-2 tabular-nums">
              <span>Đã mở: Màn {unlockedLevel}/100</span>
              <span>• ★ {totalStars}/300</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2 py-0.5 rounded-full bg-[#FFFDF9] border-[1.6px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525] flex items-center gap-1 tabular-nums">
              <GrillCoinSvg className="w-3.5 h-3.5" />
              {grillCoins}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bản đồ phố nướng"
              className="w-8 h-8 rounded-full bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center active:scale-95"
            >
              <X className="w-4 h-4 text-[#4A3525]" />
            </button>
          </div>
        </div>

        {/* 2 Tab chính: Bản Đồ 5 Phố | Cửa Hàng Dụng Cụ */}
        <div className="px-3 pt-2 pb-1.5 grid grid-cols-2 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTab('map')}
            className={`py-1.5 rounded-xl border-[1.8px] border-[#4A3525] text-[11px] font-black flex items-center justify-center gap-1 ${
              tab === 'map' ? 'bg-[#FFE082] text-[#4A3525]' : 'bg-[#FFFDF9] text-[#7D6352]'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>5 Phố Nướng (100 Màn)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('shop')}
            className={`py-1.5 rounded-xl border-[1.8px] border-[#4A3525] text-[11px] font-black flex items-center justify-center gap-1 ${
              tab === 'shop' ? 'bg-[#FF9B71] text-[#4A3525]' : 'bg-[#FFFDF9] text-[#7D6352]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Cửa Hàng Dụng Cụ</span>
          </button>
        </div>

        {/* Nội dung cuộn độc lập */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-3.5 space-y-2.5">
          {tab === 'map' ? (
            <>
              {/* 5 Tab Phố Nướng */}
              <div className="grid grid-cols-5 gap-1">
                {GRILL_CHAPTERS.map((ch) => {
                  const isSel = ch.id === chapterId;
                  const chUnlocked = unlockedLevel >= ch.range[0];
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setChapterId(ch.id)}
                      style={isSel ? { backgroundColor: ch.headerBg } : undefined}
                      className={`py-1.5 px-1 rounded-xl border-[1.6px] border-[#4A3525] text-[9.5px] font-black transition-all ${
                        isSel
                          ? 'text-[#4A3525] shadow-xs -translate-y-0.5'
                          : chUnlocked
                          ? 'bg-[#FFFDF9] text-[#6E5644]'
                          : 'bg-[#ECE6DD] text-[#9A8B7A]'
                      }`}
                    >
                      {ch.shortName}
                    </button>
                  );
                })}
              </div>

              {/* Banner thông tin Phố đang xem */}
              <div
                style={{ background: activeChapter.bgGrad }}
                className="p-2.5 rounded-2xl border-[1.8px] border-[#4A3525] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-black text-[#4A3525] truncate">
                      {activeChapter.shortName}: {activeChapter.name}
                    </div>
                    <div className="text-[9.5px] font-bold text-[#6E5644]">
                      Màn {activeChapter.range[0]}–{activeChapter.range[1]} • Trộn {activeChapter.minTypes}–{activeChapter.maxTypes} loại xiên 2D
                    </div>
                  </div>
                  {activeChapter.newSkewers && (
                    <div className="flex items-center gap-0.5 shrink-0 bg-[#FFFDF9]/85 px-1.5 py-0.5 rounded-xl border border-[#4A3525]/30">
                      {activeChapter.newSkewers.map((sk) => (
                        <SkewerSvg key={sk} type={sk} className="w-5 h-7" />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Lưới 20 màn của Phố đang chọn (4 cột x 5 hàng) */}
              <div className="grid grid-cols-4 gap-1.5">
                {levels.map((lv) => {
                  const diff = getLevelDifficulty(lv);
                  const isUnlocked = lv <= unlockedLevel;
                  const isCurrent = lv === currentLevel;
                  const stars = levelStars[lv] || 0;
                  const isMilestone = lv % 5 === 0;
                  const milestoneClaimed = claimedMilestones.has(lv);

                  const borderCol =
                    diff === 'boss'
                      ? '#B91C1C'
                      : diff === 'hard'
                      ? '#EA580C'
                      : isCurrent
                      ? '#4A3525'
                      : '#7D6352';

                  const bgCol = !isUnlocked
                    ? '#EFEAE2'
                    : diff === 'boss'
                    ? '#FEE2E2'
                    : diff === 'hard'
                    ? '#FFEDD5'
                    : isCurrent
                    ? '#FEF08A'
                    : '#FFFDF9';

                  return (
                    <button
                      key={lv}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => {
                        if (onSelectLevel) onSelectLevel(lv);
                        onClose();
                      }}
                      style={{ backgroundColor: bgCol, borderColor: borderCol }}
                      className={`relative p-1.5 rounded-2xl border-2 flex flex-col items-center justify-between min-h-[66px] transition-transform ${
                        isUnlocked ? 'active:scale-95' : 'opacity-60'
                      } ${isCurrent ? 'ring-2 ring-[#FF9B71]' : ''}`}
                    >
                      {/* Nhãn Boss / Khó / Rương mốc 5 màn */}
                      <div className="w-full flex items-center justify-between">
                        {diff === 'boss' ? (
                          <BossSkullSvg className="w-3.5 h-3.5" />
                        ) : diff === 'hard' ? (
                          <Flame className="w-3.5 h-3.5 text-[#EA580C] fill-[#FACC15]" />
                        ) : (
                          <span className="w-3.5 h-3.5" />
                        )}
                        {isMilestone && (
                          <MilestoneChestSvg claimed={milestoneClaimed} className="w-4 h-4" />
                        )}
                      </div>

                      <div className="text-[13px] font-black text-[#4A3525] tabular-nums leading-none">
                        {isUnlocked ? lv : <Lock className="w-3.5 h-3.5 text-[#8C7A68]" />}
                      </div>

                      {/* 3 Ngôi sao đạt được */}
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-2.5 h-2.5 ${
                              s <= stars
                                ? 'text-[#EAB308] fill-[#FACC15]'
                                : 'text-[#C4B5A5]'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* TAB 2: CỬA HÀNG DỤNG CỤ (MUA BOOSTER BẰNG ĐIỂM BẾP) */
            <div className="space-y-2">
              <div className="p-2.5 rounded-2xl bg-[#FEF9C3] border-[1.6px] border-[#CA8A04] text-[10.5px] font-bold text-[#854D0E]">
                Vượt màn để kiếm <strong>Điểm Bếp</strong> (Thường +25, Khó +45, Boss +80 + thưởng sao). Dùng Điểm Bếp mua thêm Dụng Cụ tiêu hao thật!
              </div>

              <div className="space-y-1.5">
                {BOOSTER_SHOP_ITEMS.map((item) => {
                  const owned = boosters[item.id] || 0;
                  const canAfford = grillCoins >= item.price;
                  return (
                    <div
                      key={item.id}
                      style={{ backgroundColor: item.bg }}
                      className="p-2.5 rounded-2xl border-2 border-[#4A3525] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#FFFDF9] border-[1.6px] border-[#4A3525] flex items-center justify-center shrink-0">
                          <BoosterIconSvg kind={item.id} className="w-7 h-7" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#4A3525] flex items-center gap-1.5">
                            <span>{item.name}</span>
                            <span className="px-1.5 py-0.2 rounded-full bg-[#FFFDF9] border border-[#4A3525] text-[9px] tabular-nums">
                              Đang có: {owned}
                            </span>
                          </div>
                          <p className="text-[9.5px] font-bold text-[#6E5644] leading-snug mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyBooster && onBuyBooster(item)}
                        className={`tactile-btn px-2.5 py-2 rounded-xl border-[1.6px] border-[#4A3525] text-[10.5px] font-black shrink-0 flex items-center gap-1 tabular-nums ${
                          canAfford
                            ? 'bg-[#63C784] text-[#FFFDF9]'
                            : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                        }`}
                      >
                        <GrillCoinSvg className="w-3.5 h-3.5" />
                        <span>{item.price}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
