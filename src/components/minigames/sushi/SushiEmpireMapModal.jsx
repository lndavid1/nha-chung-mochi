import React from 'react';
import { formatCash, estimateLocationIncomePerMinute, estimateEmpireIncome, getReputationStars } from './sushiConfig';
import { SUSHI_LOCATIONS } from './sushiLocationsConfig';

// Hình minh họa kiến trúc 2D SVG riêng cho từng nhà hàng trong 5 địa điểm (100% Vector, không dùng emoji)
function LocationThumbSVG({ locIdx }) {
  if (locIdx === 0) {
    // Phố Cổ Kyoto: Mái ngói xanh than + Rèm Noren + Cành hoa anh đào hồng
    return (
      <svg viewBox="0 0 64 52" className="w-14 h-12 shrink-0 rounded-xl border-2 border-[#4A3525]/25 bg-[#C7DFB2]">
        <rect x="10" y="22" width="44" height="24" rx="2" fill="#FFF7EB" stroke="#3B3430" strokeWidth="2" />
        <polygon points="6,23 32,8 58,23" fill="#334155" stroke="#3B3430" strokeWidth="2" />
        <rect x="20" y="29" width="24" height="10" rx="1.5" fill="#1E3A8A" stroke="#3B3430" strokeWidth="1.5" />
        <circle cx="52" cy="14" r="8" fill="#F9A8D4" stroke="#3B3430" strokeWidth="1.5" />
        <circle cx="48" cy="11" r="5" fill="#FCE7F3" />
      </svg>
    );
  }
  if (locIdx === 1) {
    // Izakaya Đêm: Bầu trời tím đêm + Dây đèn lồng đỏ-vàng rực rỡ
    return (
      <svg viewBox="0 0 64 52" className="w-14 h-12 shrink-0 rounded-xl border-2 border-[#4A3525]/25 bg-[#26234A]">
        <rect x="10" y="23" width="44" height="23" rx="2" fill="#D4B483" stroke="#3B3430" strokeWidth="2" />
        <polygon points="6,24 32,9 58,24" fill="#451A03" stroke="#92400E" strokeWidth="2" />
        <path d="M8 14 Q32 22 56 14" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
        <ellipse cx="18" cy="18" rx="4" ry="5.5" fill="#EF4444" stroke="#3B3430" strokeWidth="1.3" />
        <ellipse cx="32" cy="21" rx="4" ry="5.5" fill="#F59E0B" stroke="#3B3430" strokeWidth="1.3" />
        <ellipse cx="46" cy="18" rx="4" ry="5.5" fill="#EF4444" stroke="#3B3430" strokeWidth="1.3" />
        <rect x="22" y="31" width="20" height="10" rx="1.5" fill="#991B1B" />
      </svg>
    );
  }
  if (locIdx === 2) {
    // Cảng Cá Tsukiji: Biển xanh sâu + Hải đăng đỏ trắng + Mái ngói xanh biển
    return (
      <svg viewBox="0 0 64 52" className="w-14 h-12 shrink-0 rounded-xl border-2 border-[#4A3525]/25 bg-[#0284C7]">
        <path d="M4 42 Q16 37 28 42 T52 42 T62 42" fill="none" stroke="#BAE6FD" strokeWidth="2" />
        <rect x="20" y="23" width="34" height="20" rx="2" fill="#E9D8B8" stroke="#3B3430" strokeWidth="2" />
        <polygon points="16,24 37,11 58,24" fill="#1E3A8A" stroke="#3B3430" strokeWidth="2" />
        <rect x="7" y="16" width="8" height="26" fill="#FFFDF9" stroke="#3B3430" strokeWidth="1.6" />
        <rect x="7" y="24" width="8" height="7" fill="#EF4444" />
        <circle cx="11" cy="14" r="4" fill="#FEF08A" />
      </svg>
    );
  }
  if (locIdx === 3) {
    // Tokyo Neon: Phố đêm chàm + Biển hiệu Neon hồng & xanh cyan phát sáng
    return (
      <svg viewBox="0 0 64 52" className="w-14 h-12 shrink-0 rounded-xl border-2 border-[#4A3525]/25 bg-[#1E1B4B]">
        <rect x="10" y="22" width="44" height="24" rx="2" fill="#334155" stroke="#EC4899" strokeWidth="2" />
        <rect x="14" y="8" width="36" height="12" rx="4" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
        <line x1="20" y1="14" x2="44" y2="14" stroke="#F472B6" strokeWidth="3" strokeLinecap="round" />
        <rect x="18" y="30" width="28" height="10" rx="2" fill="#DB2777" />
        <circle cx="12" cy="14" r="2.5" fill="#22D3EE" />
        <circle cx="52" cy="14" r="2.5" fill="#EC4899" />
      </svg>
    );
  }
  // Hoàng Cung Kaiseki Kyoto: Cổng Đỏ Torii + Lá phong đỏ Momiji + Mái viền vàng
  return (
    <svg viewBox="0 0 64 52" className="w-14 h-12 shrink-0 rounded-xl border-2 border-[#4A3525]/25 bg-[#C9B37E]">
      <circle cx="12" cy="14" r="8" fill="#DC2626" stroke="#3B3430" strokeWidth="1.4" />
      <circle cx="52" cy="14" r="8" fill="#EA580C" stroke="#3B3430" strokeWidth="1.4" />
      <rect x="18" y="18" width="5" height="28" fill="#DC2626" stroke="#3B3430" strokeWidth="1.5" />
      <rect x="41" y="18" width="5" height="28" fill="#DC2626" stroke="#3B3430" strokeWidth="1.5" />
      <rect x="14" y="22" width="36" height="4.5" rx="1.5" fill="#DC2626" stroke="#3B3430" strokeWidth="1.4" />
      <path d="M10 15 Q32 21 54 15" fill="none" stroke="#1C1917" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M10 15 Q32 21 54 15" fill="none" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
      <rect x="29" y="17" width="6" height="7" fill="#1C1917" stroke="#FACC15" strokeWidth="1.2" />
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
  if (!open) return null;

  const curIdx = state?.currentLocation || 0;
  const unlocked = state?.unlockedLocations || [0];
  const cash = state?.cash || 0;
  const stars = getReputationStars(state);
  const emp = estimateEmpireIncome(state);

  return (
    <div
      className="fixed inset-0 z-[225] flex items-end justify-center md:landscape:items-center md:landscape:justify-end bg-[#1E140E]/55 md:landscape:bg-[#1E140E]/22 p-2.5 pb-[calc(env(safe-area-inset-bottom)+10px)] md:landscape:p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] max-h-[82dvh] md:landscape:w-[380px] md:landscape:max-w-[42vw] md:landscape:h-[calc(100dvh-24px)] md:landscape:max-h-[calc(100dvh-24px)] flex flex-col bg-[#FFF9F0] border-2 md:landscape:border-[3px] border-[#4A3525] rounded-[24px] md:landscape:rounded-2xl shadow-[0_12px_36px_rgba(30,20,14,0.38)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bản Đồ Đế Chế */}
        <div className="px-4 py-3 bg-[#FDE68A]/55 border-b-2 border-[#4A3525]/15 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[15px] font-black text-[#4A3525] leading-tight truncate">
              Đế Chế 5 Nhà Hàng Nhật Bản
            </h3>
            <p className="text-[11px] font-bold text-[#7C5138] truncate">
              Mở quán mới giữ nguyên dư tiền • Chi nhánh khác tự chạy 60%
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

        {/* Tổng Thu Nhập Toàn Đế Chế */}
        <div className="mx-3 mt-2.5 px-3 py-2 rounded-2xl bg-[#ECFDF5] border-2 border-[#16A34A]/35 flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#15803D]">
              Tổng doanh thu toàn đế chế
            </div>
            <div className="text-[16px] font-black text-[#14532D]">
              +{formatCash(emp.totalPerMin)}/phút
            </div>
          </div>
          <div className="text-right text-[10.5px] font-extrabold text-[#166534] leading-tight">
            <div>Quán hiện tại: +{formatCash(emp.activePerMin)}/p</div>
            <div className="text-[#0369A1]">Chi nhánh nền (60%): +{formatCash(emp.bgPerMin)}/p</div>
          </div>
        </div>

        {/* Danh sách 5 Nhà Hàng */}
        <div className="p-3 space-y-2.5 overflow-y-auto">
          {SUSHI_LOCATIONS.map((loc) => {
            const isUnlocked = unlocked.includes(loc.index);
            const isCurrent = curIdx === loc.index;
            const prevUnlocked = loc.index === 0 || unlocked.includes(loc.index - 1);
            const meetsStars = stars >= loc.reqStars;
            const canAfford = cash >= loc.licenseCost;
            const canUnlock = !isUnlocked && prevUnlocked && meetsStars && canAfford;

            // Ước tính thu nhập nền 60% cho chi nhánh đã mở nhưng không đứng ở đó
            const snap = isCurrent ? state : state?.locationsData?.[loc.index];
            const locPerMin = isUnlocked
              ? estimateLocationIncomePerMinute(snap, loc.index, state?.research)
              : 0;
            const bgPerMin = !isCurrent && isUnlocked ? Math.round(locPerMin * 0.6) : 0;

            return (
              <div
                key={loc.id}
                className={`p-2.5 rounded-2xl border-2 transition-all ${
                  isCurrent
                    ? 'bg-[#FEF3C7]/75 border-[#D97706]'
                    : isUnlocked
                    ? 'bg-[#FFFDF9] border-[#4A3525]/25'
                    : 'bg-[#F5F0E8] border-[#4A3525]/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <LocationThumbSVG locIdx={loc.index} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[13px] font-black text-[#4A3525] truncate">
                        {loc.index + 1}. {loc.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-[#4A3525] text-[#FEF08A] text-[9.5px] font-black">
                        x{loc.incomeMult >= 1000 ? `${(loc.incomeMult / 1000).toFixed(1)}K` : loc.incomeMult}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-bold text-[#7C5138] truncate">
                      {loc.subtitle}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded-md bg-[#E0F2FE] text-[#0369A1] text-[9.5px] font-extrabold">
                        {loc.specialtyTag}
                      </span>
                      {bgPerMin > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#DCFCE7] text-[#15803D] text-[9.5px] font-black">
                          +{formatCash(bgPerMin)}/p nền
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Thanh hành động */}
                <div className="mt-2 pt-2 border-t border-[#4A3525]/10 flex items-center justify-between gap-2">
                  {isCurrent ? (
                    <>
                      <span className="text-[11px] font-black text-[#B45309]">
                        Đang vận hành (+{formatCash(locPerMin)}/p)
                      </span>
                      <span className="px-3 py-1 rounded-xl bg-[#D97706] text-white text-[11px] font-black">
                        Đang Ở Đây
                      </span>
                    </>
                  ) : isUnlocked ? (
                    <>
                      <span className="text-[11px] font-bold text-[#15803D]">
                        Đang chạy nền 60% • Tải tức thì
                      </span>
                      <button
                        type="button"
                        onClick={() => onSwitchLocation?.(loc.index)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#0284C7] text-white border-2 border-[#0369A1] text-[11px] font-black active:scale-95"
                      >
                        Chuyển Tới
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="text-[10.5px] font-extrabold text-[#7C5138]">
                        Yêu cầu:{' '}
                        <span className={meetsStars ? 'text-[#15803D]' : 'text-[#DC2626]'}>
                          ★{stars}/{loc.reqStars}
                        </span>
                        {!prevUnlocked && <span className="ml-1 text-[#B45309]">(Mở quán trước)</span>}
                      </div>
                      <button
                        type="button"
                        disabled={!canUnlock}
                        onClick={() => onUnlockLocation?.(loc.index)}
                        className={`px-3 py-1.5 rounded-xl border-2 text-[11px] font-black transition ${
                          canUnlock
                            ? 'bg-[#22C55E] text-white border-[#15803D] active:scale-95'
                            : 'bg-[#E5DDD2] text-[#8C7A6B] border-[#C8BBA9] cursor-not-allowed'
                        }`}
                      >
                        Mở {formatCash(loc.licenseCost)}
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
