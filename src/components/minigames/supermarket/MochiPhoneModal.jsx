import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, MessageCircle, MapPin, Clock, Sparkles, CheckCircle2 } from 'lucide-react';
import { formatMoney } from './tycoonConfig';
import { formatCountdownMmSs } from './weatherSystem';
import {
  CONTACTS_META,
  AI_REVIEW_COOLDOWN_MS,
  computeMapsBreakdown
} from './phoneSystem';

const INK = '#4A3525';

// =========================================================================
// 1. ICON ĐIỆN THOẠI SẾP 2D VECTOR SVG (CHO NÚT TRÒN HUD 42×42px)
// =========================================================================
export function PhoneIconSVG({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className="shrink-0">
      <rect x="8" y="3" width="20" height="30" rx="5" fill="#7DD3FC" stroke={INK} strokeWidth="2.4" />
      <rect x="10.5" y="7" width="15" height="20" rx="2.5" fill="#FFFDF9" stroke={INK} strokeWidth="1.6" />
      {/* Loa thoại trên */}
      <line x1="15.5" y1="5.2" x2="20.5" y2="5.2" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      {/* Bong bóng chat mini trên màn hình */}
      <rect x="12.5" y="10" width="9" height="4.5" rx="2" fill="#FFE082" stroke={INK} strokeWidth="1.2" />
      <rect x="15" y="16.5" width="8.5" height="4.5" rx="2" fill="#88C9A1" stroke={INK} strokeWidth="1.2" />
      {/* Nút home đáy */}
      <circle cx="18" cy="30" r="1.4" fill={INK} />
    </svg>
  );
}

// =========================================================================
// 2. 6 AVATAR NHÂN VẬT LIÊN HỆ 2D VECTOR SẮC NÉT (KHÔNG EMOJI!)
// =========================================================================
export function ContactAvatarSVG({ contactId = 'corgi', size = 40 }) {
  const meta = CONTACTS_META[contactId] || CONTACTS_META.corgi;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="shrink-0">
      <circle cx="24" cy="24" r="22" fill={meta.bg} stroke={INK} strokeWidth="2.4" />

      {/* 1. Bếp Trưởng Mèo (Mũ bếp trắng + mặt mèo cam) */}
      {contactId === 'chef' && (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <path d="M16 18 C13 15 15 9 20 10 C22 7 26 7 28 10 C33 9 35 15 32 18 Z" fill="#FFFDF9" />
          <circle cx="24" cy="28" r="10.5" fill="#FDE68A" />
          <circle cx="20.5" cy="27.5" r="1.5" fill={INK} stroke="none" />
          <circle cx="27.5" cy="27.5" r="1.5" fill={INK} stroke="none" />
          <path d="M21.5 31.5 Q24 33.5 26.5 31.5" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 2. Nhà Cung Cấp Cáo (Tai nhọn cáo cam + má kem) */}
      {contactId === 'fox' && (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <polygon points="13,22 12,10 21,17" fill="#FB923C" />
          <polygon points="35,22 36,10 27,17" fill="#FB923C" />
          <ellipse cx="24" cy="28" rx="11.5" ry="9.5" fill="#FB923C" />
          <path d="M13 29 Q24 25 35 29 Q24 38 13 29 Z" fill="#FFFDF9" />
          <circle cx="20" cy="26.5" r="1.5" fill={INK} stroke="none" />
          <circle cx="28" cy="26.5" r="1.5" fill={INK} stroke="none" />
          <circle cx="24" cy="30.5" r="1.8" fill={INK} stroke="none" />
        </g>
      )}

      {/* 3. TikToker Thỏ (Tai thỏ dài hồng + kính râm pastel) */}
      {contactId === 'bunny' && (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <ellipse cx="18" cy="14" rx="3.4" ry="8.5" fill="#FFFDF9" />
          <ellipse cx="30" cy="14" rx="3.4" ry="8.5" fill="#FFFDF9" />
          <ellipse cx="18" cy="14.5" rx="1.5" ry="5.2" fill="#FFB7C5" stroke="none" />
          <ellipse cx="30" cy="14.5" rx="1.5" ry="5.2" fill="#FFB7C5" stroke="none" />
          <circle cx="24" cy="29" r="10" fill="#FFFDF9" />
          {/* Kính trendy */}
          <rect x="15.5" y="25" width="7.2" height="5" rx="2" fill="#F472B6" />
          <rect x="25.3" y="25" width="7.2" height="5" rx="2" fill="#F472B6" />
          <line x1="22.7" y1="27.5" x2="25.3" y2="27.5" />
          <path d="M22 33 Q24 34.8 26 33" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 4. Corgi Giám Đốc (Tai to Corgi + cà vạt đỏ) */}
      {contactId === 'corgi' && (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <polygon points="13,23 11,11 21,18" fill="#F59E0B" />
          <polygon points="35,23 37,11 27,18" fill="#F59E0B" />
          <ellipse cx="24" cy="27" rx="11" ry="9.5" fill="#FBBF24" />
          <ellipse cx="24" cy="30" rx="6.5" ry="5.5" fill="#FFFDF9" stroke="none" />
          <circle cx="20" cy="25.5" r="1.5" fill={INK} stroke="none" />
          <circle cx="28" cy="25.5" r="1.5" fill={INK} stroke="none" />
          <circle cx="24" cy="29" r="1.7" fill={INK} stroke="none" />
          <polygon points="24,36 27,41 24,44 21,41" fill="#EF4444" />
        </g>
      )}

      {/* 5. Đánh Giá Viên Ba Tư (Mèo trắng lông xù + kính tròn tri thức) */}
      {contactId === 'persian' && (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <polygon points="14,22 14,13 21,18" fill="#FFFDF9" />
          <polygon points="34,22 34,13 27,18" fill="#FFFDF9" />
          <ellipse cx="24" cy="28" rx="11.5" ry="10" fill="#FFFDF9" />
          <circle cx="19.5" cy="27" r="3.6" fill="#E0F2FE" />
          <circle cx="28.5" cy="27" r="3.6" fill="#E0F2FE" />
          <line x1="23.1" y1="27" x2="24.9" y2="27" />
          <circle cx="19.5" cy="27" r="1.2" fill={INK} stroke="none" />
          <circle cx="28.5" cy="27" r="1.2" fill={INK} stroke="none" />
          <path d="M22 33 Q24 34.5 26 33" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* 6. Đối Tác Nhà Chung (Nhân vật đáng yêu kèm trái tim hồng) */}
      {contactId === 'partner' && (
        <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <circle cx="24" cy="26" r="11" fill="#FFE4C4" />
          <path d="M13 24 C14 15 34 15 35 24 C30 20 18 20 13 24 Z" fill="#5C4033" />
          <circle cx="20" cy="27" r="1.4" fill={INK} stroke="none" />
          <circle cx="28" cy="27" r="1.4" fill={INK} stroke="none" />
          <ellipse cx="17" cy="29.5" rx="2" ry="1.1" fill="#FFB7C5" stroke="none" />
          <ellipse cx="31" cy="29.5" rx="2" ry="1.1" fill="#FFB7C5" stroke="none" />
          <path d="M21.5 31 Q24 33 26.5 31" strokeLinecap="round" fill="none" />
          {/* Trái tim nhỏ góc trên phải */}
          <path
            d="M36 14 C36 11.5 39 11.5 39 14 C39 11.5 42 11.5 42 14 C42 16.5 39 19 39 19 C39 19 36 16.5 36 14 Z"
            fill="#F472B6"
            strokeWidth="1.4"
          />
        </g>
      )}
    </svg>
  );
}

// =========================================================================
// 3. DÃY 5 NGÔI SAO 2D VECTOR ĐỔ MÀU CHÍNH XÁC THEO SỐ THẬP PHÂN (4.6 ★)
// =========================================================================
function StarRow2D({ rating = 4.0, size = 18 }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[0, 1, 2, 3, 4].map((idx) => {
        const fillPct = Math.max(0, Math.min(1, rating - idx));
        const clipId = `star_clip_${idx}_${Math.round(rating * 10)}`;
        return (
          <svg key={idx} width={size} height={size} viewBox="0 0 24 24" fill="none">
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={24 * fillPct} height="24" />
              </clipPath>
            </defs>
            <path
              d="M12 2.5 L14.9 8.4 L21.4 9.3 L16.7 13.9 L17.8 20.4 L12 17.3 L6.2 20.4 L7.3 13.9 L2.6 9.3 L9.1 8.4 Z"
              fill="#E6DDD0"
              stroke={INK}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {fillPct > 0 && (
              <path
                d="M12 2.5 L14.9 8.4 L21.4 9.3 L16.7 13.9 L17.8 20.4 L12 17.3 L6.2 20.4 L7.3 13.9 L2.6 9.3 L9.1 8.4 Z"
                fill="#FACC15"
                stroke={INK}
                strokeWidth="1.8"
                strokeLinejoin="round"
                clipPath={`url(#${clipId})`}
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}

// =========================================================================
// 4. MODAL ĐIỆN THOẠI SẾP (MOCHICHAT & MOCHI MAPS) — SWIPE-DOWN-TO-CLOSE
// =========================================================================
export default function MochiPhoneModal({
  open,
  state,
  cleanliness = 100,
  checkoutCongested = false,
  nowTs = Date.now(),
  onClose,
  onChooseDilemma,
  onReplyReview,
  onRequestAiReview
}) {
  const [tab, setTab] = useState('chat'); // 'chat' | 'maps'
  const [aiLoading, setAiLoading] = useState(false);

  if (!open) return null;

  const phone = state.phone || {};
  const pending =
    phone.pendingDilemma && (phone.pendingDilemma.expiresAt || 0) > nowTs
      ? phone.pendingDilemma
      : null;
  const activeBuff =
    phone.activeBuff && (phone.activeBuff.expiresAt || 0) > nowTs ? phone.activeBuff : null;
  const recentChats = phone.recentChats || [];
  const recentReviews = phone.recentReviews || [];
  const unreadReviewsCount = recentReviews.filter((r) => !r.replied).length;

  const breakdown = computeMapsBreakdown(state, { cleanliness, checkoutCongested });
  const displayRating = Number(((phone.rating + breakdown.rating) * 0.5).toFixed(1));
  const tier = breakdown.tier;

  const aiRemainMs = Math.max(0, (phone.aiReviewUsedAt || 0) + AI_REVIEW_COOLDOWN_MS - nowTs);
  const aiReady = aiRemainMs <= 0 && !aiLoading;

  const handleAskAi = async () => {
    if (!aiReady || !onRequestAiReview) return;
    setAiLoading(true);
    try {
      await onRequestAiReview();
    } finally {
      setAiLoading(false);
    }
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
        className="relative z-10 w-full max-w-[430px] max-h-[86dvh] flex flex-col bg-[#FFFDF9] rounded-t-[32px] border-t-[4px] border-x-[4px] border-[#4A3525] shadow-2xl pointer-events-auto overflow-hidden"
      >
        {/* Tai thỏ / loa thoại 2D mô phỏng khung điện thoại Cozy */}
        <div className="pt-2 pb-1.5 px-4 bg-[#D8F0FC] flex items-center justify-between cursor-grab">
          <span className="text-[9.5px] font-black text-[#4A3525]/70 tabular-nums">MOCHI OS</span>
          <div className="w-16 h-2 rounded-full bg-[#4A3525]/25 border border-[#4A3525]/30" />
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#FFFDF9] border-2 border-[#4A3525] flex items-center justify-center text-[#4A3525] active:scale-90"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Thanh chuyển 2 ứng dụng: MochiChat | Mochi Maps (★) */}
        <div className="px-3.5 pb-2.5 pt-1 bg-[#D8F0FC] border-b-2 border-[#4A3525] grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`relative py-2 px-2 rounded-2xl border-2 border-[#4A3525] text-[11.5px] font-black flex items-center justify-center gap-1.5 transition-all ${
              tab === 'chat'
                ? 'bg-[#FFE082] text-[#4A3525] shadow-sm'
                : 'bg-[#FFFDF9]/85 text-[#7D6352]'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>MochiChat</span>
            {pending && (
              <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#FF5A5F] text-[9px] font-black text-[#FFFDF9] inline-flex items-center justify-center">
                1
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('maps')}
            className={`relative py-2 px-2 rounded-2xl border-2 border-[#4A3525] text-[11.5px] font-black flex items-center justify-center gap-1.5 transition-all ${
              tab === 'maps'
                ? 'bg-[#FFE082] text-[#4A3525] shadow-sm'
                : 'bg-[#FFFDF9]/85 text-[#7D6352]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span className="tabular-nums">Mochi Maps ({displayRating}★)</span>
            {unreadReviewsCount > 0 && (
              <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#FF5A5F] text-[9px] font-black text-[#FFFDF9] inline-flex items-center justify-center tabular-nums">
                {unreadReviewsCount}
              </span>
            )}
          </button>
        </div>

        {/* Nội dung cuộn */}
        <div
          style={{ overscrollBehavior: 'contain' }}
          className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3"
        >
          {/* Thanh Buff Điện Thoại đang chạy */}
          {activeBuff && (
            <div className="px-3 py-2 rounded-2xl bg-[#DCFCE7] border-2 border-[#15803D] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="w-4 h-4 text-[#15803D] shrink-0" />
                <span className="text-[11px] font-black text-[#166534] truncate">
                  {activeBuff.label}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#FFFDF9] border border-[#15803D] text-[10px] font-black text-[#166534] tabular-nums shrink-0">
                {formatCountdownMmSs(Math.ceil((activeBuff.expiresAt - nowTs) / 1000))}
              </span>
            </div>
          )}

          {/* ======================= TAB 1: MOCHICHAT ======================= */}
          {tab === 'chat' ? (
            <div className="space-y-3">
              {pending ? (
                <div className="p-3 rounded-2xl bg-[#FFF8E6] border-2 border-[#4A3525] shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <ContactAvatarSVG contactId={pending.contactId} size={42} />
                      <div className="min-w-0">
                        <div className="text-[12px] font-black text-[#4A3525] truncate">
                          {pending.contactName}
                        </div>
                        <div className="text-[9.5px] font-extrabold text-[#7D6352] truncate">
                          {pending.contactRole}
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FF5A5F] text-[#FFFDF9] text-[9.5px] font-black tabular-nums inline-flex items-center gap-1 shrink-0">
                      <Clock className="w-2.5 h-2.5" />
                      {formatCountdownMmSs(Math.ceil((pending.expiresAt - nowTs) / 1000))}
                    </span>
                  </div>

                  {/* Bong bóng tin nhắn đến */}
                  <div className="p-2.5 rounded-2xl rounded-tl-sm bg-[#FFFDF9] border-[1.6px] border-[#4A3525] text-[11.5px] font-extrabold text-[#4A3525] leading-snug">
                    “{pending.message}”
                  </div>

                  {/* 2 Nút Lựa Chọn A / B */}
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { key: 'A', opt: pending.optionA, bg: 'bg-[#88C9A1]' },
                      { key: 'B', opt: pending.optionB, bg: 'bg-[#FFE082]' }
                    ].map(({ key, opt, bg }) => {
                      const canAfford = !opt.costCash || state.cash >= opt.costCash;
                      return (
                        <button
                          key={key}
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onChooseDilemma(pending, key)}
                          className={`w-full p-2.5 rounded-2xl border-2 border-[#4A3525] text-left flex items-center justify-between gap-2 active:scale-[0.98] transition-transform ${
                            canAfford ? bg : 'bg-[#E5DDD4] opacity-65'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-[11.5px] font-black text-[#4A3525]">
                              {key}. {opt.title}
                            </div>
                            <div className="text-[9.5px] font-extrabold text-[#4A3525]/85">
                              {opt.desc}
                            </div>
                          </div>
                          <span className="px-2 py-1 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#4A3525] text-[10px] font-black text-[#4A3525] tabular-nums shrink-0">
                            {opt.costCash > 0
                              ? `-$${formatMoney(opt.costCash)}`
                              : opt.rewardCash > 0
                              ? `+$${formatMoney(opt.rewardCash)}`
                              : 'Miễn phí'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-[#F6F1EA] border-2 border-dashed border-[#B8A694] text-center space-y-1">
                  <div className="text-[11.5px] font-black text-[#4A3525]">
                    Chưa có tin nhắn tình huống mới
                  </div>
                  <p className="text-[10px] font-bold text-[#7D6352]">
                    Nhà cung cấp, TikToker Thỏ và Đối tác Co-op sẽ nhắn kèo mới sau ít phút nữa!
                  </p>
                </div>
              )}

              {/* Lịch sử 8 cuộc trò chuyện gần nhất */}
              {recentChats.length > 0 && (
                <div className="space-y-1.5 pb-2">
                  <div className="text-[11px] font-black text-[#7D6352]">
                    Lịch Sử Quyết Định ({phone.totalDecisions || 0})
                  </div>
                  {recentChats.map((c) => (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.5px] border-[#4A3525]/35 flex items-start gap-2"
                    >
                      <ContactAvatarSVG contactId={c.contactId} size={32} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[10.5px] font-black text-[#4A3525]">
                          {c.contactName}
                        </div>
                        <div className="text-[9.5px] font-bold text-[#5C4735] leading-snug">
                          Bạn chọn: <span className="font-black text-[#2E9E5B]">{c.choiceTitle}</span> — {c.outcome}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* ======================= TAB 2: MOCHI MAPS (★) ======================= */
            <div className="space-y-3 pb-2">
              {/* Thẻ tổng quan điểm sao & 4 thanh chẩn đoán */}
              <div className="p-3 rounded-2xl bg-[#FFF8EC] border-2 border-[#4A3525] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[26px] font-black text-[#4A3525] leading-none tabular-nums">
                        {displayRating.toFixed(1)}
                      </span>
                      <StarRow2D rating={displayRating} size={17} />
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1.5">
                      <span
                        style={{ backgroundColor: tier.bg, color: tier.text }}
                        className="px-2 py-0.5 rounded-full text-[9.5px] font-black border border-current/30"
                      >
                        {tier.title}
                      </span>
                    </div>
                    <div className="text-[10px] font-black text-[#2E9E5B] mt-1">
                      {tier.bonusLabel}
                    </div>
                    {breakdown.capReason && (
                      <div className="text-[9px] font-extrabold text-[#B45309] mt-0.5 leading-snug">
                        {breakdown.capReason}
                      </div>
                    )}
                  </div>

                  {/* Nút tùy chọn Xin 1 Review Từ AI (5 phút hồi chiêu, an toàn quota) */}
                  <button
                    type="button"
                    disabled={!aiReady}
                    onClick={handleAskAi}
                    className={`px-2.5 py-2 rounded-2xl border-2 border-[#4A3525] text-[9.5px] font-black flex flex-col items-center justify-center gap-0.5 shrink-0 active:scale-95 ${
                      aiReady ? 'bg-[#E9D5FF] text-[#581C87]' : 'bg-[#E5DDD4] text-[#7D6352] opacity-70'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="tabular-nums">
                      {aiLoading
                        ? 'Đang viết...'
                        : aiReady
                        ? 'Xin Review AI'
                        : formatCountdownMmSs(Math.ceil(aiRemainMs / 1000))}
                    </span>
                  </button>
                </div>

                {/* 4 Thanh mini chẩn đoán */}
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: 'Sạch sẽ', pct: breakdown.cleanPct, col: '#22C55E' },
                    { label: 'Thu ngân', pct: breakdown.checkoutPct, col: '#38BDF8' },
                    { label: 'Đa dạng', pct: breakdown.varietyPct, col: '#A855F7' },
                    { label: 'Thiện cảm', pct: breakdown.goodwillPct, col: '#F59E0B' }
                  ].map((m) => (
                    <div key={m.label} className="space-y-0.5">
                      <div className="flex justify-between text-[8.5px] font-black text-[#5C4735] tabular-nums">
                        <span>{m.label}</span>
                        <span>{m.pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#4A3525]/15 overflow-hidden">
                        <div
                          style={{ width: `${m.pct}%`, backgroundColor: m.col }}
                          className="h-full rounded-full transition-all duration-300"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Danh sách Review khách hàng + Nút phản hồi 1 chạm */}
              <div className="space-y-2">
                <div className="text-[11px] font-black text-[#4A3525]">
                  Đánh Giá Khách Hàng Gần Đây ({recentReviews.length})
                </div>

                {recentReviews.length === 0 ? (
                  <div className="p-3 rounded-2xl bg-[#F6F1EA] border border-dashed border-[#B8A694] text-center text-[10.5px] font-bold text-[#7D6352]">
                    Khách hàng đang trải nghiệm siêu thị và sẽ gửi đánh giá đầu tiên sau ít giây!
                  </div>
                ) : (
                  recentReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[11px] font-black text-[#4A3525] truncate">
                            {rev.author}
                          </span>
                          <span className="px-1.5 py-0.2 rounded-full bg-[#F3ECE2] text-[8.5px] font-extrabold text-[#7D6352]">
                            {rev.tag}
                          </span>
                        </div>
                        <StarRow2D rating={rev.stars} size={13} />
                      </div>

                      <p className="text-[10.5px] font-bold text-[#4A3525] leading-snug">
                        “{rev.text}”
                      </p>

                      {rev.replied ? (
                        <div className="px-2.5 py-1.5 rounded-xl bg-[#EEF9F2] border border-[#88C9A1] text-[9.5px] font-extrabold text-[#2E7D52] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Sếp Mochi: {rev.replyText}</span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {(rev.replies || []).map(([btnLabel, fullReply], idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onReplyReview(rev.id, fullReply)}
                              className="px-2.5 py-1 rounded-xl bg-[#FFE082] border-[1.5px] border-[#4A3525] text-[9.5px] font-black text-[#4A3525] active:scale-95"
                            >
                              {btnLabel} (+Thưởng & ★)
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
