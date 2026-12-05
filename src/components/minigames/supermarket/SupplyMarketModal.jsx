// Giao diện Tab "Chợ Đầu Mối & Kho" (tích hợp trong nút đáy thứ 4 Giao Hàng — 100% 2D Vector, 375px safe)
import React, { useState, useEffect } from 'react';
import { Clock, ArrowUpCircle, Zap, AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react';
import {
  BRANCHES,
  DEPARTMENTS,
  getBranchCostFloor,
  getDeptStarInfo,
  formatMoney
} from './tycoonConfig';
import {
  WHOLESALE_SUPPLIERS,
  MAX_WAREHOUSE_LEVEL,
  AUTO_RESTOCK_UNLOCK_LV,
  FLASH_BROKER_MAX_PER_CYCLE,
  getWarehouseCapacity,
  getWarehouseUpgradeCost,
  getDeliveryEtaSec,
  getMarketBucket,
  getMarketCycleRemainingSec,
  getDeptMarketSnapshot,
  getUnitPurchaseInfo,
  getDeptStockBreakdown,
  getSupplierById
} from './supplyMarketSystem';
import {
  SupplierLogoSvg,
  PriceSparklineSvg,
  OrganicLeafSvg,
  WarehouseCrateSvg,
  DeliveryTruckMiniSvg
} from './supplyMarket2D';

function formatCountdown(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function SupplyMarketContent({
  state,
  roomId = 'mochi',
  weatherType = 'sunny',
  previewMode = false,
  onOrderSupply,
  onOrderAllMissing,
  onUpgradeWarehouse,
  onToggleAutoRestock,
  onEmergencyRestock
}) {
  const [selectedSupplierId, setSelectedSupplierId] = useState('mochi_depot');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const branchIdx = state.branchIndex || 0;
  const branch = BRANCHES[branchIdx] || BRANCHES[0];
  const branchCostFloor = getBranchCostFloor(branchIdx);
  const warehouseLv = state.warehouseLv || 1;
  const warehouseCap = getWarehouseCapacity(warehouseLv);
  const warehouseUpgradeCost = getWarehouseUpgradeCost(warehouseLv, branchCostFloor);
  const isMaxWarehouse = warehouseLv >= MAX_WAREHOUSE_LEVEL;
  const truckSpeedLv = state.delivery?.speedLv || 1;

  const activeSupplier = getSupplierById(selectedSupplierId);
  const cycleRemSec = getMarketCycleRemainingSec(nowMs);
  const curBucket = getMarketBucket(nowMs);
  const pendingShipments = Array.isArray(state.pendingShipments) ? state.pendingShipments : [];

  const unlockedDepts = DEPARTMENTS.filter(
    (d) => state.zones?.[d.zone] && (state.departments?.[d.id]?.level || 0) > 0
  );

  // Tính tổng chi phí nút "Nhập Đầy Mọi Quầy Đang Thiếu" & kiểm tra Lưới An Toàn Chống Kẹt Nghèo
  let bulkTotalQty = 0;
  let bulkTotalCost = 0;
  let allZeroStock = unlockedDepts.length > 0;
  let cheapestFiveCost = Infinity;

  const deptRows = unlockedDepts.map((dept) => {
    const ds = state.departments[dept.id];
    const bd = getDeptStockBreakdown(state.inventory, dept.id);
    if (bd.total > 0) allZeroStock = false;

    const pendingForDept = pendingShipments.filter((sh) => sh.deptId === dept.id);
    const pendingQty = pendingForDept.reduce((acc, sh) => acc + (sh.qty || 0), 0);
    const soonestEta =
      pendingForDept.length > 0
        ? Math.max(
            1,
            Math.ceil(
              (Math.min(...pendingForDept.map((sh) => sh.arrivesAt)) - nowMs) / 1000
            )
          )
        : 0;

    const marketSnap = getDeptMarketSnapshot(roomId, dept.id, {
      now: nowMs,
      weatherType,
      previewMode
    });
    const { starMult } = getDeptStarInfo(ds.level);
    const priceInfo = getUnitPurchaseInfo(dept, ds, {
      branchMult: branch.multiplier || 1,
      starMult,
      supplierId: selectedSupplierId,
      marketSnap
    });

    const budgetPriceInfo = getUnitPurchaseInfo(dept, ds, {
      branchMult: branch.multiplier || 1,
      starMult,
      supplierId: 'budget_market',
      marketSnap
    });
    if (budgetPriceInfo.unitCost * 5 < cheapestFiveCost) {
      cheapestFiveCost = budgetPriceInfo.unitCost * 5;
    }

    const flashKey = `${curBucket}_${dept.id}`;
    const flashUsed = Number(state.flashBought?.[flashKey] || 0);
    const flashRemaining = Math.max(0, FLASH_BROKER_MAX_PER_CYCLE - flashUsed);

    const spaceLeft = Math.max(0, warehouseCap - bd.total - pendingQty);
    const fillQty =
      selectedSupplierId === 'flash_broker'
        ? Math.min(spaceLeft, flashRemaining)
        : spaceLeft;

    if (fillQty > 0) {
      bulkTotalQty += fillQty;
      bulkTotalCost += fillQty * priceInfo.unitCost;
    }

    return {
      dept,
      ds,
      bd,
      pendingQty,
      soonestEta,
      marketSnap,
      priceInfo,
      spaceLeft,
      fillQty,
      flashRemaining
    };
  });

  const isEmergencyEligible =
    allZeroStock && pendingShipments.length === 0 && (state.cash || 0) < cheapestFiveCost;

  return (
    <div className="space-y-2.5">
      {/* 1. THANH TRẠNG THÁI KHO CHI NHÁNH & ĐỒNG HỒ ĐỔI GIÁ 5 PHÚT */}
      <div className="p-2.5 rounded-2xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <WarehouseCrateSvg className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-black text-[#4A3525] truncate">
                CN{branchIdx + 1} — {branch.name}
              </div>
              <div className="text-[9.5px] font-bold text-[#7D6352] tabular-nums">
                Kho Lv.{warehouseLv}/{MAX_WAREHOUSE_LEVEL} • Tối đa {warehouseCap}/quầy
              </div>
            </div>
          </div>

          <div className="px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#4A3525]/60 text-[9.5px] font-black text-[#92400E] flex items-center gap-1 tabular-nums shrink-0">
            <Clock className="w-3 h-3" />
            <span>{formatCountdown(cycleRemSec)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            disabled={isMaxWarehouse || (state.cash || 0) < warehouseUpgradeCost}
            onClick={onUpgradeWarehouse}
            className={`tactile-btn flex-1 py-1.5 px-2 rounded-xl border-[1.6px] border-[#4A3525] text-[10px] font-black flex items-center justify-center gap-1 ${
              isMaxWarehouse
                ? 'bg-[#E5E7EB] text-[#6B7280] cursor-not-allowed'
                : (state.cash || 0) >= warehouseUpgradeCost
                ? 'bg-[#FFE082] text-[#4A3525]'
                : 'bg-[#E6DCCF] text-[#7D6352] opacity-70 cursor-not-allowed'
            }`}
          >
            <ArrowUpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isMaxWarehouse
                ? 'Kho Đã Tối Đa (420)'
                : `Nâng Kho Lv.${warehouseLv + 1} ($${formatMoney(warehouseUpgradeCost)})`}
            </span>
          </button>

          <button
            type="button"
            disabled={warehouseLv < AUTO_RESTOCK_UNLOCK_LV}
            onClick={onToggleAutoRestock}
            title={
              warehouseLv < AUTO_RESTOCK_UNLOCK_LV
                ? `Mở khóa ở Kho Lv.${AUTO_RESTOCK_UNLOCK_LV}`
                : 'Tự nhập từ Tổng Kho (+18% phí tiện lợi) khi quầy < 15%'
            }
            className={`px-2 py-1.5 rounded-xl border-[1.6px] border-[#4A3525] text-[9.5px] font-black shrink-0 ${
              warehouseLv < AUTO_RESTOCK_UNLOCK_LV
                ? 'bg-[#E6DCCF] text-[#7D6352] opacity-60 cursor-not-allowed'
                : state.autoRestockEnabled
                ? 'bg-[#88C9A1] text-[#4A3525]'
                : 'bg-[#FFFDF9] text-[#4A3525]'
            }`}
          >
            {warehouseLv < AUTO_RESTOCK_UNLOCK_LV
              ? `Tự Nhập (Lv.${AUTO_RESTOCK_UNLOCK_LV})`
              : state.autoRestockEnabled
              ? 'Tự Nhập: BẬT'
              : 'Tự Nhập: TẮT'}
          </button>
        </div>
      </div>

      {/* LƯỚI AN TOÀN CHỐNG KẸT NGHÈO (EMERGENCY CREDIT RESTOCK) */}
      {isEmergencyEligible && (
        <button
          type="button"
          onClick={onEmergencyRestock}
          className="tactile-btn w-full py-2 px-3 rounded-2xl bg-[#34D399] border-[2px] border-[#4A3525] text-[#064E3B] text-[11px] font-black flex items-center justify-center gap-1.5 shadow-sm animate-pulse"
        >
          <Zap className="w-4 h-4 shrink-0" />
          <span>Nhập Chịu Khởi Động (+10 món Tiệm Bánh — Miễn Phí)</span>
        </button>
      )}

      {/* 2. DẢI CHỌN 4 ĐẠI LÝ CUNG CẤP (4 THẺ NGANG 2D SVG) */}
      <div className="space-y-1">
        <div className="grid grid-cols-4 gap-1">
          {WHOLESALE_SUPPLIERS.map((sup) => {
            const active = sup.id === selectedSupplierId;
            const eta = getDeliveryEtaSec(sup, truckSpeedLv);
            return (
              <button
                key={sup.id}
                type="button"
                onClick={() => setSelectedSupplierId(sup.id)}
                className={`p-1.5 rounded-xl border-[1.8px] flex flex-col items-center text-center transition-all ${
                  active
                    ? 'bg-[#FFF3C4] border-[#4A3525] ring-2 ring-[#F59E0B]/70 scale-[1.02]'
                    : 'bg-[#FFFDF9] border-[#4A3525]/45 opacity-85'
                }`}
              >
                <SupplierLogoSvg supplierId={sup.id} className="w-7 h-7" />
                <span className="text-[9px] font-black text-[#4A3525] leading-tight mt-0.5 truncate w-full">
                  {sup.shortName}
                </span>
                <span className="text-[8px] font-extrabold text-[#7D6352] tabular-nums">
                  {eta}s
                </span>
              </button>
            );
          })}
        </div>
        <div className="px-2 py-1 rounded-xl bg-[#FFF0DE] border border-[#4A3525]/35 text-[9.5px] font-bold text-[#5C4433] flex items-center justify-between gap-2">
          <span className="leading-snug">{activeSupplier.desc}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-[#FFFDF9] border border-[#4A3525]/40 text-[8.5px] font-black text-[#4A3525] whitespace-nowrap shrink-0">
            {activeSupplier.badge}
          </span>
        </div>
      </div>

      {/* 3. NÚT NHẬP NHANH TOÀN CHI NHÁNH (1 CHẠM) */}
      {bulkTotalQty > 0 && (
        <button
          type="button"
          disabled={(state.cash || 0) < bulkTotalCost}
          onClick={() => onOrderAllMissing(selectedSupplierId)}
          className={`tactile-btn w-full py-2 px-3 rounded-2xl border-[2px] border-[#4A3525] text-[11px] font-black flex items-center justify-between gap-2 ${
            (state.cash || 0) >= bulkTotalCost
              ? 'bg-[#FF9B71] text-[#4A3525]'
              : 'bg-[#E6DCCF] text-[#7D6352] opacity-65 cursor-not-allowed'
          }`}
        >
          <span>Nhập Đầy Mọi Quầy Thiếu (+{bulkTotalQty} món)</span>
          <span className="px-2 py-0.5 rounded-full bg-[#FFFDF9] border border-[#4A3525] text-[10px] tabular-nums">
            ${formatMoney(bulkTotalCost)}
          </span>
        </button>
      )}

      {/* 4. DANH SÁCH CÁC GIAN HÀNG ĐÃ MỞ + SPARKLINE + 3 NÚT MUA NHANH */}
      <div className="space-y-2">
        {deptRows.map(
          ({
            dept,
            bd,
            pendingQty,
            soonestEta,
            marketSnap,
            priceInfo,
            spaceLeft,
            fillQty,
            flashRemaining
          }) => {
            const stockPct = Math.min(100, Math.round((bd.total / Math.max(1, warehouseCap)) * 100));
            const isOos = bd.total <= 0;
            const isLow = !isOos && stockPct < 15;
            const buy10Qty = Math.min(
              10,
              spaceLeft,
              selectedSupplierId === 'flash_broker' ? flashRemaining : 10
            );
            const buy30Qty = Math.min(
              30,
              spaceLeft,
              selectedSupplierId === 'flash_broker' ? flashRemaining : 30
            );
            const cost10 = buy10Qty * priceInfo.unitCost;
            const cost30 = buy30Qty * priceInfo.unitCost;
            const costFill = fillQty * priceInfo.unitCost;

            return (
              <div
                key={dept.id}
                className={`p-2 rounded-2xl border-[1.8px] space-y-1.5 ${
                  isOos
                    ? 'bg-[#FEF2F2] border-[#DC2626]'
                    : isLow
                    ? 'bg-[#FFFBEB] border-[#D97706]'
                    : 'bg-[#FFFDF9] border-[#4A3525]/80'
                }`}
              >
                {/* Hàng trên: Tên quầy + Tồn kho + Sparkline + Huy hiệu giá */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] font-black text-[#4A3525] truncate">
                        {dept.name}
                      </span>
                      {bd.premiumStock > 0 && (
                        <span
                          title={`Có ${bd.premiumStock} món Hữu Cơ (+35% doanh thu)`}
                          className="inline-flex items-center"
                        >
                          <OrganicLeafSvg className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {isOos && (
                        <span className="px-1.5 py-[1px] rounded-full bg-[#EF4444] text-white text-[8px] font-black">
                          HẾT HÀNG
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="w-16 h-1.5 rounded-full bg-[#4A3525]/15 overflow-hidden border border-[#4A3525]/30">
                        <div
                          style={{ width: `${stockPct}%` }}
                          className={`h-full ${
                            stockPct > 40
                              ? 'bg-[#22C55E]'
                              : stockPct >= 15
                              ? 'bg-[#F59E0B]'
                              : 'bg-[#EF4444]'
                          }`}
                        />
                      </div>
                      <span className="text-[9.5px] font-black text-[#4A3525] tabular-nums">
                        {bd.total}/{warehouseCap}
                      </span>
                      {pendingQty > 0 && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full bg-[#DBEAFE] text-[#1D4ED8] text-[8.5px] font-black tabular-nums">
                          <DeliveryTruckMiniSvg className="w-3 h-2.5" />+{pendingQty} ({soonestEta}s)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Sparkline 6 chu kỳ + Badge trạng thái giá */}
                  <div className="flex flex-col items-end shrink-0">
                    <PriceSparklineSvg
                      history={marketSnap.history}
                      status={marketSnap.status}
                      className="w-16 h-5"
                    />
                    <span
                      className={`mt-0.5 px-1.5 py-[1px] rounded-full text-[8px] font-black flex items-center gap-0.5 tabular-nums ${
                        marketSnap.status === 'bottom'
                          ? 'bg-[#DCFCE7] text-[#15803D] border border-[#22C55E]'
                          : marketSnap.status === 'surge'
                          ? 'bg-[#FEE2E2] text-[#B91C1C] border border-[#EF4444]'
                          : 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/60'
                      }`}
                    >
                      {marketSnap.status === 'bottom' ? (
                        <TrendingDown className="w-2.5 h-2.5" />
                      ) : marketSnap.status === 'surge' ? (
                        <TrendingUp className="w-2.5 h-2.5" />
                      ) : null}
                      <span>
                        {marketSnap.status === 'bottom'
                          ? `GIÁ ĐÁY ${marketSnap.marketMult}x`
                          : marketSnap.status === 'surge'
                          ? `SỐT GIÁ ${marketSnap.marketMult}x`
                          : `Ổn định ${marketSnap.marketMult}x`}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Hàng giữa: Đơn giá 1 món + Biên lãi + Giới hạn Xả Kho */}
                <div className="flex items-center justify-between text-[9.5px] font-bold text-[#6E5644] tabular-nums">
                  <span>
                    Giá nhập: <strong className="text-[#4A3525]">${formatMoney(priceInfo.unitCost)}</strong>/món •{' '}
                    <span className="text-[#15803D] font-black">Lãi ~{priceInfo.marginPct}%</span>
                  </span>
                  {selectedSupplierId === 'flash_broker' && (
                    <span className="text-[8.5px] font-black text-[#C2410C]">
                      Xả Kho còn: {flashRemaining}/{FLASH_BROKER_MAX_PER_CYCLE}
                    </span>
                  )}
                </div>

                {/* Hàng dưới: 3 nút mua nhanh (+10 | +30 | Đầy Kho) */}
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    disabled={buy10Qty <= 0 || (state.cash || 0) < cost10}
                    onClick={() => onOrderSupply(dept.id, selectedSupplierId, buy10Qty)}
                    className={`py-1 px-1 rounded-xl border-[1.5px] border-[#4A3525] text-[9.5px] font-black tabular-nums ${
                      buy10Qty > 0 && (state.cash || 0) >= cost10
                        ? 'bg-[#FFF8E7] text-[#4A3525] active:scale-95'
                        : 'bg-[#E6DCCF] text-[#7D6352] opacity-55 cursor-not-allowed'
                    }`}
                  >
                    +{buy10Qty || 10} (${formatMoney(cost10 || priceInfo.unitCost * 10)})
                  </button>
                  <button
                    type="button"
                    disabled={buy30Qty <= 0 || (state.cash || 0) < cost30}
                    onClick={() => onOrderSupply(dept.id, selectedSupplierId, buy30Qty)}
                    className={`py-1 px-1 rounded-xl border-[1.5px] border-[#4A3525] text-[9.5px] font-black tabular-nums ${
                      buy30Qty > 0 && (state.cash || 0) >= cost30
                        ? 'bg-[#FFE082] text-[#4A3525] active:scale-95'
                        : 'bg-[#E6DCCF] text-[#7D6352] opacity-55 cursor-not-allowed'
                    }`}
                  >
                    +{buy30Qty || 30} (${formatMoney(cost30 || priceInfo.unitCost * 30)})
                  </button>
                  <button
                    type="button"
                    disabled={fillQty <= 0 || (state.cash || 0) < costFill}
                    onClick={() => onOrderSupply(dept.id, selectedSupplierId, fillQty)}
                    className={`py-1 px-1 rounded-xl border-[1.5px] border-[#4A3525] text-[9.5px] font-black tabular-nums ${
                      fillQty > 0 && (state.cash || 0) >= costFill
                        ? 'bg-[#88C9A1] text-[#4A3525] active:scale-95'
                        : 'bg-[#E6DCCF] text-[#7D6352] opacity-55 cursor-not-allowed'
                    }`}
                  >
                    {fillQty > 0 ? `Đầy (+${fillQty})` : 'Đã Đầy'}
                  </button>
                </div>
              </div>
            );
          }
        )}
      </div>

      {deptRows.length === 0 && (
        <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#4A3525]/40 text-center text-xs font-bold text-[#7D6352] flex items-center justify-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-[#D97706]" />
          <span>Chưa có gian hàng nào mở tại chi nhánh này.</span>
        </div>
      )}
    </div>
  );
}
