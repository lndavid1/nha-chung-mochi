import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  SUSHI_TABLES,
  SUSHI_DISHES,
  getSushiPreviewParam,
  normalizeSushiState,
  formatCash,
  estimateIncomePerMinute,
  getReputationStars,
  getTableUpgradeCost,
  getDishUpgradeCost,
  getKitchenSpeedCost,
  getHireWaiterCost,
  getHireChefCost,
  getWaiterSpeedCost,
  getWaiterCleanCost,
  getReceptionSpeedCost,
  getReceptionQueueCost,
  getParkingSlotCost,
  getParkingRateCost
} from './sushiConfig';
import { createSushiSimulation, syncStaffWithState } from './sushiEngine';
import SushiCanvas from './SushiCanvas';
import SushiPanels from './SushiPanels';
import { soundEngine } from '../../../services/soundEngine';

export default function SushiEmpireGame({
  sushiData,
  onSaveSushiProgress,
  onExit
}) {
  const isPreview = getSushiPreviewParam();

  const [state, setState] = useState(() => normalizeSushiState(sushiData, isPreview));
  const stateRef = useRef(state);
  stateRef.current = state;

  const simRef = useRef(null);
  if (!simRef.current) {
    simRef.current = createSushiSimulation(state);
  }

  const [activePanel, setActivePanel] = useState(null); // 'dining' | 'kitchen' | 'staff' | 'stats' | null
  const [resetCamTick, setResetCamTick] = useState(0);
  const [offlinePopup, setOfflinePopup] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2200);
  }, []);

  // Kiểm tra doanh thu ngoại tuyến (từ 2 phút đến tối đa 2 giờ)
  const offlineCheckedRef = useRef(false);
  useEffect(() => {
    if (offlineCheckedRef.current || isPreview || !sushiData?.lastSavedAt) return;
    offlineCheckedRef.current = true;
    const elapsedMs = Date.now() - Number(sushiData.lastSavedAt || 0);
    const elapsedMin = Math.floor(elapsedMs / 60000);
    if (elapsedMin >= 2) {
      const cappedMin = Math.min(120, elapsedMin);
      const perMin = estimateIncomePerMinute(stateRef.current);
      const gain = Math.max(10, Math.round(perMin * cappedMin * 0.65));
      setOfflinePopup({ minutes: cappedMin, gain });
    }
  }, [sushiData, isPreview]);

  // Đồng bộ số lượng nhân viên trên bản đồ mỗi khi tuyển thêm
  useEffect(() => {
    if (simRef.current) {
      syncStaffWithState(simRef.current, state);
    }
  }, [state.staff.waiters, state.staff.chefs]);

  // Tự động lưu Firebase định kỳ mỗi 12 giây (không ghi thừa khi đang preview)
  const persistNow = useCallback(
    (nextState) => {
      if (isPreview || typeof onSaveSushiProgress !== 'function') return;
      onSaveSushiProgress({ ...nextState, lastSavedAt: Date.now() });
    },
    [isPreview, onSaveSushiProgress]
  );

  useEffect(() => {
    if (isPreview) return;
    const id = setInterval(() => {
      persistNow(stateRef.current);
    }, 12000);
    return () => clearInterval(id);
  }, [isPreview, persistNow]);

  const mutateAndSave = useCallback(
    (updater, toastText = '') => {
      setState((prev) => {
        const next = updater(prev);
        if (!next || next === prev) return prev;
        stateRef.current = next;
        persistNow(next);
        return next;
      });
      if (toastText) showToast(toastText);
    },
    [persistNow, showToast]
  );

  const handleEarnCash = useCallback((amount) => {
    if (!amount || amount <= 0) return;
    setState((prev) => ({
      ...prev,
      cash: prev.cash + amount,
      totalEarned: prev.totalEarned + amount,
      dishesServed: prev.dishesServed + 1
    }));
  }, []);

  const handleSound = useCallback((sfx) => {
    soundEngine.play(sfx);
  }, []);

  // Các hành động nâng cấp Phase 1
  const handleUnlockTable = (tableId) => {
    const def = SUSHI_TABLES.find((t) => t.id === tableId);
    if (!def) return;
    mutateAndSave((prev) => {
      if (prev.tables[tableId]?.unlocked || prev.cash < def.unlockCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - def.unlockCost,
        tables: { ...prev.tables, [tableId]: { unlocked: true, level: 1 } }
      };
    }, `Đã mở ${def.name}!`);
  };

  const handleUpgradeTable = (tableId, idx) => {
    mutateAndSave((prev) => {
      const cur = prev.tables[tableId];
      if (!cur?.unlocked) return prev;
      const cost = getTableUpgradeCost(idx, cur.level);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        tables: { ...prev.tables, [tableId]: { ...cur, level: cur.level + 1 } }
      };
    });
  };

  const handleUnlockDish = (dishId) => {
    const def = SUSHI_DISHES.find((d) => d.id === dishId);
    if (!def) return;
    mutateAndSave((prev) => {
      if (prev.kitchen.dishes[dishId]?.unlocked || prev.cash < def.unlockCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - def.unlockCost,
        kitchen: {
          ...prev.kitchen,
          dishes: { ...prev.kitchen.dishes, [dishId]: { unlocked: true, level: 1 } }
        }
      };
    }, `Đã mở món ${def.name}!`);
  };

  const handleUpgradeDish = (dishId) => {
    mutateAndSave((prev) => {
      const cur = prev.kitchen.dishes[dishId];
      if (!cur?.unlocked) return prev;
      const cost = getDishUpgradeCost(dishId, cur.level);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        kitchen: {
          ...prev.kitchen,
          dishes: { ...prev.kitchen.dishes, [dishId]: { ...cur, level: cur.level + 1 } }
        }
      };
    });
  };

  const handleUpgradeKitchenSpeed = () => {
    mutateAndSave((prev) => {
      const cost = getKitchenSpeedCost(prev.kitchen.speedLevel);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        kitchen: { ...prev.kitchen, speedLevel: prev.kitchen.speedLevel + 1 }
      };
    });
  };

  const handleHireWaiter = () => {
    mutateAndSave((prev) => {
      const cost = getHireWaiterCost(prev.staff.waiters);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        staff: { ...prev.staff, waiters: prev.staff.waiters + 1 }
      };
    }, 'Đã tuyển thêm Bồi bàn!');
  };

  const handleHireChef = () => {
    mutateAndSave((prev) => {
      const cost = getHireChefCost(prev.staff.chefs);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        staff: { ...prev.staff, chefs: prev.staff.chefs + 1 }
      };
    }, 'Đã tuyển thêm Đầu bếp Sushi!');
  };

  const handleUpgradeWaiterSpeed = () => {
    mutateAndSave((prev) => {
      const cost = getWaiterSpeedCost(prev.staff.waiterSpeedLv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        staff: { ...prev.staff, waiterSpeedLv: prev.staff.waiterSpeedLv + 1 }
      };
    });
  };

  const handleUpgradeWaiterClean = () => {
    mutateAndSave((prev) => {
      const cost = getWaiterCleanCost(prev.staff.waiterCleanLv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        staff: { ...prev.staff, waiterCleanLv: prev.staff.waiterCleanLv + 1 }
      };
    });
  };

  const handleUpgradeReceptionSpeed = () => {
    mutateAndSave((prev) => {
      const cost = getReceptionSpeedCost(prev.reception.speedLevel);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        reception: { ...prev.reception, speedLevel: prev.reception.speedLevel + 1 }
      };
    });
  };

  const handleUpgradeReceptionQueue = () => {
    mutateAndSave((prev) => {
      const cost = getReceptionQueueCost(prev.reception.queueCapacity);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        reception: { ...prev.reception, queueCapacity: prev.reception.queueCapacity + 1 }
      };
    });
  };

  const handleUnlockParkingSlot = () => {
    mutateAndSave((prev) => {
      const cost = getParkingSlotCost(prev.parking.slots);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        parking: { ...prev.parking, slots: prev.parking.slots + 1 }
      };
    }, 'Đã mở thêm ô Đỗ xe!');
  };

  const handleUpgradeParkingRate = () => {
    mutateAndSave((prev) => {
      const cost = getParkingRateCost(prev.parking.rateLevel);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        parking: { ...prev.parking, rateLevel: prev.parking.rateLevel + 1 }
      };
    });
  };

  const handleExit = () => {
    persistNow(stateRef.current);
    onExit?.();
  };

  const incomePerMin = estimateIncomePerMinute(state);
  const stars = getReputationStars(state);

  const content = (
    <div
      className="fixed inset-0 z-[200] w-full h-[100lvh] min-h-[100dvh] overflow-hidden select-none touch-none bg-[#BBD6A3]"
      style={{ touchAction: 'none' }}
    >
      {/* 1. Isometric 2-Layer Canvas (Offscreen + Live 60fps) */}
      <SushiCanvas
        state={state}
        simRef={simRef}
        resetCameraTrigger={resetCamTick}
        onEarnCash={handleEarnCash}
        onSound={handleSound}
        onTapArea={(panel) => setActivePanel(panel)}
      />

      {/* 2. TOP HUD GỌN ĐẸP CHO 375x667 & SAFE AREA IPHONE */}
      <div
        className="absolute inset-x-0 top-0 z-20 px-2.5 flex items-center justify-between gap-1.5 pointer-events-none"
        style={{ paddingTop: 'max(env(safe-area-inset-top), 12px)' }}
      >
        <button
          type="button"
          onClick={handleExit}
          className="pointer-events-auto shrink-0 px-2.5 py-1.5 rounded-xl bg-[#FFF8EE] border-2 border-[#4A3525] text-[#4A3525] text-xs font-black shadow-[0_2px_0_#4A3525] active:translate-y-0.5"
        >
          ← Nhà
        </button>

        {/* Ví tiền + Tốc độ/phút + Sao danh tiếng */}
        <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-2xl bg-[#FFF8EE] border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] min-w-0">
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-black tabular-nums text-[#15803D]">
              {formatCash(state.cash)}
            </span>
            <span className="text-[9px] font-bold tabular-nums text-[#7A5C43]">
              +{formatCash(incomePerMin)}/p
            </span>
          </div>
          <div className="w-[1.5px] h-5 bg-[#4A3525]/20 shrink-0" />
          <div className="text-[11px] font-black text-[#D97706] whitespace-nowrap">
            ★ {stars}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setResetCamTick((t) => t + 1)}
          className="pointer-events-auto shrink-0 w-9 h-9 rounded-xl bg-[#FFF8EE] border-2 border-[#4A3525] text-[#4A3525] text-sm font-black shadow-[0_2px_0_#4A3525] active:translate-y-0.5 flex items-center justify-center"
          title="Căn giữa Camera"
        >
          ⌖
        </button>
      </div>

      {/* Toast thông báo nổi */}
      {toast && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-[#4A3525] text-[#FEF08A] text-xs font-black shadow-lg border-2 border-[#FDE68A] whitespace-nowrap pointer-events-none"
          style={{ top: 'max(4.2rem, calc(env(safe-area-inset-top) + 3.4rem))' }}
        >
          {toast}
        </div>
      )}

      {/* 3. BOTTOM HUD 4 NÚT GỌN PHASE 1 (TÔN TRỌNG SAFE AREA ĐÁY, 0 TRÀN NGANG 375px) */}
      <div
        className="absolute inset-x-0 bottom-0 z-20 px-2.5 pointer-events-none"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 12px)' }}
      >
        <div className="pointer-events-auto mx-auto max-w-[420px] grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#FFF8EE]/95 border-2 border-[#4A3525] shadow-[0_3px_0_#4A3525]">
          {[
            { id: 'dining', label: 'Phòng Ăn' },
            { id: 'kitchen', label: 'Nhà Bếp' },
            { id: 'staff', label: 'Nhân Sự' },
            { id: 'stats', label: 'Thống Kê' }
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                soundEngine.play('tap');
                setActivePanel(btn.id);
              }}
              className="py-2 px-1 rounded-xl bg-[#FFEEDB] hover:bg-[#FDE68A] border-2 border-[#4A3525] text-[#4A3525] text-[11px] font-black shadow-[0_2px_0_#4A3525] active:translate-y-0.5 whitespace-nowrap"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. BOTTOM SHEET NÂNG CẤP */}
      <SushiPanels
        activePanel={activePanel}
        state={state}
        onClose={() => setActivePanel(null)}
        onUnlockTable={handleUnlockTable}
        onUpgradeTable={handleUpgradeTable}
        onUnlockDish={handleUnlockDish}
        onUpgradeDish={handleUpgradeDish}
        onUpgradeKitchenSpeed={handleUpgradeKitchenSpeed}
        onHireWaiter={handleHireWaiter}
        onUpgradeWaiterSpeed={handleUpgradeWaiterSpeed}
        onUpgradeWaiterClean={handleUpgradeWaiterClean}
        onHireChef={handleHireChef}
        onUpgradeReceptionSpeed={handleUpgradeReceptionSpeed}
        onUpgradeReceptionQueue={handleUpgradeReceptionQueue}
        onUnlockParkingSlot={handleUnlockParkingSlot}
        onUpgradeParkingRate={handleUpgradeParkingRate}
      />

      {/* 5. POPUP DOANH THU NGOẠI TUYẾN */}
      {offlinePopup && (
        <div className="fixed inset-0 z-[220] bg-[#1E140E]/60 flex items-center justify-center p-4">
          <div className="w-full max-w-[300px] rounded-3xl bg-[#FFF9F2] border-[3px] border-[#4A3525] p-4 text-center shadow-2xl space-y-3 text-[#4A3525]">
            <div className="text-xs font-black uppercase tracking-wide text-[#D97706]">
              Doanh Thu Khi Vắng Mặt
            </div>
            <div className="text-xs text-[#7A5C43]">
              Tiệm Sushi đã tự phục vụ trong <b>{offlinePopup.minutes} phút</b>!
            </div>
            <div className="text-2xl font-black text-[#15803D]">
              +{formatCash(offlinePopup.gain)}
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('cashRegister');
                mutateAndSave((prev) => ({
                  ...prev,
                  cash: prev.cash + offlinePopup.gain,
                  totalEarned: prev.totalEarned + offlinePopup.gain
                }));
                setOfflinePopup(null);
              }}
              className="w-full py-2.5 rounded-2xl bg-[#22C55E] text-white font-black text-xs border-2 border-[#4A3525] shadow-[0_3px_0_#4A3525]"
            >
              Nhận Tiền Ngay!
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(content, document.body);
  }
  return content;
}
