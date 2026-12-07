import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  Lightbulb,
  Megaphone,
  Truck,
  Map,
  Coins,
  Sparkles,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
  Crown,
  Users,
  Zap,
  ShieldAlert,
  Star
} from 'lucide-react';
import {
  ISO_LAYOUT,
  ZONES,
  DEPARTMENTS,
  ZONE_SKILLS,
  MISSIONS,
  BRANCHES,
  ACHIEVEMENTS,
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
  getTodayStr,
  createInitialTycoonState,
  normalizeTycoonState,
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
  estimateIncomePerMin,
  estimateEmpireIncomePerMin,
  computeTycoonOfflineEarnings,
  createFreshBranchData,
  extractBranchSnapshot,
  applyBranchSnapshot,
  getBranchCostFloor,
  getDeptStarInfo,
  FRIDGE_PERK_ITEMS
} from './tycoonConfig';
import {
  INITIAL_MIGRATION_STOCK,
  MAX_WAREHOUSE_LEVEL,
  AUTO_RESTOCK_UNLOCK_LV,
  AUTO_RESTOCK_SURCHARGE,
  FLASH_BROKER_MAX_PER_CYCLE,
  getSupplierById,
  getWarehouseCapacity,
  getWarehouseUpgradeCost,
  getDeliveryEtaSec,
  getMarketBucket,
  getDeptMarketSnapshot,
  getUnitPurchaseInfo,
  getDeptTotalStock,
  consumeDeptStockInPlace,
  addDeptStockInPlace,
  getBranchInventorySummary,
  getMarketPreviewParam,
  createDeptStockEntry
} from './supplyMarketSystem';
import {
  createSimulationWorld,
  spawnBuildDust,
  cleanTrashById,
  bustThief,
  addFloater,
  triggerBossSprint,
  triggerFestivalBurst
} from './tycoonEngine';
import {
  RARITY_META,
  MAX_GEAR_LEVEL,
  MAX_DAILY_WOOD_CHEST_BUY,
  rollChestDrop,
  getGearUpgradeCost
} from './bossGearData';
import { BossMochiPreviewSVG } from './bossMochi2D';
import BossGearModal from './BossGearModal';
import {
  RAINBOW_DURATION_MS,
  TERU_COOLDOWN_MS,
  getCurrentWeatherSnapshot,
  formatCountdownMmSs
} from './weatherSystem';
import WeatherModal, { WeatherIconSVG } from './WeatherModal';
import {
  createInitialPhoneState,
  normalizePhoneState,
  getPhonePreviewFlag,
  pickNextDilemma,
  computeMapsBreakdown,
  generateContextualReview,
  buildPreviewPhoneState,
  requestAiCustomerReview,
  MAX_RECENT_CHATS,
  MAX_RECENT_REVIEWS
} from './phoneSystem';
import MochiPhoneModal, { PhoneIconSVG } from './MochiPhoneModal';
import {
  createInitialCoopSupply,
  normalizeCoopSupply,
  buildPreviewCoopSupply,
  getSupplyPreviewFlag,
  DROP_PACK_BY_ID,
  MAX_DAILY_PARTNER_DROPS,
  PARTNER_DROP_COOLDOWN_MS,
  DAILY_PATE_COIN_CAP,
  getPartnerDropSendCost
} from './coopSupplySystem';
import { PartnerDropModal, PateStandPanel } from './PartnerDropModal';
import {
  createInitialVipCodex,
  normalizeVipCodex,
  buildPreviewVipCodex,
  getCodexPreviewFlag,
  getVipTier,
  getCharmCopiesNeeded,
  getClawTokenBuyCost,
  rollClawAttempt,
  rollClawFastFive,
  computeCodexPermanentStats,
  MAX_CHARM_LEVEL,
  MAX_DAILY_TOKEN_BUY
} from './vipCodexSystem';
import { ClawVipIconSVG } from './vipCodex2D';
import VipClawModal from './VipClawModal';
import {
  FAIR_MAX_POINTS,
  FESTIVAL_COOLDOWN_MS,
  FESTIVAL_BUFF_DURATION_MS,
  FESTIVAL_POINTS_REWARD,
  getWeekendFairSchedule,
  createInitialWeekendFair,
  normalizeWeekendFair,
  buildPreviewWeekendFair,
  getUnclaimedFairMilestones
} from './weekendFairSystem';
import { FairThemeIconSVG } from './weekendFair2D';
import WeekendFairModal from './WeekendFairModal';
import IsometricCanvas from './IsometricCanvas';
import {
  DepartmentPanel,
  ZoneUnlockPanel,
  ParkingPanel,
  CheckoutPanel,
  BottomFeaturePanel,
  OfflineEarningsModal
} from './TycoonPanels';
import { normalizeFridge } from '../../../data/cookingData';
import { normalizeInventoryList } from '../../../utils/gameLogic';
import { updateRoomFields, setupMartPresence } from '../../../services/firebase';
import { soundEngine } from '../../../services/soundEngine';

const QUICK_JUMPS = ISO_LAYOUT.zoneCenters;

// Hiệu ứng Rolling Number (đếm lướt tiền mặt mượt ~250ms trên HUD, không rung ngang với tabular-nums)
function useRollingNumber(targetValue) {
  const [display, setDisplay] = useState(targetValue);
  const currentRef = useRef(targetValue);
  const rafRef = useRef(0);

  useEffect(() => {
    const startVal = currentRef.current;
    const endVal = Number(targetValue) || 0;
    const diff = endVal - startVal;
    if (Math.abs(diff) < 1) {
      currentRef.current = endVal;
      setDisplay(endVal);
      return;
    }

    const startTime = performance.now();
    const dur = 240;
    cancelAnimationFrame(rafRef.current);

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      const val = startVal + diff * ease;
      currentRef.current = val;
      setDisplay(val);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = endVal;
        setDisplay(endVal);
      }
    };
    rafRef.current = requestAnimationFrame(step);

    return () => cancelAnimationFrame(rafRef.current);
  }, [targetValue]);

  return display;
}

// Dẫn camera đến đúng công trình của Nhiệm Vụ hiện tại khi chạm vào thẻ Nhiệm Vụ chưa hoàn thành
function getMissionJumpTarget(mission) {
  if (!mission) return null;
  const title = (mission.title || '').toLowerCase();
  if (title.includes('bãi đỗ')) return QUICK_JUMPS[0];
  if (title.includes('thu ngân') || title.includes('tự thanh toán')) return QUICK_JUMPS[1];
  if (title.includes('khu 2') || title.includes('trà sữa') || title.includes('thú cưng') || title.includes('hiệu sách') || title.includes('đồ chơi')) {
    return QUICK_JUMPS[3];
  }
  if (title.includes('khu 3') || title.includes('nước hoa') || title.includes('điện máy') || title.includes('thời trang') || title.includes('trang sức')) {
    return QUICK_JUMPS[4];
  }
  return QUICK_JUMPS[2];
}

export default function SupermarketTycoonGame({
  roomId,
  roomData,
  playerRole = 'player1',
  playerName = 'Bạn',
  onExit,
  onExitToKitchen,
  onExitToLivingDecor
}) {
  const isAnyPreview = Boolean(
    getMarketPreviewParam() ||
      getPhonePreviewFlag() ||
      getSupplyPreviewFlag() ||
      getCodexPreviewFlag() ||
      getWeekendFairSchedule(Date.now()).isPreview ||
      (typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('hardcorePreview') === '1')
  );

  // Lazy initializer cho useState: CHỈ chạy 1 lần lúc mount (không chạy lại mỗi frame render!)
  const [state, setState] = useState(() => {
    const base = normalizeTycoonState(roomData?.minigames?.supermarketTycoon);
    const phone = normalizePhoneState(roomData?.minigames?.supermarketTycoon?.phone);
    const pRole = playerRole === 'player1' ? 'player2' : 'player1';
    const pName = roomData?.players?.[pRole]?.name || 'Nửa Kia';
    const coopSupply = getSupplyPreviewFlag()
      ? buildPreviewCoopSupply(getTodayStr(), pName, Date.now())
      : normalizeCoopSupply(roomData?.minigames?.supermarketTycoon?.coopSupply, getTodayStr());
    const vipCodex = getCodexPreviewFlag()
      ? buildPreviewVipCodex(getTodayStr())
      : normalizeVipCodex(roomData?.minigames?.supermarketTycoon?.vipCodex, getTodayStr());
    const initFairSched = getWeekendFairSchedule(Date.now());
    const weekendFair = initFairSched.isPreview
      ? buildPreviewWeekendFair(initFairSched.eventId)
      : normalizeWeekendFair(roomData?.minigames?.supermarketTycoon?.weekendFair, initFairSched.eventId);
    let nextInit = { ...base, phone, coopSupply, vipCodex, weekendFair };
    const isHardcorePreview =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('hardcorePreview') === '1';
    if (isHardcorePreview) {
      nextInit = {
        ...nextInit,
        cash: Math.max(nextInit.cash, 350000),
        departments: {
          ...nextInit.departments,
          bakery: { ...nextInit.departments.bakery, level: Math.max(nextInit.departments.bakery?.level || 1, 25) },
          produce: { ...nextInit.departments.produce, level: Math.max(nextInit.departments.produce?.level || 0, 25) },
          meat: { ...nextInit.departments.meat, level: Math.max(nextInit.departments.meat?.level || 0, 15) }
        },
        parking: { ...nextInit.parking, slots: Math.max(nextInit.parking?.slots || 4, 10) },
        checkout: { ...nextInit.checkout, lanes: Math.max(nextInit.checkout?.lanes || 1, 2) },
        bossGear: {
          ...nextInit.bossGear,
          chests: { wood: 6, gold: 4 }
        },
        vipCodex: {
          ...nextInit.vipCodex,
          tokens: 10
        },
        phone: {
          ...nextInit.phone,
          rating: 3.0,
          goodwill: 0.35
        }
      };
    }
    if (getMarketPreviewParam()) {
      const nextDepts = {
        ...nextInit.departments,
        bakery: { ...(nextInit.departments.bakery || {}), level: Math.max(nextInit.departments.bakery?.level || 1, 20), staff: Math.max(nextInit.departments.bakery?.staff || 1, 2) },
        produce: { ...(nextInit.departments.produce || {}), level: Math.max(nextInit.departments.produce?.level || 0, 15), staff: Math.max(nextInit.departments.produce?.staff || 1, 2) },
        meat: { ...(nextInit.departments.meat || {}), level: Math.max(nextInit.departments.meat?.level || 0, 12), staff: 1 }
      };
      const nextInv = {
        ...(nextInit.inventory || {}),
        bakery: { stock: 0, standardStock: 0, premiumStock: 0 }, // HẾT HÀNG!
        produce: { stock: 5, standardStock: 0, premiumStock: 0 }, // Sắp hết + GIÁ ĐÁY 0.68x
        meat: { stock: 22, standardStock: 0, premiumStock: 0 } // SỐT GIÁ 1.38x
      };
      const cn2Snap = nextInit.branchesData?.[1] || createFreshBranchData();
      const nextUnlockedBr = Array.from(new Set([...(nextInit.unlockedBranches || [0]), 0, 1])).sort((a, b) => a - b);
      nextInit = {
        ...nextInit,
        cash: Math.max(nextInit.cash, 250000),
        departments: nextDepts,
        inventory: nextInv,
        parking: { ...nextInit.parking, slots: Math.max(nextInit.parking?.slots || 4, 8) },
        checkout: { ...nextInit.checkout, lanes: Math.max(nextInit.checkout?.lanes || 1, 2) },
        unlockedBranches: nextUnlockedBr,
        branchesData: {
          ...(nextInit.branchesData || {}),
          0: { ...(nextInit.branchesData?.[0] || {}), departments: nextDepts, inventory: nextInv, warehouseLv: nextInit.warehouseLv || 1 },
          1: cn2Snap
        }
      };
    }
    if (getPhonePreviewFlag()) {
      const wSnap = getCurrentWeatherSnapshot(roomId, nextInit.weatherOverride, Date.now());
      const perMin = estimateIncomePerMin(nextInit, { activeBuffs: { weatherType: wSnap.type } });
      nextInit = {
        ...nextInit,
        phone: buildPreviewPhoneState(nextInit, wSnap.type, pName, perMin, Date.now())
      };
    }
    return nextInit;
  });
  const [zoom, setZoom] = useState(0.82);
  const [jumpTarget, setJumpTarget] = useState(null);
  const [activeZone, setActiveZone] = useState('zone1');
  const [selectedTarget, setSelectedTarget] = useState(null); // { type: 'department'|'zone'|'parking'|'checkout'|'delivery'|'pateStand', id? }
  const [bottomPanel, setBottomPanel] = useState(null); // 'managers'|'research'|'marketing'|'delivery'|'branches'|'coop'
  const [coopInitialTab, setCoopInitialTab] = useState('hub');
  const [bossGearModalOpen, setBossGearModalOpen] = useState(false);
  const [weatherModalOpen, setWeatherModalOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [partnerDropModalOpen, setPartnerDropModalOpen] = useState(false);
  const [vipClawModalOpen, setVipClawModalOpen] = useState(false);
  const [vipClawInitialTab, setVipClawInitialTab] = useState('claw');
  const [weekendFairModalOpen, setWeekendFairModalOpen] = useState(false);
  const [offlineReport, setOfflineReport] = useState(null);
  const [vipAvailable, setVipAvailable] = useState(false);
  const [vipBoostLeft, setVipBoostLeft] = useState(0);
  const [deliveryReady, setDeliveryReady] = useState(false);
  const [thiefAlert, setThiefAlert] = useState(false);
  const [droneAlert, setDroneAlert] = useState(false);
  const [inspectorLeft, setInspectorLeft] = useState(0);
  const [cleanliness, setCleanliness] = useState(() => state.operations?.cleanliness ?? 100);
  const [nowTs, setNowTs] = useState(Date.now());
  const [toast, setToast] = useState(null);

  // Thời điểm hết hạn của 3 Kỹ Năng Chủ Động (local timer mượt)
  const [skillEnds, setSkillEnds] = useState({ zone1: 0, zone2: 0, zone3: 0 });

  const stateRef = useRef(state);
  stateRef.current = state;
  const roomCoinsRef = useRef(roomData?.coins || 0);
  roomCoinsRef.current = roomData?.coins || 0;
  const worldRef = useRef(null);
  if (!worldRef.current) worldRef.current = createSimulationWorld();

  const dirtyCashRef = useRef(0);
  const offlineCheckedRef = useRef(false);
  const lastLocalWriteIdRef = useRef('');
  const lastCashSfxAtRef = useRef(0);
  const cleanlinessRef = useRef(cleanliness);

  const partnerRole = playerRole === 'player1' ? 'player2' : 'player1';
  const partnerName = roomData?.players?.[partnerRole]?.name || 'Đối tác';
  const remoteTycoon = roomData?.minigames?.supermarketTycoon;
  const isCoopShift = Boolean(remoteTycoon?.activeInMart?.[partnerRole]);
  const isVipBoost = vipBoostLeft > 0;
  const petName = roomData?.pet?.name || 'Mochi';

  const weatherSnapshot = getCurrentWeatherSnapshot(roomId, state.weatherOverride, nowTs);
  const prevWeatherTypeRef = useRef(weatherSnapshot.type);
  useEffect(() => {
    if (prevWeatherTypeRef.current !== weatherSnapshot.type) {
      prevWeatherTypeRef.current = weatherSnapshot.type;
      soundEngine.play(weatherSnapshot.type === 'rainbow' ? 'rainbowChime' : 'weatherShift');
    }
  }, [weatherSnapshot.type]);

  const activePhoneBuff =
    state.phone?.activeBuff && (state.phone.activeBuff.expiresAt || 0) > nowTs
      ? state.phone.activeBuff
      : null;

  const activePartnerBuff =
    state.coopSupply?.partnerBuff && (state.coopSupply.partnerBuff.expiresAt || 0) > nowTs
      ? state.coopSupply.partnerBuff
      : null;

  const fairSchedule = getWeekendFairSchedule(nowTs);
  const fairFestivalActive = Boolean(
    fairSchedule.isActive && (state.weekendFair?.festivalBuffUntil || 0) > nowTs
  );

  const activeBuffs = {
    zone1SpeedActive: skillEnds.zone1 > nowTs,
    zone2DiscountActive: skillEnds.zone2 > nowTs,
    zone3TipActive: skillEnds.zone3 > nowTs,
    rushHourActive: (state.rushHour?.activeUntil || 0) > nowTs,
    inspectorActive: (state.inspectorBonusUntil || 0) > nowTs,
    weatherType: weatherSnapshot.type,
    phoneBuff: activePhoneBuff,
    partnerBuff: activePartnerBuff,
    fairSchedule,
    fairFestivalActive
  };

  const toastTimerRef = useRef(null);
  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2900);
  }, []);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  // 1. Presence Ca Trực Đôi x2.5
  useEffect(() => {
    if (!roomId || !playerRole) return;
    return setupMartPresence(roomId, playerRole);
  }, [roomId, playerRole]);

  // 2. Doanh thu ngoại tuyến 1 lần khi mở siêu thị
  useEffect(() => {
    if (offlineCheckedRef.current || isAnyPreview) return;
    offlineCheckedRef.current = true;
    const off = computeTycoonOfflineEarnings(stateRef.current, Date.now());
    if (off.elapsedSec >= 120 && off.earned > 0) {
      setOfflineReport(off);
    }
  }, [isAnyPreview]);

  // 3. Đồng bộ nâng cấp realtime từ người chơi thứ 2 (bỏ qua echo của chính mình!)
  useEffect(() => {
    if (!remoteTycoon) return;
    if (remoteTycoon.lastWriteId && remoteTycoon.lastWriteId === lastLocalWriteIdRef.current) {
      return;
    }
    if (remoteTycoon.lastWriter === playerRole) {
      return;
    }
    const norm = normalizeTycoonState(remoteTycoon);
    const unsynced = dirtyCashRef.current;
    setState({
      ...norm,
      phone: normalizePhoneState(remoteTycoon.phone),
      coopSupply: getSupplyPreviewFlag()
        ? stateRef.current.coopSupply
        : normalizeCoopSupply(remoteTycoon.coopSupply),
      vipCodex: getCodexPreviewFlag()
        ? stateRef.current.vipCodex
        : normalizeVipCodex(remoteTycoon.vipCodex, getTodayStr()),
      weekendFair: getWeekendFairSchedule(Date.now()).isPreview
        ? stateRef.current.weekendFair
        : normalizeWeekendFair(
            remoteTycoon.weekendFair,
            getWeekendFairSchedule(Date.now()).eventId
          ),
      cash: norm.cash + unsynced,
      totalEarned: Math.max(norm.totalEarned + unsynced, norm.cash + unsynced)
    });
  }, [
    playerRole,
    remoteTycoon?.lastTickAt,
    remoteTycoon?.lastWriteId,
    remoteTycoon?.branchIndex,
    remoteTycoon?.weatherOverride?.expiresAt,
    remoteTycoon?.phone?.activeBuff?.expiresAt,
    remoteTycoon?.coopSupply?.pateStand?.jars,
    remoteTycoon?.coopSupply?.partnerDrop?.sentAt,
    remoteTycoon?.coopSupply?.partnerDrop?.claimed,
    remoteTycoon?.vipCodex?.tokens,
    remoteTycoon?.weekendFair?.points,
    remoteTycoon?.contributions?.player1,
    remoteTycoon?.contributions?.player2
  ]);

  // Flush gọn lên Firebase (5s/lần và ngay khi nâng cấp / thoát) — CHẶN ghi khi đang ở chế độ Preview URL!
  const flushToFirebase = useCallback(
    async (overrideState = null, extraRootUpdates = {}) => {
      if (!roomId || isAnyPreview) return;
      const snap = overrideState || stateRef.current;
      dirtyCashRef.current = 0;
      const now = Date.now();
      const writeId = `${playerRole}_${now}_${Math.random().toString(36).slice(2, 6)}`;
      lastLocalWriteIdRef.current = writeId;

      // Tự động lưu các Thành Tựu vừa mở khóa
      const nextAch = { ...(snap.achievements || {}) };
      ACHIEVEMENTS.forEach((a) => {
        if (!nextAch[a.id] && a.check(snap)) nextAch[a.id] = true;
      });

      const payload = {
        ...extraRootUpdates,
        'minigames/supermarketTycoon/cash': Math.floor(snap.cash),
        'minigames/supermarketTycoon/totalEarned': Math.floor(snap.totalEarned),
        'minigames/supermarketTycoon/branchIndex': snap.branchIndex,
        'minigames/supermarketTycoon/branchMedals': snap.branchMedals,
        'minigames/supermarketTycoon/unlockedBranches': snap.unlockedBranches || [snap.branchIndex || 0],
        'minigames/supermarketTycoon/branchesData': {
          ...(snap.branchesData || {}),
          [snap.branchIndex || 0]: extractBranchSnapshot(snap)
        },
        'minigames/supermarketTycoon/zones': snap.zones,
        'minigames/supermarketTycoon/departments': snap.departments,
        'minigames/supermarketTycoon/managers': snap.managers,
        'minigames/supermarketTycoon/zoneSkillsUsedAt': snap.zoneSkillsUsedAt,
        'minigames/supermarketTycoon/parking': snap.parking,
        'minigames/supermarketTycoon/checkout': snap.checkout,
        'minigames/supermarketTycoon/selfCheckout': snap.selfCheckout,
        'minigames/supermarketTycoon/operations': {
          ...(snap.operations || {}),
          cleanliness: cleanlinessRef.current
        },
        'minigames/supermarketTycoon/delivery': snap.delivery,
        'minigames/supermarketTycoon/wholesale': snap.wholesale,
        'minigames/supermarketTycoon/research': snap.research,
        'minigames/supermarketTycoon/marketing': snap.marketing,
        'minigames/supermarketTycoon/rushHour': snap.rushHour,
        'minigames/supermarketTycoon/inspectorBonusUntil': snap.inspectorBonusUntil,
        'minigames/supermarketTycoon/achievements': nextAch,
        'minigames/supermarketTycoon/missionIndex': snap.missionIndex,
        'minigames/supermarketTycoon/petPromoUsedAt': snap.petPromoUsedAt,
        'minigames/supermarketTycoon/contributions': snap.contributions,
        'minigames/supermarketTycoon/dailyExchange': snap.dailyExchange,
        'minigames/supermarketTycoon/coopOrder': snap.coopOrder,
        'minigames/supermarketTycoon/bossGear': snap.bossGear,
        'minigames/supermarketTycoon/weatherOverride': snap.weatherOverride || null,
        'minigames/supermarketTycoon/teruUsedAt': snap.teruUsedAt || 0,
        'minigames/supermarketTycoon/phone': snap.phone || createInitialPhoneState(),
        'minigames/supermarketTycoon/coopSupply': snap.coopSupply || createInitialCoopSupply(),
        'minigames/supermarketTycoon/vipCodex': snap.vipCodex || createInitialVipCodex(getTodayStr()),
        'minigames/supermarketTycoon/weekendFair':
          snap.weekendFair || createInitialWeekendFair(getWeekendFairSchedule(now).eventId),
        'minigames/supermarketTycoon/warehouseLv': Math.max(1, Math.min(MAX_WAREHOUSE_LEVEL, Number(snap.warehouseLv || 1))),
        'minigames/supermarketTycoon/inventory': snap.inventory || {},
        'minigames/supermarketTycoon/pendingShipments': Array.isArray(snap.pendingShipments) ? snap.pendingShipments : [],
        'minigames/supermarketTycoon/autoRestockEnabled': Boolean(snap.autoRestockEnabled),
        'minigames/supermarketTycoon/flashBought': snap.flashBought || {},
        'minigames/supermarketTycoon/lastWriter': playerRole,
        'minigames/supermarketTycoon/lastWriteId': writeId,
        'minigames/supermarketTycoon/lastTickAt': now
      };
      await updateRoomFields(roomId, payload).catch(() => {});
    },
    [roomId, playerRole, isAnyPreview]
  );

  useEffect(() => {
    const syncInt = setInterval(() => {
      if (dirtyCashRef.current > 0) flushToFirebase();
    }, 5000);
    return () => {
      clearInterval(syncInt);
      flushToFirebase();
    };
  }, [flushToFirebase]);

  // Đồng bộ snapshot từ Simulation World lên React HUD mỗi 200ms (KHÔNG re-render mỗi frame 60fps!)
  useEffect(() => {
    const hudInt = setInterval(() => {
      const w = worldRef.current;
      if (!w) return;
      const now = Date.now();
      const buf = w.hudBuffer;

      // Phát âm thanh máy tính tiền gọn nhẹ (tối đa 1 lần / 450ms), chuông Hoàn Hảo x6, Pate & VIP
      if (buf.vipArrivalSfxPending) {
        buf.vipArrivalSfxPending = false;
        soundEngine.play('vipArrival');
      }
      if (buf.pateSfxPending) {
        buf.pateSfxPending = false;
        soundEngine.play('pateSizzleSale');
      }
      if (buf.perfectSfxPending) {
        buf.perfectSfxPending = false;
        soundEngine.play('perfectChime');
      }
      if (buf.cashSfxPending) {
        buf.cashSfxPending = false;
        if (now - lastCashSfxAtRef.current >= 450) {
          lastCashSfxAtRef.current = now;
          soundEngine.play('cashRegister');
        }
      }

      // Đồng bộ độ sạch chỉ khi thay đổi
      if (w.cleanliness !== cleanlinessRef.current) {
        cleanlinessRef.current = w.cleanliness;
        setCleanliness(w.cleanliness);
      }

      const totalCashAdd = buf.cashDelta + buf.passiveCash;
      const servedBatch = buf.servedEvents;
      const pateBatch = buf.pateSoldEvents || [];
      const vipBatch = buf.vipServedEvents || [];
      const walkoutBatch = buf.walkoutEvents || [];
      const oosBatch = buf.outOfStockEvents || [];
      const stockUsedBatch = buf.stockUsedEvents || [];
      const thiefEscBatch = buf.thiefEscapedEvents || [];
      const curStateNow = stateRef.current;
      const otherBranchesCount = Math.max(0, (curStateNow.unlockedBranches?.length || 1) - 1);
      const passiveOtherTick =
        otherBranchesCount > 0
          ? estimateEmpireIncomePerMin(curStateNow, { isCoopShift, isVipBoost }).passiveOtherPerMin / 300
          : 0;
      if (
        totalCashAdd <= 0 &&
        passiveOtherTick <= 0 &&
        servedBatch.length === 0 &&
        pateBatch.length === 0 &&
        vipBatch.length === 0 &&
        walkoutBatch.length === 0 &&
        oosBatch.length === 0 &&
        stockUsedBatch.length === 0 &&
        thiefEscBatch.length === 0
      ) {
        return;
      }

      // Xả buffer về 0 ngay
      buf.cashDelta = 0;
      buf.passiveCash = 0;
      buf.servedEvents = [];
      buf.pateSoldEvents = [];
      buf.vipServedEvents = [];
      buf.walkoutEvents = [];
      buf.outOfStockEvents = [];
      buf.stockUsedEvents = [];
      buf.thiefEscapedEvents = [];
      const netAdd = totalCashAdd + passiveOtherTick;
      dirtyCashRef.current += netAdd;

      let totalPateCoins = 0;
      if (pateBatch.length > 0) {
        totalPateCoins = pateBatch.reduce((sum, ev) => sum + (ev.coins || 0), 0);
        if (totalPateCoins > 0 && roomId) {
          const nextRoomCoins = (roomCoinsRef.current || 0) + totalPateCoins;
          roomCoinsRef.current = nextRoomCoins;
          updateRoomFields(roomId, { coins: nextRoomCoins }).catch(() => {});
        }
      }

      setState((prev) => {
        const rushBoost = 1 + (prev.research?.rushCharge || 0) * 0.2;
        const nextEnergy =
          (prev.rushHour?.activeUntil || 0) > now
            ? prev.rushHour.energy
            : Math.min(100, (prev.rushHour?.energy || 0) + servedBatch.length * 4 * rushBoost);

        let nextCash = prev.cash + netAdd;
        let nextTotal = prev.totalEarned + netAdd;
        let nextInventory = prev.inventory;
        let organicGoodwillBonus = 0;

        if (stockUsedBatch.length > 0 && prev.inventory) {
          const clonedInv = {};
          Object.entries(prev.inventory).forEach(([k, v]) => {
            clonedInv[k] = { ...(v || { stock: 0, standardStock: 0, premiumStock: 0 }) };
          });
          stockUsedBatch.forEach((ev) => {
            const res = consumeDeptStockInPlace(clonedInv, ev.deptId, ev.qty || 1);
            if (res.usedPremium) organicGoodwillBonus += 0.01;
          });
          nextInventory = clonedInv;
        }

        let nextPhone = prev.phone;
        if (walkoutBatch.length > 0 || oosBatch.length > 0 || thiefEscBatch.length > 0 || organicGoodwillBonus > 0) {
          const curP = normalizePhoneState(prev.phone);
          let nextGw = Math.min(1.0, (curP.goodwill ?? 0.35) + organicGoodwillBonus);
          let nextRt = curP.rating ?? 3.0;
          let nextRevs = curP.recentReviews || [];

          if (oosBatch.length > 0) {
            nextGw = Math.max(0.05, nextGw - oosBatch.length * 0.03);
            nextRt = Number(Math.max(1.0, nextRt - oosBatch.length * 0.04).toFixed(2));
            if (Math.random() < 0.65) {
              const emptyDept = DEPARTMENTS.find((d) => d.id === oosBatch[0].deptId);
              const rev = generateContextualReview(
                prev,
                { outOfStockDeptName: emptyDept?.name || 'Quầy hàng' },
                now
              );
              nextRevs = [rev, ...nextRevs].slice(0, MAX_RECENT_REVIEWS);
            }
          }
          if (walkoutBatch.length > 0) {
            nextGw = Math.max(0.05, nextGw - walkoutBatch.length * 0.05);
            nextRt = Number(Math.max(1.0, nextRt - walkoutBatch.length * 0.06).toFixed(1));
            if (Math.random() < 0.55) {
              const rev = generateContextualReview(prev, { walkout: true }, now);
              nextRevs = [rev, ...nextRevs].slice(0, MAX_RECENT_REVIEWS);
            }
          }
          if (thiefEscBatch.length > 0) {
            const totalStolen = thiefEscBatch.reduce((s, e) => s + (e.stolen || 0), 0);
            nextCash = Math.max(0, nextCash - totalStolen);
            nextGw = Math.max(0.05, nextGw - 0.12);
            nextRt = Number(Math.max(1.0, nextRt - 0.18).toFixed(1));
            const rev = generateContextualReview(prev, { thiefEscaped: true }, now);
            nextRevs = [rev, ...nextRevs].slice(0, MAX_RECENT_REVIEWS);
            soundEngine.play('error');
            setTimeout(
              () => showToast(`Cảnh báo an ninh! Trộm thoát cướp -$${formatMoney(totalStolen)} & -0.18★!`),
              0
            );
          }
          nextPhone = { ...curP, goodwill: nextGw, rating: nextRt, recentReviews: nextRevs };
        }
        let nextWholesale = prev.wholesale;

        // Cập nhật Hợp đồng sỉ theo lô sự kiện phục vụ
        const ac = prev.wholesale?.activeContract;
        if (ac && ac.expiresAt > now && servedBatch.length > 0) {
          const matchingCount = servedBatch.filter(
            (ev) => ac.zoneFilter === 'all' || ac.zoneFilter === ev.zone
          ).length;
          if (matchingCount > 0) {
            const nextProg = (ac.progress || 0) + matchingCount;
            if (nextProg >= ac.targetCount) {
              nextCash += ac.rewardCash;
              nextTotal += ac.rewardCash;
              nextWholesale = {
                activeContract: null,
                completedCount: (prev.wholesale?.completedCount || 0) + 1
              };
              soundEngine.play('win');
              setTimeout(
                () => showToast(`Hoàn thành Hợp Đồng Sỉ! +$${formatMoney(ac.rewardCash)} & +${ac.repBonus}★!`),
                0
              );
            } else {
              nextWholesale = {
                ...prev.wholesale,
                activeContract: { ...ac, progress: nextProg }
              };
            }
          }
        }

        // Cập nhật Đơn Hàng Hợp Lực Hàng Ngày (customers)
        let nextCoop = prev.coopOrder;
        if (nextCoop && nextCoop.kind === 'customers' && !nextCoop.claimed && servedBatch.length > 0) {
          nextCoop = {
            ...nextCoop,
            progress: Math.min(nextCoop.target, (nextCoop.progress || 0) + servedBatch.length)
          };
        }

        // Cập nhật Quầy Ký Gửi Pate Nhà Làm (trừ hũ đã bán & cộng thống kê Xu hôm nay)
        let nextSupply = prev.coopSupply;
        if (pateBatch.length > 0) {
          const todayKey = getTodayStr();
          const curSupply = normalizeCoopSupply(prev.coopSupply, todayKey);
          const ps = curSupply.pateStand;
          const soldCount = pateBatch.length;
          const soldPrem = pateBatch.filter((e) => e.isPremium).length;
          const nextJars = Math.max(0, (ps.jars || 0) - soldCount);
          const nextPrem = Math.max(0, Math.min(nextJars, (ps.premiumJars || 0) - soldPrem));
          const nextDailyCoins = Math.min(
            DAILY_PATE_COIN_CAP,
            (ps.dailyCoins?.date === todayKey ? ps.dailyCoins?.earned || 0 : 0) + totalPateCoins
          );
          nextSupply = {
            ...curSupply,
            pateStand: {
              ...ps,
              jars: nextJars,
              premiumJars: nextPrem,
              totalSold: (ps.totalSold || 0) + soldCount,
              dailyCoins: { date: todayKey, earned: nextDailyCoins }
            }
          };
        }

        // Cập nhật Sổ Tay 20 Khách VIP (ghi nhận phục vụ & thưởng +1 Vé mỗi mốc Đồng/Bạc/Vàng mới!)
        let nextCodex = prev.vipCodex;
        if (vipBatch.length > 0) {
          const curCodex = normalizeVipCodex(prev.vipCodex, getTodayStr());
          const nextVips = { ...curCodex.vips };
          let bonusTokens = 0;
          let milestoneToast = '';
          const prevUnlockedCount = Object.values(curCodex.vips).filter((v) => (v?.count || 0) >= 1).length;

          vipBatch.forEach((ev) => {
            const oldEntry = nextVips[ev.vipId] || { count: 0, claimedTier: 0 };
            const newCount = (oldEntry.count || 0) + 1;
            const newTier = getVipTier(newCount);
            if (newTier > (oldEntry.claimedTier || 0)) {
              bonusTokens += 1;
              const tierLabel = newTier === 1 ? 'Đồng (Mới!)' : newTier === 2 ? 'Bạc' : 'Vàng';
              milestoneToast = `VIP ${ev.vipName} đạt bậc ${tierLabel}! +1 Vé Gắp Thú!`;
            }
            nextVips[ev.vipId] = {
              count: newCount,
              claimedTier: Math.max(oldEntry.claimedTier || 0, newTier)
            };
          });

          const newUnlockedCount = Object.values(nextVips).filter((v) => (v?.count || 0) >= 1).length;
          if (milestoneToast) setTimeout(() => showToast(milestoneToast), 0);
          if (
            roomId &&
            ((prevUnlockedCount < 10 && newUnlockedCount >= 10) ||
              (prevUnlockedCount < 20 && newUnlockedCount >= 20))
          ) {
            const logText = `${playerName} vừa hoàn thành cột mốc đón ${newUnlockedCount}/20 Vị Khách VIP tại Siêu Thị Mochi!`;
            const nextLogs = [
              {
                id: `vip_milestone_${now}`,
                actor: playerName,
                action: logText,
                timestamp: now
              },
              ...(roomData?.logs || [])
            ].slice(0, 25);
            setTimeout(() => {
              updateRoomFields(roomId, { logs: nextLogs }).catch(() => {});
            }, 0);
          }

          nextCodex = {
            ...curCodex,
            vips: nextVips,
            tokens: (curCodex.tokens || 0) + bonusTokens
          };
        }

        // Cộng điểm Hội Chợ Cuối Tuần 48h tự nhiên khi đang mở (+1 khách, +8 VIP, +10 Pate)
        let nextFair = prev.weekendFair;
        const fairSchedNow = getWeekendFairSchedule(now);
        const fairGain =
          fairSchedNow.isActive
            ? servedBatch.length * 1 + vipBatch.length * 8 + pateBatch.length * 10
            : 0;
        if (fairGain > 0) {
          const curF = normalizeWeekendFair(prev.weekendFair, fairSchedNow.eventId);
          nextFair = {
            ...curF,
            points: Math.min(FAIR_MAX_POINTS, (curF.points || 0) + fairGain),
            contrib: {
              ...curF.contrib,
              [playerRole]: (curF.contrib?.[playerRole] || 0) + fairGain
            }
          };
        }

        return {
          ...prev,
          cash: nextCash,
          totalEarned: nextTotal,
          inventory: nextInventory,
          phone: nextPhone,
          wholesale: nextWholesale,
          coopOrder: nextCoop,
          coopSupply: nextSupply,
          vipCodex: nextCodex,
          weekendFair: nextFair,
          rushHour: { ...(prev.rushHour || {}), energy: nextEnergy }
        };
      });
    }, 200);
    return () => clearInterval(hudInt);
  }, [showToast, roomId]);

  // Đồng hồ 1 giây cập nhật VIP, Xe tải, Trộm, Drone, Đánh giá viên & Hợp đồng hết hạn
  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now();
      setNowTs(now);
      setVipBoostLeft((v) => (v > 0 ? v - 1 : 0));

      const w = worldRef.current;
      if (w) {
        setDeliveryReady(Boolean(w.deliveryProgress >= 1 && !w.deliveryDispatching));
        setThiefAlert(Boolean(w.thief));
        setDroneAlert(Boolean(w.drone));
        setInspectorLeft(w.inspector ? Math.max(1, Math.ceil(w.inspector.timeLeft)) : 0);
      }

      const ac = stateRef.current.wholesale?.activeContract;
      if (ac && ac.expiresAt <= now) {
        setState((prev) => ({
          ...prev,
          wholesale: { ...prev.wholesale, activeContract: null }
        }));
        showToast('Hợp đồng giao sỉ đã hết thời gian! Bạn có thể nhận đơn mới.');
      }

      // GIAO CÁC CHUYẾN HÀNG NHẬP KHO ĐÃ CẬP BẾN (chi nhánh hiện tại + chi nhánh nền)
      const curS = stateRef.current;
      const activeArrived = (curS.pendingShipments || []).filter((sh) => sh.arrivesAt <= now);
      const bgBranchesArrived = Object.entries(curS.branchesData || {}).some(
        ([k, snap]) =>
          Number(k) !== (curS.branchIndex || 0) &&
          Array.isArray(snap?.pendingShipments) &&
          snap.pendingShipments.some((sh) => sh.arrivesAt <= now)
      );
      const secNow = Math.floor(now / 1000);
      const shouldDrainBgBranches = secNow % 20 === 0 && (curS.unlockedBranches?.length || 1) > 1;

      if (activeArrived.length > 0 || bgBranchesArrived || shouldDrainBgBranches) {
        const deliveredNotices = [];
        let playedTruckSfx = false;
        const prev = stateRef.current;
        let nextInv = prev.inventory;
        let nextPending = prev.pendingShipments || [];
        let nextBranchesData = prev.branchesData ? { ...prev.branchesData } : {};
        const activeCap = getWarehouseCapacity(prev.warehouseLv || 1);

        // 1. Giao hàng chi nhánh hiện tại (tính toán đồng bộ ngoài setState để tránh React 18 batching nuốt mất SFX/Floater!)
        const dueActive = nextPending.filter((sh) => sh.arrivesAt <= now);
        if (dueActive.length > 0) {
          const clonedInv = {};
          Object.entries(prev.inventory || {}).forEach(([k, v]) => {
            clonedInv[k] = { ...(v || { stock: 0, standardStock: 0, premiumStock: 0 }) };
          });
          dueActive.forEach((sh) => {
            const sup = getSupplierById(sh.supplierId);
            let actualQty = sh.qty || 0;
            let hadShortage = false;
            if (sup.shortageChance > 0 && Math.random() < sup.shortageChance) {
              actualQty = Math.max(1, Math.round(actualQty * (1 - sup.shortageLossRate)));
              hadShortage = true;
            }
            const added = addDeptStockInPlace(clonedInv, sh.deptId, actualQty, sup.qualityType, activeCap);
            const deptDef = DEPARTMENTS.find((d) => d.id === sh.deptId);
            deliveredNotices.push({
              deptDef,
              added: added || actualQty,
              hadShortage,
              isOrganic: sup.qualityType === 'premium'
            });
            playedTruckSfx = true;
          });
          nextInv = clonedInv;
          nextPending = nextPending.filter((sh) => sh.arrivesAt > now);
        }

        // 2. Giao hàng & tiêu hao nền (~1 món / 20s) ở các chi nhánh nền
        Object.keys(nextBranchesData).forEach((k) => {
          const bIdx = Number(k);
          if (bIdx === (prev.branchIndex || 0)) return;
          const snap = nextBranchesData[bIdx];
          if (!snap) return;
          let snapChanged = false;
          const snapInv = {};
          Object.entries(snap.inventory || {}).forEach(([dk, dv]) => {
            snapInv[dk] = { ...(dv || { stock: 0, standardStock: 0, premiumStock: 0 }) };
          });
          let snapPending = Array.isArray(snap.pendingShipments) ? [...snap.pendingShipments] : [];
          const dueSnap = snapPending.filter((sh) => sh.arrivesAt <= now);
          if (dueSnap.length > 0) {
            const bCap = getWarehouseCapacity(snap.warehouseLv || 1);
            dueSnap.forEach((sh) => {
              const sup = getSupplierById(sh.supplierId);
              addDeptStockInPlace(snapInv, sh.deptId, sh.qty || 0, sup.qualityType, bCap);
            });
            snapPending = snapPending.filter((sh) => sh.arrivesAt > now);
            snapChanged = true;
          }
          if (shouldDrainBgBranches && snap.departments) {
            Object.entries(snap.departments).forEach(([dk, ds]) => {
              if ((ds?.level || 0) > 0 && getDeptTotalStock(snapInv, dk) > 0) {
                consumeDeptStockInPlace(snapInv, dk, 1);
                snapChanged = true;
              }
            });
          }
          if (snapChanged) {
            nextBranchesData[bIdx] = { ...snap, inventory: snapInv, pendingShipments: snapPending };
          }
        });

        const nextDeliveredState = {
          ...prev,
          inventory: nextInv,
          pendingShipments: nextPending,
          branchesData: nextBranchesData
        };
        stateRef.current = nextDeliveredState;
        setState(nextDeliveredState);
        if (playedTruckSfx || bgBranchesArrived) {
          dirtyCashRef.current = Math.max(dirtyCashRef.current, 1);
        }

        if (playedTruckSfx) {
          soundEngine.play('truckDeliver');
          const ww = worldRef.current;
          deliveredNotices.forEach((n) => {
            if (ww && n.deptDef) {
              addFloater(
                ww,
                n.deptDef.gx,
                n.deptDef.gy - 0.35,
                `+${n.added} Hàng Về Kho!`,
                n.isOrganic ? '#10B981' : '#22C55E',
                'normal'
              );
            }
          });
          const first = deliveredNotices[0];
          if (first) {
            showToast(
              first.hadShortage
                ? `Xe tải giao ${first.deptDef?.shortName}: +${first.added} món (móp nhẹ -10% từ Chợ Bình Dân)`
                : `Xe tải cập bến! +${first.added} ${first.deptDef?.shortName || 'hàng'} về kho!`
            );
          }
        }
      }

      // TỰ ĐỘNG NHẬP KHO (Auto-Restock khi Kho Lv.4+ & bật công tắc: phụ phí +18% từ Tổng Kho)
      if (curS.autoRestockEnabled && (curS.warehouseLv || 1) >= AUTO_RESTOCK_UNLOCK_LV && secNow % 4 === 0) {
        const cap = getWarehouseCapacity(curS.warehouseLv || 1);
        const branch = BRANCHES[curS.branchIndex || 0] || BRANCHES[0];
        const lowDept = DEPARTMENTS.find((d) => {
          if (!curS.zones?.[d.zone] || (curS.departments?.[d.id]?.level || 0) <= 0) return false;
          const total = getDeptTotalStock(curS.inventory, d.id);
          const hasPending = (curS.pendingShipments || []).some((sh) => sh.deptId === d.id);
          return !hasPending && total / cap < 0.15;
        });
        if (lowDept) {
          const ds = curS.departments[lowDept.id];
          const { starMult } = getDeptStarInfo(ds.level);
          const mSnap = getDeptMarketSnapshot(roomId, lowDept.id, { now });
          const pInfo = getUnitPurchaseInfo(lowDept, ds, {
            branchMult: branch.multiplier || 1,
            starMult,
            supplierId: 'mochi_depot',
            marketSnap: mSnap
          });
          const orderQty = Math.min(25, Math.max(10, cap - getDeptTotalStock(curS.inventory, lowDept.id)));
          const totalCost = Math.round(orderQty * pInfo.unitCost * AUTO_RESTOCK_SURCHARGE);
          if (curS.cash >= totalCost) {
            const eta = getDeliveryEtaSec(getSupplierById('mochi_depot'), curS.delivery?.speedLv || 1);
            const ship = {
              id: `auto_${now}_${lowDept.id}`,
              deptId: lowDept.id,
              supplierId: 'mochi_depot',
              qty: orderQty,
              qualityType: 'standard',
              orderedAt: now,
              arrivesAt: now + Math.round(eta * 1000)
            };
            const nextAuto = {
              ...stateRef.current,
              cash: Math.max(0, stateRef.current.cash - totalCost),
              pendingShipments: [...(stateRef.current.pendingShipments || []), ship]
            };
            stateRef.current = nextAuto;
            setState(nextAuto);
            flushToFirebase(nextAuto);
          }
        }
      }
    }, 1000);
    return () => clearInterval(t);
  }, [showToast]);

  const handleVipArrive = useCallback(() => {
    soundEngine.play('vipBell');
    setVipAvailable(true);
  }, []);

  const handleThiefAppear = useCallback(() => {
    soundEngine.play('sirenSoft');
    setThiefAlert(true);
    showToast('Cảnh báo: Kẻ trộm Gấu Trúc vừa lẻn vào! Chạm để bắt!');
  }, [showToast]);

  const handleThiefCaught = useCallback(
    (bounty, byGuard) => {
      soundEngine.play('coin');
      setThiefAlert(false);
      setState((prev) => {
        const next = {
          ...prev,
          cash: prev.cash + bounty,
          totalEarned: prev.totalEarned + bounty
        };
        flushToFirebase(next);
        return next;
      });
      showToast(
        `${byGuard ? 'Đội Bảo Vệ đã tóm gọn trộm!' : 'Bạn vừa tóm gọn kẻ trộm!'} +$${formatMoney(bounty)}`
      );
    },
    [flushToFirebase, showToast]
  );

  const handleTapThief = useCallback(() => {
    const bounty = bustThief(worldRef.current, stateRef.current, false);
    if (bounty > 0) handleThiefCaught(bounty, false);
  }, [handleThiefCaught]);

  const handleTapTrash = useCallback(
    (trashId) => {
      const bonus = cleanTrashById(worldRef.current, trashId, stateRef.current);
      if (bonus > 0) {
        soundEngine.play('sparkle');
        dirtyCashRef.current += bonus;
        setState((prev) => ({
          ...prev,
          cash: prev.cash + bonus,
          totalEarned: prev.totalEarned + bonus
        }));
      }
    },
    []
  );

  const handleDroneArrive = useCallback(() => {
    soundEngine.play('droneHum');
    setDroneAlert(true);
  }, []);

  const handleTapDrone = useCallback(() => {
    const w = worldRef.current;
    if (!w?.drone) return;
    const dPos = { gx: w.drone.gx, gy: w.drone.gy };
    w.drone = null;
    setDroneAlert(false);
    soundEngine.play('droneHum');

    const cur = stateRef.current;
    const droneMult = 1 + (cur.research?.expressDrone || 0) * 0.25;
    const roll = Math.random();

    if (roll < 0.45) {
      const perMin = estimateIncomePerMin(cur, { isCoopShift, isVipBoost, activeBuffs });
      const prize = Math.max(50, Math.round(perMin * 0.65 * droneMult));
      addFloater(w, dPos.gx, dPos.gy, `Quà Drone +$${formatMoney(prize)}!`, '#E87A4D');
      const next = { ...cur, cash: cur.cash + prize, totalEarned: cur.totalEarned + prize };
      setState(next);
      flushToFirebase(next);
      showToast(`Hộp quà Drone tặng ngay +$${formatMoney(prize)}!`);
    } else if (roll < 0.8) {
      setVipBoostLeft((v) => Math.max(v, 90));
      addFloater(w, dPos.gx, dPos.gy, 'Drone x2 Tốc độ 90s!', '#D97706');
      showToast('Drone Giao Nhanh kích hoạt x2 Doanh Thu trong 90 giây!');
    } else {
      const pool = ['carrot', 'pumpkin', 'chicken', 'shrimp', 'salmon'];
      const pickedId = pool[Math.floor(Math.random() * pool.length)];
      const curFridge = normalizeFridge(roomData?.fridge);
      const nextFridge = {
        ...curFridge,
        ingredients: {
          ...curFridge.ingredients,
          [pickedId]: (curFridge.ingredients[pickedId] || 0) + 1
        }
      };
      addFloater(w, dPos.gx, dPos.gy, '+1 Đồ tươi về Tủ Lạnh!', '#4F9A6D');
      flushToFirebase(cur, { fridge: nextFridge });
      showToast('Drone vừa gửi tặng +1 Nguyên liệu tươi thẳng vào Tủ Lạnh Nhà Bếp!');
    }
  }, [activeBuffs, flushToFirebase, isCoopShift, isVipBoost, roomData?.fridge, showToast]);

  const handleInspectorStart = useCallback(() => {
    soundEngine.play('vipBell');
    showToast('Đánh Giá Viên VIP đã đến! Giữ sạch sẽ & không kẹt hàng 20s để nhận Cúp 5 Sao!');
  }, [showToast]);

  const handleInspectorPass = useCallback(() => {
    soundEngine.play('win');
    const until = Date.now() + 5 * 60 * 1000;
    const next = { ...stateRef.current, inspectorBonusUntil: until };
    setState(next);
    flushToFirebase(next);
    showToast('Xuất sắc! Nhận Cúp 5 Sao (+30% doanh thu trong 5 phút)!');
  }, [flushToFirebase, showToast]);

  const handleInspectorFail = useCallback(() => {
    soundEngine.play('error');
    showToast('Đánh Giá Viên thấy hơi bừa bộn/ùn tắc! Hãy dọn rác & nâng Thu ngân nhé.');
  }, [showToast]);

  // -------------------------------------------------------------------------
  // HÀNH ĐỘNG NGƯỜI CHƠI (UPGRADES, ZONES, MANAGERS, SKILLS, CONTRACTS, BRANCHES)
  // -------------------------------------------------------------------------
  const bumpUpgradeMeta = (s) => {
    const nextContrib = {
      ...s.contributions,
      [playerRole]: (s.contributions?.[playerRole] || 0) + 1
    };
    let nextCoop = s.coopOrder;
    if (nextCoop && nextCoop.kind === 'upgrades' && !nextCoop.claimed) {
      nextCoop = {
        ...nextCoop,
        progress: Math.min(nextCoop.target, (nextCoop.progress || 0) + 1)
      };
    }
    return { contributions: nextContrib, coopOrder: nextCoop };
  };

  const handleClaimVip = () => {
    if (!worldRef.current.vipActive && !vipAvailable) return;
    worldRef.current.vipActive = false;
    setVipAvailable(false);
    soundEngine.play('win');
    const vipMult = 1 + (stateRef.current.research?.vipSpending || 0) * 0.2;

    if (vipBoostLeft <= 0) {
      setVipBoostLeft(45);
      showToast('Nhà đầu tư VIP kích hoạt x2 DOANH THU trong 45 giây!');
    } else {
      const bonus = Math.max(50, Math.round(estimateIncomePerMin(stateRef.current) * 0.55 * vipMult));
      const next = {
        ...stateRef.current,
        cash: stateRef.current.cash + bonus,
        totalEarned: stateRef.current.totalEarned + bonus
      };
      setState(next);
      flushToFirebase(next);
      showToast(`Nhà đầu tư VIP tặng ngay +$${formatMoney(bonus)}!`);
    }
  };

  const handleDispatchDelivery = () => {
    const world = worldRef.current;
    if (world.deliveryProgress < 1 || world.deliveryDispatching) return;
    world.deliveryDispatching = true;
    setDeliveryReady(false);
    soundEngine.play('cashRegister');
    const perMin = estimateIncomePerMin(stateRef.current, { isCoopShift, isVipBoost, activeBuffs });
    const capMult = 1 + ((stateRef.current.delivery?.capacityLv || 1) - 1) * 0.15;
    const payout = Math.max(30, Math.round(perMin * 0.38 * capMult));
    const next = {
      ...stateRef.current,
      cash: stateRef.current.cash + payout,
      totalEarned: stateRef.current.totalEarned + payout
    };
    setState(next);
    flushToFirebase(next);
    showToast(`Xuất chuyến xe giao hàng thành công! +$${formatMoney(payout)}`);
  };

  // =========================================================================
  // NHẬP HÀNG KHO RIÊNG TỪNG CHI NHÁNH & 4 ĐẠI LÝ CUNG CẤP
  // =========================================================================
  const marketPreviewMode = getMarketPreviewParam();

  const handleOrderSupply = (deptId, supplierId = 'mochi_depot', rawQty = 10) => {
    const cur = stateRef.current;
    const dept = DEPARTMENTS.find((d) => d.id === deptId);
    const ds = cur.departments?.[deptId];
    if (!dept || !ds || ds.level <= 0) return;

    const now = Date.now();
    const cap = getWarehouseCapacity(cur.warehouseLv || 1);
    const curStock = getDeptTotalStock(cur.inventory, deptId);
    const pendingQty = (cur.pendingShipments || [])
      .filter((sh) => sh.deptId === deptId)
      .reduce((s, sh) => s + (sh.qty || 0), 0);
    const spaceLeft = Math.max(0, cap - curStock - pendingQty);
    if (spaceLeft <= 0) {
      soundEngine.play('error');
      showToast('Kho quầy này đã đầy hoặc đang chờ hàng về!');
      return;
    }

    const bucket = getMarketBucket(now);
    const flashKey = `${bucket}_${deptId}`;
    const flashUsed = Number(cur.flashBought?.[flashKey] || 0);
    const flashRem = Math.max(0, FLASH_BROKER_MAX_PER_CYCLE - flashUsed);

    const qty = Math.min(
      Math.max(1, Math.floor(rawQty)),
      spaceLeft,
      supplierId === 'flash_broker' ? flashRem : spaceLeft
    );
    if (qty <= 0) {
      soundEngine.play('error');
      showToast('Đã hết hạn mức mua Xả Kho chu kỳ này!');
      return;
    }

    const branch = BRANCHES[cur.branchIndex || 0] || BRANCHES[0];
    const { starMult } = getDeptStarInfo(ds.level);
    const mSnap = getDeptMarketSnapshot(roomId, deptId, {
      now,
      weatherType: weatherSnapshot?.type,
      previewMode: marketPreviewMode
    });
    const pInfo = getUnitPurchaseInfo(dept, ds, {
      branchMult: branch.multiplier || 1,
      starMult,
      supplierId,
      marketSnap: mSnap
    });
    const totalCost = qty * pInfo.unitCost;
    if ((cur.cash || 0) < totalCost) {
      soundEngine.play('error');
      showToast('Chưa đủ tiền để chốt đơn nhập hàng này!');
      return;
    }

    const sup = getSupplierById(supplierId);
    const etaSec = getDeliveryEtaSec(sup, cur.delivery?.speedLv || 1);
    const ship = {
      id: `ship_${now}_${deptId}_${Math.random().toString(36).slice(2, 6)}`,
      deptId,
      supplierId,
      qty,
      qualityType: sup.qualityType,
      orderedAt: now,
      arrivesAt: now + Math.round(etaSec * 1000)
    };

    // Rủi ro hàng cận date nhẹ (10% khi mua Xả Kho lúc > 1.2x)
    let nextPhone = cur.phone;
    if (supplierId === 'flash_broker' && pInfo.effSupplierMult > 1.2 && Math.random() < 0.1) {
      const curP = normalizePhoneState(cur.phone);
      nextPhone = { ...curP, rating: Number(Math.max(1.0, (curP.rating || 3.0) - 0.02).toFixed(2)) };
    }

    const next = {
      ...cur,
      cash: Math.max(0, cur.cash - totalCost),
      pendingShipments: [...(cur.pendingShipments || []), ship],
      flashBought:
        supplierId === 'flash_broker'
          ? { ...(cur.flashBought || {}), [flashKey]: flashUsed + qty }
          : cur.flashBought,
      phone: nextPhone
    };
    soundEngine.play('marketOrder');
    setState(next);
    flushToFirebase(next);
    showToast(`Đã đặt +${qty} ${dept.shortName} từ ${sup.shortName} (về sau ${etaSec}s)!`);
  };

  const handleOrderAllMissing = (supplierId = 'mochi_depot') => {
    const cur = stateRef.current;
    const now = Date.now();
    const cap = getWarehouseCapacity(cur.warehouseLv || 1);
    const branch = BRANCHES[cur.branchIndex || 0] || BRANCHES[0];
    const sup = getSupplierById(supplierId);
    const etaSec = getDeliveryEtaSec(sup, cur.delivery?.speedLv || 1);
    const bucket = getMarketBucket(now);

    const unlocked = DEPARTMENTS.filter(
      (d) => cur.zones?.[d.zone] && (cur.departments?.[d.id]?.level || 0) > 0
    );
    const newShips = [];
    let totalCost = 0;
    let totalUnits = 0;
    const nextFlash = { ...(cur.flashBought || {}) };

    unlocked.forEach((dept) => {
      const ds = cur.departments[dept.id];
      const curStock = getDeptTotalStock(cur.inventory, dept.id);
      const pendingQty = (cur.pendingShipments || [])
        .filter((sh) => sh.deptId === dept.id)
        .reduce((s, sh) => s + (sh.qty || 0), 0);
      const spaceLeft = Math.max(0, cap - curStock - pendingQty);
      if (spaceLeft <= 0) return;

      const flashKey = `${bucket}_${dept.id}`;
      const flashRem = Math.max(0, FLASH_BROKER_MAX_PER_CYCLE - Number(nextFlash[flashKey] || 0));
      const qty = supplierId === 'flash_broker' ? Math.min(spaceLeft, flashRem) : spaceLeft;
      if (qty <= 0) return;

      const { starMult } = getDeptStarInfo(ds.level);
      const mSnap = getDeptMarketSnapshot(roomId, dept.id, {
        now,
        weatherType: weatherSnapshot?.type,
        previewMode: marketPreviewMode
      });
      const pInfo = getUnitPurchaseInfo(dept, ds, {
        branchMult: branch.multiplier || 1,
        starMult,
        supplierId,
        marketSnap: mSnap
      });
      totalCost += qty * pInfo.unitCost;
      totalUnits += qty;
      if (supplierId === 'flash_broker') {
        nextFlash[flashKey] = Number(nextFlash[flashKey] || 0) + qty;
      }
      newShips.push({
        id: `bulk_${now}_${dept.id}_${Math.random().toString(36).slice(2, 5)}`,
        deptId: dept.id,
        supplierId,
        qty,
        qualityType: sup.qualityType,
        orderedAt: now,
        arrivesAt: now + Math.round(etaSec * 1000)
      });
    });

    if (newShips.length === 0 || (cur.cash || 0) < totalCost) {
      soundEngine.play('error');
      showToast('Chưa đủ tiền hoặc các kho đã đầy hàng!');
      return;
    }

    const next = {
      ...cur,
      cash: Math.max(0, cur.cash - totalCost),
      pendingShipments: [...(cur.pendingShipments || []), ...newShips],
      flashBought: nextFlash
    };
    soundEngine.play('marketOrder');
    setState(next);
    flushToFirebase(next);
    showToast(`Đã chốt đơn nhập nhanh +${totalUnits} món (${newShips.length} quầy • giao ${etaSec}s)!`);
  };

  const handleUpgradeWarehouse = () => {
    const cur = stateRef.current;
    const lv = cur.warehouseLv || 1;
    if (lv >= MAX_WAREHOUSE_LEVEL) return;
    const cost = getWarehouseUpgradeCost(lv, getBranchCostFloor(cur.branchIndex || 0));
    if ((cur.cash || 0) < cost) {
      soundEngine.play('error');
      return;
    }
    const nextLv = lv + 1;
    const next = {
      ...cur,
      cash: Math.max(0, cur.cash - cost),
      warehouseLv: nextLv
    };
    soundEngine.play('upgrade');
    setState(next);
    flushToFirebase(next);
    showToast(`Đã nâng Kho CN${(cur.branchIndex || 0) + 1} lên Lv.${nextLv} (Tối đa ${getWarehouseCapacity(nextLv)}/quầy)!`);
  };

  const handleToggleAutoRestock = () => {
    const cur = stateRef.current;
    if ((cur.warehouseLv || 1) < AUTO_RESTOCK_UNLOCK_LV) {
      soundEngine.play('error');
      return;
    }
    const nextFlag = !cur.autoRestockEnabled;
    const next = { ...cur, autoRestockEnabled: nextFlag };
    soundEngine.play('tap');
    setState(next);
    flushToFirebase(next);
    showToast(nextFlag ? 'Đã BẬT Tự Nhập Kho (+18% phí tiện lợi)' : 'Đã TẮT Tự Nhập Kho');
  };

  const handleEmergencyRestock = () => {
    const cur = stateRef.current;
    const clonedInv = {};
    Object.entries(cur.inventory || {}).forEach(([k, v]) => {
      clonedInv[k] = { ...(v || { stock: 0, standardStock: 0, premiumStock: 0 }) };
    });
    addDeptStockInPlace(clonedInv, 'bakery', 10, 'budget', getWarehouseCapacity(cur.warehouseLv || 1));
    const next = { ...cur, inventory: clonedInv };
    soundEngine.play('truckDeliver');
    setState(next);
    flushToFirebase(next);
    showToast('Đã nhận +10 món Tiệm Bánh khởi động miễn phí!');
  };

  const handleClaimOffline = (usePetX2 = false) => {
    if (!offlineReport) return;
    const earned = offlineReport.earned * (usePetX2 ? 2 : 1);
    soundEngine.play(usePetX2 ? 'win' : 'cashRegister');
    const next = {
      ...stateRef.current,
      cash: stateRef.current.cash + earned,
      totalEarned: stateRef.current.totalEarned + earned,
      petPromoUsedAt: usePetX2 ? Date.now() : stateRef.current.petPromoUsedAt,
      lastTickAt: Date.now()
    };
    setState(next);
    setOfflineReport(null);
    flushToFirebase(next);
    showToast(`Đã nhận +$${formatMoney(earned)} doanh thu vắng mặt!`);
  };

  const handleUnlockZone = (zone) => {
    const cur = stateRef.current;
    if (cur.zones?.[zone.id]) return;
    const cost = getZoneLicenseCost(zone, cur);
    const stars = getReputationStars(cur);
    if (stars < zone.reqStars || cur.cash < cost) {
      soundEngine.play('error');
      return;
    }
    soundEngine.play('branchFanfare');
    spawnBuildDust(worldRef.current, zone.id === 'zone2' ? -4.2 : 14.2, 3.2);
    const next = {
      ...cur,
      cash: cur.cash - cost,
      zones: { ...cur.zones, [zone.id]: true },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    setSelectedTarget(null);
    flushToFirebase(next);
    showToast(`Đã mở rộng ${zone.name}! Hãy chạm để xây 4 gian hàng mới!`);
  };

  const handleUpgradeDept = (dept, buyMode = 'x1') => {
    const cur = stateRef.current;
    const discountActive = skillEnds.zone2 > Date.now();
    const upg = getDeptMultiUpgrade(dept, cur, buyMode, discountActive);
    if (upg.isMax || cur.cash < upg.cost) {
      soundEngine.play('error');
      return false;
    }

    const ds = cur.departments[dept.id] || { level: 0, staff: 1, qualityLv: 1, speedLv: 1 };
    const nextLv = ds.level + upg.count;
    const next = {
      ...cur,
      cash: cur.cash - upg.cost,
      departments: {
        ...cur.departments,
        [dept.id]: { ...ds, level: nextLv }
      },
      inventory: upg.isUnlock
        ? {
            ...(cur.inventory || {}),
            [dept.id]: createDeptStockEntry(INITIAL_MIGRATION_STOCK)
          }
        : cur.inventory,
      ...bumpUpgradeMeta(cur)
    };
    setState(next);

    const extra = {};
    if (upg.isUnlock) {
      soundEngine.play('buildComplete');
      spawnBuildDust(worldRef.current, dept.gx, dept.gy);
      const now = Date.now();
      extra.logs = [
        {
          id: `log_tycoon_${now}`,
          actor: playerName,
          action: `vừa mở xây gian hàng ${dept.name} tại Siêu Thị Mochi Tycoon!`,
          petComment: `Quầy ${dept.name} mở rồi! Siêu thị 3 khu của tụi mình hoành tráng quá đi!`,
          timestamp: now
        },
        ...(roomData?.logs || [])
      ].slice(0, 20);
      showToast(`Đã mở xây ${dept.name}!`);
    } else {
      soundEngine.play('upgrade');
    }
    flushToFirebase(next, extra);
    return true;
  };

  const handleHireDeptStaff = (dept) => {
    const cur = stateRef.current;
    const ds = cur.departments[dept.id];
    if (!ds || ds.level <= 0 || ds.staff >= MAX_DEPT_STAFF) return;
    const cost = getDeptStaffCost(dept, ds.staff, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      departments: { ...cur.departments, [dept.id]: { ...ds, staff: ds.staff + 1 } },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleUpgradeDeptQuality = (dept) => {
    const cur = stateRef.current;
    const ds = cur.departments[dept.id];
    const qLv = ds?.qualityLv || 1;
    if (!ds || ds.level <= 0 || qLv >= MAX_DEPT_QUALITY) return;
    const cost = getDeptQualityCost(dept, qLv, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      departments: { ...cur.departments, [dept.id]: { ...ds, qualityLv: qLv + 1 } },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleUpgradeDeptSpeed = (dept) => {
    const cur = stateRef.current;
    const ds = cur.departments[dept.id];
    const sLv = ds?.speedLv || 1;
    if (!ds || ds.level <= 0 || sLv >= MAX_DEPT_SPEED) return;
    const cost = getDeptSpeedCost(dept, sLv, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      departments: { ...cur.departments, [dept.id]: { ...ds, speedLv: sLv + 1 } },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleHireOrUpgradeManager = (deptId) => {
    const cur = stateRef.current;
    const mgr = cur.managers?.[deptId] || { hired: false, level: 1 };
    if (mgr.hired && mgr.level >= MAX_MANAGER_LEVEL) return;
    const cost = getManagerCost(deptId, mgr, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('buildComplete');
    const nextMgr = mgr.hired ? { hired: true, level: mgr.level + 1 } : { hired: true, level: 1 };
    const next = {
      ...cur,
      cash: cur.cash - cost,
      managers: { ...cur.managers, [deptId]: nextMgr },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
    showToast(mgr.hired ? `Quản lý đã lên ★${nextMgr.level}!` : 'Tuyển Quản Lý thành công! Đã mở Kỹ Năng Khu!');
  };

  const handleCastZoneSkill = (skill) => {
    const cur = stateRef.current;
    const now = Date.now();
    const cdMult = Math.max(0.5, 1 - (cur.research?.managerTraining || 0) * 0.08);
    const usedAt = cur.zoneSkillsUsedAt?.[skill.id] || 0;
    if (now < usedAt + skill.cooldownSec * 1000 * cdMult) return;

    soundEngine.play('skillCast');
    setSkillEnds((prev) => ({ ...prev, [skill.id]: now + skill.durationSec * 1000 }));
    const next = {
      ...cur,
      zoneSkillsUsedAt: { ...(cur.zoneSkillsUsedAt || {}), [skill.id]: now }
    };
    setState(next);
    flushToFirebase(next);
    showToast(`${skill.managerName} kích hoạt "${skill.skillName}" (${skill.durationSec}s)!`);
  };

  const handleHireJanitor = () => {
    const cur = stateRef.current;
    const j = cur.operations?.janitors || 0;
    if (j >= MAX_JANITORS) return;
    const cost = getJanitorCost(j, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      operations: { ...(cur.operations || {}), janitors: j + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleHireGuard = () => {
    const cur = stateRef.current;
    const g = cur.operations?.guards || 0;
    if (g >= MAX_GUARDS) return;
    const cost = getGuardCost(g, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      operations: { ...(cur.operations || {}), guards: g + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleUpgradeParkingSlots = () => {
    const cur = stateRef.current;
    if ((cur.parking?.slots || 4) >= MAX_PARKING_SLOTS) return;
    const cost = getParkingSlotCost(cur.parking.slots, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('buildComplete');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      parking: { ...cur.parking, slots: cur.parking.slots + 2 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleUpgradeParkingBarrier = () => {
    const cur = stateRef.current;
    if ((cur.parking?.barrierLv || 1) >= 20) return;
    const cost = getParkingBarrierCost(cur.parking.barrierLv, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      parking: { ...cur.parking, barrierLv: cur.parking.barrierLv + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleAddCheckoutLane = () => {
    const cur = stateRef.current;
    if ((cur.checkout?.lanes || 1) >= MAX_CHECKOUT_LANES) return;
    const cost = getCheckoutLaneCost(cur.checkout.lanes, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('buildComplete');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      checkout: { ...cur.checkout, lanes: cur.checkout.lanes + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleUpgradeCheckoutSpeed = () => {
    const cur = stateRef.current;
    if ((cur.checkout?.speedLv || 1) >= 25) return;
    const cost = getCheckoutSpeedCost(cur.checkout.speedLv, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      checkout: { ...cur.checkout, speedLv: cur.checkout.speedLv + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleAddSelfCheckout = () => {
    const cur = stateRef.current;
    const k = cur.selfCheckout?.kiosks || 0;
    if (k >= MAX_SELF_CHECKOUT_KIOSKS) return;
    const cost = getSelfCheckoutCost(k, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('buildComplete');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      selfCheckout: { ...(cur.selfCheckout || {}), kiosks: k + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
    showToast(`Đã lắp đặt Trạm Tự Thanh Toán #${k + 1}!`);
  };

  const handleUpgradeResearch = (item) => {
    const cur = stateRef.current;
    const lv = cur.research?.[item.id] || 0;
    if (lv >= item.maxLevel) return;
    const cost = getResearchCost(item, lv);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      research: { ...cur.research, [item.id]: lv + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleUpgradeMarketing = (item) => {
    const cur = stateRef.current;
    const lv = cur.marketing?.[item.id] || 0;
    if (lv >= item.maxLevel) return;
    const cost = getMarketingCost(item, lv, cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      marketing: { ...cur.marketing, [item.id]: lv + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
    if (item.id === 'blimp' && lv === 0) {
      showToast('Khinh Khí Cầu Mochi đã cất cánh trên bầu trời siêu thị!');
    }
  };

  const handleUpgradeDelivery = (field) => {
    const cur = stateRef.current;
    const lv = cur.delivery?.[field] || 1;
    if (lv >= 20) return;
    const cost = getDeliveryUpgradeCost(lv, field === 'capacityLv', cur.branchIndex || 0);
    if (cur.cash < cost) return;
    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      delivery: { ...cur.delivery, [field]: lv + 1 },
      ...bumpUpgradeMeta(cur)
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleStartWholesaleContract = (contract) => {
    const cur = stateRef.current;
    if (cur.wholesale?.activeContract) return;
    const perMin = estimateIncomePerMin(cur);
    const bonusMult = 1 + (cur.research?.wholesaleBonus || 0) * 0.25;
    const rewardCash = Math.max(250, Math.round(perMin * contract.rewardMinutes * bonusMult));
    soundEngine.play('tap');
    const next = {
      ...cur,
      wholesale: {
        ...cur.wholesale,
        activeContract: {
          ...contract,
          progress: 0,
          rewardCash,
          expiresAt: Date.now() + contract.durationSec * 1000
        }
      }
    };
    setState(next);
    flushToFirebase(next);
    showToast(`Đã nhận Hợp Đồng: ${contract.name}!`);
  };

  const handleTriggerRushHour = () => {
    const cur = stateRef.current;
    if ((cur.rushHour?.energy || 0) < 100) return;
    soundEngine.play('skillCast');
    const next = {
      ...cur,
      rushHour: { energy: 0, activeUntil: Date.now() + 25 * 1000 }
    };
    setState(next);
    flushToFirebase(next);
    showToast('GIỜ VÀNG FLASH SALE! Khách & Doanh thu x2.5 trong 25 giây!');
  };

  // Chuyển đổi tự do giữa các Chi Nhánh đã mở khóa (GIỮ NGUYÊN 100% tiền & tiến độ riêng từng chi nhánh!)
  const handleSwitchBranch = (targetIdx) => {
    const cur = stateRef.current;
    const unlocked = cur.unlockedBranches || [cur.branchIndex || 0];
    if (!unlocked.includes(targetIdx) || targetIdx === (cur.branchIndex || 0)) return;
    const targetSnap = cur.branchesData?.[targetIdx] || createFreshBranchData();
    const next = applyBranchSnapshot(cur, targetIdx, targetSnap);
    soundEngine.play('upgrade');
    worldRef.current = createSimulationWorld();
    const targetClean = next.operations?.cleanliness ?? 100;
    worldRef.current.cleanliness = targetClean;
    cleanlinessRef.current = targetClean;
    setCleanliness(targetClean);
    stateRef.current = next;
    setState(next);
    setSelectedTarget(null);
    setBottomPanel(null);
    flushToFirebase(next);
    showToast(`Đã chuyển sang CN ${targetIdx + 1}: ${BRANCHES[targetIdx]?.name || ''}!`);
  };

  // Mở khóa Chi Nhánh mới (ĐẾ CHẾ ĐA CHI NHÁNH: trừ đúng Phí Giấy Phép, GIỮ NGUYÊN phần tiền dư!)
  const handleMoveBranch = (branch) => {
    const cur = stateRef.current;
    const stars = getReputationStars(cur);
    const reqCash = getBranchReqCash(branch, cur);
    const unlocked = cur.unlockedBranches || [cur.branchIndex || 0];
    if (unlocked.includes(branch.index)) {
      handleSwitchBranch(branch.index);
      return;
    }
    const maxUnlocked = Math.max(...unlocked);
    if (branch.index !== maxUnlocked + 1 || stars < branch.reqStars || cur.cash < reqCash) {
      soundEngine.play('error');
      return;
    }

    const curGear = cur.bossGear || createInitialTycoonState(0).bossGear;
    const nextBossGear = {
      ...curGear,
      chests: {
        wood: curGear.chests?.wood || 0,
        gold: (curGear.chests?.gold || 0) + 2
      }
    };
    const curCodex = normalizeVipCodex(cur.vipCodex, getTodayStr());
    const nextUnlocked = [...unlocked, branch.index].sort((a, b) => a - b);
    const newBranchSnap = createFreshBranchData();
    const switched = applyBranchSnapshot(
      {
        ...cur,
        cash: Math.max(0, cur.cash - reqCash), // CHỈ trừ Phí Giấy Phép, GIỮ NGUYÊN phần dư!
        branchMedals: Math.max((cur.branchMedals || 0) + 1, branch.index),
        unlockedBranches: nextUnlocked,
        bossGear: nextBossGear,
        vipCodex: { ...curCodex, tokens: (curCodex.tokens || 0) + 2 },
        contributions: bumpUpgradeMeta(cur).contributions
      },
      branch.index,
      newBranchSnap
    );

    soundEngine.play('branchFanfare');
    worldRef.current = createSimulationWorld();
    cleanlinessRef.current = 100;
    setCleanliness(100);
    stateRef.current = switched;
    setState(switched);
    setSelectedTarget(null);
    setBottomPanel(null);
    const now = Date.now();
    flushToFirebase(switched, {
      logs: [
        {
          id: `log_branch_${now}`,
          actor: playerName,
          action: `vừa mở rộng sang CN ${branch.index + 1} "${branch.name}" (Doanh thu x${branch.multiplier} • Giá sàn x${branch.costFloorMult}) & nhận +2 Rương Vàng + 2 Vé Gắp!`,
          petComment: `Chúc mừng khai trương ${branch.name}!! Đế chế đa chi nhánh của mình đỉnh quá đi!`,
          timestamp: now
        },
        ...(roomData?.logs || [])
      ].slice(0, 20)
    });
    showToast(
      `Khai trương ${branch.name} (Giá sàn x${branch.costFloorMult})! Giữ nguyên tiền dư & +2 Rương Vàng + 2 Vé!`
    );
  };

  const handleClaimCoopOrder = () => {
    const cur = stateRef.current;
    const coop = cur.coopOrder;
    if (!coop || coop.claimed || coop.progress < coop.target) return;
    soundEngine.play('branchFanfare');
    const curFridge = normalizeFridge(roomData?.fridge);
    const nextFridge = {
      ...curFridge,
      ingredients: {
        ...curFridge.ingredients,
        salmon: (curFridge.ingredients.salmon || 0) + 1,
        shrimp: (curFridge.ingredients.shrimp || 0) + 1
      }
    };
    const curGear = cur.bossGear || createInitialTycoonState(0).bossGear;
    const next = {
      ...cur,
      coopOrder: { ...coop, claimed: true },
      bossGear: {
        ...curGear,
        chests: {
          wood: curGear.chests?.wood || 0,
          gold: (curGear.chests?.gold || 0) + 1
        }
      }
    };
    setState(next);
    flushToFirebase(next, {
      coins: (roomData?.coins ?? 0) + (coop.rewardXu || 30),
      fridge: nextFridge
    });
    showToast('Nhận thưởng Đơn Hợp Lực: +30 Xu, +1 Cá Hồi, +1 Tôm Sú & +1 Rương Vàng!');
  };

  const handleExchangeXu = (tier) => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const daily =
      cur.dailyExchange?.date === today
        ? cur.dailyExchange
        : { date: today, xuClaimed: 0, fridgeClaims: 0 };
    const xuCap = getBranchDailyXuCap(cur.branchIndex || 0);
    const rem = Math.max(0, xuCap - daily.xuClaimed);
    const scaledCost = getScaledVaultCost(tier.cost, cur.branchIndex || 0);
    if (rem <= 0 || cur.cash < scaledCost) return;
    const actualXu = Math.min(tier.xu, rem);
    soundEngine.play('coin');
    const next = {
      ...cur,
      cash: cur.cash - scaledCost,
      dailyExchange: { ...daily, xuClaimed: daily.xuClaimed + actualXu }
    };
    setState(next);
    flushToFirebase(next, { coins: (roomData?.coins ?? 0) + actualXu });
    showToast(`Đã rút +${actualXu} Xu về ngân quỹ Nhà Chung!`);
  };

  const handleSendToFridge = (ing) => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const daily =
      cur.dailyExchange?.date === today
        ? cur.dailyExchange
        : { date: today, xuClaimed: 0, fridgeClaims: 0 };
    const fridgeCap = getBranchDailyFridgeCap(cur.branchIndex || 0);
    const scaledCost = getScaledVaultCost(ing.cost, cur.branchIndex || 0);
    if (daily.fridgeClaims >= fridgeCap || cur.cash < scaledCost) return;
    soundEngine.play('buy');
    const next = {
      ...cur,
      cash: cur.cash - scaledCost,
      dailyExchange: { ...daily, fridgeClaims: daily.fridgeClaims + 1 }
    };
    const curFridge = normalizeFridge(roomData?.fridge);
    const nextFridge = {
      ...curFridge,
      ingredients: {
        ...curFridge.ingredients,
        [ing.id]: (curFridge.ingredients[ing.id] || 0) + 1
      }
    };
    setState(next);
    flushToFirebase(next, { fridge: nextFridge });
    showToast(`Đã gửi +1 ${ing.name} thẳng vào Tủ Lạnh Nhà Bếp!`);
  };

  const handleResetTycoon = () => {
    const fresh = createInitialTycoonState(0);
    soundEngine.play('tap');
    worldRef.current = createSimulationWorld();
    dirtyCashRef.current = 0;
    cleanlinessRef.current = 100;
    setCleanliness(100);
    setVipAvailable(false);
    setVipBoostLeft(0);
    setDeliveryReady(false);
    setThiefAlert(false);
    setDroneAlert(false);
    setInspectorLeft(0);
    setSelectedTarget(null);
    setBottomPanel(null);
    stateRef.current = fresh;
    setState(fresh);
    flushToFirebase(fresh);
    showToast('Đã reset Siêu Thị về $35 — bắt đầu lại từ đầu!');
  };

  // Bộ đếm tự động sinh tin nhắn tình huống A/B (lần đầu sau 25s, sau đó 2.5-3.5 phút) & Review ngữ cảnh (50s)
  const nextDilemmaAtRef = useRef(Date.now() + 25000);
  const nextReviewAtRef = useRef(Date.now() + 48000);

  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now();
      const cur = stateRef.current;
      const w = worldRef.current;
      const phone = normalizePhoneState(cur.phone);
      let changed = false;
      let nextPhone = { ...phone };

      // Dọn tình huống hết hạn
      if (nextPhone.pendingDilemma && nextPhone.pendingDilemma.expiresAt <= now) {
        nextPhone.pendingDilemma = null;
        changed = true;
      }

      // Sinh tin nhắn tình huống mới nếu chưa có tin chờ
      if (!nextPhone.pendingDilemma && now >= nextDilemmaAtRef.current) {
        const wSnap = getCurrentWeatherSnapshot(roomId, cur.weatherOverride, now);
        const perMin = estimateIncomePerMin(cur, {
          activeBuffs: { weatherType: wSnap.type }
        });
        nextPhone.pendingDilemma = pickNextDilemma(cur, wSnap.type, partnerName, perMin, now);
        nextDilemmaAtRef.current = now + (150 + Math.floor(Math.random() * 60)) * 1000;
        soundEngine.play('phonePing');
        changed = true;
      }

      // Sinh review ngữ cảnh mới mỗi ~50s
      if (now >= nextReviewAtRef.current) {
        const wSnap = getCurrentWeatherSnapshot(roomId, cur.weatherOverride, now);
        const rev = generateContextualReview(
          cur,
          {
            weatherType: wSnap.type,
            cleanliness: w?.cleanliness ?? 100,
            checkoutCongested: Boolean(w?.checkoutCongested)
          },
          now
        );
        nextPhone.recentReviews = [rev, ...nextPhone.recentReviews].slice(0, MAX_RECENT_REVIEWS);
        nextReviewAtRef.current = now + (48 + Math.floor(Math.random() * 14)) * 1000;
        changed = true;
      }

      // Suy giảm nhẹ điểm thiện cảm nếu bỏ mặc review 1★-2★ hoặc để quán bẩn/kẹt kéo dài
      const badUnreplied = (nextPhone.recentReviews || []).filter((r) => !r.replied && r.stars <= 2).length;
      const isDirtyOrJam = (w?.cleanliness ?? 100) < 75 || Boolean(w?.checkoutCongested);
      if (badUnreplied > 0 || isDirtyOrJam) {
        const decay = (badUnreplied > 0 ? 0.008 : 0) + (isDirtyOrJam ? 0.006 : 0);
        nextPhone.goodwill = Math.max(0.05, Number(((nextPhone.goodwill ?? 0.35) - decay).toFixed(3)));
        changed = true;
      }

      // Cập nhật mượt điểm sao Mochi Maps theo tình trạng vận hành thực (kẹp đúng starCap!)
      const bd = computeMapsBreakdown(
        { ...cur, phone: nextPhone },
        {
          cleanliness: w?.cleanliness ?? 100,
          checkoutCongested: Boolean(w?.checkoutCongested)
        }
      );
      if (nextPhone.rating > bd.starCap) {
        nextPhone.rating = bd.starCap;
        changed = true;
      } else if (Math.abs(bd.rating - nextPhone.rating) >= 0.1) {
        const step = bd.rating > nextPhone.rating ? 0.1 : -0.1;
        nextPhone.rating = Number(Math.max(1.0, Math.min(bd.starCap, nextPhone.rating + step)).toFixed(1));
        changed = true;
      }

      if (changed) {
        const branchIdx = cur.branchIndex || 0;
        const hitFiveStar =
          nextPhone.rating >= 5.0 && nextPhone.reached5StarBranch < branchIdx;
        if (hitFiveStar) nextPhone.reached5StarBranch = branchIdx;
        const next = { ...cur, phone: nextPhone };
        setState(next);
        if (hitFiveStar) {
          const bName = (BRANCHES[branchIdx] || BRANCHES[0]).name;
          soundEngine.play('branchFanfare');
          flushToFirebase(next, {
            logs: [
              {
                id: `log_5star_${now}`,
                actor: playerName,
                action: `vừa đưa siêu thị "${bName}" chạm mốc 5.0★ tuyệt đối trên Mochi Maps!`,
                petComment: 'Siêu thị 5 sao đẳng cấp nhất thành phố rồi!! Chủ giỏi quá trời luôn!',
                timestamp: now
              },
              ...(roomData?.logs || [])
            ].slice(0, 20)
          });
          showToast('Chúc mừng! Siêu thị vừa chạm mốc 5.0★ trên Mochi Maps (+45% Doanh thu & x2 VIP)!');
        }
      }
    }, 3000);
    return () => clearInterval(t);
  }, [roomId, partnerName, playerName, roomData?.logs, flushToFirebase, showToast]);

  const handleChooseDilemma = (dilemma, choiceKey) => {
    const cur = stateRef.current;
    const opt = choiceKey === 'A' ? dilemma.optionA : dilemma.optionB;
    if (!opt) return;
    if (opt.costCash > 0 && cur.cash < opt.costCash) {
      soundEngine.play('error');
      return;
    }

    const now = Date.now();
    const curPhone = normalizePhoneState(cur.phone);
    let nextCash = cur.cash - (opt.costCash || 0) + (opt.rewardCash || 0);
    let nextTotal = cur.totalEarned + (opt.rewardCash || 0);
    let nextBuff = curPhone.activeBuff;
    let outcomeParts = [];

    if (opt.costCash > 0) outcomeParts.push(`-$${formatMoney(opt.costCash)}`);
    if (opt.rewardCash > 0) outcomeParts.push(`+$${formatMoney(opt.rewardCash)}`);

    if (opt.buff) {
      nextBuff = {
        ...opt.buff,
        expiresAt: now + (opt.buff.durSec || 120) * 1000
      };
      outcomeParts.push(opt.buff.label);
    }

    let nextGear = cur.bossGear;
    if (opt.chestChance && Math.random() < opt.chestChance && nextGear) {
      nextGear = {
        ...nextGear,
        chests: {
          ...nextGear.chests,
          wood: (nextGear.chests?.wood || 0) + 1
        }
      };
      outcomeParts.push('+1 Rương Gỗ!');
    }

    const nextGoodwill = Math.max(
      0,
      Math.min(1, (curPhone.goodwill ?? 0.45) + (opt.goodwillDelta || 0))
    );
    const nextRating = Number(
      Math.max(1.0, Math.min(5.0, curPhone.rating + (opt.goodwillDelta || 0) * 1.6)).toFixed(1)
    );

    const chatEntry = {
      id: `chat_${now}`,
      contactId: dilemma.contactId,
      contactName: dilemma.contactName,
      choiceTitle: opt.title,
      outcome: outcomeParts.join(' • ') || 'Đã kích hoạt!',
      timestamp: now
    };

    const nextPhone = {
      ...curPhone,
      pendingDilemma: null,
      activeBuff: nextBuff,
      goodwill: nextGoodwill,
      rating: nextRating,
      totalDecisions: (curPhone.totalDecisions || 0) + 1,
      recentChats: [chatEntry, ...curPhone.recentChats].slice(0, MAX_RECENT_CHATS)
    };

    soundEngine.play(opt.buff ? 'upgrade' : 'coin');
    const next = {
      ...cur,
      cash: nextCash,
      totalEarned: nextTotal,
      bossGear: nextGear,
      phone: nextPhone
    };
    setState(next);
    flushToFirebase(next);
    showToast(`MochiChat: ${opt.title} (${chatEntry.outcome})`);
  };

  const handleReplyReview = (reviewId, replyText) => {
    const cur = stateRef.current;
    const curPhone = normalizePhoneState(cur.phone);
    const target = curPhone.recentReviews.find((r) => r.id === reviewId && !r.replied);
    if (!target) return;

    const perSec = Math.max(2, estimateIncomePerMin(cur, { activeBuffs }) / 60);
    const bonus = Math.max(12, Math.round(perSec * 8));
    const nextReviews = curPhone.recentReviews.map((r) =>
      r.id === reviewId ? { ...r, replied: true, replyText } : r
    );
    const nextGoodwill = Math.min(1, (curPhone.goodwill ?? 0.45) + 0.04);
    const nextRating = Number(Math.min(5.0, curPhone.rating + 0.04).toFixed(1));

    const nextPhone = {
      ...curPhone,
      goodwill: nextGoodwill,
      rating: nextRating,
      totalReplies: (curPhone.totalReplies || 0) + 1,
      recentReviews: nextReviews
    };

    soundEngine.play('reviewStar');
    const next = {
      ...cur,
      cash: cur.cash + bonus,
      totalEarned: cur.totalEarned + bonus,
      phone: nextPhone
    };
    setState(next);
    flushToFirebase(next);
    showToast(`Đã phản hồi khách! +$${formatMoney(bonus)} & +0.04★ Mochi Maps`);
  };

  const handleRequestAiReview = async () => {
    const cur = stateRef.current;
    const w = worldRef.current;
    const rev = await requestAiCustomerReview(cur, {
      weatherType: weatherSnapshot.type,
      cleanliness: w?.cleanliness ?? 100
    });
    const latest = stateRef.current;
    const curPhone = normalizePhoneState(latest.phone);
    const nextPhone = {
      ...curPhone,
      aiReviewUsedAt: Date.now(),
      recentReviews: [rev, ...curPhone.recentReviews].slice(0, MAX_RECENT_REVIEWS)
    };
    soundEngine.play('phonePing');
    const next = { ...latest, phone: nextPhone };
    setState(next);
    flushToFirebase(next);
  };

  const handleTriggerRainbow = () => {
    const cur = stateRef.current;
    const now = Date.now();
    if (now < (cur.teruUsedAt || 0) + TERU_COOLDOWN_MS) {
      soundEngine.play('error');
      return;
    }
    const nextOverride = {
      type: 'rainbow',
      expiresAt: now + RAINBOW_DURATION_MS,
      triggeredBy: playerName
    };
    const next = {
      ...cur,
      weatherOverride: nextOverride,
      teruUsedAt: now
    };
    soundEngine.play('rainbowChime');
    setState(next);
    setWeatherModalOpen(false);
    flushToFirebase(next, {
      logs: [
        {
          id: `log_rainbow_${now}`,
          actor: playerName,
          action: 'vừa treo Búp Bê Cầu Nắng gọi Cầu Vồng rực rỡ cho Siêu Thị Mochi!',
          petComment: 'Woa!! Cầu vồng bảy sắc mọc lên rồi kìa!! Cả 12 quầy x2 doanh thu luôn!',
          timestamp: now
        },
        ...(roomData?.logs || [])
      ].slice(0, 20)
    });
    showToast('Cầu Vồng Sau Mưa bừng sáng 4 phút! Toàn bộ 12 quầy x2 + 50% Tip!');
  };

  const handleJumpToWeatherDept = (dept) => {
    soundEngine.play('tap');
    setWeatherModalOpen(false);
    setBottomPanel(null);
    setJumpTarget({ gx: dept.gx, gy: dept.gy, zoom: 0.92, token: Date.now() });
    setSelectedTarget({ type: 'department', id: dept.id });
  };

  const handleTapBoss = useCallback(() => {
    const res = triggerBossSprint(worldRef.current);
    if (res.activated) {
      soundEngine.play('skillCast');
      showToast('Sếp Mochi bật Chạy Nước Rút x2 tốc độ trong 10 giây!');
    } else {
      soundEngine.play('tap');
    }
  }, [showToast]);

  const handleOpenChest = (chestType) => {
    const cur = stateRef.current;
    const gear = cur.bossGear;
    if (!gear) return null;
    const count = gear.chests?.[chestType] || 0;
    if (count <= 0) return null;

    const drop = rollChestDrop(chestType);
    if (drop.empty) {
      const nextGear = {
        ...gear,
        chests: {
          ...gear.chests,
          [chestType]: Math.max(0, count - 1)
        }
      };
      soundEngine.play('chestEmpty');
      const next = { ...cur, bossGear: nextGear };
      setState(next);
      flushToFirebase(next);
      return { isEmpty: true, emptyMessage: drop.emptyMessage };
    }

    const isDuplicate = Boolean(gear.unlocked?.[drop.id]);
    const rarityMeta = RARITY_META[drop.rarity];
    const shardsGained = isDuplicate ? rarityMeta.shards : 0;

    const nextUnlocked = isDuplicate
      ? gear.unlocked
      : { ...(gear.unlocked || {}), [drop.id]: 1 };

    const nextGear = {
      ...gear,
      unlocked: nextUnlocked,
      shards: (gear.shards || 0) + shardsGained,
      chests: {
        ...gear.chests,
        [chestType]: Math.max(0, count - 1)
      }
    };

    soundEngine.play('chestOpen');
    const next = { ...cur, bossGear: nextGear };
    setState(next);

    // Nếu mở được món Sử Thi hoặc Truyền Thuyết -> ghi log tự hào vào Nhà Chung cho petBrain.js khen!
    if (drop.rarity === 'epic' || drop.rarity === 'legendary') {
      const now = Date.now();
      const chestLabel = chestType === 'gold' ? 'Rương Vàng' : 'Rương Gỗ';
      flushToFirebase(next, {
        logs: [
          {
            id: `log_gear_${now}`,
            actor: playerName,
            action: `vừa mở ${chestLabel} trúng ${drop.name} (${rarityMeta.label}) cho Sếp Mochi!`,
            petComment: `Oa oa!! ${drop.name} xịn quá trời luôn!! Con đeo vào đi tuần tra siêu thị oách nhất phố luôn!`,
            timestamp: now
          },
          ...(roomData?.logs || [])
        ].slice(0, 20)
      });
    } else {
      flushToFirebase(next);
    }

    return { drop, isDuplicate, shardsGained };
  };

  const handleBuyWoodChest = (cost) => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const curGear = cur.bossGear;
    if (!curGear) return;
    const boughtToday = curGear.dailyBuy?.date === today ? curGear.dailyBuy?.count || 0 : 0;
    if (boughtToday >= MAX_DAILY_WOOD_CHEST_BUY || cur.cash < cost) return;

    soundEngine.play('buy');
    const next = {
      ...cur,
      cash: cur.cash - cost,
      bossGear: {
        ...curGear,
        chests: {
          ...curGear.chests,
          wood: (curGear.chests?.wood || 0) + 1
        },
        dailyBuy: { date: today, count: boughtToday + 1 }
      }
    };
    setState(next);
    flushToFirebase(next);
    showToast('Đã đổi +1 Rương Gỗ cho Sếp Mochi!');
  };

  const handleEquipGear = (item) => {
    const cur = stateRef.current;
    const curGear = cur.bossGear;
    if (!curGear?.unlocked?.[item.id]) return;
    const alreadyEquipped = curGear.equipped?.[item.slot] === item.id;
    soundEngine.play('tap');
    const next = {
      ...cur,
      bossGear: {
        ...curGear,
        equipped: {
          ...curGear.equipped,
          [item.slot]: alreadyEquipped ? null : item.id
        }
      }
    };
    setState(next);
    flushToFirebase(next);
  };

  const handleUpgradeGear = (item) => {
    const cur = stateRef.current;
    const curGear = cur.bossGear;
    const curLv = curGear?.unlocked?.[item.id] || 0;
    if (curLv <= 0 || curLv >= MAX_GEAR_LEVEL) return;
    const cost = getGearUpgradeCost(item, curLv, cur.branchIndex || 0);
    if ((curGear.shards || 0) < cost.shards || cur.cash < cost.cash) return;

    soundEngine.play('upgrade');
    const next = {
      ...cur,
      cash: cur.cash - cost.cash,
      bossGear: {
        ...curGear,
        shards: (curGear.shards || 0) - cost.shards,
        unlocked: {
          ...curGear.unlocked,
          [item.id]: curLv + 1
        }
      }
    };
    setState(next);
    flushToFirebase(next);
    showToast(`Đã nâng ${item.name} lên Lv.${curLv + 1}!`);
  };

  // --- GỬI & MỞ HỘP QUÀ TIẾP TẾ CẶP ĐÔI (PARTNER DROP) ---
  const handleSendPartnerDrop = (packId, rawMessage) => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const now = Date.now();
    const supply = normalizeCoopSupply(cur.coopSupply, today);
    const sentToday = supply.sendHistory?.date === today ? supply.sendHistory?.count || 0 : 0;
    if (sentToday >= MAX_DAILY_PARTNER_DROPS) {
      showToast('Hôm nay đã gửi đủ 3 hộp quà tiếp tế rồi!');
      return;
    }
    if (now - (supply.sendHistory?.lastSentAt || 0) < PARTNER_DROP_COOLDOWN_MS) {
      const mins = Math.ceil((PARTNER_DROP_COOLDOWN_MS - (now - supply.sendHistory.lastSentAt)) / 60000);
      showToast(`Chờ thêm ${mins} phút nữa mới gửi hộp quà tiếp được nhé!`);
      return;
    }
    const perMin = estimateIncomePerMin(cur, { isCoopShift, isVipBoost, activeBuffs });
    const cost = getPartnerDropSendCost(sentToday, perMin);
    if (cur.cash < cost) {
      showToast(`Cần $${formatMoney(cost)} để gửi hộp quà này!`);
      return;
    }
    const pack = DROP_PACK_BY_ID[packId] || DROP_PACK_BY_ID.pack_coffee;
    const cleanMsg = String(rawMessage || '').trim().slice(0, 60) || 'Cố lên sếp yêu, bán đắt hàng nha!';
    const nextSupply = {
      ...supply,
      partnerDrop: {
        id: `drop_${now}`,
        fromRole: playerRole,
        fromName: playerName,
        packId: pack.id,
        message: cleanMsg,
        sentAt: now,
        claimed: false
      },
      sendHistory: { date: today, count: sentToday + 1, lastSentAt: now }
    };
    const next = {
      ...cur,
      cash: cur.cash - cost,
      coopSupply: nextSupply
    };
    soundEngine.play('upgrade');
    setState(next);
    const nextLogs = [
      {
        id: `drop_send_${now}`,
        text: `${playerName} vừa đặt hộp quà "${pack.name}" trước cổng Siêu Thị cho ${partnerName}!`,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      },
      ...(roomData?.logs || [])
    ].slice(0, 25);
    flushToFirebase(next, { logs: nextLogs });
    showToast(`Đã gửi "${pack.name}" trước cổng cho ${partnerName}!`);
  };

  const handleClaimPartnerDrop = (drop) => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const now = Date.now();
    const supply = normalizeCoopSupply(cur.coopSupply, today);
    const targetDrop = drop || supply.partnerDrop;
    if (!targetDrop || targetDrop.claimed) return { summary: 'Hộp quà đã được mở!' };

    const pack = DROP_PACK_BY_ID[targetDrop.packId] || DROP_PACK_BY_ID.pack_coffee;
    const perMin = estimateIncomePerMin(cur, { isCoopShift, isVipBoost, activeBuffs });
    let nextCash = cur.cash;
    let nextTotal = cur.totalEarned;
    let nextBossGear = cur.bossGear;
    let nextPartnerBuff = supply.partnerBuff;
    let extraRootUpdates = {};
    let summary = pack.shortReward;

    if (pack.id === 'pack_coffee') {
      nextPartnerBuff = {
        packId: pack.id,
        label: 'Cà Phê Tiếp Sức (x3 • +30% tốc)',
        profitMult: 3,
        speedMult: 1.3,
        expiresAt: now + 4 * 60 * 1000
      };
      summary = 'Kích hoạt x3 Lợi nhuận & +30% Tốc độ trong 4 phút!';
    } else if (pack.id === 'pack_pastry') {
      const bonusCash = Math.max(250, Math.round(perMin * 3));
      nextCash += bonusCash;
      nextTotal += bonusCash;
      const bg = cur.bossGear || createInitialTycoonState(0).bossGear;
      nextBossGear = {
        ...bg,
        chests: { ...(bg.chests || { wood: 0, gold: 0 }), wood: (bg.chests?.wood || 0) + 1 }
      };
      summary = `Nhận +$${formatMoney(bonusCash)} tiền mặt & +1 Rương Gỗ!`;
    } else if (pack.id === 'pack_basket') {
      nextPartnerBuff = {
        packId: pack.id,
        label: 'Giỏ Hoa Quả Tươi (x2)',
        profitMult: 2,
        speedMult: 1,
        expiresAt: now + 3 * 60 * 1000
      };
      const fridge = normalizeFridge(roomData?.fridge);
      const nextIngs = { ...(fridge.ingredients || {}) };
      const pool = FRIDGE_PERK_ITEMS || [];
      const pickedNames = [];
      for (let k = 0; k < 2 && pool.length > 0; k++) {
        const item = pool[Math.floor(Math.random() * pool.length)];
        nextIngs[item.id] = (nextIngs[item.id] || 0) + 1;
        pickedNames.push(item.name);
      }
      extraRootUpdates.fridge = { ...fridge, ingredients: nextIngs };
      summary = `+2 Nguyên liệu (${pickedNames.join(', ')}) vào Tủ Lạnh & x2 Lợi nhuận 3p!`;
    }

    const nextSupply = {
      ...supply,
      partnerDrop: { ...targetDrop, claimed: true },
      partnerBuff: nextPartnerBuff
    };
    const next = {
      ...cur,
      cash: nextCash,
      totalEarned: nextTotal,
      bossGear: nextBossGear,
      coopSupply: nextSupply
    };
    soundEngine.play('giftPop');
    setState(next);
    const senderLabel = targetDrop.fromName || partnerName;
    const nextLogs = [
      {
        id: `drop_claim_${now}`,
        text: `${playerName} vừa mở hộp quà "${pack.name}" của ${senderLabel} tại Siêu Thị Mochi!`,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      },
      ...(roomData?.logs || [])
    ].slice(0, 25);
    flushToFirebase(next, { ...extraRootUpdates, logs: nextLogs });
    showToast(summary);
    return { summary };
  };

  // --- MÁY GẮP THÚ GACHA 12 BÙA MAY MẮN & VÉ GẮP (HARDCORE: CÓ HỤT & TUỘT BÓNG!) ---
  const handlePlayClaw = (count = 1, zoneOrMode = 'normal') => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const codex = normalizeVipCodex(cur.vipCodex, today);
    const plays = Math.min(count, codex.tokens || 0);
    if (plays <= 0) {
      showToast('Hết Vé Gắp Thú! Hãy nhận Vé miễn phí hoặc đổi Vé nhé!');
      return null;
    }

    const attempts =
      zoneOrMode === 'fast5' || plays > 1
        ? rollClawFastFive(plays)
        : [rollClawAttempt(zoneOrMode === true ? 'gold' : zoneOrMode === false ? 'normal' : zoneOrMode)];

    const nextCharms = { ...(codex.charms || {}) };
    let nextBossGear = cur.bossGear;
    const items = [];
    const legendaryPulled = [];
    let failCount = 0;
    let firstFailMsg = '';
    let anyGold = false;

    attempts.forEach((att) => {
      if (att.isGold) anyGold = true;
      if (att.outcome !== 'win' || !att.charm) {
        failCount += 1;
        if (!firstFailMsg) firstFailMsg = att.message || 'Á! Tuột tay mất rồi!';
        return;
      }
      const charm = att.charm;
      if (charm.rarity === 'legendary') legendaryPulled.push(charm.name);
      const prevEntry = nextCharms[charm.id];
      if (!prevEntry) {
        nextCharms[charm.id] = { level: 1, copies: 0 };
        items.push({ charm, isNew: true, isMaxBonus: false });
      } else if ((prevEntry.level || 1) >= MAX_CHARM_LEVEL) {
        const bg = nextBossGear || createInitialTycoonState(0).bossGear;
        nextBossGear = { ...bg, blueprints: (bg.blueprints || 0) + 25 };
        items.push({ charm, isNew: false, isMaxBonus: true });
      } else {
        nextCharms[charm.id] = {
          level: prevEntry.level || 1,
          copies: (prevEntry.copies || 0) + 1
        };
        items.push({ charm, isNew: false, isMaxBonus: false });
      }
    });

    const nextCodex = {
      ...codex,
      tokens: Math.max(0, (codex.tokens || 0) - plays),
      charms: nextCharms
    };
    const next = { ...cur, bossGear: nextBossGear, vipCodex: nextCodex };
    setState(next);

    let extraRootUpdates = {};
    if (legendaryPulled.length > 0) {
      const now = Date.now();
      extraRootUpdates.logs = [
        {
          id: `claw_leg_${now}`,
          actor: playerName,
          action: `vừa gắp trúng Bùa Huyền Thoại "${legendaryPulled[0]}" tại Máy Gắp Thú Siêu Thị!`,
          timestamp: now
        },
        ...(roomData?.logs || [])
      ].slice(0, 25);
    }
    flushToFirebase(next, extraRootUpdates);

    const summaryText =
      plays > 1
        ? `Gắp x${plays}: Trúng ${items.length} Bùa • Tuột/Hụt ${failCount} lượt!`
        : '';
    return {
      outcome: attempts[0]?.outcome || 'win',
      items,
      hitGold: anyGold,
      failMessage: firstFailMsg,
      summaryText
    };
  };

  const handleUpgradeCharm = (charmId) => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const codex = normalizeVipCodex(cur.vipCodex, today);
    const entry = codex.charms?.[charmId];
    if (!entry || entry.level >= MAX_CHARM_LEVEL) return;
    const needed = getCharmCopiesNeeded(entry.level);
    if ((entry.copies || 0) < needed) return;

    const nextCharms = {
      ...codex.charms,
      [charmId]: {
        level: entry.level + 1,
        copies: entry.copies - needed
      }
    };
    const next = { ...cur, vipCodex: { ...codex, charms: nextCharms } };
    soundEngine.play('upgrade');
    setState(next);
    flushToFirebase(next);
    showToast(`Đã nâng cấp Bùa May Mắn lên Lv.${entry.level + 1}!`);
  };

  const handleClaimDailyToken = () => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const codex = normalizeVipCodex(cur.vipCodex, today);
    if (codex.dailyFreeDate === today) return;
    const next = {
      ...cur,
      vipCodex: {
        ...codex,
        tokens: (codex.tokens || 0) + 1,
        dailyFreeDate: today
      }
    };
    soundEngine.play('coin');
    setState(next);
    flushToFirebase(next);
    showToast('Đã nhận +1 Vé Gắp Thú miễn phí hôm nay!');
  };

  const handleBuyToken = () => {
    const cur = stateRef.current;
    const today = getTodayStr();
    const codex = normalizeVipCodex(cur.vipCodex, today);
    const bought = codex.dailyBuy?.date === today ? codex.dailyBuy.count || 0 : 0;
    if (bought >= MAX_DAILY_TOKEN_BUY) {
      showToast('Hôm nay đã đổi đủ 2/2 Vé Gắp Thú!');
      return;
    }
    const perMin = estimateIncomePerMin(cur, { isCoopShift, isVipBoost, activeBuffs });
    const cost = getClawTokenBuyCost(bought, perMin);
    if (cur.cash < cost) {
      showToast(`Cần $${formatMoney(cost)} để đổi 1 Vé Gắp Thú!`);
      return;
    }
    const next = {
      ...cur,
      cash: cur.cash - cost,
      vipCodex: {
        ...codex,
        tokens: (codex.tokens || 0) + 1,
        dailyBuy: { date: today, count: bought + 1 }
      }
    };
    soundEngine.play('upgrade');
    setState(next);
    flushToFirebase(next);
    showToast(`Đã đổi +1 Vé Gắp Thú ($${formatMoney(cost)})!`);
  };

  // --- HỘI CHỢ CUỐI TUẦN 48H: THẢ ĐÈN/PHÁO HOA & NHẬN 10 MỐC THƯỞNG (MỐC 10 MỞ KHÓA NỘI THẤT GIỚI HẠN 2D!) ---
  const handleTriggerFestival = () => {
    const now = Date.now();
    const sched = getWeekendFairSchedule(now);
    if (!sched.isActive) return;
    const cur = stateRef.current;
    const fair = normalizeWeekendFair(cur.weekendFair, sched.eventId);
    const lastUsed = fair.festivalUsedAt?.[playerRole] || 0;
    if (now - lastUsed < FESTIVAL_COOLDOWN_MS) {
      const mins = Math.ceil((FESTIVAL_COOLDOWN_MS - (now - lastUsed)) / 60000);
      showToast(`Chờ ${mins} phút nữa mới thả lễ hội tiếp được nha!`);
      return;
    }

    const nextFair = {
      ...fair,
      points: Math.min(FAIR_MAX_POINTS, (fair.points || 0) + FESTIVAL_POINTS_REWARD),
      contrib: {
        ...fair.contrib,
        [playerRole]: (fair.contrib?.[playerRole] || 0) + FESTIVAL_POINTS_REWARD
      },
      festivalUsedAt: {
        ...fair.festivalUsedAt,
        [playerRole]: now
      },
      festivalBuffUntil: now + FESTIVAL_BUFF_DURATION_MS
    };
    const next = { ...cur, weekendFair: nextFair };
    soundEngine.play('fairFestival');
    triggerFestivalBurst(worldRef.current, sched.theme.id);
    setState(next);
    flushToFirebase(next);
    showToast(`${sched.theme.festivalBtnLabel}! +${FESTIVAL_POINTS_REWARD}đ Hội Chợ & +35% Doanh thu trong 2 phút!`);
  };

  const applyFairMilestonesClaim = (milestonesToClaim) => {
    if (!milestonesToClaim || milestonesToClaim.length === 0) return;
    const now = Date.now();
    const sched = getWeekendFairSchedule(now);
    const cur = stateRef.current;
    const fair = normalizeWeekendFair(cur.weekendFair, sched.eventId);
    const claimedSet = new Set(fair.claimedMilestones || []);
    const unlockedDecors = new Set(fair.unlockedDecors || []);

    const perMin = estimateIncomePerMin(cur, { isCoopShift, isVipBoost, activeBuffs });
    let addCash = 0;
    let addCoins = 0;
    let addWood = 0;
    let addGold = 0;
    let addTokens = 0;
    let addIngCount = 0;
    let grandUnlockedNew = false;
    let grandHit = false;

    milestonesToClaim.forEach((m) => {
      if (claimedSet.has(m.id) || (fair.points || 0) < m.req) return;
      claimedSet.add(m.id);
      if (m.cashMins) addCash += Math.max(150, Math.round(perMin * m.cashMins));
      if (m.coins) addCoins += m.coins;
      if (m.woodChests) addWood += m.woodChests;
      if (m.goldChests) addGold += m.goldChests;
      if (m.tokens) addTokens += m.tokens;
      if (m.fridgeIngs) addIngCount += m.fridgeIngs;
      if (m.isGrand) {
        grandHit = true;
        const decorId = sched.theme.decorId;
        if (unlockedDecors.has(decorId)) {
          // Đã sở hữu -> Gói Quà Hoàng Kim
          addCoins += 50;
          addGold += 2;
          addTokens += 5;
        } else {
          unlockedDecors.add(decorId);
          grandUnlockedNew = true;
        }
      }
    });

    const curGear = cur.bossGear || createInitialTycoonState(0).bossGear;
    const curCodex = normalizeVipCodex(cur.vipCodex, getTodayStr());
    const nextFair = {
      ...fair,
      claimedMilestones: Array.from(claimedSet).sort((a, b) => a - b),
      unlockedDecors: Array.from(unlockedDecors)
    };
    const next = {
      ...cur,
      cash: cur.cash + addCash,
      totalEarned: cur.totalEarned + addCash,
      bossGear: {
        ...curGear,
        chests: {
          wood: (curGear.chests?.wood || 0) + addWood,
          gold: (curGear.chests?.gold || 0) + addGold
        }
      },
      vipCodex: {
        ...curCodex,
        tokens: (curCodex.tokens || 0) + addTokens
      },
      weekendFair: nextFair
    };

    const extraRoot = {};
    if (addCoins > 0) {
      const nextRoomCoins = (roomCoinsRef.current || 0) + addCoins;
      roomCoinsRef.current = nextRoomCoins;
      extraRoot.coins = nextRoomCoins;
    }
    if (addIngCount > 0) {
      const fridge = normalizeFridge(roomData?.fridge);
      const nextIngs = { ...(fridge.ingredients || {}) };
      const pool = FRIDGE_PERK_ITEMS || [];
      for (let i = 0; i < addIngCount && pool.length > 0; i++) {
        const picked = pool[Math.floor(Math.random() * pool.length)];
        nextIngs[picked.id] = (nextIngs[picked.id] || 0) + 1;
      }
      extraRoot.fridge = { ...fridge, ingredients: nextIngs };
    }
    if (grandUnlockedNew) {
      const curInv = normalizeInventoryList(roomData?.room?.inventory);
      if (!curInv.includes(sched.theme.decorId)) {
        extraRoot['room/inventory'] = [...curInv, sched.theme.decorId];
      }
      extraRoot.logs = [
        {
          id: `fair_grand_${now}`,
          actor: playerName,
          action: `Cả 2 vừa chinh phục Mốc 10 ${sched.theme.name} và mang về "${sched.theme.decorName}" cho Phòng Khách Nhà Chung!`,
          timestamp: now
        },
        ...(roomData?.logs || [])
      ].slice(0, 25);
    }

    soundEngine.play(grandHit ? 'grandUnlock' : 'chestOpen');
    setState(next);
    flushToFirebase(next, extraRoot);
    showToast(
      grandUnlockedNew
        ? `Mở khóa vĩnh viễn "${sched.theme.decorName}" cho Phòng Khách & +${addCoins} Xu!`
        : `Đã nhận thưởng ${milestonesToClaim.length} mốc Hội Chợ Cuối Tuần!`
    );
  };

  // Nhiệm vụ dẫn đường hiện tại (52 nhiệm vụ)
  const currentMission = MISSIONS[state.missionIndex] || null;
  const isMissionDone = currentMission ? currentMission.check(state) : false;

  const handleMissionCardClick = () => {
    if (!currentMission) return;
    if (isMissionDone) {
      soundEngine.play('win');
      const cur = stateRef.current;
      const completedNum = cur.missionIndex + 1;
      const curGear = cur.bossGear || createInitialTycoonState(0).bossGear;
      let chestMsg = '';
      let nextChests = curGear.chests || { wood: 0, gold: 0 };
      if (completedNum % 15 === 0) {
        nextChests = { ...nextChests, gold: (nextChests.gold || 0) + 1 };
        chestMsg = ' & +1 Rương Vàng!';
      } else if (completedNum % 5 === 0) {
        nextChests = { ...nextChests, wood: (nextChests.wood || 0) + 1 };
        chestMsg = ' & +1 Rương Gỗ!';
      }
      const curCodex = normalizeVipCodex(cur.vipCodex, getTodayStr());
      const bonusToken = completedNum % 3 === 0 ? 1 : 0;
      const tokenMsg = bonusToken > 0 ? ' & +1 Vé Gắp Thú!' : '';
      const next = {
        ...cur,
        cash: cur.cash + currentMission.reward,
        totalEarned: cur.totalEarned + currentMission.reward,
        missionIndex: completedNum,
        bossGear: { ...curGear, chests: nextChests },
        vipCodex: bonusToken > 0 ? { ...curCodex, tokens: (curCodex.tokens || 0) + bonusToken } : curCodex
      };
      setState(next);
      flushToFirebase(next);
      showToast(`Hoàn thành nhiệm vụ #${completedNum}! +$${formatMoney(currentMission.reward)}${chestMsg}${tokenMsg}`);
    } else {
      // Chưa xong -> lướt camera easeOutCubic 380ms tới khu vực cần nâng cấp!
      const target = getMissionJumpTarget(currentMission);
      if (target) {
        soundEngine.play('tap');
        setJumpTarget({ gx: target.gx, gy: target.gy, zoom: target.zoom, token: Date.now() });
      }
    }
  };

  const rollingCash = useRollingNumber(state.cash);
  const empireIncome = estimateEmpireIncomePerMin(state, { isCoopShift, isVipBoost, activeBuffs });
  const incomePerMin = empireIncome.totalPerMin;
  const repStars = getReputationStars(state);
  const currentBranch = BRANCHES[state.branchIndex || 0] || BRANCHES[0];
  const canUsePetPromo = Date.now() - (state.petPromoUsedAt || 0) >= 4 * 60 * 60 * 1000;
  const rushEnergy = Math.floor(state.rushHour?.energy || 0);
  const rushLeftSec = Math.max(0, Math.ceil(((state.rushHour?.activeUntil || 0) - nowTs) / 1000));
  const activePartnerDrop = state.coopSupply?.partnerDrop || null;
  const hasPartnerDropToClaim = Boolean(
    activePartnerDrop &&
      !activePartnerDrop.claimed &&
      (activePartnerDrop.fromRole !== playerRole || activePartnerDrop.fromRole === 'preview')
  );
  const coopReadyDot = Boolean(
    (state.coopOrder && !state.coopOrder.claimed && state.coopOrder.progress >= state.coopOrder.target) ||
      hasPartnerDropToClaim
  );

  // Kỹ năng Quản Lý nào đang sẵn sàng để hiện nút tắt bên dải trái (tính gộp Bùa Đồng Hồ Cát)
  const codexPerm = computeCodexPermanentStats(state.vipCodex);
  const cdMult = Math.max(
    0.35,
    (1 - (state.research?.managerTraining || 0) * 0.08) * (1 - codexPerm.skillCdReduce)
  );
  const readySkills = Object.values(ZONE_SKILLS).filter((sk) => {
    const hasMgr = sk.reqDeptIds.some((id) => state.managers?.[id]?.hired);
    if (!hasMgr) return false;
    const usedAt = state.zoneSkillsUsedAt?.[sk.id] || 0;
    return nowTs >= usedAt + sk.cooldownSec * 1000 * cdMult;
  });

  return (
    <div
      style={{ backgroundColor: currentBranch.bgBottom }}
      className="fixed inset-0 w-full h-[100lvh] min-h-[100dvh] z-[80] overflow-hidden select-none"
    >
      {/* 1. BẢN ĐỒ ISOMETRIC 3 KHU VỰC TOÀN MÀN HÌNH 100% */}
      <IsometricCanvas
        worldRef={worldRef}
        stateRef={stateRef}
        isCoopShift={isCoopShift}
        isVipBoost={isVipBoost}
        activeBuffs={activeBuffs}
        zoom={zoom}
        jumpTarget={jumpTarget}
        selectedTarget={selectedTarget}
        onSelectTarget={(target) => {
          setBottomPanel(null);
          if (target?.type === 'delivery') {
            setSelectedTarget(null);
            setBottomPanel('delivery');
          } else {
            setSelectedTarget(target);
          }
        }}
        onActiveZoneChange={setActiveZone}
        onVipArrive={handleVipArrive}
        onTapDeliveryVan={handleDispatchDelivery}
        onTapVipCar={handleClaimVip}
        onTapTrash={handleTapTrash}
        onTapThief={handleTapThief}
        onTapDrone={handleTapDrone}
        onTapBoss={handleTapBoss}
        playerRole={playerRole}
        onTapPartnerDrop={() => {
          soundEngine.play('tap');
          setSelectedTarget(null);
          setBottomPanel(null);
          setPartnerDropModalOpen(true);
        }}
        onTapClawMachine={() => {
          soundEngine.play('tap');
          setSelectedTarget(null);
          setBottomPanel(null);
          setVipClawInitialTab('claw');
          setVipClawModalOpen(true);
        }}
        onTapFairPavilion={() => {
          soundEngine.play('tap');
          setSelectedTarget(null);
          setBottomPanel(null);
          setWeekendFairModalOpen(true);
        }}
        onThiefAppear={handleThiefAppear}
        onThiefCaught={handleThiefCaught}
        onDroneArrive={handleDroneArrive}
        onInspectorStart={handleInspectorStart}
        onInspectorPass={handleInspectorPass}
        onInspectorFail={handleInspectorFail}
      />

      {/* 2. TOP BAR NỔI GỌN GÀNG (TỐI ƯU 375px - 430px, VÙNG CHẠM >= 42px) */}
      <div
        style={{ top: 'max(env(safe-area-inset-top, 8px), 8px)' }}
        className="fixed inset-x-0 max-w-[540px] mx-auto z-[60] px-2 pointer-events-none flex items-center justify-between gap-1.5"
      >
        {/* Trái: Nút về nhà + Tiền mặt Rolling Number & $/phút */}
        <div className="pointer-events-auto flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              flushToFirebase();
              onExit();
            }}
            className="w-10 h-10 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] shadow-md flex items-center justify-center text-[#4A3525] active:scale-90 shrink-0"
            title="Quay lại Nhà Chung"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="px-2.5 h-10 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#4A3525] shadow-md flex items-center gap-1.5">
            <div className="w-5 h-4 rounded bg-[#63C784] border-[1.5px] border-[#4A3525] flex items-center justify-center text-[9.5px] font-black text-[#FFFDF9] shrink-0">
              $
            </div>
            <div className="leading-tight">
              <div className="text-[12px] font-black text-[#4A3525] tabular-nums">
                {formatMoney(rollingCash)}
              </div>
              <div className="text-[8.5px] font-black text-[#4F9A6D] tabular-nums whitespace-nowrap">
                +{formatMoney(incomePerMin)}/p
              </div>
            </div>
          </div>
        </div>

        {/* Phải: Danh tiếng ★ | Sạch sẽ % | Zoom */}
        <div className="pointer-events-auto flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSelectedTarget(null);
              setBottomPanel('branches');
            }}
            className="h-10 px-2 rounded-2xl bg-[#FFE082] border-2 border-[#4A3525] shadow-md text-[10px] font-black text-[#4A3525] tabular-nums active:scale-95"
            title="Chi nhánh & Sao danh tiếng"
          >
            ★{repStars} • CN{(state.branchIndex || 0) + 1}
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedTarget(null);
              setBottomPanel('managers');
            }}
            className={`h-10 px-2 rounded-2xl border-2 border-[#4A3525] shadow-md text-[10px] font-black tabular-nums ${
              cleanliness < 60 ? 'bg-[#FFB7C5] text-[#4A3525] animate-pulse' : 'bg-[#EEF9F2] text-[#4F9A6D]'
            }`}
            title="Độ sạch siêu thị"
          >
            ✨{cleanliness}%
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => (z > 0.9 ? 0.62 : z < 0.72 ? 0.84 : 1.04))}
            className="w-10 h-10 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#4A3525] shadow-md flex items-center justify-center text-[#4A3525] active:scale-90"
            title="Thu phóng bản đồ"
          >
            {zoom > 0.9 ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 3. DẢI TRÁI (NHIỆM VỤ + KỸ NĂNG QUẢN LÝ) & DẢI PHẢI (CO-OP, FLASH SALE, SỰ KIỆN) */}
      <div
        style={{ top: 'calc(max(env(safe-area-inset-top, 8px), 8px) + 48px)' }}
        className="fixed inset-x-0 max-w-[540px] mx-auto z-[58] px-2 pointer-events-none flex items-start justify-between gap-1.5"
      >
        {/* Dải bên trái */}
        <div className="pointer-events-auto flex flex-col items-start gap-1 max-w-[180px]">
          {currentMission && (
            <button
              type="button"
              onClick={handleMissionCardClick}
              className={`w-full px-2 py-1.5 rounded-xl border-2 border-[#4A3525] shadow-md text-left transition-all active:scale-95 ${
                isMissionDone
                  ? 'bg-[#63C784] text-[#FFFDF9] animate-pulse'
                  : 'bg-[#FFFDF9]/92 text-[#4A3525]'
              }`}
            >
              <div className="text-[9px] font-black flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span className="truncate">
                  #{state.missionIndex + 1} {currentMission.title}
                </span>
              </div>
              <div
                className={`text-[8.5px] font-extrabold ${
                  isMissionDone ? 'text-[#FFE066]' : 'text-[#5EA87A]'
                }`}
              >
                {isMissionDone
                  ? `BẤM NHẬN +$${formatMoney(currentMission.reward)}!`
                  : `Thưởng +$${formatMoney(currentMission.reward)}`}
              </div>
            </button>
          )}

          {/* Cụm 3 nút tròn nổi nằm ngang (40x40px, tổng 132px): [Sếp Mochi] [Điện Thoại] [Gắp & VIP] — cực gọn cho 375px! */}
          {(() => {
            const unopenedChests =
              (state.bossGear?.chests?.wood || 0) + (state.bossGear?.chests?.gold || 0);
            const hasPendingDilemma = Boolean(
              state.phone?.pendingDilemma && (state.phone.pendingDilemma.expiresAt || 0) > nowTs
            );
            const unreadReviews = (state.phone?.recentReviews || []).filter((r) => !r.replied).length;
            const phoneUnreadTotal = (hasPendingDilemma ? 1 : 0) + unreadReviews;
            const todayKey = getTodayStr();
            const clawTokens = state.vipCodex?.tokens || 0;
            const hasFreeToken = (state.vipCodex?.dailyFreeDate || '') !== todayKey;
            const clawBadgeCount = clawTokens + (hasFreeToken ? 1 : 0);

            return (
              <div className="flex items-center gap-1.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    setSelectedTarget(null);
                    setBottomPanel(null);
                    setWeatherModalOpen(false);
                    setPhoneModalOpen(false);
                    setVipClawModalOpen(false);
                    setBossGearModalOpen(true);
                  }}
                  title="Tủ Đồ Sếp Mochi & Rương Trang Bị"
                  className={`relative w-[40px] h-[40px] rounded-full bg-[#FFF8E6] border-2 border-[#4A3525] shadow-md flex items-center justify-center active:scale-90 transition-transform ${
                    unopenedChests > 0 ? 'animate-bounce' : ''
                  }`}
                >
                  <BossMochiPreviewSVG equipped={state.bossGear?.equipped} size={34} />
                  {unopenedChests > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FF5A5F] border-[1.5px] border-[#FFFDF9] text-[8px] font-black text-[#FFFDF9] inline-flex items-center justify-center tabular-nums shadow">
                      {unopenedChests}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    setSelectedTarget(null);
                    setBottomPanel(null);
                    setWeatherModalOpen(false);
                    setBossGearModalOpen(false);
                    setVipClawModalOpen(false);
                    setPhoneModalOpen(true);
                  }}
                  title="Điện Thoại Sếp (MochiChat & Mochi Maps)"
                  className={`relative w-[40px] h-[40px] rounded-full bg-[#E0F2FE] border-2 border-[#4A3525] shadow-md flex items-center justify-center active:scale-90 transition-transform ${
                    hasPendingDilemma ? 'animate-bounce' : ''
                  }`}
                >
                  <PhoneIconSVG size={23} />
                  {phoneUnreadTotal > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FF5A5F] border-[1.5px] border-[#FFFDF9] text-[8px] font-black text-[#FFFDF9] inline-flex items-center justify-center tabular-nums shadow">
                      {phoneUnreadTotal}
                    </span>
                  )}
                  {activePhoneBuff && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] border-[1.5px] border-[#FFFDF9] animate-pulse" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.play('tap');
                    setSelectedTarget(null);
                    setBottomPanel(null);
                    setWeatherModalOpen(false);
                    setBossGearModalOpen(false);
                    setPhoneModalOpen(false);
                    setVipClawInitialTab('claw');
                    setVipClawModalOpen(true);
                  }}
                  title="Máy Gắp Thú & Sổ Tay 20 Khách VIP"
                  className={`relative w-[40px] h-[40px] rounded-full bg-[#FFE4EC] border-2 border-[#4A3525] shadow-md flex items-center justify-center active:scale-90 transition-transform ${
                    clawBadgeCount > 0 ? 'animate-pulse' : ''
                  }`}
                >
                  <ClawVipIconSVG className="w-6 h-6" />
                  {clawBadgeCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FF5A5F] border-[1.5px] border-[#FFFDF9] text-[8px] font-black text-[#FFFDF9] inline-flex items-center justify-center tabular-nums shadow">
                      {clawBadgeCount}
                    </span>
                  )}
                </button>
              </div>
            );
          })()}

          {/* Nút tắt Kỹ Năng Quản Lý đang sẵn sàng */}
          {readySkills.slice(0, 2).map((sk) => (
            <button
              key={sk.id}
              type="button"
              onClick={() => handleCastZoneSkill(sk)}
              style={{ backgroundColor: sk.color }}
              className="px-2 py-1 rounded-xl border-[1.8px] border-[#4A3525] shadow text-[9.5px] font-black text-[#4A3525] flex items-center gap-1 active:scale-95"
            >
              <Crown className="w-3 h-3 shrink-0" />
              <span>{sk.skillName}!</span>
            </button>
          ))}
        </div>

        {/* Dải bên phải */}
        <div className="pointer-events-auto flex flex-col items-end gap-1 shrink-0">
          {isCoopShift && (
            <div className="px-2 py-1 rounded-full bg-[#FFB7C5] border-2 border-[#4A3525] text-[9.5px] font-black text-[#4A3525] flex items-center gap-1 shadow animate-pulse">
              <span className="w-3.5 h-3.5 rounded-full bg-[#FFE082] border border-[#4A3525] inline-flex items-center justify-center text-[7px]">
                {playerName[0]}
              </span>
              <span className="w-3.5 h-3.5 rounded-full bg-[#CFEAF7] border border-[#4A3525] -ml-1.5 inline-flex items-center justify-center text-[7px]">
                {partnerName[0]}
              </span>
              <span>Trực Đôi x2.5</span>
            </div>
          )}

          {/* Nút Giờ Vàng Flash Sale */}
          <button
            type="button"
            disabled={rushEnergy < 100 && rushLeftSec <= 0}
            onClick={handleTriggerRushHour}
            className={`px-2 py-1 rounded-xl border-[1.8px] border-[#4A3525] text-[9.5px] font-black flex items-center gap-1 shadow tabular-nums ${
              rushLeftSec > 0
                ? 'bg-[#FF9B71] text-[#FFFDF9] animate-pulse'
                : rushEnergy >= 100
                ? 'bg-[#FFE066] text-[#4A3525] animate-bounce'
                : 'bg-[#FFFDF9]/90 text-[#7D6352]'
            }`}
          >
            <Zap className="w-3 h-3 text-[#E87A4D]" />
            <span>
              {rushLeftSec > 0
                ? `Flash x2.5 • ${rushLeftSec}s`
                : rushEnergy >= 100
                ? 'GIỜ VÀNG!'
                : `Giờ Vàng ${rushEnergy}%`}
            </span>
          </button>

          {/* Viên Thuốc Thời Tiết (Weather Pill 32px gọn đẹp ngay dưới GIỜ VÀNG!) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('tap');
              setSelectedTarget(null);
              setBottomPanel(null);
              setBossGearModalOpen(false);
              setWeatherModalOpen(true);
            }}
            style={{
              backgroundColor: weatherSnapshot.meta.pillBg,
              borderColor: weatherSnapshot.meta.pillBorder,
              color: weatherSnapshot.meta.pillText
            }}
            className="h-8 px-2 rounded-full border-2 shadow-md text-[9.5px] font-black flex items-center gap-1 tabular-nums active:scale-95 transition-transform"
            title="Dự Báo Thời Tiết & Sóng Nhu Cầu"
          >
            <WeatherIconSVG type={weatherSnapshot.type} size={18} />
            <span>{weatherSnapshot.meta.shortName}</span>
            <span className="opacity-80">• {formatCountdownMmSs(weatherSnapshot.remainingSec)}</span>
          </button>

          {/* Viên Thuốc Hội Chợ Cuối Tuần 48h (30px siêu gọn — CHỈ hiện Thứ 7-CN hoặc ?fairPreview!) */}
          {fairSchedule.isActive && (() => {
            const fPts = state.weekendFair?.points || 0;
            const fPct = Math.min(100, Math.round((fPts / FAIR_MAX_POINTS) * 100));
            const fUnclaimed = getUnclaimedFairMilestones(state.weekendFair).length;
            return (
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  setSelectedTarget(null);
                  setBottomPanel(null);
                  setWeekendFairModalOpen(true);
                }}
                style={{
                  backgroundColor: fairSchedule.theme.bgSoft,
                  borderColor: fairSchedule.theme.border
                }}
                className="relative h-[30px] px-2 rounded-full border-2 shadow-md text-[9.5px] font-black text-[#4A3525] flex items-center gap-1 tabular-nums active:scale-95 transition-transform"
                title={fairSchedule.theme.name}
              >
                <FairThemeIconSVG themeId={fairSchedule.theme.id} className="w-4 h-4 shrink-0" />
                <span>Hội Chợ • {fPct}%</span>
                {fUnclaimed > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] border border-[#FFFDF9] animate-pulse shrink-0" />
                )}
              </button>
            );
          })()}

          {activeBuffs.inspectorActive && (
            <div className="px-2 py-0.5 rounded-full bg-[#FFE066] border border-[#4A3525] text-[9px] font-black text-[#4A3525] flex items-center gap-0.5 shadow">
              <Star className="w-2.5 h-2.5 fill-[#E87A4D]" />
              <span>Cúp 5★ +30%</span>
            </div>
          )}

          {inspectorLeft > 0 && (
            <div className="px-2 py-0.5 rounded-full bg-[#FFF3D6] border-[1.6px] border-[#E87A4D] text-[9px] font-black text-[#4A3525] shadow">
              Đánh giá viên: {inspectorLeft}s
            </div>
          )}

          {isVipBoost && (
            <div className="px-2 py-0.5 rounded-full bg-[#FFE066] border-[1.6px] border-[#4A3525] text-[9px] font-black text-[#4A3525] tabular-nums shadow">
              VIP x2 • {vipBoostLeft}s
            </div>
          )}

          {vipAvailable && (
            <button
              type="button"
              onClick={handleClaimVip}
              className="px-2 py-1 rounded-xl bg-[#FFE066] border-2 border-[#4A3525] text-[9.5px] font-black text-[#4A3525] flex items-center gap-1 shadow-lg animate-bounce"
            >
              <Crown className="w-3 h-3 text-[#D97706]" />
              <span>VIP x2!</span>
            </button>
          )}

          {thiefAlert && (
            <button
              type="button"
              onClick={handleTapThief}
              className="px-2 py-1 rounded-xl bg-[#FF5A5F] border-2 border-[#4A3525] text-[9.5px] font-black text-[#FFFDF9] flex items-center gap-1 shadow-lg animate-bounce"
            >
              <ShieldAlert className="w-3 h-3" />
              <span>BẮT TRỘM!</span>
            </button>
          )}

          {droneAlert && (
            <button
              type="button"
              onClick={handleTapDrone}
              className="px-2 py-1 rounded-xl bg-[#FF9B71] border-2 border-[#4A3525] text-[9.5px] font-black text-[#FFFDF9] flex items-center gap-1 shadow-lg animate-bounce"
            >
              <Sparkles className="w-3 h-3" />
              <span>MỞ DRONE!</span>
            </button>
          )}
        </div>
      </div>

      {/* Toast thông báo gọn (căn giữa tuyệt đối không bao giờ tràn mép 375px) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed top-28 inset-x-4 max-w-[350px] mx-auto z-[75] bg-[#4A3525]/92 text-[#FFF8F0] text-[11.5px] font-extrabold px-3.5 py-2 rounded-2xl text-center shadow-lg pointer-events-none leading-snug"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. THẺ NÂNG CẤP NGỮ CẢNH & 6 MODAL CHỨC NĂNG */}
      <AnimatePresence>
        {selectedTarget?.type === 'department' && (
          <DepartmentPanel
            deptId={selectedTarget.id}
            state={state}
            activeBuffs={activeBuffs}
            roomId={roomId}
            marketPreviewMode={marketPreviewMode}
            onClose={() => setSelectedTarget(null)}
            onUpgradeDept={handleUpgradeDept}
            onHireDeptStaff={handleHireDeptStaff}
            onUpgradeDeptQuality={handleUpgradeDeptQuality}
            onUpgradeDeptSpeed={handleUpgradeDeptSpeed}
            onOrderSupply={handleOrderSupply}
            onOpenSupplyMarket={() => {
              setSelectedTarget(null);
              setBottomPanel('delivery');
            }}
          />
        )}
        {selectedTarget?.type === 'zone' && (
          <ZoneUnlockPanel
            zoneId={selectedTarget.id}
            state={state}
            onClose={() => setSelectedTarget(null)}
            onUnlockZone={handleUnlockZone}
          />
        )}
        {selectedTarget?.type === 'parking' && (
          <ParkingPanel
            state={state}
            onClose={() => setSelectedTarget(null)}
            onUpgradeSlots={handleUpgradeParkingSlots}
            onUpgradeBarrier={handleUpgradeParkingBarrier}
          />
        )}
        {selectedTarget?.type === 'checkout' && (
          <CheckoutPanel
            state={state}
            onClose={() => setSelectedTarget(null)}
            onAddLane={handleAddCheckoutLane}
            onUpgradeSpeed={handleUpgradeCheckoutSpeed}
            onAddSelfCheckout={handleAddSelfCheckout}
          />
        )}
        {selectedTarget?.type === 'pateStand' && (
          <PateStandPanel
            pateStand={state.coopSupply?.pateStand}
            onClose={() => setSelectedTarget(null)}
            onExitToKitchen={
              onExitToKitchen
                ? () => {
                    flushToFirebase();
                    onExitToKitchen();
                  }
                : null
            }
            onOpenCoopSupplyTab={() => {
              setCoopInitialTab('supply');
              setBottomPanel('coop');
            }}
          />
        )}
        {bottomPanel && (
          <BottomFeaturePanel
            panelType={bottomPanel}
            state={state}
            roomData={roomData}
            cleanliness={cleanliness}
            nowTs={nowTs}
            onClose={() => setBottomPanel(null)}
            onHireOrUpgradeManager={handleHireOrUpgradeManager}
            onCastZoneSkill={handleCastZoneSkill}
            onHireJanitor={handleHireJanitor}
            onHireGuard={handleHireGuard}
            onUpgradeResearch={handleUpgradeResearch}
            onUpgradeMarketing={handleUpgradeMarketing}
            onUpgradeDelivery={handleUpgradeDelivery}
            onDispatchDelivery={handleDispatchDelivery}
            onStartWholesaleContract={handleStartWholesaleContract}
            deliveryReady={deliveryReady}
            onMoveBranch={handleMoveBranch}
            onSwitchBranch={handleSwitchBranch}
            empireIncome={empireIncome}
            onClaimCoopOrder={handleClaimCoopOrder}
            onExchangeXu={handleExchangeXu}
            onSendToFridge={handleSendToFridge}
            onResetTycoon={handleResetTycoon}
            onOpenBossGear={() => {
              setBottomPanel(null);
              setBossGearModalOpen(true);
            }}
            playerRole={playerRole}
            incomePerMin={incomePerMin}
            initialCoopSubTab={coopInitialTab}
            onSendPartnerDrop={handleSendPartnerDrop}
            onOpenPartnerDropModal={() => setPartnerDropModalOpen(true)}
            onJumpToPateStand={() => {
              setJumpTarget({
                gx: ISO_LAYOUT.pateStand.gx,
                gy: ISO_LAYOUT.pateStand.gy,
                zoom: 0.96,
                token: Date.now()
              });
              setSelectedTarget({ type: 'pateStand' });
            }}
            onExitToKitchen={
              onExitToKitchen
                ? () => {
                    flushToFirebase();
                    onExitToKitchen();
                  }
                : null
            }
            fairSchedule={fairSchedule}
            onOpenWeekendFair={() => setWeekendFairModalOpen(true)}
            roomId={roomId}
            weatherType={weatherSnapshot?.type}
            marketPreviewMode={marketPreviewMode}
            onOrderSupply={handleOrderSupply}
            onOrderAllMissing={handleOrderAllMissing}
            onUpgradeWarehouse={handleUpgradeWarehouse}
            onToggleAutoRestock={handleToggleAutoRestock}
            onEmergencyRestock={handleEmergencyRestock}
          />
        )}
      </AnimatePresence>

      {/* 4e. MODAL MỞ HỘP QUÀ TIẾP TẾ CẶP ĐÔI (PARTNER DROP 2D) */}
      {partnerDropModalOpen && activePartnerDrop && (
        <PartnerDropModal
          drop={activePartnerDrop}
          incomePerMin={incomePerMin}
          onClaim={handleClaimPartnerDrop}
          onClose={() => setPartnerDropModalOpen(false)}
        />
      )}

      {/* 4f. MODAL MÁY GẮP THÚ 2D & SỔ TAY 20 KHÁCH VIP */}
      <VipClawModal
        open={vipClawModalOpen}
        initialTab={vipClawInitialTab}
        state={state}
        incomePerMin={incomePerMin}
        onClose={() => setVipClawModalOpen(false)}
        onPlayClaw={handlePlayClaw}
        onUpgradeCharm={handleUpgradeCharm}
        onClaimDailyToken={handleClaimDailyToken}
        onBuyToken={handleBuyToken}
      />

      {/* 4g. MODAL HỘI CHỢ CUỐI TUẦN 48H (CO-OP EVENT) */}
      <WeekendFairModal
        open={weekendFairModalOpen}
        schedule={fairSchedule}
        fairState={state.weekendFair}
        playerRole={playerRole}
        playerName={playerName}
        partnerName={partnerName}
        nowTs={nowTs}
        onClose={() => setWeekendFairModalOpen(false)}
        onTriggerFestival={handleTriggerFestival}
        onClaimMilestone={(m) => applyFairMilestonesClaim([m])}
        onClaimAllMilestones={(list) => applyFairMilestonesClaim(list)}
        onExitToLivingDecor={
          onExitToLivingDecor
            ? () => {
                flushToFirebase();
                onExitToLivingDecor(fairSchedule.theme?.decorSlot || 'decor');
              }
            : null
        }
      />

      {/* 4b. MODAL TỦ ĐỒ SẾP MOCHI & MỞ RƯƠNG TRANG BỊ 2D */}
      <BossGearModal
        open={bossGearModalOpen}
        state={state}
        incomePerMin={incomePerMin}
        onClose={() => setBossGearModalOpen(false)}
        onOpenChest={handleOpenChest}
        onBuyWoodChest={handleBuyWoodChest}
        onEquipGear={handleEquipGear}
        onUpgradeGear={handleUpgradeGear}
      />

      {/* 4c. MODAL DỰ BÁO THỜI TIẾT, SÓNG NHU CẦU & BÚP BÊ CẦU NẮNG 2D */}
      <WeatherModal
        open={weatherModalOpen}
        weatherSnapshot={weatherSnapshot}
        state={state}
        nowTs={nowTs}
        onClose={() => setWeatherModalOpen(false)}
        onJumpToDept={handleJumpToWeatherDept}
        onTriggerRainbow={handleTriggerRainbow}
      />

      {/* 4d. MODAL ĐIỆN THOẠI SẾP (MOCHICHAT & MOCHI MAPS 2D) */}
      <MochiPhoneModal
        open={phoneModalOpen}
        state={state}
        cleanliness={cleanliness}
        checkoutCongested={Boolean(worldRef.current?.checkoutCongested)}
        nowTs={nowTs}
        onClose={() => setPhoneModalOpen(false)}
        onChooseDilemma={handleChooseDilemma}
        onReplyReview={handleReplyReview}
        onRequestAiReview={handleRequestAiReview}
      />

      {/* 5. THANH NHẢY NHANH 5 KHU VỰC (TỰ ĐỘNG HIGHLIGHT KHU ĐANG Ở TÂM CAMERA!) */}
      <div
        style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 8px), 8px) + 60px)' }}
        className="fixed inset-x-0 max-w-[540px] mx-auto z-[61] px-2 pointer-events-none flex justify-center"
      >
        <div className="pointer-events-auto inline-flex items-center gap-1 px-1.5 py-1 rounded-full bg-[#FFFDF9]/92 border-[1.8px] border-[#4A3525] shadow-md">
          {QUICK_JUMPS.map((q) => {
            const locked =
              (q.id === 'zone2' && !state.zones?.zone2) ||
              (q.id === 'zone3' && !state.zones?.zone3);
            const isCurrentView = activeZone === q.id;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  setActiveZone(q.id);
                  setJumpTarget({ gx: q.gx, gy: q.gy, zoom: q.zoom, token: Date.now() });
                }}
                className={`px-2 py-1 rounded-full text-[9.5px] font-black transition-all active:scale-95 ${
                  isCurrentView
                    ? 'bg-[#FFE082] text-[#4A3525] border border-[#4A3525] shadow-xs'
                    : locked
                    ? 'bg-[#EFECE6] text-[#7D6352]'
                    : 'bg-[#FFF8F0] text-[#4A3525]'
                }`}
              >
                {locked ? `🔒${q.label}` : q.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. THANH 6 NÚT CHỨC NĂNG DƯỚI ĐÁY (GRID-COLS-6, NHỊP THỞ DỊU ANIMATE-PULSE) */}
      <div
        style={{ bottom: 'max(env(safe-area-inset-bottom, 8px), 8px)' }}
        className="fixed inset-x-0 max-w-[540px] mx-auto z-[62] px-2 pointer-events-none"
      >
        <div className="pointer-events-auto grid grid-cols-6 gap-1">
          {[
            { id: 'managers', label: 'Quản Lý', icon: Users, bg: 'bg-[#FFD166]', dot: readySkills.length > 0 },
            { id: 'research', label: 'Nghiên Cứu', icon: Lightbulb, bg: 'bg-[#FFE082]' },
            { id: 'marketing', label: 'Marketing', icon: Megaphone, bg: 'bg-[#FFB7C5]' },
            {
              id: 'delivery',
              label: 'Giao Hàng',
              icon: Truck,
              bg: 'bg-[#FF9B71]',
              dot:
                deliveryReady ||
                getBranchInventorySummary(
                  state.departments,
                  state.zones,
                  state.inventory,
                  state.warehouseLv || 1
                ).hasAlert
            },
            { id: 'branches', label: 'Chi Nhánh', icon: Map, bg: 'bg-[#C792EA]' },
            { id: 'coop', label: 'Nhà Chung', icon: Coins, bg: 'bg-[#88C9A1]', dot: coopReadyDot }
          ].map((btn) => {
            const IconComp = btn.icon;
            const active = bottomPanel === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  soundEngine.play('tap');
                  setSelectedTarget(null);
                  setBottomPanel((prev) => (prev === btn.id ? null : btn.id));
                }}
                className={`relative min-h-[46px] py-1.5 px-0.5 rounded-2xl border-2 border-b-[3.5px] border-[#4A3525] flex flex-col items-center justify-center gap-0.5 shadow-md active:translate-y-[2px] transition-transform ${
                  active ? 'ring-2 ring-[#FFFDF9] -translate-y-1' : ''
                } ${btn.bg}`}
              >
                {btn.dot && (
                  <span className="absolute -top-1 -right-0.5 w-3 h-3 rounded-full bg-[#FF5A5F] border-[1.5px] border-[#FFFDF9] animate-pulse" />
                )}
                <IconComp className="w-4 h-4 text-[#4A3525]" />
                <span className="text-[8.5px] font-black text-[#4A3525] leading-tight whitespace-nowrap">
                  {btn.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 7. POPUP DOANH THU NGOẠI TUYẾN */}
      <OfflineEarningsModal
        offlineReport={offlineReport}
        petName={petName}
        canUsePetPromo={canUsePetPromo}
        onClaimNormal={() => handleClaimOffline(false)}
        onClaimWithPetX2={() => handleClaimOffline(true)}
      />
    </div>
  );
}
