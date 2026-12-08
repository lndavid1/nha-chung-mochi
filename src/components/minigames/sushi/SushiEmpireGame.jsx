import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  SUSHI_TABLES,
  SUSHI_DISHES,
  SUSHI_SAVE_VERSION,
  createFreshSushiSaveState,
  clearSushiLocalStorage,
  getExpansionConfig,
  getNextExpansionCost,
  getSushiPreviewMode,
  normalizeSushiState,
  formatCash,
  formatCurrency,
  estimateIncomePerMinute,
  estimateEmpireIncome,
  calculateOfflineEarnings,
  extractLocationSnapshot,
  createFreshLocationSnapshot,
  getReputationStars,
  getTableUpgradeCost,
  getDishUpgradeCost,
  getDishById,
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
import {
  SUSHI_INGREDIENTS,
  FARM_PLOTS,
  getFarmPlotById,
  getPlotYieldCost,
  getPlotSpeedCost,
  getColdStorageCap,
  getColdStorageCost,
  getHireFarmerCost,
  getFarmerSpeedCost,
  getFarmerCarryCost
} from './sushiFarmConfig';
import {
  KAITEN_AREA,
  HOT_KITCHEN_AREA,
  VIP_ROOM_AREA,
  VIP_TABLES,
  getKaitenSeatCost,
  getKaitenBeltSpeedCost,
  getKaitenChefSpeedCost,
  getKaitenGoldPlateCost,
  getHotChefHireCost,
  getHotKitchenSpeedCost,
  getVipLuxuryCost
} from './sushiPhase3Config';
import {
  TAKEAWAY_AREA,
  SUSHI_MANAGERS,
  SUSHI_MISSIONS,
  MARKETING_CAMPAIGNS,
  getOfflineUnlockStatus,
  getTakeawaySpeedCost,
  getTakeawayQueueCost,
  getScooterBuyCost,
  getDeliveryUpgradeCost,
  getManagerUpgradeCost,
  getManagerUpgradeGemCost,
  getMarketingUpgradeCost
} from './sushiBusinessConfig';
import {
  createSushiSimulation,
  syncStaffWithState,
  harvestPlotManually,
  activateManagerSkill,
  dispatchDeliveryOrder,
  emitSushiFloater
} from './sushiEngine';
import SushiCanvas from './SushiCanvas';
import SushiPanels, { IngredientSvg, GemSvg, ManagerAvatarSvg } from './SushiPanels';
import SushiEmpireMapModal from './SushiEmpireMapModal';
import { SUSHI_LOCATIONS, getLocationByIndex } from './sushiLocationsConfig';
import { getResearchUpgradeCost, getResearchBuffs } from './sushiResearchConfig';
import { getOldTownZoneCost, getFarmQualityCost, getPremiumFishCost, getOldTownBuffs } from './sushiOldTownConfig';
import { getCountryContent } from './sushiCountryContent';
import {
  TEPPAN_WING_CONFIG,
  RAMEN_WING_CONFIG,
  TEAHOUSE_WING_CONFIG,
  KAISEKI_WING_CONFIG,
  isKyotoAllWingsUnlocked,
  getTeppanTableUpgradeCost,
  getTeppanChefHireCost,
  getTeppanWaiterHireCost,
  getTeppanChefSpeedCost,
  getTeppanWaiterSpeedCost,
  getTeppanDishById,
  getTeppanDishUpgradeCost,
  getRamenTableUpgradeCost,
  getRamenChefHireCost,
  getRamenWaiterHireCost,
  getRamenChefSpeedCost,
  getRamenWaiterSpeedCost,
  getRamenDishById,
  getRamenDishUpgradeCost,
  getTeahouseTableUpgradeCost,
  getTeahouseChefHireCost,
  getTeahouseWaiterHireCost,
  getTeahouseChefSpeedCost,
  getTeahouseWaiterSpeedCost,
  getTeahouseDishById,
  getTeahouseDishUpgradeCost,
  getKaisekiTableUpgradeCost,
  getKaisekiChefHireCost,
  getKaisekiWaiterHireCost,
  getKaisekiChefSpeedCost,
  getKaisekiWaiterSpeedCost,
  getKaisekiDishById,
  getKaisekiDishUpgradeCost,
  PASTA_WING_CONFIG,
  getPastaTableUpgradeCost,
  getPastaChefHireCost,
  getPastaWaiterHireCost,
  getPastaChefSpeedCost,
  getPastaWaiterSpeedCost,
  getPastaDishById,
  getPastaDishUpgradeCost
} from './sushiWingsConfig';
import { useViewportMode } from '../../../hooks/useViewportMode';
import { soundEngine } from '../../../services/soundEngine';

export default function SushiEmpireGame({
  sushiData,
  onSaveSushiProgress,
  onResetSushiServer,
  onExit
}) {
  const previewMode = getSushiPreviewMode();
  const isPreview = Boolean(previewMode);

  const [state, setState] = useState(() => normalizeSushiState(sushiData, previewMode));
  const stateRef = useRef(state);
  stateRef.current = state;

  const simRef = useRef(null);
  if (!simRef.current) {
    simRef.current = createSushiSimulation(state);
  }

  const [activePanel, setActivePanel] = useState(null); // 'dining' | 'kitchen' | 'farm' | 'staff' | 'business' | null
  const [panelSubTab, setPanelSubTab] = useState(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState(null);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [resetCamTick, setResetCamTick] = useState(0);
  const [offlinePopup, setOfflinePopup] = useState(null);
  const [investorPopup, setInvestorPopup] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [specialBanner, setSpecialBanner] = useState('');
  const [uiTick, setUiTick] = useState(0);
  const [toast, setToast] = useState('');
  const { isTablet, isTabletLandscape } = useViewportMode();

  // Tick 1Hz cho đồng hồ kỹ năng Quản Lý, đơn giao hàng & buff Phê Bình
  useEffect(() => {
    const id = setInterval(() => setUiTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const showToast = useCallback((msg, durMs = 2200) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), durMs);
  }, []);

  // Tự động lưu Firebase định kỳ mỗi 12 giây (đồng bộ luôn snapshot chi nhánh hiện tại vào locationsData!)
  const persistNow = useCallback(
    (nextState) => {
      if (isPreview || typeof onSaveSushiProgress !== 'function') return;
      const curIdx = nextState.currentLocation || 0;
      const synced = {
        ...nextState,
        saveVersion: SUSHI_SAVE_VERSION,
        locationsData: {
          ...(nextState.locationsData || {}),
          [curIdx]: extractLocationSnapshot(nextState)
        },
        lastSavedAt: Date.now()
      };
      onSaveSushiProgress(synced);
    },
    [isPreview, onSaveSushiProgress]
  );

  // Đồng bộ tức thì nếu máy kia vừa bấm Reset Thủ Công (resetNonce thay đổi) hoặc dữ liệu cũ chưa đúng SUSHI_SAVE_VERSION!
  useEffect(() => {
    if (isPreview || !sushiData) return;
    if (sushiData.saveVersion !== SUSHI_SAVE_VERSION) {
      clearSushiLocalStorage();
      const fresh = createFreshSushiSaveState(Date.now());
      stateRef.current = fresh;
      simRef.current = createSushiSimulation(fresh);
      setState(fresh);
      setResetCamTick((t) => t + 1);
      onResetSushiServer?.(fresh);
      return;
    }
    const remoteNonce = Number(sushiData.resetNonce || 0);
    const localNonce = Number(stateRef.current?.resetNonce || 0);
    if (remoteNonce > 0 && localNonce > 0 && remoteNonce !== localNonce) {
      const syncedFresh = normalizeSushiState(sushiData, null);
      stateRef.current = syncedFresh;
      simRef.current = createSushiSimulation(syncedFresh);
      setState(syncedFresh);
      setActivePanel(null);
      setMapModalOpen(false);
      setResetCamTick((t) => t + 1);
    }
  }, [sushiData, isPreview, onResetSushiServer]);

  // Kiểm tra doanh thu ngoại tuyến: CHẶN TUYỆT ĐỐI nếu chưa mở khóa offlineUnlocked bằng 30 Kim Cương!
  const offlineCheckedRef = useRef(false);
  const panelOpenedAtRef = useRef(0);
  const investorOpenedAtRef = useRef(0);
  const resetOpenedAtRef = useRef(0);

  useEffect(() => {
    if (activePanel) panelOpenedAtRef.current = performance.now();
  }, [activePanel, panelSubTab]);

  useEffect(() => {
    if (investorPopup) investorOpenedAtRef.current = performance.now();
  }, [investorPopup]);

  useEffect(() => {
    if (resetConfirmOpen) resetOpenedAtRef.current = performance.now();
  }, [resetConfirmOpen]);
  useEffect(() => {
    if (offlineCheckedRef.current || isPreview || !sushiData?.lastSavedAt) return;
    offlineCheckedRef.current = true;
    const res = calculateOfflineEarnings(stateRef.current, sushiData.lastSavedAt, Date.now());
    if (!res.unlocked) {
      // Không cộng tiền, không hiện popup; chỉ cập nhật lastSavedAt và nhắc nhẹ nếu vắng >= 10 phút
      persistNow(stateRef.current);
      if (res.elapsedMin >= 10) {
        showToast('Quán tạm nghỉ lúc bạn vắng mặt — Mở khóa Tự Vận Hành Offline bằng Kim Cương trong Kinh Doanh!', 3500);
      }
      return;
    }
    if (res.minutes >= 2 && res.gain > 0) {
      setOfflinePopup({
        minutes: res.minutes,
        maxHours: res.maxHours,
        activeGain: res.activeGain,
        bgGain: res.bgGain,
        gain: res.gain,
        perLocation: res.perLocation || []
      });
    }
  }, [sushiData, isPreview, persistNow, showToast]);

  // Thu nhập nền 60% tự động cộng RIÊNG VÀO ĐÚNG VÍ CỦA TỪNG QUỐC GIA mỗi 2 giây (không trộn $ và €!)
  useEffect(() => {
    const id = setInterval(() => {
      const emp = estimateEmpireIncome(stateRef.current);
      const bgEntries = (emp.perLocation || []).filter((e) => !e.isActive && e.perMin > 0);
      if (bgEntries.length > 0) {
        setState((prev) => {
          const nextLocData = { ...(prev.locationsData || {}) };
          let changed = false;
          bgEntries.forEach((entry) => {
            const snap = nextLocData[entry.locIdx];
            if (!snap) return;
            const tickGain = Math.max(1, Math.round((entry.perMin / 60) * 2));
            nextLocData[entry.locIdx] = {
              ...snap,
              cash: (snap.cash || 0) + tickGain,
              totalEarned: (snap.totalEarned || 0) + tickGain
            };
            changed = true;
          });
          return changed ? { ...prev, locationsData: nextLocData } : prev;
        });
      }
    }, 2000);
    return () => clearInterval(id);
  }, []);

  // Đồng bộ số lượng nhân viên, nông dân & đầu bếp Phase 3 trên bản đồ
  useEffect(() => {
    if (simRef.current) {
      syncStaffWithState(simRef.current, state);
    }
  }, [
    state.staff.waiters,
    state.staff.chefs,
    state.farm?.farmers?.count,
    state.hotKitchen?.unlocked,
    state.hotKitchen?.chefs,
    state.kaiten?.unlocked,
    state.takeaway?.unlocked,
    state.delivery?.scooters,
    state.managers?.chef_manager?.level,
    state.managers?.hall_manager?.level,
    state.managers?.farm_manager?.level
  ]);

  useEffect(() => {
    if (isPreview) return;
    const id = setInterval(() => {
      persistNow(stateRef.current);
    }, 12000);
    return () => clearInterval(id);
  }, [isPreview, persistNow]);

  const mutateAndSave = useCallback(
    (updater, toastText = '') => {
      let didMutate = false;
      let savedSnapshot = null;
      setState((prev) => {
        const next = updater(prev);
        if (!next || next === prev) return prev;
        didMutate = true;
        savedSnapshot = next;
        stateRef.current = next;
        return next;
      });
      queueMicrotask(() => {
        if (didMutate && savedSnapshot) {
          persistNow(savedSnapshot);
          if (toastText) showToast(toastText);
        }
      });
    },
    [persistNow, showToast]
  );

  const handleEarnCash = useCallback((amount, isTakeaway = false) => {
    if (!amount || amount <= 0) return;
    setState((prev) => ({
      ...prev,
      cash: prev.cash + amount,
      totalEarned: prev.totalEarned + amount,
      dishesServed: prev.dishesServed + 1,
      stats: isTakeaway
        ? { ...prev.stats, takeawayServed: (prev.stats?.takeawayServed || 0) + 1 }
        : prev.stats
    }));
  }, []);

  const handleConsumeRawIngredients = useCallback((reqMap) => {
    if (!reqMap) return;
    setState((prev) => {
      const nextStock = { ...(prev.coldStorage?.stock || {}) };
      for (const k of Object.keys(reqMap)) {
        nextStock[k] = Math.max(0, (nextStock[k] ?? 0) - (reqMap[k] || 0));
      }
      return {
        ...prev,
        coldStorage: { ...prev.coldStorage, stock: nextStock }
      };
    });
  }, []);

  const handleCompleteDelivery = useCallback(
    (cashReward, gemReward) => {
      mutateAndSave(
        (prev) => ({
          ...prev,
          cash: prev.cash + cashReward,
          totalEarned: prev.totalEarned + cashReward,
          gems: (prev.gems || 0) + (gemReward || 0),
          stats: {
            ...prev.stats,
            deliveriesCompleted: (prev.stats?.deliveriesCompleted || 0) + 1
          }
        }),
        `Giao đơn thành công! +${formatCash(cashReward)}${gemReward > 0 ? ` +${gemReward}💎` : ''}`
      );
    },
    [mutateAndSave]
  );

  const handleCriticFiveStar = useCallback(() => {
    const rb = getResearchBuffs(stateRef.current?.research);
    const bonusCash = Math.max(150, Math.round(estimateIncomePerMinute(stateRef.current) * 1.2 * rb.specialGuestMult));
    mutateAndSave(
      (prev) => ({
        ...prev,
        cash: prev.cash + bonusCash,
        totalEarned: prev.totalEarned + bonusCash,
        gems: (prev.gems || 0) + 2,
        stats: {
          ...prev.stats,
          criticFiveStars: (prev.stats?.criticFiveStars || 0) + 1
        }
      }),
      `★ 5 SAO PHÊ BÌNH! +${formatCash(bonusCash)} +2💎 & +25% Doanh thu 45s!`
    );
  }, [mutateAndSave]);

  const handleSpecialBanner = useCallback((msg) => {
    setSpecialBanner(msg);
    setTimeout(() => setSpecialBanner((cur) => (cur === msg ? '' : cur)), 3800);
  }, []);

  const handleAddIngredient = useCallback((ingId, amount) => {
    if (!ingId || !amount || amount <= 0) return;
    setState((prev) => {
      const rb = getResearchBuffs(prev.research);
      const extraCap = (prev.currentLocation || 0) === 0 ? getOldTownBuffs(prev.oldTownZones).extraStorageCap : 0;
      const cap = Math.round(getColdStorageCap(prev.coldStorage?.storageLv || 1) * rb.farmYieldMult) + extraCap;
      const cur = prev.coldStorage?.stock?.[ingId] ?? 0;
      const nextVal = Math.min(cap, cur + amount);
      if (nextVal === cur) return prev;
      return {
        ...prev,
        coldStorage: {
          ...prev.coldStorage,
          stock: { ...prev.coldStorage.stock, [ingId]: nextVal }
        }
      };
    });
  }, []);

  const handleConsumeIngredients = useCallback((dishId) => {
    const dish = getDishById(dishId);
    const req = dish?.ingredients || {};
    setState((prev) => {
      const nextStock = { ...(prev.coldStorage?.stock || {}) };
      const plots = prev.farm?.plots || {};
      let changed = false;
      for (const ingId of Object.keys(req)) {
        const plotDef = FARM_PLOTS.find((p) => p.ingredientId === ingId);
        if (plotDef && !plots[plotDef.id]?.unlocked) continue;
        const need = req[ingId] || 1;
        const cur = nextStock[ingId] ?? 0;
        nextStock[ingId] = Math.max(0, cur - need);
        changed = true;
      }
      if (!changed) return prev;
      return {
        ...prev,
        coldStorage: { ...prev.coldStorage, stock: nextStock }
      };
    });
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

  // Phase 2: Các hành động Nông Trại, Kho Lạnh & Đội Nông Dân
  const handleUnlockFarmPlot = (plotId) => {
    const def = getFarmPlotById(plotId);
    mutateAndSave((prev) => {
      if (prev.farm?.plots?.[plotId]?.unlocked || prev.cash < def.unlockCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - def.unlockCost,
        farm: {
          ...prev.farm,
          plots: { ...prev.farm.plots, [plotId]: { unlocked: true, yieldLv: 1, speedLv: 1 } }
        }
      };
    }, `Đã mở ${def.name}!`);
  };

  const handleUpgradePlotYield = (plotId) => {
    mutateAndSave((prev) => {
      const cur = prev.farm?.plots?.[plotId];
      if (!cur?.unlocked) return prev;
      const cost = getPlotYieldCost(plotId, cur.yieldLv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        farm: {
          ...prev.farm,
          plots: { ...prev.farm.plots, [plotId]: { ...cur, yieldLv: cur.yieldLv + 1 } }
        }
      };
    });
  };

  const handleUpgradePlotSpeed = (plotId) => {
    mutateAndSave((prev) => {
      const cur = prev.farm?.plots?.[plotId];
      if (!cur?.unlocked) return prev;
      const cost = getPlotSpeedCost(plotId, cur.speedLv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        farm: {
          ...prev.farm,
          plots: { ...prev.farm.plots, [plotId]: { ...cur, speedLv: cur.speedLv + 1 } }
        }
      };
    });
  };

  const handleManualHarvestPlot = (plotId) => {
    if (!simRef.current) return;
    harvestPlotManually(simRef.current, plotId, stateRef.current, {
      onAddIngredient: handleAddIngredient,
      onSound: handleSound
    });
  };

  const handleUpgradeColdStorage = () => {
    mutateAndSave((prev) => {
      const lv = prev.coldStorage?.storageLv || 1;
      const cost = getColdStorageCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        coldStorage: { ...prev.coldStorage, storageLv: lv + 1 }
      };
    }, 'Đã mở rộng Kho Lạnh Bếp!');
  };

  const handleHireFarmer = () => {
    mutateAndSave((prev) => {
      const cur = prev.farm?.farmers?.count || 1;
      const cost = getHireFarmerCost(cur);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        farm: {
          ...prev.farm,
          farmers: { ...prev.farm.farmers, count: cur + 1 }
        }
      };
    }, 'Đã tuyển thêm Nông Dân!');
  };

  const handleUpgradeFarmerSpeed = () => {
    mutateAndSave((prev) => {
      const lv = prev.farm?.farmers?.speedLv || 1;
      const cost = getFarmerSpeedCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        farm: {
          ...prev.farm,
          farmers: { ...prev.farm.farmers, speedLv: lv + 1 }
        }
      };
    });
  };

  const handleUpgradeFarmerCarry = () => {
    mutateAndSave((prev) => {
      const lv = prev.farm?.farmers?.carryLv || 1;
      const cost = getFarmerCarryCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        farm: {
          ...prev.farm,
          farmers: { ...prev.farm.farmers, carryLv: lv + 1 }
        }
      };
    });
  };

  // Phase 3: Quầy Băng Chuyền, Bếp Nóng & Phòng VIP Tatami
  const handleUnlockKaiten = () => {
    mutateAndSave((prev) => {
      if (prev.kaiten?.unlocked || prev.cash < KAITEN_AREA.unlockCost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - KAITEN_AREA.unlockCost, kaiten: { ...prev.kaiten, unlocked: true } };
    }, 'Đã mở Quầy Băng Chuyền Sushi!');
  };

  const handleBuyKaitenSeat = () => {
    mutateAndSave((prev) => {
      const cost = getKaitenSeatCost(prev.kaiten?.seats || 4);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, kaiten: { ...prev.kaiten, seats: (prev.kaiten?.seats || 4) + 1 } };
    });
  };

  const handleUpgradeKaitenBeltSpeed = () => {
    mutateAndSave((prev) => {
      const lv = prev.kaiten?.beltSpeedLv || 1;
      const cost = getKaitenBeltSpeedCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, kaiten: { ...prev.kaiten, beltSpeedLv: lv + 1 } };
    });
  };

  const handleUpgradeKaitenChefSpeed = () => {
    mutateAndSave((prev) => {
      const lv = prev.kaiten?.chefSpeedLv || 1;
      const cost = getKaitenChefSpeedCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, kaiten: { ...prev.kaiten, chefSpeedLv: lv + 1 } };
    });
  };

  const handleUpgradeKaitenGoldPlate = () => {
    mutateAndSave((prev) => {
      const lv = prev.kaiten?.goldPlateLv || 0;
      const cost = getKaitenGoldPlateCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, kaiten: { ...prev.kaiten, goldPlateLv: lv + 1 } };
    });
  };

  const handleUnlockHotKitchen = () => {
    mutateAndSave((prev) => {
      if (prev.hotKitchen?.unlocked || prev.cash < HOT_KITCHEN_AREA.unlockCost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - HOT_KITCHEN_AREA.unlockCost, hotKitchen: { ...prev.hotKitchen, unlocked: true } };
    }, 'Đã mở Khu Bếp Nóng Nhật Bản!');
  };

  const handleHireHotChef = () => {
    mutateAndSave((prev) => {
      const cur = prev.hotKitchen?.chefs || 1;
      const cost = getHotChefHireCost(cur);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, hotKitchen: { ...prev.hotKitchen, chefs: cur + 1 } };
    }, 'Đã tuyển thêm Đầu Bếp Nóng!');
  };

  const handleUpgradeHotKitchenSpeed = () => {
    mutateAndSave((prev) => {
      const lv = prev.hotKitchen?.speedLv || 1;
      const cost = getHotKitchenSpeedCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, hotKitchen: { ...prev.hotKitchen, speedLv: lv + 1 } };
    });
  };

  const handleUnlockVipRoom = () => {
    mutateAndSave((prev) => {
      if (prev.vipRoom?.unlocked || prev.cash < VIP_ROOM_AREA.unlockCost) return prev;
      soundEngine.play('vipChime');
      return { ...prev, cash: prev.cash - VIP_ROOM_AREA.unlockCost, vipRoom: { ...prev.vipRoom, unlocked: true } };
    }, 'Đã mở Phòng Ăn VIP Tatami!');
  };

  const handleBuyVipTable = () => {
    mutateAndSave((prev) => {
      const cur = prev.vipRoom?.tablesUnlocked || 2;
      const nextDef = VIP_TABLES[cur];
      if (!nextDef || prev.cash < nextDef.unlockCost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - nextDef.unlockCost, vipRoom: { ...prev.vipRoom, tablesUnlocked: cur + 1 } };
    }, 'Đã mở thêm Bàn VIP Tatami!');
  };

  const handleUpgradeVipLuxury = () => {
    mutateAndSave((prev) => {
      const lv = prev.vipRoom?.luxuryLv || 1;
      const cost = getVipLuxuryCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, vipRoom: { ...prev.vipRoom, luxuryLv: lv + 1 } };
    });
  };

  // Phase 4: Takeaway, Giao Hàng, Nhiệm Vụ, 3 Quản Lý, Marketing & Nhà Đầu Tư
  const handleUnlockTakeaway = () => {
    mutateAndSave((prev) => {
      if (prev.takeaway?.unlocked || prev.cash < TAKEAWAY_AREA.unlockCost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - TAKEAWAY_AREA.unlockCost, takeaway: { ...prev.takeaway, unlocked: true } };
    }, 'Đã mở Quầy Mang Đi & Bến Xe Giao Hàng!');
  };

  const handleUpgradeTakeawaySpeed = () => {
    mutateAndSave((prev) => {
      const lv = prev.takeaway?.speedLv || 1;
      const cost = getTakeawaySpeedCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, takeaway: { ...prev.takeaway, speedLv: lv + 1 } };
    });
  };

  const handleUpgradeTakeawayQueue = () => {
    mutateAndSave((prev) => {
      const cap = prev.takeaway?.queueCap || 3;
      const cost = getTakeawayQueueCost(cap);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, takeaway: { ...prev.takeaway, queueCap: cap + 1 } };
    });
  };

  const handleBuyScooter = () => {
    mutateAndSave((prev) => {
      const cur = prev.delivery?.scooters || 1;
      const cost = getScooterBuyCost(cur, 8);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, delivery: { ...prev.delivery, scooters: cur + 1 } };
    }, 'Đã mua thêm Xe Tay Ga Giao Hàng!');
  };

  const handleUpgradeDeliverySpeed = () => {
    mutateAndSave((prev) => {
      const lv = prev.delivery?.speedLv || 1;
      const cost = getDeliveryUpgradeCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return { ...prev, cash: prev.cash - cost, delivery: { ...prev.delivery, speedLv: lv + 1 } };
    });
  };

  const handleDispatchOrder = (orderId) => {
    if (!simRef.current) return;
    const res = dispatchDeliveryOrder(simRef.current, orderId, stateRef.current, {
      onConsumeRawIngredients: handleConsumeRawIngredients,
      onSound: handleSound
    });
    if (!res.ok) {
      showToast(res.reason || 'Không thể giao đơn lúc này!');
    } else {
      showToast('🛵 Xe Tay Ga đã xuất phát giao đơn!');
      setUiTick((t) => t + 1);
    }
  };

  const handleHireManager = (mgrId, currency = 'cash') => {
    const def = SUSHI_MANAGERS.find((m) => m.id === mgrId);
    if (!def) return;
    mutateAndSave((prev) => {
      if ((prev.managers?.[mgrId]?.level || 0) > 0) return prev;
      if (currency === 'gems') {
        if ((prev.gems || 0) < def.hireGems) return prev;
        soundEngine.play('managerSkill');
        return {
          ...prev,
          gems: prev.gems - def.hireGems,
          managers: { ...prev.managers, [mgrId]: { level: 1 } }
        };
      }
      if (prev.cash < def.hireCash) return prev;
      soundEngine.play('managerSkill');
      return {
        ...prev,
        cash: prev.cash - def.hireCash,
        managers: { ...prev.managers, [mgrId]: { level: 1 } }
      };
    }, `Đã thuê ${def.name}!`);
  };

  const handleUpgradeManager = (mgrId) => {
    mutateAndSave((prev) => {
      const lv = prev.managers?.[mgrId]?.level || 0;
      const cost = getManagerUpgradeCost(mgrId, lv);
      const gemCost = getManagerUpgradeGemCost(lv);
      if (!lv || !cost || prev.cash < cost || (prev.gems || 0) < gemCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        gems: (prev.gems || 0) - gemCost,
        managers: { ...prev.managers, [mgrId]: { level: lv + 1 } }
      };
    });
  };

  const handleActivateManagerSkill = (mgrId) => {
    if (!simRef.current) return;
    const ok = activateManagerSkill(simRef.current, mgrId, stateRef.current, { onSound: handleSound });
    if (ok) {
      const ctry = getCountryContent(stateRef.current?.currentLocation || 0);
      const def = ctry.managers.find((m) => m.id === mgrId);
      showToast(`★ Kích hoạt: ${def?.skillName}!`);
      setUiTick((t) => t + 1);
    }
  };

  const handleUpgradeMarketing = (campId) => {
    mutateAndSave((prev) => {
      const lv = prev.marketing?.levels?.[campId] || 0;
      const cost = getMarketingUpgradeCost(campId, lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        marketing: {
          ...prev.marketing,
          levels: { ...prev.marketing.levels, [campId]: lv + 1 }
        }
      };
    });
  };

  const handleBoostMarketing = (campId) => {
    const def = MARKETING_CAMPAIGNS.find((c) => c.id === campId);
    if (!def) return;
    mutateAndSave((prev) => {
      if (prev.cash < def.boostCost) return prev;
      soundEngine.play('managerSkill');
      return {
        ...prev,
        cash: prev.cash - def.boostCost,
        marketing: {
          ...prev.marketing,
          boostEndsAt: { ...prev.marketing.boostEndsAt, [campId]: Date.now() + def.boostDur * 1000 }
        }
      };
    }, `Đã bật Boost 3 phút: ${def.name}!`);
  };

  const handleClaimMission = () => {
    const curLocIdx = state.currentLocation || 0;
    const ctry = getCountryContent(curLocIdx);
    const idx = state.missions?.currentIdx || 0;
    const m = ctry.missions[idx];
    if (!m) return;
    const cur = m.getCur(state);
    if (cur < m.target) {
      setPanelSubTab(m.sub || null);
      setActivePanel(m.panel || 'dining');
      return;
    }
    soundEngine.play('missionClaim');
    mutateAndSave(
      (prev) => ({
        ...prev,
        cash: prev.cash + m.rewardCash,
        totalEarned: prev.totalEarned + m.rewardCash,
        gems: (prev.gems || 0) + m.rewardGems,
        missions: {
          currentIdx: (prev.missions?.currentIdx || 0) + 1,
          completedCount: (prev.missions?.completedCount || 0) + 1
        }
      }),
      `✓ Xong nhiệm vụ! +${formatCurrency(m.rewardCash, curLocIdx)} +${m.rewardGems}💎`
    );
  };

  const handleChooseInvestorGrant = (kind) => {
    if (simRef.current?.investor) simRef.current.investor.active = false;
    setInvestorPopup(false);
    soundEngine.play('missionClaim');
    const curLocIdx = stateRef.current?.currentLocation || 0;
    if (kind === 'cash') {
      const rb = getResearchBuffs(stateRef.current?.research);
      const grant = Math.max(250, Math.round(estimateIncomePerMinute(stateRef.current) * 1.2 * rb.specialGuestMult));
      mutateAndSave(
        (prev) => ({ ...prev, cash: prev.cash + grant, totalEarned: prev.totalEarned + grant }),
        `Nhận tài trợ Vốn Tươi +${formatCurrency(grant, curLocIdx)}!`
      );
    } else {
      mutateAndSave((prev) => {
        const rb = getResearchBuffs(prev.research);
        const lIdx = prev.currentLocation || 0;
        const ctry = getCountryContent(lIdx);
        const extraCap = lIdx === 0 || lIdx === 1 ? getOldTownBuffs(prev.oldTownZones).extraStorageCap : 0;
        const cap = Math.round(getColdStorageCap(prev.coldStorage?.storageLv || 1) * rb.farmYieldMult) + extraCap;
        const addAmt = Math.max(10, Math.round(cap * 0.5));
        const nextStock = { ...(prev.coldStorage?.stock || {}) };
        ctry.ingredients.forEach((ing) => {
          if (prev.farm?.plots?.[ing.plotId]?.unlocked) {
            nextStock[ing.id] = Math.min(cap, (nextStock[ing.id] ?? 0) + addAmt);
          }
        });
        return { ...prev, coldStorage: { ...prev.coldStorage, stock: nextStock } };
      }, 'Nhận tài trợ Tiếp Tế +50% Kho Lạnh!');
    }
  };

  // Đế Chế 5 Quốc Gia: Chuyển đổi quốc gia tách ví tiền 100% (Nhật Bản $ độc lập với Ý €!)
  const handleSwitchLocation = (targetIdx) => {
    const loc = getLocationByIndex(targetIdx);
    if (loc.comingSoon) {
      showToast(`${loc.name} đang xây dựng — Sắp ra mắt!`);
      return;
    }
    if (targetIdx === stateRef.current.currentLocation) {
      setMapModalOpen(false);
      return;
    }
    setMapModalOpen(false);
    setActivePanel(null);
    mutateAndSave((prev) => {
      if (!(prev.unlockedLocations || [0]).includes(targetIdx)) return prev;
      const curIdx = prev.currentLocation || 0;
      const nextLocMap = {
        ...(prev.locationsData || {}),
        [curIdx]: extractLocationSnapshot(prev)
      };
      const targetSnap = nextLocMap[targetIdx] || createFreshLocationSnapshot(false, targetIdx);
      const nextState = {
        ...prev,
        ...targetSnap,
        currentLocation: targetIdx,
        locationsData: nextLocMap
      };
      simRef.current = createSushiSimulation(nextState);
      return nextState;
    }, `Đã chuyển tới ${loc.name}!`);
    soundEngine.play('tap');
    setResetCamTick((t) => t + 1);
  };

  const handleUnlockLocation = (targetIdx) => {
    const loc = getLocationByIndex(targetIdx);
    if (loc.comingSoon) {
      showToast(`${loc.name} đang xây dựng — Sắp ra mắt!`);
      return;
    }
    const curState = stateRef.current;
    const loc0Snap = (curState.currentLocation || 0) === 0 ? curState : curState.locationsData?.[0];
    const loc0ExpLv = loc0Snap?.expansionLv || 1;
    if (loc0ExpLv < (loc.reqExpansionLv0 || 1)) {
      showToast(`Cần Mở Rộng Mặt Bằng Cấp ${loc.reqExpansionLv0} tại Nhật Bản trước!`);
      return;
    }
    const starsNow = getReputationStars(curState);
    if (starsNow < loc.reqStars) {
      showToast(`Cần ★${loc.reqStars} Sao Danh Tiếng để khai trương ${loc.shortName}!`);
      return;
    }
    setMapModalOpen(false);
    setActivePanel(null);
    mutateAndSave((prev) => {
      const unlocked = prev.unlockedLocations || [0];
      if (unlocked.includes(targetIdx)) return prev;
      const curIdx = prev.currentLocation || 0;
      // Khởi tạo quốc gia mới hoàn toàn với ví riêng (Ý bắt đầu mới €250 — KHÔNG lấy tiền Nhật!)
      const freshSnap = createFreshLocationSnapshot(false, targetIdx);
      const nextLocMap = {
        ...(prev.locationsData || {}),
        [curIdx]: extractLocationSnapshot(prev),
        [targetIdx]: freshSnap
      };
      const nextState = {
        ...prev,
        ...freshSnap,
        cash: freshSnap.cash,
        totalEarned: 0,
        dishesServed: 0,
        gems: (prev.gems || 0) + 5,
        currentLocation: targetIdx,
        unlockedLocations: [...unlocked, targetIdx].sort((a, b) => a - b),
        locationsData: nextLocMap
      };
      simRef.current = createSushiSimulation(nextState);
      return nextState;
    }, `Chào mừng khai trương ${loc.name}! Vốn ${formatCurrency(loc.startingCash || 250, targetIdx)} (+5💎)`);
    soundEngine.play('locationUnlock');
    setResetCamTick((t) => t + 1);
  };

  const handleUpgradeResearch = (itemId) => {
    if (itemId === 'offline_cap' && !stateRef.current?.offlineUnlocked) {
      showToast('Cần mở khóa Tự Vận Hành Offline (30 💎) trong tab Thống Kê trước!');
      return;
    }
    mutateAndSave((prev) => {
      const curLv = prev.research?.[itemId] || 0;
      if (curLv >= 10) return prev;
      const cost = getResearchUpgradeCost(itemId, curLv);
      if (prev.cash < cost.cash || (prev.gems || 0) < cost.gems) return prev;
      soundEngine.play('researchComplete');
      return {
        ...prev,
        cash: prev.cash - cost.cash,
        gems: (prev.gems || 0) - cost.gems,
        research: { ...(prev.research || {}), [itemId]: curLv + 1 }
      };
    }, 'Nghiên cứu hoàn tất! Áp dụng cả 5 Nhà Hàng!');
  };

  const handleUnlockOffline = () => {
    mutateAndSave((prev) => {
      if (prev.offlineUnlocked) return prev;
      const status = getOfflineUnlockStatus(prev, getReputationStars(prev));
      if (!status.canUnlock) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        gems: (prev.gems || 0) - status.gemCost,
        offlineUnlocked: true,
        lastSavedAt: Date.now()
      };
    }, 'Đã mở khóa Tự Vận Hành Ngoại Tuyến (2 giờ)! 💎');
  };

  const handleUnlockTeppanWing = () => {
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      if (!tw || tw.unlocked || prev.cash < TEPPAN_WING_CONFIG.unlockCost) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - TEPPAN_WING_CONFIG.unlockCost,
        wings: {
          ...(prev.wings || {}),
          teppan_wing: { ...tw, unlocked: true }
        }
      };
    }, 'Đã khai trương Sảnh Bếp Nướng Teppanyaki! 🔥');
    if (simRef.current) {
      emitSushiFloater(simRef.current, TEPPAN_WING_CONFIG.gx, TEPPAN_WING_CONFIG.gy, 'Khai trương Teppanyaki! 🔥', '#FEF08A');
    }
  };

  const handleUnlockTeppanTable = (tableId) => {
    const def = TEPPAN_WING_CONFIG.tables.find((t) => t.id === tableId);
    if (!def) return;
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      if (!tw?.unlocked || tw.tables?.[tableId]?.unlocked || prev.cash < def.unlockCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - def.unlockCost,
        wings: {
          ...prev.wings,
          teppan_wing: {
            ...tw,
            tables: { ...tw.tables, [tableId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở ${def.label} Teppanyaki!`);
  };

  const handleUpgradeTeppanTable = (tableId) => {
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      const st = tw?.tables?.[tableId];
      if (!tw?.unlocked || !st?.unlocked) return prev;
      const cost = getTeppanTableUpgradeCost(st.level);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          teppan_wing: {
            ...tw,
            tables: { ...tw.tables, [tableId]: { ...st, level: st.level + 1 } }
          }
        }
      };
    });
  };

  const handleHireTeppanChef = () => {
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      const cost = getTeppanChefHireCost(tw?.chefs || 1);
      if (!tw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, teppan_wing: { ...tw, chefs: (tw.chefs || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Đầu Bếp Nướng Teppan!');
  };

  const handleUpgradeTeppanChefSpeed = () => {
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      const cost = getTeppanChefSpeedCost(tw?.chefSpeedLv || 1);
      if (!tw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, teppan_wing: { ...tw, chefSpeedLv: (tw.chefSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleHireTeppanWaiter = () => {
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      const cost = getTeppanWaiterHireCost(tw?.waiters || 1);
      if (!tw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, teppan_wing: { ...tw, waiters: (tw.waiters || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Bồi Bàn Teppan!');
  };

  const handleUpgradeTeppanWaiterSpeed = () => {
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      const cost = getTeppanWaiterSpeedCost(tw?.waiterSpeedLv || 1);
      if (!tw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, teppan_wing: { ...tw, waiterSpeedLv: (tw.waiterSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleUnlockTeppanDish = (dishId) => {
    const d = getTeppanDishById(dishId);
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      if (!tw?.unlocked || tw.dishes?.[dishId]?.unlocked || prev.cash < d.unlockCost) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - d.unlockCost,
        wings: {
          ...prev.wings,
          teppan_wing: {
            ...tw,
            dishes: { ...tw.dishes, [dishId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở món ${d.name}!`);
  };

  const handleUpgradeTeppanDish = (dishId) => {
    const d = getTeppanDishById(dishId);
    mutateAndSave((prev) => {
      const tw = prev.wings?.teppan_wing;
      const ds = tw?.dishes?.[dishId];
      if (!tw?.unlocked || !ds?.unlocked) return prev;
      const cost = getTeppanDishUpgradeCost(d, ds.level || 1);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          teppan_wing: {
            ...tw,
            dishes: { ...tw.dishes, [dishId]: { ...ds, level: (ds.level || 1) + 1 } }
          }
        }
      };
    });
  };

  // PHASE 2: QUÁN MÌ RAMEN & GYOZA (ramen_wing)
  const handleUnlockRamenWing = () => {
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      if (!rw || rw.unlocked || prev.cash < RAMEN_WING_CONFIG.unlockCost) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - RAMEN_WING_CONFIG.unlockCost,
        wings: {
          ...(prev.wings || {}),
          ramen_wing: { ...rw, unlocked: true }
        }
      };
    }, 'Đã khai trương Quán Mì Ramen & Gyoza (+3★)! 🍜');
    if (simRef.current) {
      emitSushiFloater(simRef.current, RAMEN_WING_CONFIG.gx, RAMEN_WING_CONFIG.gy, 'Khai trương Quán Ramen! +3★ 🍜', '#FEF08A');
    }
  };

  const handleUnlockRamenTable = (tableId) => {
    const def = RAMEN_WING_CONFIG.tables.find((t) => t.id === tableId);
    if (!def) return;
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      if (!rw?.unlocked || rw.tables?.[tableId]?.unlocked || prev.cash < def.unlockCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - def.unlockCost,
        wings: {
          ...prev.wings,
          ramen_wing: {
            ...rw,
            tables: { ...rw.tables, [tableId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở ${def.label} Quán Ramen!`);
  };

  const handleUpgradeRamenTable = (tableId) => {
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      const st = rw?.tables?.[tableId];
      if (!rw?.unlocked || !st?.unlocked) return prev;
      const cost = getRamenTableUpgradeCost(st.level);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          ramen_wing: {
            ...rw,
            tables: { ...rw.tables, [tableId]: { ...st, level: st.level + 1 } }
          }
        }
      };
    });
  };

  const handleHireRamenChef = () => {
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      const cost = getRamenChefHireCost(rw?.chefs || 1);
      if (!rw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, ramen_wing: { ...rw, chefs: (rw.chefs || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Đầu Bếp Ramen!');
  };

  const handleUpgradeRamenChefSpeed = () => {
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      const cost = getRamenChefSpeedCost(rw?.chefSpeedLv || 1);
      if (!rw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, ramen_wing: { ...rw, chefSpeedLv: (rw.chefSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleHireRamenWaiter = () => {
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      const cost = getRamenWaiterHireCost(rw?.waiters || 1);
      if (!rw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, ramen_wing: { ...rw, waiters: (rw.waiters || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Bồi Bàn Ramen!');
  };

  const handleUpgradeRamenWaiterSpeed = () => {
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      const cost = getRamenWaiterSpeedCost(rw?.waiterSpeedLv || 1);
      if (!rw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, ramen_wing: { ...rw, waiterSpeedLv: (rw.waiterSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleUnlockRamenDish = (dishId) => {
    const d = getRamenDishById(dishId);
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      if (!rw?.unlocked || rw.dishes?.[dishId]?.unlocked || prev.cash < d.unlockCost) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - d.unlockCost,
        wings: {
          ...prev.wings,
          ramen_wing: {
            ...rw,
            dishes: { ...rw.dishes, [dishId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở món ${d.name}!`);
  };

  const handleUpgradeRamenDish = (dishId) => {
    const d = getRamenDishById(dishId);
    mutateAndSave((prev) => {
      const rw = prev.wings?.ramen_wing;
      const ds = rw?.dishes?.[dishId];
      if (!rw?.unlocked || !ds?.unlocked) return prev;
      const cost = getRamenDishUpgradeCost(d, ds.level || 1);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          ramen_wing: {
            ...rw,
            dishes: { ...rw.dishes, [dishId]: { ...ds, level: (ds.level || 1) + 1 } }
          }
        }
      };
    });
  };

  // PHASE 3: VƯỜN TRÀ ĐẠO & BÁNH MOCHI (teahouse_wing)
  const handleUnlockTeahouseWing = () => {
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      if (!mw || mw.unlocked || prev.cash < TEAHOUSE_WING_CONFIG.unlockCost) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - TEAHOUSE_WING_CONFIG.unlockCost,
        wings: {
          ...(prev.wings || {}),
          teahouse_wing: { ...mw, unlocked: true }
        }
      };
    }, 'Đã khai trương Vườn Trà Đạo & Bánh Mochi (+4★)! 🍵');
    if (simRef.current) {
      emitSushiFloater(simRef.current, TEAHOUSE_WING_CONFIG.gx, TEAHOUSE_WING_CONFIG.gy, 'Khai trương Vườn Trà! +4★ 🍵', '#86EFAC');
    }
  };

  const handleUnlockTeahouseTable = (tableId) => {
    const def = TEAHOUSE_WING_CONFIG.tables.find((t) => t.id === tableId);
    if (!def) return;
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      if (!mw?.unlocked || mw.tables?.[tableId]?.unlocked || prev.cash < def.unlockCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - def.unlockCost,
        wings: {
          ...prev.wings,
          teahouse_wing: {
            ...mw,
            tables: { ...mw.tables, [tableId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở ${def.label} Vườn Trà!`);
  };

  const handleUpgradeTeahouseTable = (tableId) => {
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      const st = mw?.tables?.[tableId];
      if (!mw?.unlocked || !st?.unlocked) return prev;
      const cost = getTeahouseTableUpgradeCost(st.level);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          teahouse_wing: {
            ...mw,
            tables: { ...mw.tables, [tableId]: { ...st, level: st.level + 1 } }
          }
        }
      };
    });
  };

  const handleHireTeahouseChef = () => {
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      const cost = getTeahouseChefHireCost(mw?.chefs || 1);
      if (!mw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, teahouse_wing: { ...mw, chefs: (mw.chefs || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Thợ Pha Trà!');
  };

  const handleUpgradeTeahouseChefSpeed = () => {
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      const cost = getTeahouseChefSpeedCost(mw?.chefSpeedLv || 1);
      if (!mw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, teahouse_wing: { ...mw, chefSpeedLv: (mw.chefSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleHireTeahouseWaiter = () => {
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      const cost = getTeahouseWaiterHireCost(mw?.waiters || 1);
      if (!mw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, teahouse_wing: { ...mw, waiters: (mw.waiters || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Phục Vụ Trà Đạo!');
  };

  const handleUpgradeTeahouseWaiterSpeed = () => {
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      const cost = getTeahouseWaiterSpeedCost(mw?.waiterSpeedLv || 1);
      if (!mw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, teahouse_wing: { ...mw, waiterSpeedLv: (mw.waiterSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleUnlockTeahouseDish = (dishId) => {
    const d = getTeahouseDishById(dishId);
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      if (!mw?.unlocked || mw.dishes?.[dishId]?.unlocked || prev.cash < d.unlockCost) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - d.unlockCost,
        wings: {
          ...prev.wings,
          teahouse_wing: {
            ...mw,
            dishes: { ...mw.dishes, [dishId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở món ${d.name}!`);
  };

  const handleUpgradeTeahouseDish = (dishId) => {
    const d = getTeahouseDishById(dishId);
    mutateAndSave((prev) => {
      const mw = prev.wings?.teahouse_wing;
      const ds = mw?.dishes?.[dishId];
      if (!mw?.unlocked || !ds?.unlocked) return prev;
      const cost = getTeahouseDishUpgradeCost(d, ds.level || 1);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          teahouse_wing: {
            ...mw,
            dishes: { ...mw.dishes, [dishId]: { ...ds, level: (ds.level || 1) + 1 } }
          }
        }
      };
    });
  };

  // MAP 2 PHASE 1 (loc_1): SẢNH MÌ TƯƠI PASTA FRESCA (pasta_wing — €)
  const handleUnlockPastaWing = () => {
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      if (!pw || pw.unlocked || prev.cash < PASTA_WING_CONFIG.unlockCost) return prev;
      soundEngine.play('cashRegister');
      return {
        ...prev,
        cash: prev.cash - PASTA_WING_CONFIG.unlockCost,
        wings: {
          ...prev.wings,
          pasta_wing: { ...pw, unlocked: true }
        }
      };
    }, 'Đã khai trương Sảnh Mì Tươi Pasta Fresca (+3★)! 🍝');
    if (simRef.current) {
      emitSushiFloater(simRef.current, PASTA_WING_CONFIG.gx, PASTA_WING_CONFIG.gy, 'Khai trương Pasta Fresca! 🍝', '#FEF08A');
    }
  };

  const handleUnlockPastaTable = (tableId) => {
    const def = PASTA_WING_CONFIG.tables.find((t) => t.id === tableId);
    if (!def) return;
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      if (!pw?.unlocked || pw.tables?.[tableId]?.unlocked || prev.cash < def.unlockCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - def.unlockCost,
        wings: {
          ...prev.wings,
          pasta_wing: {
            ...pw,
            tables: { ...pw.tables, [tableId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở ${def.label} Pasta Fresca!`);
  };

  const handleUpgradePastaTable = (tableId) => {
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      const st = pw?.tables?.[tableId];
      if (!pw?.unlocked || !st?.unlocked) return prev;
      const cost = getPastaTableUpgradeCost(st.level);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          pasta_wing: {
            ...pw,
            tables: { ...pw.tables, [tableId]: { ...st, level: st.level + 1 } }
          }
        }
      };
    });
  };

  const handleHirePastaChef = () => {
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      const cost = getPastaChefHireCost(pw?.chefs || 1);
      if (!pw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, pasta_wing: { ...pw, chefs: (pw.chefs || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Đầu Bếp Pasta! 🍝');
  };

  const handleUpgradePastaChefSpeed = () => {
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      const cost = getPastaChefSpeedCost(pw?.chefSpeedLv || 1);
      if (!pw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, pasta_wing: { ...pw, chefSpeedLv: (pw.chefSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleHirePastaWaiter = () => {
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      const cost = getPastaWaiterHireCost(pw?.waiters || 1);
      if (!pw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, pasta_wing: { ...pw, waiters: (pw.waiters || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Bồi Bàn Bistro!');
  };

  const handleUpgradePastaWaiterSpeed = () => {
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      const cost = getPastaWaiterSpeedCost(pw?.waiterSpeedLv || 1);
      if (!pw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, pasta_wing: { ...pw, waiterSpeedLv: (pw.waiterSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleUnlockPastaDish = (dishId) => {
    const d = getPastaDishById(dishId);
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      if (!pw?.unlocked || pw.dishes?.[dishId]?.unlocked || prev.cash < d.unlockCost) return prev;
      soundEngine.play('cashRegister');
      return {
        ...prev,
        cash: prev.cash - d.unlockCost,
        wings: {
          ...prev.wings,
          pasta_wing: {
            ...pw,
            dishes: { ...pw.dishes, [dishId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở món ${d.name}!`);
  };

  const handleUpgradePastaDish = (dishId) => {
    const d = getPastaDishById(dishId);
    mutateAndSave((prev) => {
      const pw = prev.wings?.pasta_wing;
      const ds = pw?.dishes?.[dishId];
      if (!pw?.unlocked || !ds?.unlocked) return prev;
      const cost = getPastaDishUpgradeCost(d, ds.level || 1);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          pasta_wing: {
            ...pw,
            dishes: { ...pw.dishes, [dishId]: { ...ds, level: (ds.level || 1) + 1 } }
          }
        }
      };
    });
  };

  // PHASE 4: SẢNH TIỆC KAISEKI VEN KÊNH (kaiseki_wing) + THƯỞNG CỘT MỐC 4/4 CÁNH (+15💎!)
  const handleKaisekiServeComplete = useCallback((earnedStar) => {
    setState((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      if (!kw?.unlocked) return prev;
      return {
        ...prev,
        wings: {
          ...prev.wings,
          kaiseki_wing: {
            ...kw,
            servesCompleted: (kw.servesCompleted || 0) + 1,
            bonusStarsEarned: (kw.bonusStarsEarned || 0) + (earnedStar ? 1 : 0)
          }
        }
      };
    });
  }, []);

  const handleUnlockKaisekiWing = () => {
    let completedAllFour = false;
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      if (!kw || kw.unlocked || prev.cash < KAISEKI_WING_CONFIG.unlockCost) return prev;
      const nextWings = {
        ...(prev.wings || {}),
        kaiseki_wing: { ...kw, unlocked: true }
      };
      const grantMilestone =
        !prev.wings?.kyotoWingsCompletedRewarded && isKyotoAllWingsUnlocked(nextWings);
      if (grantMilestone) {
        nextWings.kyotoWingsCompletedRewarded = true;
        completedAllFour = true;
      }
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - KAISEKI_WING_CONFIG.unlockCost,
        gems: (prev.gems || 0) + (grantMilestone ? KAISEKI_WING_CONFIG.completionGemReward : 0),
        wings: nextWings
      };
    }, completedAllFour ? '👑 Hoàn thiện 4/4 Cánh Ẩm Thực Phố Cổ — Nhận +15 💎!' : 'Đã khai trương Sảnh Tiệc Kaiseki Ven Kênh (+8★)! 🏯');
    if (completedAllFour) {
      showToast('👑 Hoàn thiện 4/4 Cánh Ẩm Thực Phố Cổ — Nhận +15 💎!');
    }
    if (simRef.current) {
      emitSushiFloater(simRef.current, KAISEKI_WING_CONFIG.gx, KAISEKI_WING_CONFIG.gy, 'Khai trương Sảnh Kaiseki! +8★ 🏯', '#FACC15');
    }
  };

  const handleUnlockKaisekiTable = (tableId) => {
    const def = KAISEKI_WING_CONFIG.tables.find((t) => t.id === tableId);
    if (!def) return;
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      if (!kw?.unlocked || kw.tables?.[tableId]?.unlocked || prev.cash < def.unlockCost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - def.unlockCost,
        wings: {
          ...prev.wings,
          kaiseki_wing: {
            ...kw,
            tables: { ...kw.tables, [tableId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở ${def.label} Sảnh Kaiseki!`);
  };

  const handleUpgradeKaisekiTable = (tableId) => {
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      const st = kw?.tables?.[tableId];
      if (!kw?.unlocked || !st?.unlocked) return prev;
      const cost = getKaisekiTableUpgradeCost(st.level);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          kaiseki_wing: {
            ...kw,
            tables: { ...kw.tables, [tableId]: { ...st, level: st.level + 1 } }
          }
        }
      };
    });
  };

  const handleHireKaisekiChef = () => {
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      const cost = getKaisekiChefHireCost(kw?.chefs || 1);
      if (!kw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, kaiseki_wing: { ...kw, chefs: (kw.chefs || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Nghệ Nhân Kaiseki!');
  };

  const handleUpgradeKaisekiChefSpeed = () => {
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      const cost = getKaisekiChefSpeedCost(kw?.chefSpeedLv || 1);
      if (!kw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, kaiseki_wing: { ...kw, chefSpeedLv: (kw.chefSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleHireKaisekiWaiter = () => {
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      const cost = getKaisekiWaiterHireCost(kw?.waiters || 1);
      if (!kw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, kaiseki_wing: { ...kw, waiters: (kw.waiters || 1) + 1 } }
      };
    }, 'Đã tuyển thêm Phục Vụ Okami!');
  };

  const handleUpgradeKaisekiWaiterSpeed = () => {
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      const cost = getKaisekiWaiterSpeedCost(kw?.waiterSpeedLv || 1);
      if (!kw?.unlocked || !cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: { ...prev.wings, kaiseki_wing: { ...kw, waiterSpeedLv: (kw.waiterSpeedLv || 1) + 1 } }
      };
    });
  };

  const handleUnlockKaisekiDish = (dishId) => {
    const d = getKaisekiDishById(dishId);
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      if (!kw?.unlocked || kw.dishes?.[dishId]?.unlocked || prev.cash < d.unlockCost) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - d.unlockCost,
        wings: {
          ...prev.wings,
          kaiseki_wing: {
            ...kw,
            dishes: { ...kw.dishes, [dishId]: { unlocked: true, level: 1 } }
          }
        }
      };
    }, `Đã mở đại tiệc ${d.name}!`);
  };

  const handleUpgradeKaisekiDish = (dishId) => {
    const d = getKaisekiDishById(dishId);
    mutateAndSave((prev) => {
      const kw = prev.wings?.kaiseki_wing;
      const ds = kw?.dishes?.[dishId];
      if (!kw?.unlocked || !ds?.unlocked) return prev;
      const cost = getKaisekiDishUpgradeCost(d, ds.level || 1);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        wings: {
          ...prev.wings,
          kaiseki_wing: {
            ...kw,
            dishes: { ...kw.dishes, [dishId]: { ...ds, level: (ds.level || 1) + 1 } }
          }
        }
      };
    });
  };

  const handleUpgradeOldTownZone = (zoneId) => {
    mutateAndSave((prev) => {
      const curLv = prev.oldTownZones?.[zoneId]?.level || 0;
      const cost = getOldTownZoneCost(zoneId, curLv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play(curLv === 0 ? 'locationUnlock' : 'upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        oldTownZones: {
          ...(prev.oldTownZones || {}),
          [zoneId]: { level: curLv + 1 }
        }
      };
    }, 'Đã nâng cấp phân khu Phố Cổ!');
  };

  const handleUpgradeFarmQuality = () => {
    mutateAndSave((prev) => {
      const lv = prev.oldTownZones?.farmQualityLv || 0;
      const cost = getFarmQualityCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        oldTownZones: { ...(prev.oldTownZones || {}), farmQualityLv: lv + 1 }
      };
    }, 'Đã nâng Giống Hữu Cơ Trang Trại!');
  };

  const handleUpgradePremiumFish = () => {
    mutateAndSave((prev) => {
      const lv = prev.oldTownZones?.premiumFishLv || 0;
      const cost = getPremiumFishCost(lv);
      if (!cost || prev.cash < cost) return prev;
      soundEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        oldTownZones: { ...(prev.oldTownZones || {}), premiumFishLv: lv + 1 }
      };
    }, 'Đã nâng Bể Hải Sản Cao Cấp!');
  };

  const handleExpandRestaurant = () => {
    mutateAndSave((prev) => {
      const curLv = prev.expansionLv || 1;
      if (curLv >= 4) return prev;
      const cost = getNextExpansionCost(curLv, prev.currentLocation || 0);
      if (prev.cash < cost) return prev;
      soundEngine.play('locationUnlock');
      return {
        ...prev,
        cash: prev.cash - cost,
        expansionLv: curLv + 1
      };
    }, `Đã Mở Rộng Cửa Hàng lên Cấp ${(stateRef.current.expansionLv || 1) + 1}!`);
  };

  const handleManualResetSushi = async () => {
    setResetConfirmOpen(false);
    setActivePanel(null);
    setMapModalOpen(false);
    setOfflinePopup(null);
    setInvestorPopup(false);
    clearSushiLocalStorage();
    const fresh = createFreshSushiSaveState(Date.now());
    stateRef.current = fresh;
    simRef.current = createSushiSimulation(fresh);
    setState(fresh);
    setResetCamTick((t) => t + 1);
    soundEngine.play('tap');
    if (!isPreview) {
      if (typeof onResetSushiServer === 'function') {
        await onResetSushiServer(fresh);
      } else if (typeof onSaveSushiProgress === 'function') {
        await onSaveSushiProgress(fresh);
      }
    }
    showToast('Đã reset sạch dữ liệu Tiệm Sushi Mochi!');
  };

  const handleExit = () => {
    persistNow(stateRef.current);
    onExit?.();
  };

  const empireInc = estimateEmpireIncome(state);
  const incomePerMin = empireInc.activePerMin;
  const stars = getReputationStars(state);
  const curLocIdx = state.currentLocation || 0;
  const curLoc = getLocationByIndex(curLocIdx);
  const country = getCountryContent(curLocIdx);
  const loc0Snap = curLocIdx === 0 ? state : state.locationsData?.[0];
  const loc0ExpLv = loc0Snap?.expansionLv || 1;
  const nextLockedLoc = SUSHI_LOCATIONS.find(
    (l) => !l.comingSoon && !(state.unlockedLocations || [0]).includes(l.index)
  );
  const canUnlockNextLoc = Boolean(
    nextLockedLoc &&
      loc0ExpLv >= (nextLockedLoc.reqExpansionLv0 || 1) &&
      stars >= nextLockedLoc.reqStars &&
      ((nextLockedLoc.licenseCost || 0) === 0 || state.cash >= nextLockedLoc.licenseCost)
  );
  const unlockedIngredients = country.ingredients.filter(
    (ing) => state.farm?.plots?.[ing.plotId]?.unlocked
  );
  const hasLowStock = unlockedIngredients.some(
    (ing) => (state.coldStorage?.stock?.[ing.id] ?? 0) <= 3
  );
  const currentMission = country.missions[state.missions?.currentIdx || 0] || null;
  const missionCur = currentMission ? Math.min(currentMission.target, currentMission.getCur(state)) : 0;
  const missionDone = Boolean(currentMission && missionCur >= currentMission.target);
  const hiredManagers = country.managers.filter((m) => (state.managers?.[m.id]?.level || 0) > 0);
  const criticBuffSec = Math.ceil(simRef.current?.criticBuffTimer || 0);
  const canHireAnyMgr = country.managers.some(
    (m) => (state.managers?.[m.id]?.level || 0) === 0 && (state.cash >= m.hireCash || (state.gems || 0) >= m.hireGems)
  );
  const offlineStatus = getOfflineUnlockStatus(state, stars);
  const hasReadyDelivery =
    Boolean(state.takeaway?.unlocked) &&
    (simRef.current?.scooters || []).some((s) => s.active && s.state === 'parked') &&
    (simRef.current?.deliveryOrders || []).some(
      (o) =>
        o.status === 'ready' &&
        Object.entries(o.req || {}).every(([k, v]) => (state.coldStorage?.stock?.[k] ?? 0) >= v)
    );
  const hasBizAlert = hasReadyDelivery || offlineStatus.canUnlock;
  void uiTick;

  const content = (
    <div
      className="fixed inset-0 z-[200] w-full h-[100dvh] overflow-hidden select-none touch-none"
      style={{
        touchAction: 'none',
        overscrollBehavior: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        backgroundColor: curLoc.theme?.grassMid || '#BBD6A3'
      }}
    >
      {/* 1. Isometric 2-Layer Canvas (Offscreen + Live 60fps) */}
      <SushiCanvas
        state={state}
        simRef={simRef}
        resetCameraTrigger={resetCamTick}
        isDrawerOpen={Boolean(isTabletLandscape && (activePanel || mapModalOpen))}
        onEarnCash={handleEarnCash}
        onAddIngredient={handleAddIngredient}
        onConsumeIngredients={handleConsumeIngredients}
        onConsumeRawIngredients={handleConsumeRawIngredients}
        onCompleteDelivery={handleCompleteDelivery}
        onCriticFiveStar={handleCriticFiveStar}
        onSpecialBanner={handleSpecialBanner}
        onTapInvestor={() => {
          soundEngine.play('tap');
          setInvestorPopup(true);
        }}
        onTapManager={(mgrId) => {
          const ok = activateManagerSkill(simRef.current, mgrId, stateRef.current, { onSound: handleSound });
          if (ok) {
            const def = getCountryContent(stateRef.current?.currentLocation || 0).managers.find((m) => m.id === mgrId);
            showToast(`★ Kích hoạt: ${def?.skillName}!`);
            setUiTick((t) => t + 1);
          } else {
            setPanelSubTab('managers');
            setActivePanel('staff');
          }
        }}
        onSound={handleSound}
        onTapArea={(panel, subTab) => {
          setPanelSubTab(subTab || null);
          setActivePanel(panel);
        }}
        onTapDistrict={(zoneId) => {
          setSelectedDistrictId(`${zoneId}_${Date.now()}`);
          setPanelSubTab('district');
          setActivePanel('business');
        }}
        onKaisekiServeComplete={handleKaisekiServeComplete}
      />

      {/* 2. TOP HUD TACTILE 2D COZY (Viền nâu ấm + đế nổi border-b-4 + 3 ô tài nguyên tách màu + nút Căn Giữa Camera!) */}
      <>
        <div
          className={`fixed inset-x-0 top-0 z-20 mx-auto flex items-center justify-between gap-1.5 pointer-events-none ${
            isTablet ? 'max-w-[960px]' : 'max-w-[540px]'
          }`}
          style={{
            paddingTop: 'max(env(safe-area-inset-top), 12px)',
            paddingLeft: 'max(env(safe-area-inset-left), 14px)',
            paddingRight: 'max(env(safe-area-inset-right), 14px)'
          }}
        >
              <button
                type="button"
                onClick={handleExit}
                className={`pointer-events-auto shrink-0 rounded-xl bg-[#FFF8EE] border-2 border-[#6B4E37] border-b-4 text-[#4A3525] font-black active:translate-y-0.5 ${
                  isTablet ? 'h-10 px-3 text-xs' : 'px-2 py-1.5 text-[10.5px]'
                }`}
              >
                ← Nhà
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  setMapModalOpen(true);
                }}
                className={`relative pointer-events-auto shrink-0 rounded-xl border-2 border-b-4 text-[#4A3525] font-black active:translate-y-0.5 flex items-center gap-1.5 whitespace-nowrap ${
                  curLocIdx === 1
                    ? 'bg-[#FFF6E5] border-[#B45309]'
                    : 'bg-[#FFF0F3] border-[#9F1239]'
                } ${isTablet ? 'h-10 px-3 text-xs' : 'px-2 py-1.5 text-[10.5px]'}`}
                title="Mở Bản Đồ Đế Chế Ẩm Thực 5 Quốc Gia"
              >
                {canUnlockNextLoc && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#22C55E] border border-white" />
                )}
                <span>{curLocIdx === 1 ? '🍕 Tuscany' : curLocIdx === 0 ? '🌸 Phố Cổ' : curLoc.shortName}</span>
                <span className="text-[9px] opacity-75">▾</span>
              </button>

              <div
                className={`pointer-events-auto flex items-center rounded-2xl bg-[#F6E9D7] border-2 border-[#6B4E37] border-b-4 min-w-0 ${
                  isTablet ? 'h-10 gap-1.5 px-1.5' : 'gap-1 px-1 py-0.5'
                }`}
              >
                <div className="flex flex-col leading-tight px-2 py-0.5 rounded-xl bg-[#DCFCE7] border border-[#15803D]/25">
                  <span className={`font-black tabular-nums text-[#15803D] ${isTablet ? 'text-xs' : 'text-[10.5px]'}`}>
                    {formatCurrency(state.cash, curLocIdx)}
                  </span>
                  <span className={`font-extrabold tabular-nums text-[#166534] ${isTablet ? 'text-[9px]' : 'text-[8px]'}`}>
                    +{formatCurrency(incomePerMin, curLocIdx)}/p
                  </span>
                </div>
                <div className={`flex items-center gap-0.5 px-2 py-1 rounded-xl bg-[#E0F2FE] border border-[#0284C7]/25 font-black text-[#0369A1] tabular-nums whitespace-nowrap ${isTablet ? 'text-xs' : 'text-[10px]'}`}>
                  <GemSvg size={isTablet ? 14 : 12} />
                  <span>{state.gems || 0}</span>
                </div>
                <div className={`px-2 py-1 rounded-xl bg-[#FEF3C7] border border-[#D97706]/30 font-black text-[#B45309] tabular-nums whitespace-nowrap ${isTablet ? 'text-xs' : 'text-[10px]'}`}>
                  ★{stars}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setResetCamTick((t) => t + 1)}
                className={`pointer-events-auto shrink-0 rounded-xl bg-[#FFF8EE] border-2 border-[#6B4E37] border-b-4 text-[#4A3525] font-black active:translate-y-0.5 flex items-center justify-center ${
                  isTablet ? 'w-10 h-10 text-base' : 'w-8 h-8 text-sm'
                }`}
                title="Căn giữa Camera"
              >
                ⌖
              </button>
            </div>

            {/* 2B. CỤM HUD GÓC TRÁI (Tồn kho + Nhiệm vụ — đã gỡ thanh nút lia nhanh giúp thoáng tầm nhìn trên iOS!) */}
            <div
              className={`fixed left-0 z-20 flex flex-col items-start gap-1.5 pointer-events-none ${
                isTablet ? 'max-w-[360px]' : 'inset-x-0 mx-auto max-w-[540px]'
              }`}
              style={{
                top: isTablet ? 'max(4.3rem, calc(env(safe-area-inset-top) + 3.6rem))' : 'max(3.6rem, calc(env(safe-area-inset-top) + 3.0rem))',
                paddingLeft: 'max(env(safe-area-inset-left), 14px)',
                paddingRight: 'max(env(safe-area-inset-right), 12px)'
              }}
            >
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    setActivePanel('farm');
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF8EE] border-2 border-[#6B4E37] border-b-[3px] shadow-sm active:translate-y-0.5"
                  title="Mở Nông Trại & Kho Lạnh"
                >
                  {unlockedIngredients.map((ing) => {
                    const qty = state.coldStorage?.stock?.[ing.id] ?? 0;
                    const low = qty < 5;
                    return (
                      <span
                        key={ing.id}
                        className={`flex items-center gap-0.5 text-[10.5px] font-black tabular-nums ${
                          low ? 'text-[#DC2626]' : 'text-[#4A3525]'
                        }`}
                      >
                        <IngredientSvg ingredientId={ing.id} size={13} />
                        <span>{qty}</span>
                      </span>
                    );
                  })}
                </button>

                {criticBuffSec > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#6D28D9] text-[#FEF08A] border border-[#FEF08A] text-[9.5px] font-black">
                    ★ +25% ({criticBuffSec}s)
                  </span>
                )}
              </div>

              {currentMission && (
                <button
                  type="button"
                  onClick={handleClaimMission}
                  className={`pointer-events-auto max-w-[340px] min-h-[36px] px-2.5 py-1 rounded-xl border-2 border-[#6B4E37] border-b-[3px] flex items-center gap-2 text-left active:translate-y-0.5 ${
                    missionDone ? 'bg-[#FEF08A]' : 'bg-[#FFF8EE]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[10.5px] font-black text-[#4A3525] truncate leading-tight">
                      {currentMission.title} ({missionCur}/{currentMission.target})
                    </div>
                    <div className="mt-0.5 h-1.5 rounded-full bg-[#E5D5C5] border border-[#4A3525]/20 overflow-hidden">
                      <div
                        className={`h-full ${missionDone ? 'bg-[#16A34A]' : 'bg-[#F59E0B]'}`}
                        style={{ width: `${Math.min(100, Math.round((missionCur / currentMission.target) * 100))}%` }}
                      />
                    </div>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-black ${
                      missionDone
                        ? 'bg-[#22C55E] text-white border-b-2 border-[#166534]'
                        : 'bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/30'
                    }`}
                  >
                    {missionDone ? '✓ Nhận!' : `+${formatCurrency(currentMission.rewardCash, curLocIdx)}`}
                  </span>
                </button>
              )}
            </div>
          </>

      {/* 2C. THANH 3 NÚT KỸ NĂNG QUẢN LÝ MÉP PHẢI (46x46px trên Tablet, tự ẩn gọn khi mở Side Drawer ngang!) */}
      {hiredManagers.length > 0 && !(isTabletLandscape && (activePanel || mapModalOpen)) && (
        <div
          className="fixed right-2.5 z-20 flex flex-col gap-2 pointer-events-none"
          style={{ top: 'max(6.8rem, calc(env(safe-area-inset-top) + 6.2rem))' }}
        >
          {hiredManagers.map((m) => {
            const activeRem = Math.ceil(simRef.current?.skillTimers?.[m.id] || 0);
            const cdRem = Math.ceil(simRef.current?.skillCooldowns?.[m.id] || 0);
            const ready = activeRem === 0 && cdRem === 0;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleActivateManagerSkill(m.id)}
                className={`pointer-events-auto relative rounded-full border-2 flex items-center justify-center shadow-md active:scale-90 ${
                  isTablet ? 'w-[46px] h-[46px]' : 'w-10 h-10'
                } ${
                  activeRem > 0
                    ? 'bg-[#FEF08A] border-[#CA8A04]'
                    : ready
                    ? 'bg-[#FFF8EE] border-[#F59E0B] ring-2 ring-[#FEF08A]'
                    : 'bg-[#E2E8F0] border-[#4A3525]/60 opacity-85'
                }`}
                title={`${m.name}: ${m.skillName}`}
              >
                <ManagerAvatarSvg mgrId={m.id} size={isTablet ? 34 : 30} />
                {(activeRem > 0 || cdRem > 0) && (
                  <span className="absolute -bottom-1 px-1 rounded-full bg-[#4A3525] text-[#FEF08A] text-[8px] font-black tabular-nums">
                    {activeRem > 0 ? `${activeRem}s` : `${cdRem}s`}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Banner Khách Đặc Biệt (Nhà Phê Bình / Nhà Đầu Tư) */}
      {specialBanner && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-[#6D28D9] text-[#FEF08A] text-xs font-black shadow-lg border-2 border-[#FEF08A] whitespace-nowrap pointer-events-none"
          style={{ top: 'max(7.2rem, calc(env(safe-area-inset-top) + 6.5rem))' }}
        >
          {specialBanner}
        </div>
      )}

      {/* Toast thông báo nổi */}
      {toast && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-[#4A3525] text-[#FEF08A] text-xs font-black shadow-lg border-2 border-[#FDE68A] whitespace-nowrap pointer-events-none"
          style={{ top: 'max(8.8rem, calc(env(safe-area-inset-top) + 8.0rem))' }}
        >
          {toast}
        </div>
      )}

      {/* 3. FLOATING TACTILE DOCK 5 NÚT ĐÁY (Nền gỗ kem ấm + đế nổi border-b-5 + icon theo quốc gia!) */}
      <div
        className={`fixed z-[215] pointer-events-none transition-all duration-200 ${
          isTabletLandscape && (activePanel || mapModalOpen)
            ? 'left-3 w-[min(52vw,520px)]'
            : 'left-1/2 -translate-x-1/2 w-[min(95vw,560px)]'
        }`}
        style={{ bottom: 'max(env(safe-area-inset-bottom), 12px)' }}
      >
        <div className="pointer-events-auto grid grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-[#F6E9D7] border-2 border-[#6B4E37] border-b-[5px] border-b-[#4A3322]">
          {[
            { id: 'dining', label: 'Phòng Ăn', icon: curLocIdx === 1 ? '🍝' : '🍣' },
            { id: 'kitchen', label: 'Nhà Bếp', icon: curLocIdx === 1 ? '🔥' : '🔪' },
            { id: 'farm', label: 'Nông Trại', icon: curLocIdx === 1 ? '🍅' : '🌾', alert: hasLowStock, dotColor: 'bg-[#EF4444]' },
            { id: 'staff', label: 'Nhân Sự', icon: '👨‍🍳', alert: canHireAnyMgr, dotColor: 'bg-[#F59E0B]' },
            {
              id: 'business',
              label: 'Kinh Doanh',
              icon: curLocIdx === 1 ? '🏛️' : '🏮',
              alert: hasBizAlert,
              dotColor: 'bg-[#F97316]'
            }
          ].map((btn) => {
            const isSelected = activePanel === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  setActivePanel((prev) => (prev === btn.id ? null : btn.id));
                }}
                className={`relative rounded-xl border-2 border-[#6B4E37] border-b-[3px] text-[#4A3525] font-black active:translate-y-0.5 whitespace-nowrap flex flex-col items-center justify-center leading-tight ${
                  isSelected ? 'bg-[#FFE5A3] border-[#4A3525]' : 'bg-[#FFF8EE] hover:bg-[#FEF3C7]'
                } ${
                  isTablet ? 'min-h-[52px] px-1 text-[11px]' : 'py-1.5 px-0.5 text-[9.5px]'
                }`}
              >
                {btn.alert && (
                  <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${btn.dotColor || 'bg-[#F97316]'} border-2 border-white`} />
                )}
                <span className={isTablet ? 'text-sm leading-none mb-0.5' : 'text-xs leading-none mb-0.5'}>{btn.icon}</span>
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. BOTTOM SHEET / SIDE DRAWER NÂNG CẤP */}
      <SushiPanels
        activePanel={activePanel}
        initialSubTab={panelSubTab}
        state={state}
        simRef={simRef}
        onClose={() => {
          setActivePanel(null);
          setPanelSubTab(null);
        }}
        onUnlockTeppanWing={handleUnlockTeppanWing}
        onUnlockTeppanTable={handleUnlockTeppanTable}
        onUpgradeTeppanTable={handleUpgradeTeppanTable}
        onHireTeppanChef={handleHireTeppanChef}
        onUpgradeTeppanChefSpeed={handleUpgradeTeppanChefSpeed}
        onHireTeppanWaiter={handleHireTeppanWaiter}
        onUpgradeTeppanWaiterSpeed={handleUpgradeTeppanWaiterSpeed}
        onUnlockTeppanDish={handleUnlockTeppanDish}
        onUpgradeTeppanDish={handleUpgradeTeppanDish}
        onUnlockRamenWing={handleUnlockRamenWing}
        onUnlockRamenTable={handleUnlockRamenTable}
        onUpgradeRamenTable={handleUpgradeRamenTable}
        onHireRamenChef={handleHireRamenChef}
        onUpgradeRamenChefSpeed={handleUpgradeRamenChefSpeed}
        onHireRamenWaiter={handleHireRamenWaiter}
        onUpgradeRamenWaiterSpeed={handleUpgradeRamenWaiterSpeed}
        onUnlockRamenDish={handleUnlockRamenDish}
        onUpgradeRamenDish={handleUpgradeRamenDish}
        onUnlockTeahouseWing={handleUnlockTeahouseWing}
        onUnlockTeahouseTable={handleUnlockTeahouseTable}
        onUpgradeTeahouseTable={handleUpgradeTeahouseTable}
        onHireTeahouseChef={handleHireTeahouseChef}
        onUpgradeTeahouseChefSpeed={handleUpgradeTeahouseChefSpeed}
        onHireTeahouseWaiter={handleHireTeahouseWaiter}
        onUpgradeTeahouseWaiterSpeed={handleUpgradeTeahouseWaiterSpeed}
        onUnlockTeahouseDish={handleUnlockTeahouseDish}
        onUpgradeTeahouseDish={handleUpgradeTeahouseDish}
        onUnlockKaisekiWing={handleUnlockKaisekiWing}
        onUnlockKaisekiTable={handleUnlockKaisekiTable}
        onUpgradeKaisekiTable={handleUpgradeKaisekiTable}
        onHireKaisekiChef={handleHireKaisekiChef}
        onUpgradeKaisekiChefSpeed={handleUpgradeKaisekiChefSpeed}
        onHireKaisekiWaiter={handleHireKaisekiWaiter}
        onUpgradeKaisekiWaiterSpeed={handleUpgradeKaisekiWaiterSpeed}
        onUnlockKaisekiDish={handleUnlockKaisekiDish}
        onUpgradeKaisekiDish={handleUpgradeKaisekiDish}
        onUnlockPastaWing={handleUnlockPastaWing}
        onUnlockPastaTable={handleUnlockPastaTable}
        onUpgradePastaTable={handleUpgradePastaTable}
        onHirePastaChef={handleHirePastaChef}
        onUpgradePastaChefSpeed={handleUpgradePastaChefSpeed}
        onHirePastaWaiter={handleHirePastaWaiter}
        onUpgradePastaWaiterSpeed={handleUpgradePastaWaiterSpeed}
        onUnlockPastaDish={handleUnlockPastaDish}
        onUpgradePastaDish={handleUpgradePastaDish}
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
        onUnlockFarmPlot={handleUnlockFarmPlot}
        onUpgradePlotYield={handleUpgradePlotYield}
        onUpgradePlotSpeed={handleUpgradePlotSpeed}
        onManualHarvestPlot={handleManualHarvestPlot}
        onUpgradeColdStorage={handleUpgradeColdStorage}
        onHireFarmer={handleHireFarmer}
        onUpgradeFarmerSpeed={handleUpgradeFarmerSpeed}
        onUpgradeFarmerCarry={handleUpgradeFarmerCarry}
        onUnlockKaiten={handleUnlockKaiten}
        onBuyKaitenSeat={handleBuyKaitenSeat}
        onUpgradeKaitenBeltSpeed={handleUpgradeKaitenBeltSpeed}
        onUpgradeKaitenChefSpeed={handleUpgradeKaitenChefSpeed}
        onUpgradeKaitenGoldPlate={handleUpgradeKaitenGoldPlate}
        onUnlockHotKitchen={handleUnlockHotKitchen}
        onHireHotChef={handleHireHotChef}
        onUpgradeHotKitchenSpeed={handleUpgradeHotKitchenSpeed}
        onUnlockVipRoom={handleUnlockVipRoom}
        onBuyVipTable={handleBuyVipTable}
        onUpgradeVipLuxury={handleUpgradeVipLuxury}
        onUnlockTakeaway={handleUnlockTakeaway}
        onUpgradeTakeawaySpeed={handleUpgradeTakeawaySpeed}
        onUpgradeTakeawayQueue={handleUpgradeTakeawayQueue}
        onBuyScooter={handleBuyScooter}
        onUpgradeDeliverySpeed={handleUpgradeDeliverySpeed}
        onDispatchOrder={handleDispatchOrder}
        onHireManager={handleHireManager}
        onUpgradeManager={handleUpgradeManager}
        onActivateManagerSkill={handleActivateManagerSkill}
        onUpgradeMarketing={handleUpgradeMarketing}
        onBoostMarketing={handleBoostMarketing}
        onUpgradeResearch={handleUpgradeResearch}
        onExpandRestaurant={handleExpandRestaurant}
        onUnlockOffline={handleUnlockOffline}
        onUpgradeOldTownZone={handleUpgradeOldTownZone}
        onUpgradeFarmQuality={handleUpgradeFarmQuality}
        onUpgradePremiumFish={handleUpgradePremiumFish}
        onRequestResetSushi={() => {
          soundEngine.play('tap');
          setResetConfirmOpen(true);
        }}
      />

      {/* 4A. BẢN ĐỒ ĐẾ CHẾ 5 NHÀ HÀNG NHẬT BẢN */}
      <SushiEmpireMapModal
        open={mapModalOpen}
        state={state}
        onClose={() => setMapModalOpen(false)}
        onSwitchLocation={handleSwitchLocation}
        onUnlockLocation={handleUnlockLocation}
      />

      {/* 4B. POPUP NHÀ ĐẦU TƯ PHỐ CỔ (CHỌN 1 TRONG 2 GÓI TÀI TRỢ) */}
      {investorPopup && (
        <div
          className="fixed inset-0 z-[220] bg-[#1E140E]/60 flex items-center justify-center p-4"
          onPointerDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (performance.now() - investorOpenedAtRef.current < 350) return;
            setInvestorPopup(false);
          }}
        >
          <div
            className="w-[92vw] max-w-[440px] max-h-[86dvh] overflow-y-auto rounded-3xl bg-[#FFF9F2] border-[3px] border-[#4A3525] p-4 text-center shadow-2xl space-y-3 text-[#4A3525]"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs font-black uppercase tracking-wide text-[#1E3A8A]">
              Nhà Đầu Tư Phố Cổ
            </div>
            <div className="text-xs text-[#7A5C43]">
              Quán Sushi của bạn phát triển rất ấn tượng! Hãy chọn <b>1 trong 2 gói tài trợ</b> miễn phí:
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleChooseInvestorGrant('cash')}
                className="w-full py-2.5 px-3 rounded-2xl bg-[#FEF08A] text-[#4A3525] font-black text-xs border-2 border-[#4A3525] shadow-[0_3px_0_#4A3525]"
              >
                Gói Vốn Tươi: +{formatCurrency(Math.max(250, Math.round(incomePerMin * 1.2)), curLocIdx)}
              </button>
              <button
                type="button"
                onClick={() => handleChooseInvestorGrant('stock')}
                className="w-full py-2.5 px-3 rounded-2xl bg-[#DCFCE7] text-[#15803D] font-black text-xs border-2 border-[#4A3525] shadow-[0_3px_0_#4A3525]"
              >
                Gói Tiếp Tế: +50% Kho Lạnh Tất Cả Nguyên Liệu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5B. HỘP THOẠI XÁC NHẬN 2 BƯỚC RESET RIÊNG DỮ LIỆU TIỆM SUSHI MOCHI */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-[230] bg-[#1E140E]/65 flex items-center justify-center p-4"
          onPointerDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (performance.now() - resetOpenedAtRef.current < 350) return;
            setResetConfirmOpen(false);
          }}
        >
          <div
            className="w-[92vw] max-w-[440px] max-h-[86dvh] overflow-y-auto rounded-3xl bg-[#FFF9F2] border-[3px] border-[#B91C1C] p-4 text-center shadow-2xl space-y-3 text-[#4A3525]"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-sm font-black text-[#B91C1C]">
              Xác Nhận Reset Tiệm Sushi Mochi?
            </div>
            <p className="text-[11.5px] font-bold text-[#7A5C43] leading-relaxed">
              Chỉ xóa toàn bộ tiến độ của <b>Tiệm Sushi Mochi</b> trên server để chơi lại từ đầu. <b>Nhà Chung, Siêu Thị, Bếp Nướng và Tôm Chạy Phố được giữ nguyên 100%.</b>
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="py-2 rounded-2xl bg-[#F3E5D8] text-[#4A3525] font-black text-xs border-2 border-[#4A3525]"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                onClick={handleManualResetSushi}
                className="py-2 rounded-2xl bg-[#DC2626] text-white font-black text-xs border-2 border-[#7F1D1D] shadow-[0_2px_0_#7F1D1D] active:translate-y-0.5"
              >
                Reset Ngay!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. POPUP DOANH THU NGOẠI TUYẾN TÁCH VÍ TỪNG QUỐC GIA ($ NHẬT / € Ý) */}
      {offlinePopup && (
        <div className="fixed inset-0 z-[220] bg-[#1E140E]/60 flex items-center justify-center p-4">
          <div className="w-[92vw] max-w-[440px] max-h-[86dvh] overflow-y-auto rounded-3xl bg-[#FFF9F2] border-[3px] border-[#4A3525] p-4 text-center shadow-2xl space-y-2.5 text-[#4A3525]">
            <div className="text-xs font-black uppercase tracking-wide text-[#D97706]">
              Doanh Thu Khi Vắng Mặt
            </div>
            <div className="text-xs text-[#7A5C43]">
              Đế Chế Ẩm Thực tự vận hành trong <b>{offlinePopup.minutes} phút</b> (tối đa {offlinePopup.maxHours || 2} giờ)!
            </div>
            <div className="p-2.5 rounded-2xl bg-white border border-[#4A3525]/15 text-[12px] font-bold space-y-1.5 text-left">
              {(offlinePopup.perLocation && offlinePopup.perLocation.length > 0
                ? offlinePopup.perLocation
                : [{ locIdx: curLocIdx, countryName: curLoc.countryName, gain: offlinePopup.gain, isActive: true }]
              ).map((entry) => (
                <div key={entry.locIdx} className="flex items-center justify-between gap-2">
                  <span className="text-[#4A3525] font-extrabold">
                    {entry.countryName} {entry.isActive ? '' : '(60%)'}:
                  </span>
                  <span className="font-black text-[#15803D] tabular-nums">
                    +{formatCurrency(entry.gain, entry.locIdx)}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.play('cashRegister');
                mutateAndSave((prev) => {
                  const entries =
                    offlinePopup.perLocation && offlinePopup.perLocation.length > 0
                      ? offlinePopup.perLocation
                      : [{ locIdx: prev.currentLocation || 0, gain: offlinePopup.gain }];
                  const nextLocData = { ...(prev.locationsData || {}) };
                  let nextCash = prev.cash;
                  let nextTotalEarned = prev.totalEarned;
                  entries.forEach((entry) => {
                    if (!entry.gain || entry.gain <= 0) return;
                    if (entry.locIdx === (prev.currentLocation || 0)) {
                      nextCash += entry.gain;
                      nextTotalEarned += entry.gain;
                    } else if (nextLocData[entry.locIdx]) {
                      nextLocData[entry.locIdx] = {
                        ...nextLocData[entry.locIdx],
                        cash: (nextLocData[entry.locIdx].cash || 0) + entry.gain,
                        totalEarned: (nextLocData[entry.locIdx].totalEarned || 0) + entry.gain
                      };
                    }
                  });
                  return {
                    ...prev,
                    cash: nextCash,
                    totalEarned: nextTotalEarned,
                    locationsData: nextLocData
                  };
                });
                setOfflinePopup(null);
              }}
              className="w-full py-2.5 rounded-2xl bg-[#22C55E] text-white font-black text-xs border-2 border-[#4A3525] shadow-[0_3px_0_#4A3525]"
            >
              Nhận Tiền Về Từng Ví!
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
