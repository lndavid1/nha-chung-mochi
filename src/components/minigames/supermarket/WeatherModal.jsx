import React from 'react';
import { motion } from 'framer-motion';
import { X, Navigation, Clock, Sparkles, Lock } from 'lucide-react';
import { DEPARTMENTS } from './tycoonConfig';
import {
  WEATHER_META,
  TERU_COOLDOWN_MS,
  formatCountdownMmSs
} from './weatherSystem';

const INK = '#4A3525';

// =========================================================================
// 1. 4 ICON THỜI TIẾT 2D VECTOR SVG SẮC NÉT (COZY PASTEL VIỀN #4A3525)
// =========================================================================
export function WeatherIconSVG({ type = 'sunny', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className="shrink-0">
      {type === 'sunny' && (
        <g stroke={INK} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 4 V7 M18 29 V32 M4 18 H7 M29 18 H32 M8.2 8.2 L10.4 10.4 M25.6 25.6 L27.8 27.8 M27.8 8.2 L25.6 10.4 M10.4 25.6 L8.2 27.8" stroke="#F59E0B" strokeWidth="2.4" />
          <circle cx="18" cy="18" r="7.2" fill="#FDE047" />
          <path d="M14.5 15.5 C15.5 13.8 17.5 13.4 19.2 13.8" stroke="#FFFDF9" strokeWidth="1.7" />
        </g>
      )}
      {type === 'rain' && (
        <g stroke={INK} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 21 H26 C29.5 21 31.5 18.6 31.5 15.8 C31.5 13 29.3 10.8 26.4 10.8 C25.3 7.6 22.4 5.5 18.8 5.5 C14.5 5.5 11.2 8.6 10.8 12.6 C7.8 13.1 6 15.3 6 17.8 C6 19.7 7.7 21 10 21 Z" fill="#BAE6FD" />
          <path d="M12 25 L10.5 30 M18 25 L16.5 30 M24 25 L22.5 30" stroke="#0284C7" strokeWidth="2.4" />
        </g>
      )}
      {type === 'breeze' && (
        <g stroke={INK} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 14 H21 C24 14 25.5 12 25.5 10 C25.5 8 23.8 6.8 22 6.8 C20.4 6.8 19.2 7.8 19 9" stroke="#EA580C" fill="none" />
          <path d="M4 20 H26 C29 20 31 22 31 24.4 C31 26.8 29 28.4 26.8 28.4 C25 28.4 23.8 27.2 23.6 26" stroke="#F59E0B" fill="none" />
          {/* Chiếc lá thu 2D bay */}
          <path d="M9 26 C11 22 16 22 18 25 C15 29 11 29 9 26 Z" fill="#FB923C" />
        </g>
      )}
      {type === 'rainbow' && (
        <g stroke={INK} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 25 A13 13 0 0 1 31 25" stroke="#FB7185" strokeWidth="3.2" fill="none" />
          <path d="M8.5 25 A9.5 9.5 0 0 1 27.5 25" stroke="#FDE047" strokeWidth="3.2" fill="none" />
          <path d="M12 25 A6 6 0 0 1 24 25" stroke="#38BDF8" strokeWidth="3.2" fill="none" />
          <ellipse cx="8" cy="26" rx="4.5" ry="3.2" fill="#FFFDF9" />
          <ellipse cx="28" cy="26" rx="4.5" ry="3.2" fill="#FFFDF9" />
        </g>
      )}
    </svg>
  );
}

// =========================================================================
// 2. BÚP BÊ CẦU NẮNG 2D SVG (TERU TERU BOZU TREO RUY BĂNG ĐỎ)
// =========================================================================
export function TeruBozuSVG({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="shrink-0">
      {/* Dây treo trên */}
      <path d="M32 3 V11" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      {/* Váy vải trắng bay bồng */}
      <path
        d="M23 30 L14 53 C18 56 23 52 27 55 C30 57 34 57 37 55 C41 52 46 56 50 53 L41 30 Z"
        fill="#FFFDF9"
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M25 36 L22 50 M39 36 L42 50" stroke="#E6DDD0" strokeWidth="1.8" strokeLinecap="round" />
      {/* Ruy băng cổ đỏ nổi bật */}
      <rect x="21" y="28" width="22" height="5.5" rx="2.7" fill="#EF4444" stroke={INK} strokeWidth="2" />
      <path d="M38 33 L45 40 M41 32 L48 35" stroke="#EF4444" strokeWidth="2.6" strokeLinecap="round" />
      {/* Đầu tròn trắng đáng yêu */}
      <circle cx="32" cy="20" r="11" fill="#FFFDF9" stroke={INK} strokeWidth="2.4" />
      {/* Khuôn mặt tươi cười */}
      <circle cx="28" cy="19.5" r="1.5" fill={INK} />
      <circle cx="36" cy="19.5" r="1.5" fill={INK} />
      <ellipse cx="24.8" cy="22" rx="2.2" ry="1.3" fill="#FFB7C5" />
      <ellipse cx="39.2" cy="22" rx="2.2" ry="1.3" fill="#FFB7C5" />
      <path d="M29.5 22.5 Q32 25 34.5 22.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

// =========================================================================
// 3. MODAL DỰ BÁO THỜI TIẾT & SÓNG NHU CẦU (SWIPE-DOWN-TO-CLOSE)
// =========================================================================
export default function WeatherModal({
  open,
  weatherSnapshot,
  state,
  nowTs,
  onClose,
  onJumpToDept,
  onTriggerRainbow
}) {
  if (!open || !weatherSnapshot) return null;

  const { type, meta, remainingSec, isOverride, triggeredBy, forecast } = weatherSnapshot;
  const boostedDepts = meta.allDeptsBoosted
    ? DEPARTMENTS
    : DEPARTMENTS.filter((d) => meta.boostedDepts.includes(d.id));

  const teruUsedAt = state.teruUsedAt || 0;
  const teruRemainMs = Math.max(0, teruUsedAt + TERU_COOLDOWN_MS - nowTs);
  const teruReady = teruRemainMs <= 0 && type !== 'rainbow';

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
        className="relative z-10 w-full max-w-[430px] max-h-[84dvh] flex flex-col bg-[#FFFDF9] rounded-t-[28px] border-t-[3px] border-x-[3px] border-[#4A3525] shadow-2xl pointer-events-auto overflow-hidden"
      >
        {/* Thanh kéo đóng */}
        <div
          style={{ background: meta.bannerBg }}
          className="pt-2 pb-1 flex justify-center cursor-grab"
        >
          <div className="w-10 h-1.5 rounded-full bg-[#4A3525]/35" />
        </div>

        {/* Header Banner Thời Tiết Hiện Tại */}
        <div
          style={{ background: meta.bannerBg }}
          className="px-4 pb-3 pt-1 border-b-2 border-[#4A3525] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9]/90 border-2 border-[#4A3525] flex items-center justify-center shadow-sm shrink-0">
              <WeatherIconSVG type={type} size={34} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-[14px] font-black text-[#4A3525] leading-tight">
                  {meta.name}
                </h3>
                <span className="px-1.5 py-0.5 rounded-full bg-[#FFFDF9]/90 border border-[#4A3525] text-[9.5px] font-black text-[#4A3525] tabular-nums inline-flex items-center gap-0.5">
                  <Clock className="w-2.5 h-2.5" />
                  {formatCountdownMmSs(remainingSec)}
                </span>
              </div>
              <p className="text-[10px] font-extrabold text-[#4A3525]/85 leading-snug mt-0.5">
                {meta.effectSummary}
              </p>
              {isOverride && triggeredBy && (
                <p className="text-[9.5px] font-black text-[#9D174D] mt-0.5">
                  Được triệu hồi bởi {triggeredBy}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FFFDF9] border-2 border-[#4A3525] flex items-center justify-center text-[#4A3525] active:scale-90 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nội dung cuộn */}
        <div
          style={{ overscrollBehavior: 'contain' }}
          className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3"
        >
          {/* 1. GIAN HÀNG ĐANG HỐT BẠC (BẤM ĐỂ BAY THẲNG TỚI QUẦY!) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-black text-[#4A3525]">
                Gian Hàng Đang Hốt Bạc ({meta.badgeLabel})
              </span>
              <span className="text-[9.5px] font-extrabold text-[#7D6352]">
                Chạm để bay tới quầy
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {boostedDepts.map((dept) => {
                const isOpen =
                  Boolean(state.zones?.[dept.zone]) &&
                  (state.departments?.[dept.id]?.level || 0) >= 1;
                const lv = state.departments?.[dept.id]?.level || 0;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    disabled={!isOpen}
                    onClick={() => {
                      if (isOpen && onJumpToDept) onJumpToDept(dept);
                    }}
                    style={{
                      backgroundColor: isOpen ? dept.accent : '#F3EFEA',
                      borderColor: isOpen ? '#4A3525' : '#C7BCB0'
                    }}
                    className={`p-2 rounded-2xl border-2 flex items-center justify-between gap-1.5 text-left transition-transform ${
                      isOpen ? 'active:scale-95 shadow-xs' : 'opacity-65'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-[#4A3525] truncate">
                        {dept.shortName}
                      </div>
                      <div className="text-[9px] font-extrabold text-[#5C4735]">
                        {isOpen ? `Lv.${lv} • x${meta.demandMult}` : 'Chưa mở khóa'}
                      </div>
                    </div>
                    {isOpen ? (
                      <span className="w-6 h-6 rounded-full bg-[#FFFDF9] border border-[#4A3525] flex items-center justify-center text-[#4A3525] shrink-0">
                        <Navigation className="w-3 h-3" />
                      </span>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#8C7A68] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. DỰ BÁO 2 KHUNG THỜI TIẾT KẾ TIẾP */}
          <div className="space-y-1.5">
            <div className="text-[11.5px] font-black text-[#4A3525]">
              Dự Báo 2 Khung Sắp Tới (Mỗi khung 10 phút)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {forecast.map((fType, idx) => {
                const fm = WEATHER_META[fType] || WEATHER_META.sunny;
                const sampleNames = fm.allDeptsBoosted
                  ? 'Tất cả 12 gian hàng'
                  : DEPARTMENTS.filter((d) => fm.boostedDepts.includes(d.id))
                      .map((d) => d.shortName)
                      .join(', ');
                return (
                  <div
                    key={idx}
                    style={{ backgroundColor: fm.pillBg, borderColor: fm.pillBorder }}
                    className="p-2.5 rounded-2xl border-2 space-y-1"
                  >
                    <div className="flex items-center gap-1.5">
                      <WeatherIconSVG type={fType} size={22} />
                      <div className="min-w-0">
                        <div className="text-[9px] font-black text-[#7D6352]">
                          {idx === 0 ? 'Kế tiếp' : 'Sau đó'}
                        </div>
                        <div className="text-[11px] font-black text-[#4A3525] truncate">
                          {fm.shortName} ({fm.badgeLabel})
                        </div>
                      </div>
                    </div>
                    <div className="text-[9px] font-bold text-[#5C4735] leading-snug line-clamp-2">
                      {sampleNames}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. BÚP BÊ CẦU NẮNG 2D (TERU TERU BOZU — CO-OP GỌI CẦU VỒNG!) */}
          <div className="p-3 rounded-2xl bg-[#FDF2F8] border-2 border-[#4A3525] flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] flex items-center justify-center shrink-0">
              <TeruBozuSVG size={54} />
            </div>
            <div className="flex-1 min-w-0 space-y-1.5">
              <div>
                <div className="text-[12px] font-black text-[#4A3525] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#EC4899]" />
                  <span>Búp Bê Cầu Nắng (Co-op)</span>
                </div>
                <p className="text-[9.5px] font-bold text-[#6B4A58] leading-snug">
                  Treo lên để gọi Cầu Vồng Sau Mưa 4 phút (x2 toàn bộ 12 quầy + 50% tip) đồng bộ cho cả 2 người!
                </p>
              </div>
              <button
                type="button"
                disabled={!teruReady}
                onClick={onTriggerRainbow}
                className={`w-full py-1.5 px-3 rounded-xl border-2 border-[#4A3525] text-[10.5px] font-black tabular-nums active:scale-95 ${
                  teruReady
                    ? 'bg-[#FFE066] text-[#4A3525] shadow-sm'
                    : 'bg-[#E6DDD0] text-[#7D6352] opacity-70'
                }`}
              >
                {type === 'rainbow'
                  ? 'Cầu Vồng đang rực rỡ!'
                  : teruReady
                  ? 'Gọi Cầu Vồng Sau Mưa (4 phút)'
                  : `Hồi chiêu: ${formatCountdownMmSs(Math.ceil(teruRemainMs / 1000))}`}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
