import React, { useEffect, useRef, useState, useCallback } from 'react';
import { getSmartCanvasDpr, subscribePerfMode, getPerfProfile } from '../../utils/tabletPerfUtils';
import { createPortal } from 'react-dom';
import {
  RUNNER_ZONES,
  RUNNER_BOARDS,
  RUNNER_UPGRADES,
  WEEKLY_RELAY_MILESTONES,
  MOCHI_LETTERS,
  MAX_SCORE_MULTIPLIER,
  REVIVE_FISH_COST,
  BOARD_DURATION_SEC,
  BOARD_COOLDOWN_SEC,
  MAX_DAILY_BOSS_CROSS_BAGS,
  getVnDateKey,
  getVnWeekKey,
  getRunnerPreviewParam,
  getZoneForDistance,
  getBoardById,
  getUpgradeDuration,
  getUpgradeCost,
  getActiveMissionsForSet,
  normalizeRunnerProgress
} from './runner/runnerConfig';
import {
  createSeededRunnerRng,
  acquirePoolSlot,
  spawnObstacle,
  spawnTrackWave
} from './runner/runnerTrackGen';
import { projectPoint, renderRunnerFrame, TRUCK_ROOF_Y } from './runner/runnerRenderer2D';
import {
  GoldenFishSvg,
  ZapIconSvg,
  BoardSvg,
  RunnerUpgradeIconSvg,
  DailyTrophySvg
} from './runner/runnerAssets2D';
import RunnerHubModal from './runner/RunnerHubModal';
import { soundEngine } from '../../services/soundEngine';
import { useViewportMode } from '../../hooks/useViewportMode';

const playSound = (name, opts) => soundEngine.play(name, opts);

function createInitialWorld() {
  const obstacles = Array.from({ length: 32 }, () => ({
    active: false,
    kind: 'low_barrier',
    lane: 1,
    laneFloat: 1,
    z: 1,
    lengthZ: 0.06,
    hasRamp: false,
    rampLen: 0,
    isTrain: false,
    speedFactor: 1,
    rollDir: 0,
    nearMissAwarded: false,
    smashed: false,
    warnTimer: 0,
    color: '#FF9B71'
  }));
  const items = Array.from({ length: 64 }, () => ({
    active: false,
    kind: 'fish',
    lane: 1,
    laneFloat: 1,
    z: 1,
    y: 0,
    letter: '',
    collected: false
  }));
  const particles = Array.from({ length: 48 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 4,
    color: '#FACC15',
    life: 0,
    maxLife: 0.5
  }));
  const floaters = Array.from({ length: 16 }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -45,
    text: '',
    color: '#FEF08A',
    life: 0,
    maxLife: 0.9
  }));
  const scenery = Array.from({ length: 12 }, (_, i) => ({
    side: i % 2 === 0 ? -1 : 1,
    z: (i / 12) * 1.45,
    variant: i,
    hasHouse: i % 4 < 2
  }));

  return {
    mode: 'free', // 'free' | 'daily'
    running: false,
    pausedForRevive: false,
    revivedOnce: false,
    distance: 0,
    score: 0,
    fishCollected: 0,
    baseSpeed: 21,
    speed: 21,
    roadOffset: 0,
    zoneIdx: 0,
    waveTimer: 0.6,

    // Tôm Physics
    lane: 1,
    prevLane: 1,
    laneSwitchAt: 0,
    lastNearMissAt: 0,
    laneFloat: 1,
    y: 0,
    groundY: 0,
    vy: 0,
    onRoofTimer: 0,
    rollTimer: 0,
    fastDropping: false,
    slipTimer: 0,
    invulnTimer: 0,
    dustTimer: 0,

    // Input Buffer (120ms)
    bufferedAction: null,
    bufferedUntil: 0,

    // Power-ups & Hoverboard
    equippedBoard: 'board_wood',
    boardTimer: 0,
    boardCooldown: 0,
    magnetTimer: 0,
    springTimer: 0,
    jetpackTimer: 0,
    doubleScoreTimer: 0,

    // Zoomies & Coin Streak
    zoomiesPct: 0,
    zoomiesTimer: 0,
    coinCombo: 0,
    coinComboTimer: 0,
    noCoinDist: 0,
    bestNoCoinRun: 0,

    // FX
    shakeTime: 0,
    shakeIntensity: 0,
    shockwaveTimer: 0,
    biomeGate: { active: false, z: 1.1, label: '' },
    zoneBannerTimer: 0,
    zoneBannerText: '',

    // Zone 4 Crosswind
    windCooldown: 9,
    windWarnTimer: 0,
    windDir: 1,
    windCountered: false,

    // Boss Trộm Gấu Trúc
    nextBossDist: 1000,
    boss: {
      active: false,
      hp: 3,
      maxHp: 3,
      timer: 0,
      lane: 1,
      laneFloat: 1,
      moveTimer: 1.2,
      throwTimer: 1.6,
      hitFlash: 0,
      projectile: { active: false, t: 0, startLane: 1 }
    },
    smokeLane: -1,
    smokeLaneTimer: 0,

    // Partner Ghost & Ribbon Gate
    partnerGhost: { active: false, name: 'Đối Tác', distance: 0, speed: 22, laneFloat: 1 },
    partnerRibbon: { active: false, name: 'Đối Tác', distance: 0, passed: false },

    // Daily M-O-C-H-I
    nextLetterDist: 150,
    lettersRun: [],
    dailyPreviewEarly: false,

    // Run Stats (for missions & summary)
    nearMissCount: 0,
    cratesSmashed: 0,
    fastDrops: 0,
    boardsUsed: 0,
    bossDefeated: 0,
    passedPartnerRibbon: false,

    // Object Pools
    obstacles,
    items,
    particles,
    floaters,
    scenery,
    rng: Math.random
  };
}

export default function SubwayRunGame({
  runnerData,
  legacySubwayData,
  playerRole = 'player1',
  myName = 'Chủ 1',
  partnerName = 'Chủ 2',
  onSaveRunnerProgress,
  onGrantRunnerCrossReward,
  onExit
}) {
  const { isTablet, isTabletLandscape } = useViewportMode();
  const previewParam = getRunnerPreviewParam();

  const [progress, setProgress] = useState(() => {
    const norm = normalizeRunnerProgress(runnerData, legacySubwayData, playerRole);
    if (previewParam === 'shop' && norm.fishCoins < 2500) {
      return { ...norm, fishCoins: 2500 };
    }
    return norm;
  });

  // Đồng bộ nếu Firebase cập nhật từ phía đối tác
  useEffect(() => {
    if (!runnerData && !legacySubwayData) return;
    setProgress((prev) => {
      const norm = normalizeRunnerProgress(runnerData, legacySubwayData, playerRole);
      if (previewParam === 'shop' && norm.fishCoins < 2500) {
        return { ...norm, fishCoins: Math.max(prev.fishCoins, 2500) };
      }
      return norm;
    });
  }, [runnerData, legacySubwayData, playerRole, previewParam]);

  const progressRef = useRef(progress);
  progressRef.current = progress;

  const [phase, setPhase] = useState('hub'); // 'hub' | 'playing' | 'revive' | 'gameover'
  const [reviveCountdown, setReviveCountdown] = useState(3);
  const [runSummary, setRunSummary] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const [hud, setHud] = useState({
    score: 0,
    distance: 0,
    fish: 0,
    mult: 1,
    zoneName: RUNNER_ZONES[0].name,
    zoneBanner: '',
    zoomiesPct: 0,
    zoomiesActive: false,
    boardTimer: 0,
    boardCooldown: 0,
    magnetTimer: 0,
    springTimer: 0,
    jetpackTimer: 0,
    doubleScoreTimer: 0,
    bossActive: false,
    bossHp: 3,
    bossTimer: 0,
    mode: 'free',
    lettersCollected: []
  });

  const canvasRef = useRef(null);
  const worldRef = useRef(createInitialWorld());
  const touchStartRef = useRef(null);
  const lastTapRef = useRef(0);
  const previewBootedRef = useRef(false);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? '' : cur));
    }, 2600);
  }, []);

  const persistProgress = useCallback(
    (nextProg, extraLegacyBest = null) => {
      setProgress(nextProg);
      progressRef.current = nextProg;
      if (typeof onSaveRunnerProgress === 'function') {
        onSaveRunnerProgress(nextProg, extraLegacyBest);
      }
    },
    [onSaveRunnerProgress]
  );

  // Helper spawn pooled particles & floaters (0 GC)
  const emitParticles = useCallback((x, y, color, count = 10) => {
    const w = worldRef.current;
    for (let i = 0; i < count; i++) {
      const pt = acquirePoolSlot(w.particles);
      if (!pt) break;
      const angle = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      pt.x = x;
      pt.y = y;
      pt.vx = Math.cos(angle) * spd;
      pt.vy = Math.sin(angle) * spd - 45;
      pt.size = 2.5 + Math.random() * 4;
      pt.color = color;
      pt.maxLife = 0.35 + Math.random() * 0.35;
      pt.life = pt.maxLife;
    }
  }, []);

  const emitFloater = useCallback((x, y, text, color = '#FEF08A') => {
    const w = worldRef.current;
    // Giữ tối đa 2 chữ nổi gần nhất và tự dịch y cách nhau >= 24px (không bao giờ đè chữ!)
    let activeCount = 0;
    let oldestIdx = -1;
    let oldestLife = Infinity;
    let adjustedY = y;

    for (let i = 0; i < w.floaters.length; i++) {
      const f = w.floaters[i];
      if (!f.active) continue;
      activeCount++;
      if (f.life < oldestLife) {
        oldestLife = f.life;
        oldestIdx = i;
      }
      if (Math.abs(f.y - adjustedY) < 26) {
        adjustedY = f.y - 26;
      }
    }
    if (activeCount >= 2 && oldestIdx >= 0) {
      w.floaters[oldestIdx].active = false;
    }

    const fl = acquirePoolSlot(w.floaters);
    if (!fl) return;
    fl.x = x;
    fl.y = Math.max(92, adjustedY);
    fl.vy = -44;
    fl.text = text;
    fl.color = color;
    fl.maxLife = 0.85;
    fl.life = 0.85;
  }, []);

  const triggerShockwave = useCallback(
    (w, clearDistZ = 0.78, scoreBonusPerObj = 0) => {
      w.shockwaveTimer = 0.45;
      w.shakeTime = 0.16;
      w.shakeIntensity = 7;
      let cleared = 0;
      for (let i = 0; i < w.obstacles.length; i++) {
        const ob = w.obstacles[i];
        if (ob.active && ob.z < clearDistZ && ob.z > -0.15) {
          ob.active = false;
          cleared++;
        }
      }
      if (cleared > 0 && scoreBonusPerObj > 0) {
        w.score += cleared * scoreBonusPerObj;
      }
    },
    []
  );

  // =========================================================================
  // KHỞI ĐỘNG 1 VÁN CHẠY (TỰ DO HOẶC ĐỀ THI NGÀY)
  // =========================================================================
  const startRun = useCallback(
    (mode = 'free', previewOpts = null) => {
      const prog = progressRef.current;
      const w = worldRef.current;

      // Reset Object Pools (0 GC)
      for (let i = 0; i < w.obstacles.length; i++) w.obstacles[i].active = false;
      for (let i = 0; i < w.items.length; i++) w.items[i].active = false;
      for (let i = 0; i < w.particles.length; i++) w.particles[i].active = false;
      for (let i = 0; i < w.floaters.length; i++) w.floaters[i].active = false;
      for (let i = 0; i < w.scenery.length; i++) {
        w.scenery[i].z = (i / w.scenery.length) * 1.45;
      }

      const todayKey = getVnDateKey();
      const dailyToday = prog.daily?.[todayKey] || { lettersCollected: [] };
      const partnerRole = playerRole === 'player1' ? 'player2' : 'player1';
      const partnerRec = prog.records?.[partnerRole] || { bestDistance: 0, avgSpeed: 22 };

      w.mode = mode;
      w.running = true;
      w.pausedForRevive = false;
      w.revivedOnce = false;
      w.distance = previewOpts?.startDistance || 0;
      w.score = previewOpts?.startDistance ? Math.floor(previewOpts.startDistance * 12) : 0;
      w.fishCollected = 0;
      w.baseSpeed = previewOpts?.startDistance >= 900 ? 29 : 21;
      w.speed = w.baseSpeed;
      w.roadOffset = 0;
      w.zoneIdx = getZoneForDistance(w.distance).index;
      w.waveTimer = 0.45;

      w.lane = 1;
      w.prevLane = 1;
      w.laneSwitchAt = 0;
      w.lastNearMissAt = 0;
      w.laneFloat = 1;
      w.y = 0;
      w.groundY = 0;
      w.vy = 0;
      w.onRoofTimer = 0;
      w.rollTimer = 0;
      w.fastDropping = false;
      w.slipTimer = 0;
      w.invulnTimer = 0.6;
      w.dustTimer = 0;
      w.bufferedAction = null;
      w.bufferedUntil = 0;

      w.equippedBoard = prog.equippedBoard || 'board_wood';
      w.boardTimer = 0;
      w.boardCooldown = 0;
      w.magnetTimer = 0;
      w.springTimer = 0;
      w.jetpackTimer = 0;
      w.doubleScoreTimer = 0;

      w.zoomiesPct = previewOpts?.zoomiesPct ?? 0;
      w.zoomiesTimer = 0;
      w.coinCombo = 0;
      w.coinComboTimer = 0;
      w.noCoinDist = 0;
      w.bestNoCoinRun = 0;

      w.shakeTime = 0;
      w.shakeIntensity = 0;
      w.shockwaveTimer = 0;
      w.biomeGate.active = false;
      w.zoneBannerTimer = 2.0;
      w.zoneBannerText =
        mode === 'daily'
          ? `ĐỀ THI NGÀY • ${todayKey}`
          : RUNNER_ZONES[w.zoneIdx].name;

      w.windCooldown = 8;
      w.windWarnTimer = 0;
      w.windDir = 1;
      w.windCountered = false;

      w.nextBossDist = previewOpts?.bossAtDist || 1000;
      w.boss.active = false;
      w.boss.hp = 3;
      w.boss.timer = 0;
      w.boss.projectile.active = false;
      w.smokeLane = -1;
      w.smokeLaneTimer = 0;

      // Partner Ghost & Ribbon Gate
      const ribbonDist =
        previewOpts?.partnerRibbonDist || Math.floor(partnerRec.bestDistance || 0);
      if (ribbonDist >= 80) {
        w.partnerGhost.active = true;
        w.partnerGhost.name = partnerName || partnerRec.name || 'Đối Tác';
        w.partnerGhost.distance = Math.max(25, w.distance + 18);
        w.partnerGhost.speed = Math.max(19, Math.min(30, partnerRec.avgSpeed || 22));
        w.partnerGhost.laneFloat = 0;

        w.partnerRibbon.active = true;
        w.partnerRibbon.name = partnerName || partnerRec.name || 'Đối Tác';
        w.partnerRibbon.distance = ribbonDist;
        w.partnerRibbon.passed = false;
      } else {
        w.partnerGhost.active = false;
        w.partnerRibbon.active = false;
      }

      // Daily Seed PRNG & thứ tự M-O-C-H-I chuẩn từ trái sang phải
      w.dailyPreviewEarly = Boolean(previewOpts?.dailyPreviewEarly);
      w.rng =
        mode === 'daily'
          ? createSeededRunnerRng(`mochi-daily-${todayKey}`)
          : Math.random;
      w.lettersRun = Array.isArray(dailyToday.lettersCollected)
        ? [...dailyToday.lettersCollected]
        : [];
      w.nextLetterDist = w.dailyPreviewEarly ? 40 : 150;

      // Trong chế độ kiểm thử ?runnerPreview=daily: đặt sẵn 1 xe buýt có dốc vàng ở làn giữa + Nam Châm 2D để kiểm tra vật lý leo dốc ngay lập tức!
      if (w.dailyPreviewEarly) {
        spawnObstacle(w.obstacles, {
          kind: 'tall_truck',
          lane: 1,
          z: 0.68,
          lengthZ: 0.22,
          hasRamp: true,
          rampLen: 0.14,
          color: '#60A5FA'
        });
        const rItems = [
          { z: 0.58, y: 0.36 },
          { z: 0.635, y: 0.88 },
          { z: 0.72, y: TRUCK_ROOF_Y + 0.08 },
          { z: 0.78, y: TRUCK_ROOF_Y + 0.08 },
          { z: 0.84, y: TRUCK_ROOF_Y + 0.08 }
        ];
        for (let ri = 0; ri < rItems.length; ri++) {
          const it = acquirePoolSlot(w.items);
          if (it) {
            it.kind = 'fish';
            it.lane = 1;
            it.laneFloat = 1;
            it.z = rItems[ri].z;
            it.y = rItems[ri].y;
            it.letter = '';
            it.collected = false;
          }
        }
        const mag = acquirePoolSlot(w.items);
        if (mag) {
          mag.kind = 'magnet';
          mag.lane = 0;
          mag.laneFloat = 0;
          mag.z = 0.55;
          mag.y = 0.22;
          mag.letter = '';
          mag.collected = false;
        }
      }

      w.nearMissCount = 0;
      w.cratesSmashed = 0;
      w.fastDrops = 0;
      w.boardsUsed = 0;
      w.bossDefeated = 0;
      w.passedPartnerRibbon = false;

      setRunSummary(null);
      setPhase('playing');
      playSound('btnTap');
    },
    [playerRole, partnerName]
  );

  // Tự động mở chế độ Preview theo URL (?runnerPreview=boss|daily|shop)
  useEffect(() => {
    if (previewBootedRef.current || !previewParam) return;
    previewBootedRef.current = true;
    if (previewParam === 'boss') {
      startRun('free', { startDistance: 970, bossAtDist: 1000, zoomiesPct: 86 });
    } else if (previewParam === 'daily') {
      startRun('daily', { partnerRibbonDist: 180, dailyPreviewEarly: true });
    } else if (previewParam === 'shop') {
      setPhase('hub');
    }
  }, [previewParam, startRun]);

  // =========================================================================
  // KẾT THÚC VÁN CHẠY — CẬP NHẬT NHIỆM VỤ, KỶ LỤC, DAILY, WEEKLY RELAY
  // =========================================================================
  const finalizeRun = useCallback(() => {
    const w = worldRef.current;
    w.running = false;
    w.pausedForRevive = false;

    const prog = progressRef.current;
    const todayKey = getVnDateKey();
    const weekKey = getVnWeekKey();
    const distInt = Math.floor(w.distance);
    const scoreInt = Math.floor(w.score);
    const fishGain = Math.floor(w.fishCollected);

    let nextFish = prog.fishCoins + fishGain;
    let nextMult = prog.scoreMultiplier;
    let nextSetIdx = prog.missionSetIdx;
    const nextMissionProg = { ...(prog.missionProgress || {}) };
    let missionSetCleared = false;

    // Cập nhật tiến độ 3 nhiệm vụ kỹ năng đang hoạt động
    const activeMissions = getActiveMissionsForSet(nextSetIdx);
    const runStatMap = {
      nearMiss: w.nearMissCount,
      cratesSmashed: w.cratesSmashed,
      fastDrops: w.fastDrops,
      fishCollected: fishGain,
      distance: distInt,
      boardsUsed: w.boardsUsed,
      bossDefeated: w.bossDefeated,
      bestNoCoinRun: Math.floor(w.bestNoCoinRun)
    };

    let allDone = true;
    for (let i = 0; i < activeMissions.length; i++) {
      const m = activeMissions[i];
      const delta = runStatMap[m.statKey] || 0;
      const prevVal = nextMissionProg[m.key] || 0;
      const updated = m.singleRun ? Math.max(prevVal, delta) : prevVal + delta;
      nextMissionProg[m.key] = Math.min(m.target, updated);
      if (nextMissionProg[m.key] < m.target) allDone = false;
    }

    if (allDone && nextMult < MAX_SCORE_MULTIPLIER) {
      nextMult = Math.min(MAX_SCORE_MULTIPLIER, nextMult + 1);
      nextSetIdx += 1;
      nextFish += 120;
      missionSetCleared = true;
    }

    // Kỷ lục cá nhân & Bóng Ma
    const prevRec = prog.records?.[playerRole] || { bestScore: 0, bestDistance: 0, avgSpeed: 22 };
    const isNewBest = scoreInt > (prevRec.bestScore || 0);
    const nextRec = {
      name: myName,
      bestScore: Math.max(prevRec.bestScore || 0, scoreInt),
      bestDistance: Math.max(prevRec.bestDistance || 0, distInt),
      avgSpeed: Math.max(18, Math.min(32, Math.round((w.baseSpeed + 21) * 0.5)))
    };

    // Đề Thi Ngày
    const prevDaily = prog.daily?.[todayKey] || {
      p1: { score: 0, distance: 0 },
      p2: { score: 0, distance: 0 },
      lettersCollected: [],
      mochiClaimed: false
    };
    const roleShort = playerRole === 'player1' ? 'p1' : 'p2';
    const nextDailyRole =
      w.mode === 'daily'
        ? {
            score: Math.max(prevDaily[roleShort]?.score || 0, scoreInt),
            distance: Math.max(prevDaily[roleShort]?.distance || 0, distInt)
          }
        : prevDaily[roleShort] || { score: 0, distance: 0 };

    const mergedLetters = Array.from(
      new Set([...(prevDaily.lettersCollected || []), ...w.lettersRun])
    );

    // Tiếp Sức Tuần
    const prevWeek = prog.weekly?.[weekKey] || {
      p1Meters: 0,
      p2Meters: 0,
      claimedMilestones: []
    };
    const nextWeek = {
      ...prevWeek,
      p1Meters:
        playerRole === 'player1' ? prevWeek.p1Meters + distInt : prevWeek.p1Meters,
      p2Meters:
        playerRole === 'player2' ? prevWeek.p2Meters + distInt : prevWeek.p2Meters
    };

    const nextProg = {
      ...prog,
      fishCoins: nextFish,
      scoreMultiplier: nextMult,
      missionSetIdx: nextSetIdx,
      missionProgress: nextMissionProg,
      records: {
        ...prog.records,
        [playerRole]: nextRec
      },
      daily: {
        [todayKey]: {
          ...prevDaily,
          [roleShort]: nextDailyRole,
          lettersCollected: mergedLetters
        }
      },
      weekly: {
        [weekKey]: nextWeek
      }
    };

    persistProgress(
      nextProg,
      isNewBest ? { score: scoreInt, distance: distInt } : null
    );

    setRunSummary({
      score: scoreInt,
      distance: distInt,
      fishGain,
      nearMiss: w.nearMissCount,
      bossDefeated: w.bossDefeated,
      isNewBest,
      missionSetCleared,
      newMult: nextMult,
      mode: w.mode,
      lettersCount: mergedLetters.length
    });
    setPhase('gameover');
  }, [playerRole, myName, persistProgress]);

  // =========================================================================
  // ĐIỀU KHIỂN PHẢN XẠ + INPUT BUFFER 120ms + FAST-DROP + HOVERBOARD
  // =========================================================================
  const activateHoverboard = useCallback(() => {
    const w = worldRef.current;
    if (!w.running || w.pausedForRevive) return;
    if (w.boardTimer > 0 || w.boardCooldown > 0) return;
    w.boardTimer = BOARD_DURATION_SEC;
    w.boardsUsed += 1;
    playSound('boardActivate');
    const canvas = canvasRef.current;
    if (canvas) {
      const cw = canvas.clientWidth || 375;
      const ch = canvas.clientHeight || 667;
      const pp = projectPoint(w.laneFloat, 0, w.y, cw, ch);
      emitParticles(pp.x, pp.y - 16, '#38BDF8', 12);
      emitFloater(pp.x, pp.y - 68, 'VÁN TRƯỢT!', '#38BDF8');
    }
  }, [emitParticles, emitFloater]);

  const executeAction = useCallback(
    (action, isBuffered = false) => {
      const w = worldRef.current;
      if (!w.running || w.pausedForRevive) return;

      if (action === 'left') {
        if (w.windWarnTimer > 0 && w.windDir > 0) w.windCountered = true;
        if (w.lane > 0) {
          w.prevLane = w.lane;
          w.lane -= 1;
          w.laneSwitchAt = performance.now();
          playSound('laneSwipe');
        }
      } else if (action === 'right') {
        if (w.windWarnTimer > 0 && w.windDir < 0) w.windCountered = true;
        if (w.lane < 2) {
          w.prevLane = w.lane;
          w.lane += 1;
          w.laneSwitchAt = performance.now();
          playSound('laneSwipe');
        }
      } else if (action === 'up') {
        if (w.jetpackTimer > 0) return;
        if (w.y <= (w.groundY || 0) + 0.12) {
          const board = getBoardById(w.equippedBoard);
          let jumpVel = 13.8;
          if (w.springTimer > 0) jumpVel *= 1.38;
          if (w.boardTimer > 0 && board.jumpBonus > 0) jumpVel *= 1 + board.jumpBonus;
          w.vy = jumpVel;
          w.onRoofTimer = 0;
          w.rollTimer = 0;
          w.fastDropping = false;
          playSound('jump');
        } else if (!isBuffered) {
          w.bufferedAction = 'up';
          w.bufferedUntil = performance.now() + 120;
        }
      } else if (action === 'down') {
        if (w.jetpackTimer > 0) return;
        if (w.y > (w.groundY || 0) + 0.16) {
          // FAST-DROP: Đập xuống mặt sàn/nóc xe siêu tốc trong ~80ms và lăn ngay!
          w.vy = -34;
          w.fastDropping = true;
          w.fastDrops += 1;
          playSound('slide');
        } else {
          w.rollTimer = 0.58;
          playSound('slide');
        }
      } else if (action === 'board') {
        activateHoverboard();
      }
    },
    [activateHoverboard]
  );

  // Phím cứng (Desktop & Automated Testing)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (phase !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        executeAction('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        executeAction('right');
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        executeAction('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        executeAction('down');
      } else if (e.key === ' ') {
        e.preventDefault();
        executeAction('board');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, executeAction]);

  // Vuốt 4 hướng + Chạm đúp kích hoạt Ván Trượt (Pointer Events, không scroll iOS)
  const handlePointerDown = (e) => {
    if (phase !== 'playing') return;
    touchStartRef.current = { x: e.clientX, y: e.clientY, t: performance.now(), swiped: false };
  };

  const handlePointerMove = (e) => {
    if (phase !== 'playing' || !touchStartRef.current || touchStartRef.current.swiped) return;
    const dx = e.clientX - touchStartRef.current.x;
    const dy = e.clientY - touchStartRef.current.y;
    const threshold = 24;
    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      touchStartRef.current.swiped = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        executeAction(dx > 0 ? 'right' : 'left');
      } else {
        executeAction(dy > 0 ? 'down' : 'up');
      }
    }
  };

  const handlePointerUp = () => {
    if (phase !== 'playing' || !touchStartRef.current) return;
    if (!touchStartRef.current.swiped) {
      const now = performance.now();
      if (now - lastTapRef.current < 280) {
        executeAction('board');
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
    }
    touchStartRef.current = null;
  };

  // =========================================================================
  // ĐẾM NGƯỢC HỒI SINH 3 GIÂY (TỐI ĐA 1 LẦN/VÁN)
  // =========================================================================
  useEffect(() => {
    if (phase !== 'revive') return;
    setReviveCountdown(3);
    const id = setInterval(() => {
      setReviveCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          finalizeRun();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, finalizeRun]);

  const handleRevive = (useFreeTicket = false) => {
    const prog = progressRef.current;
    const w = worldRef.current;
    if (w.revivedOnce) return;

    if (useFreeTicket) {
      if (prog.freeReviveUsed) return;
      persistProgress({ ...prog, freeReviveUsed: true, freeReviveDate: getVnDateKey() });
    } else {
      if (prog.fishCoins < REVIVE_FISH_COST) return;
      persistProgress({ ...prog, fishCoins: prog.fishCoins - REVIVE_FISH_COST });
    }

    w.revivedOnce = true;
    w.pausedForRevive = false;
    w.running = true;
    w.invulnTimer = 1.6;
    triggerShockwave(w, 0.85, 0);
    playSound('boardActivate');
    setPhase('playing');
  };

  // =========================================================================
  // VÒNG LẶP 60FPS ZERO-GC CANVAS 2D
  // =========================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAccum = 0;

    const resize = () => {
      const dpr = getSmartCanvasDpr();
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = getPerfProfile().smoothingQuality || 'medium';
    };
    resize();
    window.addEventListener('resize', resize);
    const unsubPerf = subscribePerfMode(() => resize());

    const step = (now) => {
      if (document.hidden) {
        lastTs = now;
        rafId = requestAnimationFrame(step);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      const w = worldRef.current;

      if (w.running && !w.pausedForRevive) {
        const prog = progressRef.current;
        const board = getBoardById(w.equippedBoard);

        // 1. Tốc độ tăng dần theo quãng đường + Zoomies 1.35x + Trượt dầu
        w.baseSpeed = Math.min(40, 21 + w.distance * 0.0065);
        let speedMult = 1;
        if (w.zoomiesTimer > 0) speedMult *= 1.35;
        if (w.jetpackTimer > 0) speedMult *= 1.25;
        if (w.slipTimer > 0) speedMult *= 0.82;
        w.speed = w.baseSpeed * speedMult;

        const distDelta = w.speed * dt;
        w.distance += distDelta;
        w.roadOffset = (w.roadOffset + dt * (w.speed / 12)) % 100;

        // Nhiệm vụ chạy không nhặt cá
        w.noCoinDist += distDelta;
        if (w.noCoinDist > w.bestNoCoinRun) w.bestNoCoinRun = w.noCoinDist;

        // Điểm quãng đường = quãng đường × hệ số vĩnh viễn × Zone × DoubleScore × Board Neon
        const zone = getZoneForDistance(w.distance);
        if (zone.index !== w.zoneIdx) {
          w.zoneIdx = zone.index;
          w.biomeGate.active = true;
          w.biomeGate.z = 1.15;
          w.biomeGate.label = zone.name;
          w.zoneBannerTimer = 2.2;
          w.zoneBannerText = `${zone.name} • ${zone.subtitle}`;
          playSound('powerUp');
        }

        let scoreFactor = prog.scoreMultiplier * zone.scoreMult;
        if (w.doubleScoreTimer > 0) scoreFactor *= 2;
        if (w.boardTimer > 0 && board.scoreBonus > 0) scoreFactor *= 1 + board.scoreBonus;
        w.score += distDelta * 1.4 * scoreFactor;

        // 2. Di chuyển làn mượt (110ms ease) & Tính ĐỘ CAO MẶT SÀN ĐỘNG (targetGroundY) cho Dốc & Nóc Xe!
        const laneSpeed = 13.5;
        w.laneFloat += (w.lane - w.laneFloat) * Math.min(1, dt * laneSpeed);

        let targetGroundY = 0;
        for (let i = 0; i < w.obstacles.length; i++) {
          const ob = w.obstacles[i];
          if (!ob.active || ob.kind !== 'tall_truck') continue;
          if (Math.abs(w.laneFloat - ob.laneFloat) >= 0.45) continue;

          const rLen = ob.hasRamp ? (ob.rampLen || 0.14) : 0;
          // Đoạn Dốc: từ (ob.z - rLen) đến ob.z
          if (ob.hasRamp && ob.z >= 0 && ob.z - rLen <= 0) {
            const t = Math.max(0, Math.min(1, (rLen - ob.z) / rLen));
            const rampY = t * TRUCK_ROOF_Y;
            if (rampY > targetGroundY) targetGroundY = rampY;
            if (w.y <= rampY + 0.18) {
              w.y = Math.max(w.y, rampY);
              if (w.vy < 0) w.vy = 0;
            }
          }
          // Đoạn Nóc Xe: từ ob.z đến (ob.z + ob.lengthZ)
          if (ob.z <= 0 && ob.z + ob.lengthZ >= 0) {
            if (w.y >= TRUCK_ROOF_Y * 0.62 || (ob.hasRamp && ob.z > -0.35)) {
              if (TRUCK_ROOF_Y > targetGroundY) targetGroundY = TRUCK_ROOF_Y;
              if (ob.hasRamp && ob.z > -0.35) {
                w.y = Math.max(w.y, TRUCK_ROOF_Y);
                if (w.vy < 0) w.vy = 0;
              }
            }
          }
        }
        w.groundY = targetGroundY;

        if (w.jetpackTimer > 0) {
          w.y += (2.8 - w.y) * Math.min(1, dt * 8);
          w.vy = 0;
          w.onRoofTimer = 0;
        } else {
          const gravity = w.boardTimer > 0 && board.slowFall && w.vy < 0 ? 18 : 38;
          w.vy -= gravity * dt;
          w.y += w.vy * dt;
          if (w.y <= targetGroundY) {
            w.y = targetGroundY;
            w.vy = 0;
            if (w.fastDropping) {
              w.fastDropping = false;
              w.rollTimer = 0.55;
            }
            // Thực thi lệnh đệm 120ms ngay khi chạm sàn/nóc xe
            if (w.bufferedAction && now <= w.bufferedUntil) {
              const act = w.bufferedAction;
              w.bufferedAction = null;
              executeAction(act, true);
            }
          }
        }

        // 3. Đếm ngược các bộ đếm trạng thái
        if (w.rollTimer > 0) w.rollTimer = Math.max(0, w.rollTimer - dt);
        if (w.slipTimer > 0) w.slipTimer = Math.max(0, w.slipTimer - dt);
        if (w.invulnTimer > 0) w.invulnTimer = Math.max(0, w.invulnTimer - dt);
        if (w.shakeTime > 0) w.shakeTime = Math.max(0, w.shakeTime - dt);
        if (w.shockwaveTimer > 0) w.shockwaveTimer = Math.max(0, w.shockwaveTimer - dt);
        if (w.zoneBannerTimer > 0) w.zoneBannerTimer = Math.max(0, w.zoneBannerTimer - dt);
        if (w.smokeLaneTimer > 0) w.smokeLaneTimer = Math.max(0, w.smokeLaneTimer - dt);
        if (w.coinComboTimer > 0) {
          w.coinComboTimer = Math.max(0, w.coinComboTimer - dt);
          if (w.coinComboTimer === 0) w.coinCombo = 0;
        }

        if (w.boardTimer > 0) {
          w.boardTimer = Math.max(0, w.boardTimer - dt);
          if (w.boardTimer === 0) w.boardCooldown = BOARD_COOLDOWN_SEC;
        } else if (w.boardCooldown > 0) {
          w.boardCooldown = Math.max(0, w.boardCooldown - dt);
        }

        if (w.magnetTimer > 0) w.magnetTimer = Math.max(0, w.magnetTimer - dt);
        if (w.springTimer > 0) w.springTimer = Math.max(0, w.springTimer - dt);
        if (w.jetpackTimer > 0) {
          w.jetpackTimer = Math.max(0, w.jetpackTimer - dt);
          if (w.jetpackTimer === 0) w.invulnTimer = Math.max(w.invulnTimer, 1.0);
        }
        if (w.doubleScoreTimer > 0) w.doubleScoreTimer = Math.max(0, w.doubleScoreTimer - dt);

        if (w.zoomiesTimer > 0) {
          w.zoomiesTimer = Math.max(0, w.zoomiesTimer - dt);
          w.zoomiesPct = (w.zoomiesTimer / 6) * 100;
          if (w.zoomiesTimer === 0) {
            w.invulnTimer = Math.max(w.invulnTimer, 1.2);
            triggerShockwave(w, 0.72, 0);
          }
        }

        // 4. Scenery & Biome Gate (giãn bước 1.45x để nhà 2 bên đứng thoáng không xếp chồng)
        const zStep = (w.speed / 65) * dt;
        for (let i = 0; i < w.scenery.length; i++) {
          w.scenery[i].z -= zStep;
          if (w.scenery[i].z < -0.1) w.scenery[i].z += 1.45;
        }
        if (w.biomeGate.active) {
          w.biomeGate.z -= zStep;
          if (w.biomeGate.z < -0.12) w.biomeGate.active = false;
        }

        // 5. Gió Bão Ngang ở Zone 4 (Đại Lộ Biển Đảo)
        if (w.zoneIdx === 3 && !w.boss.active) {
          if (w.windWarnTimer > 0) {
            w.windWarnTimer -= dt;
            if (w.windWarnTimer <= 0) {
              if (!w.windCountered) {
                w.lane = Math.max(0, Math.min(2, w.lane + w.windDir));
                playSound('laneSwipe');
                const pp = projectPoint(w.laneFloat, 0, w.y, cw, ch);
                emitFloater(pp.x, pp.y - 62, 'GIÓ THỔI!', '#38BDF8');
              }
              w.windCooldown = 9 + Math.random() * 5;
            }
          } else {
            w.windCooldown -= dt;
            if (w.windCooldown <= 0) {
              w.windDir = Math.random() < 0.5 ? -1 : 1;
              w.windWarnTimer = 1.2;
              w.windCountered = false;
            }
          }
        }

        // 6. Bóng Ma Đối Tác & Cổng Băng Rôn Kỷ Lục
        if (w.partnerGhost.active) {
          w.partnerGhost.distance += w.partnerGhost.speed * dt;
          w.partnerGhost.laneFloat = 1 + Math.sin(now * 0.0018) * 0.85;
        }
        if (w.partnerRibbon.active && !w.partnerRibbon.passed && w.distance >= w.partnerRibbon.distance) {
          w.partnerRibbon.passed = true;
          w.passedPartnerRibbon = true;
          w.score += 300 * prog.scoreMultiplier;
          playSound('ghostPass');
          const pp = projectPoint(w.laneFloat, 0, w.y, cw, ch);
          emitParticles(pp.x, pp.y - 40, '#EC4899', 18);
          emitFloater(pp.x, pp.y - 76, `VƯỢT ${w.partnerRibbon.name}! +300`, '#F472B6');
          if (typeof onGrantRunnerCrossReward === 'function') {
            onGrantRunnerCrossReward({
              logText: `${myName} vừa vượt qua Bóng Ma kỷ lục ${w.partnerRibbon.distance}m của ${w.partnerRibbon.name} trong Tôm Chạy Phố!`
            });
          }
        }

        // 7. Boss Trộm Gấu Trúc mỗi 1000m (20s, 3 HP)
        if (!w.boss.active && w.distance >= w.nextBossDist) {
          w.boss.active = true;
          w.boss.hp = 3;
          w.boss.maxHp = 3;
          w.boss.timer = 20;
          w.boss.lane = 1;
          w.boss.laneFloat = 1;
          w.boss.moveTimer = 1.1;
          w.boss.throwTimer = 1.3;
          w.boss.hitFlash = 0;
          w.boss.projectile.active = false;
          w.nextBossDist += 1000;
          w.zoneBannerTimer = 2.2;
          w.zoneBannerText = 'BOSS TRỘM GẤU TRÚC XUẤT HIỆN!';
          playSound('bossThrow');
        }

        if (w.boss.active) {
          w.boss.timer -= dt;
          if (w.boss.hitFlash > 0) w.boss.hitFlash = Math.max(0, w.boss.hitFlash - dt);
          w.boss.laneFloat += (w.boss.lane - w.boss.laneFloat) * Math.min(1, dt * 6);
          w.boss.moveTimer -= dt;
          if (w.boss.moveTimer <= 0) {
            w.boss.lane = Math.floor(Math.random() * 3);
            w.boss.moveTimer = 1.3 + Math.random() * 0.9;
          }

          // Boss ném bẫy vỏ chuối / thùng gỗ / bom khói
          w.boss.throwTimer -= dt;
          if (w.boss.throwTimer <= 0) {
            w.boss.throwTimer = 1.55;
            const r = Math.random();
            if (r < 0.36) {
              spawnObstacle(w.obstacles, { kind: 'banana_peel', lane: w.boss.lane, z: 0.58, lengthZ: 0.05 });
            } else if (r < 0.72) {
              spawnObstacle(w.obstacles, { kind: 'crate_stack', lane: w.boss.lane, z: 0.58, lengthZ: 0.07 });
            } else {
              w.smokeLane = w.boss.lane;
              w.smokeLaneTimer = 1.5;
            }
            playSound('bossThrow');
          }

          // Đạn phản công bay theo vòng cung tới Boss
          if (w.boss.projectile.active) {
            w.boss.projectile.t += dt * 2.4;
            if (w.boss.projectile.t >= 1) {
              w.boss.projectile.active = false;
              w.boss.hp -= 1;
              w.boss.hitFlash = 0.45;
              w.shakeTime = 0.14;
              w.shakeIntensity = 7;
              playSound('bossHit');
              const bp = projectPoint(w.boss.laneFloat, 0.56, 0.5, cw, ch);
              emitParticles(bp.x, bp.y, '#EF4444', 16);
              emitFloater(bp.x, bp.y - 36, 'TRÚNG BOSS! -1 ❤️', '#FCA5A5');

              if (w.boss.hp <= 0) {
                w.boss.active = false;
                w.bossDefeated += 1;
                w.fishCollected += 150;
                w.score += 500 * prog.scoreMultiplier;
                playSound('win');
                emitParticles(bp.x, bp.y, '#FACC15', 22);
                emitFloater(bp.x, bp.y - 54, 'HẠ BOSS! +150 CÁ', '#FEF08A');

                // Rơi 1 túi quà chéo ngẫu nhiên (tối đa 3 túi/ngày/phòng)
                const curProg = progressRef.current;
                const today = getVnDateKey();
                const usedCount = curProg.bossCrossDate === today ? curProg.bossCrossCount : 0;
                if (usedCount < MAX_DAILY_BOSS_CROSS_BAGS && typeof onGrantRunnerCrossReward === 'function') {
                  const pick = Math.floor(Math.random() * 3);
                  if (pick === 0) {
                    onGrantRunnerCrossReward({
                      roomCoins: 8,
                      logText: `${myName} hạ gục Boss Trộm Gấu Trúc, thu hồi +8 Xu Nhà Chung!`
                    });
                    showToast('🎁 Hạ Boss rơi +8 Xu Nhà Chung!');
                  } else if (pick === 1) {
                    onGrantRunnerCrossReward({
                      fridgeItems: 1,
                      logText: `${myName} hạ gục Boss Trộm Gấu Trúc, thu hồi +1 Nguyên Liệu Tủ Lạnh!`
                    });
                    showToast('🎁 Hạ Boss rơi +1 Nguyên Liệu Tủ Lạnh!');
                  } else {
                    onGrantRunnerCrossReward({
                      clawTokens: 1,
                      logText: `${myName} hạ gục Boss Trộm Gấu Trúc, nhặt được +1 Vé Gắp Thú!`
                    });
                    showToast('🎁 Hạ Boss rơi +1 Vé Gắp Thú!');
                  }
                  persistProgress({
                    ...curProg,
                    bossCrossDate: today,
                    bossCrossCount: usedCount + 1
                  });
                }
              }
            }
          }

          if (w.boss.timer <= 0 && w.boss.active) {
            w.boss.active = false;
            emitFloater(cw * 0.5, ch * 0.35, 'BOSS ĐÃ TẨU THOÁT!', '#CBD5E1');
          }
        }

        // 8. Sinh đợt chướng ngại vật & vật phẩm mới (Solvability Guard)
        w.waveTimer -= dt;
        if (w.waveTimer <= 0) {
          spawnTrackWave(w, w.rng, w.zoneIdx, w.mode === 'daily', w.dailyPreviewEarly);
          w.waveTimer = Math.max(0.58, 1.18 - w.speed * 0.015);
        }

        // 9. Cập nhật Chướng Ngại Vật + Va Chạm + Sát Nút (Near-Miss)
        const playerPx = projectPoint(w.laneFloat, 0, w.y, cw, ch);
        for (let i = 0; i < w.obstacles.length; i++) {
          const ob = w.obstacles[i];
          if (!ob.active) continue;

          ob.z -= zStep * ob.speedFactor;
          if (ob.kind === 'rolling_ball' && ob.rollDir !== 0) {
            ob.laneFloat += ob.rollDir * dt * 1.15;
            if (ob.laneFloat < 0) {
              ob.laneFloat = 0;
              ob.rollDir = 1;
            } else if (ob.laneFloat > 2) {
              ob.laneFloat = 2;
              ob.rollDir = -1;
            }
            ob.lane = Math.round(ob.laneFloat);
          }

          if (ob.z < -0.18) {
            ob.active = false;
            continue;
          }

          // Kiểm tra Near-Miss chuẩn: tối đa 1 lần / vật cản + cooldown 350ms
          // Chỉ nổ khi: vừa chủ động đổi làn rời khỏi ob.lane lúc ob.z cực sát, HOẶC nhảy sát rào / lăn sát biển đúng làn đó!
          const laneDiff = Math.abs(w.laneFloat - ob.laneFloat);
          const recentlyDodgedFromObsLane =
            now - w.laneSwitchAt <= 300 &&
            w.prevLane === ob.lane &&
            w.lane !== ob.lane &&
            ob.z >= -0.02 &&
            ob.z <= 0.24;
          const tightVerticalDodge =
            laneDiff < 0.42 &&
            ob.z >= -0.03 &&
            ob.z <= 0.05 &&
            ((ob.kind === 'low_barrier' && w.y > 0.65) ||
              (ob.kind === 'high_sign' && w.rollTimer > 0));

          if (
            !ob.nearMissAwarded &&
            ob.kind !== 'oil_puddle' &&
            ob.kind !== 'banana_peel' &&
            now - w.lastNearMissAt >= 350 &&
            (recentlyDodgedFromObsLane || tightVerticalDodge)
          ) {
            ob.nearMissAwarded = true;
            w.lastNearMissAt = now;
            w.nearMissCount += 1;
            w.score += 50 * prog.scoreMultiplier;
            if (w.zoomiesTimer <= 0) {
              w.zoomiesPct = Math.min(100, w.zoomiesPct + 18);
            }
            playSound('nearMissZap');
            emitFloater(playerPx.x, playerPx.y - 78, '⚡ SÁT NÚT! +50', '#FEF08A');
          }

          // Kiểm tra va chạm trực tiếp với Tôm
          const zFront = ob.z;
          const zBack = ob.z + ob.lengthZ;
          if (zFront < 0.055 && zBack > -0.035 && laneDiff < 0.44) {
            // Bay Jetpack an toàn 100%
            if (w.jetpackTimer > 0) continue;

            // Vũng dầu / Vỏ chuối: trượt loạng choạng 0.9s (không chết)
            if (ob.kind === 'oil_puddle' || ob.kind === 'banana_peel') {
              if (w.y < 0.25 && w.zoomiesTimer <= 0) {
                ob.active = false;
                w.slipTimer = 0.9;
                playSound('catchBad');
                emitFloater(playerPx.x, playerPx.y - 54, 'TRƯỢT CHÂN!', '#FDE047');
              }
              continue;
            }

            // Rào thấp: nhảy qua là an toàn
            if (ob.kind === 'low_barrier' && w.y > 0.65) continue;

            // Biển báo cao: lăn chui qua là an toàn
            if (ob.kind === 'high_sign' && w.rollTimer > 0) continue;

            // Bóng biển lăn: nhảy qua là an toàn
            if (ob.kind === 'rolling_ball' && w.y > 0.62) continue;

            // Xe tải / Tàu: nếu đang leo dốc hoặc đang đứng/nhảy trên nóc -> AN TOÀN TUYỆT ĐỐI!
            if (ob.kind === 'tall_truck') {
              if (w.y >= TRUCK_ROOF_Y * 0.62) {
                continue;
              }
              if (ob.hasRamp && ob.z > -0.35) {
                w.y = Math.max(w.y, TRUCK_ROOF_Y);
                if (w.vy < 0) w.vy = 0;
                continue;
              }
            }

            // Thùng gỗ: lăn đập vỡ / Scooter / Hoverboard / Zoomies -> +40 điểm!
            if (
              ob.kind === 'crate_stack' &&
              (w.rollTimer > 0 || w.zoomiesTimer > 0 || (w.boardTimer > 0 && board.autoSmashCrates))
            ) {
              ob.active = false;
              w.cratesSmashed += 1;
              w.score += 40 * prog.scoreMultiplier;
              playSound('chainBreak');
              emitParticles(playerPx.x, playerPx.y - 24, '#D97706', 12);
              emitFloater(playerPx.x, playerPx.y - 60, '+40 ĐẬP THÙNG!', '#FDBA74');
              continue;
            }

            // Đang Tăng Động Zoomies -> húc bay mọi vật cản!
            if (w.zoomiesTimer > 0) {
              ob.active = false;
              w.score += 60 * prog.scoreMultiplier;
              playSound('chainBreak');
              emitParticles(playerPx.x, playerPx.y - 24, '#F472B6', 10);
              continue;
            }

            // Đang bất tử ngắn sau hồi sinh / vỡ ván
            if (w.invulnTimer > 0) continue;

            // Đang cưỡi Ván Trượt -> Vỡ Ván + Sóng Xung Kích dọn sạch 120m!
            if (w.boardTimer > 0) {
              w.boardTimer = 0;
              w.boardCooldown = BOARD_COOLDOWN_SEC;
              w.invulnTimer = 1.25;
              const shockBonus = board.doubleShockScore ? 120 : 60;
              triggerShockwave(w, 0.82, shockBonus);
              playSound('boardBreak');
              emitParticles(playerPx.x, playerPx.y - 20, '#38BDF8', 18);
              emitFloater(playerPx.x, playerPx.y - 72, 'VÁN ĐỠ ĐÒN!', '#38BDF8');
              continue;
            }

            // VA CHẠM CHÍ MẠNG!
            playSound('crash');
            w.shakeTime = 0.2;
            w.shakeIntensity = 9;
            if (!w.revivedOnce) {
              w.pausedForRevive = true;
              setPhase('revive');
            } else {
              finalizeRun();
            }
            break;
          }
        }

        // 10. Cập nhật Vật Phẩm (Cá Vàng, Power-up, Chữ M-O-C-H-I, Đồ Ném Boss)
        const hasFullMagnet =
          w.magnetTimer > 0 || w.zoomiesTimer > 0 || (w.boardTimer > 0 && board.fullMagnet);
        const hasSideMagnet = w.boardTimer > 0 && board.sideMagnet;

        for (let i = 0; i < w.items.length; i++) {
          const it = w.items[i];
          if (!it.active || it.collected) continue;
          it.z -= zStep;
          if (it.z < -0.16) {
            it.active = false;
            continue;
          }

          // Hút Cá Vàng bằng Nam Châm / Zoomies / Scooter / Hoàng Kim
          if (it.kind === 'fish' && it.z < 0.42 && it.z > -0.05) {
            const laneDist = Math.abs(it.laneFloat - w.laneFloat);
            if (hasFullMagnet || (hasSideMagnet && laneDist <= 1.15)) {
              it.laneFloat += (w.laneFloat - it.laneFloat) * Math.min(1, dt * 15);
              it.y += (w.y - it.y) * Math.min(1, dt * 12);
            }
          }

          // Nhặt vật phẩm (đồng bộ hitbox trên dốc & trên nóc xe)
          const laneGap = Math.abs(it.laneFloat - w.laneFloat);
          const yGap = Math.abs(it.y - w.y);
          if (Math.abs(it.z) < 0.068 && laneGap < 0.48 && yGap <= 0.85) {
            it.collected = true;
            it.active = false;

            if (it.kind === 'fish') {
              w.fishCollected += 1;
              w.score += 10 * prog.scoreMultiplier;
              w.noCoinDist = 0;
              w.coinCombo = Math.min(11, w.coinCombo + 1);
              w.coinComboTimer = 0.9;
              if (w.zoomiesTimer <= 0) {
                w.zoomiesPct = Math.min(100, w.zoomiesPct + 1.2);
              }
              playSound('coinPitch', { comboIndex: w.coinCombo });
            } else if (it.kind === 'magnet') {
              w.magnetTimer = getUpgradeDuration('magnet', prog.upgrades.magnet);
              playSound('powerUp');
              emitFloater(playerPx.x, playerPx.y - 68, 'NAM CHÂM!', '#EF4444');
            } else if (it.kind === 'spring_shoes') {
              w.springTimer = getUpgradeDuration('spring_shoes', prog.upgrades.spring_shoes);
              playSound('powerUp');
              emitFloater(playerPx.x, playerPx.y - 68, 'GIÀY LÒ XO!', '#22C55E');
            } else if (it.kind === 'jetpack') {
              w.jetpackTimer = getUpgradeDuration('jetpack', prog.upgrades.jetpack);
              playSound('powerUp');
              emitFloater(playerPx.x, playerPx.y - 68, 'BALO PHẢN LỰC!', '#3B82F6');
            } else if (it.kind === 'double_score') {
              w.doubleScoreTimer = getUpgradeDuration('double_score', prog.upgrades.double_score);
              playSound('powerUp');
              emitFloater(playerPx.x, playerPx.y - 68, 'ĐIỂM x2!', '#F59E0B');
            } else if (it.kind === 'letter' && it.letter) {
              if (!w.lettersRun.includes(it.letter)) {
                w.lettersRun.push(it.letter);
              }
              w.score += 150 * prog.scoreMultiplier;
              playSound('letterCollect');
              emitParticles(playerPx.x, playerPx.y - 36, '#FACC15', 14);
              emitFloater(playerPx.x, playerPx.y - 78, `CHỮ "${it.letter}"!`, '#FDE047');
            } else if (it.kind === 'boss_throw' && w.boss.active) {
              w.boss.projectile.active = true;
              w.boss.projectile.t = 0;
              w.boss.projectile.startLane = w.laneFloat;
              playSound('bossThrow');
              emitFloater(playerPx.x, playerPx.y - 68, 'NÉM PHẢN CÔNG!', '#FB923C');
            }
          }
        }

        // 11. Tự động kích hoạt Tăng Động Zoomies khi đạt 100%!
        if (w.zoomiesPct >= 100 && w.zoomiesTimer <= 0) {
          w.zoomiesTimer = 6.0;
          w.zoomiesPct = 100;
          playSound('zoomiesRush');
          emitParticles(playerPx.x, playerPx.y - 30, '#F472B6', 20);
          emitFloater(playerPx.x, playerPx.y - 82, 'TĂNG ĐỘNG ZOOMIES!', '#F472B6');
        }

        // 12. Cập nhật Hạt & Chữ nổi (Pooled)
        for (let i = 0; i < w.particles.length; i++) {
          const pt = w.particles[i];
          if (!pt.active) continue;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 260 * dt;
          pt.life -= dt;
          if (pt.life <= 0) pt.active = false;
        }
        for (let i = 0; i < w.floaters.length; i++) {
          const fl = w.floaters[i];
          if (!fl.active) continue;
          fl.y += fl.vy * dt;
          fl.life -= dt;
          if (fl.life <= 0) fl.active = false;
        }

        // 13. Đồng bộ HUD React tối đa ~10Hz (100ms)
        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.1) {
          hudSyncAccum = 0;
          setHud({
            score: Math.floor(w.score),
            distance: Math.floor(w.distance),
            fish: Math.floor(w.fishCollected),
            mult: prog.scoreMultiplier * zone.scoreMult * (w.doubleScoreTimer > 0 ? 2 : 1),
            zoneName: zone.name,
            zoneBanner: w.zoneBannerTimer > 0 ? w.zoneBannerText : '',
            zoomiesPct: Math.round(w.zoomiesPct),
            zoomiesActive: w.zoomiesTimer > 0,
            boardTimer: Number(w.boardTimer.toFixed(1)),
            boardCooldown: Math.ceil(w.boardCooldown),
            magnetTimer: Math.ceil(w.magnetTimer),
            springTimer: Math.ceil(w.springTimer),
            jetpackTimer: Math.ceil(w.jetpackTimer),
            doubleScoreTimer: Math.ceil(w.doubleScoreTimer),
            bossActive: w.boss.active,
            bossHp: w.boss.hp,
            bossTimer: Math.ceil(w.boss.timer),
            mode: w.mode,
            lettersCollected: [...w.lettersRun]
          });
        }
      }

      // Render Canvas 2D 60fps
      renderRunnerFrame(ctx, w, cw, ch, now);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (unsubPerf) unsubPerf();
    };
  }, [executeAction, emitParticles, emitFloater, triggerShockwave, finalizeRun, onGrantRunnerCrossReward, myName, persistProgress, showToast]);

  // =========================================================================
  // HÀNH ĐỘNG GARAGE & NHẬN THƯỞNG CHÉO CO-OP
  // =========================================================================
  const handleBuyBoard = (boardId) => {
    const board = getBoardById(boardId);
    const prog = progressRef.current;
    if (prog.ownedBoards.includes(boardId) || prog.fishCoins < board.price) return;
    playSound('upgrade');
    persistProgress({
      ...prog,
      fishCoins: prog.fishCoins - board.price,
      ownedBoards: [...prog.ownedBoards, boardId],
      equippedBoard: boardId
    });
    showToast(`Đã mua & trang bị ${board.name}!`);
  };

  const handleEquipBoard = (boardId) => {
    const prog = progressRef.current;
    if (!prog.ownedBoards.includes(boardId)) return;
    playSound('btnTap');
    persistProgress({ ...prog, equippedBoard: boardId });
  };

  const handleBuyUpgrade = (upgId) => {
    const prog = progressRef.current;
    const lv = prog.upgrades?.[upgId] || 1;
    const cost = getUpgradeCost(upgId, lv);
    if (!cost || prog.fishCoins < cost) return;
    playSound('upgrade');
    persistProgress({
      ...prog,
      fishCoins: prog.fishCoins - cost,
      upgrades: { ...prog.upgrades, [upgId]: lv + 1 }
    });
    showToast(`Nâng cấp thành công lên Lv.${lv + 1}!`);
  };

  const handleClaimMochiDaily = () => {
    const prog = progressRef.current;
    const todayKey = getVnDateKey();
    const daily = prog.daily?.[todayKey];
    if (!daily || daily.mochiClaimed) return;
    if (!MOCHI_LETTERS.every((ch) => (daily.lettersCollected || []).includes(ch))) return;

    playSound('giftOpen');
    persistProgress({
      ...prog,
      fishCoins: prog.fishCoins + 250,
      daily: {
        [todayKey]: { ...daily, mochiClaimed: true }
      }
    });
    if (typeof onGrantRunnerCrossReward === 'function') {
      onGrantRunnerCrossReward({
        roomCoins: 25,
        fridgeItems: 2,
        woodChests: 1,
        clawTokens: 2,
        logText: `${myName} hoàn thành Đề Thi Ngày M-O-C-H-I (+25 Xu, +2 Nguyên Liệu, +1 Rương Gỗ, +2 Vé Gắp)!`
      });
    }
    showToast('🎉 Nhận trọn gói Quà Chéo M-O-C-H-I!');
  };

  const handleClaimWeeklyMilestone = (milestoneId) => {
    const ms = WEEKLY_RELAY_MILESTONES.find((m) => m.id === milestoneId);
    if (!ms) return;
    const prog = progressRef.current;
    const weekKey = getVnWeekKey();
    const week = prog.weekly?.[weekKey] || { p1Meters: 0, p2Meters: 0, claimedMilestones: [] };
    if (week.claimedMilestones.includes(milestoneId)) return;
    if (week.p1Meters + week.p2Meters < ms.meters) return;

    playSound('giftOpen');
    let nextBoards = [...prog.ownedBoards];
    let bonusFish = ms.fishCoins || 0;
    if (ms.unlockImperial) {
      if (!nextBoards.includes('board_imperial')) {
        nextBoards.push('board_imperial');
        bonusFish = 0; // Đã mở khóa Ván Hoàng Kim miễn phí
      }
    }

    persistProgress({
      ...prog,
      fishCoins: prog.fishCoins + bonusFish,
      ownedBoards: nextBoards,
      weekly: {
        [weekKey]: {
          ...week,
          claimedMilestones: [...week.claimedMilestones, milestoneId]
        }
      }
    });

    if (typeof onGrantRunnerCrossReward === 'function') {
      onGrantRunnerCrossReward({
        roomCoins: ms.roomCoins,
        fridgeItems: ms.fridgeItems,
        woodChests: ms.woodChests,
        goldChests: ms.goldChests,
        clawTokens: ms.clawTokens,
        logText: `${myName} nhận thưởng Tiếp Sức Tuần ${ms.title} (${ms.rewardDesc})!`
      });
    }
    showToast(`🏆 Đã nhận thưởng ${ms.title}!`);
  };

  const freeReviveAvailable = !progress.freeReviveUsed;
  const canFishRevive = progress.fishCoins >= REVIVE_FISH_COST;

  const runnerContent = (
    <div
      className="fixed inset-0 z-[200] w-full h-[100lvh] min-h-[100dvh] flex items-center justify-center overflow-hidden select-none touch-none"
      style={{
        touchAction: 'none',
        backgroundColor: '#F3E8D8',
        backgroundImage: 'radial-gradient(#E0CEB5 1.5px, transparent 1.5px)',
        backgroundSize: '22px 22px'
      }}
    >
      <div
        className={`relative w-full ${
          isTabletLandscape ? 'max-w-[480px]' : isTablet ? 'max-w-[540px]' : 'max-w-[460px]'
        } h-full sm:h-[calc(100dvh-16px)] sm:max-h-[960px] sm:rounded-[28px] sm:border-[3px] sm:border-[#4A3525]/25 sm:shadow-2xl overflow-hidden bg-[#FFEEDB]`}
      >
      {/* Canvas 2D Full-Bleed 60fps */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="absolute inset-0 w-full h-full block"
      />

      {/* Toast thông báo nổi */}
      {toastMsg && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-[#4A3525] text-[#FEF08A] text-xs font-black shadow-lg border-2 border-[#FDE68A] whitespace-nowrap pointer-events-none"
          style={{ top: 'max(3.6rem, calc(env(safe-area-inset-top) + 3rem))' }}
        >
          {toastMsg}
        </div>
      )}

      {/* ================================================================= */}
      {/* HUD GỌN NHẸ KHI ĐANG CHẠY (KHÔNG CHE TẦM NHÌN 375x667)             */}
      {/* ================================================================= */}
      {phase === 'playing' && (
        <>
          {/* Thanh trên cùng — Căn chuẩn Safe Area dưới tai thỏ / giờ pin iPhone */}
          <div
            className="absolute inset-x-0 top-0 z-20 px-2.5 flex items-start justify-between pointer-events-none"
            style={{ paddingTop: 'max(env(safe-area-inset-top), 14px)' }}
          >
            {/* Góc trái: Nút dừng / về Garage + Cung đường */}
            <div className="flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  worldRef.current.running = false;
                  setPhase('hub');
                }}
                className="w-9 h-9 rounded-xl bg-[#FFFDF9]/90 border-2 border-[#4A3525] text-[#4A3525] font-black text-xs shadow-[0_2px_0_#4A3525] flex items-center justify-center"
                title="Về Garage"
              >
                ❚❚
              </button>
              <div className="px-2 py-1 rounded-xl bg-[#FFF8EE] border-2 border-[#4A3525] shadow-sm">
                <div className="text-[10px] font-black text-[#4A3525] leading-tight">
                  {hud.distance}m
                </div>
                <div className="text-[9px] font-bold text-[#7A5C43] leading-tight truncate max-w-[98px]">
                  {hud.zoneName}
                </div>
              </div>
            </div>

            {/* Góc phải: Điểm, Hệ số & Cá Vàng */}
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFF8EE] border-2 border-[#4A3525] shadow-sm">
                <span className="px-1.5 py-0.5 rounded-md bg-[#F59E0B] text-white text-[10px] font-black">
                  x{hud.mult}
                </span>
                <span className="text-sm font-black tabular-nums text-[#4A3525]">
                  {hud.score.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7]/95 border-2 border-[#4A3525]">
                <GoldenFishSvg size={14} />
                <span className="text-[11px] font-black tabular-nums text-[#92400E]">
                  {hud.fish}
                </span>
              </div>
            </div>
          </div>

          {/* Thanh Tăng Động Zoomies + Chữ M-O-C-H-I (nếu Đề Thi Ngày) */}
          <div
            className="absolute left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 pointer-events-none"
            style={{ top: 'max(4.1rem, calc(env(safe-area-inset-top) + 3.4rem))' }}
          >
            {/* Thanh Tăng Động (Zoomies) có Icon Tia Sét 2D + Nhãn rõ ràng */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border-2 shadow-sm whitespace-nowrap ${
                hud.zoomiesActive
                  ? 'bg-[#4A3525] border-[#FACC15] animate-pulse'
                  : 'bg-[#FFF8EE] border-[#4A3525]'
              }`}
            >
              <ZapIconSvg size={14} />
              <span
                className={`text-[9px] font-black tracking-wide whitespace-nowrap ${
                  hud.zoomiesActive ? 'text-[#FEF08A]' : 'text-[#4A3525]'
                }`}
              >
                TĂNG ĐỘNG
              </span>
              <div className="w-24 h-2.5 rounded-full bg-[#E5D5C5] border border-[#4A3525]/40 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    hud.zoomiesActive
                      ? 'bg-gradient-to-r from-[#FB7185] via-[#FACC15] to-[#38BDF8]'
                      : 'bg-[#F59E0B]'
                  }`}
                  style={{ width: `${Math.min(100, hud.zoomiesPct)}%` }}
                />
              </div>
            </div>

            {/* 5 ô chữ M-O-C-H-I khi chạy Đề Thi Ngày */}
            {hud.mode === 'daily' && (
              <div className="flex items-center gap-1">
                {MOCHI_LETTERS.map((ch) => {
                  const got = hud.lettersCollected.includes(ch);
                  return (
                    <span
                      key={ch}
                      className={`w-5 h-5 rounded-md text-[10px] font-black flex items-center justify-center border ${
                        got
                          ? 'bg-[#FACC15] text-[#4A3525] border-[#4A3525]'
                          : 'bg-[#4A3525]/55 text-white/75 border-white/40'
                      }`}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            )}

            {/* Thanh Máu Boss Trộm Gấu Trúc */}
            {hud.bossActive && (
              <div className="mt-0.5 px-3 py-1 rounded-2xl bg-[#1E293B]/92 border-2 border-[#EF4444] text-white flex items-center gap-2 shadow-lg">
                <span className="text-[10px] font-black text-[#FCA5A5]">BOSS GẤU TRÚC</span>
                <div className="flex items-center gap-0.5">
                  {[0, 1, 2].map((idx) => (
                    <span
                      key={idx}
                      className={`w-3 h-3 rounded-full border border-white ${
                        idx < hud.bossHp ? 'bg-[#EF4444]' : 'bg-[#475569]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[10px] font-black tabular-nums text-[#FDE047]">
                  {hud.bossTimer}s
                </span>
              </div>
            )}

            {/* Banner chuyển Cung Đường */}
            {hud.zoneBanner && (
              <div className="mt-1 px-3 py-1 rounded-full bg-[#FFFDF9]/95 border-2 border-[#4A3525] text-[11px] font-black text-[#4A3525] shadow">
                {hud.zoneBanner}
              </div>
            )}
          </div>

          {/* Góc trái dưới: Huy hiệu Buff tương phản cao (nền kem ấm #FFF8EE, viền nâu #4A3525, thanh tiến độ rõ) */}
          <div
            className="absolute left-2.5 z-20 flex flex-col gap-1.5 pointer-events-none"
            style={{ bottom: 'max(env(safe-area-inset-bottom), 14px)' }}
          >
            {hud.magnetTimer > 0 && (
              <div className="px-2.5 py-1 rounded-xl bg-[#FFF8EE] border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] min-w-[74px]">
                <div className="flex items-center justify-between gap-1.5">
                  <RunnerUpgradeIconSvg upgradeId="magnet" size={18} />
                  <span className="text-xs font-black tabular-nums text-[#B91C1C]">
                    {hud.magnetTimer}s
                  </span>
                </div>
                <div className="mt-0.5 h-1 rounded-full bg-[#FDE2E2] overflow-hidden">
                  <div className="h-full bg-[#EF4444]" style={{ width: `${Math.min(100, (hud.magnetTimer / 12) * 100)}%` }} />
                </div>
              </div>
            )}
            {hud.springTimer > 0 && (
              <div className="px-2.5 py-1 rounded-xl bg-[#FFF8EE] border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] min-w-[74px]">
                <div className="flex items-center justify-between gap-1.5">
                  <RunnerUpgradeIconSvg upgradeId="spring_shoes" size={18} />
                  <span className="text-xs font-black tabular-nums text-[#15803D]">
                    {hud.springTimer}s
                  </span>
                </div>
                <div className="mt-0.5 h-1 rounded-full bg-[#DCFCE7] overflow-hidden">
                  <div className="h-full bg-[#22C55E]" style={{ width: `${Math.min(100, (hud.springTimer / 12) * 100)}%` }} />
                </div>
              </div>
            )}
            {hud.jetpackTimer > 0 && (
              <div className="px-2.5 py-1 rounded-xl bg-[#FFF8EE] border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] min-w-[74px]">
                <div className="flex items-center justify-between gap-1.5">
                  <RunnerUpgradeIconSvg upgradeId="jetpack" size={18} />
                  <span className="text-xs font-black tabular-nums text-[#1D4ED8]">
                    {hud.jetpackTimer}s
                  </span>
                </div>
                <div className="mt-0.5 h-1 rounded-full bg-[#DBEAFE] overflow-hidden">
                  <div className="h-full bg-[#3B82F6]" style={{ width: `${Math.min(100, (hud.jetpackTimer / 10) * 100)}%` }} />
                </div>
              </div>
            )}
            {hud.doubleScoreTimer > 0 && (
              <div className="px-2.5 py-1 rounded-xl bg-[#FEF9C3] border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] min-w-[74px]">
                <div className="flex items-center justify-between gap-1.5">
                  <RunnerUpgradeIconSvg upgradeId="double_score" size={18} />
                  <span className="text-xs font-black tabular-nums text-[#9A3412]">
                    {hud.doubleScoreTimer}s
                  </span>
                </div>
                <div className="mt-0.5 h-1 rounded-full bg-[#FDE68A] overflow-hidden">
                  <div className="h-full bg-[#D97706]" style={{ width: `${Math.min(100, (hud.doubleScoreTimer / 12) * 100)}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Góc phải dưới: Nút kích hoạt Ván Trượt 2D sắc nét */}
          <div
            className="absolute right-3 z-20"
            style={{ bottom: 'max(env(safe-area-inset-bottom), 14px)' }}
          >
            <button
              type="button"
              onClick={activateHoverboard}
              disabled={hud.boardTimer > 0 || hud.boardCooldown > 0}
              className={`w-[60px] h-[60px] rounded-2xl border-2 border-[#4A3525] flex flex-col items-center justify-center shadow-[0_3px_0_#4A3525] active:translate-y-0.5 ${
                hud.boardTimer > 0
                  ? 'bg-[#38BDF8] text-white'
                  : hud.boardCooldown > 0
                  ? 'bg-[#E2E8F0]/95 text-[#475569]'
                  : 'bg-[#FFF8EE] text-[#4A3525]'
              }`}
              title="Kích hoạt Ván Trượt (Chạm đúp hoặc Space)"
            >
              <BoardSvg boardId={progress.equippedBoard} size={42} />
              <span className="text-[10px] font-black leading-none mt-0.5 tracking-wide">
                {hud.boardTimer > 0
                  ? `${hud.boardTimer}s`
                  : hud.boardCooldown > 0
                  ? `${hud.boardCooldown}s`
                  : 'VÁN'}
              </span>
            </button>
          </div>
        </>
      )}

      {/* ================================================================= */}
      {/* OVERLAY HỒI SINH HARDCORE (TỐI ĐA 1 LẦN/VÁN — ĐẾM NGƯỢC 3s)        */}
      {/* ================================================================= */}
      {phase === 'revive' && (
        <div className="absolute inset-0 z-40 bg-[#1E140E]/70 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[310px] rounded-3xl bg-[#FFF9F2] border-[3px] border-[#4A3525] p-4 text-center shadow-2xl space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FEE2E2] border-2 border-[#EF4444] text-xl font-black text-[#DC2626]">
              {reviveCountdown}
            </div>
            <div>
              <h3 className="text-base font-black text-[#4A3525]">Cứu Tôm Chạy Tiếp?</h3>
              <p className="text-xs text-[#7A5C43] mt-0.5">
                Chỉ được hồi sinh <b>1 lần duy nhất</b> mỗi ván!
              </p>
            </div>

            <div className="space-y-2">
              {freeReviveAvailable && (
                <button
                  type="button"
                  onClick={() => handleRevive(true)}
                  className="w-full py-2.5 rounded-2xl bg-[#22C55E] text-white font-black text-xs border-2 border-[#4A3525] shadow-[0_3px_0_#4A3525] active:translate-y-0.5"
                >
                  Dùng Vé Miễn Phí (1 lần/ngày)
                </button>
              )}

              <button
                type="button"
                disabled={!canFishRevive}
                onClick={() => handleRevive(false)}
                className={`w-full py-2.5 rounded-2xl font-black text-xs border-2 flex items-center justify-center gap-1.5 ${
                  canFishRevive
                    ? 'bg-[#F59E0B] text-white border-[#4A3525] shadow-[0_3px_0_#4A3525] active:translate-y-0.5'
                    : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                }`}
              >
                <span>Hồi Sinh</span>
                <GoldenFishSvg size={15} />
                <span>{REVIVE_FISH_COST}</span>
              </button>

              <button
                type="button"
                onClick={finalizeRun}
                className="w-full py-2 rounded-2xl bg-white text-[#7A5C43] font-black text-xs border-2 border-[#4A3525]/25"
              >
                Kết Thúc Ván
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TỔNG KẾT VÁN CHẠY (GAME OVER)                                     */}
      {/* ================================================================= */}
      {phase === 'gameover' && runSummary && (
        <div className="absolute inset-0 z-40 bg-[#1E140E]/70 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[325px] rounded-3xl bg-[#FFF9F2] border-[3px] border-[#4A3525] p-4 shadow-2xl space-y-3 text-[#4A3525]">
            <div className="text-center">
              <div className="text-[11px] font-black uppercase tracking-wider text-[#D97706]">
                {runSummary.mode === 'daily' ? 'Tổng Kết Đề Thi Ngày' : 'Tổng Kết Ván Chạy'}
              </div>
              <div className="text-3xl font-black tabular-nums mt-0.5">
                {runSummary.score.toLocaleString()}
              </div>
              {runSummary.isNewBest && (
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#FEF08A] border border-[#4A3525] text-[10px] font-black text-[#92400E]">
                  KỶ LỤC MỚI!
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="p-2 rounded-2xl bg-white border border-[#4A3525]/20">
                <div className="text-[10px] font-bold text-[#8B6B52]">Quãng đường</div>
                <div className="text-sm font-black">{runSummary.distance}m</div>
              </div>
              <div className="p-2 rounded-2xl bg-[#FEF3C7] border border-[#4A3525]/20">
                <div className="text-[10px] font-bold text-[#92400E]">Cá Vàng</div>
                <div className="text-sm font-black flex items-center justify-center gap-0.5">
                  <GoldenFishSvg size={14} />+{runSummary.fishGain}
                </div>
              </div>
              <div className="p-2 rounded-2xl bg-white border border-[#4A3525]/20">
                <div className="text-[10px] font-bold text-[#8B6B52]">Sát Nút</div>
                <div className="text-sm font-black">{runSummary.nearMiss}</div>
              </div>
            </div>

            {runSummary.missionSetCleared && (
              <div className="p-2 rounded-2xl bg-[#DCFCE7] border-2 border-[#16A34A] text-center text-xs font-black text-[#15803D]">
                Thăng cấp Hệ Số Điểm lên x{runSummary.newMult} & +120 Cá Vàng!
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPhase('hub')}
                className="py-2.5 rounded-2xl bg-white text-[#4A3525] font-black text-xs border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] active:translate-y-0.5"
              >
                Garage / Quà
              </button>
              <button
                type="button"
                onClick={() => startRun(runSummary.mode)}
                className="py-2.5 rounded-2xl bg-[#FF8A5B] text-white font-black text-xs border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] active:translate-y-0.5"
              >
                Chạy Lại ▶
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LOBBY / GARAGE 4 TAB (VÁN TRƯỢT • NÂNG CẤP • NHIỆM VỤ • CO-OP)    */}
      {/* ================================================================= */}
      {phase === 'hub' && (
        <RunnerHubModal
          progress={progress}
          playerRole={playerRole}
          myName={myName}
          partnerName={partnerName}
          onStartRun={(mode) => startRun(mode)}
          onBuyBoard={handleBuyBoard}
          onEquipBoard={handleEquipBoard}
          onBuyUpgrade={handleBuyUpgrade}
          onClaimMochiDaily={handleClaimMochiDaily}
          onClaimWeeklyMilestone={handleClaimWeeklyMilestone}
          onExit={onExit}
        />
      )}
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(runnerContent, document.body);
  }
  return runnerContent;
}
