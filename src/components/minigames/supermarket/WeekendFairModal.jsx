import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, Sparkles, Clock, Gift, CheckCircle2, Home, Flame } from 'lucide-react';
import {
  FAIR_THEMES,
  FAIR_MILESTONES,
  FAIR_MAX_POINTS,
  FESTIVAL_COOLDOWN_MS,
  formatFairCountdown,
  getUnclaimedFairMilestones
} from './weekendFairSystem';
import { FairThemeIconSVG, LimitedFairDecorSVG } from './weekendFair2D';

export default function WeekendFairModal({
  open,
  schedule,
  fairState,
  playerRole = 'player1',
  playerName = 'Bạn',
  partnerName = 'Nửa Kia',
  nowTs = Date.now(),
  onClose,
  onTriggerFestival,
  onClaimMilestone,
  onClaimAllMilestones,
  onExitToLivingDecor
}) {
  const dragStartYRef = useRef(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  if (!open || !schedule) return null;

  const theme = schedule.theme || FAIR_THEMES[0];
  const isActive = Boolean(schedule.isActive);
  const points = Math.min(FAIR_MAX_POINTS, fairState?.points || 0);
  const pct = Math.min(100, Math.round((points / FAIR_MAX_POINTS) * 100));
  const p1Pts = fairState?.contrib?.player1 || 0;
  const p2Pts = fairState?.contrib?.player2 || 0;
  const myPts = playerRole === 'player1' ? p1Pts : p2Pts;
  const partnerPts = playerRole === 'player1' ? p2Pts : p1Pts;
  const totalContrib = Math.max(1, myPts + partnerPts);
  const mySharePct = Math.round((myPts / totalContrib) * pct);
  const partnerSharePct = Math.max(0, pct - mySharePct);

  const claimedSet = new Set(fairState?.claimedMilestones || []);
  const unclaimedList = getUnclaimedFairMilestones(fairState);
  const unlockedDecors = new Set(fairState?.unlockedDecors || []);

  const myLastFestival = fairState?.festivalUsedAt?.[playerRole] || 0;
  const festCdMs = Math.max(0, FESTIVAL_COOLDOWN_MS - (nowTs - myLastFestival));
  const festCdMin = Math.ceil(festCdMs / 60000);
  const festBuffSec = Math.max(0, Math.ceil(((fairState?.festivalBuffUntil || 0) - nowTs) / 1000));
  const canFestival = isActive && festCdMs <= 0;

  const grandClaimed = claimedSet.has(10);
  const hasThisDecor = unlockedDecors.has(theme.decorId);

  const handleClaimWithConfetti = (milestone) => {
    if (onClaimMilestone) onClaimMilestone(milestone);
    try {
      confetti({
        particleCount: milestone.isGrand ? 85 : 35,
        spread: milestone.isGrand ? 85 : 55,
        origin: { y: 0.58 },
        colors: [theme.primary, theme.secondary, '#FFE082', '#88C9A1', '#FFFDF9']
      });
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-[94] flex items-end sm:items-center justify-center bg-[#4A3525]/55 backdrop-blur-sm p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.96 }}
        animate={{ opacity: 1, y: dragOffsetY, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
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
          style={{ backgroundColor: theme.bgSoft }}
          className="px-3.5 py-2.5 border-b-[2px] border-[#4A3525] flex items-center justify-between gap-2 touch-none cursor-grab shrink-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center shrink-0">
              <FairThemeIconSVG themeId={theme.id} className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-black text-[#4A3525] truncate">
                {theme.name} (48h Co-op)
              </div>
              <div className="text-[10px] font-bold text-[#7D6352] flex items-center gap-1 tabular-nums">
                <Clock className="w-3 h-3 shrink-0" />
                <span>
                  {isActive
                    ? `Còn lại: ${formatFairCountdown(schedule.remainMs)}`
                    : `Mở sau: ${formatFairCountdown(schedule.remainMs)}`}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Hội Chợ Cuối Tuần"
            className="w-8 h-8 rounded-full bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center shrink-0 active:scale-95"
          >
            <X className="w-4 h-4 text-[#4A3525]" />
          </button>
        </div>

        {/* Nội dung cuộn độc lập */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-2.5 space-y-2.5">
          {/* 1. Banner Buff Lễ Hội 48h */}
          <div
            style={{ backgroundColor: theme.bgSoft, borderColor: theme.border }}
            className="p-2.5 rounded-2xl border-[1.8px] space-y-1.5"
          >
            <div className="flex items-center justify-between text-[11px] font-black text-[#4A3525]">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" style={{ color: theme.primary }} />
                {isActive ? 'Buff Lễ Hội Đang Kích Hoạt!' : 'Chủ Đề Cuối Tuần Sắp Tới'}
              </span>
              {festBuffSec > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#FEF08A] border border-[#4A3525] text-[9.5px] text-[#854D0E] tabular-nums">
                  +35% Tiền ({Math.floor(festBuffSec / 60)}:{String(festBuffSec % 60).padStart(2, '0')})
                </span>
              )}
            </div>
            <p className="text-[10px] font-bold text-[#6E5644] leading-snug">{theme.boostDesc}</p>
          </div>

          {/* 2. Thanh Hợp Lực 2 Người + Nút Thả Đèn / Pháo Hoa */}
          <div className="p-2.5 rounded-2xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-black text-[#4A3525]">
              <span>Tiến Độ Hợp Lực Cặp Đôi</span>
              <span className="tabular-nums text-[#E85D75]">
                {points}/{FAIR_MAX_POINTS}đ ({pct}%)
              </span>
            </div>

            {/* Thanh 2 màu: Bạn (hồng/đỏ) + Đối tác (xanh ngọc) */}
            <div className="w-full h-3.5 rounded-full bg-[#4A3525]/15 border border-[#4A3525] overflow-hidden flex">
              <div
                style={{ width: `${mySharePct}%`, backgroundColor: theme.primary }}
                className="h-full transition-all duration-300"
              />
              <div
                style={{ width: `${partnerSharePct}%`, backgroundColor: '#63C784' }}
                className="h-full transition-all duration-300"
              />
            </div>

            <div className="flex items-center justify-between text-[9.5px] font-extrabold text-[#6E5644] tabular-nums">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: theme.primary }} />
                {playerName}: {myPts}đ
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#63C784] inline-block" />
                {partnerName}: {partnerPts}đ
              </span>
            </div>

            {/* Nút Thả Đèn / Pháo Hoa Lễ Hội */}
            <button
              type="button"
              disabled={!canFestival}
              onClick={() => {
                if (onTriggerFestival) onTriggerFestival();
              }}
              style={canFestival ? { backgroundColor: theme.secondary } : undefined}
              className={`tactile-btn w-full py-2 rounded-xl border-[1.8px] border-[#4A3525] text-[11px] font-black flex items-center justify-center gap-1.5 ${
                canFestival ? 'text-[#4A3525]' : 'bg-[#E5DDD4] text-[#7D6352] opacity-75'
              }`}
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span>
                {!isActive
                  ? 'Mở khóa vào Thứ 7 — Chủ Nhật (UTC+7)'
                  : festCdMs > 0
                  ? `Hồi chiêu Thả Đèn còn ${festCdMin} phút`
                  : `${theme.festivalBtnLabel} (+45đ & +35% Tiền 2p)`}
              </span>
            </button>
          </div>

          {/* 3. Thang 10 Mốc Thưởng Chung */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-black text-[#4A3525]">
                Thang 10 Mốc Thưởng Chung
              </span>
              {unclaimedList.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    if (onClaimAllMilestones) onClaimAllMilestones(unclaimedList);
                    try {
                      confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
                    } catch {
                      // ignore
                    }
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-[#63C784] border-[1.5px] border-[#4A3525] text-[9.5px] font-black text-[#FFFDF9] animate-pulse"
                >
                  Nhận Tất Cả ({unclaimedList.length})
                </button>
              )}
            </div>

            {/* Thẻ Mốc 10 Đặc Biệt (Nội Thất Giới Hạn 2D) */}
            {(() => {
              const m10 = FAIR_MILESTONES[9];
              const m10Ready = points >= m10.req && !grandClaimed;
              return (
                <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#FEF9C3] via-[#FFF3D6] to-[#FFE8F0] border-[2px] border-[#CA8A04] space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-16 h-16 rounded-2xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] p-1 shrink-0 flex items-center justify-center">
                      <LimitedFairDecorSVG decorId={theme.decorId} className="w-14 h-14" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[9.5px] font-black text-[#854D0E] uppercase tracking-wide">
                        Mốc 10 ({m10.req}đ) • Giải Đặc Biệt Giới Hạn
                      </div>
                      <div className="text-xs font-black text-[#4A3525] truncate">
                        {theme.decorName}
                      </div>
                      <p className="text-[9.5px] font-bold text-[#6E5644] leading-snug mt-0.5">
                        {hasThisDecor && !grandClaimed
                          ? 'Đã sở hữu! Nhận thay bằng Gói Hoàng Kim (+50 Xu + 2 Rương Vàng + 5 Vé)!'
                          : `${theme.decorDesc} (+30 Xu Chung)`}
                      </p>
                    </div>
                  </div>

                  {m10Ready ? (
                    <button
                      type="button"
                      onClick={() => handleClaimWithConfetti(m10)}
                      className="tactile-btn w-full py-2 rounded-xl bg-[#63C784] border-[1.8px] border-[#4A3525] text-xs font-black text-[#FFFDF9] flex items-center justify-center gap-1.5 animate-pulse"
                    >
                      <Gift className="w-4 h-4" />
                      <span>NHẬN MỐC 10 — MỞ KHÓA {theme.decorName.toUpperCase()}!</span>
                    </button>
                  ) : grandClaimed ? (
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 py-1.5 px-2 rounded-xl bg-[#E6F7EC] border-[1.5px] border-[#4A3525] text-[10px] font-black text-[#2F7D4E] flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Đã mở khóa {theme.decorName}!</span>
                      </div>
                      {onExitToLivingDecor && (
                        <button
                          type="button"
                          onClick={onExitToLivingDecor}
                          className="tactile-btn py-1.5 px-2.5 rounded-xl bg-[#FF9B71] border-[1.6px] border-[#4A3525] text-[10px] font-black text-[#4A3525] flex items-center gap-1 shrink-0"
                        >
                          <Home className="w-3.5 h-3.5" />
                          <span>Về Nhà Chung Trang Trí Ngay!</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="text-center text-[9.5px] font-extrabold text-[#854D0E]">
                      Còn thiếu {Math.max(0, m10.req - points)} điểm nữa để rước về Phòng Khách!
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Mốc 1..9 */}
            <div className="space-y-1.5">
              {FAIR_MILESTONES.slice(0, 9).map((m) => {
                const isClaimed = claimedSet.has(m.id);
                const isReady = points >= m.req && !isClaimed;
                return (
                  <div
                    key={m.id}
                    className={`p-2 rounded-xl border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2 ${
                      isReady ? 'bg-[#E6F7EC]' : isClaimed ? 'bg-[#F5EFE6] opacity-75' : 'bg-[#FFFDF9]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-black text-[#4A3525] flex items-center gap-1.5">
                        <span className="px-1.5 py-0.2 rounded-full bg-[#FFE082] border border-[#4A3525] text-[9px] tabular-nums">
                          Mốc {m.id} • {m.req}đ
                        </span>
                      </div>
                      <div className="text-[9.5px] font-bold text-[#6E5644] mt-0.5 truncate">
                        {m.label}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => handleClaimWithConfetti(m)}
                      className={`tactile-btn px-2.5 py-1.5 rounded-xl border-[1.5px] border-[#4A3525] text-[10px] font-black shrink-0 ${
                        isClaimed
                          ? 'bg-[#88C9A1] text-[#4A3525]'
                          : isReady
                          ? 'bg-[#63C784] text-[#FFFDF9] animate-pulse'
                          : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                      }`}
                    >
                      {isClaimed ? 'Đã nhận' : isReady ? 'Nhận Quà!' : `${m.req}đ`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Tủ Sưu Tầm 3 Món Nội Thất Giới Hạn Nhà Chung */}
          <div className="p-2.5 rounded-2xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] space-y-1.5">
            <div className="text-[10.5px] font-black text-[#4A3525]">
              Tủ Sưu Tầm 3 Nội Thất Giới Hạn Phòng Khách
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {FAIR_THEMES.map((t) => {
                const owned = unlockedDecors.has(t.decorId);
                return (
                  <div
                    key={t.decorId}
                    className={`p-1.5 rounded-xl border-[1.5px] border-[#4A3525] flex flex-col items-center text-center ${
                      owned ? 'bg-[#FEF9C3]' : 'bg-[#F3EFEA] opacity-70'
                    }`}
                  >
                    <LimitedFairDecorSVG decorId={t.decorId} className="w-10 h-10" />
                    <span className="text-[8.5px] font-black text-[#4A3525] leading-tight line-clamp-2 mt-0.5">
                      {t.decorName}
                    </span>
                    <span
                      className={`mt-0.5 px-1.5 py-0.2 rounded-full text-[7.5px] font-black border border-[#4A3525]/40 ${
                        owned ? 'bg-[#63C784] text-[#FFFDF9]' : 'bg-[#E5DDD4] text-[#7D6352]'
                      }`}
                    >
                      {owned ? 'Đã mở khóa' : 'Chưa mở'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
