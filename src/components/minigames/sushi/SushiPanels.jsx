import React, { useState } from 'react';
import {
  SUSHI_TABLES,
  SUSHI_DISHES,
  formatCash,
  getDishPrice,
  getDishUpgradeCost,
  getTableUpgradeCost,
  getTableTipMultiplier,
  getHireWaiterCost,
  getHireChefCost,
  getWaiterSpeedCost,
  getWaiterCleanCost,
  getKitchenSpeedCost,
  getReceptionSpeedCost,
  getReceptionQueueCost,
  getParkingSlotCost,
  getParkingRateCost,
  getCookDurationSec,
  getReceptionDurationSec,
  getWaiterCleanDurationSec,
  estimateIncomePerMinute,
  getReputationStars
} from './sushiConfig';
import {
  SUSHI_INGREDIENTS,
  FARM_PLOTS,
  getPlotGrowDurationSec,
  getPlotYieldAmount,
  getPlotYieldCost,
  getPlotSpeedCost,
  getColdStorageCap,
  getColdStorageCost,
  getHireFarmerCost,
  getFarmerSpeedCost,
  getFarmerCarryCost,
  getFarmerCarryCap
} from './sushiFarmConfig';

const INK = '#4A3525';

// Icon 2D Inline SVG cho 4 món Sushi khởi đầu (0 emoji thô!)
export function SushiDishSvg({ dishId = 'nigiri_salmon', size = 34 }) {
  return (
    <svg viewBox="0 0 40 32" width={size} height={Math.round(size * 0.8)} className="shrink-0" aria-hidden="true">
      <ellipse cx="20" cy="22" rx="16" ry="7.5" fill="#FFFDF9" stroke={INK} strokeWidth="2.1" />
      {dishId === 'maki_cucumber' ? (
        <>
          <circle cx="14" cy="17" r="6" fill="#1E293B" stroke={INK} strokeWidth="1.6" />
          <circle cx="14" cy="17" r="3.8" fill="#FFFDF9" />
          <circle cx="13" cy="17" r="1.8" fill="#22C55E" />
          <circle cx="26" cy="17" r="6" fill="#1E293B" stroke={INK} strokeWidth="1.6" />
          <circle cx="26" cy="17" r="3.8" fill="#FFFDF9" />
          <circle cx="27" cy="17" r="1.8" fill="#FACC15" />
        </>
      ) : dishId === 'sashimi_shrimp' ? (
        <>
          <ellipse cx="20" cy="18" rx="10" ry="4.5" fill="#4ADE80" />
          <path d="M10 17 Q20 9 30 17 Q20 22 10 17 Z" fill="#F97316" stroke={INK} strokeWidth="1.7" />
          <line x1="16" y1="13" x2="16" y2="19" stroke="#FFFDF9" strokeWidth="2" />
          <line x1="23" y1="13" x2="23" y2="19" stroke="#FFFDF9" strokeWidth="2" />
        </>
      ) : dishId === 'matcha_tea' ? (
        <>
          <circle cx="20" cy="15" r="8.5" fill="#78350F" stroke={INK} strokeWidth="1.8" />
          <circle cx="20" cy="14" r="6.3" fill="#84CC16" />
          <circle cx="18" cy="12.5" r="2.2" fill="#ECFCCB" />
        </>
      ) : (
        <>
          <rect x="11" y="15" width="18" height="7" rx="3" fill="#FFFDF9" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="20" cy="14" rx="11.5" ry="5" fill="#FB7185" stroke={INK} strokeWidth="1.8" />
          <line x1="15" y1="11" x2="18" y2="16.5" stroke="#FFE4E6" strokeWidth="1.8" />
          <line x1="22" y1="11" x2="25" y2="16.5" stroke="#FFE4E6" strokeWidth="1.8" />
        </>
      )}
    </svg>
  );
}

// Icon 2D Inline SVG cho 4 Nguyên Liệu Nông Trại (Gạo, Cá Tươi, Wasabi/Rau, Rong/Trà)
export function IngredientSvg({ ingredientId = 'rice', size = 18 }) {
  return (
    <svg viewBox="0 0 28 24" width={size} height={Math.round(size * 0.86)} className="shrink-0" aria-hidden="true">
      {ingredientId === 'fish' ? (
        <>
          <polygon points="20,12 26,6 26,18" fill="#F43F5E" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="11.5" cy="12" rx="9" ry="6.2" fill="#FB7185" stroke={INK} strokeWidth="1.8" />
          <circle cx="7.5" cy="11" r="1.4" fill={INK} />
        </>
      ) : ingredientId === 'veggie' ? (
        <>
          <ellipse cx="11" cy="14" rx="7" ry="5.5" fill="#22C55E" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="18" cy="11" rx="6.5" ry="5" fill="#4ADE80" stroke={INK} strokeWidth="1.8" />
          <path d="M10 14 L18 11" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : ingredientId === 'seaweed' ? (
        <>
          <rect x="4" y="4" width="20" height="16" rx="3" fill="#14532D" stroke={INK} strokeWidth="1.8" />
          <line x1="8" y1="9" x2="20" y2="9" stroke="#4ADE80" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="8" y1="15" x2="20" y2="15" stroke="#4ADE80" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="11" cy="11" rx="4.5" ry="8" transform="rotate(-16 11 11)" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="17" cy="11" rx="4.5" ry="8" transform="rotate(16 17 11)" fill="#FDE047" stroke={INK} strokeWidth="1.8" />
          <line x1="7" y1="16" x2="21" y2="16" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export default function SushiPanels({
  activePanel,
  state,
  simRef,
  onClose,
  onUnlockTable,
  onUpgradeTable,
  onUnlockDish,
  onUpgradeDish,
  onUpgradeKitchenSpeed,
  onHireWaiter,
  onUpgradeWaiterSpeed,
  onUpgradeWaiterClean,
  onHireChef,
  onUpgradeReceptionSpeed,
  onUpgradeReceptionQueue,
  onUnlockParkingSlot,
  onUpgradeParkingRate,
  onUnlockFarmPlot,
  onUpgradePlotYield,
  onUpgradePlotSpeed,
  onManualHarvestPlot,
  onUpgradeColdStorage,
  onHireFarmer,
  onUpgradeFarmerSpeed,
  onUpgradeFarmerCarry
}) {
  const [farmTab, setFarmTab] = useState('plots');
  if (!activePanel) return null;

  const titles = {
    dining: 'Phòng Ăn & Lễ Tân',
    kitchen: 'Nhà Bếp & Thực Đơn Sushi',
    farm: 'Nông Trại & Kho Lạnh',
    staff: 'Nhân Sự & Bãi Đỗ Xe',
    stats: 'Thống Kê Tiệm Sushi'
  };

  const cash = state?.cash || 0;

  return (
    <div
      className="fixed inset-0 z-[210] flex flex-col justify-end bg-[#1E140E]/45"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] mx-auto max-h-[76dvh] bg-[#FFF9F2] text-[#4A3525] rounded-t-3xl border-t-[3px] border-x-[3px] border-[#4A3525] shadow-2xl flex flex-col overflow-hidden"
        style={{
          paddingBottom: 'max(env(safe-area-inset-bottom), 14px)',
          overscrollBehavior: 'contain'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh kéo & Tiêu đề */}
        <div className="shrink-0 px-4 pt-2.5 pb-2 border-b-2 border-[#4A3525]/15 bg-[#FFEEDB] flex items-center justify-between">
          <div>
            <div className="text-sm font-black">{titles[activePanel]}</div>
            <div className="text-[11px] font-bold text-[#7A5C43]">
              Ngân quỹ: <span className="text-[#15803D] font-black">{formatCash(cash)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#4A3525] font-black text-xs shadow-[0_2px_0_#4A3525]"
          >
            ✕
          </button>
        </div>

        {/* Nội dung cuộn mượt bên trong */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5">
          {activePanel === 'dining' && (
            <>
              {/* Nâng cấp Quầy Lễ Tân */}
              <div className="p-2.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525] space-y-2">
                <div className="text-xs font-black">Quầy Lễ Tân & Hàng Chờ</div>
                <div className="grid grid-cols-2 gap-2">
                  {(() => {
                    const lv = state.reception.speedLevel;
                    const cost = getReceptionSpeedCost(lv);
                    const can = cost > 0 && cash >= cost;
                    return (
                      <button
                        type="button"
                        disabled={!can}
                        onClick={onUpgradeReceptionSpeed}
                        className={`p-2 rounded-xl border-2 text-left ${
                          can ? 'bg-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#F3E5D8] border-[#4A3525]/25 opacity-75'
                        }`}
                      >
                        <div className="text-[10px] font-black">Xếp chỗ Lv.{lv}/15</div>
                        <div className="text-[10px] text-[#7A5C43]">{getReceptionDurationSec(lv)}s/khách</div>
                        <div className="text-[11px] font-black text-[#15803D] mt-0.5">
                          {cost > 0 ? formatCash(cost) : 'MAX'}
                        </div>
                      </button>
                    );
                  })()}
                  {(() => {
                    const cap = state.reception.queueCapacity;
                    const cost = getReceptionQueueCost(cap);
                    const can = cost > 0 && cash >= cost;
                    return (
                      <button
                        type="button"
                        disabled={!can}
                        onClick={onUpgradeReceptionQueue}
                        className={`p-2 rounded-xl border-2 text-left ${
                          can ? 'bg-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#F3E5D8] border-[#4A3525]/25 opacity-75'
                        }`}
                      >
                        <div className="text-[10px] font-black">Hàng chờ ({cap}/12)</div>
                        <div className="text-[10px] text-[#7A5C43]">Đón thêm khách chờ</div>
                        <div className="text-[11px] font-black text-[#15803D] mt-0.5">
                          {cost > 0 ? formatCash(cost) : 'MAX'}
                        </div>
                      </button>
                    );
                  })()}
                </div>
              </div>

              {/* 8 Bàn Gỗ Nhật */}
              <div className="space-y-2">
                {SUSHI_TABLES.map((t, idx) => {
                  const st = state.tables[t.id] || { unlocked: false, level: 1 };
                  const upgCost = getTableUpgradeCost(idx, st.level);
                  const canBuy = !st.unlocked ? cash >= t.unlockCost : upgCost > 0 && cash >= upgCost;

                  return (
                    <div
                      key={t.id}
                      className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black">{t.name}</span>
                          {st.unlocked && (
                            <span className="px-1.5 py-0.5 rounded-md bg-[#FEF3C7] text-[10px] font-black text-[#92400E]">
                              Lv.{st.level}/50
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#7A5C43]">
                          {st.unlocked
                            ? `Hệ số tiền món & Tip: x${getTableTipMultiplier(st.level)}`
                            : `Mở thêm bàn đón khách mới (${t.seats} đệm Zabuton)`}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => (st.unlocked ? onUpgradeTable(t.id, idx) : onUnlockTable(t.id))}
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                          canBuy
                            ? st.unlocked
                              ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                              : 'bg-[#F59E0B] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        {!st.unlocked
                          ? `Mở ${formatCash(t.unlockCost)}`
                          : upgCost > 0
                          ? `Nâng ${formatCash(upgCost)}`
                          : 'MAX'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activePanel === 'kitchen' && (
            <>
              {/* Tốc độ chế biến bếp */}
              {(() => {
                const lv = state.kitchen.speedLevel;
                const cost = getKitchenSpeedCost(lv);
                const can = cost > 0 && cash >= cost;
                return (
                  <div className="p-2.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black">Tốc Độ Bếp Sushi (Lv.{lv}/20)</div>
                      <div className="text-[11px] text-[#7A5C43]">
                        Thời gian làm 1 đĩa: <b>{getCookDurationSec(lv)}s</b>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!can}
                      onClick={onUpgradeKitchenSpeed}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                        can ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                      }`}
                    >
                      {cost > 0 ? formatCash(cost) : 'MAX'}
                    </button>
                  </div>
                );
              })()}

              {/* 4 Món Sushi Khởi Đầu */}
              <div className="space-y-2">
                {SUSHI_DISHES.map((dish) => {
                  const ds = state.kitchen.dishes[dish.id] || { unlocked: false, level: 1 };
                  const price = getDishPrice(dish.id, ds.level);
                  const upgCost = getDishUpgradeCost(dish.id, ds.level);
                  const can = !ds.unlocked ? cash >= dish.unlockCost : upgCost > 0 && cash >= upgCost;

                  return (
                    <div
                      key={dish.id}
                      className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center gap-2.5"
                    >
                      <div className="w-12 h-11 rounded-xl bg-[#FFF7ED] border border-[#4A3525]/20 flex items-center justify-center">
                        <SushiDishSvg dishId={dish.id} size={36} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black truncate">{dish.name}</span>
                          {ds.unlocked && (
                            <span className="px-1.5 py-0.5 rounded-md bg-[#DCFCE7] text-[10px] font-black text-[#15803D]">
                              Lv.{ds.level} • {formatCash(price)}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#7A5C43] leading-snug">{dish.desc}</p>
                      </div>
                      <button
                        type="button"
                        disabled={!can}
                        onClick={() => (ds.unlocked ? onUpgradeDish(dish.id) : onUnlockDish(dish.id))}
                        className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                          can
                            ? ds.unlocked
                              ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                              : 'bg-[#F59E0B] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        {!ds.unlocked
                          ? `Mở ${formatCash(dish.unlockCost)}`
                          : upgCost > 0
                          ? formatCash(upgCost)
                          : 'MAX'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activePanel === 'farm' && (
            <div className="space-y-2.5">
              {/* 2 Tab: 4 Khu Khai Thác | Kho Lạnh & Nông Dân */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F3E5D8] border border-[#4A3525]/20">
                <button
                  type="button"
                  onClick={() => setFarmTab('plots')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    farmTab === 'plots' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                  }`}
                >
                  4 Khu Khai Thác
                </button>
                <button
                  type="button"
                  onClick={() => setFarmTab('storage')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    farmTab === 'storage' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                  }`}
                >
                  Kho Lạnh & Nông Dân
                </button>
              </div>

              {farmTab === 'plots' ? (
                <div className="space-y-2">
                  {FARM_PLOTS.map((p) => {
                    const ps = state.farm?.plots?.[p.id] || { unlocked: false, yieldLv: 1, speedLv: 1 };
                    const livePlot = simRef?.current?.farmPlots?.[p.id];
                    const prog = livePlot ? Math.round((livePlot.progress || 0) * 100) : 0;
                    const isReady = Boolean(livePlot?.isReady);
                    const growSec = getPlotGrowDurationSec(p.id, ps.speedLv);
                    const yieldAmt = getPlotYieldAmount(p.id, ps.yieldLv);
                    const perMin = Math.round((60 / growSec) * yieldAmt);
                    const yCost = getPlotYieldCost(p.id, ps.yieldLv);
                    const sCost = getPlotSpeedCost(p.id, ps.speedLv);

                    return (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] border border-[#4A3525]/20 flex items-center justify-center shrink-0">
                              <IngredientSvg ingredientId={p.ingredientId} size={24} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-black truncate">{p.name}</div>
                              <div className="text-[10px] text-[#7A5C43]">
                                {ps.unlocked
                                  ? `Sản lượng ${yieldAmt}/vụ • ${growSec}s (~${perMin}/phút)`
                                  : `Mở khóa để tự cung cấp nguyên liệu cho Bếp`}
                              </div>
                            </div>
                          </div>

                          {!ps.unlocked ? (
                            <button
                              type="button"
                              disabled={cash < p.unlockCost}
                              onClick={() => onUnlockFarmPlot(p.id)}
                              className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                                cash >= p.unlockCost
                                  ? 'bg-[#F59E0B] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                  : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                              }`}
                            >
                              Mở {formatCash(p.unlockCost)}
                            </button>
                          ) : isReady ? (
                            <button
                              type="button"
                              onClick={() => onManualHarvestPlot(p.id)}
                              className="shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black bg-[#22C55E] text-white border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] animate-pulse"
                            >
                              Thu Hoạch!
                            </button>
                          ) : (
                            <span className="text-[11px] font-black text-[#15803D] tabular-nums">
                              {prog}%
                            </span>
                          )}
                        </div>

                        {ps.unlocked && (
                          <>
                            <div className="h-2 rounded-full bg-[#E5D5C5] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isReady ? 'bg-[#FACC15]' : 'bg-[#22C55E]'}`}
                                style={{ width: `${isReady ? 100 : prog}%` }}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={!yCost || cash < yCost}
                                onClick={() => onUpgradePlotYield(p.id)}
                                className={`py-1.5 px-2 rounded-xl border-2 text-[10px] font-black flex items-center justify-between ${
                                  yCost && cash >= yCost
                                    ? 'bg-[#FFF8EE] border-[#4A3525] text-[#4A3525]'
                                    : 'bg-[#F3F4F6] border-[#D1D5DB] text-[#9CA3AF]'
                                }`}
                              >
                                <span>Sản lượng Lv.{ps.yieldLv}</span>
                                <span className="text-[#15803D]">{yCost ? formatCash(yCost) : 'MAX'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={!sCost || cash < sCost}
                                onClick={() => onUpgradePlotSpeed(p.id)}
                                className={`py-1.5 px-2 rounded-xl border-2 text-[10px] font-black flex items-center justify-between ${
                                  sCost && cash >= sCost
                                    ? 'bg-[#FFF8EE] border-[#4A3525] text-[#4A3525]'
                                    : 'bg-[#F3F4F6] border-[#D1D5DB] text-[#9CA3AF]'
                                }`}
                              >
                                <span>Tốc chín Lv.{ps.speedLv}</span>
                                <span className="text-[#15803D]">{sCost ? formatCash(sCost) : 'MAX'}</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Tồn kho 4 nguyên liệu trong Kho Lạnh */}
                  {(() => {
                    const stLv = state.coldStorage?.storageLv || 1;
                    const cap = getColdStorageCap(stLv);
                    const cost = getColdStorageCost(stLv);
                    const can = cost > 0 && cash >= cost;
                    return (
                      <div className="p-2.5 rounded-2xl bg-[#E0F2FE] border-2 border-[#4A3525] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-black">Kho Lạnh Bếp (Lv.{stLv}/20)</div>
                            <div className="text-[10px] text-[#0369A1] font-bold">
                              Sức chứa mỗi loại: {cap} đơn vị
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!can}
                            onClick={onUpgradeColdStorage}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                              can
                                ? 'bg-[#0284C7] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                            }`}
                          >
                            {cost > 0 ? formatCash(cost) : 'MAX'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          {SUSHI_INGREDIENTS.map((ing) => {
                            const qty = state.coldStorage?.stock?.[ing.id] ?? 0;
                            const pct = Math.min(100, Math.round((qty / cap) * 100));
                            const low = qty <= 3;
                            return (
                              <div key={ing.id} className="p-1.5 rounded-xl bg-white border border-[#4A3525]/20">
                                <div className="flex items-center justify-between text-[10px] font-black">
                                  <span className="flex items-center gap-1">
                                    <IngredientSvg ingredientId={ing.id} size={14} />
                                    {ing.short}
                                  </span>
                                  <span className={low ? 'text-[#DC2626]' : 'text-[#4A3525]'}>
                                    {qty}/{cap}
                                  </span>
                                </div>
                                <div className="mt-1 h-1.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                                  <div
                                    className={`h-full ${low ? 'bg-[#EF4444]' : 'bg-[#22C55E]'}`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Đội Nông Dân / Ngư Dân */}
                  {[
                    {
                      title: `Tuyển Nông Dân (${state.farm?.farmers?.count || 1}/5)`,
                      desc: 'Tự động gặt lúa, nhổ rau, vớt cá gánh gùi về Kho Lạnh.',
                      cost: getHireFarmerCost(state.farm?.farmers?.count || 1),
                      action: onHireFarmer
                    },
                    {
                      title: `Tốc Độ Nông Dân (Lv.${state.farm?.farmers?.speedLv || 1}/15)`,
                      desc: 'Chạy nhanh hơn giữa 4 khu nông trại và Kho Lạnh.',
                      cost: getFarmerSpeedCost(state.farm?.farmers?.speedLv || 1),
                      action: onUpgradeFarmerSpeed
                    },
                    {
                      title: `Sức Vác Gùi (Lv.${state.farm?.farmers?.carryLv || 1}/15)`,
                      desc: `Mang tối đa ${getFarmerCarryCap(state.farm?.farmers?.carryLv || 1)} nguyên liệu mỗi chuyến.`,
                      cost: getFarmerCarryCost(state.farm?.farmers?.carryLv || 1),
                      action: onUpgradeFarmerCarry
                    }
                  ].map((item) => {
                    const can = item.cost > 0 && cash >= item.cost;
                    return (
                      <div
                        key={item.title}
                        className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-black">{item.title}</div>
                          <div className="text-[10px] text-[#7A5C43]">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          disabled={!can}
                          onClick={item.action}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                            can
                              ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                              : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                          }`}
                        >
                          {item.cost > 0 ? formatCash(item.cost) : 'MAX'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activePanel === 'staff' && (
            <div className="space-y-2">
              {[
                {
                  title: `Tuyển Bồi Bàn (${state.staff.waiters}/6)`,
                  desc: 'Ghi đơn, bưng khay Sushi và dọn chồng đĩa bẩn nhanh hơn.',
                  cost: getHireWaiterCost(state.staff.waiters),
                  action: onHireWaiter
                },
                {
                  title: `Tuyển Đầu Bếp Sushi (${state.staff.chefs}/4)`,
                  desc: 'Tăng số đầu bếp thái & cuốn sushi song song tại quầy Bếp.',
                  cost: getHireChefCost(state.staff.chefs),
                  action: onHireChef
                },
                {
                  title: `Tốc Độ Chạy Bồi Bàn (Lv.${state.staff.waiterSpeedLv}/20)`,
                  desc: 'Bồi bàn di chuyển nhanh hơn giữa các bàn và Cửa Ra Đồ.',
                  cost: getWaiterSpeedCost(state.staff.waiterSpeedLv),
                  action: onUpgradeWaiterSpeed
                },
                {
                  title: `Tốc Độ Dọn Đĩa Bẩn (Lv.${state.staff.waiterCleanLv}/15)`,
                  desc: `Thời gian dọn bàn hiện tại: ${getWaiterCleanDurationSec(state.staff.waiterCleanLv)}s.`,
                  cost: getWaiterCleanCost(state.staff.waiterCleanLv),
                  action: onUpgradeWaiterClean
                },
                {
                  title: `Mở Ô Bãi Đỗ Xe (${state.parking.slots}/10 ô)`,
                  desc: 'Thêm chỗ đỗ cho xe Kei-car chở khách tới quán.',
                  cost: getParkingSlotCost(state.parking.slots),
                  action: onUnlockParkingSlot
                },
                {
                  title: `Tần Suất Xe Đến (Lv.${state.parking.rateLevel}/15)`,
                  desc: 'Xe khách và khách dạo phố tới quán liên tục hơn.',
                  cost: getParkingRateCost(state.parking.rateLevel),
                  action: onUpgradeParkingRate
                }
              ].map((item) => {
                const can = item.cost > 0 && cash >= item.cost;
                return (
                  <div
                    key={item.title}
                    className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black">{item.title}</div>
                      <div className="text-[10px] text-[#7A5C43] leading-snug">{item.desc}</div>
                    </div>
                    <button
                      type="button"
                      disabled={!can}
                      onClick={item.action}
                      className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                        can
                          ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                          : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                      }`}
                    >
                      {item.cost > 0 ? formatCash(item.cost) : 'MAX'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activePanel === 'stats' && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525]">
                  <div className="text-[10px] font-bold text-[#92400E]">Doanh thu ước tính</div>
                  <div className="text-base font-black text-[#4A3525]">
                    +{formatCash(estimateIncomePerMinute(state))}/phút
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-[#DCFCE7] border-2 border-[#4A3525]">
                  <div className="text-[10px] font-bold text-[#15803D]">Sao Danh Tiếng</div>
                  <div className="text-base font-black text-[#4A3525]">
                    ★ {getReputationStars(state)} / 5.0
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white border-2 border-[#4A3525]/25">
                  <div className="text-[10px] font-bold text-[#7A5C43]">Tổng đĩa đã phục vụ</div>
                  <div className="text-base font-black">{(state.dishesServed || 0).toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-2xl bg-white border-2 border-[#4A3525]/25">
                  <div className="text-[10px] font-bold text-[#7A5C43]">Tổng doanh thu tích lũy</div>
                  <div className="text-base font-black">{formatCash(state.totalEarned || 0)}</div>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-white border-2 border-[#4A3525]/20 text-[11px] text-[#7A5C43] leading-relaxed">
                <b>Mẹo vận hành:</b> Chạm trực tiếp vào <b>chồng đĩa bẩn</b> trên bàn ăn để dọn giúp Bồi bàn tức thì 1 chạm! Khi rời game từ 2 phút đến tối đa 2 giờ, Tiệm Sushi vẫn tự vận hành và tích lũy doanh thu ngoại tuyến.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
