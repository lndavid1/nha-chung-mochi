import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, Sparkles, Heart, ChefHat, Gift, Clock, CheckCircle2 } from 'lucide-react';
import {
  DROP_PACK_BY_ID,
  MAX_PATE_JARS,
  DAILY_PATE_COIN_CAP
} from './coopSupplySystem';
import { DropPackSVG, PateJarSVG } from './coopSupply2D';
import { formatMoney } from './tycoonConfig';

// =========================================================================
// 1. MODAL MỞ HỘP QUÀ TIẾP TẾ CẶP ĐÔI (PARTNER DROP) — 100% 2D VECTOR
// =========================================================================
export function PartnerDropModal({
  drop,
  incomePerMin = 60,
  onClaim,
  onClose
}) {
  const [claimedInfo, setClaimedInfo] = useState(null);
  const dragStartYRef = useRef(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  if (!drop) return null;
  const pack = DROP_PACK_BY_ID[drop.packId] || DROP_PACK_BY_ID.pack_coffee;
  const senderLabel = drop.fromName || (drop.fromRole === 'player1' ? 'Bạn ấy' : 'Đối tác');
  const pastryCashEst = Math.max(250, Math.round(incomePerMin * 3));

  const handleHeaderDown = (e) => {
    dragStartYRef.current = e.clientY;
  };
  const handleHeaderMove = (e) => {
    if (dragStartYRef.current === null) return;
    const dy = Math.max(0, e.clientY - dragStartYRef.current);
    setDragOffsetY(dy);
  };
  const handleHeaderUp = () => {
    if (dragOffsetY > 65) onClose();
    dragStartYRef.current = null;
    setDragOffsetY(0);
  };

  const handleOpenGift = () => {
    if (claimedInfo) {
      onClose();
      return;
    }
    try {
      confetti({
        particleCount: 55,
        spread: 68,
        origin: { y: 0.6 },
        colors: ['#FF8FA3', '#FFE082', '#88C9A1', '#7DD3FC', '#FFFDF9']
      });
    } catch {
      // ignore confetti error
    }
    const res = onClaim ? onClaim(drop) : null;
    setClaimedInfo(res || { summary: pack.rewardDesc });
  };

  return (
    <div
      className="fixed inset-0 z-[94] flex items-end sm:items-center justify-center bg-[#4A3525]/55 backdrop-blur-sm p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: dragOffsetY, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[356px] rounded-[28px] bg-[#FFF8F0] border-[2.6px] border-[#4A3525] shadow-2xl overflow-hidden"
      >
        {/* Header kéo xuống để đóng */}
        <div
          onPointerDown={handleHeaderDown}
          onPointerMove={handleHeaderMove}
          onPointerUp={handleHeaderUp}
          onPointerCancel={handleHeaderUp}
          className="px-4 pt-2.5 pb-2.5 bg-gradient-to-r from-[#FFD6E0] via-[#FFE9D6] to-[#FFF3D6] border-b-[2px] border-[#4A3525] flex items-center justify-between touch-none cursor-grab"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4 text-[#E85D75]" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-black text-[#4A3525] truncate">
                Quà Tiếp Tế Từ {senderLabel}
              </div>
              <div className="text-[10px] font-bold text-[#7D6352] truncate">
                Hộp quà cặp đôi đặt trước cổng siêu thị
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp quà"
            className="w-8 h-8 rounded-full bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center shrink-0 active:scale-95"
          >
            <X className="w-4 h-4 text-[#4A3525]" />
          </button>
        </div>

        {/* Nội dung chính */}
        <div className="p-4 space-y-3 text-center">
          <div className="mx-auto w-24 h-24 rounded-3xl bg-[#FFFDF9] border-[2px] border-[#4A3525] shadow-inner flex items-center justify-center relative">
            <DropPackSVG packId={pack.id} className="w-18 h-18" />
            <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-[#FF8FA3] border-[1.6px] border-[#4A3525] text-[9.5px] font-black text-[#FFFDF9] flex items-center gap-0.5">
              <Heart className="w-2.5 h-2.5 fill-current" />
              CO-OP
            </span>
          </div>

          <div>
            <h3 className="text-[15px] font-black text-[#4A3525]">{pack.name}</h3>
            <p className="text-[11px] font-bold text-[#7D6352] mt-0.5 leading-snug">
              {pack.rewardDesc}
            </p>
          </div>

          {/* Lời nhắn cặp đôi */}
          <div className="p-2.5 rounded-2xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] text-left relative">
            <div className="text-[9.5px] font-black uppercase tracking-wide text-[#E85D75] flex items-center gap-1 mb-0.5">
              <Heart className="w-3 h-3 fill-[#FF8FA3] text-[#E85D75]" />
              Lời nhắn từ {senderLabel}:
            </div>
            <p className="text-[12px] font-extrabold text-[#4A3525] leading-snug">
              "{drop.message || 'Cố lên sếp yêu, bán đắt hàng nha!'}"
            </p>
          </div>

          {/* Preview phần thưởng cụ thể */}
          <div className="p-2.5 rounded-2xl bg-[#E6F7EC] border-[1.6px] border-[#4A3525] text-[11px] font-black text-[#2F7D4E] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#E87A4D] shrink-0" />
            <span>
              {pack.id === 'pack_pastry'
                ? `+$${formatMoney(pastryCashEst)} tiền mặt + 1 Rương Gỗ`
                : pack.rewardDesc}
            </span>
          </div>

          {claimedInfo ? (
            <div className="space-y-2">
              <div className="p-2 rounded-xl bg-[#FEF9C3] border-[1.6px] border-[#4A3525] text-[11px] font-black text-[#854D0E] flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2E9E5B] shrink-0" />
                <span>{claimedInfo.summary || 'Đã nhận quà tiếp tế thành công!'}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="tactile-btn w-full py-2.5 rounded-2xl bg-[#63C784] border-2 border-[#4A3525] text-xs font-black text-[#FFFDF9]"
              >
                Cảm ơn {senderLabel} & Tiếp tục bán hàng!
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleOpenGift}
              className="tactile-btn w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF8FA3] to-[#FFB7C5] border-2 border-[#4A3525] text-[13px] font-black text-[#4A3525] flex items-center justify-center gap-1.5 shadow-md"
            >
              <Gift className="w-4 h-4" />
              <span>Mở Quà Tiếp Tế Ngay!</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// =========================================================================
// 2. THẺ NỔI QUẦY KÝ GỬI "PATE NHÀ LÀM ĐỘC QUYỀN" (KHI CHẠM TRỰC TIẾP TRÊN MAP)
// =========================================================================
export function PateStandPanel({
  pateStand,
  onClose,
  onExitToKitchen,
  onOpenCoopSupplyTab
}) {
  const jars = Math.max(0, pateStand?.jars || 0);
  const premiumJars = Math.max(0, pateStand?.premiumJars || 0);
  const normalJars = Math.max(0, jars - premiumJars);
  const dailyCoins = Math.max(0, pateStand?.dailyCoins?.earned ?? pateStand?.dailyCoinsEarned ?? 0);
  const soldTotal = Math.max(0, pateStand?.totalSold ?? pateStand?.soldTotal ?? 0);
  const isEmpty = jars <= 0;

  return (
    <div className="fixed inset-x-0 bottom-[calc(6.6rem+env(safe-area-inset-bottom))] z-[65] px-2 flex justify-center pointer-events-none">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto w-full max-w-[388px] rounded-[24px] bg-[#FFF8F0] border-[2.4px] border-[#4A3525] shadow-2xl overflow-hidden"
      >
      {/* Header */}
      <div className="px-3.5 py-2 bg-[#FFE082] border-b-[2px] border-[#4A3525] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#FFFDF9] border-[1.6px] border-[#4A3525] flex items-center justify-center shrink-0">
            <PateJarSVG premium={premiumJars > 0 || isEmpty} className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-[#4A3525] truncate">
              Quầy Ký Gửi Pate Nhà Làm (x15)
            </div>
            <div className="text-[10px] font-bold text-[#7D6352] truncate">
              Đặc sản từ Bếp Nhà Chung • Rơi thẳng Xu Phòng!
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng quầy Pate"
          className="w-7 h-7 rounded-full bg-[#FFFDF9] border-[1.6px] border-[#4A3525] flex items-center justify-center shrink-0"
        >
          <X className="w-3.5 h-3.5 text-[#4A3525]" />
        </button>
      </div>

      {/* Body */}
      <div className="p-3 space-y-2.5">
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="p-2 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#4A3525]">
            <div className="text-[9.5px] font-bold text-[#7D6352]">Trên kệ</div>
            <div className="text-sm font-black text-[#4A3525] tabular-nums">
              {jars}/{MAX_PATE_JARS} hũ
            </div>
          </div>
          <div className="p-2 rounded-xl bg-[#FEF9C3] border-[1.5px] border-[#4A3525]">
            <div className="text-[9.5px] font-bold text-[#854D0E]">Hũ 3★ (x15)</div>
            <div className="text-sm font-black text-[#92400E] tabular-nums">
              {premiumJars} hũ
            </div>
          </div>
          <div className="p-2 rounded-xl bg-[#E6F7EC] border-[1.5px] border-[#4A3525]">
            <div className="text-[9.5px] font-bold text-[#2F7D4E]">Xu hôm nay</div>
            <div className="text-sm font-black text-[#2F7D4E] tabular-nums">
              {dailyCoins}/{DAILY_PATE_COIN_CAP}
            </div>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-[#FFFDF9] border-[1.4px] border-[#4A3525]/25 text-[10.5px] font-bold text-[#6E5644] leading-snug">
          {isEmpty ? (
            <span>
              Kệ đang trống! Về <strong>Nhà Bếp</strong> nấu Pate hoặc mở <strong>Tủ Lạnh (Ngăn 1)</strong> rồi bấm <strong>Ký Gửi Siêu Thị</strong> (1 phần = 3 hũ).
            </span>
          ) : (
            <span>
              Đang bày bán <strong>{premiumJars} hũ 3★</strong> (+4 Xu/hũ, giá x15) &{' '}
              <strong>{normalJars} hũ thường</strong> (+2 Xu/hũ, giá x12). Tổng đã bán:{' '}
              <strong>{soldTotal} hũ</strong>.
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {onExitToKitchen && (
            <button
              type="button"
              onClick={onExitToKitchen}
              className="tactile-btn py-2 px-2.5 rounded-xl bg-[#FF9B71] border-[1.8px] border-[#4A3525] text-[11px] font-black text-[#4A3525] flex items-center justify-center gap-1"
            >
              <ChefHat className="w-3.5 h-3.5 shrink-0" />
              <span>Về Nhà Bếp nấu Pate!</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onOpenCoopSupplyTab) onOpenCoopSupplyTab();
            }}
            className={`tactile-btn py-2 px-2.5 rounded-xl bg-[#88C9A1] border-[1.8px] border-[#4A3525] text-[11px] font-black text-[#4A3525] flex items-center justify-center gap-1 ${
              onExitToKitchen ? '' : 'col-span-2'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Mở Tiếp Tế Cặp Đôi</span>
          </button>
        </div>
      </div>
      </motion.div>
    </div>
  );
}
