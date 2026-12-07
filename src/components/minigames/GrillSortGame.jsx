import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  HelpCircle,
  Trophy,
  Flame,
  RotateCcw,
  Home,
  ArrowRight,
  Snowflake,
  Lock,
  Clock,
  X,
  Sparkles,
  Check,
  Map,
  Star,
  Footprints,
  ShoppingBag
} from 'lucide-react';
import {
  SkewerSvg,
  PreviewSkewerSvg,
  getSkewerShortName,
  MysteryFoilSvg,
  BoosterIconSvg,
  BossSkullSvg,
  GrillCoinSvg,
  MilestoneChestSvg,
  StickyHoneySvg,
  BombFuseSvg,
  FragileCracksSvg,
  SmokeFogSvg,
  BlazeFlameSvg,
  VipCrownSvg,
  ConveyorArrowSvg
} from './grillAssets';
import {
  MAX_GRILL_LEVEL,
  REVIVE_GRILL_COINS_COST,
  getGrillPreviewParam,
  normalizeGrillProgress
} from './grillChapters';
import GrillMapModal from './GrillMapModal';
import { soundEngine } from '../../services/soundEngine';
import { useViewportMode } from '../../hooks/useViewportMode';
import {
  generateGrillLevel,
  generatePhase2ShowcaseLevel,
  generateDailyHardGrillLevel,
  pickNextOrderType,
  countRemainingByType,
  isTripleMatch,
  hasThreeSameType,
  isGrillLocked,
  nextSkewerId
} from './grillLevelGen';

const BOOSTER_KEYS = ['spatula', 'shuffle', 'pack', 'undo'];
const BOOSTER_NAMES = {
  spatula: 'Xẻng Xúc',
  shuffle: 'Đảo Xiên',
  pack: 'Dọn Chỗ',
  undo: 'Hoàn Tác'
};

function formatMmSs(sec) {
  const safe = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function cloneState(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function hasAnyOpenEmptySlot(grills) {
  return (grills || []).some(
    (g) => g.active && !isGrillLocked(g) && g.slots.some((s) => s === null)
  );
}

export default function GrillSortGame({
  initialLevel = 1,
  grillData = null,
  playerRole = 'player1',
  petName = 'Mochi',
  playerName = 'Bạn',
  partnerName = 'Người kia',
  partnerMaxLevel = 0,
  dailyRemainingCap = 150,
  onLevelComplete,
  onSaveGrillProgress,
  onExit
}) {
  const { isTablet, isTabletLandscape } = useViewportMode();
  const previewParamRef = useRef(getGrillPreviewParam());

  const [progress, setProgress] = useState(() =>
    normalizeGrillProgress(grillData, playerRole)
  );
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const lastSyncedSigRef = useRef('');
  useEffect(() => {
    if (!grillData) return;
    const normalized = normalizeGrillProgress(grillData, playerRole);
    const sig = JSON.stringify(normalized);
    if (sig !== lastSyncedSigRef.current) {
      lastSyncedSigRef.current = sig;
      setProgress(normalized);
    }
  }, [grillData, playerRole]);

  const commitProgress = useCallback(
    (nextProg, extraRoomUpdates = null) => {
      progressRef.current = nextProg;
      lastSyncedSigRef.current = JSON.stringify(nextProg);
      setProgress(nextProg);
      if (onSaveGrillProgress) {
        onSaveGrillProgress(nextProg, extraRoomUpdates);
      }
    },
    [onSaveGrillProgress]
  );

  const [state, setState] = useState(() => {
    const pParam = previewParamRef.current;
    const isPhase2Showcase = pParam === 'phase2';
    const isDailyPreview = pParam === 'daily';
    const parsedPreview = pParam && /^\d+$/.test(pParam) ? parseInt(pParam, 10) : null;
    const bootLevel = Math.max(
      1,
      Math.min(
        MAX_GRILL_LEVEL,
        parsedPreview || initialLevel || progressRef.current.unlockedLevel || 1
      )
    );
    const lvl = isPhase2Showcase
      ? generatePhase2ShowcaseLevel()
      : isDailyPreview
      ? generateDailyHardGrillLevel()
      : generateGrillLevel(bootLevel);
    return {
      ...lvl,
      score: 0,
      combo: 0,
      blazeCharge: 0, // 0..4 nấc Lửa Xanh
      blazeWindowMs: 0, // 5000ms cửa sổ combo
      blazeActiveSec: 0, // 7s khi đầy 4 nấc
      vipBanner: null, // { text, token }
      usedAnyBooster: false,
      status: 'playing', // 'playing' | 'won' | 'lost'
      loseReason: null, // 'full' | 'time' | 'moves' | 'bomb' | null
      history: [],
      toast: isPhase2Showcase
        ? 'Màn Thử Phase 2: Đủ 6 chướng ngại vật mới + Lửa Xanh + Đơn VIP!'
        : isDailyPreview
        ? 'Đề Thi Khó Mỗi Ngày (08:00)! Chúc bạn vượt ải!'
        : null,
      burnWarning: false,
      earnedCoins: 0,
      earnedGrillCoins: 0,
      stars: 0,
      milestoneReward: null,
      winToken: null,
      passedPartnerLevel: false
    };
  });

  const [showHelp, setShowHelp] = useState(false);
  const [mapOpen, setMapOpen] = useState(() => previewParamRef.current === 'map');
  const [mapInitialTab, setMapInitialTab] = useState('map');
  // Khói trắng 2D khi đặt xiên lên vỉ nướng (~350ms): { idx, token } | null
  const [smokeGrill, setSmokeGrill] = useState(null);
  // Rung ngang xiên Sốt Keo khi chạm vào: "gIdx_sIdx" | null
  const [shakeSkewerKey, setShakeSkewerKey] = useState(null);
  // Hiệu ứng trượt mượt hàng Băng Chuyền (~260ms)
  const [conveyorShiftAnim, setConveyorShiftAnim] = useState(false);
  // Popover soi nhanh Khay Xem Trước (~2.0s): { idx, items, token } | null
  const [peekGrill, setPeekGrill] = useState(null);
  // Các bếp đang chạy hiệu ứng nướng chín trong ~350ms: { [grillIdx]: { type, id } }
  const [clearingGrills, setClearingGrills] = useState({});
  // Hiệu ứng sáng khay đơn hàng vừa hoàn thành: { [orderIdx]: number }
  const [flashedOrderIdx, setFlashedOrderIdx] = useState(null);
  // Chọn xiên theo chế độ Chạm 2 lần (Tap-to-Move Fallback)
  const [selectedSkewer, setSelectedSkewer] = useState(null); // { grillIdx, slotIdx } | null
  // Trạng thái kéo thả trực tiếp (Pointer Events)
  const [dragVisual, setDragVisual] = useState(null);
  // { fromGrillIdx, fromSlotIdx, skewer, curX, curY, hoverGrillIdx, hoverSlotIdx }

  const winReportedTokenRef = useRef(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const clearingRef = useRef(clearingGrills);
  clearingRef.current = clearingGrills;

  const selectedRef = useRef(selectedSkewer);
  selectedRef.current = selectedSkewer;

  const dragRef = useRef(null);
  const grillRefs = useRef({});
  const slotRefs = useRef({});
  const timeoutsRef = useRef([]);

  const scheduleTimeout = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => () => clearAllTimeouts(), [clearAllTimeouts]);

  const startLevel = useCallback(
    (lvlNum) => {
      clearAllTimeouts();
      dragRef.current = null;
      setDragVisual(null);
      setSelectedSkewer(null);
      setClearingGrills({});
      setFlashedOrderIdx(null);
      setSmokeGrill(null);
      setMapOpen(false);

      const safeLvl = Math.max(1, Math.min(MAX_GRILL_LEVEL, Number(lvlNum) || 1));
      const lvl =
        lvlNum === 'phase2'
          ? generatePhase2ShowcaseLevel()
          : generateGrillLevel(safeLvl);
      if (lvl.difficulty === 'boss') {
        soundEngine.play('bossHorn');
      }
      setState({
        ...lvl,
        score: 0,
        combo: 0,
        blazeCharge: 0,
        blazeWindowMs: 0,
        blazeActiveSec: 0,
        vipBanner: null,
        usedAnyBooster: false,
        status: 'playing',
        loseReason: null,
        history: [],
        toast:
          lvl.isShowcase
            ? 'Màn Thử Phase 2: Đủ 6 chướng ngại vật mới + Lửa Xanh + Đơn VIP!'
            : lvl.difficulty === 'boss'
            ? `Màn Boss ${safeLvl}! Giới hạn ${lvl.maxMoves} lượt & tối đa 2 trợ giúp!`
            : lvl.difficulty === 'hard'
            ? `Màn Khó ${safeLvl}! Cẩn thận chỗ trống & đồng hồ!`
            : null,
        burnWarning: false,
        earnedCoins: 0,
        earnedGrillCoins: 0,
        stars: 0,
        milestoneReward: null,
        winToken: null,
        passedPartnerLevel: false
      });
    },
    [clearAllTimeouts]
  );

  // Kèn Boss khi mở trực tiếp màn Boss qua preview
  useEffect(() => {
    if (stateRef.current.difficulty === 'boss') {
      soundEngine.play('bossHorn');
    }
  }, []);

  // Đồng hồ đếm ngược 1 giây (Màn 5+ & Đơn VIP Đếm Ngược; Lửa Xanh đóng băng đồng hồ chính!)
  useEffect(() => {
    if (state.status !== 'playing' || mapOpen || showHelp) return;
    const hasMainTimer = state.timeLeftSec !== null;
    const hasVipOrder = (state.orders || []).some((o) => o && o.isVip);
    if (!hasMainTimer && !hasVipOrder) return;

    const id = setInterval(() => {
      let tickUrgent = false;
      let timedOut = false;
      let vipExpired = false;

      setState((prev) => {
        if (prev.status !== 'playing') return prev;
        let nextTime = prev.timeLeftSec;
        let nextStatus = prev.status;
        let nextLoseReason = prev.loseReason;
        let nextOrders = prev.orders;
        let nextGrills = prev.grills;
        let nextToast = prev.toast;
        let nextBurnWarning = prev.burnWarning;

        // 1. Đồng hồ chính (bị đóng băng khi Lửa Xanh đang bật; ngưỡng cảnh báo <= 45s)
        if (prev.timeLeftSec !== null && (prev.blazeActiveSec || 0) <= 0) {
          nextTime = Math.max(0, prev.timeLeftSec - 1);
          if (nextTime === 0) {
            timedOut = true;
            nextStatus = 'lost';
            nextLoseReason = 'time';
          } else if (nextTime <= 45) {
            tickUrgent = true;
          }
        }

        // 2. Đơn Khách VIP Đếm Ngược (25s)
        if (nextStatus === 'playing' && (prev.orders || []).some((o) => o?.isVip)) {
          let changedOrders = false;
          const updatedOrders = prev.orders.map((ord) => {
            if (!ord || !ord.isVip) return ord;
            changedOrders = true;
            const rem = Math.max(0, (ord.vipTimeLeft || 0) - 1);
            if (rem <= 0) {
              vipExpired = true;
              return { ...ord, isVip: false, vipTimeLeft: null, vipMaxTime: null };
            }
            return { ...ord, vipTimeLeft: rem };
          });

          if (changedOrders) {
            nextOrders = updatedOrders;
          }

          if (vipExpired) {
            // Đóng băng phạt (ice: 2) 1 vỉ đang mở ngẫu nhiên KHÔNG chứa xiên bom!
            const clonedGrills = cloneState(prev.grills);
            const openSafe = clonedGrills.filter(
              (g) =>
                g.active &&
                !isGrillLocked(g) &&
                !g.slots.some((s) => s && s.bombMoves !== null)
            );
            if (openSafe.length > 0) {
              const victim = openSafe[Math.floor(Math.random() * openSafe.length)];
              victim.ice = 2;
              nextGrills = clonedGrills;
            }
            nextToast = 'Khách VIP giận rồi! Đóng băng 1 vỉ!';
            nextBurnWarning = true;
          }
        }

        return {
          ...prev,
          timeLeftSec: nextTime,
          status: nextStatus,
          loseReason: nextLoseReason,
          orders: nextOrders,
          grills: nextGrills,
          toast: nextToast,
          burnWarning: nextBurnWarning
        };
      });

      if (timedOut) {
        soundEngine.play('lose');
      } else if (vipExpired) {
        soundEngine.play('vipOrderFail');
      } else if (tickUrgent) {
        soundEngine.play('timerTick');
      }
    }, 1000);
    return () => clearInterval(id);
  }, [state.status, state.timeLeftSec === null, mapOpen, showHelp, state.orders]);

  // Thanh Lửa Xanh (Blaze Combo) — tick mỗi 250ms mượt nhẹ 60fps
  useEffect(() => {
    if (state.status !== 'playing' || mapOpen || showHelp) return;
    if ((state.blazeCharge || 0) <= 0 && (state.blazeActiveSec || 0) <= 0) return;

    const id = setInterval(() => {
      setState((prev) => {
        if (prev.status !== 'playing') return prev;
        if ((prev.blazeActiveSec || 0) > 0) {
          const nextSec = Math.max(0, Number((prev.blazeActiveSec - 0.25).toFixed(2)));
          if (nextSec <= 0) {
            return { ...prev, blazeActiveSec: 0, blazeCharge: 0, blazeWindowMs: 0 };
          }
          return { ...prev, blazeActiveSec: nextSec };
        }
        if ((prev.blazeCharge || 0) > 0 && (prev.blazeWindowMs || 0) > 0) {
          const nextMs = Math.max(0, prev.blazeWindowMs - 250);
          if (nextMs <= 0) {
            return { ...prev, blazeCharge: 0, blazeWindowMs: 0 };
          }
          return { ...prev, blazeWindowMs: nextMs };
        }
        return prev;
      });
    }, 250);
    return () => clearInterval(id);
  }, [state.status, mapOpen, showHelp, state.blazeCharge > 0 || state.blazeActiveSec > 0]);

  // Tự ẩn banner VIP bay sau 1.6s
  useEffect(() => {
    if (!state.vipBanner) return;
    const t = setTimeout(() => {
      setState((prev) => ({ ...prev, vipBanner: null }));
    }, 1600);
    return () => clearTimeout(t);
  }, [state.vipBanner]);

  // Xử lý thưởng Thắng màn & Rương mốc 5 màn ngoài setState updater để tránh cảnh báo React
  useEffect(() => {
    if (state.status !== 'won' || !state.winToken) return;
    if (winReportedTokenRef.current === state.winToken) return;
    winReportedTokenRef.current = state.winToken;

    soundEngine.play('win');
    try {
      confetti({
        particleCount: state.difficulty === 'boss' ? 110 : 75,
        spread: state.difficulty === 'boss' ? 88 : 70,
        origin: { y: 0.55 }
      });
    } catch {
      // ignore
    }

    const curProg = progressRef.current;
    const prevStar = Number(curProg.levelStars?.[state.level] || 0);
    const nextStars = {
      ...(curProg.levelStars || {}),
      [state.level]: Math.max(prevStar, state.stars || 1)
    };
    const nextBoosters = { ...(curProg.boosters || { spatula: 0, shuffle: 0, pack: 0, undo: 0 }) };
    const nextClaimed = [...(curProg.claimedMilestones || [])];

    if (state.milestoneReward) {
      if (!nextClaimed.includes(state.level)) nextClaimed.push(state.level);
      (state.milestoneReward.boosters || []).forEach((bKey) => {
        nextBoosters[bKey] = (nextBoosters[bKey] || 0) + 1;
      });
    }

    const nextProg = {
      ...curProg,
      unlockedLevel: Math.min(
        MAX_GRILL_LEVEL,
        Math.max(curProg.unlockedLevel || 1, state.level + 1)
      ),
      levelStars: nextStars,
      claimedMilestones: nextClaimed,
      grillCoins: (curProg.grillCoins || 0) + (state.earnedGrillCoins || 0),
      boosters: nextBoosters,
      bestScore: Math.max(curProg.bestScore || 0, state.score || 0)
    };

    commitProgress(nextProg, state.milestoneReward ? { milestoneReward: state.milestoneReward } : null);

    if (onLevelComplete) {
      onLevelComplete({
        level: state.level,
        score: state.score,
        ordersCleared: state.completedOrders,
        rewardCoins: state.earnedCoins,
        noBoosterBonus: !state.usedAnyBooster,
        passedPartnerLevel: state.passedPartnerLevel,
        stars: state.stars,
        earnedGrillCoins: state.earnedGrillCoins,
        milestoneReward: state.milestoneReward
      });
    }
  }, [
    state.status,
    state.winToken,
    state.level,
    state.score,
    state.completedOrders,
    state.earnedCoins,
    state.earnedGrillCoins,
    state.stars,
    state.usedAnyBooster,
    state.passedPartnerLevel,
    state.difficulty,
    state.milestoneReward,
    commitProgress,
    onLevelComplete
  ]);

  // Tự ẩn toast ngắn sau 2.2s
  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => {
      setState((prev) => ({ ...prev, toast: null }));
    }, 2200);
    return () => clearTimeout(t);
  }, [state.toast]);

  /**
   * Đồng bộ hóa trạng thái sau mỗi lần thay đổi bàn:
   * 1. Tự bật lớp Khay Xem Trước lên các bếp trống hoàn toàn (trừ bếp đang trong hiệu ứng 350ms)
   * 2. Tự xé giấy bạc ? nếu trên bếp mở chỉ còn toàn xiên ?
   * 3. Đồng bộ lại 4 Khay Đơn Hàng (thay khay không còn đủ 3 xiên hoặc khay trống)
   * 4. Kiểm tra Thắng (hết sạch xiên) hoặc Thua (tất cả bếp mở đều đầy 3/3 và không còn bếp nào đang nướng chín)
   */
  const reconcileBoard = useCallback(
    (draft, activeClearingMap = {}) => {
      // A. Bật lớp Khay Xem Trước & chống kẹt Giấy bạc ?
      draft.grills.forEach((g, idx) => {
        if (!g.active || activeClearingMap[idx]) return;
        const isEmpty = g.slots.every((s) => s === null);
        if (isEmpty && g.queue.length > 0) {
          const nextLayer = g.queue.shift();
          g.slots = [
            nextLayer[0] || null,
            nextLayer[1] || null,
            nextLayer[2] || null
          ];
        }
        if (!isGrillLocked(g)) {
          const present = g.slots.filter(Boolean);
          if (present.length > 0 && present.every((s) => s.mystery)) {
            present.forEach((s) => {
              s.mystery = false;
            });
          }
        }
      });

      // B. Kiểm tra lại tính hợp lệ của 4 Khay Đơn Hàng (đảm bảo không đòi món đã hết)
      const remaining = countRemainingByType(draft.grills);
      const allocated = {};
      for (let i = 0; i < draft.orders.length; i++) {
        const ord = draft.orders[i];
        if (!ord) continue;
        const totalOfType = remaining[ord.type] || 0;
        const alreadyCommitted = allocated[ord.type] || 0;
        if (totalOfType - alreadyCommitted < 3) {
          draft.orders[i] = null;
        } else {
          allocated[ord.type] = alreadyCommitted + 3;
        }
      }

      // Điền khay đơn trống bằng món không trùng lặp trên 4 khay (hỗ trợ sinh Đơn VIP Đếm Ngược)
      for (let i = 0; i < draft.orders.length; i++) {
        if (!draft.orders[i]) {
          const nextType = pickNextOrderType(draft.grills, draft.orders);
          if (nextType) {
            const hasVipNow = draft.orders.some((o) => o && o.isVip);
            const shouldSpawnVip =
              Boolean(draft.vipOrdersEnabled) &&
              !hasVipNow &&
              (draft.ordersSinceVip || 0) >= 3;
            if (shouldSpawnVip) {
              draft.ordersSinceVip = 0;
            }
            draft.orders[i] = {
              id: nextSkewerId(shouldSpawnVip ? 'ord_vip' : 'ord'),
              type: nextType,
              isVip: shouldSpawnVip,
              vipTimeLeft: shouldSpawnVip ? 25 : null,
              vipMaxTime: shouldSpawnVip ? 25 : null
            };
          }
        }
      }

      // C. Kiểm tra điều kiện THẮNG / THUA (chỉ kết luận khi không còn bếp nào đang chạy animation 350ms)
      const hasClearing = Object.keys(activeClearingMap).length > 0;
      const totalLeft = Object.values(remaining).reduce((a, b) => a + b, 0);

      if (totalLeft === 0 && !hasClearing && draft.status === 'playing') {
        draft.status = 'won';
        const baseReward = 25 + (draft.usedAnyBooster ? 0 : 5);
        const cappedReward = Math.max(0, Math.min(baseReward, dailyRemainingCap));
        draft.earnedCoins = cappedReward;
        draft.passedPartnerLevel = Boolean(
          partnerMaxLevel > 0 && draft.level > partnerMaxLevel
        );

        // Tính số sao (1-3★) theo tỉ lệ thời gian còn lại (phù hợp đồng hồ ~8 phút)
        let stars = 1;
        if (draft.timeLimitSec) {
          const ratio = (draft.timeLeftSec || 0) / draft.timeLimitSec;
          stars = ratio >= 0.35 ? 3 : ratio >= 0.15 ? 2 : 1;
        } else {
          stars = draft.usedAnyBooster ? 2 : 3;
        }
        draft.stars = stars;
        const baseGrillCoins =
          draft.difficulty === 'boss' ? 80 : draft.difficulty === 'hard' ? 45 : 25;
        draft.earnedGrillCoins = baseGrillCoins + stars * 10;

        // Kiểm tra Rương mốc 5 màn (chỉ nhận lần đầu vượt mốc)
        const alreadyClaimed = (progressRef.current.claimedMilestones || []).includes(
          draft.level
        );
        if (draft.level % 5 === 0 && !alreadyClaimed) {
          const isBossMilestone = draft.level % 10 === 0;
          const giftCount = isBossMilestone ? 2 : 1;
          const giftBoosters = [];
          for (let i = 0; i < giftCount; i++) {
            const pick =
              BOOSTER_KEYS[(draft.level + i * 3 + Math.floor(Math.random() * 4)) % BOOSTER_KEYS.length];
            giftBoosters.push(pick);
          }
          draft.milestoneReward = {
            level: draft.level,
            isBoss: isBossMilestone,
            boosters: giftBoosters,
            bonusRoomCoins: isBossMilestone ? 15 : 5
          };
        } else {
          draft.milestoneReward = null;
        }
        draft.winToken = Date.now();
      } else if (
        totalLeft > 0 &&
        !hasClearing &&
        draft.status === 'playing' &&
        !hasAnyOpenEmptySlot(draft.grills)
      ) {
        // Kiểm tra xem có bếp mở nào đang lỡ đủ 3 giống nhau không trước khi kết luận thua
        const anyReadyTriple = draft.grills.some(
          (g) => g.active && !isGrillLocked(g) && isTripleMatch(g.slots)
        );
        if (!anyReadyTriple) {
          draft.status = 'lost';
          draft.loseReason = 'full';
          soundEngine.play('lose');
        }
      } else if (
        totalLeft > 0 &&
        !hasClearing &&
        draft.status === 'playing' &&
        draft.movesLeft !== null &&
        draft.movesLeft <= 0
      ) {
        draft.status = 'lost';
        draft.loseReason = 'moves';
        soundEngine.play('lose');
      }

      return draft;
    },
    [dailyRemainingCap, partnerMaxLevel]
  );

  /**
   * Áp dụng hiệu ứng hoàn thành 1 bộ 3 (cộng điểm, Lửa Xanh, Đơn VIP, gỡ Bom, phá băng/xích/nắp)
   */
  const applyTripletReward = useCallback(
    (draft, clearedType, bonusFromTimer = false, bonusFromBomb = false) => {
      draft.completedOrders += 1;
      draft.combo += 1;
      let gained = 30 + draft.combo * 5;
      let vipWon = false;

      // Kiểm tra xem có khớp với 1 trong 4 Khay Đơn Hàng trên cùng không
      const matchedOrderIdx = draft.orders.findIndex(
        (ord) => ord && ord.type === clearedType
      );
      if (matchedOrderIdx !== -1) {
        const matchedOrd = draft.orders[matchedOrderIdx];
        gained += 10;
        if (matchedOrd.isVip) {
          vipWon = true;
          gained += 40;
          if (draft.timeLeftSec !== null) {
            draft.timeLeftSec += 30;
          }
          if (draft.movesLeft !== null) {
            draft.movesLeft += 3;
          }
          // Phá ngẫu nhiên 1 khóa Băng / Xích / Khói Mù trên bàn!
          const lockedTargets = draft.grills.filter(
            (g) => g.active && ((g.ice || 0) > 0 || (g.chain || 0) > 0 || g.smokeFog)
          );
          if (lockedTargets.length > 0) {
            const pick = lockedTargets[Math.floor(Math.random() * lockedTargets.length)];
            if (pick.ice > 0) pick.ice = 0;
            else if (pick.chain > 0) pick.chain = 0;
            else if (pick.smokeFog) pick.smokeFog = false;
          }
          draft.vipBanner = {
            text: draft.movesLeft !== null ? '★ VIP +30s & +3 lượt!' : '★ VIP +30s!',
            token: Date.now()
          };
          scheduleTimeout(() => soundEngine.play('vipOrderWin'), 60);
        } else {
          draft.ordersSinceVip = (draft.ordersSinceVip || 0) + 1;
        }
        draft.orders[matchedOrderIdx] = null;
        setFlashedOrderIdx(matchedOrderIdx);
        scheduleTimeout(() => setFlashedOrderIdx(null), 450);
      } else {
        draft.ordersSinceVip = (draft.ordersSinceVip || 0) + 1;
      }

      if (bonusFromTimer) gained += 20;
      if (bonusFromBomb) gained += 30;

      // THANH LỬA XANH (BLAZE COMBO): x2 điểm khi đang Lửa Xanh, hoặc nạp +1 nấc trong 5s
      let triggeredBlaze = false;
      if ((draft.blazeActiveSec || 0) > 0) {
        gained *= 2;
      } else {
        draft.blazeCharge = Math.min(4, (draft.blazeCharge || 0) + 1);
        draft.blazeWindowMs = 5000;
        if (draft.blazeCharge >= 4) {
          triggeredBlaze = true;
          draft.blazeActiveSec = 7;
          draft.blazeWindowMs = 0;
          // Tự động xé sạch toàn bộ giấy bạc ? & xua tan toàn bộ Làn Khói Mù!
          draft.grills.forEach((g) => {
            if (!g.active) return;
            if (g.smokeFog) g.smokeFog = false;
            if (!isGrillLocked(g)) {
              g.slots.forEach((s) => {
                if (s && s.mystery) s.mystery = false;
              });
            }
          });
          scheduleTimeout(() => soundEngine.play('blazeRoar'), 40);
        }
      }

      draft.score += gained;

      let unlockedIce = false;
      let unlockedChain = false;
      let unlockedLid = false;

      // Trừ bộ đếm 1 cho Băng, Xích và mở Nắp Kín nếu trùng món
      draft.grills.forEach((g) => {
        if (!g.active) return;
        if (g.ice > 0) {
          g.ice = Math.max(0, g.ice - 1);
          unlockedIce = true;
        }
        if (g.chain > 0) {
          g.chain = Math.max(0, g.chain - 1);
          unlockedChain = true;
        }
        if (g.lidTarget && g.lidTarget === clearedType) {
          g.lidTarget = null;
          unlockedLid = true;
        }
      });

      if (unlockedIce) scheduleTimeout(() => soundEngine.play('iceCrack'), 90);
      if (unlockedChain) scheduleTimeout(() => soundEngine.play('chainBreak'), 150);
      if (triggeredBlaze) {
        draft.toast = 'LỬA XANH 7s! Dừng giờ, xé giấy bạc & tan khói!';
      } else if (vipWon) {
        draft.toast =
          draft.movesLeft !== null
            ? 'Giao đơn VIP thành công! +30s, +3 lượt & phá 1 khóa!'
            : 'Giao đơn VIP thành công! +30s & phá 1 khóa!';
      } else if (bonusFromBomb) {
        draft.toast = `Gỡ Bom Than an toàn! (+${gained}đ)`;
      } else if (unlockedLid) {
        scheduleTimeout(() => soundEngine.play('lidOpen'), 210);
        draft.toast = 'Đã bật mở nắp bếp bí mật!';
      } else if (bonusFromTimer) {
        draft.toast = 'Hóa giải xiên hẹn giờ kịp lúc! (+20đ)';
      } else if (matchedOrderIdx !== -1) {
        draft.toast =
          draft.combo >= 2
            ? `Combo x${draft.combo}! Giao chuẩn đơn (+${gained}đ)`
            : `Giao chuẩn đơn khách đặt! (+${gained}đ)`;
      } else if (draft.combo >= 2) {
        draft.toast = `Nướng chín Combo x${draft.combo}! (+${gained}đ)`;
      }
    },
    [scheduleTimeout]
  );

  /**
   * Hoàn tất pha nướng chín 350ms tại 1 ô bếp đã xếp đủ 3 xiên giống nhau
   */
  const triggerGrillMatch3 = useCallback(
    (grillIdx, matchedType) => {
      soundEngine.play('trayComplete');
      const clearToken = `${grillIdx}_${Date.now()}`;

      setClearingGrills((prev) => {
        const next = { ...prev, [grillIdx]: { type: matchedType, token: clearToken } };
        clearingRef.current = next;
        return next;
      });

      scheduleTimeout(() => {
        // Gỡ khóa animation cho bếp này trước
        const nextClearing = { ...clearingRef.current };
        if (nextClearing[grillIdx]?.token === clearToken) {
          delete nextClearing[grillIdx];
        }
        clearingRef.current = nextClearing;
        setClearingGrills(nextClearing);

        setState((prev) => {
          if (prev.status !== 'playing') return prev;
          const target = prev.grills[grillIdx];
          if (!target || !isTripleMatch(target.slots)) {
            return reconcileBoard(cloneState(prev), nextClearing);
          }

          const draft = cloneState(prev);
          const g = draft.grills[grillIdx];
          const hadTimer = g.slots.some((s) => s && s.timer !== null && s.timer > 0);
          const hadBomb = g.slots.some((s) => s && s.bombMoves !== null);

          // Xóa sạch 3 xiên trên bếp đó
          g.slots = [null, null, null];

          // Giải phóng Vỉ Chuyên Dụng thành vỉ thường sau khi ghép đúng bộ 3
          if (g.onlyType) {
            g.onlyType = null;
          }

          // Vỉ Dùng 1 Lần (fragile): nếu hết khay xem trước thì đóng xám vĩnh viễn!
          if (g.fragile && g.queue.length === 0) {
            g.usesLeft = Math.max(0, (g.usesLeft ?? 1) - 1);
            if (g.usesLeft <= 0) {
              g.burnedOut = true;
            }
          }

          // Xua tan Làn Khói Mù (smokeFog) ở các vỉ kề cạnh trực tiếp (trên/dưới/trái/phải)
          const row = Math.floor(grillIdx / 3);
          const col = grillIdx % 3;
          const neighbors = [
            row > 0 ? (row - 1) * 3 + col : -1,
            (row + 1) * 3 + col < draft.grills.length ? (row + 1) * 3 + col : -1,
            col > 0 ? grillIdx - 1 : -1,
            col < 2 && grillIdx + 1 < draft.grills.length ? grillIdx + 1 : -1
          ];
          neighbors.forEach((nIdx) => {
            if (nIdx >= 0 && draft.grills[nIdx]?.smokeFog) {
              draft.grills[nIdx].smokeFog = false;
            }
          });

          applyTripletReward(draft, matchedType, hadTimer, hadBomb);

          return reconcileBoard(draft, nextClearing);
        });
      }, 350);
    },
    [applyTripletReward, reconcileBoard, scheduleTimeout]
  );

  /**
   * Thực hiện di chuyển 1 xiên từ (fromG, fromS) sang (toG, preferredToSlot)
   */
  const moveSkewer = useCallback(
    (fromG, fromS, toG, preferredToSlot = null) => {
      const cur = stateRef.current;
      if (cur.status !== 'playing') return false;
      if (fromG === toG) return false;
      if (clearingRef.current[fromG] || clearingRef.current[toG]) return false;

      const srcGrill = cur.grills[fromG];
      const dstGrill = cur.grills[toG];
      if (!srcGrill || !dstGrill || !srcGrill.active || !dstGrill.active) return false;
      if (isGrillLocked(srcGrill) || isGrillLocked(dstGrill)) {
        soundEngine.play('error');
        return false;
      }

      const movingSkewer = srcGrill.slots[fromS];
      if (!movingSkewer || movingSkewer.mystery || movingSkewer.sticky) return false;

      // Kiểm tra Vỉ Chuyên Dụng (onlyType)
      if (dstGrill.onlyType && dstGrill.onlyType !== movingSkewer.type) {
        soundEngine.play('error');
        setState((prev) => ({
          ...prev,
          toast: 'Vỉ chuyên dụng chỉ nhận đúng loại xiên khắc trên vỉ!'
        }));
        return false;
      }

      // Tìm slot trống đích: ưu tiên đúng slot người chơi thả vào nếu đang trống, không thì slot trống đầu tiên
      let destSlot = -1;
      if (
        preferredToSlot !== null &&
        preferredToSlot >= 0 &&
        preferredToSlot < 3 &&
        dstGrill.slots[preferredToSlot] === null
      ) {
        destSlot = preferredToSlot;
      } else {
        destSlot = dstGrill.slots.findIndex((s) => s === null);
      }

      if (destSlot === -1) {
        soundEngine.play('error');
        return false;
      }

      const draft = cloneState(cur);
      // Lưu snapshot đầy đủ trước khi di chuyển để Hoàn Tác (Undo) khôi phục cả Bom & Băng Chuyền!
      draft.history = [
        ...cur.history.slice(-6),
        {
          grills: cloneState(cur.grills),
          orders: cloneState(cur.orders),
          score: cur.score,
          completedOrders: cur.completedOrders,
          combo: cur.combo,
          movesLeft: cur.movesLeft,
          conveyorStep: cur.conveyorStep || 0,
          ordersSinceVip: cur.ordersSinceVip || 0
        }
      ];

      // Trừ 1 lượt kéo nếu đang ở Màn Boss
      if (draft.movesLeft !== null) {
        draft.movesLeft = Math.max(0, draft.movesLeft - 1);
      }

      const dSrc = draft.grills[fromG];
      const dDst = draft.grills[toG];
      const picked = dSrc.slots[fromS];
      dSrc.slots[fromS] = null;
      dDst.slots[destSlot] = picked;

      // Hiệu ứng xèo xèo + khói trắng 2D trên vỉ đích (350ms)
      const smokeToken = Date.now();
      setSmokeGrill({ idx: toG, token: smokeToken });
      scheduleTimeout(() => {
        setSmokeGrill((prev) => (prev && prev.token === smokeToken ? null : prev));
      }, 350);

      // 1. Tự động xé Giấy bạc (?) trên bếp nguồn khi kéo 1 xiên khác rời đi
      let unwrappedFoil = false;
      dSrc.slots.forEach((other) => {
        if (other && other.mystery) {
          other.mystery = false;
          unwrappedFoil = true;
        }
      });
      if (unwrappedFoil) {
        soundEngine.play('foilUnwrap');
      }

      // 2. Kiểm tra xem bếp đích vừa đủ bộ 3 giống hệt nhau chưa
      const matchedTriple = isTripleMatch(dDst.slots);
      const matchedType = matchedTriple ? dDst.slots[0].type : null;

      // 3. Đếm ngược -1 cho các xiên Hẹn Giờ & Bom Than (bombMoves) trên bếp mở
      let burnedAny = false;
      let anyUrgentBomb = false;
      let anyExplodedBomb = false;
      draft.grills.forEach((g, idx) => {
        if (!g.active || isGrillLocked(g)) return;
        if (matchedTriple && idx === toG) return;
        g.slots.forEach((s) => {
          if (!s || s.mystery) return;
          if (s.timer !== null) {
            s.timer -= 1;
            if (s.timer <= 0) {
              s.timer = null;
              burnedAny = true;
            }
          }
          if (s.bombMoves !== null) {
            s.bombMoves -= 1;
            if (s.bombMoves <= 0) {
              s.bombMoves = 0;
              anyExplodedBomb = true;
            } else if (s.bombMoves <= 3) {
              anyUrgentBomb = true;
            }
          }
        });
      });

      if (anyExplodedBomb) {
        draft.status = 'lost';
        draft.loseReason = 'bomb';
        draft.burnWarning = true;
        draft.toast = 'Xiên Bom Than cháy mất rồi!';
        soundEngine.play('bombBurn');
      } else if (burnedAny) {
        draft.score = Math.max(0, draft.score - 15);
        draft.burnWarning = true;
        draft.toast = 'Ôi cháy mất xiên hẹn giờ! (-15 điểm)';
      } else {
        draft.burnWarning = false;
        if (anyUrgentBomb) {
          soundEngine.play('bombTick');
        }
      }

      // 4. HÀNG VỈ BĂNG CHUYỀN (conveyorRow): cứ sau 2 lượt kéo hợp lệ trượt vòng sang trái 1 vị trí!
      let effectiveToG = toG;
      if (draft.status === 'playing' && draft.conveyorRow !== null) {
        draft.conveyorStep = (draft.conveyorStep || 0) + 1;
        if (draft.conveyorStep >= 2) {
          draft.conveyorStep = 0;
          const i0 = draft.conveyorRow * 3;
          const i1 = i0 + 1;
          const i2 = i0 + 2;
          if (draft.grills[i0] && draft.grills[i1] && draft.grills[i2]) {
            const g0 = draft.grills[i0];
            const g1 = draft.grills[i1];
            const g2 = draft.grills[i2];
            draft.grills[i0] = g1;
            draft.grills[i1] = g2;
            draft.grills[i2] = g0;
            if (matchedTriple && toG >= i0 && toG <= i2) {
              effectiveToG = toG === i0 ? i2 : toG - 1;
            }
            soundEngine.play('conveyorShift');
            setConveyorShiftAnim(true);
            scheduleTimeout(() => setConveyorShiftAnim(false), 260);
          }
        }
      }

      if (!matchedTriple && !anyExplodedBomb) {
        draft.combo = 0;
        soundEngine.play('grillSizzle');
      }

      // Chuẩn bị map clearing tạm thời để reconcileBoard không kết luận thua sớm khi sắp nổ bộ 3
      const pendingClearing =
        matchedTriple && draft.status === 'playing'
          ? { ...clearingRef.current, [effectiveToG]: { type: matchedType, token: 'pending' } }
          : clearingRef.current;

      const reconciled = reconcileBoard(draft, pendingClearing);
      selectedRef.current = null;
      setSelectedSkewer(null);
      setState(reconciled);

      if (matchedTriple && reconciled.status === 'playing') {
        triggerGrillMatch3(effectiveToG, matchedType);
      }

      return true;
    },
    [reconcileBoard, scheduleTimeout, triggerGrillMatch3]
  );

  // =========================================================================
  // HIT-TEST TỌA ĐỘ CHÍNH XÁC BẰNG getBoundingClientRect() (MƯỢT TRÊN iOS)
  // =========================================================================
  const hitTestGrillAt = useCallback((clientX, clientY) => {
    const cur = stateRef.current;
    const pad = 4;
    for (let gIdx = 0; gIdx < cur.grills.length; gIdx++) {
      const el = grillRefs.current[gIdx];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (
        clientX >= r.left - pad &&
        clientX <= r.right + pad &&
        clientY >= r.top - pad &&
        clientY <= r.bottom + pad
      ) {
        // Tìm slot con nằm ngay dưới ngón tay (nếu có)
        let hitSlot = null;
        for (let sIdx = 0; sIdx < 3; sIdx++) {
          const sEl = slotRefs.current[`${gIdx}_${sIdx}`];
          if (!sEl) continue;
          const sr = sEl.getBoundingClientRect();
          if (clientX >= sr.left && clientX <= sr.right) {
            hitSlot = sIdx;
            break;
          }
        }
        return { grillIdx: gIdx, slotIdx: hitSlot };
      }
    }
    return { grillIdx: null, slotIdx: null };
  }, []);

  // Lắng nghe pointermove / pointerup toàn cục khi đang giữ xiên
  useEffect(() => {
    const handlePointerMove = (e) => {
      const d = dragRef.current;
      if (!d) return;
      if (e.pointerId !== d.pointerId) return;

      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const dist = Math.hypot(dx, dy);

      if (!d.isDragging && dist >= 8) {
        d.isDragging = true;
        setSelectedSkewer(null);
      }

      if (d.isDragging) {
        const hit = hitTestGrillAt(e.clientX, e.clientY);
        let validGrill = null;
        let validSlot = null;

        if (hit.grillIdx !== null && hit.grillIdx !== d.fromGrillIdx) {
          const g = stateRef.current.grills[hit.grillIdx];
          if (
            g &&
            g.active &&
            !isGrillLocked(g) &&
            !clearingRef.current[hit.grillIdx] &&
            (!g.onlyType || g.onlyType === d.skewer.type) &&
            g.slots.some((s) => s === null)
          ) {
            validGrill = hit.grillIdx;
            if (hit.slotIdx !== null && g.slots[hit.slotIdx] === null) {
              validSlot = hit.slotIdx;
            } else {
              validSlot = g.slots.findIndex((s) => s === null);
            }
          }
        }

        d.curX = e.clientX;
        d.curY = e.clientY;
        d.hoverGrillIdx = validGrill;
        d.hoverSlotIdx = validSlot;

        setDragVisual({
          fromGrillIdx: d.fromGrillIdx,
          fromSlotIdx: d.fromSlotIdx,
          skewer: d.skewer,
          curX: e.clientX,
          curY: e.clientY,
          hoverGrillIdx: validGrill,
          hoverSlotIdx: validSlot
        });
      }
    };

    const handlePointerUp = (e) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      dragRef.current = null;
      setDragVisual(null);

      if (d.isDragging) {
        // Thả xiên vào bếp hợp lệ
        if (d.hoverGrillIdx !== null) {
          moveSkewer(d.fromGrillIdx, d.fromSlotIdx, d.hoverGrillIdx, d.hoverSlotIdx);
        }
      } else {
        // Chạm nhanh (< 8px) -> Cơ chế Chạm 2 lần (Tap-to-Move Fallback)
        const curSel = selectedRef.current;
        if (!curSel) {
          setSelectedSkewer({ grillIdx: d.fromGrillIdx, slotIdx: d.fromSlotIdx });
        } else if (
          curSel.grillIdx === d.fromGrillIdx &&
          curSel.slotIdx === d.fromSlotIdx
        ) {
          // Chạm lại đúng xiên đang chọn -> bỏ chọn
          setSelectedSkewer(null);
        } else {
          // Đang chọn xiên ở bếp khác -> nếu bếp vừa chạm còn chỗ trống thì chuyển xiên sang luôn!
          const tappedGrill = stateRef.current.grills[d.fromGrillIdx];
          if (
            curSel.grillIdx !== d.fromGrillIdx &&
            tappedGrill &&
            !isGrillLocked(tappedGrill) &&
            !clearingRef.current[d.fromGrillIdx] &&
            tappedGrill.slots.some((s) => s === null)
          ) {
            moveSkewer(curSel.grillIdx, curSel.slotIdx, d.fromGrillIdx, null);
          } else {
            // Đổi sang chọn xiên mới chạm
            setSelectedSkewer({ grillIdx: d.fromGrillIdx, slotIdx: d.fromSlotIdx });
          }
        }
      }
    };

    const handlePointerCancel = (e) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      dragRef.current = null;
      setDragVisual(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [hitTestGrillAt, moveSkewer]);

  const handleSkewerPointerDown = (e, grillIdx, slotIdx) => {
    setPeekGrill(null);
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    const cur = stateRef.current;
    if (cur.status !== 'playing') return;
    if (clearingRef.current[grillIdx]) return;

    const grill = cur.grills[grillIdx];
    if (!grill || !grill.active) return;
    if (isGrillLocked(grill)) {
      soundEngine.play('error');
      return;
    }

    const sk = grill.slots[slotIdx];
    if (!sk) {
      // Chạm vào ô trống khi đang chọn 1 xiên (Tap-to-Move Fallback)
      const curSel = selectedRef.current;
      if (curSel && curSel.grillIdx !== grillIdx) {
        moveSkewer(curSel.grillIdx, curSel.slotIdx, grillIdx, slotIdx);
      }
      return;
    }

    if (sk.mystery) {
      soundEngine.play('error');
      setState((prev) => ({
        ...prev,
        toast: 'Kéo 1 xiên khác rời bếp này để xé Giấy Bạc ?'
      }));
      return;
    }

    if (sk.sticky) {
      // Nếu đang chọn 1 xiên khác cùng loại ở vỉ khác -> chạm vào vỉ có xiên sticky còn trống sẽ di chuyển sang luôn!
      const curSel = selectedRef.current;
      if (curSel && curSel.grillIdx !== grillIdx && grill.slots.some((s) => s === null)) {
        moveSkewer(curSel.grillIdx, curSel.slotIdx, grillIdx, null);
        return;
      }
      soundEngine.play('error');
      const key = `${grillIdx}_${slotIdx}`;
      setShakeSkewerKey(key);
      scheduleTimeout(() => {
        setShakeSkewerKey((prev) => (prev === key ? null : prev));
      }, 380);
      setState((prev) => ({
        ...prev,
        toast: 'Dính sốt! Kéo 2 xiên giống tới đây'
      }));
      return;
    }

    e.preventDefault();
    soundEngine.play('skewerPick');

    dragRef.current = {
      pointerId: e.pointerId,
      fromGrillIdx: grillIdx,
      fromSlotIdx: slotIdx,
      skewer: sk,
      startX: e.clientX,
      startY: e.clientY,
      curX: e.clientX,
      curY: e.clientY,
      isDragging: false,
      hoverGrillIdx: null,
      hoverSlotIdx: null
    };
  };

  // =========================================================================
  // 4 NÚT TRỢ GIÚP (BOOSTERS) TIÊU HAO THẬT TỪ KHO + GIỚI HẠN 2 LẦN MÀN BOSS
  // =========================================================================
  const checkBoosterAllowed = useCallback((boosterKey) => {
    const cur = stateRef.current;
    if (cur.status !== 'playing' && cur.status !== 'lost') return false;
    if (
      cur.maxBoostersPerRun !== null &&
      (cur.boostersUsedThisRun || 0) >= cur.maxBoostersPerRun
    ) {
      soundEngine.play('error');
      setState((prev) => ({
        ...prev,
        toast: `Màn Boss chỉ được dùng tối đa ${cur.maxBoostersPerRun} lần trợ giúp!`
      }));
      return false;
    }
    const owned = Number(progressRef.current.boosters?.[boosterKey] || 0);
    if (owned <= 0) {
      soundEngine.play('error');
      setMapInitialTab('shop');
      setMapOpen(true);
      return false;
    }
    return true;
  }, []);

  const deductBoosterFromInventory = useCallback(
    (boosterKey) => {
      const curProg = progressRef.current;
      const curCount = Number(curProg.boosters?.[boosterKey] || 0);
      const nextProg = {
        ...curProg,
        boosters: {
          ...(curProg.boosters || {}),
          [boosterKey]: Math.max(0, curCount - 1)
        }
      };
      commitProgress(nextProg);
    },
    [commitProgress]
  );

  const handleBuyBooster = useCallback(
    (item) => {
      const curProg = progressRef.current;
      if ((curProg.grillCoins || 0) < item.price) {
        soundEngine.play('error');
        return;
      }
      const nextProg = {
        ...curProg,
        grillCoins: Math.max(0, (curProg.grillCoins || 0) - item.price),
        boosters: {
          ...(curProg.boosters || {}),
          [item.id]: (curProg.boosters?.[item.id] || 0) + 1
        }
      };
      commitProgress(nextProg);
      soundEngine.play('booster');
      setState((prev) => ({
        ...prev,
        toast: `Đã mua +1 ${item.name}!`
      }));
    },
    [commitProgress]
  );

  const handleRevive = useCallback(() => {
    const cur = stateRef.current;
    const curProg = progressRef.current;
    if (cur.status !== 'lost' || cur.revivedOnce) return;
    if ((curProg.grillCoins || 0) < REVIVE_GRILL_COINS_COST) {
      soundEngine.play('error');
      return;
    }
    const nextProg = {
      ...curProg,
      grillCoins: Math.max(0, (curProg.grillCoins || 0) - REVIVE_GRILL_COINS_COST)
    };
    commitProgress(nextProg);
    soundEngine.play('booster');
    setState((prev) => {
      const nextGrills = cloneState(prev.grills);
      if (prev.loseReason === 'bomb') {
        nextGrills.forEach((g) => {
          g.slots.forEach((s) => {
            if (s && s.bombMoves !== null && s.bombMoves <= 3) {
              s.bombMoves = Math.max(0, s.bombMoves) + 5;
            }
          });
        });
      }
      return {
        ...prev,
        grills: nextGrills,
        status: 'playing',
        loseReason: null,
        revivedOnce: true,
        timeLeftSec:
          prev.timeLimitSec !== null ? (prev.timeLeftSec || 0) + 90 : null,
        movesLeft:
          prev.maxMoves !== null ? (prev.movesLeft || 0) + 10 : null,
        toast:
          prev.loseReason === 'bomb'
            ? 'Đã tiếp lửa cứu Bom Than (+5 lượt bom)!'
            : prev.maxMoves !== null
            ? 'Đã tiếp lửa! +90 giây & +10 lượt kéo!'
            : 'Đã tiếp lửa! +90 giây nướng tiếp!'
      };
    });
  }, [commitProgress]);

  /**
   * Helper chung cho Xẻng Xúc & Dọn Chỗ:
   * Nhặt đủ 3 xiên cùng loại (ưu tiên trên các bếp đang mở trước để giải phóng chỗ trống tức thì!)
   */
  const clearTripletByBooster = useCallback(
    (boosterKey, prioritizeOrders, toastLabel) => {
      if (!checkBoosterAllowed(boosterKey)) return;
      setSelectedSkewer(null);
      const cur = stateRef.current;
      if (cur.status !== 'playing' && cur.status !== 'lost') return;

      const draft = cloneState(cur);
      draft.status = 'playing';
      draft.loseReason = null;

      // Đếm số lượng mỗi loại hiện có trên mặt bếp mở (để ưu tiên loại giải phóng được nhiều chỗ nhất)
      const openTopCounts = {};
      const totalCounts = countRemainingByType(draft.grills);
      draft.grills.forEach((g) => {
        if (!g.active || isGrillLocked(g)) return;
        g.slots.forEach((s) => {
          if (s) openTopCounts[s.type] = (openTopCounts[s.type] || 0) + 1;
        });
      });

      let targetType = null;
      if (prioritizeOrders) {
        const orderTypes = draft.orders.filter(Boolean).map((o) => o.type);
        targetType =
          orderTypes.find((t) => (openTopCounts[t] || 0) >= 3) ||
          orderTypes.find((t) => (totalCounts[t] || 0) >= 3) ||
          null;
      }

      if (!targetType) {
        const candidates = Object.keys(totalCounts).filter((t) => totalCounts[t] >= 3);
        candidates.sort((a, b) => (openTopCounts[b] || 0) - (openTopCounts[a] || 0));
        targetType = candidates[0] || null;
      }

      if (!targetType) return;

      draft.boostersUsedThisRun = (draft.boostersUsedThisRun || 0) + 1;
      draft.usedAnyBooster = true;

      let needed = 3;
      let hadTimer = false;

      // 1. Lấy từ mặt các bếp đang mở trước để giải phóng tối đa chỗ trống
      for (let gIdx = 0; gIdx < draft.grills.length && needed > 0; gIdx++) {
        const g = draft.grills[gIdx];
        if (!g.active || isGrillLocked(g)) continue;
        for (let s = 0; s < 3 && needed > 0; s++) {
          if (g.slots[s] && g.slots[s].type === targetType) {
            if (g.slots[s].timer !== null) hadTimer = true;
            g.slots[s] = null;
            needed -= 1;
          }
        }
      }

      // 2. Nếu vẫn thiếu, lấy từ mặt các bếp đang khóa
      for (let gIdx = 0; gIdx < draft.grills.length && needed > 0; gIdx++) {
        const g = draft.grills[gIdx];
        if (!g.active || !isGrillLocked(g)) continue;
        for (let s = 0; s < 3 && needed > 0; s++) {
          if (g.slots[s] && g.slots[s].type === targetType) {
            if (g.slots[s].timer !== null) hadTimer = true;
            g.slots[s] = null;
            needed -= 1;
          }
        }
      }

      // 3. Nếu vẫn thiếu, lấy từ Khay Xem Trước (queue)
      for (let gIdx = 0; gIdx < draft.grills.length && needed > 0; gIdx++) {
        const g = draft.grills[gIdx];
        if (!g.active) continue;
        for (let q = 0; q < g.queue.length && needed > 0; q++) {
          for (let k = g.queue[q].length - 1; k >= 0 && needed > 0; k--) {
            if (g.queue[q][k].type === targetType) {
              g.queue[q].splice(k, 1);
              needed -= 1;
            }
          }
        }
        g.queue = g.queue.filter((layer) => layer.length > 0);
      }

      deductBoosterFromInventory(boosterKey);
      soundEngine.play('booster');
      scheduleTimeout(() => soundEngine.play('trayComplete'), 90);
      applyTripletReward(draft, targetType, hadTimer);
      draft.toast = toastLabel;

      setState(reconcileBoard(draft, clearingRef.current));
    },
    [
      applyTripletReward,
      checkBoosterAllowed,
      deductBoosterFromInventory,
      reconcileBoard,
      scheduleTimeout
    ]
  );

  // 1. Xẻng Xúc (spatula): Gộp nướng sạch 3 xiên giống nhau (ưu tiên Khay Đơn Hàng đầu tiên)
  const useSpatulaBooster = () =>
    clearTripletByBooster(
      'spatula',
      true,
      'Xẻng Xúc gộp nướng sạch 1 bộ 3 ngay lập tức!'
    );

  // 2. Đảo Xiên (shuffle): Xáo trộn các xiên trên mặt bếp mở, giữ nguyên số ô trống & CẤM tạo sẵn bộ 3 trùng
  const useShuffleBooster = () => {
    if (!checkBoosterAllowed('shuffle')) return;
    if (Object.keys(clearingRef.current).length > 0) return;
    const cur = stateRef.current;
    if (cur.status !== 'playing') return;

    setSelectedSkewer(null);
    const draft = cloneState(cur);
    const occupiedPositions = [];
    const skewers = [];

    draft.grills.forEach((g, gIdx) => {
      // Giữ nguyên vỉ bị khóa và vỉ Chuyên Dụng (onlyType) để không làm lệch loại xiên
      if (!g.active || isGrillLocked(g) || g.onlyType) return;
      g.slots.forEach((s, sIdx) => {
        // Giữ nguyên vị trí xiên Sốt Keo (sticky), chỉ đảo các xiên khác (giữ nguyên bombMoves)
        if (s && !s.sticky) {
          occupiedPositions.push({ gIdx, sIdx });
          skewers.push({ ...s, mystery: false });
        }
      });
    });

    if (skewers.length < 2) return;

    for (let attempt = 0; attempt < 30; attempt++) {
      for (let i = skewers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [skewers[i], skewers[j]] = [skewers[j], skewers[i]];
      }
      occupiedPositions.forEach((pos, idx) => {
        draft.grills[pos.gIdx].slots[pos.sIdx] = skewers[idx];
      });
      const anyPreMatch = draft.grills.some(
        (g) => g.active && !isGrillLocked(g) && hasThreeSameType(g.slots)
      );
      if (!anyPreMatch) break;
    }

    draft.boostersUsedThisRun = (draft.boostersUsedThisRun || 0) + 1;
    draft.usedAnyBooster = true;
    draft.toast = 'Đã đảo xiên gọn gàng — tiếp tục kéo ghép nhé!';
    deductBoosterFromInventory('shuffle');
    soundEngine.play('booster');

    setState(reconcileBoard(draft, clearingRef.current));
  };

  // 3. Dọn Chỗ (pack): Nhấc 1 bộ 3 xiên rải rác đóng hộp giao ngay để tạo thêm 3 chỗ trống
  const usePackBooster = () =>
    clearTripletByBooster(
      'pack',
      false,
      'Đã Dọn Chỗ giao ngay 1 bộ 3, mở thêm chỗ trống!'
    );

  // 4. Hoàn Tác (undo): Đưa xiên vừa kéo quay lại đúng bếp, đúng slot & hoàn lượt Boss
  const useUndoBooster = () => {
    const cur = stateRef.current;
    if (cur.history.length === 0) return;
    if (!checkBoosterAllowed('undo')) return;
    if (Object.keys(clearingRef.current).length > 0) return;

    setSelectedSkewer(null);
    const lastSnap = cur.history[cur.history.length - 1];
    deductBoosterFromInventory('undo');
    soundEngine.play('booster');

    setState((prev) => ({
      ...prev,
      status: 'playing',
      loseReason: null,
      grills: lastSnap.grills,
      orders: lastSnap.orders,
      score: lastSnap.score,
      completedOrders: lastSnap.completedOrders,
      combo: lastSnap.combo || 0,
      movesLeft: lastSnap.movesLeft !== undefined ? lastSnap.movesLeft : prev.movesLeft,
      conveyorStep:
        lastSnap.conveyorStep !== undefined ? lastSnap.conveyorStep : prev.conveyorStep,
      ordersSinceVip:
        lastSnap.ordersSinceVip !== undefined ? lastSnap.ordersSinceVip : prev.ordersSinceVip,
      history: prev.history.slice(0, -1),
      boostersUsedThisRun: (prev.boostersUsedThisRun || 0) + 1,
      usedAnyBooster: true,
      toast: 'Đã hoàn tác xiên về đúng vị trí cũ!'
    }));
  };

  const ordersRemaining = Math.max(0, state.totalOrders - state.completedOrders);
  const is3x3Grid = state.grills.length <= 9;
  const openEmptyCount = state.grills.reduce(
    (sum, g) =>
      sum +
      (g.active && !isGrillLocked(g)
        ? g.slots.filter((s) => s === null).length
        : 0),
    0
  );

  const isBoss = state.difficulty === 'boss';
  const isHard = state.difficulty === 'hard';
  const bossCapReached =
    state.maxBoostersPerRun !== null &&
    (state.boostersUsedThisRun || 0) >= state.maxBoostersPerRun;
  const remainingBossBoosters =
    state.maxBoostersPerRun !== null
      ? Math.max(0, state.maxBoostersPerRun - (state.boostersUsedThisRun || 0))
      : null;

  // Booster cứu nguy khi bàn kẹt (chỉ khi loseReason === 'full' và chưa vượt giới hạn Boss)
  const canRescueWithPack =
    state.loseReason === 'full' && !bossCapReached && (progress.boosters?.pack || 0) > 0;
  const canRescueWithSpatula =
    state.loseReason === 'full' && !bossCapReached && (progress.boosters?.spatula || 0) > 0;
  const canRescueWithUndo =
    (state.loseReason === 'full' || state.loseReason === 'moves' || state.loseReason === 'bomb') &&
    !bossCapReached &&
    (progress.boosters?.undo || 0) > 0 &&
    state.history.length > 0;
  const canReviveTimeOrMoves =
    state.status === 'lost' &&
    (state.loseReason === 'time' || state.loseReason === 'moves' || state.loseReason === 'bomb') &&
    !state.revivedOnce;
  const isBlazeActive = (state.blazeActiveSec || 0) > 0;

  return (
    <div
      style={{
        backgroundColor: '#F3E8D8',
        backgroundImage: 'radial-gradient(#E0CEB5 1.5px, transparent 1.5px)',
        backgroundSize: '22px 22px'
      }}
      className="fixed inset-0 z-[80] w-full h-[100dvh] flex items-center justify-center overflow-hidden select-none touch-none"
    >
      <div
        style={{
          background: state.chapter?.bgGrad || '#FFF8F0',
          paddingTop: 'max(env(safe-area-inset-top, 6px), 6px)',
          paddingBottom: 'max(env(safe-area-inset-bottom, 6px), 6px)',
          touchAction: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none'
        }}
        className={`relative w-full ${
          isTabletLandscape ? 'max-w-[480px]' : isTablet ? 'max-w-[540px]' : 'max-w-[460px]'
        } h-[100dvh] sm:h-[calc(100dvh-16px)] sm:max-h-[960px] sm:rounded-[28px] sm:border-[3px] sm:border-[#4A3525]/25 sm:shadow-2xl flex flex-col justify-between px-2.5 overflow-hidden select-none touch-none`}
      >
      {/* ================================================================= */}
      {/* HEADER GỌN TRÊN CÙNG (375x667 SAFE: MÀN/MAP | TIMER | MOVES | ?)  */}
      {/* ================================================================= */}
      <header className="flex items-center justify-between gap-1 py-0.5 shrink-0">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={onExit}
            aria-label="Quay về Nhà Chung"
            className="w-8 h-8 rounded-full bg-[#FFFDF9] border-[2px] border-[#4A3525] text-[#4A3525] flex items-center justify-center active:scale-90 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMapInitialTab('map');
              setMapOpen(true);
            }}
            className={`px-2 py-1 rounded-full border-[2px] border-[#4A3525] text-[11px] font-black tabular-nums flex items-center gap-1 active:scale-95 shrink-0 ${
              isBoss
                ? 'bg-[#DC2626] text-white'
                : isHard
                ? 'bg-[#FB923C] text-[#4A3525]'
                : 'bg-[#FFE082] text-[#4A3525]'
            }`}
          >
            {isBoss ? (
              <BossSkullSvg className="w-3.5 h-3.5 shrink-0" />
            ) : isHard ? (
              <Flame className="w-3.5 h-3.5 text-[#7C2D12] shrink-0" />
            ) : (
              <Map className="w-3 h-3 shrink-0" />
            )}
            <span>Màn {state.level}</span>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {state.timeLeftSec !== null && (
            <div
              className={`px-2 py-1 rounded-full border-[1.8px] border-[#4A3525] text-[10.5px] font-black tabular-nums flex items-center gap-0.5 ${
                isBlazeActive
                  ? 'bg-[#38BDF8] text-[#082F49] ring-2 ring-[#BAE6FD]'
                  : state.timeLeftSec <= 45
                  ? 'bg-[#FF5A5F] text-white animate-pulse'
                  : 'bg-[#FFFDF9] text-[#4A3525]'
              }`}
              title={isBlazeActive ? 'Đang đóng băng giờ nhờ Lửa Xanh!' : 'Thời gian còn lại'}
            >
              <Clock className="w-3 h-3 shrink-0" />
              <span>{formatMmSs(state.timeLeftSec)}</span>
            </div>
          )}

          {state.movesLeft !== null && (
            <div
              className={`px-2 py-1 rounded-full border-[1.8px] border-[#4A3525] text-[10.5px] font-black tabular-nums flex items-center gap-0.5 ${
                state.movesLeft <= 5
                  ? 'bg-[#FF5A5F] text-white animate-pulse'
                  : 'bg-[#FEF3C7] text-[#4A3525]'
              }`}
              title="Số lượt kéo còn lại"
            >
              <Footprints className="w-3 h-3 shrink-0" />
              <span>{state.movesLeft}</span>
            </div>
          )}

          <div className="px-2 py-1 rounded-full bg-[#FFFDF9] border-[1.8px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525] tabular-nums flex items-center gap-0.5">
            <Flame className="w-3 h-3 text-[#E87A4D] shrink-0" />
            <span>{ordersRemaining}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="w-7 h-7 rounded-full bg-[#FFFDF9] border-[2px] border-[#4A3525] text-[#4A3525] flex items-center justify-center active:scale-90 shrink-0"
            title="Hướng dẫn nhanh"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Thông báo nổi ngắn */}
      <AnimatePresence>
        {state.toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 z-40 max-w-[92%] px-3 py-1 rounded-2xl border-2 border-[#4A3525] text-[10.5px] font-black text-center leading-snug shadow-md ${
              state.burnWarning
                ? 'bg-[#FFB7C5] text-[#4A3525]'
                : 'bg-[#4A3525] text-[#FFF8F0]'
            }`}
          >
            {state.toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chữ bay thưởng Đơn VIP (+15s) */}
      <AnimatePresence>
        {state.vipBanner && (
          <motion.div
            key={state.vipBanner.token}
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: -10, scale: 1.08 }}
            exit={{ opacity: 0, y: -24 }}
            className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 z-45 px-3 py-1 rounded-full bg-[#FACC15] border-2 border-[#4A3525] text-[#4A3525] text-xs font-black shadow-lg whitespace-nowrap"
          >
            {state.vipBanner.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* TẦNG 1: 4 KHAY ĐƠN HÀNG MỤC TIÊU (HỖ TRỢ ĐƠN VIP ĐẾM NGƯỢC 25s)   */}
      {/* ================================================================= */}
      <section className="grid grid-cols-4 gap-1.5 my-0.5 shrink-0">
        {state.orders.map((ord, idx) => {
          const isFlashed = flashedOrderIdx === idx;
          const isVip = Boolean(ord?.isVip);
          const vipPct =
            isVip && ord.vipMaxTime
              ? Math.max(0, Math.min(100, ((ord.vipTimeLeft || 0) / ord.vipMaxTime) * 100))
              : 0;
          const vipUrgent = isVip && (ord.vipTimeLeft || 0) <= 8;
          return (
            <div
              key={ord ? ord.id : `empty_ord_${idx}`}
              className={`relative h-[48px] rounded-2xl border-[2px] shadow-sm px-1 py-0.5 flex flex-col items-center justify-center transition-all ${
                isFlashed
                  ? 'bg-[#88C9A1] border-[#4A3525] scale-105'
                  : isVip
                  ? `bg-[#FEF9C3] border-[#D97706] ring-2 ring-[#FACC15]/80 ${
                      vipUrgent ? 'animate-pulse' : ''
                    }`
                  : 'bg-[#FFFDF9] border-[#4A3525]'
              }`}
            >
              {isVip && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-[#FACC15] border-[1.4px] border-[#4A3525] text-[7.5px] font-black text-[#4A3525] flex items-center gap-0.5 whitespace-nowrap shadow-xs">
                  <VipCrownSvg className="w-2.5 h-2.5" />
                  <span>VIP {ord.vipTimeLeft}s</span>
                </span>
              )}
              {ord ? (
                <>
                  <div className="grid grid-cols-3 gap-0.5 w-full flex-1 items-center mt-0.5">
                    {[0, 1, 2].map((slot) => (
                      <div
                        key={slot}
                        className="w-full h-8 flex items-center justify-center"
                      >
                        <SkewerSvg type={ord.type} className="w-full h-full" />
                      </div>
                    ))}
                  </div>
                  {isVip ? (
                    <div className="w-full h-1.5 rounded-full bg-[#FDE68A] border border-[#4A3525]/50 overflow-hidden">
                      <div
                        style={{ width: `${vipPct}%` }}
                        className={`h-full transition-all duration-300 ${
                          vipUrgent ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'
                        }`}
                      />
                    </div>
                  ) : (
                    <span className="text-[8px] font-black text-[#E87A4D] leading-none">
                      Ghép 3 (+10đ)
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[10px] font-black text-[#5EA87A] flex items-center gap-0.5">
                  <Check className="w-3 h-3" />
                  Xong!
                </span>
              )}
            </div>
          );
        })}
      </section>

      {/* ================================================================= */}
      {/* THANH LỬA XANH (BLAZE COMBO — 4 NẤC SIÊU GỌN 8px CHO 375x667)     */}
      {/* ================================================================= */}
      <div className="flex items-center gap-1.5 px-1 py-0.5 shrink-0">
        <BlazeFlameSvg
          active={isBlazeActive}
          className={`w-4 h-4 shrink-0 ${isBlazeActive ? 'animate-bounce' : ''}`}
        />
        <div className="flex-1 grid grid-cols-4 gap-1 h-2">
          {[1, 2, 3, 4].map((step) => {
            const filled = isBlazeActive || (state.blazeCharge || 0) >= step;
            return (
              <div
                key={step}
                className={`h-full rounded-full border border-[#4A3525]/70 transition-all duration-200 ${
                  isBlazeActive
                    ? 'bg-[#38BDF8] shadow-[0_0_8px_rgba(56,189,248,0.85)]'
                    : filled
                    ? 'bg-[#FB923C]'
                    : 'bg-[#FFFDF9]/85'
                }`}
              />
            );
          })}
        </div>
        <span
          className={`text-[9px] font-black tabular-nums shrink-0 ${
            isBlazeActive ? 'text-[#0369A1]' : 'text-[#6E5644]'
          }`}
        >
          {isBlazeActive
            ? `LỬA XANH ${Math.ceil(state.blazeActiveSec)}s`
            : `${state.blazeCharge || 0}/4`}
        </span>
      </div>

      {/* Thanh trạng thái Phố Nướng, Giới hạn Boss & chỗ trống */}
      <div className="flex items-center justify-between gap-1 px-1 pb-0.5 text-[9.5px] font-extrabold text-[#6E5644] shrink-0">
        <span className="truncate">
          {selectedSkewer
            ? 'Chạm ô bếp trống để đặt xiên'
            : `${state.chapter?.shortName || 'Phố 1'}: ${state.chapter?.name || 'Bếp Vỉa Hè'}`}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {remainingBossBoosters !== null && (
            <span
              className={`px-1.5 py-0.5 rounded-full border border-[#4A3525]/60 tabular-nums ${
                remainingBossBoosters === 0
                  ? 'bg-[#FCA5A5] text-[#7F1D1D]'
                  : 'bg-[#FEE2E2] text-[#991B1B]'
              }`}
            >
              Trợ giúp: {remainingBossBoosters}/{state.maxBoostersPerRun}
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded-full border border-[#4A3525]/40 tabular-nums ${
              openEmptyCount <= 2
                ? 'bg-[#FFB7C5] text-[#4A3525] animate-pulse'
                : 'bg-[#FFF0DE] text-[#4A3525]'
            }`}
          >
            Trống: {openEmptyCount} ô
          </span>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TẦNG 2: LƯỚI BẾP NƯỚNG RỘNG RÃI (3x3 / 3x4 + RAY BĂNG CHUYỀN RỜI) */}
      {/* ================================================================= */}
      <main
        onClick={() => {
          if (peekGrill) setPeekGrill(null);
        }}
        style={{
          touchAction: 'none',
          gridTemplateRows:
            state.conveyorRow !== null
              ? is3x3Grid
                ? '1fr 20px 1fr 1fr'
                : '1fr 20px 1fr 1fr 1fr'
              : is3x3Grid
              ? 'repeat(3, minmax(0, 1fr))'
              : 'repeat(4, minmax(0, 1fr))'
        }}
        className="flex-1 min-h-0 grid grid-cols-3 gap-x-1.5 gap-y-1.5 py-0.5 touch-none"
      >
        {state.grills.map((grill, gIdx) => {
          const isIce = grill.ice > 0;
          const isChain = grill.chain > 0;
          const isLid = Boolean(grill.lidTarget);
          const isBurnedOut = Boolean(grill.burnedOut);
          const isFragile = Boolean(grill.fragile);
          const onlyType = grill.onlyType || null;
          const isFog = Boolean(grill.smokeFog);
          const isOnConveyor =
            state.conveyorRow !== null && Math.floor(gIdx / 3) === state.conveyorRow;
          const isConveyorRowStart =
            state.conveyorRow !== null && gIdx === state.conveyorRow * 3;
          const conveyorMovesLeft =
            state.conveyorRow !== null ? Math.max(1, 2 - (state.conveyorStep || 0)) : null;
          const isLocked = isBurnedOut || isIce || isChain || isLid;
          const isClearing = Boolean(clearingGrills[gIdx]);
          const nextQueueLayer = grill.queue[0] || [];
          const isPeekingThis = peekGrill?.idx === gIdx;

          const isHoverTarget = dragVisual?.hoverGrillIdx === gIdx;
          const selectedType = selectedSkewer
            ? state.grills[selectedSkewer.grillIdx]?.slots[selectedSkewer.slotIdx]?.type
            : null;
          const canReceiveSelected =
            Boolean(selectedSkewer) &&
            selectedSkewer.grillIdx !== gIdx &&
            !isLocked &&
            !isClearing &&
            (!onlyType || onlyType === selectedType) &&
            grill.slots.some((s) => s === null);

          return (
            <React.Fragment key={grill.id}>
              {/* DẢI RAY BĂNG CHUYỀN ĐỘC LẬP TOÀN CHIỀU NGANG (h-5, 0 CẮT CHỮ!) */}
              {isConveyorRowStart && (
                <div className="col-span-3 h-5 rounded-full bg-[#334155] border-[1.8px] border-[#4A3525] px-2.5 flex items-center justify-between shadow-sm relative overflow-hidden">
                  <div className="pointer-events-none absolute inset-x-2 top-1 h-[1.5px] bg-[#64748B]/70" />
                  <div className="pointer-events-none absolute inset-x-2 bottom-1 h-[1.5px] bg-[#64748B]/70" />
                  <div
                    className={`flex items-center gap-1 relative z-10 transition-transform duration-200 ${
                      conveyorShiftAnim ? '-translate-x-1.5' : ''
                    }`}
                  >
                    <ConveyorArrowSvg className="w-3.5 h-3" />
                    <ConveyorArrowSvg className="w-3.5 h-3 opacity-70" />
                  </div>
                  <span className="relative z-10 text-[9px] font-black text-[#F8FAFC] tracking-wide tabular-nums whitespace-nowrap">
                    BĂNG CHUYỀN • Trượt sau: {conveyorMovesLeft} bước
                  </span>
                  <div
                    className={`flex items-center gap-1 relative z-10 transition-transform duration-200 ${
                      conveyorShiftAnim ? '-translate-x-1.5' : ''
                    }`}
                  >
                    <ConveyorArrowSvg className="w-3.5 h-3 opacity-70" />
                    <ConveyorArrowSvg className="w-3.5 h-3" />
                  </div>
                </div>
              )}

              <motion.div
                layout={isOnConveyor}
                transition={{ duration: 0.26, ease: 'easeInOut' }}
                className={`relative flex flex-col min-h-0 ${
                  isOnConveyor && conveyorShiftAnim ? '-translate-x-1' : ''
                }`}
              >
                {/* Popover Soi Nhanh (Quick Peek 2.0s khi chạm vào Khay Xem Trước) */}
                <AnimatePresence>
                  {isPeekingThis && peekGrill?.items?.length > 0 && (
                    <motion.div
                      key={peekGrill.token}
                      initial={{ opacity: 0, y: 6, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.92 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPeekGrill(null);
                      }}
                      className="absolute -top-14 left-1/2 -translate-x-1/2 z-40 min-w-[132px] max-w-[180px] rounded-2xl bg-[#FFFDF9] border-[2px] border-[#4A3525] shadow-xl px-2 py-1.5 flex flex-col items-center gap-0.5"
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        {peekGrill.items.map((pItem) => (
                          <div key={pItem.id} className="w-7 h-7">
                            <PreviewSkewerSvg
                              type={pItem.type}
                              mystery={Boolean(pItem.mystery)}
                              className="w-full h-full"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="text-[8.5px] font-black text-[#4A3525] text-center leading-tight truncate max-w-full">
                        {peekGrill.items
                          .map((pItem) =>
                            pItem.mystery ? 'Bí ẩn ?' : getSkewerShortName(pItem.type)
                          )
                          .join(' • ')}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Vỉ nướng than hồng (gắn liền khít đáy với Hộc Khay Xem Trước) */}
                <div
                  ref={(el) => {
                    grillRefs.current[gIdx] = el;
                  }}
                  onClick={() => {
                    // Tap-to-Move: nếu đang chọn 1 xiên ở bếp khác và chạm vào nền bếp này còn trống
                    const curSel = selectedRef.current;
                    if (
                      curSel &&
                      curSel.grillIdx !== gIdx &&
                      !isLocked &&
                      !isClearing &&
                      grill.slots.some((s) => s === null)
                    ) {
                      moveSkewer(curSel.grillIdx, curSel.slotIdx, gIdx, null);
                    }
                  }}
                  className={`relative flex-1 min-h-0 rounded-t-2xl rounded-b-none border-[2px] p-1 flex items-center justify-between gap-0.5 overflow-hidden shadow-sm transition-all duration-150 ${
                  isBurnedOut
                    ? 'bg-[#9CA3AF] border-[#4B5563] opacity-85'
                    : isClearing
                    ? 'bg-[#FFE082] border-[#E87A4D] ring-4 ring-[#FFE066]/80 scale-[1.03]'
                    : isHoverTarget
                    ? 'bg-[#7D5E4A] border-[#63C784] ring-[3px] ring-[#63C784] shadow-[0_0_14px_rgba(99,199,132,0.55)] scale-[1.02]'
                    : canReceiveSelected
                    ? 'bg-[#765744] border-[#FFE082] ring-2 ring-[#FFE082]/90'
                    : onlyType
                    ? 'bg-[#5B5B4A] border-[#0D9488] ring-1 ring-[#5EEAD4]/70'
                    : isFragile
                    ? 'bg-[#6B5B53] border-[#78716C]'
                    : 'bg-[#6B4E3D] border-[#4A3525]'
                }`}
              >
                {/* Thanh vỉ sắt ngang & ánh than hồng (hoặc LỬA XANH 2D!) */}
                <div className="pointer-events-none absolute inset-x-1.5 top-1/3 h-[1.5px] bg-[#4A3525]/60" />
                <div className="pointer-events-none absolute inset-x-1.5 bottom-1/3 h-[1.5px] bg-[#4A3525]/60" />
                {!isBurnedOut && (
                  <div
                    className="pointer-events-none absolute inset-0 opacity-50 animate-pulse"
                    style={{
                      background: isBlazeActive
                        ? 'radial-gradient(ellipse at 50% 85%, #38BDF8 0%, #0284C7 35%, transparent 76%)'
                        : 'radial-gradient(ellipse at 50% 85%, #FF6B35 0%, #E85D04 32%, transparent 74%)'
                    }}
                  />
                )}

                {/* Đường nứt 2D trên Vỉ Dùng 1 Lần (fragile / burnedOut) */}
                {isFragile && (
                  <>
                    <FragileCracksSvg
                      burnedOut={isBurnedOut}
                      className="pointer-events-none absolute inset-0 z-10 w-full h-full"
                    />
                    {!isBurnedOut && (
                      <span className="pointer-events-none absolute top-0.5 right-1 z-20 px-1 rounded bg-[#E7E5E4]/95 border border-[#4A3525] text-[7.5px] font-black text-[#4A3525] leading-tight">
                        1×
                      </span>
                    )}
                  </>
                )}

                {/* Dấu ấn chìm 2D + Nhãn kèm icon mini trên Vỉ Chuyên Dụng (onlyType) */}
                {onlyType && !isBurnedOut && (
                  <>
                    <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
                      <div className="w-9 h-11 opacity-25">
                        <SkewerSvg type={onlyType} className="w-full h-full" />
                      </div>
                    </div>
                    <div className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 z-20 px-1 py-[1px] rounded-full bg-[#CCFBF1]/95 border border-[#0F766E] flex items-center gap-0.5 shadow-xs whitespace-nowrap">
                      <div className="w-3.5 h-3.5 shrink-0">
                        <PreviewSkewerSvg type={onlyType} className="w-full h-full" />
                      </div>
                      <span className="text-[6.8px] font-black text-[#115E59] leading-none">
                        CHỈ MÓN NÀY
                      </span>
                    </div>
                  </>
                )}

                {/* Làn khói trắng 2D bay lên khi vừa đặt xiên lên vỉ (350ms) */}
                {smokeGrill?.idx === gIdx && (
                  <motion.svg
                    key={smokeGrill.token}
                    viewBox="0 0 80 40"
                    initial={{ opacity: 0.85, y: 6, scale: 0.85 }}
                    animate={{ opacity: 0, y: -12, scale: 1.15 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-x-1 top-0 z-20 w-full h-9"
                  >
                    <circle cx="24" cy="24" r="9" fill="#FFFDF9" fillOpacity="0.72" />
                    <circle cx="40" cy="18" r="11" fill="#FFFDF9" fillOpacity="0.78" />
                    <circle cx="56" cy="24" r="8" fill="#FFFDF9" fillOpacity="0.68" />
                  </motion.svg>
                )}

                {/* 3 Slot cố định [0, 1, 2] giữ nguyên vị trí xiên khi kéo đi */}
                {[0, 1, 2].map((slotIdx) => {
                  const sk = grill.slots[slotIdx];
                  const isBeingDragged =
                    dragVisual &&
                    dragVisual.fromGrillIdx === gIdx &&
                    dragVisual.fromSlotIdx === slotIdx;
                  const isSelected =
                    selectedSkewer &&
                    selectedSkewer.grillIdx === gIdx &&
                    selectedSkewer.slotIdx === slotIdx;
                  const isDropSlotHighlight =
                    isHoverTarget && dragVisual?.hoverSlotIdx === slotIdx && !sk;
                  const isShaking = shakeSkewerKey === `${gIdx}_${slotIdx}`;
                  const isUrgentBomb = sk && sk.bombMoves !== null && sk.bombMoves <= 3;

                  return (
                    <div
                      key={slotIdx}
                      ref={(el) => {
                        slotRefs.current[`${gIdx}_${slotIdx}`] = el;
                      }}
                      onPointerDown={(e) => handleSkewerPointerDown(e, gIdx, slotIdx)}
                      style={{ touchAction: 'none' }}
                      className={`relative z-10 flex-1 h-full rounded-xl flex items-center justify-center transition-all touch-none ${
                        isDropSlotHighlight
                          ? 'bg-[#63C784]/35 border-2 border-dashed border-[#A7F3D0]'
                          : !sk && canReceiveSelected
                          ? 'bg-[#FFE082]/15 border border-dashed border-[#FFE082]/60 cursor-pointer'
                          : sk && !sk.mystery && !sk.sticky && !isLocked && !isClearing
                          ? 'cursor-grab active:cursor-grabbing'
                          : 'cursor-default'
                      }`}
                    >
                      {sk && (
                        <motion.div
                          key={sk.id}
                          initial={{ scale: 0.72, y: 6 }}
                          animate={
                            isShaking
                              ? { x: [-4, 4, -3, 3, 0], scale: 1 }
                              : isSelected
                              ? { scale: 1.12, y: -5 }
                              : isClearing
                              ? { scale: [1, 1.16, 0.8], opacity: [1, 1, 0.2] }
                              : { scale: 1, y: 0, x: 0 }
                          }
                          transition={
                            isShaking
                              ? { duration: 0.34 }
                              : isClearing
                              ? { duration: 0.34 }
                              : { type: 'spring', stiffness: 420, damping: 26 }
                          }
                          className={`relative w-full h-full ${
                            is3x3Grid ? 'max-h-[84px]' : 'max-h-[68px]'
                          } flex items-center justify-center pointer-events-none ${
                            isBeingDragged ? 'opacity-25 scale-90' : ''
                          } ${
                            isSelected
                              ? 'drop-shadow-[0_0_8px_rgba(255,224,130,0.95)]'
                              : ''
                          }`}
                        >
                          {sk.mystery ? (
                            <MysteryFoilSvg className="w-full h-full" />
                          ) : (
                            <SkewerSvg type={sk.type} className="w-full h-full" />
                          )}

                          {/* Sốt Keo Mật Ong 2D ôm chân que xiên (sticky) */}
                          {sk.sticky && !sk.mystery && (
                            <div className="absolute -bottom-1 inset-x-0 h-5 pointer-events-none">
                              <StickyHoneySvg className="w-full h-full" />
                            </div>
                          )}

                          {/* Vòng sáng nhỏ báo xiên đang được chọn (Tap-to-Move) */}
                          {isSelected && (
                            <span className="absolute -bottom-0.5 inset-x-1 h-1.5 rounded-full bg-[#FFE066] border border-[#4A3525]" />
                          )}

                          {/* Bom Than (bombMoves) với ngòi nổ phát tia lửa 2D */}
                          {sk.bombMoves !== null && !sk.mystery && (
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 pl-0.5 pr-1 py-[1px] rounded-full border-[1.4px] border-[#4A3525] text-[8.5px] font-black tabular-nums flex items-center gap-0.5 shadow-xs ${
                                isUrgentBomb
                                  ? 'bg-[#DC2626] text-white animate-pulse'
                                  : 'bg-[#FEE2E2] text-[#991B1B]'
                              }`}
                            >
                              <BombFuseSvg urgent={isUrgentBomb} className="w-3 h-3" />
                              {sk.bombMoves}
                            </span>
                          )}

                          {/* Huy hiệu đồng hồ hẹn giờ */}
                          {sk.timer !== null && sk.bombMoves === null && !sk.mystery && (
                            <span
                              className={`absolute -top-0.5 -right-0.5 px-1 rounded-full border border-[#4A3525] text-[8.5px] font-black tabular-nums flex items-center gap-0.5 ${
                                sk.timer <= 3
                                  ? 'bg-[#FF5A5F] text-white animate-pulse'
                                  : 'bg-[#FFE082] text-[#4A3525]'
                              }`}
                            >
                              <Clock className="w-2 h-2" />
                              {sk.timer}
                            </span>
                          )}
                        </motion.div>
                      )}
                    </div>
                  );
                })}

                {/* HIỆU ỨNG LÓE SÁNG + KHÓI NƯỚNG CHÍN 350ms KHI ĐỦ 3 XIÊN */}
                {isClearing && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: [0, 1, 0.9], scale: [0.8, 1.08, 1] }}
                    transition={{ duration: 0.32 }}
                    className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#FFE066]/45"
                  >
                    <div className="px-2 py-0.5 rounded-full bg-[#FFFDF9] border-2 border-[#4A3525] text-[10px] font-black text-[#E87A4D] flex items-center gap-0.5 shadow">
                      <Sparkles className="w-3 h-3 text-[#E87A4D]" />
                      <span>CHÍN!</span>
                    </div>
                  </motion.div>
                )}

                {/* CHƯỚNG NGẠI VẬT MỚI: Vỉ Đã Hết Than (burnedOut) */}
                {isBurnedOut && (
                  <div className="absolute inset-0 z-20 bg-[#6B7280]/70 flex items-center justify-center rounded-xl">
                    <span className="px-2 py-0.5 rounded-full bg-[#E5E7EB] border-[1.6px] border-[#4A3525] text-[9px] font-black text-[#374151]">
                      Hết than
                    </span>
                  </div>
                )}

                {/* CHƯỚNG NGẠI VẬT 1: Bếp Đóng Băng (ice) */}
                {!isBurnedOut && isIce && (
                  <div className="absolute inset-0 z-20 bg-[#AEE2FF]/78 backdrop-blur-[1px] flex flex-col items-center justify-center border-2 border-[#FFFDF9]/80 rounded-xl">
                    <Snowflake className="w-5 h-5 text-[#2E6F95]" />
                    <span className="px-1.5 rounded-full bg-[#FFFDF9] border border-[#4A3525] text-[9px] font-black text-[#4A3525] tabular-nums">
                      Băng x{grill.ice}
                    </span>
                  </div>
                )}

                {/* CHƯỚNG NGẠI VẬT 2: Bếp Xích Khóa Số (chain) */}
                {!isBurnedOut && !isIce && isChain && (
                  <div className="absolute inset-0 z-20 bg-[#4A3525]/48 flex items-center justify-center">
                    <div className="absolute inset-0 border-2 border-dashed border-[#D9D6D0]/70 rounded-xl pointer-events-none" />
                    <div className="px-2 py-0.5 rounded-full bg-[#FFE082] border-2 border-[#4A3525] text-[10px] font-black text-[#4A3525] flex items-center gap-1 shadow tabular-nums">
                      <Lock className="w-3 h-3" />
                      <span>{grill.chain}</span>
                    </div>
                  </div>
                )}

                {/* CHƯỚNG NGẠI VẬT 3: Bếp Đậy Nắp Kín (lidTarget) */}
                {!isBurnedOut && !isIce && !isChain && isLid && (
                  <div className="absolute inset-0 z-20 bg-[#C8C2B8] flex items-center justify-center gap-1 px-1.5 border-2 border-[#4A3525]/40 rounded-xl">
                    <div className="w-8 h-9 rounded-lg bg-[#FFFDF9] border-[1.6px] border-[#4A3525] p-0.5 shadow-sm shrink-0">
                      <SkewerSvg type={grill.lidTarget} className="w-full h-full" />
                    </div>
                    <span className="text-[8.5px] font-black text-[#4A3525] leading-tight">
                      Ghép 3 món này để mở
                    </span>
                  </div>
                )}
              </div>

                {/* HỘC KHAY XEM TRƯỚC 3 Ô CHIA ĐỀU TO RÕ (32px-36px, Quick Peek khi chạm) */}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isFog || nextQueueLayer.length === 0) return;
                    const token = Date.now();
                    setPeekGrill({ idx: gIdx, items: nextQueueLayer, token });
                    scheduleTimeout(() => {
                      setPeekGrill((prev) => (prev && prev.token === token ? null : prev));
                    }, 2000);
                  }}
                  className={`relative h-[32px] sm:h-[36px] rounded-b-xl rounded-t-none bg-[#FFF9F0] border-[1.8px] border-t-0 border-[#4A3525]/85 shrink-0 ${
                    !isFog && nextQueueLayer.length > 0 ? 'cursor-pointer active:bg-[#FFF0D8]' : ''
                  }`}
                >
                  {isFog ? (
                    <div className="relative w-full h-full overflow-hidden rounded-b-[10px] flex items-center justify-center">
                      <SmokeFogSvg className="absolute inset-0 w-full h-full" />
                      <span className="relative z-10 text-[8.5px] font-black text-[#374151] bg-[#FFFDF9]/85 px-2 py-0.5 rounded-full border border-[#9CA3AF]">
                        Khói mù
                      </span>
                    </div>
                  ) : nextQueueLayer.length > 0 ? (
                    <div className="grid grid-cols-3 divide-x divide-[#4A3525]/15 w-full h-full items-center">
                      {[0, 1, 2].map((qSlot) => {
                        const qItem = nextQueueLayer[qSlot];
                        return (
                          <div
                            key={qItem ? qItem.id : `empty_q_${qSlot}`}
                            className="h-full flex items-center justify-center px-0.5"
                          >
                            {qItem && (
                              <div className="w-[26px] h-[26px] sm:w-[30px] sm:h-[30px] flex items-center justify-center">
                                <PreviewSkewerSvg
                                  type={qItem.type}
                                  mystery={Boolean(qItem.mystery)}
                                  className="w-full h-full"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-[8px] font-bold text-[#7D6352]/40">Trống lượt</span>
                    </div>
                  )}

                  {/* Viên thuốc báo số lớp dự bị (+1, +2) gắn nổi góc phải dưới */}
                  {!isFog && grill.queue.length > 1 && (
                    <span className="pointer-events-none absolute -right-1 -bottom-1.5 z-10 px-1.5 py-[1px] rounded-full bg-[#4A3525] text-[#FFF8F0] border border-[#FFFDF9] text-[8.5px] font-black leading-none tabular-nums shadow-xs">
                      +{grill.queue.length - 1}
                    </span>
                  )}
                </div>
              </motion.div>
            </React.Fragment>
          );
        })}
      </main>

      {/* ================================================================= */}
      {/* TẦNG 3: 4 NÚT TRỢ GIÚP TIÊU HAO THẬT TỪ KHO + NÚT CỬA HÀNG       */}
      {/* ================================================================= */}
      <footer className="grid grid-cols-4 gap-1.5 pt-1 shrink-0">
        {[
          {
            id: 'spatula',
            label: 'Xẻng Xúc',
            count: progress.boosters?.spatula || 0,
            bg: 'bg-[#FFE082]',
            onClick: useSpatulaBooster
          },
          {
            id: 'shuffle',
            label: 'Đảo Xiên',
            count: progress.boosters?.shuffle || 0,
            bg: 'bg-[#FF9B71]',
            onClick: useShuffleBooster
          },
          {
            id: 'pack',
            label: 'Dọn Chỗ',
            count: progress.boosters?.pack || 0,
            bg: 'bg-[#FFB7C5]',
            onClick: usePackBooster
          },
          {
            id: 'undo',
            label: 'Hoàn Tác',
            count: progress.boosters?.undo || 0,
            bg: 'bg-[#88C9A1]',
            onClick: useUndoBooster,
            extraDisabled: state.history.length === 0 && (progress.boosters?.undo || 0) > 0
          }
        ].map((b) => {
          const isZero = b.count <= 0;
          const isBlocked =
            state.status !== 'playing' || Boolean(b.extraDisabled) || (bossCapReached && !isZero);
          return (
            <button
              key={b.id}
              type="button"
              disabled={state.status !== 'playing' || Boolean(b.extraDisabled)}
              onClick={b.onClick}
              className={`tactile-btn relative py-1.5 px-1 rounded-2xl border-[2px] border-[#4A3525] flex flex-col items-center justify-center gap-0.5 ${
                isBlocked
                  ? 'bg-[#E6DCCF] opacity-55 cursor-not-allowed'
                  : isZero
                  ? 'bg-[#FFFDF9] opacity-90'
                  : b.bg
              }`}
            >
              <BoosterIconSvg kind={b.id} className="w-5 h-5" />
              <span className="text-[9.5px] font-black text-[#4A3525] leading-none">
                {b.label}
              </span>
              <span
                className={`absolute -top-1.5 -right-1 px-1.5 py-0.2 rounded-full text-[9px] font-black tabular-nums border border-[#4A3525] ${
                  isZero
                    ? 'bg-[#FF9B71] text-[#4A3525]'
                    : 'bg-[#4A3525] text-[#FFF8F0]'
                }`}
              >
                {isZero ? '+' : b.count}
              </span>
            </button>
          );
        })}
      </footer>

      {/* ================================================================= */}
      {/* GHOST SKEWER NỔI BÁM SÁT NGÓN TAY KHI KÉO (NÂNG LÊN 20PX + SCALE)  */}
      {/* ================================================================= */}
      {dragVisual && (
        <div
          style={{
            left: dragVisual.curX,
            top: dragVisual.curY - 22,
            transform: 'translate(-50%, -50%) scale(1.18)'
          }}
          className="fixed pointer-events-none z-[95] w-14 h-20 flex items-center justify-center drop-shadow-[0_10px_14px_rgba(74,53,37,0.42)]"
        >
          <SkewerSvg type={dragVisual.skewer.type} className="w-full h-full" />
        </div>
      )}

      {/* MODAL HƯỚNG DẪN 2D VECTOR (?) — ĐẦY ĐỦ CƠ CHẾ PHASE 1 & PHASE 2 */}
      {showHelp && (
        <div
          className="absolute inset-0 z-50 bg-[#4A3525]/50 backdrop-blur-xs flex items-center justify-center p-3"
          onClick={() => setShowHelp(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] max-h-[84dvh] bg-[#FFF8F0] rounded-[28px] border-[2.5px] border-[#4A3525] p-3.5 flex flex-col gap-2 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between shrink-0">
              <h3 className="text-sm font-black text-[#4A3525]">
                Cẩm Nang Bếp Nướng {petName}
              </h3>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="w-7 h-7 rounded-full bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              style={{ overscrollBehavior: 'contain' }}
              className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1 text-[10.5px] font-bold text-[#4A3525] leading-snug"
            >
              <div className="p-2 rounded-2xl bg-[#FFFDF9] border-[1.6px] border-[#4A3525]">
                <strong>Luật cơ bản:</strong> Kéo thả (hoặc chạm 2 lần) để xếp đủ <strong>3 xiên giống nhau vào cùng 1 vỉ</strong>. Ghép đúng 4 Khay Đơn phía trên nhận thêm điểm!
              </div>

              <div className="p-2 rounded-2xl bg-[#E0F2FE] border-[1.6px] border-[#0284C7] flex items-center gap-2">
                <BlazeFlameSvg active className="w-5 h-5 shrink-0" />
                <div>
                  <strong>Thanh Lửa Xanh (4 nấc):</strong> Ghép liên tiếp trong 5s để bật Lửa Xanh <strong>7s</strong>: dừng đồng hồ, tự xé toàn bộ Giấy Bạc ?, tan hết Khói Mù &amp; x2 điểm!
                </div>
              </div>

              <div className="p-2 rounded-2xl bg-[#FEF9C3] border-[1.6px] border-[#D97706] flex items-center gap-2">
                <VipCrownSvg className="w-5 h-5 shrink-0" />
                <div>
                  <strong>Đơn Khách VIP (25s):</strong> Giao kịp nhận ngay <strong>+30s</strong> (+3 lượt Boss) &amp; phá 1 khóa; để hết giờ khách giận đóng băng phạt 1 vỉ!
                </div>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                {[
                  {
                    icon: <StickyHoneySvg className="w-6 h-4" />,
                    title: 'Sốt Keo Mật Ong',
                    desc: 'Ghim chặt xiên không kéo đi được — hãy kéo 2 xiên giống tới ghép tại chỗ.'
                  },
                  {
                    icon: <BombFuseSvg urgent className="w-5 h-5" />,
                    title: 'Bom Than Đếm Lượt',
                    desc: 'Giảm 1 mỗi lượt kéo. Chạm 0 sẽ cháy thua màn — gỡ kịp thưởng +30đ!'
                  },
                  {
                    icon: <span className="px-1 rounded bg-[#E7E5E4] border border-[#4A3525] text-[9px] font-black">1×</span>,
                    title: 'Vỉ Dùng 1 Lần',
                    desc: 'Ghép xong 1 bộ 3 (khi hết khay chờ) vỉ sẽ tắt than đóng xám vĩnh viễn.'
                  },
                  {
                    icon: <span className="px-1 rounded bg-[#CCFBF1] border border-[#0F766E] text-[8px] font-black text-[#115E59]">CHỈ</span>,
                    title: 'Vỉ Chuyên Dụng',
                    desc: 'Chỉ nhận đúng loại xiên khắc chìm; ghép xong bộ 3 sẽ mở thành vỉ thường.'
                  },
                  {
                    icon: <SmokeFogSvg className="w-6 h-4" />,
                    title: 'Làn Khói Mù',
                    desc: 'Che Khay Xem Trước — ghép 3 ở bất kỳ vỉ kề cạnh trực tiếp sẽ thổi tan khói!'
                  },
                  {
                    icon: <div className="px-1 py-0.5 rounded bg-[#334155]"><ConveyorArrowSvg className="w-3.5 h-2.5" /></div>,
                    title: 'Hàng Băng Chuyền',
                    desc: 'Sau mỗi 2 lượt kéo hợp lệ, cả 3 vỉ trên ray tự trượt vòng sang trái 1 ô.'
                  },
                  {
                    icon: <Snowflake className="w-4 h-4 text-[#2E6F95]" />,
                    title: 'Băng / Xích / Nắp / Giấy Bạc ?',
                    desc: 'Ghép 3 để phá Băng, giảm Xích, bật Nắp; kéo xiên khác rời vỉ để xé Giấy Bạc.'
                  }
                ].map((item) => (
                  <div
                    key={item.title}
                    className="px-2 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#4A3525]/50 flex items-center gap-2"
                  >
                    <div className="w-7 flex items-center justify-center shrink-0">{item.icon}</div>
                    <div>
                      <span className="font-black">{item.title}:</span> {item.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="tactile-btn w-full py-2 rounded-2xl bg-[#FF9B71] border-2 border-[#4A3525] text-[#4A3525] font-black text-xs shrink-0"
            >
              Đã Hiểu, Nướng Thôi!
            </button>
          </div>
        </div>
      )}

      {/* MÀN HÌNH THẮNG / THUA (HẾT GIỜ / HẾT LƯỢT / HẾT CHỖ + TIẾP LỬA) */}
      {(state.status === 'won' || state.status === 'lost') && (
        <div className="absolute inset-0 z-50 bg-[#4A3525]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-[#FFF8F0] rounded-[30px] border-[2.5px] border-[#4A3525] p-4 text-center space-y-2.5 shadow-2xl">
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-[1.6px] border-[#4A3525] text-[11px] font-black ${
                state.status === 'won'
                  ? 'bg-[#88C9A1] text-[#4A3525]'
                  : isBoss
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#FFB7C5] text-[#4A3525]'
              }`}
            >
              {isBoss && <BossSkullSvg className="w-3.5 h-3.5" />}
              <span>
                {state.status === 'won'
                  ? state.passedPartnerLevel
                    ? `Vượt mặt ${partnerName}!`
                    : `Hoàn thành Màn ${state.level}!`
                  : state.loseReason === 'bomb'
                  ? 'Xiên Bom Than cháy rồi!'
                  : state.loseReason === 'time'
                  ? 'Hết giờ nướng rồi!'
                  : state.loseReason === 'moves'
                  ? 'Hết lượt kéo Màn Boss!'
                  : 'Hết chỗ trên bếp rồi!'}
              </span>
            </span>

            {/* 3 Sao Đánh Giá Khi Thắng */}
            {state.status === 'won' && (
              <div className="flex items-center justify-center gap-1.5">
                {[1, 2, 3].map((idx) => (
                  <Star
                    key={idx}
                    className={`w-7 h-7 ${
                      idx <= (state.stars || 1)
                        ? 'text-[#F59E0B] fill-[#FBBF24] drop-shadow-sm'
                        : 'text-[#D8CFC5]'
                    }`}
                  />
                ))}
              </div>
            )}

            <h3 className="text-lg font-black text-[#4A3525]">
              {state.status === 'won'
                ? `Đầu bếp ${playerName} đỉnh quá!`
                : state.loseReason === 'bomb'
                ? 'Bom Than quá lửa — cứu kịp chứ?'
                : state.loseReason === 'time'
                ? 'Than tắt mất rồi — tiếp lửa chứ?'
                : state.loseReason === 'moves'
                ? 'Thiếu vài bước nữa thôi!'
                : 'Tất cả vỉ nướng đều đã kín!'}
            </h3>

            <div className="grid grid-cols-3 gap-1.5 bg-[#FFFDF9] p-2.5 rounded-2xl border-2 border-[#4A3525]">
              <div>
                <div className="text-[9.5px] font-bold text-[#7D6352]">Điểm số</div>
                <div className="text-sm font-black text-[#4A3525] tabular-nums">
                  {state.score}
                </div>
              </div>
              <div>
                <div className="text-[9.5px] font-bold text-[#7D6352]">Điểm Bếp</div>
                <div className="text-sm font-black text-[#D97706] tabular-nums flex items-center justify-center gap-0.5">
                  <GrillCoinSvg className="w-3.5 h-3.5" />
                  +{state.status === 'won' ? state.earnedGrillCoins : 0}
                </div>
              </div>
              <div>
                <div className="text-[9.5px] font-bold text-[#7D6352]">Xu Nhà</div>
                <div className="text-sm font-black text-[#E87A4D] tabular-nums">
                  +{state.status === 'won' ? state.earnedCoins : 0}
                </div>
              </div>
            </div>

            {/* Rương Mốc 5 Màn / 10 Màn Boss */}
            {state.status === 'won' && state.milestoneReward && (
              <div className="p-2 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525] flex items-center gap-2 text-left">
                <MilestoneChestSvg className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10.5px] font-black text-[#92400E]">
                    Mở Rương Mốc Màn {state.milestoneReward.level}!
                  </div>
                  <div className="text-[9.5px] font-bold text-[#4A3525] leading-snug">
                    +{state.milestoneReward.bonusRoomCoins} Xu Nhà &{' '}
                    {state.milestoneReward.boosters.map((b) => BOOSTER_NAMES[b] || b).join(', ')}
                  </div>
                </div>
              </div>
            )}

            {state.status === 'won' && (
              <p className="text-[10.5px] font-bold text-[#7D6352]">
                +12 Vui vẻ • -6 Năng lượng
                {!state.usedAnyBooster ? ' • +5 Xu thưởng không dùng Trợ giúp!' : ''}
              </p>
            )}

            {/* Nút Tiếp Lửa 1 lần duy nhất (40 Điểm Bếp -> +30s / +8 lượt) */}
            {canReviveTimeOrMoves && (
              <button
                type="button"
                disabled={(progress.grillCoins || 0) < REVIVE_GRILL_COINS_COST}
                onClick={handleRevive}
                className={`tactile-btn w-full py-2.5 rounded-2xl border-2 border-[#4A3525] font-black text-xs flex items-center justify-center gap-1.5 ${
                  (progress.grillCoins || 0) >= REVIVE_GRILL_COINS_COST
                    ? 'bg-[#88C9A1] text-[#4A3525]'
                    : 'bg-[#E6DCCF] text-[#7D6352] opacity-70 cursor-not-allowed'
                }`}
              >
                <GrillCoinSvg className="w-4 h-4" />
                <span>
                  {state.loseReason === 'bomb'
                    ? `Tiếp Lửa (${REVIVE_GRILL_COINS_COST} Điểm Bếp): +5 lượt Bom`
                    : `Tiếp Lửa (${REVIVE_GRILL_COINS_COST} Điểm Bếp): +90s${
                        state.maxMoves ? ' & +10 lượt' : ''
                      }`}
                </span>
              </button>
            )}

            {/* Nút dùng Booster cứu nguy ngay khi bàn đầy kín */}
            {state.status === 'lost' &&
              (canRescueWithPack || canRescueWithSpatula || canRescueWithUndo) && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="text-[10px] font-extrabold text-[#5EA87A]">
                    Cứu nguy mở thêm chỗ trống ngay:
                  </div>
                  <div className="flex gap-1.5">
                    {canRescueWithPack && (
                      <button
                        type="button"
                        onClick={usePackBooster}
                        className="tactile-btn flex-1 py-2 rounded-2xl bg-[#FFB7C5] border-2 border-[#4A3525] text-[#4A3525] font-black text-[10.5px]"
                      >
                        Dọn Chỗ ({progress.boosters?.pack || 0})
                      </button>
                    )}
                    {canRescueWithSpatula && (
                      <button
                        type="button"
                        onClick={useSpatulaBooster}
                        className="tactile-btn flex-1 py-2 rounded-2xl bg-[#FFE082] border-2 border-[#4A3525] text-[#4A3525] font-black text-[10.5px]"
                      >
                        Xẻng Xúc ({progress.boosters?.spatula || 0})
                      </button>
                    )}
                    {canRescueWithUndo && (
                      <button
                        type="button"
                        onClick={useUndoBooster}
                        className="tactile-btn flex-1 py-2 rounded-2xl bg-[#88C9A1] border-2 border-[#4A3525] text-[#4A3525] font-black text-[10.5px]"
                      >
                        Hoàn Tác ({progress.boosters?.undo || 0})
                      </button>
                    )}
                  </div>
                </div>
              )}

            <div className="flex gap-2 pt-1">
              {state.status === 'won' ? (
                state.level < MAX_GRILL_LEVEL ? (
                  <button
                    type="button"
                    onClick={() => startLevel(state.level + 1)}
                    className="tactile-btn flex-1 py-2.5 rounded-2xl bg-[#FF9B71] border-2 border-[#4A3525] text-[#4A3525] font-black text-xs flex items-center justify-center gap-1.5"
                  >
                    <span>Chơi Màn {state.level + 1}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMapInitialTab('map');
                      setMapOpen(true);
                    }}
                    className="tactile-btn flex-1 py-2.5 rounded-2xl bg-[#FFE082] border-2 border-[#4A3525] text-[#4A3525] font-black text-xs flex items-center justify-center gap-1.5"
                  >
                    <Map className="w-4 h-4" />
                    <span>Bản Đồ 100 Màn</span>
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => startLevel(state.isShowcase ? 'phase2' : state.level)}
                  className="tactile-btn flex-1 py-2.5 rounded-2xl bg-[#FFE082] border-2 border-[#4A3525] text-[#4A3525] font-black text-xs flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{state.isShowcase ? 'Chơi Lại Showcase' : `Chơi Lại Màn ${state.level}`}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onExit}
                className="tactile-btn px-3.5 py-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] text-[#4A3525] font-black text-xs flex items-center justify-center gap-1"
              >
                <Home className="w-4 h-4" />
                <span>Về Nhà</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BẢN ĐỒ 5 PHỐ NƯỚNG (100 MÀN) & CỬA HÀNG DỤNG CỤ */}
      <GrillMapModal
        open={mapOpen}
        initialTab={mapInitialTab}
        currentLevel={state.level}
        progress={progress}
        onSelectLevel={(lv) => startLevel(lv)}
        onBuyBooster={handleBuyBooster}
        onClose={() => setMapOpen(false)}
      />
      </div>
    </div>
  );
}
