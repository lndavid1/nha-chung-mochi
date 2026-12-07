import React, { useEffect, useRef } from 'react';
import { formatCash, formatCurrency, estimateLocationIncomePerMinute, estimateEmpireIncome, getReputationStars } from './sushiConfig';
import { SUSHI_LOCATIONS } from './sushiLocationsConfig';
import { useViewportMode } from '../../../hooks/useViewportMode';

const INK = '#4A3525';

// 5 hình minh họa kiến trúc 2D Vector SVG đặc trưng riêng cho 5 Quốc Gia (0 emoji thô!)
function LocationThumbSVG({ locIdx }) {
  if (locIdx === 0) {
    // 1. Nhật Bản: Phố Cổ Kyoto — Mái ngói xanh than + Rèm Noren + Cổng Torii & Hoa Anh Đào
    return (
      <svg viewBox="0 0 64 52" className="w-16 h-14 shrink-0 rounded-xl border-2 border-[#4A3525]/30 bg-[#C7DFB2]">
        <rect x="8" y="23" width="44" height="23" rx="2" fill="#FFF7EB" stroke={INK} strokeWidth="1.8" />
        <polygon points="4,24 30,9 56,24" fill="#334155" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <line x1="18" y1="16" x2="42" y2="16" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="19" y="30" width="22" height="10" rx="1.5" fill="#1E3A8A" stroke={INK} strokeWidth="1.4" />
        <line x1="26" y1="30" x2="26" y2="40" stroke="#FFFDF9" strokeWidth="1.1" />
        <line x1="34" y1="30" x2="34" y2="40" stroke="#FFFDF9" strokeWidth="1.1" />
        <circle cx="52" cy="14" r="8.5" fill="#F472B6" stroke={INK} strokeWidth="1.4" />
        <circle cx="48" cy="11" r="5" fill="#FBCFE8" />
        <circle cx="55" cy="12" r="3" fill="#FFF1F2" />
      </svg>
    );
  }
  if (locIdx === 1) {
    // 2. Ý: Quảng Trường Tuscany — Tháp nghiêng + Lò Pizza gạch nung + Cây Ô-liu & Nho
    return (
      <svg viewBox="0 0 64 52" className="w-16 h-14 shrink-0 rounded-xl border-2 border-[#4A3525]/30 bg-[#FEF3C7]">
        {/* Tháp nghiêng Ý phía sau */}
        <g transform="rotate(8 16 44)">
          <rect x="9" y="10" width="12" height="34" rx="1.5" fill="#FFFDF9" stroke={INK} strokeWidth="1.6" />
          <line x1="9" y1="18" x2="21" y2="18" stroke={INK} strokeWidth="1.2" />
          <line x1="9" y1="26" x2="21" y2="26" stroke={INK} strokeWidth="1.2" />
          <line x1="9" y1="34" x2="21" y2="34" stroke={INK} strokeWidth="1.2" />
        </g>
        {/* Nhà Trattoria mái gạch nung & lò Pizza vòm */}
        <rect x="24" y="22" width="32" height="24" rx="2" fill="#FDE68A" stroke={INK} strokeWidth="1.8" />
        <polygon points="21,23 40,11 59,23" fill="#C2410C" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        {/* Vòm lò nướng Pizza lửa hồng */}
        <path d="M33 46 L33 34 A7 7 0 0 1 47 34 L47 46 Z" fill="#7C2D12" stroke={INK} strokeWidth="1.5" />
        <path d="M36 46 Q40 37 44 46 Z" fill="#F97316" />
        <ellipse cx="55" cy="36" rx="5.5" ry="9" fill="#15803D" stroke={INK} strokeWidth="1.3" />
      </svg>
    );
  }
  if (locIdx === 2) {
    // 3. Hàn Quốc: Làng Cổ Bukchon — Mái nhà Hanok cong uốn + Đèn lồng đỏ-xanh Cheongsachorong
    return (
      <svg viewBox="0 0 64 52" className="w-16 h-14 shrink-0 rounded-xl border-2 border-[#4A3525]/30 bg-[#DBEAFE]">
        <rect x="12" y="25" width="40" height="21" rx="1.5" fill="#FFF8EE" stroke={INK} strokeWidth="1.8" />
        {/* Mái ngói Hanok cong 2 đầu */}
        <path d="M4 23 Q32 10 60 23 L54 27 Q32 19 10 27 Z" fill="#334155" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        {/* Cửa nan gỗ truyền thống */}
        <rect x="22" y="30" width="20" height="16" fill="#D97706" stroke={INK} strokeWidth="1.5" />
        <line x1="32" y1="30" x2="32" y2="46" stroke={INK} strokeWidth="1.3" />
        <line x1="22" y1="38" x2="42" y2="38" stroke={INK} strokeWidth="1.2" />
        {/* 2 Đèn lồng Hàn đỏ-xanh */}
        <rect x="12" y="28" width="5" height="4" rx="1" fill="#EF4444" stroke={INK} strokeWidth="1" />
        <rect x="12" y="32" width="5" height="4" rx="1" fill="#2563EB" stroke={INK} strokeWidth="1" />
        <rect x="47" y="28" width="5" height="4" rx="1" fill="#EF4444" stroke={INK} strokeWidth="1" />
        <rect x="47" y="32" width="5" height="4" rx="1" fill="#2563EB" stroke={INK} strokeWidth="1" />
      </svg>
    );
  }
  if (locIdx === 3) {
    // 4. Pháp: Đại Lộ Montmartre — Tháp Eiffel + Mái vòm Bistro sắt rèn & Hoa Oải Hương
    return (
      <svg viewBox="0 0 64 52" className="w-16 h-14 shrink-0 rounded-xl border-2 border-[#4A3525]/30 bg-[#EDE9FE]">
        {/* Tháp Eiffel phía sau */}
        <path d="M16 7 L11 45 L15 45 Q16 37 17 45 L21 45 Z" fill="#64748B" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <line x1="12.5" y1="28" x2="19.5" y2="28" stroke={INK} strokeWidth="1.5" />
        {/* Bistro Paris mái sọc đỏ-kem */}
        <rect x="25" y="24" width="32" height="22" rx="2" fill="#FFFDF9" stroke={INK} strokeWidth="1.7" />
        <path d="M23 24 L59 24 L56 17 L26 17 Z" fill="#7C3AED" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M31 24 L31 17 M39 24 L39 17 M47 24 L47 17" stroke="#FEF3C7" strokeWidth="2.4" />
        <rect x="33" y="31" width="16" height="15" rx="7" fill="#BAE6FD" stroke={INK} strokeWidth="1.4" />
        {/* Cụm hoa Oải Hương tím */}
        <circle cx="8" cy="40" r="4" fill="#8B5CF6" />
        <circle cx="12" cy="43" r="3.5" fill="#A78BFA" />
      </svg>
    );
  }
  // 5. Việt Nam: Phố Cổ Hội An — Tường vàng mái ngói rêu, Chùa Cầu & Đèn lồng lụa đỏ-vàng
  return (
    <svg viewBox="0 0 64 52" className="w-16 h-14 shrink-0 rounded-xl border-2 border-[#4A3525]/30 bg-[#FEF08A]">
      {/* Dòng sông Hoài xanh ngọc đáy thẻ */}
      <rect x="0" y="39" width="64" height="13" fill="#0D9488" />
      <path d="M6 45 Q16 42 26 45 T46 45 T60 45" fill="none" stroke="#99F6E4" strokeWidth="1.5" />
      {/* Nhà cổ tường vàng Hội An + mái ngói âm dương */}
      <rect x="12" y="20" width="40" height="21" rx="1.5" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
      <polygon points="8,21 32,9 56,21" fill="#78350F" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="25" y="27" width="14" height="14" rx="1.5" fill="#92400E" stroke={INK} strokeWidth="1.4" />
      {/* Dây đèn lồng lụa Hội An rực rỡ */}
      <path d="M8 22 Q32 28 56 22" fill="none" stroke={INK} strokeWidth="1.2" />
      <ellipse cx="18" cy="25" rx="3.5" ry="4.5" fill="#EF4444" stroke={INK} strokeWidth="1.2" />
      <ellipse cx="32" cy="27" rx="3.5" ry="4.5" fill="#F97316" stroke={INK} strokeWidth="1.2" />
      <ellipse cx="46" cy="25" rx="3.5" ry="4.5" fill="#EC4899" stroke={INK} strokeWidth="1.2" />
    </svg>
  );
}

// Icon khóa/xây dựng 2D SVG nhỏ gọn thay thế emoji thô
function ComingSoonIconSvg() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" className="shrink-0" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="2" fill="#D97706" stroke={INK} strokeWidth="1.4" />
      <path d="M5.5 7 V5 A2.5 2.5 0 0 1 10.5 5 V7" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function SushiEmpireMapModal({
  open,
  state,
  onClose,
  onSwitchLocation,
  onUnlockLocation
}) {
  const { isTablet, isTabletLandscape } = useViewportMode();
  const openedAtRef = useRef(0);

  useEffect(() => {
    if (open) {
      openedAtRef.current = performance.now();
    }
  }, [open]);

  const handleBackdropPointerDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (performance.now() - openedAtRef.current < 350) return;
    onClose();
  };

  if (!open) return null;

  const curIdx = state?.currentLocation || 0;
  const unlocked = state?.unlockedLocations || [0];
  const cash = state?.cash || 0;
  const stars = getReputationStars(state);
  const emp = estimateEmpireIncome(state);
  const loc0Snap = curIdx === 0 ? state : state?.locationsData?.[0];
  const loc0ExpLv = loc0Snap?.expansionLv || 1;
  const comingSoonCount = SUSHI_LOCATIONS.filter((l) => l.comingSoon).length;

  return (
    <div
      className={`fixed inset-0 z-[225] flex ${
        isTabletLandscape
          ? 'items-stretch justify-end p-3 bg-[#1E140E]/20'
          : 'items-end justify-center p-2.5 pb-[calc(env(safe-area-inset-bottom)+10px)] bg-[#1E140E]/55'
      }`}
      onPointerDown={handleBackdropPointerDown}
    >
      <div
        className={`flex flex-col bg-[#FFF9F0] border-[#4A3525] shadow-[0_12px_36px_rgba(30,20,14,0.38)] overflow-hidden ${
          isTabletLandscape
            ? 'w-[400px] max-w-[44vw] h-full rounded-3xl border-[3px]'
            : isTablet
            ? 'w-full max-w-[560px] max-h-[78dvh] rounded-3xl border-2'
            : 'w-full max-w-[540px] max-h-[82dvh] rounded-[24px] border-2'
        }`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bản Đồ Đế Chế 5 Quốc Gia */}
        <div className="px-4 py-3 bg-[#FDE68A]/55 border-b-2 border-[#4A3525]/15 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[15px] font-black text-[#4A3525] leading-tight truncate">
              Bản Đồ Đế Chế Ẩm Thực (5 Quốc Gia)
            </h3>
            <p className="text-[11px] font-bold text-[#7C5138] truncate">
              Mỗi quốc gia 1 kiến trúc, thực đơn & chuỗi cung ứng riêng biệt
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 shrink-0 rounded-full bg-[#FFFDF9] border-2 border-[#4A3525] text-[#4A3525] font-black text-sm flex items-center justify-center active:scale-95"
          >
            ✕
          </button>
        </div>

        {/* Doanh Thu Hiện Tại Tách Ví Theo Từng Quốc Gia */}
        <div className="mx-3 mt-2.5 px-3 py-2 rounded-2xl bg-[#ECFDF5] border-2 border-[#16A34A]/35 flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#15803D]">
              Ví Đang Quản Lý ({SUSHI_LOCATIONS[curIdx]?.countryName || 'Nhật Bản'})
            </div>
            <div className="text-[16px] font-black text-[#14532D] tabular-nums">
              {formatCurrency(cash, curIdx)} <span className="text-[11px] font-extrabold text-[#15803D]">(+{formatCurrency(emp.activePerMin, curIdx)}/p)</span>
            </div>
          </div>
          <div className="text-right text-[10px] font-extrabold text-[#166534] leading-tight">
            {(emp.perLocation || []).map((entry) => (
              <div key={entry.locIdx}>
                {entry.countryName}: +{formatCurrency(entry.perMin, entry.locIdx)}/p
              </div>
            ))}
            {comingSoonCount > 0 && (
              <div className="text-[#92400E]">{comingSoonCount} Quốc gia mới: Sắp ra mắt</div>
            )}
          </div>
        </div>

        {/* Danh sách 5 Quốc Gia */}
        <div className="p-3 space-y-2.5 overflow-y-auto">
          {SUSHI_LOCATIONS.map((loc) => {
            const isComingSoon = Boolean(loc.comingSoon);
            const isUnlocked = !isComingSoon && unlocked.includes(loc.index);
            const isCurrent = !isComingSoon && curIdx === loc.index;
            const prevUnlocked = loc.index === 0 || unlocked.includes(loc.index - 1);
            const meetsStars = stars >= loc.reqStars;
            const reqExp0 = loc.reqExpansionLv0 || 1;
            const meetsExp0 = loc0ExpLv >= reqExp0;
            const canAfford = (loc.licenseCost || 0) === 0 || cash >= loc.licenseCost;
            const canUnlock = !isComingSoon && !isUnlocked && prevUnlocked && meetsStars && meetsExp0 && canAfford;

            const snap = isCurrent ? state : state?.locationsData?.[loc.index];
            const locPerMin = isUnlocked
              ? estimateLocationIncomePerMinute(snap, loc.index, state?.research)
              : 0;
            const locCash = isCurrent ? cash : snap?.cash ?? loc.startingCash ?? 0;

            return (
              <div
                key={loc.id}
                className={`p-2.5 rounded-2xl border-2 flex flex-col gap-2 ${
                  isCurrent
                    ? 'bg-[#FEF3C7]/75 border-[#D97706]'
                    : isComingSoon
                    ? 'bg-[#FFFDF9]/90 border-[#D97706]/35'
                    : isUnlocked
                    ? 'bg-[#FFFDF9] border-[#4A3525]/25'
                    : 'bg-[#F5F5F4]/85 border-[#4A3525]/15'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <LocationThumbSVG locIdx={loc.index} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[12.5px] font-black text-[#4A3525] leading-tight">
                        {loc.index + 1}. {loc.name}
                      </span>
                      {isCurrent && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#16A34A] text-white text-[9px] font-black">
                          ĐANG MỞ
                        </span>
                      )}
                      {isComingSoon && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#D97706]/50 text-[#B45309] text-[9px] font-black">
                          <ComingSoonIconSvg />
                          <span>SẮP RA MẮT</span>
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-bold text-[#7C5138] leading-snug mt-0.5">
                      {loc.subtitle}
                    </div>
                    {isComingSoon ? (
                      <div className="mt-1 space-y-0.5">
                        <div className="text-[9.5px] font-extrabold text-[#92400E] leading-snug">
                          Món đặc trưng: {(loc.plannedDishes || []).slice(0, 4).join(' • ')}...
                        </div>
                        <div className="text-[9px] font-bold text-[#78716C] leading-snug">
                          Nguyên liệu riêng: {(loc.plannedIngredients || []).join(', ')}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <span className="px-1.5 py-0.5 rounded-md bg-[#E0F2FE] text-[#0369A1] text-[9.5px] font-black">
                          {loc.specialtyTag}
                        </span>
                        {isUnlocked ? (
                          <span className="text-[10px] font-black text-[#15803D]">
                            Ví {formatCurrency(locCash, loc.index)} • +{formatCurrency(locPerMin, loc.index)}/p
                          </span>
                        ) : (
                          <span className="text-[10px] font-black text-[#B45309]">
                            Vốn khởi nghiệp: {formatCurrency(loc.startingCash || 250, loc.index)} (+5💎)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Thanh hành động */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#4A3525]/10">
                  {isComingSoon ? (
                    <>
                      <span className="text-[10px] font-extrabold text-[#92400E]">
                        Quốc gia: {loc.countryName}
                      </span>
                      <button
                        type="button"
                        disabled
                        className="px-3 py-1.5 rounded-xl text-[10.5px] font-black border-2 bg-[#FEF3C7]/60 text-[#92400E]/80 border-[#D97706]/35 cursor-not-allowed"
                      >
                        Đang Xây Dựng — Sắp Ra Mắt
                      </button>
                    </>
                  ) : isCurrent ? (
                    <span className="text-[10.5px] font-black text-[#15803D]">
                      Bạn đang quản lý trực tiếp {loc.countryName} (8 phân khu)
                    </span>
                  ) : isUnlocked ? (
                    <>
                      <span className="text-[10px] font-bold text-[#0369A1]">
                        Ví riêng: {formatCurrency(locCash, loc.index)} (chạy nền 60%)
                      </span>
                      <button
                        type="button"
                        onClick={() => onSwitchLocation(loc.index)}
                        className="px-3 py-1.5 rounded-xl bg-[#38BDF8] text-white border-2 border-[#4A3525] text-[11px] font-black shadow-[0_2px_0_#4A3525] active:translate-y-0.5"
                      >
                        Tới Quán Này →
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="text-[9.5px] font-extrabold leading-tight space-y-0.5">
                        <div className={meetsExp0 ? 'text-[#15803D]' : 'text-[#DC2626]'}>
                          {meetsExp0 ? '✓' : '•'} Nhật Bản Mở Rộng Cấp {reqExp0}+ (hiện Cấp {loc0ExpLv})
                        </div>
                        <div className={meetsStars ? 'text-[#15803D]' : 'text-[#DC2626]'}>
                          {meetsStars ? '✓' : '•'} Đạt ★{loc.reqStars} Danh Tiếng (hiện ★{stars})
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canUnlock}
                        onClick={() => onUnlockLocation(loc.index)}
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-[10.5px] font-black border-2 ${
                          canUnlock
                            ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525] active:translate-y-0.5'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        {loc.index === 1 ? 'Khai Trương Trattoria Ý' : `Mở ${formatCurrency(loc.licenseCost, loc.index)}`}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
