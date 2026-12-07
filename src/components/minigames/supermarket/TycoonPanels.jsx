import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { WEATHER_META, getDeptWeatherMultiplier } from './weatherSystem';
import {
  PARTNER_DROP_PACKS,
  QUICK_DROP_MESSAGES,
  MAX_PATE_JARS,
  DAILY_PATE_COIN_CAP,
  MAX_DAILY_PARTNER_DROPS,
  PARTNER_DROP_COOLDOWN_MS,
  getPartnerDropSendCost
} from './coopSupplySystem';
import { DropPackSVG, PateJarSVG } from './coopSupply2D';
import { formatFairCountdown } from './weekendFairSystem';
import { FairThemeIconSVG } from './weekendFair2D';
import {
  X,
  Users,
  TrendingUp,
  Car,
  CreditCard,
  Truck,
  Lightbulb,
  Megaphone,
  Map,
  Coins,
  Refrigerator,
  Clock,
  Sparkles,
  Shield,
  Crown,
  Award,
  Zap,
  CheckCircle2,
  Building2,
  Star,
  Bot
} from 'lucide-react';
import {
  ZONES,
  DEPARTMENTS,
  VISUAL_TIERS,
  ZONE_SKILLS,
  MANAGERS_META,
  RESEARCH_BRANCHES,
  RESEARCH_LIST,
  MARKETING_LIST,
  BRANCHES,
  WHOLESALE_CONTRACTS,
  ACHIEVEMENTS,
  XU_EXCHANGE_TIERS,
  FRIDGE_PERK_ITEMS,
  MAX_DEPT_STAFF,
  MAX_DEPT_QUALITY,
  MAX_DEPT_SPEED,
  MAX_PARKING_SLOTS,
  MAX_CHECKOUT_LANES,
  MAX_SELF_CHECKOUT_KIOSKS,
  MAX_JANITORS,
  MAX_GUARDS,
  MAX_MANAGER_LEVEL,
  formatMoney,
  getDeptStarInfo,
  getDeptVisualTier,
  getDeptPrice,
  getDeptServiceSec,
  getDeptMultiUpgrade,
  getDeptStaffCost,
  getDeptQualityCost,
  getDeptSpeedCost,
  getManagerCost,
  getZoneLicenseCost,
  getBranchReqCash,
  getParkingSlotCost,
  getParkingBarrierCost,
  getCheckoutLaneCost,
  getCheckoutSpeedCost,
  getSelfCheckoutCost,
  getJanitorCost,
  getGuardCost,
  getDeliveryUpgradeCost,
  getResearchCost,
  getMarketingCost,
  getScaledVaultCost,
  getBranchDailyXuCap,
  getBranchDailyFridgeCap,
  getReputationStars,
  getTodayStr
} from './tycoonConfig';
import SupplyMarketContent from './SupplyMarketModal';
import {
  getDeptStockBreakdown,
  getWarehouseCapacity,
  getDeptMarketSnapshot,
  getUnitPurchaseInfo,
  getBranchInventorySummary
} from './supplyMarketSystem';
import { CookingIconSvg, StarRatingSvg } from '../../../data/cookingData';
import { useViewportMode } from '../../../hooks/useViewportMode';

// Wrapper thẻ nổi GPU-accelerated (cubic-bezier(0.22,1,0.36,1) 260ms) + vuốt xuống để đóng + overscroll-contain
function FloatingCard({ title, subtitle, accent = '#4DA8DA', onClose, children }) {
  const { isTablet, isTabletLandscape } = useViewportMode();
  const dragStartYRef = useRef(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  const handleHeaderPointerDown = (e) => {
    if (isTabletLandscape) return;
    dragStartYRef.current = e.clientY;
  };
  const handleHeaderPointerMove = (e) => {
    if (dragStartYRef.current === null) return;
    const dy = Math.max(0, e.clientY - dragStartYRef.current);
    setDragOffsetY(dy);
  };
  const handleHeaderPointerUp = () => {
    if (dragStartYRef.current === null) return;
    const dy = dragOffsetY;
    dragStartYRef.current = null;
    if (dy > 52) {
      onClose();
    } else {
      setDragOffsetY(0);
    }
  };

  if (isTabletLandscape) {
    return (
      <motion.div
        initial={{ x: 80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 80, opacity: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        style={{
          top: 'calc(max(env(safe-area-inset-top, 10px), 10px) + 56px)',
          bottom: 'calc(max(env(safe-area-inset-bottom, 10px), 10px) + 12px)',
          willChange: 'transform, opacity'
        }}
        className="fixed right-3 z-[65] w-[400px] max-w-[44vw] bg-[#FFFDF9] rounded-[24px] border-[2.4px] border-[#4A3525] shadow-2xl flex flex-col overflow-hidden"
      >
        <div
          style={{ backgroundColor: accent }}
          className="px-4 py-2.5 border-b-2 border-[#4A3525] shrink-0 select-none"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-[14px] font-black text-[#4A3525] truncate leading-tight">{title}</h3>
              {subtitle && (
                <p className="text-[10.5px] font-extrabold text-[#4A3525]/80 truncate">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center text-[#4A3525] active:scale-90 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-2.5">{children}</div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ y: 76, opacity: 0 }}
      animate={{ y: dragOffsetY, opacity: Math.max(0.35, 1 - dragOffsetY / 220) }}
      exit={{ y: 76, opacity: 0 }}
      transition={
        dragOffsetY > 0
          ? { duration: 0 }
          : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
      }
      style={{
        bottom: 'calc(max(env(safe-area-inset-bottom, 8px), 8px) + 98px)',
        willChange: 'transform, opacity'
      }}
      className={`fixed inset-x-2.5 z-[65] ${
        isTablet ? 'max-w-[560px] max-h-[66dvh]' : 'max-w-[540px] max-h-[55dvh]'
      } mx-auto bg-[#FFFDF9] rounded-[24px] border-[2.4px] border-[#4A3525] shadow-2xl flex flex-col overflow-hidden`}
    >
      {/* Thanh đầu thẻ hỗ trợ kéo xuống để đóng nhanh trên iPhone */}
      <div
        style={{ backgroundColor: accent, touchAction: 'none' }}
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        onPointerCancel={handleHeaderPointerUp}
        className="px-3.5 pt-1.5 pb-2 border-b-2 border-[#4A3525] shrink-0 select-none cursor-grab active:cursor-grabbing"
      >
        <div className="w-9 h-1 rounded-full bg-[#4A3525]/30 mx-auto mb-1.5" />
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-black text-[#4A3525] truncate leading-tight">{title}</h3>
            {subtitle && (
              <p className="text-[10px] font-extrabold text-[#4A3525]/80 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center text-[#4A3525] active:scale-90 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div
        style={{ overscrollBehavior: 'contain' }}
        className="p-3 overflow-y-auto overscroll-contain custom-scroll flex-1"
      >
        {children}
      </div>
    </motion.div>
  );
}

// =========================================================================
// 1. THẺ GIAN HÀNG (Lv 1 -> 500 • x1/x10/x25/Max • Nhấn giữ • 6 NV • Quality • Speed)
// =========================================================================
export function DepartmentPanel({
  deptId,
  state,
  activeBuffs = {},
  roomId = 'mochi',
  marketPreviewMode = false,
  onClose,
  onUpgradeDept,
  onHireDeptStaff,
  onUpgradeDeptQuality,
  onUpgradeDeptSpeed,
  onOrderSupply,
  onOpenSupplyMarket
}) {
  const [buyMode, setBuyMode] = useState('x1'); // 'x1' | 'x10' | 'x25' | 'max'
  const [starPulse, setStarPulse] = useState(false);
  const holdTimerRef = useRef(null);
  const holdTickRef = useRef(0);
  const prevStarsRef = useRef(null);

  const dept = DEPARTMENTS.find((d) => d.id === deptId);
  if (!dept) return null;

  const ds = state.departments[deptId] || { level: 0, staff: 1, qualityLv: 1, speedLv: 1 };
  const starInfo = getDeptStarInfo(ds.level);

  // Phát hiện chạm mốc Sao x2 / x3 -> nảy sáng thanh tiến độ & bắn pháo giấy nhẹ!
  useEffect(() => {
    if (prevStarsRef.current === null) {
      prevStarsRef.current = starInfo.stars;
      return;
    }
    if (starInfo.stars > prevStarsRef.current) {
      setStarPulse(true);
      try {
        confetti({
          particleCount: 28,
          spread: 55,
          origin: { y: 0.65 },
          colors: ['#FFE066', '#63C784', '#FFB7C5', '#FF9B71']
        });
      } catch {
        // ignore
      }
      const t = setTimeout(() => setStarPulse(false), 600);
      prevStarsRef.current = starInfo.stars;
      return () => clearTimeout(t);
    }
    prevStarsRef.current = starInfo.stars;
  }, [starInfo.stars, deptId]);

  const tier = getDeptVisualTier(ds.level);
  const tierLabel = VISUAL_TIERS.find((t) => t.tier === tier)?.label || 'Quầy Cơ Bản';
  const discountActive = Boolean(activeBuffs.zone2DiscountActive);
  const upg = getDeptMultiUpgrade(dept, state, buyMode, discountActive);
  const canAffordUpg = !upg.isMax && state.cash >= upg.cost;

  const staffCost = getDeptStaffCost(dept, ds.staff, state.branchIndex || 0);
  const canHireStaff = ds.level > 0 && ds.staff < MAX_DEPT_STAFF && state.cash >= staffCost;

  const qualityCost = getDeptQualityCost(dept, ds.qualityLv || 1, state.branchIndex || 0);
  const canUpgQuality = ds.level > 0 && (ds.qualityLv || 1) < MAX_DEPT_QUALITY && state.cash >= qualityCost;

  const speedCost = getDeptSpeedCost(dept, ds.speedLv || 1, state.branchIndex || 0);
  const canUpgSpeed = ds.level > 0 && (ds.speedLv || 1) < MAX_DEPT_SPEED && state.cash >= speedCost;

  const stopHold = () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = null;
    holdTickRef.current = 0;
  };

  useEffect(() => () => stopHold(), []);

  // Nhấn giữ tăng tốc 3 nấc mượt mà: 180ms -> 95ms -> 55ms
  const scheduleNextHoldTick = () => {
    const tick = holdTickRef.current;
    const delay = tick < 3 ? 180 : tick < 8 ? 95 : 55;
    holdTimerRef.current = setTimeout(() => {
      holdTickRef.current += 1;
      const stillOk = onUpgradeDept(dept, buyMode);
      if (!stillOk) {
        stopHold();
      } else {
        scheduleNextHoldTick();
      }
    }, delay);
  };

  const startHoldUpgrade = () => {
    if (!canAffordUpg) return;
    const ok = onUpgradeDept(dept, buyMode);
    stopHold();
    if (!ok) return;
    holdTimerRef.current = setTimeout(() => {
      holdTickRef.current = 0;
      scheduleNextHoldTick();
    }, 280);
  };

  return (
    <FloatingCard
      title={`${dept.name}${ds.level > 0 ? ` • Lv.${ds.level}` : ' (Chưa mở)'}`}
      subtitle={ds.level > 0 ? `Bậc ${tier}: ${tierLabel}` : dept.desc}
      accent={dept.color}
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {ds.level > 0 && (
          <>
            {/* Huy hiệu Sóng Nhu Cầu Thời Tiết nếu gian hàng đang được buff */}
            {(() => {
              const wType = activeBuffs.weatherType;
              const wMult = wType ? getDeptWeatherMultiplier(dept.id, wType) : 1;
              const wMeta = wType ? WEATHER_META[wType] : null;
              if (wMult <= 1 || !wMeta) return null;
              return (
                <div
                  style={{ backgroundColor: wMeta.pillBg, borderColor: wMeta.pillBorder, color: wMeta.pillText }}
                  className="px-2.5 py-1.5 rounded-xl border-[1.6px] text-[10.5px] font-black flex items-center justify-between"
                >
                  <span>Đang tăng nhu cầu: x{wMult} ({wMeta.name})</span>
                  <span>{wMeta.badgeLabel}</span>
                </div>
              );
            })()}

            {/* Thanh Tồn Kho Quầy + Nút Nhập Nhanh +20 & Mở Chợ Đầu Mối */}
            {state.inventory && (() => {
              const bd = getDeptStockBreakdown(state.inventory, dept.id);
              const cap = getWarehouseCapacity(state.warehouseLv || 1);
              const pct = Math.min(100, Math.round((bd.total / Math.max(1, cap)) * 100));
              const mSnap = getDeptMarketSnapshot(roomId, dept.id, {
                weatherType: activeBuffs.weatherType,
                previewMode: marketPreviewMode
              });
              const pInfo = getUnitPurchaseInfo(dept, ds, {
                branchMult: BRANCHES[state.branchIndex || 0]?.multiplier || 1,
                starMult: starInfo.starMult,
                supplierId: 'mochi_depot',
                marketSnap: mSnap
              });
              const spaceLeft = Math.max(0, cap - bd.total);
              const quickQty = Math.min(20, spaceLeft);
              const quickCost = quickQty * pInfo.unitCost;
              return (
                <div
                  className={`p-2 rounded-2xl border-[1.6px] space-y-1.5 ${
                    bd.total <= 0
                      ? 'bg-[#FEF2F2] border-[#DC2626]'
                      : 'bg-[#FFFDF9] border-[#4A3525]/70'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-black text-[#4A3525] tabular-nums">
                    <span>
                      Tồn kho: <strong className={bd.total <= 0 ? 'text-[#DC2626]' : ''}>{bd.total}/{cap}</strong>
                      {bd.premiumStock > 0 ? ` (${bd.premiumStock} Hữu Cơ)` : ''}
                    </span>
                    <span
                      className={
                        mSnap.status === 'bottom'
                          ? 'text-[#15803D]'
                          : mSnap.status === 'surge'
                          ? 'text-[#DC2626]'
                          : 'text-[#7D6352]'
                      }
                    >
                      Giá TT: {mSnap.marketMult}x {mSnap.status === 'bottom' ? '↓' : mSnap.status === 'surge' ? '↑' : ''}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#4A3525]/15 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full ${
                        pct > 40 ? 'bg-[#22C55E]' : pct >= 15 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                      }`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={quickQty <= 0 || state.cash < quickCost}
                      onClick={() => onOrderSupply && onOrderSupply(dept.id, 'mochi_depot', quickQty)}
                      className={`tactile-btn py-1 rounded-xl border-[1.5px] border-[#4A3525] text-[10px] font-black tabular-nums ${
                        quickQty > 0 && state.cash >= quickCost
                          ? 'bg-[#88C9A1] text-[#4A3525]'
                          : 'bg-[#E6DCCF] text-[#7D6352] opacity-60 cursor-not-allowed'
                      }`}
                    >
                      {quickQty > 0 ? `Nhập +${quickQty} ($${formatMoney(quickCost)})` : 'Kho Đã Đầy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSupplyMarket && onOpenSupplyMarket()}
                      className="tactile-btn py-1 rounded-xl border-[1.5px] border-[#4A3525] bg-[#FFE082] text-[#4A3525] text-[10px] font-black"
                    >
                      Mở Chợ Đầu Mối
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Thanh tiến độ 8 Mốc Sao Đột Phá (nảy sáng khi chạm mốc x2/x3!) */}
            <div
              className={`p-2 rounded-2xl border-[1.6px] border-[#4A3525] space-y-1 transition-all duration-300 ${
                starPulse ? 'bg-[#FFE066]/45 scale-[1.03] ring-2 ring-[#FFE066]' : 'bg-[#FFF8F0]'
              }`}
            >
              <div className="flex items-center justify-between text-[10.5px] font-black text-[#4A3525]">
                <span className="flex items-center gap-1">
                  <StarRatingSvg quality={Math.min(3, Math.max(1, starInfo.stars))} size={12} />
                  <span>{starInfo.stars} Sao (x{formatMoney(starInfo.starMult)})</span>
                </span>
                <span className="text-[#4F9A6D] tabular-nums">
                  {ds.level}/{starInfo.nextMilestone} → {starInfo.nextMultLabel} Giá!
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#4A3525]/15 border border-[#4A3525]/35 overflow-hidden">
                <div
                  className="h-full bg-[#FFE066] transition-all duration-150"
                  style={{ width: `${starInfo.progressPct}%` }}
                />
              </div>
            </div>

            {/* 3 Chỉ số rõ ràng */}
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="p-1.5 rounded-xl bg-[#FFF8F0] border-[1.5px] border-[#4A3525]">
                <div className="text-[9px] font-bold text-[#7D6352]">Giá bán/món</div>
                <div className="text-[11.5px] font-black text-[#4F9A6D] tabular-nums">
                  ${formatMoney(getDeptPrice(dept, state, activeBuffs))}
                </div>
              </div>
              <div className="p-1.5 rounded-xl bg-[#FFF8F0] border-[1.5px] border-[#4A3525]">
                <div className="text-[9px] font-bold text-[#7D6352]">Phục vụ</div>
                <div className="text-[11.5px] font-black text-[#4A3525] tabular-nums">
                  {getDeptServiceSec(dept, ds, activeBuffs)}s
                </div>
              </div>
              <div className="p-1.5 rounded-xl bg-[#FFF8F0] border-[1.5px] border-[#4A3525]">
                <div className="text-[9px] font-bold text-[#7D6352]">Nhân viên</div>
                <div className="text-[11.5px] font-black text-[#E87A4D] tabular-nums">
                  {ds.staff}/{MAX_DEPT_STAFF}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Bộ chọn bước nâng x1 / x10 / x25 / Max + Nút NÂNG CẤP hỗ trợ nhấn giữ */}
        <div className="space-y-1.5">
          {ds.level > 0 && (
            <div className="flex items-center justify-between gap-1">
              {discountActive ? (
                <span className="text-[9.5px] font-black text-[#4F9A6D]">
                  Giảm -20% chi phí đang bật!
                </span>
              ) : (
                <span className="text-[9.5px] font-bold text-[#7D6352]">Nhấn giữ để nâng nhanh</span>
              )}
              <div className="flex gap-1">
                {['x1', 'x10', 'x25', 'max'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBuyMode(m)}
                    className={`px-2 py-0.5 rounded-lg border-[1.5px] border-[#4A3525] text-[9.5px] font-black uppercase ${
                      buyMode === m ? 'bg-[#FFE082] text-[#4A3525]' : 'bg-[#FFFDF9] text-[#7D6352]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!canAffordUpg}
            onPointerDown={startHoldUpgrade}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            className={`w-full min-h-[44px] py-2.5 rounded-2xl border-2 border-b-4 border-[#4A3525] text-xs font-black flex items-center justify-between px-3.5 select-none touch-none transition-transform active:translate-y-[2px] ${
              upg.isMax
                ? 'bg-[#88C9A1] text-[#4A3525]'
                : canAffordUpg
                ? 'bg-[#63C784] text-[#FFFDF9] shadow-md'
                : 'bg-[#E5DDD4] text-[#7D6352] opacity-70'
            }`}
          >
            <span>
              {upg.isMax
                ? 'ĐÃ ĐẠT ĐỈNH LV.500!'
                : upg.isUnlock
                ? `MỞ XÂY ${dept.shortName.toUpperCase()}`
                : `NÂNG CẤP +${upg.count}`}
            </span>
            {!upg.isMax && <span className="tabular-nums">${formatMoney(upg.cost)}</span>}
          </button>
        </div>

        {/* 3 Nâng cấp phụ của gian hàng: Nhân viên (6) | Chất lượng (25) | Tốc độ (25) */}
        {ds.level > 0 && (
          <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-[#4A3525]/12">
            <button
              type="button"
              disabled={!canHireStaff}
              onClick={() => onHireDeptStaff(dept)}
              className={`tactile-btn p-2 rounded-xl border-[1.6px] border-[#4A3525] text-left space-y-0.5 ${
                ds.staff >= MAX_DEPT_STAFF
                  ? 'bg-[#E6F7EC]'
                  : canHireStaff
                  ? 'bg-[#FFE082]'
                  : 'bg-[#F2ECE4] opacity-65'
              }`}
            >
              <div className="text-[10px] font-black text-[#4A3525] flex items-center gap-0.5">
                <Users className="w-3 h-3 shrink-0" />
                <span>NV {ds.staff}/{MAX_DEPT_STAFF}</span>
              </div>
              <div className="text-[9.5px] font-black text-[#E87A4D] tabular-nums">
                {ds.staff >= MAX_DEPT_STAFF ? 'MAX' : `$${formatMoney(staffCost)}`}
              </div>
            </button>

            <button
              type="button"
              disabled={!canUpgQuality}
              onClick={() => onUpgradeDeptQuality(dept)}
              className={`tactile-btn p-2 rounded-xl border-[1.6px] border-[#4A3525] text-left space-y-0.5 ${
                (ds.qualityLv || 1) >= MAX_DEPT_QUALITY
                  ? 'bg-[#E6F7EC]'
                  : canUpgQuality
                  ? 'bg-[#FFD6E0]'
                  : 'bg-[#F2ECE4] opacity-65'
              }`}
            >
              <div className="text-[10px] font-black text-[#4A3525] flex items-center gap-0.5">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Chất Lv.{ds.qualityLv || 1}</span>
              </div>
              <div className="text-[9.5px] font-black text-[#C93B54] tabular-nums">
                {(ds.qualityLv || 1) >= MAX_DEPT_QUALITY ? 'MAX' : `$${formatMoney(qualityCost)}`}
              </div>
            </button>

            <button
              type="button"
              disabled={!canUpgSpeed}
              onClick={() => onUpgradeDeptSpeed(dept)}
              className={`tactile-btn p-2 rounded-xl border-[1.6px] border-[#4A3525] text-left space-y-0.5 ${
                (ds.speedLv || 1) >= MAX_DEPT_SPEED
                  ? 'bg-[#E6F7EC]'
                  : canUpgSpeed
                  ? 'bg-[#CFEAF7]'
                  : 'bg-[#F2ECE4] opacity-65'
              }`}
            >
              <div className="text-[10px] font-black text-[#4A3525] flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3 shrink-0" />
                <span>Tốc Lv.{ds.speedLv || 1}</span>
              </div>
              <div className="text-[9.5px] font-black text-[#3B82A6] tabular-nums">
                {(ds.speedLv || 1) >= MAX_DEPT_SPEED ? 'MAX' : `$${formatMoney(speedCost)}`}
              </div>
            </button>
          </div>
        )}
      </div>
    </FloatingCard>
  );
}

// =========================================================================
// 2. THẺ MỞ RỘNG MẶT BẰNG KHU 2 / KHU 3
// =========================================================================
export function ZoneUnlockPanel({ zoneId, state, onClose, onUnlockZone }) {
  const zone = ZONES.find((z) => z.id === zoneId);
  if (!zone) return null;
  const cost = getZoneLicenseCost(zone, state);
  const stars = getReputationStars(state);
  const canUnlock = !state.zones?.[zoneId] && stars >= zone.reqStars && state.cash >= cost;
  const zoneDepts = DEPARTMENTS.filter((d) => d.zone === zoneId);

  return (
    <FloatingCard
      title={`Giấy Phép Mở ${zone.name}`}
      subtitle={zone.desc}
      accent={zone.accent}
      onClose={onClose}
    >
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-1.5">
          {zoneDepts.map((d) => (
            <div
              key={d.id}
              className="p-2 rounded-xl bg-[#FFF8F0] border-[1.5px] border-[#4A3525] flex items-center gap-1.5"
            >
              <span
                className="w-3 h-3 rounded-full border border-[#4A3525] shrink-0"
                style={{ backgroundColor: d.color }}
              />
              <span className="text-[10.5px] font-black text-[#4A3525] truncate">{d.name}</span>
            </div>
          ))}
        </div>

        <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between text-[11px] font-black text-[#4A3525]">
          <span>Yêu cầu Danh Tiếng: ★ {zone.reqStars} (Bạn có ★ {stars})</span>
          <span className="text-[#4F9A6D] tabular-nums">${formatMoney(cost)}</span>
        </div>

        <button
          type="button"
          disabled={!canUnlock}
          onClick={() => onUnlockZone(zone)}
          className={`tactile-btn w-full py-2.5 rounded-2xl border-2 border-[#4A3525] text-xs font-black ${
            canUnlock ? 'bg-[#63C784] text-[#FFFDF9]' : 'bg-[#E5DDD4] text-[#7D6352] opacity-70'
          }`}
        >
          {canUnlock
            ? `MỞ RỘNG ${zone.shortName.toUpperCase()} ($${formatMoney(cost)})`
            : stars < zone.reqStars
            ? `Cần thêm ${zone.reqStars - stars} ★ Danh Tiếng`
            : `Chưa đủ $${formatMoney(cost)}`}
        </button>
      </div>
    </FloatingCard>
  );
}

// =========================================================================
// 3. THẺ BÃI ĐỖ XE (4 -> 40 Ô + MÁI NĂNG LƯỢNG + XE BUS DU LỊCH)
// =========================================================================
export function ParkingPanel({ state, onClose, onUpgradeSlots, onUpgradeBarrier }) {
  const slots = state.parking?.slots || 4;
  const barrierLv = state.parking?.barrierLv || 1;
  const slotCost = getParkingSlotCost(slots, state.branchIndex || 0);
  const barrierCost = getParkingBarrierCost(barrierLv, state.branchIndex || 0);

  return (
    <FloatingCard
      title="Bãi Đỗ Xe & Hạ Tầng Mặt Tiền"
      subtitle={`${slots}/${MAX_PARKING_SLOTS} ô đỗ • Mái che Năng Lượng Mặt Trời mở ở 24 ô!`}
      accent="#CFEAF7"
      onClose={onClose}
    >
      <div className="space-y-2">
        <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-[#4A3525] flex items-center gap-1.5">
              <Car className="w-4 h-4 text-[#4DA8DA]" />
              <span>Mở rộng thêm +2 ô ({slots}/{MAX_PARKING_SLOTS})</span>
            </div>
            <p className="text-[10px] font-bold text-[#7D6352]">
              2 cánh Trái/Phải rộng rãi, đón tối đa 40 xe hơi
            </p>
          </div>
          <button
            type="button"
            disabled={slots >= MAX_PARKING_SLOTS || state.cash < slotCost}
            onClick={onUpgradeSlots}
            className={`tactile-btn px-3 py-2 rounded-xl border-[1.6px] border-[#4A3525] text-xs font-black shrink-0 tabular-nums ${
              slots >= MAX_PARKING_SLOTS
                ? 'bg-[#88C9A1]'
                : state.cash >= slotCost
                ? 'bg-[#63C784] text-[#FFFDF9]'
                : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
            }`}
          >
            {slots >= MAX_PARKING_SLOTS ? 'MAX' : `$${formatMoney(slotCost)}`}
          </button>
        </div>

        <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-[#4A3525]">
              Rào chắn tự động (Lv.{barrierLv}/20)
            </div>
            <p className="text-[10px] font-bold text-[#7D6352]">
              Xe hơi rẽ vào & ra bãi nhanh hơn +10%/cấp
            </p>
          </div>
          <button
            type="button"
            disabled={barrierLv >= 20 || state.cash < barrierCost}
            onClick={onUpgradeBarrier}
            className={`tactile-btn px-3 py-2 rounded-xl border-[1.6px] border-[#4A3525] text-xs font-black shrink-0 tabular-nums ${
              barrierLv >= 20
                ? 'bg-[#88C9A1]'
                : state.cash >= barrierCost
                ? 'bg-[#FFE082] text-[#4A3525]'
                : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
            }`}
          >
            {barrierLv >= 20 ? 'MAX' : `$${formatMoney(barrierCost)}`}
          </button>
        </div>

        <div className="p-2 rounded-xl bg-[#E0F2FE] border-[1.5px] border-[#4A3525] text-[10px] font-extrabold text-[#1E3A8A]">
          {(state.branchIndex || 0) >= 1
            ? '• Trạm Xe Bus Du Lịch đang hoạt động: Định kỳ đổ khách VIP chi tiêu x1.5!'
            : '• Mở Chi nhánh 2 (Siêu Thị Ngoại Ô) để kích hoạt Trạm Xe Bus Du Lịch!'}
        </div>
      </div>
    </FloatingCard>
  );
}

// =========================================================================
// 4. THẺ SẢNH THANH TOÁN (10 LÀN THU NGÂN + 4 MÁY TỰ THANH TOÁN SELF-CHECKOUT)
// =========================================================================
export function CheckoutPanel({
  state,
  onClose,
  onAddLane,
  onUpgradeSpeed,
  onAddSelfCheckout
}) {
  const lanes = state.checkout?.lanes || 1;
  const speedLv = state.checkout?.speedLv || 1;
  const kiosks = state.selfCheckout?.kiosks || 0;
  const laneCost = getCheckoutLaneCost(lanes, state.branchIndex || 0);
  const speedCost = getCheckoutSpeedCost(speedLv, state.branchIndex || 0);
  const kioskCost = getSelfCheckoutCost(kiosks, state.branchIndex || 0);
  const laserMult = 1 + (state.research?.barcodeScanner || 0) * 0.14;
  const scanSec = Math.max(0.5, Number((2.9 / ((1 + (speedLv - 1) * 0.14) * laserMult)).toFixed(2)));

  return (
    <FloatingCard
      title="Sảnh Thanh Toán & Tự Quét Mã"
      subtitle={`${lanes}/${MAX_CHECKOUT_LANES} Thu ngân (${scanSec}s) • ${kiosks}/${MAX_SELF_CHECKOUT_KIOSKS} Máy Tự Thanh Toán`}
      accent="#88C9A1"
      onClose={onClose}
    >
      <div className="space-y-2">
        <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-[#4A3525] flex items-center gap-1">
              <CreditCard className="w-4 h-4 text-[#5EA87A]" />
              <span>Mở Làn Thu Ngân ({lanes}/{MAX_CHECKOUT_LANES})</span>
            </div>
            <p className="text-[10px] font-bold text-[#7D6352]">
              Giải tỏa ùn tắc giờ cao điểm cho toàn bộ 3 khu
            </p>
          </div>
          <button
            type="button"
            disabled={lanes >= MAX_CHECKOUT_LANES || state.cash < laneCost}
            onClick={onAddLane}
            className={`tactile-btn px-3 py-2 rounded-xl border-[1.6px] border-[#4A3525] text-xs font-black shrink-0 tabular-nums ${
              lanes >= MAX_CHECKOUT_LANES
                ? 'bg-[#88C9A1]'
                : state.cash >= laneCost
                ? 'bg-[#63C784] text-[#FFFDF9]'
                : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
            }`}
          >
            {lanes >= MAX_CHECKOUT_LANES ? 'MAX' : `$${formatMoney(laneCost)}`}
          </button>
        </div>

        <div className="p-2.5 rounded-2xl bg-[#E0F2FE] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-[#4A3525] flex items-center gap-1">
              <Bot className="w-4 h-4 text-[#0284C7]" />
              <span>Trạm Tự Thanh Toán ({kiosks}/{MAX_SELF_CHECKOUT_KIOSKS})</span>
            </div>
            <p className="text-[10px] font-bold text-[#4A3525]/80">
              Khách tự quét mã cực nhanh (~1.5s), không cần thu ngân!
            </p>
          </div>
          <button
            type="button"
            disabled={kiosks >= MAX_SELF_CHECKOUT_KIOSKS || state.cash < kioskCost}
            onClick={onAddSelfCheckout}
            className={`tactile-btn px-3 py-2 rounded-xl border-[1.6px] border-[#4A3525] text-xs font-black shrink-0 tabular-nums ${
              kiosks >= MAX_SELF_CHECKOUT_KIOSKS
                ? 'bg-[#88C9A1]'
                : state.cash >= kioskCost
                ? 'bg-[#38BDF8] text-[#FFFDF9]'
                : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
            }`}
          >
            {kiosks >= MAX_SELF_CHECKOUT_KIOSKS ? 'MAX' : `$${formatMoney(kioskCost)}`}
          </button>
        </div>

        <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-[#4A3525]">
              Máy Quét Mã Siêu Tốc (Lv.{speedLv}/25)
            </div>
            <p className="text-[10px] font-bold text-[#7D6352]">
              Giảm thời gian tính tiền trên mọi làn thu ngân
            </p>
          </div>
          <button
            type="button"
            disabled={speedLv >= 25 || state.cash < speedCost}
            onClick={onUpgradeSpeed}
            className={`tactile-btn px-3 py-2 rounded-xl border-[1.6px] border-[#4A3525] text-xs font-black shrink-0 tabular-nums ${
              speedLv >= 25
                ? 'bg-[#88C9A1]'
                : state.cash >= speedCost
                ? 'bg-[#FFE082] text-[#4A3525]'
                : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
            }`}
          >
            {speedLv >= 25 ? 'MAX' : `$${formatMoney(speedCost)}`}
          </button>
        </div>
      </div>
    </FloatingCard>
  );
}

// =========================================================================
// 5. 6 BẢNG CHỨC NĂNG ĐÁY (Managers | Research | Marketing | Delivery | Branches | Co-op)
// =========================================================================
export function BottomFeaturePanel({
  panelType,
  state,
  roomData,
  cleanliness = 100,
  nowTs = Date.now(),
  onClose,
  onHireOrUpgradeManager,
  onCastZoneSkill,
  onHireJanitor,
  onHireGuard,
  onUpgradeResearch,
  onUpgradeMarketing,
  onUpgradeDelivery,
  onDispatchDelivery,
  onStartWholesaleContract,
  deliveryReady,
  onMoveBranch,
  onSwitchBranch,
  empireIncome,
  onClaimCoopOrder,
  onExchangeXu,
  onSendToFridge,
  onResetTycoon,
  onOpenBossGear,
  playerRole = 'player1',
  incomePerMin = 60,
  initialCoopSubTab = 'hub',
  onSendPartnerDrop,
  onOpenPartnerDropModal,
  onJumpToPateStand,
  onExitToKitchen,
  fairSchedule,
  onOpenWeekendFair,
  roomId = 'mochi',
  weatherType = 'sunny',
  marketPreviewMode = false,
  onOrderSupply,
  onOrderAllMissing,
  onUpgradeWarehouse,
  onToggleAutoRestock,
  onEmergencyRestock
}) {
  const [mgrTab, setMgrTab] = useState('managers'); // 'managers' | 'ops'
  const [resTab, setResTab] = useState('commerce'); // 'commerce' | 'operations' | 'empire'
  const [branchTab, setBranchTab] = useState('branches'); // 'branches' | 'achievements'
  const [deliverySubTab, setDeliverySubTab] = useState('market'); // 'market' | 'fleet'
  const [coopSubTab, setCoopSubTab] = useState(initialCoopSubTab); // 'hub' | 'supply'
  const [selectedPackId, setSelectedPackId] = useState('pack_coffee');
  const [dropMsg, setDropMsg] = useState(QUICK_DROP_MESSAGES[0]);
  useEffect(() => {
    if (panelType === 'coop') {
      setCoopSubTab(initialCoopSubTab || 'hub');
    }
  }, [panelType, initialCoopSubTab]);
  const [confirmReset, setConfirmReset] = useState(false);

  // -----------------------------------------------------------------------
  // TAB 1: QUẢN LÝ (12 Quản Lý Thú + 3 Kỹ Năng Chủ Động + Lao Công & Bảo Vệ + Sếp Mochi)
  // -----------------------------------------------------------------------
  if (panelType === 'managers') {
    const janitors = state.operations?.janitors || 0;
    const guards = state.operations?.guards || 0;
    const janitorCost = getJanitorCost(janitors, state.branchIndex || 0);
    const guardCost = getGuardCost(guards, state.branchIndex || 0);
    const cdMult = Math.max(0.5, 1 - (state.research?.managerTraining || 0) * 0.08);
    const totalChests = (state.bossGear?.chests?.wood || 0) + (state.bossGear?.chests?.gold || 0);

    return (
      <FloatingCard
        title="Ban Quản Lý & Vận Hành"
        subtitle="Tuyển Quản Lý +25%/cấp, kích hoạt Kỹ Năng, Đội Vận Hành & Sếp Mochi"
        accent="#FFD166"
        onClose={onClose}
      >
        <div className="space-y-2.5">
          {/* Sub-tabs */}
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => setMgrTab('managers')}
              className={`py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[10px] font-black ${
                mgrTab === 'managers' ? 'bg-[#FFE082] text-[#4A3525]' : 'bg-[#FFF8F0] text-[#7D6352]'
              }`}
            >
              Quản Lý
            </button>
            <button
              type="button"
              onClick={() => setMgrTab('ops')}
              className={`py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[10px] font-black ${
                mgrTab === 'ops' ? 'bg-[#CFEAF7] text-[#4A3525]' : 'bg-[#FFF8F0] text-[#7D6352]'
              }`}
            >
              Vận Hành
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenBossGear) onOpenBossGear();
              }}
              className="relative py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[10px] font-black bg-[#FFF3D6] text-[#4A3525] active:scale-95"
            >
              Sếp Mochi
              {totalChests > 0 && (
                <span className="absolute -top-1.5 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF5A5F] border border-[#FFFDF9] text-[8.5px] font-black text-[#FFFDF9] inline-flex items-center justify-center">
                  {totalChests}
                </span>
              )}
            </button>
          </div>

          {mgrTab === 'managers' ? (
            <div className="space-y-2">
              {/* 3 Kỹ Năng Chủ Động Khu 1 / Khu 2 / Khu 3 */}
              <div className="grid grid-cols-3 gap-1.5">
                {Object.values(ZONE_SKILLS).map((sk) => {
                  const hasManagerInZone = sk.reqDeptIds.some((id) => state.managers?.[id]?.hired);
                  const usedAt = state.zoneSkillsUsedAt?.[sk.id] || 0;
                  const cdMs = sk.cooldownSec * 1000 * cdMult;
                  const remainSec = Math.max(0, Math.ceil((usedAt + cdMs - nowTs) / 1000));
                  const ready = hasManagerInZone && remainSec <= 0;

                  return (
                    <button
                      key={sk.id}
                      type="button"
                      disabled={!ready}
                      onClick={() => onCastZoneSkill(sk)}
                      style={{ backgroundColor: ready ? sk.color : '#EFECE6' }}
                      className={`tactile-btn p-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-center space-y-0.5 ${
                        !ready ? 'opacity-65' : 'shadow-sm'
                      }`}
                    >
                      <div className="text-[9.5px] font-black text-[#4A3525] leading-tight line-clamp-1">
                        {sk.skillName}
                      </div>
                      <div className="text-[8.5px] font-extrabold text-[#4A3525]/85 tabular-nums">
                        {!hasManagerInZone
                          ? 'Cần QL Khu'
                          : remainSec > 0
                          ? `Hồi ${remainSec}s`
                          : 'KÍCH HOẠT!'}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Danh sách Quản Lý cho các gian hàng đã mở khóa */}
              <div className="space-y-1.5">
                {DEPARTMENTS.filter((d) => state.zones?.[d.zone]).map((d) => {
                  const meta = MANAGERS_META[d.id];
                  const mgr = state.managers?.[d.id] || { hired: false, level: 1 };
                  const isMax = mgr.hired && mgr.level >= MAX_MANAGER_LEVEL;
                  const cost = getManagerCost(d.id, mgr, state.branchIndex || 0);
                  const can = !isMax && state.cash >= cost;
                  return (
                    <div
                      key={d.id}
                      className="p-2 rounded-xl bg-[#FFF8F0] border-[1.5px] border-[#4A3525] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-black text-[#4A3525] flex items-center gap-1">
                          <Crown className="w-3.5 h-3.5 shrink-0" style={{ color: meta.color }} />
                          <span className="truncate">{meta.name}</span>
                          {mgr.hired && (
                            <span className="text-[9.5px] text-[#5EA87A] shrink-0">
                              ★{mgr.level}/{MAX_MANAGER_LEVEL}
                            </span>
                          )}
                        </div>
                        <p className="text-[9.5px] font-bold text-[#7D6352] truncate">
                          {d.shortName} • {mgr.hired ? `+${mgr.level * 25}% doanh thu` : 'Tuyển để +25% & mở Kỹ Năng'}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!can}
                        onClick={() => onHireOrUpgradeManager(d.id)}
                        className={`tactile-btn px-2.5 py-1.5 rounded-xl border-[1.5px] border-[#4A3525] text-[10px] font-black shrink-0 tabular-nums ${
                          isMax
                            ? 'bg-[#88C9A1]'
                            : can
                            ? 'bg-[#63C784] text-[#FFFDF9]'
                            : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                        }`}
                      >
                        {isMax ? 'MAX' : `${mgr.hired ? 'Nâng' : 'Tuyển'} $${formatMoney(cost)}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="p-2 rounded-xl bg-[#EEF9F2] border-[1.5px] border-[#4A3525] flex items-center justify-between text-[11px] font-black text-[#4A3525]">
                <span>Độ sạch siêu thị hiện tại</span>
                <span className={cleanliness < 60 ? 'text-[#E85D75]' : 'text-[#4F9A6D]'}>
                  {cleanliness}% {cleanliness < 55 ? '(-15% tốc độ khách!)' : '(Rất sạch!)'}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-black text-[#4A3525] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Nhân Viên Lao Công ({janitors}/{MAX_JANITORS})</span>
                  </div>
                  <p className="text-[10px] font-bold text-[#7D6352]">
                    Tự động đẩy xe lau dọn rác khắp 3 khu để giữ 100% tốc độ khách
                  </p>
                </div>
                <button
                  type="button"
                  disabled={janitors >= MAX_JANITORS || state.cash < janitorCost}
                  onClick={onHireJanitor}
                  className={`tactile-btn px-3 py-2 rounded-xl border-[1.6px] border-[#4A3525] text-[11px] font-black shrink-0 tabular-nums ${
                    janitors >= MAX_JANITORS
                      ? 'bg-[#88C9A1]'
                      : state.cash >= janitorCost
                      ? 'bg-[#38BDF8] text-[#FFFDF9]'
                      : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                  }`}
                >
                  {janitors >= MAX_JANITORS ? 'MAX' : `$${formatMoney(janitorCost)}`}
                </button>
              </div>

              <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-black text-[#4A3525] flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>Đội Bảo Vệ An Ninh ({guards}/{MAX_GUARDS})</span>
                  </div>
                  <p className="text-[10px] font-bold text-[#7D6352]">
                    Trực ở cổng tự động chặn bắt Trộm Gấu Trúc & nhận thưởng x20 $/s!
                  </p>
                </div>
                <button
                  type="button"
                  disabled={guards >= MAX_GUARDS || state.cash < guardCost}
                  onClick={onHireGuard}
                  className={`tactile-btn px-3 py-2 rounded-xl border-[1.6px] border-[#4A3525] text-[11px] font-black shrink-0 tabular-nums ${
                    guards >= MAX_GUARDS
                      ? 'bg-[#88C9A1]'
                      : state.cash >= guardCost
                      ? 'bg-[#63C784] text-[#FFFDF9]'
                      : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                  }`}
                >
                  {guards >= MAX_GUARDS ? 'MAX' : `$${formatMoney(guardCost)}`}
                </button>
              </div>
            </div>
          )}
        </div>
      </FloatingCard>
    );
  }

  // -----------------------------------------------------------------------
  // TAB 2: CÂY CÔNG NGHỆ NGHIÊN CỨU 3 NHÁNH (21 CÔNG NGHỆ)
  // -----------------------------------------------------------------------
  if (panelType === 'research') {
    const items = RESEARCH_LIST.filter((r) => r.branch === resTab);
    return (
      <FloatingCard
        title="Cây Công Nghệ Nghiên Cứu (3 Nhánh)"
        subtitle="Giữ lại vĩnh viễn khi nâng cấp sang Chi Nhánh mới!"
        accent="#FFE082"
        onClose={onClose}
      >
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-1.5">
            {RESEARCH_BRANCHES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setResTab(b.id)}
                style={{ backgroundColor: resTab === b.id ? b.color : '#FFF8F0' }}
                className="py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525]"
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            {items.map((item) => {
              const lv = state.research?.[item.id] || 0;
              const isMax = lv >= item.maxLevel;
              const cost = getResearchCost(item, lv);
              const can = !isMax && state.cash >= cost;
              return (
                <div
                  key={item.id}
                  className="p-2 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-[#4A3525] flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-[#E87A4D] shrink-0" />
                      <span className="truncate">{item.name}</span>
                      <span className="text-[9.5px] text-[#5EA87A] shrink-0">
                        {lv}/{item.maxLevel}
                      </span>
                    </div>
                    <p className="text-[9.5px] font-bold text-[#7D6352] mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!can}
                    onClick={() => onUpgradeResearch(item)}
                    className={`tactile-btn px-2.5 py-1.5 rounded-xl border-[1.5px] border-[#4A3525] text-[10.5px] font-black shrink-0 tabular-nums ${
                      isMax
                        ? 'bg-[#88C9A1]'
                        : can
                        ? 'bg-[#63C784] text-[#FFFDF9]'
                        : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                    }`}
                  >
                    {isMax ? 'MAX' : `$${formatMoney(cost)}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </FloatingCard>
    );
  }

  // -----------------------------------------------------------------------
  // TAB 3: MARKETING (6 CHIẾN DỊCH TỪ TỜ RƠI ĐẾN KHINH KHÍ CẦU MOCHI)
  // -----------------------------------------------------------------------
  if (panelType === 'marketing') {
    return (
      <FloatingCard
        title="Trung Tâm Marketing (6 Chiến Dịch)"
        subtitle="Tăng lưu lượng xe, mở Khinh Khí Cầu Mochi bay trên bầu trời!"
        accent="#FFB7C5"
        onClose={onClose}
      >
        <div className="space-y-1.5">
          {MARKETING_LIST.map((item) => {
            const lv = state.marketing?.[item.id] || 0;
            const isMax = lv >= item.maxLevel;
            const cost = getMarketingCost(item, lv, state.branchIndex || 0);
            const can = !isMax && state.cash >= cost;
            return (
              <div
                key={item.id}
                className="p-2 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-black text-[#4A3525] flex items-center gap-1">
                    <Megaphone className="w-3.5 h-3.5 text-[#E85D75] shrink-0" />
                    <span className="truncate">{item.name}</span>
                    <span className="text-[9.5px] text-[#E87A4D] shrink-0">
                      Lv.{lv}/{item.maxLevel}
                    </span>
                  </div>
                  <p className="text-[9.5px] font-bold text-[#7D6352] mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  disabled={!can}
                  onClick={() => onUpgradeMarketing(item)}
                  className={`tactile-btn px-2.5 py-1.5 rounded-xl border-[1.5px] border-[#4A3525] text-[10.5px] font-black shrink-0 tabular-nums ${
                    isMax
                      ? 'bg-[#88C9A1]'
                      : can
                      ? 'bg-[#FF9B71] text-[#4A3525]'
                      : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                  }`}
                >
                  {isMax ? 'MAX' : `$${formatMoney(cost)}`}
                </button>
              </div>
            );
          })}
        </div>
      </FloatingCard>
    );
  }

  // -----------------------------------------------------------------------
  // TAB 4: GIAO HÀNG (XE TẢI CONTAINER + 3 HỢP ĐỒNG SỈ + DRONE)
  // -----------------------------------------------------------------------
  if (panelType === 'delivery') {
    const capLv = state.delivery?.capacityLv || 1;
    const spdLv = state.delivery?.speedLv || 1;
    const capCost = getDeliveryUpgradeCost(capLv, true, state.branchIndex || 0);
    const spdCost = getDeliveryUpgradeCost(spdLv, false, state.branchIndex || 0);
    const activeContract = state.wholesale?.activeContract || null;

    return (
      <FloatingCard
        title="Chợ Đầu Mối, Kho & Đội Xe"
        subtitle={`CN${(state.branchIndex || 0) + 1} • Nhập hàng tồn kho & Hợp đồng sỉ`}
        accent="#FF9B71"
        onClose={onClose}
      >
        <div className="space-y-2.5">
          {/* 2 Tab Con Sắc Nét: Chợ Đầu Mối & Kho | Đội Xe & Hợp Đồng */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setDeliverySubTab('market')}
              className={`py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[10.5px] font-black ${
                deliverySubTab === 'market'
                  ? 'bg-[#FFE082] text-[#4A3525]'
                  : 'bg-[#FFF8F0] text-[#7D6352]'
              }`}
            >
              Chợ Đầu Mối &amp; Kho
            </button>
            <button
              type="button"
              onClick={() => setDeliverySubTab('fleet')}
              className={`py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[10.5px] font-black ${
                deliverySubTab === 'fleet'
                  ? 'bg-[#FF9B71] text-[#4A3525]'
                  : 'bg-[#FFF8F0] text-[#7D6352]'
              }`}
            >
              Đội Xe &amp; Hợp Đồng
            </button>
          </div>

          {deliverySubTab === 'market' ? (
            <SupplyMarketContent
              state={state}
              roomId={roomId}
              weatherType={weatherType}
              previewMode={marketPreviewMode}
              onOrderSupply={onOrderSupply}
              onOrderAllMissing={onOrderAllMissing}
              onUpgradeWarehouse={onUpgradeWarehouse}
              onToggleAutoRestock={onToggleAutoRestock}
              onEmergencyRestock={onEmergencyRestock}
            />
          ) : (
            <div className="space-y-2.5">
              {deliveryReady && (
                <button
                  type="button"
                  onClick={onDispatchDelivery}
                  className="tactile-btn w-full py-2 rounded-2xl bg-[#FFE066] border-2 border-[#4A3525] text-xs font-black text-[#4A3525] flex items-center justify-center gap-1.5"
                >
                  <Truck className="w-4 h-4" />
                  <span>Xe đã đầy hàng! Xuất chuyến nhận tiền ngay!</span>
                </button>
              )}

              {/* Nâng cấp Xe tải / Container */}
              <div className="grid grid-cols-2 gap-1.5">
                <div className="p-2 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] space-y-1">
                  <div className="text-[10.5px] font-black text-[#4A3525]">
                    Thùng Xe (Lv.{capLv}/20)
                  </div>
                  <p className="text-[9px] font-bold text-[#7D6352]">
                    +15% tiền chuyến • Lv.5 lên Xe Container
                  </p>
                  <button
                    type="button"
                    disabled={capLv >= 20 || state.cash < capCost}
                    onClick={() => onUpgradeDelivery('capacityLv')}
                    className={`tactile-btn w-full py-1.5 rounded-xl border-[1.5px] border-[#4A3525] text-[10.5px] font-black tabular-nums ${
                      capLv >= 20
                        ? 'bg-[#88C9A1]'
                        : state.cash >= capCost
                        ? 'bg-[#63C784] text-[#FFFDF9]'
                        : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                    }`}
                  >
                    {capLv >= 20 ? 'MAX' : `$${formatMoney(capCost)}`}
                  </button>
                </div>

                <div className="p-2 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] space-y-1">
                  <div className="text-[10.5px] font-black text-[#4A3525]">
                    Tốc Đóng Hàng (Lv.{spdLv}/20)
                  </div>
                  <p className="text-[9px] font-bold text-[#7D6352]">
                    Giảm tới -45% thời gian chờ giao hàng nhập kho &amp; quay vòng xe!
                  </p>
                  <button
                type="button"
                disabled={spdLv >= 20 || state.cash < spdCost}
                onClick={() => onUpgradeDelivery('speedLv')}
                className={`tactile-btn w-full py-1.5 rounded-xl border-[1.5px] border-[#4A3525] text-[10.5px] font-black tabular-nums ${
                  spdLv >= 20
                    ? 'bg-[#88C9A1]'
                    : state.cash >= spdCost
                    ? 'bg-[#FFE082] text-[#4A3525]'
                    : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                }`}
              >
                {spdLv >= 20 ? 'MAX' : `$${formatMoney(spdCost)}`}
              </button>
            </div>
          </div>

          {/* 3 Hợp Đồng Giao Sỉ */}
          <div className="space-y-1.5 pt-1 border-t border-[#4A3525]/15">
            <div className="text-[11px] font-black text-[#4A3525]">
              Hợp Đồng Giao Sỉ (Thưởng rương tiền lớn + ★ Danh Tiếng)
            </div>
            {activeContract ? (
              <div className="p-2.5 rounded-2xl bg-[#FFF3D6] border-2 border-[#E87A4D] space-y-1">
                <div className="flex items-center justify-between text-[11px] font-black text-[#4A3525]">
                  <span>{activeContract.name}</span>
                  <span className="text-[#E85D75] tabular-nums">
                    Còn {Math.max(0, Math.ceil((activeContract.expiresAt - nowTs) / 1000))}s
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-extrabold text-[#7D6352]">
                  <span>
                    Tiến độ: {activeContract.progress}/{activeContract.targetCount} lượt khách
                  </span>
                  <span className="text-[#4F9A6D]">
                    Thưởng +${formatMoney(activeContract.rewardCash)} & +{activeContract.repBonus}★
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#4A3525]/15 overflow-hidden">
                  <div
                    className="h-full bg-[#63C784]"
                    style={{
                      width: `${Math.min(100, Math.round((activeContract.progress / activeContract.targetCount) * 100))}%`
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                {WHOLESALE_CONTRACTS.map((c) => (
                  <div
                    key={c.id}
                    className="p-2 rounded-xl bg-[#FFF8F0] border-[1.5px] border-[#4A3525] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-black text-[#4A3525] truncate">{c.name}</div>
                      <p className="text-[9.5px] font-bold text-[#7D6352]">{c.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartWholesaleContract(c)}
                      className="tactile-btn px-2.5 py-1.5 rounded-xl bg-[#63C784] border-[1.5px] border-[#4A3525] text-[10px] font-black text-[#FFFDF9] shrink-0"
                    >
                      Nhận đơn
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          </div>
          )}
        </div>
      </FloatingCard>
    );
  }

  // -----------------------------------------------------------------------
  // TAB 5: ĐẾ CHẾ ĐA CHI NHÁNH (6 THÀNH PHỐ TỰ DO QUAY LẠI + 60% THU NHẬP NỀN!) & THÀNH TỰU
  // -----------------------------------------------------------------------
  if (panelType === 'branches') {
    const stars = getReputationStars(state);
    const unlockedSet = new Set(state.unlockedBranches || [state.branchIndex || 0]);
    const maxUnlocked = Math.max(...Array.from(unlockedSet));
    const passiveOther = empireIncome?.passiveOtherPerMin || 0;
    return (
      <FloatingCard
        title="Đế Chế 6 Chi Nhánh & Thành Tựu"
        subtitle={`★ ${stars} Danh Tiếng • Tổng +${formatMoney(empireIncome?.totalPerMin || 0)}/p${
          passiveOther > 0 ? ` (nền +${formatMoney(passiveOther)}/p)` : ''
        }`}
        accent="#C792EA"
        onClose={onClose}
      >
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setBranchTab('branches')}
              className={`py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[11px] font-black ${
                branchTab === 'branches' ? 'bg-[#E9D5FF] text-[#4A3525]' : 'bg-[#FFF8F0] text-[#7D6352]'
              }`}
            >
              6 Thành Phố ({unlockedSet.size}/6)
            </button>
            <button
              type="button"
              onClick={() => setBranchTab('achievements')}
              className={`py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[11px] font-black ${
                branchTab === 'achievements' ? 'bg-[#FFE082] text-[#4A3525]' : 'bg-[#FFF8F0] text-[#7D6352]'
              }`}
            >
              Thành Tựu ({ACHIEVEMENTS.filter((a) => state.achievements?.[a.id] || a.check(state)).length}/{ACHIEVEMENTS.length})
            </button>
          </div>

          {branchTab === 'branches' ? (
            <div className="space-y-2">
              {BRANCHES.map((br) => {
                const isCurrent = (state.branchIndex || 0) === br.index;
                const isUnlocked = unlockedSet.has(br.index);
                const isNext = br.index === maxUnlocked + 1;
                const reqCash = getBranchReqCash(br, state);
                const canUnlock = isNext && stars >= br.reqStars && state.cash >= reqCash;
                const snap = isCurrent ? state : state.branchesData?.[br.index];
                const openStalls = snap
                  ? DEPARTMENTS.filter((d) => snap.zones?.[d.zone] && (snap.departments?.[d.id]?.level || 0) >= 1).length
                  : 0;
                const brRating = isCurrent
                  ? Number(state.phone?.rating ?? 3.0)
                  : Number(snap?.rating ?? 3.0);
                const brIncome = empireIncome?.byBranch?.[br.index] || 0;

                return (
                  <div
                    key={br.index}
                    className={`p-2.5 rounded-2xl border-2 border-[#4A3525] space-y-1 ${
                      isCurrent ? 'bg-[#FFF3D6]' : isUnlocked ? 'bg-[#EEF9F2]' : 'bg-[#FFF8F0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11.5px] font-black text-[#4A3525] flex items-center gap-1 min-w-0">
                        <Building2 className="w-3.5 h-3.5 shrink-0" style={{ color: br.roofColor }} />
                        <span className="truncate">{br.index + 1}. {br.name}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFE082] border border-[#4A3525] text-[9px] font-black text-[#4A3525] shrink-0">
                        Thu x{formatMoney(br.multiplier)} • Sàn x{formatMoney(br.costFloorMult)}
                      </span>
                    </div>
                    <p className="text-[9.5px] font-bold text-[#7D6352]">{br.desc}</p>

                    {isUnlocked ? (() => {
                      const invSum = getBranchInventorySummary(
                        snap?.departments,
                        snap?.zones,
                        snap?.inventory,
                        snap?.warehouseLv || 1
                      );
                      return (
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-[9.5px] font-extrabold text-[#2F7D4E] tabular-nums">
                            +{formatMoney(brIncome)}/p{!isCurrent ? ' (60% nền)' : ''} • {brRating.toFixed(1)}★ • {openStalls}/12 quầy
                          </div>
                          {isCurrent ? (
                            <span className="px-2.5 py-1 rounded-xl bg-[#FFE066] border-[1.5px] border-[#4A3525] text-[9.5px] font-black text-[#4A3525] shrink-0">
                              Đang Quản Lý
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onSwitchBranch && onSwitchBranch(br.index)}
                              className="tactile-btn px-3 py-1 rounded-xl bg-[#38BDF8] border-[1.5px] border-[#4A3525] text-[10px] font-black text-[#FFFDF9] shrink-0"
                            >
                              Chuyển Tới
                            </button>
                          )}
                        </div>
                        <div
                          className={`text-[9px] font-black ${
                            invSum.outOfStockIds.length > 0
                              ? 'text-[#DC2626]'
                              : invSum.lowStockIds.length > 0
                              ? 'text-[#D97706]'
                              : 'text-[#15803D]'
                          }`}
                        >
                          {invSum.outOfStockIds.length > 0
                            ? `Cảnh báo kho: ${invSum.outOfStockIds.length} quầy hết hàng!`
                            : invSum.lowStockIds.length > 0
                            ? `Kho Lv.${snap?.warehouseLv || 1}: ${invSum.lowStockIds.length} quầy sắp hết hàng`
                            : `Kho Lv.${snap?.warehouseLv || 1}: Ổn định`}
                        </div>
                      </div>
                      );
                    })() : (
                      <div className="space-y-1 pt-0.5">
                        <div className="text-[9px] font-extrabold text-[#B45309]">
                          Mặt bằng giá sàn: x{formatMoney(br.costFloorMult)} • Giữ nguyên tiền hiện có
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[9.5px] font-extrabold text-[#4A3525] tabular-nums">
                            Cần: ★ {br.reqStars} • Phí ${formatMoney(reqCash)}
                          </span>
                          <button
                            type="button"
                            disabled={!canUnlock}
                            onClick={() => onMoveBranch(br)}
                            className={`tactile-btn px-3 py-1 rounded-xl border-[1.5px] border-[#4A3525] text-[10px] font-black shrink-0 ${
                              canUnlock
                                ? 'bg-[#63C784] text-[#FFFDF9]'
                                : 'bg-[#E5DDD4] text-[#7D6352] opacity-65'
                            }`}
                          >
                            Mở Chi Nhánh Mới
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1.5">
              {ACHIEVEMENTS.map((a) => {
                const done = Boolean(state.achievements?.[a.id] || a.check(state));
                return (
                  <div
                    key={a.id}
                    className={`p-2 rounded-xl border-[1.5px] border-[#4A3525] flex items-center justify-between gap-2 ${
                      done ? 'bg-[#E6F7EC]' : 'bg-[#FFF8F0] opacity-75'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-[#4A3525] flex items-center gap-1">
                        <Award className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-[#4F9A6D]' : 'text-[#94A3B8]'}`} />
                        <span className="truncate">{a.name}</span>
                      </div>
                      <p className="text-[9.5px] font-bold text-[#7D6352]">{a.desc}</p>
                    </div>
                    <span className="text-[9.5px] font-black text-[#4F9A6D] shrink-0">
                      {done ? 'ĐẠT!' : 'Chưa'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </FloatingCard>
    );
  }

  // -----------------------------------------------------------------------
  // TAB 6: CO-OP HUB & QUỸ NHÀ CHUNG (2 Tab con: Hợp Lực & Đổi Xu | Tiếp Tế & Pate Bếp)
  // -----------------------------------------------------------------------
  const today = getTodayStr();
  const dailyEx =
    state.dailyExchange?.date === today
      ? state.dailyExchange
      : { date: today, xuClaimed: 0, fridgeClaims: 0 };
  const xuCap = getBranchDailyXuCap(state.branchIndex || 0);
  const fridgeCap = getBranchDailyFridgeCap(state.branchIndex || 0);
  const coop = state.coopOrder || { title: 'Cùng phục vụ khách', progress: 0, target: 180, rewardXu: 30, claimed: false };
  const coopReady = !coop.claimed && coop.progress >= coop.target;

  const supply = state.coopSupply || {};
  const pateStand = supply.pateStand || { jars: 0, premiumJars: 0, totalSold: 0, dailyCoins: { date: today, earned: 0 } };
  const pateDailyCoins =
    pateStand.dailyCoins?.date === today
      ? pateStand.dailyCoins?.earned || 0
      : pateStand.dailyCoinsEarned || 0;
  const activeDrop = supply.partnerDrop || null;
  const hasUnclaimedForMe =
    activeDrop &&
    !activeDrop.claimed &&
    (activeDrop.fromRole !== playerRole || activeDrop.fromRole === 'preview');
  const hasUnclaimedSentByMe =
    activeDrop && !activeDrop.claimed && activeDrop.fromRole === playerRole;
  const sentToday = supply.sendHistory?.date === today ? supply.sendHistory?.count || 0 : 0;
  const lastSentAt = Number(supply.sendHistory?.lastSentAt || 0);
  const cdRemainMs = Math.max(0, PARTNER_DROP_COOLDOWN_MS - (nowTs - lastSentAt));
  const cdRemainMin = Math.ceil(cdRemainMs / 60000);
  const sendCost = getPartnerDropSendCost(sentToday, incomePerMin);
  const canSendDrop =
    !hasUnclaimedSentByMe &&
    sentToday < MAX_DAILY_PARTNER_DROPS &&
    cdRemainMs <= 0 &&
    state.cash >= sendCost;
  const partnerBuff = supply.partnerBuff;
  const partnerBuffLeftSec =
    partnerBuff && partnerBuff.expiresAt > nowTs
      ? Math.ceil((partnerBuff.expiresAt - nowTs) / 1000)
      : 0;

  return (
    <FloatingCard
      title="Nhà Chung Co-op & Tiếp Tế"
      subtitle={`Ngân quỹ phòng: ${roomData?.coins ?? 0} Xu • Đóng góp: P1 (${state.contributions?.player1 || 0}) | P2 (${state.contributions?.player2 || 0})`}
      accent="#88C9A1"
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {/* 2 Tab con gọn gàng không tăng số nút đáy */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setCoopSubTab('hub')}
            className={`py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[11px] font-black transition-colors ${
              coopSubTab === 'hub' ? 'bg-[#FFE082] text-[#4A3525]' : 'bg-[#FFF8F0] text-[#7D6352]'
            }`}
          >
            Hợp Lực & Đổi Xu
          </button>
          <button
            type="button"
            onClick={() => setCoopSubTab('supply')}
            className={`py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[11px] font-black transition-colors relative ${
              coopSubTab === 'supply' ? 'bg-[#FFB7C5] text-[#4A3525]' : 'bg-[#FFF8F0] text-[#7D6352]'
            }`}
          >
            Tiếp Tế & Pate Bếp
            {hasUnclaimedForMe && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#EF4444] border border-[#FFFDF9]" />
            )}
          </button>
        </div>

        {coopSubTab === 'supply' ? (
          <div className="space-y-2.5">
            {/* Banner quà đối tác đang chờ mở trước cổng */}
            {hasUnclaimedForMe && (
              <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#FFD6E0] to-[#FFF3D6] border-[1.8px] border-[#4A3525] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-black text-[#4A3525]">
                    Có Hộp Quà Tiếp Tế trước cổng!
                  </div>
                  <p className="text-[10px] font-bold text-[#7D6352] truncate">
                    Từ {activeDrop.fromName || 'Đối tác'}: "{activeDrop.message}"
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenPartnerDropModal) onOpenPartnerDropModal();
                  }}
                  className="tactile-btn px-3 py-1.5 rounded-xl bg-[#FF8FA3] border-[1.6px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525] shrink-0"
                >
                  Mở Quà!
                </button>
              </div>
            )}

            {/* Buff tiếp tế cặp đôi đang hoạt động */}
            {partnerBuffLeftSec > 0 && (
              <div className="px-2.5 py-1.5 rounded-xl bg-[#E6F7EC] border-[1.5px] border-[#4A3525] flex items-center justify-between text-[10.5px] font-black text-[#2F7D4E]">
                <span className="truncate">
                  Đang hưởng buff: {partnerBuff.label || 'Tiếp Tế Cặp Đôi'}
                </span>
                <span className="tabular-nums shrink-0">
                  {Math.floor(partnerBuffLeftSec / 60)}:{String(partnerBuffLeftSec % 60).padStart(2, '0')}
                </span>
              </div>
            )}

            {/* 1. QUẦY KÝ GỬI PATE NHÀ LÀM ĐỘC QUYỀN (BẾP <-> SIÊU THỊ) */}
            <div className="p-2.5 rounded-2xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#FFE082] border-[1.5px] border-[#4A3525] flex items-center justify-center shrink-0">
                    <PateJarSVG premium={pateStand.premiumJars > 0} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-[#4A3525] truncate">
                      Quầy Ký Gửi Pate Nhà Làm (x15)
                    </div>
                    <div className="text-[9.5px] font-bold text-[#7D6352]">
                      Trên kệ: {pateStand.jars}/{MAX_PATE_JARS} hũ ({pateStand.premiumJars} hũ 3★) • {pateDailyCoins}/{DAILY_PATE_COIN_CAP} Xu
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {onJumpToPateStand && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToPateStand();
                    }}
                    className="tactile-btn py-1.5 rounded-xl bg-[#E0F2FE] border-[1.5px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525]"
                  >
                    Xem Quầy Trên Map
                  </button>
                )}
                {onExitToKitchen && (
                  <button
                    type="button"
                    onClick={onExitToKitchen}
                    className="tactile-btn py-1.5 rounded-xl bg-[#FF9B71] border-[1.5px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525]"
                  >
                    Về Nhà Bếp nấu Pate!
                  </button>
                )}
              </div>
            </div>

            {/* 2. GỬI HỘP QUÀ TIẾP TẾ CẶP ĐÔI (PARTNER DROP) */}
            <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.8px] border-[#4A3525] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-black text-[#4A3525]">
                <span>Gửi Hộp Quà Tiếp Tế Cặp Đôi</span>
                <span className="px-2 py-0.5 rounded-full bg-[#FFE8F0] border border-[#4A3525] text-[9.5px] tabular-nums">
                  {sentToday}/{MAX_DAILY_PARTNER_DROPS} lượt/ngày
                </span>
              </div>

              {/* 3 Gói quà 2D */}
              <div className="grid grid-cols-3 gap-1.5">
                {PARTNER_DROP_PACKS.map((pk) => {
                  const selected = selectedPackId === pk.id;
                  return (
                    <button
                      key={pk.id}
                      type="button"
                      onClick={() => setSelectedPackId(pk.id)}
                      className={`p-1.5 rounded-xl border-[1.6px] border-[#4A3525] flex flex-col items-center text-center transition-all ${
                        selected ? 'bg-[#FFE082] -translate-y-0.5 shadow-sm' : 'bg-[#FFFDF9]'
                      }`}
                    >
                      <DropPackSVG packId={pk.id} className="w-8 h-8" />
                      <span className="text-[9.5px] font-black text-[#4A3525] leading-tight mt-0.5 line-clamp-1">
                        {pk.name}
                      </span>
                      <span className="text-[8.5px] font-bold text-[#7D6352] leading-tight mt-0.5 line-clamp-2">
                        {pk.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 4 Lời nhắn nhanh */}
              <div className="flex flex-wrap gap-1">
                {QUICK_DROP_MESSAGES.map((msg) => (
                  <button
                    key={msg}
                    type="button"
                    onClick={() => setDropMsg(msg)}
                    className={`px-2 py-0.5 rounded-full border border-[#4A3525] text-[9px] font-extrabold transition-colors ${
                      dropMsg === msg ? 'bg-[#FFB7C5] text-[#4A3525]' : 'bg-[#FFFDF9] text-[#7D6352]'
                    }`}
                  >
                    {msg}
                  </button>
                ))}
              </div>

              {/* Ô nhập lời nhắn riêng (<= 60 ký tự) */}
              <input
                type="text"
                maxLength={60}
                value={dropMsg}
                onChange={(e) => setDropMsg(e.target.value)}
                placeholder="Viết lời nhắn gửi đối tác (tối đa 60 ký tự)..."
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#4A3525] text-[11px] font-bold text-[#4A3525] placeholder:text-[#A08B7A] focus:outline-none"
              />

              {/* Nút Gửi Hộp Quà */}
              <button
                type="button"
                disabled={!canSendDrop}
                onClick={() => {
                  if (onSendPartnerDrop) {
                    onSendPartnerDrop(selectedPackId, dropMsg);
                  }
                }}
                className={`tactile-btn w-full py-2 rounded-xl border-[1.8px] border-[#4A3525] text-[11px] font-black ${
                  canSendDrop
                    ? 'bg-gradient-to-r from-[#FF8FA3] to-[#FFB7C5] text-[#4A3525]'
                    : 'bg-[#E5DDD4] text-[#7D6352] opacity-70'
                }`}
              >
                {hasUnclaimedSentByMe
                  ? 'Hộp quà trước của bạn đang chờ đối tác mở!'
                  : sentToday >= MAX_DAILY_PARTNER_DROPS
                  ? 'Đã gửi đủ 3 hộp quà hôm nay!'
                  : cdRemainMs > 0
                  ? `Hồi chiêu gửi quà còn ${cdRemainMin} phút`
                  : sendCost === 0
                  ? 'Gửi Hộp Quà Tiếp Tế (MIỄN PHÍ lượt 1!)'
                  : `Gửi Hộp Quà Tiếp Tế ($${formatMoney(sendCost)})`}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
        {/* Banner Hội Chợ Cuối Tuần 48h (luôn vào xem lịch & tủ 3 Nội Thất Giới Hạn bất kỳ lúc nào) */}
        {fairSchedule && onOpenWeekendFair && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenWeekendFair();
            }}
            style={{ backgroundColor: fairSchedule.theme?.bgSoft || '#FFF1F2' }}
            className="w-full p-2 rounded-2xl border-[1.8px] border-[#4A3525] flex items-center justify-between gap-2 text-left active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#4A3525] flex items-center justify-center shrink-0">
                <FairThemeIconSVG themeId={fairSchedule.theme?.id} className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-black text-[#4A3525] truncate">
                  {fairSchedule.isActive
                    ? `${fairSchedule.theme?.name} Đang Mở!`
                    : `Hội Chợ Cuối Tuần (${fairSchedule.theme?.shortName})`}
                </div>
                <div className="text-[9.5px] font-bold text-[#7D6352] tabular-nums">
                  {fairSchedule.isActive
                    ? `Còn ${formatFairCountdown(fairSchedule.remainMs)} • Xem 10 mốc quà!`
                    : `Mở sau ${formatFairCountdown(fairSchedule.remainMs)} • Xem Tủ Nội Thất`}
                </div>
              </div>
            </div>
            <span className="px-2 py-1 rounded-xl bg-[#FFE066] border border-[#4A3525] text-[9.5px] font-black text-[#4A3525] shrink-0">
              Mở
            </span>
          </button>
        )}

        {/* Đơn Hàng Hợp Lực Hàng Ngày (Daily Co-op Mega Order) */}
        <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#FFF3D6] to-[#FFE8F0] border-[1.8px] border-[#4A3525] space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-black text-[#4A3525]">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#E85D75]" />
              Đơn Hợp Lực Hàng Ngày
            </span>
            <span className="text-[10px] text-[#E87A4D] tabular-nums">
              {Math.min(coop.progress, coop.target)}/{coop.target}
            </span>
          </div>
          <p className="text-[10px] font-bold text-[#7D6352]">{coop.title}</p>
          <div className="w-full h-2 rounded-full bg-[#4A3525]/15 overflow-hidden">
            <div
              className="h-full bg-[#FF9B71] transition-all"
              style={{ width: `${Math.min(100, Math.round((coop.progress / Math.max(1, coop.target)) * 100))}%` }}
            />
          </div>
          <button
            type="button"
            disabled={!coopReady}
            onClick={onClaimCoopOrder}
            className={`tactile-btn w-full py-1.5 rounded-xl border-[1.5px] border-[#4A3525] text-[10.5px] font-black ${
              coop.claimed
                ? 'bg-[#88C9A1] text-[#4A3525]'
                : coopReady
                ? 'bg-[#FFE066] text-[#4A3525] animate-pulse'
                : 'bg-[#FFFDF9] text-[#7D6352] opacity-75'
            }`}
          >
            {coop.claimed
              ? 'Đã nhận thưởng hôm nay (+30 Xu & 2 Nguyên liệu hiếm)!'
              : coopReady
              ? 'NHẬN THƯỞNG +30 XU & 2 NGUYÊN LIỆU HIẾM!'
              : 'Thưởng chung: +30 Xu + 1 Cá Hồi + 1 Tôm Sú'}
          </button>
        </div>

        {/* Rút lãi thành Xu Nhà Chung */}
        <div className="p-2.5 rounded-2xl bg-[#FFF8F0] border-[1.6px] border-[#4A3525] space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-black text-[#4A3525]">
            <span className="flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-[#E87A4D]" />
              Rút Lãi Về Xu Phòng
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#FFE082] border border-[#4A3525] text-[9.5px] tabular-nums">
              {dailyEx.xuClaimed}/{xuCap} Xu/ngày
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {XU_EXCHANGE_TIERS.map((t) => {
              const scaledCost = getScaledVaultCost(t.cost, state.branchIndex || 0);
              const disabled = dailyEx.xuClaimed >= xuCap || state.cash < scaledCost;
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onExchangeXu(t)}
                  className={`tactile-btn py-1.5 rounded-xl border-[1.5px] border-[#4A3525] flex flex-col items-center ${
                    disabled ? 'bg-[#E5DDD4] opacity-60' : 'bg-[#FFE082]'
                  }`}
                >
                  <span className="text-[11px] font-black text-[#4A3525]">{t.label}</span>
                  <span className="text-[9.5px] font-extrabold text-[#7D6352] tabular-nums">
                    ${formatMoney(scaledCost)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Trích hàng tươi gửi thẳng vào Tủ Lạnh Nhà Bếp */}
        <div className="p-2.5 rounded-2xl bg-[#EEF9F2] border-[1.6px] border-[#4A3525] space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-black text-[#4A3525]">
            <span className="flex items-center gap-1">
              <Refrigerator className="w-3.5 h-3.5 text-[#5EA87A]" />
              Gửi Nguyên Liệu Về Tủ Lạnh Bếp
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#FFFDF9] border border-[#4A3525] text-[9.5px] tabular-nums">
              {dailyEx.fridgeClaims}/{fridgeCap} lượt
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {FRIDGE_PERK_ITEMS.map((ing) => {
              const scaledCost = getScaledVaultCost(ing.cost, state.branchIndex || 0);
              const disabled = dailyEx.fridgeClaims >= fridgeCap || state.cash < scaledCost;
              return (
                <button
                  key={ing.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSendToFridge(ing)}
                  className={`tactile-btn p-1.5 rounded-xl border-[1.4px] border-[#4A3525] flex flex-col items-center text-center ${
                    disabled ? 'bg-[#FFFDF9]/50 opacity-55' : 'bg-[#FFFDF9]'
                  }`}
                >
                  <CookingIconSvg id={ing.id} className="w-6 h-6" />
                  <span className="text-[9px] font-black text-[#4A3525] line-clamp-1">
                    {ing.name}
                  </span>
                  <span className="text-[9px] font-black text-[#E87A4D] tabular-nums">
                    ${formatMoney(scaledCost)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Reset riêng Siêu Thị về $35 */}
        {onResetTycoon && (
          <div className="pt-1 border-t border-[#4A3525]/15">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full py-2 rounded-xl bg-[#FFF0EE] border-[1.5px] border-[#E85D75] text-[10.5px] font-black text-[#C93B54] active:scale-95 transition-transform"
              >
                Reset Siêu Thị về $35 (Chơi lại từ đầu)
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-2 rounded-xl bg-[#EFECE6] border-[1.5px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525]"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetTycoon();
                  }}
                  className="flex-1 py-2 rounded-xl bg-[#FF5A5F] border-[1.5px] border-[#4A3525] text-[10.5px] font-black text-[#FFFDF9]"
                >
                  Xác nhận Reset!
                </button>
              </div>
            )}
          </div>
        )}
          </div>
        )}
      </div>
    </FloatingCard>
  );
}

// =========================================================================
// 6. POPUP BÁO CÁO DOANH THU NGOẠI TUYẾN
// =========================================================================
export function OfflineEarningsModal({
  offlineReport,
  petName = 'Mochi',
  canUsePetPromo,
  onClaimNormal,
  onClaimWithPetX2
}) {
  if (!offlineReport) return null;
  const mins = Math.max(1, Math.floor((offlineReport.elapsedSec || 0) / 60));
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#4A3525]/55 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[340px] p-5 rounded-[28px] bg-[#FFF8F0] border-[2.6px] border-[#4A3525] shadow-2xl text-center space-y-3"
      >
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FFE082] border-2 border-[#4A3525] flex items-center justify-center">
          <Clock className="w-7 h-7 text-[#4A3525]" />
        </div>
        <h3 className="text-base font-black text-[#4A3525]">
          Báo Cáo Doanh Thu Vắng Mặt
        </h3>
        <p className="text-xs font-bold text-[#7D6352] leading-snug">
          Siêu thị đã tự vận hành <strong>{mins} phút</strong> (trần {offlineReport.maxHours}h • hiệu suất {offlineReport.effPct || 45}%):
        </p>
        <div className="py-2.5 px-4 rounded-2xl bg-[#E6F7EC] border-2 border-[#4A3525] text-2xl font-black text-[#4F9A6D] tabular-nums">
          +${formatMoney(offlineReport.earned)}
        </div>
        <div className="space-y-2 pt-1">
          {canUsePetPromo && (
            <button
              type="button"
              onClick={onClaimWithPetX2}
              className="tactile-btn w-full py-2.5 rounded-2xl bg-[#FFE066] border-2 border-[#4A3525] text-xs font-black text-[#4A3525] flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-[#E87A4D]" />
              <span>Nhờ {petName} quảng bá x2 (+${formatMoney(offlineReport.earned * 2)})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClaimNormal}
            className="tactile-btn w-full py-2.5 rounded-2xl bg-[#63C784] border-2 border-[#4A3525] text-xs font-black text-[#FFFDF9]"
          >
            Nhận +${formatMoney(offlineReport.earned)}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
