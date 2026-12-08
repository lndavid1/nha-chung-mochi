// Bá»™ mÃ¡y mÃ´ phá»ng 60fps Zero-GC vÃ²ng láº·p 7 bÆ°á»›c chuáº©n *Sushi Empire Tycoon*:
// 1. Xe Ä‘áº¿n/Äi bá»™ -> 2. Xáº¿p hÃ ng Lá»… tÃ¢n -> 3. Ngá»“i gá»i mÃ³n -> 4. Bá»“i bÃ n ghi Ä‘Æ¡n ->
// 5. Äáº§u báº¿p thÃ¡i sushi ra cá»­a báº¿p -> 6. Bá»“i bÃ n bÃª khay phá»¥c vá»¥ & khÃ¡ch Äƒn tráº£ tiá»n ->
// 7. Äá»ƒ láº¡i chá»“ng Ä‘Ä©a báº©n & Bá»“i bÃ n dá»n vá» bá»“n rá»­a (hoáº·c ngÆ°á»i chÆ¡i cháº¡m tay dá»n 1 cháº¡m!)
import {
  WORLD_W,
  WORLD_H,
  SUSHI_TABLES,
  SUSHI_SPOTS,
  SUSHI_DISHES,
  getDishesForLocation,
  getCurrencySymbol,
  getDishById,
  getDishPrice,
  getTableTipMultiplier,
  getCookDurationSec,
  getReceptionDurationSec,
  getWaiterMoveSpeed,
  getWaiterCleanDurationSec,
  checkDishIngredients,
  estimateLocationIncomePerMinute,
  getSushiPreviewMode
} from './sushiConfig';
import {
  FARM_PLOTS,
  getFarmPlotsForLocation,
  getIngredientsForLocation,
  COLD_STORAGE_SPOT,
  getIngredientById,
  getFarmPlotById,
  getPlotGrowDurationSec,
  getPlotYieldAmount,
  getColdStorageCap,
  getFarmerMoveSpeed,
  getFarmerCarryCap
} from './sushiFarmConfig';
import {
  KAITEN_AREA,
  KAITEN_SEATS,
  HOT_KITCHEN_AREA,
  VIP_TABLES,
  getVipTablesForLocation,
  getKaitenBeltSpeed,
  getKaitenChefIntervalSec,
  getKaitenGoldPlateChance,
  getHotCookDurationSec,
  getVipLuxuryMultiplier
} from './sushiPhase3Config';
import {
  TAKEAWAY_AREA,
  DELIVERY_DOCK,
  INVESTOR_SPOT,
  SUSHI_MANAGERS,
  createDeliveryOrderSlot,
  getTakeawayPackSec,
  getDeliveryDurationSec,
  getDeliveryRewardMult,
  getManagerPassiveBoost
} from './sushiBusinessConfig';
import { getLocationByIndex } from './sushiLocationsConfig';
import { getResearchBuffs } from './sushiResearchConfig';
import { getOldTownBuffs, OLD_TOWN_AREAS } from './sushiOldTownConfig';
import {
  TEPPAN_WING_CONFIG,
  RAMEN_WING_CONFIG,
  TEAHOUSE_WING_CONFIG,
  KAISEKI_WING_CONFIG,
  getTeppanDishById,
  getTeppanDishPrice,
  getTeppanCookSec,
  getTeppanTableTipMult,
  getRamenDishById,
  getRamenDishPrice,
  getRamenTableTipMult,
  getRamenCookSec,
  getRamenWaiterCapacity,
  getTeahouseDishById,
  getTeahouseDishPrice,
  getTeahouseTableTipMult,
  getTeahouseCookSec,
  getTeahouseWaiterCapacity,
  getKaisekiDishById,
  getKaisekiDishPrice,
  getKaisekiTableTipMult,
  getKaisekiCookSec,
  getKaisekiWaiterCapacity
} from './sushiWingsConfig';
import { getCountryContent } from './sushiCountryContent';

function getDishSpecialtyMult(loc, dishId, seatKind = 'main') {
  const kind = loc?.specialtyKind || 'balanced';
  if (kind === 'vip_all') return 1.5;
  const dish = getDishById(dishId);
  if (kind === 'hot_tea' && (dish.group === 'hot' || dish.group === 'tea')) return 1.35;
  if (kind === 'farm_sushi' && dish.group === 'sushi') return 1.35;
  if (kind === 'kaiten_delivery' && (seatKind === 'kaiten' || seatKind === 'takeaway' || seatKind === 'delivery')) return 1.45;
  return 1.0;
}

const FUR_COLORS = ['#FFF8EE', '#FDE68A', '#FED7AA', '#E2E8F0', '#FBCFE8'];
const OUTFIT_COLORS = ['#FB7185', '#38BDF8', '#A78BFA', '#34D399', '#F59E0B', '#F472B6'];
const CAR_COLORS = ['#A7F3D0', '#FEF3C7', '#FECDD3', '#BAE6FD', '#FDE68A'];

function moveToward(ent, tx, ty, speed, dt) {
  const dx = tx - ent.gx;
  const dy = ty - ent.gy;
  const dist = Math.hypot(dx, dy);
  const step = speed * dt;
  // Chá»‘ng rung giáº­t / vÆ°á»£t quÃ¡ Ä‘iá»ƒm Ä‘Ã­ch á»Ÿ FPS biáº¿n Ä‘á»™ng trÃªn iPhone!
  if (dist <= Math.max(step * 1.15, 0.28)) {
    ent.gx = tx;
    ent.gy = ty;
    ent.moving = false;
    return true;
  }
  ent.gx += (dx / dist) * step;
  ent.gy += (dy / dist) * step;
  ent.moving = true;
  return false;
}

// Há»‡ thá»‘ng HÃ nh Lang Waypoint Chá»‘ng XuyÃªn TÆ°á»ng cho Bá»“i bÃ n & KhÃ¡ch Ä‘i vÃ o bÃ n
function moveSmart(ent, tx, ty, speed, dt) {
  const doors = SUSHI_SPOTS.doors;
  // 1) Äi vÃ o hoáº·c ra khá»i Gian PhÃ²ng VIP cÃ¡nh TÃ¢y (gx < -1.2) -> Äi qua cáº§u Engawa (gy = 5.8)!
  const inVipNow = ent.gx < -1.1;
  const targetVip = tx < -1.1;
  if (inVipNow !== targetVip) {
    const midX = inVipNow ? -1.4 : 0.45;
    if (Math.abs(ent.gy - 5.8) > 0.45 && ((inVipNow && ent.gx < -1.6) || (!inVipNow && ent.gx > 0.6))) {
      return moveToward(ent, midX, 5.8, speed, dt) && false;
    }
    const bridgeTarget = targetVip ? doors.vipEntryRoom : doors.vipEntryHall;
    return moveToward(ent, bridgeTarget.gx, bridgeTarget.gy, speed, dt) && false;
  }
  // 1B) Äi vÃ o hoáº·c ra khá»i PhÃ²ng VIP SÃ¢n VÆ°á»n cÃ¡nh ÄÃ´ng cá»§a Phá»‘ Cá»• (gx > 18.6, gy <= 11.0) -> Qua cáº§u gá»— Engawa (18.7, 4.8) & cá»­a BÄƒng Chuyá»n (12.2, 7.6)!
  const inEastVipNow = ent.gx > 18.6 && ent.gy <= 11.2;
  const targetEastVip = tx > 18.6 && ty <= 11.2;
  if (inEastVipNow !== targetEastVip && ent.gy <= 11.3 && ty <= 11.3) {
    if (targetEastVip) {
      if (ent.gx < 12.2) {
        if (Math.abs(ent.gy - 7.6) > 0.55) {
          return moveToward(ent, 11.6, 7.6, speed, dt) && false;
        }
        return moveToward(ent, 12.6, 7.6, speed, dt) && false;
      }
      if (Math.abs(ent.gy - 4.8) > 0.55 && ent.gx < 18.0) {
        return moveToward(ent, 17.5, 4.8, speed, dt) && false;
      }
      return moveToward(ent, 19.8, 4.8, speed, dt) && false;
    } else {
      if (Math.abs(ent.gy - 4.8) > 0.55 && ent.gx > 19.6) {
        return moveToward(ent, 19.8, 4.8, speed, dt) && false;
      }
      return moveToward(ent, 17.4, 4.8, speed, dt) && false;
    }
  }
  // 2) Äi vÃ o hoáº·c ra khá»i Gian BÄƒng Chuyá»n cÃ¡nh ÄÃ´ng-Nam (gx > 12.2, gy >= 4.0) -> Äi qua cá»­a thÃ´ng (12.2, 7.6)!
  const inKaitenNow = ent.gx > 12.2 && ent.gx <= 18.6 && ent.gy >= 4.0 && ent.gy <= 11.2;
  const targetKaiten = tx > 12.2 && tx <= 18.6 && ty >= 4.0 && ty <= 11.2;
  if (inKaitenNow !== targetKaiten && ent.gy <= 11.3 && ty <= 11.3) {
    const doorPt = targetKaiten ? doors.kaitenEntryRoom : doors.kaitenEntryHall;
    if (Math.abs(ent.gy - 7.6) > 0.55) {
      return moveToward(ent, inKaitenNow ? 12.5 : 11.6, 7.6, speed, dt) && false;
    }
    return moveToward(ent, doorPt.gx, doorPt.gy, speed, dt) && false;
  }
  // 3) Äi tá»« vá»‰a hÃ¨ ngoÃ i vÃ o trong quÃ¡n qua Ä‘Ãºng Cá»­a VÃ o (ná»­a trÃ¡i cá»­a Noren gx = 3.4)
  const outsideNow = ent.gy > 11.4;
  const targetInside = ty < 10.9 && tx >= -6.5 && tx <= 27.6;
  if (outsideNow && targetInside) {
    if (Math.abs(ent.gx - 3.4) > 0.65) {
      return moveToward(ent, 3.4, 11.8, speed, dt) && false;
    }
    return moveToward(ent, 3.4, 10.4, speed, dt) && false;
  }
  return moveToward(ent, tx, ty, speed, dt);
}

// ÄÆ°á»ng Ä‘i NÃ´ng dÃ¢n Ä‘á»™c láº­p 100% trÃªn lá»‘i Ä‘Ã¡ sÃ¢n trÃ¡i -> cá»­a trá»‡t Kho Láº¡nh (gx: 1.45, gy: -2.8), NGOÃ€I 100% mÃ¡i xanh!
function moveFarmerSafe(fm, tx, ty, speed, dt) {
  const cor = COLD_STORAGE_SPOT.corridorNodes;
  const inFarmNow = fm.gy <= -6.5;
  const targetFarm = ty <= -6.5;

  if (inFarmNow && !targetFarm) {
    // Äang trong Khu VÆ°á»n -> Ä‘i dá»c trá»¥c Ä‘Ã¡ ngang gy=-6.95 vá» Cá»•ng Khu VÆ°á»n gx=1.45 rá»“i tháº³ng xuá»‘ng cá»­a trá»‡t!
    if (Math.abs(fm.gx - cor.gate.gx) > 0.45) {
      return moveToward(fm, cor.gate.gx, cor.farmAxisY, speed, dt) && false;
    }
    return moveToward(fm, cor.drop.gx, cor.drop.gy, speed, dt);
  }
  if (!inFarmNow && targetFarm) {
    // Äang á»Ÿ sÃ¢n cá»­a trá»‡t Kho Láº¡nh -> Ä‘i tháº³ng dá»c lá»‘i Ä‘Ã¡ gx=1.45 lÃªn qua Cá»•ng Khu VÆ°á»n (-6.95) trÆ°á»›c khi ráº½ vÃ o luá»‘ng!
    if (fm.gy > -6.5) {
      return moveToward(fm, cor.gate.gx, cor.farmAxisY, speed, dt) && false;
    }
  }
  const reached = moveToward(fm, tx, ty, speed, dt);
  // KhÃ³a cá»©ng khÃ´ng cho NÃ´ng dÃ¢n láº¥n sang mÃ¡i xanh Kho Láº¡nh hoáº·c tÆ°á»ng nhÃ  hÃ ng!
  if (fm.gy > -5.5 && fm.gx > 1.85) fm.gx = 1.85;
  if (fm.gy > -2.3) fm.gy = -2.3;
  return reached;
}

// Bá»™ GiÃ¡m SÃ¡t Anti-Stuck Watchdog (tÃ¹y chá»‰nh ngÆ°á»¡ng giÃ¢y cho tá»«ng loáº¡i NPC)
function checkStuck(ent, dt, isMovingState, limitSec = 2.0) {
  if (!isMovingState) {
    ent.stuckTimer = 0;
    ent.lastGx = ent.gx;
    ent.lastGy = ent.gy;
    return false;
  }
  const moved = Math.hypot(ent.gx - (ent.lastGx ?? ent.gx), ent.gy - (ent.lastGy ?? ent.gy));
  if (moved > 0.1) {
    ent.stuckTimer = 0;
    ent.lastGx = ent.gx;
    ent.lastGy = ent.gy;
    return false;
  }
  ent.stuckTimer = (ent.stuckTimer || 0) + dt;
  if (ent.stuckTimer >= limitSec) {
    ent.stuckTimer = 0;
    ent.lastGx = ent.gx;
    ent.lastGy = ent.gy;
    return true;
  }
  return false;
}

// Khá»Ÿi táº¡o chuá»—i Waypoint Äi Ra chuáº©n xÃ¡c & giáº£i phÃ³ng bÃ n ngay láº­p tá»©c (Táº®T cháº·n tÆ°á»ng & va cháº¡m 100%!)
function startCustomerLeaving(sim, c, isTakeaway = false) {
  if (c.tableId) {
    const rt = getSeatObj(sim, c.seatKind, c.tableId);
    if (rt && rt.occupiedBy === c.id) rt.occupiedBy = null;
  }
  c.sitting = false;
  c.tableId = null;
  c.state = 'leaving';
  c.leaveTimer = 0;
  c.stuckTimer = 0;
  c.fadeAlpha = 1;
  c.wpIndex = 0;

  if (isTakeaway) {
    c.exitWaypoints = [{ gx: 11.5, gy: 12.9 }, SUSHI_SPOTS.sidewalkDespawn];
  } else if (c.gx < -1.1) {
    c.exitWaypoints = [
      { gx: -1.8, gy: 5.8 },
      { gx: 0.7, gy: 5.8 },
      { gx: 4.45, gy: 7.5 },
      SUSHI_SPOTS.exitDoorIn,
      SUSHI_SPOTS.exitDoorOut,
      SUSHI_SPOTS.sidewalkDespawn
    ];
  } else if (c.gx > 18.2 && c.gy <= 11.2) {
    // Rá»i PhÃ²ng VIP SÃ¢n VÆ°á»n cÃ¡nh ÄÃ´ng (loc_0) qua Cáº§u Engawa -> Cá»­a BÄƒng Chuyá»n -> Cá»­a Ra Noren!
    c.exitWaypoints = [
      { gx: 19.6, gy: 4.8 },
      { gx: 17.2, gy: 4.8 },
      { gx: 12.4, gy: 7.6 },
      { gx: 11.1, gy: 7.6 },
      { gx: 4.45, gy: 9.0 },
      SUSHI_SPOTS.exitDoorIn,
      SUSHI_SPOTS.exitDoorOut,
      SUSHI_SPOTS.sidewalkDespawn
    ];
  } else if (c.gx > 12.1 && c.gy <= 11.2) {
    c.exitWaypoints = [
      { gx: 12.4, gy: 7.6 },
      { gx: 11.1, gy: 7.6 },
      { gx: 4.45, gy: 9.0 },
      SUSHI_SPOTS.exitDoorIn,
      SUSHI_SPOTS.exitDoorOut,
      SUSHI_SPOTS.sidewalkDespawn
    ];
  } else if (c.gy < 11.2) {
    c.exitWaypoints = [SUSHI_SPOTS.exitDoorIn, SUSHI_SPOTS.exitDoorOut, SUSHI_SPOTS.sidewalkDespawn];
  } else {
    c.exitWaypoints = [SUSHI_SPOTS.sidewalkDespawn];
  }

  if (c.carId) {
    const car = sim.cars.find((k) => k.id === c.carId && k.active);
    if (car) car.waitTimer = Math.min(car.waitTimer, 2.5);
  }
}

export function createSushiSimulation(state) {
  const tables = {};
  SUSHI_TABLES.forEach((t) => {
    tables[t.id] = {
      id: t.id,
      gx: t.gx,
      gy: t.gy,
      occupiedBy: null, // customer id
      dirty: false,
      dirtyAge: 0,
      cleaningBy: null, // waiter id
      servedDish: null
    };
  });

  // Object Pool cá»‘ Ä‘á»‹nh cho KhÃ¡ch (26), Xe (10), ÄÄ©a BÄƒng Chuyá»n (16), Chá»¯ ná»•i (20) -> 0 GC trong 60fps!
  const customers = Array.from({ length: 26 }, (_, i) => ({
    id: `c_${i}`,
    active: false,
    role: 'customer',
    isVip: false,
    isCritic: false,
    criticTimer: 0,
    carryingKraft: false,
    vipOutfit: i % 2 === 0 ? '#F472B6' : '#312E81',
    vipPatience: 0,
    vipTipEarned: false,
    gx: 3.2,
    gy: 11.0,
    targetGx: 3.2,
    targetGy: 8.7,
    moving: false,
    sitting: false,
    state: 'idle', // walking_in | queued | walking_to_table | reading_menu | waiting_order | ordered | kaiten_wait | eating | leaving
    seatKind: 'main', // 'main' | 'vip' | 'kaiten'
    tableId: null,
    dishId: null,
    plateTier: null,
    platesLeft: 1,
    carId: null,
    timer: 0,
    progressPct: 0,
    progressColor: '#F59E0B',
    furColor: FUR_COLORS[i % FUR_COLORS.length],
    outfitColor: OUTFIT_COLORS[i % OUTFIT_COLORS.length],
    seed: i * 1.7
  }));

  const kaitenSeats = {};
  KAITEN_SEATS.forEach((s) => {
    kaitenSeats[s.id] = { id: s.id, gx: s.gx, gy: s.gy, beltT: s.beltT, occupiedBy: null, dirty: false, dirtyAge: 0, cleaningBy: null };
  });
  const kaitenPlates = Array.from({ length: 16 }, (_, i) => ({
    id: `kp_${i}`,
    active: false,
    t: 0,
    dishId: 'nigiri_salmon',
    plateTier: 'blue'
  }));
  const vipTables = {};
  const activeVipDefs = getVipTablesForLocation(state?.currentLocation || 0);
  activeVipDefs.forEach((vt) => {
    vipTables[vt.id] = { id: vt.id, gx: vt.gx, gy: vt.gy, occupiedBy: null, dirty: false, dirtyAge: 0, cleaningBy: null, servedDish: null };
  });

  const cars = Array.from({ length: 10 }, (_, i) => ({
    id: `car_${i}`,
    isCar: true,
    active: false,
    slotIdx: -1,
    gx: -7,
    gy: 13.6,
    state: 'arriving', // arriving | parked | leaving
    color: CAR_COLORS[i % CAR_COLORS.length],
    waitTimer: 0
  }));

  const floaters = Array.from({ length: 20 }, () => ({
    active: false,
    gx: 0,
    gy: 0,
    offsetY: 0,
    text: '',
    color: '#FEF08A',
    life: 0,
    maxLife: 1.0
  }));

  const petals = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 97) % WORLD_W,
    y: (i * 73) % WORLD_H,
    vx: 10 + (i % 4) * 4,
    vy: 14 + (i % 3) * 5,
    size: 3 + (i % 3),
    rot: i * 0.7,
    color: i % 2 === 0 ? 'rgba(249, 168, 212, 0.75)' : 'rgba(252, 231, 243, 0.8)'
  }));

  const koiFish = [
    { rx: 56, ry: 22, speed: 0.9, phase: 0, color: '#F97316' },
    { rx: 40, ry: 16, speed: -1.1, phase: 1.8, color: '#FFFDF9' },
    { rx: 66, ry: 25, speed: 0.75, phase: 3.4, color: '#EF4444' },
    { rx: 32, ry: 13, speed: 1.25, phase: 5.1, color: '#FACC15' }
  ];

  const curLocIdx = state?.currentLocation || 0;
  const country = getCountryContent(curLocIdx);
  const previewMode = getSushiPreviewMode();
  const isFarmPreview = previewMode === 'farm';
  const isItalyPreview = previewMode === 'italy' && curLocIdx === 1;
  const isPhase3Preview =
    previewMode === 'phase3' ||
    previewMode === 'phase4' ||
    previewMode === 'phase5' ||
    previewMode === 'palace' ||
    isItalyPreview;
  const isPhase4Preview = previewMode === 'phase4';
  const farmPlots = {};
  country.farmPlots.forEach((p) => {
    const unlocked = Boolean(state?.farm?.plots?.[p.id]?.unlocked);
    const startReady = isFarmPreview && (p.id === 'fish_dock' || p.id === 'rice_paddy');
    farmPlots[p.id] = {
      id: p.id,
      unlocked,
      progress: startReady ? 1 : unlocked ? 0.45 : 0,
      isReady: startReady,
      claimedBy: null
    };
  });

  const scooters = DELIVERY_DOCK.slots.map((sl, i) => ({
    id: `sc_${i}`,
    isScooter: true,
    slotIdx: i,
    active: Boolean(state?.takeaway?.unlocked) && i < (state?.delivery?.scooters || 1),
    gx: sl.gx,
    gy: sl.gy,
    homeGx: sl.gx,
    homeGy: sl.gy,
    state: 'parked', // parked | out | returning
    orderId: null
  }));

  const managers = country.managers.map((m, i) => ({
    id: m.id,
    role: 'manager',
    active: (state?.managers?.[m.id]?.level || 0) > 0,
    gx: m.spot.gx,
    gy: m.spot.gy,
    moving: false,
    skillActive: false,
    auraColor: m.color,
    furColor: FUR_COLORS[i % FUR_COLORS.length],
    seed: i * 3.1
  }));

  const deliveryOrders = [
    createDeliveryOrderSlot(0, 1, curLocIdx),
    createDeliveryOrderSlot(1, 2, curLocIdx),
    createDeliveryOrderSlot(2, 3, curLocIdx)
  ];

  const initStockRatios = {};
  country.ingredients.forEach((ing) => {
    initStockRatios[ing.id] = 0.6;
  });

  const sim = {
    tables,
    farmPlots,
    kaitenSeats,
    kaitenPlates,
    vipTables,
    customers,
    cars,
    scooters,
    managers,
    deliveryOrders,
    deliverySeq: 4,
    takeawayStaff: {
      id: 'tw_staff_0',
      role: 'takeaway_staff',
      active: Boolean(state?.takeaway?.unlocked),
      gx: TAKEAWAY_AREA.staffSpot.gx,
      gy: TAKEAWAY_AREA.staffSpot.gy,
      moving: false,
      busyTimer: 0,
      targetCustId: null,
      progressPct: 0,
      progressColor: '#EF4444',
      furColor: '#FFF8EE',
      seed: 5.2
    },
    takeawayQueueIds: [],
    investor: {
      id: 'investor_0',
      role: 'investor',
      active: isPhase4Preview,
      gx: INVESTOR_SPOT.gx,
      gy: INVESTOR_SPOT.gy,
      moving: false,
      timer: isPhase4Preview ? 45 : 0,
      furColor: '#FFF8EE',
      seed: 7.7
    },
    specialVisitorTimer: isPhase4Preview ? 95 : 85,
    criticBuffTimer: 0,
    skillTimers: { chef_manager: 0, hall_manager: 0, farm_manager: 0 },
    skillCooldowns: { chef_manager: 0, hall_manager: 0, farm_manager: 0 },
    chefs: [],
    hotChefs: [],
    kaitenChef: {
      id: 'kchef_0',
      role: 'kaiten_chef',
      active: Boolean(state?.kaiten?.unlocked),
      gx: KAITEN_AREA.chefSpot.gx,
      gy: KAITEN_AREA.chefSpot.gy,
      moving: false,
      cooking: true,
      missingIngredient: null,
      timer: 1.0,
      progressPct: 0,
      progressColor: '#0284C7',
      furColor: '#FFF8EE',
      seed: 4.1
    },
    waiters: [],
    farmers: [],
    receptionist: {
      id: 'rec_0',
      role: 'reception',
      gx: SUSHI_SPOTS.receptionDesk.gx,
      gy: SUSHI_SPOTS.receptionDesk.gy - 0.15,
      moving: false,
      sitting: false,
      furColor: '#FFF8EE',
      progressPct: 0,
      progressColor: '#EC4899',
      seed: 0.5,
      busyTimer: 0,
      targetCustId: null,
      targetTableId: null,
      targetSeatKind: 'main'
    },
    queueIds: [],
    kitchenOrders: [], // { tableId, seatKind, custId, dishId }
    hotOrders: [],     // { tableId, seatKind, custId, dishId }
    passPlates: [],    // { id, tableId, seatKind, custId, dishId, claimedBy, fromHot }
    hotPassPlates: [], // { id, tableId, seatKind, custId, dishId, claimedBy, fromHot }
    floaters,
    petals,
    koiFish,
    renderList: [],
    spawnTimer: 0.6,
    carSpawnTimer: 1.2,
    plateSeq: 1,
    custSpawnCount: 0,
    ambientType: getLocationByIndex(curLocIdx).theme.ambientType,
    locIndex: curLocIdx,
    isItaly: curLocIdx === 1,
    isOldTown: curLocIdx === 0 || curLocIdx === 1,
    oldTownFlags: {
      souvenirMarket: false,
      processingPlant: false,
      sakeStage: false,
      staffLounge: false
    },
    oldTownPassiveTimer: 4.5,
    hotKitchenUnlocked: Boolean(state?.hotKitchen?.unlocked),
    hasZeroStock: false,
    stockRatios: initStockRatios,
    lastStockWarnAt: 0
  };

  // Trong ?sushiPreview=phase4: Ä‘áº·t thÃªm 1 NhÃ  PhÃª BÃ¬nh áº¨m Thá»±c Ä‘ang ngá»“i á»Ÿ BÃ n 2 vá»›i Ä‘á»“ng há»“ 30s!
  if (isPhase4Preview) {
    const critC = sim.customers[2];
    critC.active = true;
    critC.isCritic = true;
    critC.seatKind = 'main';
    critC.tableId = 't2';
    critC.gx = SUSHI_TABLES[1].gx;
    critC.gy = SUSHI_TABLES[1].gy + 0.52;
    critC.sitting = true;
    critC.dishId = 'nigiri_otoro';
    critC.state = 'waiting_order';
    critC.criticTimer = 30;
    sim.tables.t2.occupiedBy = critC.id;
  }

  // Trong ?sushiPreview=farm: táº¡o sáºµn 1 Ä‘Æ¡n Nigiri CÃ¡ Há»“i chá» trong báº¿p Ä‘á»ƒ tháº¥y ngay cáº£nh bÃ¡o thiáº¿u CÃ¡ 0!
  if (isFarmPreview) {
    sim.kitchenOrders.push({ tableId: 't1', seatKind: 'main', custId: 'preview_c', dishId: 'nigiri_salmon' });
  }
  // Trong ?sushiPreview=phase3 hoáº·c italy: tháº£ sáºµn 5 Ä‘Ä©a 3 mÃ u trÃªn bÄƒng chuyá»n + 1 khÃ¡ch VIP + 1 khÃ¡ch BÄƒng Chuyá»n!
  if (isPhase3Preview) {
    const samplePlates = isItalyPreview
      ? [
          { t: 0.08, dishId: 'pizza_margherita', tier: 'blue' },
          { t: 0.28, dishId: 'pizza_prosciutto', tier: 'red' },
          { t: 0.48, dishId: 'bruschetta_fresh', tier: 'blue' },
          { t: 0.68, dishId: 'pizza_truffle', tier: 'gold' },
          { t: 0.88, dishId: 'pizza_quattro', tier: 'red' }
        ]
      : [
          { t: 0.08, dishId: 'nigiri_salmon', tier: 'blue' },
          { t: 0.28, dishId: 'nigiri_otoro', tier: 'red' },
          { t: 0.48, dishId: 'maki_cucumber', tier: 'blue' },
          { t: 0.68, dishId: 'sashimi_shrimp', tier: 'gold' },
          { t: 0.88, dishId: 'nigiri_salmon', tier: 'red' }
        ];
    samplePlates.forEach((sp, i) => {
      sim.kaitenPlates[i].active = true;
      sim.kaitenPlates[i].t = sp.t;
      sim.kaitenPlates[i].dishId = sp.dishId;
      sim.kaitenPlates[i].plateTier = sp.tier;
    });
    // 1 KhÃ¡ch VIP Ä‘ang ngá»“i sáºµn á»Ÿ BÃ n VIP 1
    const vipC = sim.customers[0];
    vipC.active = true;
    vipC.isVip = true;
    vipC.vipOutfit = isItalyPreview ? '#7F1D1D' : '#F472B6';
    vipC.seatKind = 'vip';
    vipC.tableId = 'vip1';
    const vip1Def = getVipTablesForLocation(curLocIdx)[0] || VIP_TABLES[0];
    vipC.gx = vip1Def.gx;
    vipC.gy = vip1Def.gy + 0.48;
    vipC.sitting = true;
    vipC.dishId = isItalyPreview ? 'pasta_carbonara' : 'ramen_tonkotsu';
    vipC.state = 'waiting_order';
    vipC.vipPatience = 18;
    sim.vipTables.vip1.occupiedBy = vipC.id;

    // 1 KhÃ¡ch Ä‘ang ngá»“i sáºµn á»Ÿ gháº¿ BÄƒng Chuyá»n 0 chá» nháº¥c Ä‘Ä©a!
    const ktC = sim.customers[1];
    ktC.active = true;
    ktC.seatKind = 'kaiten';
    ktC.tableId = 'ks0';
    ktC.gx = KAITEN_SEATS[0].gx;
    ktC.gy = KAITEN_SEATS[0].gy;
    ktC.sitting = true;
    ktC.platesLeft = 2;
    ktC.state = 'kaiten_wait';
    sim.kaitenSeats.ks0.occupiedBy = ktC.id;
  }

  syncStaffWithState(sim, state);
  return sim;
}

export function syncStaffWithState(sim, state) {
  const chefCount = Math.max(1, Math.min(6, state?.staff?.chefs || 1));
  while (sim.chefs.length < chefCount) {
    const idx = sim.chefs.length;
    const sp = SUSHI_SPOTS.chefSpots[idx] || SUSHI_SPOTS.chefSpots[0];
    sim.chefs.push({
      id: `chef_${idx}`,
      role: 'chef',
      gx: sp.gx,
      gy: sp.gy,
      homeGx: sp.gx,
      homeGy: sp.gy,
      moving: false,
      cooking: false,
      missingIngredient: null,
      order: null,
      timer: 0,
      duration: 2.4,
      progressPct: 0,
      progressColor: '#F97316',
      furColor: FUR_COLORS[(idx + 1) % FUR_COLORS.length],
      seed: idx * 2.1
    });
  }

  const waiterCount = Math.max(1, Math.min(8, state?.staff?.waiters || 1));
  while (sim.waiters.length < waiterCount) {
    const idx = sim.waiters.length;
    const sp = SUSHI_SPOTS.waiterIdleSpots[idx] || SUSHI_SPOTS.waiterIdleSpots[0];
    sim.waiters.push({
      id: `waiter_${idx}`,
      role: 'waiter',
      gx: sp.gx,
      gy: sp.gy,
      homeGx: sp.gx,
      homeGy: sp.gy,
      moving: false,
      task: 'idle', // idle | take_order | deliver_ticket | pickup_plate | serve_plate | clean_table | dump_dirty
      targetTableId: null,
      targetCustId: null,
      targetPlateId: null,
      orderDishId: null,
      carryingDish: null,
      carryingDirty: false,
      timer: 0,
      duration: 1.0,
      progressPct: 0,
      progressColor: '#22C55E',
      furColor: FUR_COLORS[(idx + 2) % FUR_COLORS.length],
      seed: idx * 1.9
    });
  }

  // Äá»“ng bá»™ Äá»™i NÃ´ng DÃ¢n (1 -> 5 ngÆ°á»i) quanh Cá»­a Trá»‡t SÃ¢n TrÃ¡i Kho Láº¡nh (gx: 1.45, gy: -2.8 â€” ngoÃ i 100% mÃ¡i xanh!)
  const farmerCount = Math.max(1, Math.min(5, state?.farm?.farmers?.count || 1));
  while (sim.farmers.length < farmerCount) {
    const idx = sim.farmers.length;
    const homeGx = COLD_STORAGE_SPOT.dropPoint.gx - (idx % 2) * 0.45;
    const homeGy = COLD_STORAGE_SPOT.dropPoint.gy - 0.5 - Math.floor(idx / 2) * 0.55;
    sim.farmers.push({
      id: `farmer_${idx}`,
      role: 'farmer',
      gx: homeGx,
      gy: homeGy,
      homeGx,
      homeGy,
      moving: false,
      task: 'idle', // idle | to_plot | harvesting | to_storage
      taskAge: 0,
      stuckTimer: 0,
      targetPlotId: null,
      carryingIng: null,
      carryingAmt: 0,
      timer: 0,
      progressPct: 0,
      progressColor: '#22C55E',
      furColor: FUR_COLORS[(idx + 3) % FUR_COLORS.length],
      seed: idx * 2.3
    });
  }

  if (sim.farmPlots) {
    const plotDefs = getFarmPlotsForLocation(state?.currentLocation || 0);
    plotDefs.forEach((p) => {
      if (sim.farmPlots[p.id]) {
        sim.farmPlots[p.id].unlocked = Boolean(state?.farm?.plots?.[p.id]?.unlocked);
      }
    });
  }

  // Äá»“ng bá»™ Äáº§u Báº¿p Báº¿p NÃ³ng (1 -> 3) & Äáº§u Báº¿p BÄƒng Chuyá»n
  sim.hotKitchenUnlocked = Boolean(state?.hotKitchen?.unlocked);
  if (sim.kaitenChef) {
    sim.kaitenChef.active = Boolean(state?.kaiten?.unlocked);
  }
  const hotChefTarget = state?.hotKitchen?.unlocked
    ? Math.max(1, Math.min(4, state?.hotKitchen?.chefs || 1))
    : 0;
  while (sim.hotChefs.length < hotChefTarget) {
    const idx = sim.hotChefs.length;
    const sp = HOT_KITCHEN_AREA.chefSpots[idx] || HOT_KITCHEN_AREA.chefSpots[0];
    sim.hotChefs.push({
      id: `hchef_${idx}`,
      role: 'hot_chef',
      gx: sp.gx,
      gy: sp.gy,
      moving: false,
      cooking: false,
      missingIngredient: null,
      order: null,
      timer: 0,
      duration: 2.4,
      progressPct: 0,
      progressColor: '#EF4444',
      furColor: FUR_COLORS[(idx + 4) % FUR_COLORS.length],
      seed: idx * 2.5
    });
  }

  // Äá»“ng bá»™ Phase 4: NhÃ¢n viÃªn Takeaway, Äá»™i Xe Tay Ga (1..4) & 3 Quáº£n LÃ½
  if (sim.takeawayStaff) {
    sim.takeawayStaff.active = Boolean(state?.takeaway?.unlocked);
  }
  if (sim.scooters) {
    const scCount = state?.takeaway?.unlocked ? Math.max(1, Math.min(8, state?.delivery?.scooters || 1)) : 0;
    for (let i = 0; i < sim.scooters.length; i++) {
      sim.scooters[i].active = i < scCount;
    }
  }
  if (sim.managers) {
    for (let i = 0; i < sim.managers.length; i++) {
      const m = sim.managers[i];
      m.active = (state?.managers?.[m.id]?.level || 0) > 0;
    }
  }
}

// KÃ­ch hoáº¡t Ká»¹ NÄƒng Quáº£n LÃ½ (Nháº­t: Kuro/Hana/Taro | Ã: Marco/Sofia/Luigi)
export function activateManagerSkill(sim, mgrId, state, callbacks) {
  const curLocIdx = state?.currentLocation || 0;
  const country = getCountryContent(curLocIdx);
  const def = country.managers.find((m) => m.id === mgrId);
  if (!def) return false;
  if ((state?.managers?.[mgrId]?.level || 0) <= 0) return false;
  if ((sim.skillTimers[mgrId] || 0) > 0 || (sim.skillCooldowns[mgrId] || 0) > 0) return false;

  const rb = getResearchBuffs(state?.research);
  sim.skillTimers[mgrId] = Math.round(def.skillDur * rb.managerDurMult);
  sim.skillCooldowns[mgrId] = Math.round(def.cooldown * rb.managerCdMult);
  callbacks?.onSound?.('managerSkill');
  emitSushiFloater(sim, def.spot.gx, def.spot.gy, `â˜… ${def.skillName}!`, '#FEF08A');

  // Hiá»‡u á»©ng tá»©c thÃ¬ khi kÃ­ch hoáº¡t:
  if (mgrId === 'hall_manager') {
    // Dá»n sáº¡ch tá»©c thÃ¬ má»i chá»“ng Ä‘Ä©a báº©n trong toÃ n quÃ¡n!
    Object.values(sim.tables || {}).forEach((t) => {
      if (t.dirty) {
        t.dirty = false;
        t.cleaningBy = null;
        emitSushiFloater(sim, t.gx, t.gy, 'Sáº¡ch bÃ³ng! âœ¨', '#86EFAC');
      }
    });
    Object.values(sim.vipTables || {}).forEach((t) => {
      if (t.dirty) {
        t.dirty = false;
        t.cleaningBy = null;
      }
    });
    Object.values(sim.kaitenSeats || {}).forEach((t) => {
      if (t.dirty) {
        t.dirty = false;
        t.cleaningBy = null;
      }
    });
    (sim.teppan?.tables || []).forEach((t) => {
      if (t.dirty) {
        t.dirty = false;
        t.dirtySince = 0;
      }
    });
    (sim.ramen?.tables || []).forEach((t) => {
      if (t.dirty) {
        t.dirty = false;
        t.dirtySince = 0;
      }
    });
    (sim.teahouse?.tables || []).forEach((t) => {
      if (t.dirty) {
        t.dirty = false;
        t.dirtySince = 0;
      }
    });
    (sim.kaiseki?.tables || []).forEach((t) => {
      if (t.dirty) {
        t.dirty = false;
        t.dirtySince = 0;
      }
    });
  } else if (mgrId === 'farm_manager') {
    // ChÃ­n tá»©c thÃ¬ 100% toÃ n bá»™ 4 khu nÃ´ng tráº¡i Ä‘ang má»Ÿ!
    country.farmPlots.forEach((p) => {
      const fp = sim.farmPlots?.[p.id];
      if (fp && fp.unlocked) {
        fp.progress = 1;
        fp.isReady = true;
      }
    });
  }
  return true;
}

// Nháº­n & Ä‘iá»u Xe Tay Ga 2D phÃ³ng ra phá»‘ giao ÄÆ¡n HÃ ng Äáº·c Biá»‡t
export function dispatchDeliveryOrder(sim, orderId, state, callbacks) {
  const ord = sim.deliveryOrders?.find((o) => o.id === orderId && o.status === 'ready');
  if (!ord) return { ok: false, reason: 'ÄÆ¡n khÃ´ng kháº£ dá»¥ng!' };

  const freeScooter = sim.scooters?.find((s) => s.active && s.state === 'parked');
  if (!freeScooter) return { ok: false, reason: 'ChÆ°a cÃ³ Xe Tay Ga ráº£nh!' };

  const stock = state?.coldStorage?.stock || {};
  for (const ingId of Object.keys(ord.req || {})) {
    const need = ord.req[ingId] || 0;
    if ((stock[ingId] ?? 0) < need) {
      return { ok: false, reason: `Thiáº¿u ${getIngredientById(ingId).short} trong Kho Láº¡nh!` };
    }
  }

  // Trá»« nguyÃªn liá»‡u Kho Láº¡nh & phÃ³ng xe ra phá»‘!
  callbacks?.onConsumeRawIngredients?.(ord.req);
  const dur = getDeliveryDurationSec(ord.baseSec, state?.delivery?.speedLv || 1);
  ord.status = 'delivering';
  ord.duration = dur;
  ord.timer = dur;
  freeScooter.state = 'out';
  freeScooter.orderId = ord.id;
  callbacks?.onSound?.('scooterDeliver');
  emitSushiFloater(sim, freeScooter.gx, freeScooter.gy, 'Xuáº¥t phÃ¡t! ðŸ›µ', '#FEF08A');
  return { ok: true };
}

export function emitSushiFloater(sim, gx, gy, text, color = '#FEF08A') {
  for (let i = 0; i < sim.floaters.length; i++) {
    const fl = sim.floaters[i];
    if (!fl.active) {
      fl.active = true;
      fl.gx = gx;
      fl.gy = gy;
      fl.offsetY = 0;
      fl.text = text;
      fl.color = color;
      fl.maxLife = 0.9;
      fl.life = 0.9;
      return;
    }
  }
}

// TÆ°Æ¡ng tÃ¡c 1 cháº¡m: Dá»n Ä‘Ä©a báº©n trÃªn BÃ n ChÃ­nh, BÃ n VIP hoáº·c Gháº¿ BÄƒng Chuyá»n!
export function cleanTableManually(sim, tableId, callbacks) {
  const rt = sim.tables[tableId] || sim.vipTables?.[tableId] || sim.kaitenSeats?.[tableId];
  if (!rt || !rt.dirty) return false;
  rt.dirty = false;
  rt.cleaningBy = null;
  emitSushiFloater(sim, rt.gx, rt.gy, 'Sáº¡ch bÃ³ng! âœ¨', '#86EFAC');
  callbacks?.onSound?.('sushiClear');
  return true;
}

// TÆ°Æ¡ng tÃ¡c 1 cháº¡m Phase 2: Thu hoáº¡ch tay tá»©c thÃ¬ khu nÃ´ng tráº¡i Ä‘ang chÃ­n rá»™!
export function harvestPlotManually(sim, plotId, state, callbacks) {
  const fp = sim.farmPlots?.[plotId];
  const def = getFarmPlotById(plotId);
  if (!fp || !fp.unlocked || !fp.isReady) return false;

  const rb = getResearchBuffs(state?.research);
  const curLocIdx = state?.currentLocation || 0;
  const loc = getLocationByIndex(curLocIdx);
  const ot = curLocIdx === 0 || curLocIdx === 1 ? getOldTownBuffs(state?.oldTownZones) : getOldTownBuffs(null);
  const cap = Math.round(getColdStorageCap(state?.coldStorage?.storageLv || 1) * rb.farmYieldMult) + ot.extraStorageCap;
  const curStock = state?.coldStorage?.stock?.[def.ingredientId] ?? 0;
  if (curStock >= cap) {
    emitSushiFloater(sim, def.gx, def.gy, 'Kho Ä‘Ã£ Ä‘áº§y!', '#FDE68A');
    return true;
  }

  const yieldLv = state?.farm?.plots?.[plotId]?.yieldLv || 1;
  const locFarmMult = loc.specialtyKind === 'farm_sushi' ? 1.4 : 1.0;
  const yieldAmt = Math.max(1, Math.round(getPlotYieldAmount(plotId, yieldLv) * rb.farmYieldMult * locFarmMult));
  const added = Math.min(yieldAmt, cap - curStock);

  fp.isReady = false;
  fp.progress = 0;
  fp.claimedBy = null;

  callbacks?.onAddIngredient?.(def.ingredientId, added);
  callbacks?.onSound?.(plotId === 'fish_dock' ? 'fishSplash' : 'farmHarvest');
  const ing = getIngredientById(def.ingredientId);
  emitSushiFloater(sim, def.gx, def.gy, `+${added} ${ing.short}`, '#86EFAC');
  return true;
}

function spawnCustomer(sim, state, startGx, startGy, carId = null) {
  for (let i = 0; i < sim.customers.length; i++) {
    const c = sim.customers[i];
    if (!c.active) {
      sim.custSpawnCount = (sim.custSpawnCount || 0) + 1;
      const makeVip = Boolean(state?.vipRoom?.unlocked) && sim.custSpawnCount % 3 === 0;
      c.active = true;
      c.isVip = makeVip;
      c.isCritic = false;
      c.criticTimer = 0;
      c.carryingKraft = false;
      c.vipOutfit = sim.custSpawnCount % 2 === 0 ? '#F472B6' : '#312E81';
      c.vipPatience = 0;
      c.vipTipEarned = false;
      c.seatKind = 'main';
      c.gx = startGx;
      c.gy = startGy;
      c.moving = true;
      c.sitting = false;
      c.state = 'walking_in';
      c.tableId = null;
      c.dishId = null;
      c.plateTier = null;
      c.platesLeft = 1;
      c.carId = carId;
      c.timer = 0;
      c.leaveTimer = 0;
      c.fadeAlpha = 1;
      c.exitWaypoints = null;
      c.wpIndex = 0;
      c.progressPct = 0;
      c.furColor = FUR_COLORS[Math.floor(Math.random() * FUR_COLORS.length)];
      c.outfitColor = OUTFIT_COLORS[Math.floor(Math.random() * OUTFIT_COLORS.length)];
      return c;
    }
  }
  return null;
}

function pickUnlockedDish(state, preferHighValue = false, groupFilter = null) {
  const dishDefs = getDishesForLocation(state?.currentLocation || 0);
  const unlocked = dishDefs.filter((d) => {
    if (!state?.kitchen?.dishes?.[d.id]?.unlocked) return false;
    if (d.group === 'hot' && !state?.hotKitchen?.unlocked) return false;
    if (groupFilter && d.group !== groupFilter) return false;
    return true;
  });
  if (unlocked.length === 0) return dishDefs[0].id;
  if (preferHighValue && unlocked.length > 2) {
    // KhÃ¡ch VIP Æ°u tiÃªn gá»i mÃ³n giÃ¡ trá»‹ cao (ná»­a sau thá»±c Ä‘Æ¡n)
    const highPool = unlocked.slice(Math.floor(unlocked.length * 0.4));
    return highPool[Math.floor(Math.random() * highPool.length)].id;
  }
  return unlocked[Math.floor(Math.random() * unlocked.length)].id;
}

function getSeatObj(sim, seatKind, tableId) {
  if (seatKind === 'vip') return sim.vipTables?.[tableId];
  if (seatKind === 'kaiten') return sim.kaitenSeats?.[tableId];
  return sim.tables?.[tableId];
}

// =========================================================================
// VÃ’NG Láº¶P MÃ” PHá»ŽNG 60FPS ZERO-GC
// =========================================================================
export function stepSushiSimulation(sim, state, dt, callbacks) {
  // 1) Cáº­p nháº­t cÃ¡nh hoa anh Ä‘Ã o rÆ¡i cháº­m & chá»¯ ná»•i
  for (let i = 0; i < sim.petals.length; i++) {
    const pt = sim.petals[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.rot += dt * 1.4;
    if (pt.x > WORLD_W + 20) pt.x = -20;
    if (pt.y > WORLD_H + 20) {
      pt.y = -20;
      pt.x = Math.random() * WORLD_W;
    }
  }
  for (let i = 0; i < sim.floaters.length; i++) {
    const fl = sim.floaters[i];
    if (!fl.active) continue;
    fl.offsetY -= 28 * dt;
    fl.life -= dt;
    if (fl.life <= 0) fl.active = false;
  }

  // 1B) PHASE 4: Äáº¾M NGÆ¯á»¢C Ká»¸ NÄ‚NG QUáº¢N LÃ, BUFF PHÃŠ BÃŒNH & KHÃCH Äáº¶C BIá»†T (PHÃŠ BÃŒNH / Äáº¦U TÆ¯)
  if (sim.criticBuffTimer > 0) sim.criticBuffTimer = Math.max(0, sim.criticBuffTimer - dt);
  SUSHI_MANAGERS.forEach((m) => {
    if (sim.skillTimers[m.id] > 0) sim.skillTimers[m.id] = Math.max(0, sim.skillTimers[m.id] - dt);
    if (sim.skillCooldowns[m.id] > 0) sim.skillCooldowns[m.id] = Math.max(0, sim.skillCooldowns[m.id] - dt);
    const mgrEnt = sim.managers?.find((e) => e.id === m.id);
    if (mgrEnt) mgrEnt.skillActive = sim.skillTimers[m.id] > 0;
  });

  const chefSkillOn = (sim.skillTimers?.chef_manager || 0) > 0;
  const hallSkillOn = (sim.skillTimers?.hall_manager || 0) > 0;
  const farmSkillOn = (sim.skillTimers?.farm_manager || 0) > 0;
  const chefPassive = getManagerPassiveBoost('chef_manager', state?.managers?.chef_manager?.level || 0);
  const hallPassive = getManagerPassiveBoost('hall_manager', state?.managers?.hall_manager?.level || 0);
  const farmPassive = getManagerPassiveBoost('farm_manager', state?.managers?.farm_manager?.level || 0);
  const curLocIdx = state?.currentLocation || 0;
  const loc = getLocationByIndex(curLocIdx);
  const country = getCountryContent(curLocIdx);
  const curSym = getCurrencySymbol(curLocIdx);
  const rb = getResearchBuffs(state?.research);
  const hasEightZones = curLocIdx === 0 || curLocIdx === 1;
  const ot = hasEightZones ? getOldTownBuffs(state?.oldTownZones) : getOldTownBuffs(null);
  // VÃ²ng láº·p 7 bÆ°á»›c tháº­t cho Sáº£nh Báº¿p NÆ°á»›ng Teppanyaki (loc_0)
  stepTeppanWingSimulation(sim, state, dt, callbacks, rb);
  stepRamenWingSimulation(sim, state, dt, callbacks, rb);
  stepTeahouseWingSimulation(sim, state, dt, callbacks, rb);
  stepKaisekiWingSimulation(sim, state, dt, callbacks, rb);
  sim.locIndex = curLocIdx;
  sim.isItaly = curLocIdx === 1;
  sim.isOldTown = hasEightZones;
  sim.oldTownFlags = {
    souvenirMarket: hasEightZones && (state?.oldTownZones?.souvenirMarket?.level || 0) > 0,
    processingPlant: hasEightZones && (state?.oldTownZones?.processingPlant?.level || 0) > 0,
    sakeStage: hasEightZones && (state?.oldTownZones?.sakeStage?.level || 0) > 0,
    staffLounge: hasEightZones && (state?.oldTownZones?.staffLounge?.level || 0) > 0
  };
  sim.ambientType = loc.theme.ambientType;
  // Há»‡ sá»‘ cá»™ng dá»“n (Additive) chá»‘ng láº¡m phÃ¡t doanh thu khi má»Ÿ Ä‘á»§ nhiá»u khu/nghiÃªn cá»©u
  const criticBonus = sim.criticBuffTimer > 0 ? 0.25 : 0;
  const hallTipBonus = hallSkillOn ? 1.0 : 0;

  // Doanh thu phá»¥ thá»¥ Ä‘á»™ng tá»« Chá»£ & Quáº§y Bar (má»—i 5s báº¯n chá»¯ bay, GIá»šI Háº N TRáº¦N <= 22% doanh thu phá»¥c vá»¥ chÃ­nh!)
  if (hasEightZones && (ot.marketPassivePerMin > 0 || ot.sakePassivePerMin > 0)) {
    sim.oldTownPassiveTimer = (sim.oldTownPassiveTimer || 5) - dt;
    if (sim.oldTownPassiveTimer <= 0) {
      sim.oldTownPassiveTimer = 5;
      const rawPassivePerMin = ot.marketPassivePerMin + ot.sakePassivePerMin;
      const locEstPerMin = estimateLocationIncomePerMinute(state, curLocIdx, state?.research || {});
      const maxPassivePerMin = Math.max(45, Math.round(locEstPerMin * 0.22));
      const scale = rawPassivePerMin > maxPassivePerMin ? maxPassivePerMin / rawPassivePerMin : 1;
      if (ot.marketPassivePerMin > 0) {
        const gainM = Math.max(4, Math.round(((ot.marketPassivePerMin * scale) / 60) * 5));
        callbacks?.onEarnCash?.(gainM);
        emitSushiFloater(sim, OLD_TOWN_AREAS.souvenirMarket.gx, OLD_TOWN_AREAS.souvenirMarket.gy, `+${curSym}${gainM}`, '#FEF08A');
      }
      if (ot.sakePassivePerMin > 0) {
        const gainS = Math.max(6, Math.round(((ot.sakePassivePerMin * scale) / 60) * 5));
        callbacks?.onEarnCash?.(gainS);
        emitSushiFloater(sim, OLD_TOWN_AREAS.sakeStage.gx, OLD_TOWN_AREAS.sakeStage.gy, `+${curSym}${gainS} ${country.labels.sakeFloaterTag}`, '#FDE047');
      }
    }
  }

  // Äáº¿m ngÆ°á»£c NhÃ  Äáº§u TÆ° Ä‘á»©ng trÆ°á»›c cá»•ng
  if (sim.investor?.active) {
    sim.investor.timer -= dt;
    if (sim.investor.timer <= 0) sim.investor.active = false;
  }

  // Sinh KhÃ¡ch Äáº·c Biá»‡t ngáº«u nhiÃªn má»—i 90s-150s
  sim.specialVisitorTimer -= dt;
  if (sim.specialVisitorTimer <= 0) {
    sim.specialVisitorTimer = 95 + Math.random() * 50;
    if (Math.random() < 0.5 && !sim.investor.active) {
      sim.investor.active = true;
      sim.investor.timer = 35;
      callbacks?.onSound?.('criticArrive');
      callbacks?.onSpecialBanner?.('NhÃ  Äáº§u TÆ° Phá»‘ Cá»• Ä‘ang Ä‘á»©ng trÆ°á»›c cá»•ng!');
    } else {
      const hasCritic = sim.customers.some((c) => c.active && c.isCritic);
      if (!hasCritic) {
        const cr = spawnCustomer(sim, state, 9.5, 9.3, null);
        if (cr) {
          cr.isCritic = true;
          cr.isVip = false;
          callbacks?.onSound?.('criticArrive');
          callbacks?.onSpecialBanner?.('â˜… NhÃ  PhÃª BÃ¬nh áº¨m Thá»±c Ä‘Ã£ Ä‘áº¿n quÃ¡n!');
        }
      }
    }
  }

  // Äá»˜I XE TAY GA GIAO HÃ€NG 2D & 3 ÄÆ N HÃ€NG Äáº¶C BIá»†T
  if (sim.deliveryOrders) {
    for (let i = 0; i < sim.deliveryOrders.length; i++) {
      const ord = sim.deliveryOrders[i];
      if (ord.status === 'delivering') {
        ord.timer -= dt;
        const sc = sim.scooters?.find((s) => s.orderId === ord.id);
        if (sc) {
          if (ord.timer > ord.duration * 0.45) {
            moveToward(sc, 22.5, 18.6, 6.2, dt);
          } else {
            sc.state = 'returning';
            moveToward(sc, sc.homeGx, sc.homeGy, 6.0, dt);
          }
        }
        if (ord.timer <= 0) {
          if (sc) {
            sc.gx = sc.homeGx;
            sc.gy = sc.homeGy;
            sc.state = 'parked';
            sc.orderId = null;
          }
          const rewMult = getDeliveryRewardMult(state?.delivery?.speedLv || 1);
          const delivSpec = loc.specialtyKind === 'kaiten_delivery' ? 1.45 : 1.0;
          const delivAdditive = rewMult + (rb.priceMult - 1) + (rb.tipMult - 1) + criticBonus;
          const cashReward = Math.round(ord.baseCash * loc.incomeMult * delivSpec * delivAdditive);
          const gemReward = Math.random() < ord.gemChance ? (Math.random() < 0.35 ? 2 : 1) : 0;
          callbacks?.onCompleteDelivery?.(cashReward, gemReward);
          callbacks?.onSound?.('scooterDeliver');
          emitSushiFloater(
            sim,
            DELIVERY_DOCK.gx,
            DELIVERY_DOCK.gy,
            `+${curSym}${cashReward}${gemReward > 0 ? ` +${gemReward}ðŸ’Ž` : ''}`,
            '#FEF08A'
          );
          ord.status = 'cooldown';
          ord.timer = 15;
        }
      } else if (ord.status === 'cooldown') {
        ord.timer -= dt;
        if (ord.timer <= 0) {
          sim.deliveryOrders[i] = createDeliveryOrderSlot(ord.slotIdx, sim.deliverySeq++, curLocIdx);
        }
      }
    }
  }

  // QUáº¦Y MANG ÄI (TAKEAWAY) Tá»° Äá»˜NG ÄÃ“NG GÃ“I TÃšI KRAFT
  if (state?.takeaway?.unlocked && sim.takeawayStaff) {
    const tws = sim.takeawayStaff;
    const packSec = getTakeawayPackSec(state.takeaway.speedLv || 1) / (1 + chefPassive);
    if (tws.busyTimer > 0) {
      tws.busyTimer -= dt;
      tws.progressPct = Math.max(0, Math.min(1, 1 - tws.busyTimer / packSec));
      if (tws.busyTimer <= 0) {
        tws.progressPct = 0;
        const cust = sim.customers.find((c) => c.id === tws.targetCustId && c.active);
        if (cust) {
          const dishId = pickUnlockedDish(state, false);
          if (!chefSkillOn && Math.random() >= rb.ingredientSaveChance && checkDishIngredients(dishId, state).ok) {
            callbacks?.onConsumeIngredients?.(dishId);
          }
          const dishLv = state?.kitchen?.dishes?.[dishId]?.level || 1;
          const twPriceMult = 1 + (rb.priceMult - 1) + criticBonus;
          const earned = Math.round(getDishPrice(dishId, dishLv) * loc.incomeMult * getDishSpecialtyMult(loc, dishId, 'takeaway') * twPriceMult);
          callbacks?.onEarnCash?.(earned, true);
          callbacks?.onSound?.('cashRegister');
          emitSushiFloater(sim, TAKEAWAY_AREA.gx, TAKEAWAY_AREA.gy, `+${curSym}${earned}`, '#FEF08A');
          cust.carryingKraft = true;
          sim.takeawayQueueIds = sim.takeawayQueueIds.filter((id) => id !== cust.id);
          startCustomerLeaving(sim, cust, true);
        }
        tws.targetCustId = null;
      }
    } else if (sim.takeawayQueueIds.length > 0) {
      const cid = sim.takeawayQueueIds[0];
      const cust = sim.customers.find((c) => c.id === cid && c.active && c.state === 'takeaway_wait');
      if (cust) {
        tws.busyTimer = packSec;
        tws.targetCustId = cust.id;
      }
    }
  }

  // 2) BÆ¯á»šC 1: SINH XE KEI-CAR VÃ€O BÃƒI Äá»– & KHÃCH ÄI Bá»˜ VÃƒNG LAI (CÃ“ TÄ‚NG Tá»C MARKETING!)
  const nowMsMkt = Date.now();
  const tvBoost = (state?.marketing?.boostEndsAt?.empire_tv || 0) > nowMsMkt ? 1.8 : 1.0;
  const flyerBoost = (state?.marketing?.boostEndsAt?.flyers || 0) > nowMsMkt ? 1.35 : 1.0;
  const lanternBoost = (state?.marketing?.boostEndsAt?.lantern_ads || 0) > nowMsMkt ? 1.35 : 1.0;
  const mktLvBonus = 1 + ((state?.marketing?.levels?.flyers || 0) + (state?.marketing?.levels?.empire_tv || 0)) * 0.05;

  const maxQueue = state?.reception?.queueCapacity || 4;
  const maxParking = state?.parking?.slots || 3;
  const rateLv = state?.parking?.rateLevel || 1;
  const carInterval = Math.max(1.6, (5.2 - (rateLv - 1) * 0.22) / (lanternBoost * tvBoost));

  sim.carSpawnTimer -= dt;
  if (sim.carSpawnTimer <= 0 && sim.queueIds.length < maxQueue) {
    sim.carSpawnTimer = carInterval;
    // TÃ¬m Ã´ Ä‘á»— trá»‘ng trong sá»‘ Ã´ Ä‘Ã£ má»Ÿ
    const usedSlots = new Set();
    for (let i = 0; i < sim.cars.length; i++) {
      if (sim.cars[i].active && sim.cars[i].slotIdx >= 0) usedSlots.add(sim.cars[i].slotIdx);
    }
    let freeSlot = -1;
    for (let s = 0; s < maxParking; s++) {
      if (!usedSlots.has(s)) {
        freeSlot = s;
        break;
      }
    }
    if (freeSlot >= 0) {
      for (let i = 0; i < sim.cars.length; i++) {
        const car = sim.cars[i];
        if (!car.active) {
          car.active = true;
          car.slotIdx = freeSlot;
          car.gx = -13.5;
          car.gy = 18.6;
          car.state = 'arriving';
          car.waitTimer = 0;
          break;
        }
      }
    }
  }

  // KhÃ¡ch Ä‘i bá»™ vÃ£ng lai trÃªn vá»‰a hÃ¨ (35% ráº½ sang Cá»­a Sá»• Mang Äi Takeaway náº¿u Ä‘ang má»Ÿ!)
  sim.spawnTimer -= dt;
  const twCap = state?.takeaway?.queueCap || 3;
  if (sim.spawnTimer <= 0 && (sim.queueIds.length < maxQueue || (state?.takeaway?.unlocked && sim.takeawayQueueIds.length < twCap))) {
    sim.spawnTimer = Math.max(1.2, (4.4 - (rateLv - 1) * 0.14) / (flyerBoost * tvBoost * mktLvBonus * ot.marketTrafficMult));
    const goTakeaway = Boolean(state?.takeaway?.unlocked) && sim.takeawayQueueIds.length < twCap && Math.random() < 0.38;
    const nc = spawnCustomer(sim, state, 14.5, 12.3, null);
    if (nc && goTakeaway) {
      nc.isVip = false;
      nc.state = 'walking_takeaway';
    }
  }

  // Di chuyá»ƒn Xe Kei-car
  for (let i = 0; i < sim.cars.length; i++) {
    const car = sim.cars[i];
    if (!car.active) continue;
    const slot = SUSHI_SPOTS.parkingSlots[car.slotIdx];
    if (car.state === 'arriving' && slot) {
      const arrived = moveToward(car, slot.gx, slot.gy, 4.4, dt);
      if (arrived) {
        car.state = 'parked';
        car.waitTimer = 18;
        spawnCustomer(sim, state, slot.gx + 0.5, slot.gy - 1.1, car.id);
      }
    } else if (car.state === 'parked') {
      car.waitTimer -= dt;
      if (car.waitTimer <= 0) car.state = 'leaving';
    } else if (car.state === 'leaving') {
      const left = moveToward(car, 22.8, 18.6, 5.2, dt);
      if (left) {
        car.active = false;
        car.slotIdx = -1;
      }
    }
  }

  // 3) BÆ¯á»šC 2: Lá»„ TÃ‚N DáºªN KHÃCH VÃ€O BÃ€N VIP / GHáº¾ BÄ‚NG CHUYá»€N / BÃ€N Sáº¢NH CHÃNH TRá»NG & Sáº CH!
  const rec = sim.receptionist;
  const recDur = getReceptionDurationSec(state?.reception?.speedLevel || 1) / rb.staffSpeedMult;
  if (rec.busyTimer > 0) {
    rec.busyTimer -= dt;
    rec.progressPct = Math.max(0, Math.min(1, 1 - rec.busyTimer / recDur));
    if (rec.busyTimer <= 0) {
      rec.progressPct = 0;
      const cust = sim.customers.find((c) => c.id === rec.targetCustId && c.active);
      const seatObj = getSeatObj(sim, rec.targetSeatKind, rec.targetTableId);
      if (cust && seatObj && !seatObj.occupiedBy && !seatObj.dirty) {
        seatObj.occupiedBy = cust.id;
        cust.seatKind = rec.targetSeatKind;
        cust.tableId = seatObj.id;
        cust.state = 'walking_to_table';
        cust.platesLeft = rec.targetSeatKind === 'kaiten' ? (Math.random() < 0.55 ? 2 : 1) : 1;
        sim.queueIds = sim.queueIds.filter((id) => id !== cust.id);
      }
      rec.targetCustId = null;
      rec.targetTableId = null;
      rec.targetSeatKind = 'main';
    }
  } else if (sim.queueIds.length > 0) {
    const firstCustId = sim.queueIds[0];
    const cust = sim.customers.find((c) => c.id === firstCustId && c.active && c.state === 'queued');
    if (cust) {
      let chosenId = null;
      let chosenKind = 'main';

      // Náº¿u lÃ  KhÃ¡ch VIP vÃ  PhÃ²ng VIP Ä‘ang má»Ÿ -> Æ°u tiÃªn bÃ n VIP trá»‘ng & sáº¡ch!
      if (cust.isVip && state?.vipRoom?.unlocked) {
        const vipCap = state.vipRoom.tablesUnlocked || 2;
        const freeVip = VIP_TABLES.slice(0, vipCap).find((vt) => {
          const rt = sim.vipTables[vt.id];
          return rt && !rt.occupiedBy && !rt.dirty;
        });
        if (freeVip) {
          chosenId = freeVip.id;
          chosenKind = 'vip';
        }
      }

      // KhÃ¡ch thÆ°á»ng: cÃ³ thá»ƒ chá»n Quáº§y BÄƒng Chuyá»n (~45% khi má»Ÿ) hoáº·c BÃ n Sáº£nh ChÃ­nh!
      if (!chosenId && !cust.isVip && state?.kaiten?.unlocked && Math.random() < 0.5) {
        const kCap = state.kaiten.seats || 4;
        const freeKaiten = KAITEN_SEATS.slice(0, kCap).find((ks) => {
          const rt = sim.kaitenSeats[ks.id];
          return rt && !rt.occupiedBy && !rt.dirty;
        });
        if (freeKaiten) {
          chosenId = freeKaiten.id;
          chosenKind = 'kaiten';
        }
      }

      if (!chosenId) {
        const cleanTable = SUSHI_TABLES.find((t) => {
          const st = state?.tables?.[t.id];
          const rt = sim.tables[t.id];
          return st?.unlocked && rt && !rt.occupiedBy && !rt.dirty;
        });
        if (cleanTable) {
          chosenId = cleanTable.id;
          chosenKind = 'main';
        }
      }

      // Fallback sang gháº¿ bÄƒng chuyá»n náº¿u sáº£nh chÃ­nh Ä‘áº§y
      if (!chosenId && state?.kaiten?.unlocked) {
        const kCap = state.kaiten.seats || 4;
        const freeKaiten = KAITEN_SEATS.slice(0, kCap).find((ks) => {
          const rt = sim.kaitenSeats[ks.id];
          return rt && !rt.occupiedBy && !rt.dirty;
        });
        if (freeKaiten) {
          chosenId = freeKaiten.id;
          chosenKind = 'kaiten';
        }
      }

      if (chosenId) {
        rec.busyTimer = recDur;
        rec.targetCustId = cust.id;
        rec.targetTableId = chosenId;
        rec.targetSeatKind = chosenKind;
      }
    }
  }

  // 4) Cáº¬P NHáº¬T TRáº NG THÃI KHÃCH HÃ€NG (Sáº¢NH CHÃNH â€¢ PHÃ’NG VIP TATAMI â€¢ QUáº¦Y BÄ‚NG CHUYá»€N)
  for (let i = 0; i < sim.customers.length; i++) {
    const c = sim.customers[i];
    if (!c.active) continue;

    if (c.state === 'walking_takeaway') {
      const qIdx = sim.takeawayQueueIds.length;
      const qPos = TAKEAWAY_AREA.queuePoints[Math.min(qIdx, TAKEAWAY_AREA.queuePoints.length - 1)];
      if (moveToward(c, qPos.gx, qPos.gy, 2.6, dt) || checkStuck(c, dt, true)) {
        c.gx = qPos.gx;
        c.gy = qPos.gy;
        if (!sim.takeawayQueueIds.includes(c.id)) sim.takeawayQueueIds.push(c.id);
        c.state = 'takeaway_wait';
      }
    } else if (c.state === 'takeaway_wait') {
      const qIdx = sim.takeawayQueueIds.indexOf(c.id);
      if (qIdx >= 0) {
        const qPos = TAKEAWAY_AREA.queuePoints[Math.min(qIdx, TAKEAWAY_AREA.queuePoints.length - 1)];
        moveToward(c, qPos.gx, qPos.gy, 2.3, dt);
      }
    } else if (c.state === 'walking_in') {
      const qIdx = Math.min(sim.queueIds.length, SUSHI_SPOTS.queuePoints.length - 1);
      const qPos = SUSHI_SPOTS.queuePoints[qIdx];
      // Äi vÃ²ng gá»n xuá»‘ng Ä‘Ãºng trá»¥c Line Xáº¿p HÃ ng ngoÃ i vá»‰a hÃ¨ (gy = 12.15) rá»“i tiáº¿n vÃ o Ã´ trá»‘ng!
      const reached = Math.abs(c.gy - qPos.gy) > 0.35
        ? moveToward(c, Math.min(c.gx, qPos.gx), qPos.gy, 2.8, dt) && false
        : moveToward(c, qPos.gx, qPos.gy, 2.8, dt);
      if (reached || checkStuck(c, dt, true)) {
        c.gx = qPos.gx;
        c.gy = qPos.gy;
        if (!sim.queueIds.includes(c.id)) sim.queueIds.push(c.id);
        c.state = 'queued';
      }
    } else if (c.state === 'queued') {
      const qIdx = sim.queueIds.indexOf(c.id);
      if (qIdx >= 0) {
        const qPos = SUSHI_SPOTS.queuePoints[Math.min(qIdx, SUSHI_SPOTS.queuePoints.length - 1)];
        moveToward(c, qPos.gx, qPos.gy, 2.5, dt);
      } else {
        startCustomerLeaving(sim, c, false);
      }
    } else if (c.state === 'walking_to_table') {
      const rt = getSeatObj(sim, c.seatKind, c.tableId);
      if (rt) {
        const destY = c.seatKind === 'kaiten' ? rt.gy : rt.gy + 0.52;
        const arrived = moveSmart(c, rt.gx, destY, 3.0, dt) || checkStuck(c, dt, true, 2.2);
        if (arrived) {
          c.gx = rt.gx;
          c.gy = destY;
          c.sitting = true;
          if (c.seatKind === 'kaiten') {
            c.state = 'kaiten_wait';
          } else {
            c.state = 'reading_menu';
            c.timer = 1.0;
          }
        }
      } else {
        startCustomerLeaving(sim, c, false);
      }
    } else if (c.state === 'reading_menu') {
      c.timer -= dt;
      if (c.timer <= 0) {
        c.dishId = pickUnlockedDish(state, c.isVip || c.isCritic);
        c.state = 'waiting_order';
        if (c.isVip) c.vipPatience = 18 + ot.extraPatienceSec;
        if (c.isCritic) c.criticTimer = 30 + ot.extraPatienceSec;
      }
    } else if (c.state === 'waiting_order' || c.state === 'ordered') {
      if (c.isVip && c.vipPatience > 0) {
        c.vipPatience = Math.max(0, c.vipPatience - dt);
      }
      if (c.isCritic && c.criticTimer > 0) {
        c.criticTimer = Math.max(0, c.criticTimer - dt);
        if (c.criticTimer <= 0) {
          // QuÃ¡ 30s chÆ°a cÃ³ mÃ³n -> NhÃ  PhÃª BÃ¬nh láº¯c Ä‘áº§u rá»i Ä‘i (khÃ´ng pháº¡t cá»©ng)
          emitSushiFloater(sim, c.gx, c.gy, 'Cháº­m quÃ¡...', '#CBD5E1');
          startCustomerLeaving(sim, c, false);
        }
      }
    } else if (c.state === 'kaiten_wait') {
      // Tá»± vÆ°Æ¡n tay nháº¥c Ä‘Ä©a sushi Ä‘i ngang qua Ä‘Ãºng vá»‹ trÃ­ gháº¿ bÄƒng chuyá»n!
      const seat = sim.kaitenSeats[c.tableId];
      if (seat) {
        for (let pi = 0; pi < sim.kaitenPlates.length; pi++) {
          const pl = sim.kaitenPlates[pi];
          if (!pl.active) continue;
          const diff = Math.abs(pl.t - seat.beltT);
          const wrapDiff = Math.min(diff, 1 - diff);
          if (wrapDiff < 0.045) {
            pl.active = false;
            c.dishId = pl.dishId;
            c.plateTier = pl.plateTier;
            c.state = 'eating';
            c.timer = 2.6;
            break;
          }
        }
      }
    } else if (c.state === 'eating') {
      c.timer -= dt;
      const totalEat = c.seatKind === 'kaiten' ? 2.6 : 3.4;
      c.progressPct = Math.max(0, Math.min(1, 1 - c.timer / totalEat));
      c.progressColor = c.isVip ? '#FACC15' : '#FB7185';
      if (c.timer <= 0) {
        c.progressPct = 0;
        const rt = getSeatObj(sim, c.seatKind, c.tableId);
        if (rt) {
          const dishLv = state?.kitchen?.dishes?.[c.dishId]?.level || 1;
          const isPremiumFishDish = country.premiumDishIds.has(c.dishId);
          const fishBonus = isPremiumFishDish ? ot.premiumFishMult - 1 : 0;
          const organicBonus = ot.organicChance > 0 && Math.random() < ot.organicChance ? 0.25 : 0;
          const isPerfectDish = ot.perfectDishChance > 0 && Math.random() < ot.perfectDishChance;
          // Cá»™ng dá»“n há»‡ sá»‘ giÃ¡ mÃ³n (Additive) + MÃ³n Tuyá»‡t Háº£o x1.6 (+0.6)
          const priceMult = 1 + (rb.priceMult - 1) + fishBonus + organicBonus + (isPerfectDish ? 0.6 : 0) + criticBonus;
          const baseDishValue = getDishPrice(c.dishId, dishLv) * getDishSpecialtyMult(loc, c.dishId, c.seatKind) * loc.incomeMult * priceMult;
          let earned = baseDishValue;

          if (c.isCritic) {
            sim.criticBuffTimer = 45;
            callbacks?.onCriticFiveStar?.();
            callbacks?.onSound?.('vipChime');
            emitSushiFloater(sim, rt.gx, rt.gy, '5â˜… TUYá»†T Háº¢O! +2ðŸ’Ž', '#FDE047');
            earned = Math.round(baseDishValue * (2.2 + (rb.specialGuestMult - 1)));
          } else if (c.seatKind === 'vip') {
            const vipMult =
              getVipLuxuryMultiplier(state?.vipRoom?.luxuryLv || 1) +
              (rb.tipMult - 1) +
              (ot.sakeTipMult - 1) +
              hallTipBonus +
              (c.vipTipEarned ? 0.35 : 0);
            earned = Math.round(baseDishValue * vipMult);
            if (c.vipTipEarned) {
              callbacks?.onSound?.('vipChime');
              emitSushiFloater(sim, rt.gx, rt.gy, `+${curSym}${earned} â˜…VIP`, '#FDE047');
            } else {
              callbacks?.onSound?.('cashRegister');
              emitSushiFloater(sim, rt.gx, rt.gy, `+${curSym}${earned}`, '#FEF08A');
            }
          } else if (c.seatKind === 'kaiten') {
            if (c.plateTier === 'gold') {
              const goldMult = 1.8 + (rb.tipMult - 1) + (ot.sakeTipMult - 1) + hallTipBonus * 0.5;
              earned = Math.round(baseDishValue * goldMult);
              callbacks?.onSound?.('vipChime');
              emitSushiFloater(sim, rt.gx, rt.gy, `+${curSym}${earned} â˜…VÃ€NG`, '#FDE047');
            } else {
              earned = Math.round(baseDishValue);
              callbacks?.onSound?.('cashRegister');
              emitSushiFloater(sim, rt.gx, rt.gy, isPerfectDish ? `â˜… Tuyá»‡t Háº£o +${curSym}${earned}` : `+${curSym}${earned}`, isPerfectDish ? '#FDE047' : '#FEF08A');
            }
          } else {
            const tblLv = state?.tables?.[rt.id]?.level || 1;
            const tipMult = 1 + (getTableTipMultiplier(tblLv) - 1) + (rb.tipMult - 1) + (ot.sakeTipMult - 1) + hallTipBonus;
            earned = Math.round(baseDishValue * tipMult);
            callbacks?.onSound?.('cashRegister');
            emitSushiFloater(sim, rt.gx, rt.gy, isPerfectDish ? `â˜… Tuyá»‡t Háº£o x1.6 +${curSym}${earned}` : `+${curSym}${earned}`, isPerfectDish ? '#FDE047' : '#FEF08A');
          }

          callbacks?.onEarnCash?.(earned);

          // Náº¿u ngá»“i bÄƒng chuyá»n & cÃ²n muá»‘n Äƒn Ä‘Ä©a thá»© 2 -> tiáº¿p tá»¥c chá» Ä‘Ä©a tiáº¿p!
          if (c.seatKind === 'kaiten' && c.platesLeft > 1) {
            c.platesLeft -= 1;
            c.dishId = null;
            c.plateTier = null;
            c.state = 'kaiten_wait';
            continue;
          }

          // Äá»ƒ láº¡i chá»“ng Ä‘Ä©a báº©n / khay sÆ¡n mÃ i báº©n & GIáº¢I PHÃ“NG BÃ€N NGAY Láº¬P Tá»¨C trÆ°á»›c khi Ä‘i ra!
          if (rt.servedDish !== undefined) rt.servedDish = null;
          rt.occupiedBy = null;
          rt.dirty = true;
        }
        startCustomerLeaving(sim, c, false);
      }
    } else if (c.state === 'leaving') {
      // LÆ¯á»šI AN TOÃ€N TUYá»†T Äá»I CHO KHÃCH ÄI RA (Táº®T CHáº¶N TÆ¯á»œNG & VA CHáº M + FAIL-SAFE 10s!)
      c.leaveTimer = (c.leaveTimer || 0) + dt;
      if (c.leaveTimer > 10.0) {
        c.fadeAlpha = Math.max(0, 1 - (c.leaveTimer - 10.0) / 0.35);
        if (c.fadeAlpha <= 0) {
          c.active = false;
          c.fadeAlpha = 1;
          if (c.carId) {
            const car = sim.cars.find((k) => k.id === c.carId && k.active);
            if (car && car.state === 'parked') car.waitTimer = 0.2;
          }
        }
        continue;
      }

      const wps = c.exitWaypoints || [SUSHI_SPOTS.sidewalkDespawn];
      const idx = c.wpIndex || 0;
      if (idx >= wps.length) {
        c.active = false;
        continue;
      }
      const wp = wps[idx];
      if (moveToward(c, wp.gx, wp.gy, 3.2, dt) || checkStuck(c, dt, true, 1.5)) {
        c.gx = wp.gx;
        c.gy = wp.gy;
        c.wpIndex = idx + 1;
        if (c.wpIndex >= wps.length) {
          c.active = false;
        }
      }
    }
  }

  // 5) BÆ¯á»šC 5: Äáº¦U Báº¾P KIá»‚M TRA NGUYÃŠN LIá»†U THáº¬T TRONG KHO Láº NH -> THÃI SUSHI (ÃP Dá»¤NG Ná»˜I Táº I, KURO, NGHIÃŠN Cá»¨U & XÆ¯á»žNG SÆ  CHáº¾!)
  const cookSpeedFactor = ((1 + chefPassive) * (chefSkillOn ? 2.5 : 1.0) * rb.cookSpeedMult) / Math.max(0.55, ot.cookTimeMult);
  const cookDur = getCookDurationSec(state?.kitchen?.speedLevel || 1) / cookSpeedFactor;
  for (let i = 0; i < sim.chefs.length; i++) {
    const ch = sim.chefs[i];
    if (ch.cooking && ch.order) {
      ch.missingIngredient = null;
      ch.timer -= dt;
      ch.progressPct = Math.max(0, Math.min(1, 1 - ch.timer / ch.duration));
      if (ch.timer <= 0) {
        ch.cooking = false;
        ch.progressPct = 0;
        sim.passPlates.push({
          id: `pl_${sim.plateSeq++}`,
          tableId: ch.order.tableId,
          seatKind: ch.order.seatKind || 'main',
          custId: ch.order.custId,
          dishId: ch.order.dishId,
          claimedBy: null,
          fromHot: false
        });
        ch.order = null;
        callbacks?.onSound?.('sushiBell');
      }
    } else if (sim.kitchenOrders.length > 0) {
      // QuÃ©t hÃ ng chá» báº¿p tÃ¬m Ä‘Æ¡n Ä‘áº§u tiÃªn Äá»¦ nguyÃªn liá»‡u Ä‘á»ƒ náº¥u (trÃ¡nh cháº¿t cá»©ng toÃ n báº¿p!)
      let pickedIdx = -1;
      let firstMissingIng = null;
      for (let oi = 0; oi < sim.kitchenOrders.length; oi++) {
        const check = chefSkillOn ? { ok: true, missing: [] } : checkDishIngredients(sim.kitchenOrders[oi].dishId, state);
        if (check.ok) {
          pickedIdx = oi;
          break;
        } else if (!firstMissingIng && check.missing.length > 0) {
          firstMissingIng = check.missing[0];
        }
      }

      if (pickedIdx >= 0) {
        ch.order = sim.kitchenOrders.splice(pickedIdx, 1)[0];
        ch.missingIngredient = null;
        ch.cooking = true;
        ch.duration = cookDur;
        ch.timer = cookDur;
        if (!chefSkillOn && Math.random() >= rb.ingredientSaveChance) callbacks?.onConsumeIngredients?.(ch.order.dishId);
        callbacks?.onSound?.('sushiChop');
      } else {
        ch.missingIngredient = firstMissingIng;
        const nowMs = performance.now();
        if (nowMs - sim.lastStockWarnAt > 6500) {
          sim.lastStockWarnAt = nowMs;
          callbacks?.onSound?.('stockWarning');
        }
      }
    } else {
      ch.missingIngredient = null;
    }
  }

  // 5A2) PHASE 3: Báº¾P NÃ“NG (RAMEN, TEMPURA, GYOZA, UNAGI) & QUáº¦Y BÄ‚NG CHUYá»€N 60FPS!
  if (state?.hotKitchen?.unlocked) {
    const hotDur = getHotCookDurationSec(state.hotKitchen.speedLv || 1) / cookSpeedFactor;
    for (let i = 0; i < sim.hotChefs.length; i++) {
      const hc = sim.hotChefs[i];
      if (hc.cooking && hc.order) {
        hc.missingIngredient = null;
        hc.timer -= dt;
        hc.progressPct = Math.max(0, Math.min(1, 1 - hc.timer / hc.duration));
        if (hc.timer <= 0) {
          hc.cooking = false;
          hc.progressPct = 0;
          sim.hotPassPlates.push({
            id: `hpl_${sim.plateSeq++}`,
            tableId: hc.order.tableId,
            seatKind: hc.order.seatKind || 'main',
            custId: hc.order.custId,
            dishId: hc.order.dishId,
            claimedBy: null,
            fromHot: true
          });
          hc.order = null;
          callbacks?.onSound?.('ramenBoil');
        }
      } else if (sim.hotOrders.length > 0) {
        let pickedIdx = -1;
        let firstMissing = null;
        for (let oi = 0; oi < sim.hotOrders.length; oi++) {
          const check = checkDishIngredients(sim.hotOrders[oi].dishId, state);
          if (check.ok) {
            pickedIdx = oi;
            break;
          } else if (!firstMissing && check.missing.length > 0) {
            firstMissing = check.missing[0];
          }
        }
        if (pickedIdx >= 0) {
          hc.order = sim.hotOrders.splice(pickedIdx, 1)[0];
          hc.missingIngredient = null;
          hc.cooking = true;
          hc.duration = hotDur;
          hc.timer = hotDur;
          if (!chefSkillOn && Math.random() >= rb.ingredientSaveChance) callbacks?.onConsumeIngredients?.(hc.order.dishId);
        } else {
          hc.missingIngredient = firstMissing;
        }
      } else {
        hc.missingIngredient = null;
      }
    }
  }

  if (state?.kaiten?.unlocked) {
    const beltSpd = getKaitenBeltSpeed(state.kaiten.beltSpeedLv || 1);
    let activePlates = 0;
    for (let i = 0; i < sim.kaitenPlates.length; i++) {
      const kp = sim.kaitenPlates[i];
      if (!kp.active) continue;
      activePlates++;
      kp.t = (kp.t + beltSpd * dt) % 1;
    }

    const kc = sim.kaitenChef;
    kc.active = true;
    const maxBeltPlates = Math.min(14, (state.kaiten.seats || 4) + 3);
    if (activePlates < maxBeltPlates) {
      kc.timer -= dt;
      const interval = getKaitenChefIntervalSec(state.kaiten.chefSpeedLv || 1) / rb.cookSpeedMult;
      kc.progressPct = Math.max(0, Math.min(1, 1 - kc.timer / interval));
      if (kc.timer <= 0) {
        kc.timer = interval;
        const dishId = pickUnlockedDish(state, false, 'sushi');
        const check = checkDishIngredients(dishId, state);
        if (check.ok) {
          kc.missingIngredient = null;
          const freeSlot = sim.kaitenPlates.find((p) => !p.active);
          if (freeSlot) {
            if (!chefSkillOn && Math.random() >= rb.ingredientSaveChance) callbacks?.onConsumeIngredients?.(dishId);
            const dishDef = getDishById(dishId);
            const isGold = Math.random() < getKaitenGoldPlateChance(state.kaiten.goldPlateLv || 0);
            freeSlot.active = true;
            freeSlot.t = 0.04;
            freeSlot.dishId = dishId;
            freeSlot.plateTier = isGold ? 'gold' : dishDef.plateTier || 'blue';
            callbacks?.onSound?.('kaitenSlide');
          }
        } else {
          kc.missingIngredient = check.missing[0] || null;
        }
      }
    } else {
      kc.progressPct = 0;
    }
  }

  // 5B) PHASE 2: SINH TRÆ¯á»žNG 4 KHU NÃ”NG TRáº I & Äá»˜I NÃ”NG DÃ‚N GÃNH HÃ€NG Vá»€ KHO Láº NH (+ XÆ¯á»žNG SÆ  CHáº¾!)
  const storageCap = Math.round(getColdStorageCap(state?.coldStorage?.storageLv || 1) * rb.farmYieldMult) + ot.extraStorageCap;
  const locFarmMult = loc.specialtyKind === 'farm_sushi' ? 1.4 : 1.0;
  const stockMap = state?.coldStorage?.stock || {};
  let anyZero = false;

  const activePlots = country.farmPlots;
  for (let i = 0; i < activePlots.length; i++) {
    const def = activePlots[i];
    const fp = sim.farmPlots?.[def.id];
    const ps = state?.farm?.plots?.[def.id];
    if (!fp) continue;
    fp.unlocked = Boolean(ps?.unlocked);
    if (!fp.unlocked) continue;

    if ((stockMap[def.ingredientId] ?? 0) <= 0) anyZero = true;

    if (!fp.isReady) {
      const dur = getPlotGrowDurationSec(def.id, ps?.speedLv || 1) / (1 + farmPassive);
      fp.progress = Math.min(1, fp.progress + dt / dur);
      if (fp.progress >= 1) {
        fp.isReady = true;
      }
    }
  }
  sim.hasZeroStock = anyZero;
  if (sim.stockRatios) {
    country.ingredients.forEach((ing) => {
      sim.stockRatios[ing.id] = (stockMap[ing.id] ?? 0) / Math.max(1, storageCap);
    });
  }

  const fSpeed = getFarmerMoveSpeed(state?.farm?.farmers?.speedLv || 1) * (1 + farmPassive) * rb.staffSpeedMult * ot.staffTrainSpeedMult * ot.farmSpeedMult;
  const fCarry = Math.round(getFarmerCarryCap(state?.farm?.farmers?.carryLv || 1) * (farmSkillOn ? 2 : 1) * rb.farmYieldMult);
  for (let i = 0; i < sim.farmers.length; i++) {
    const fm = sim.farmers[i];
    if (fm.task === 'idle') {
      // Chá»n khu Ä‘ang chÃ­n rá»™ cÃ³ lÆ°á»£ng tá»“n kho tháº¥p nháº¥t & kho chÆ°a Ä‘áº§y 100%
      let bestPlot = null;
      let lowestStock = Infinity;
      for (let p = 0; p < activePlots.length; p++) {
        const def = activePlots[p];
        const fp = sim.farmPlots?.[def.id];
        if (!fp || !fp.unlocked || !fp.isReady || fp.claimedBy) continue;
        const cur = stockMap[def.ingredientId] ?? 0;
        if (cur >= storageCap) continue;
        if (cur < lowestStock) {
          lowestStock = cur;
          bestPlot = def;
        }
      }
      if (bestPlot) {
        sim.farmPlots[bestPlot.id].claimedBy = fm.id;
        fm.targetPlotId = bestPlot.id;
        fm.task = 'to_plot';
        fm.taskAge = 0;
        fm.timer = 0;
      } else {
        moveFarmerSafe(fm, fm.homeGx, fm.homeGy, fSpeed * 0.85, dt);
      }
    } else if (fm.task === 'to_plot') {
      fm.taskAge = (fm.taskAge || 0) + dt;
      const def = getFarmPlotById(fm.targetPlotId);
      const fp = sim.farmPlots?.[fm.targetPlotId];
      if (!fp || !fp.isReady || fm.taskAge > 12) {
        if (fp && fp.claimedBy === fm.id) fp.claimedBy = null;
        fm.task = 'idle';
        fm.targetPlotId = null;
      } else if (moveFarmerSafe(fm, def.harvestSpot.gx, def.harvestSpot.gy, fSpeed * 1.15, dt) || checkStuck(fm, dt, true)) {
        fm.gx = def.harvestSpot.gx;
        fm.gy = Math.min(def.harvestSpot.gy, -5.55);
        fm.task = 'harvesting';
        fm.timer = 0;
      }
    } else if (fm.task === 'harvesting') {
      const def = getFarmPlotById(fm.targetPlotId);
      const fp = sim.farmPlots?.[fm.targetPlotId];
      if (!fp || !fp.isReady) {
        fm.task = 'idle';
        fm.targetPlotId = null;
        fm.progressPct = 0;
      } else {
        fm.timer += dt;
        fm.progressPct = Math.min(1, fm.timer / 1.2);
        fm.progressColor = '#22C55E';
        if (fm.timer >= 1.2) {
          fm.progressPct = 0;
          const yieldLv = state?.farm?.plots?.[def.id]?.yieldLv || 1;
          const yAmt = Math.max(1, Math.round(getPlotYieldAmount(def.id, yieldLv) * rb.farmYieldMult * locFarmMult));
          fm.carryingIng = def.ingredientId;
          fm.carryingAmt = Math.min(yAmt, fCarry);
          fp.isReady = false;
          fp.progress = 0;
          fp.claimedBy = null;
          fm.task = 'to_storage';
          fm.taskAge = 0;
          callbacks?.onSound?.(def.id === 'fish_dock' ? 'fishSplash' : 'farmHarvest');
        }
      }
    } else if (fm.task === 'to_storage') {
      fm.taskAge = (fm.taskAge || 0) + dt;
      if (
        moveFarmerSafe(fm, COLD_STORAGE_SPOT.dropPoint.gx, COLD_STORAGE_SPOT.dropPoint.gy, fSpeed * 1.15, dt) ||
        checkStuck(fm, dt, true, 2.0) ||
        fm.taskAge > 12
      ) {
        fm.gx = COLD_STORAGE_SPOT.dropPoint.gx;
        fm.gy = COLD_STORAGE_SPOT.dropPoint.gy;
        const ing = getIngredientById(fm.carryingIng);
        const cur = stockMap[fm.carryingIng] ?? 0;
        const added = Math.min(fm.carryingAmt, Math.max(0, storageCap - cur));
        if (added > 0) {
          callbacks?.onAddIngredient?.(fm.carryingIng, added);
          emitSushiFloater(sim, COLD_STORAGE_SPOT.gx, COLD_STORAGE_SPOT.gy, `+${added} ${ing.short}`, '#86EFAC');
        }
        fm.carryingIng = null;
        fm.carryingAmt = 0;
        fm.targetPlotId = null;
        fm.task = 'idle';
      }
    }
  }

  // Cáº­p nháº­t thá»i gian Ä‘Ä©a báº©n chá» dá»n (dirtyAge) cho bá»™ Æ°u tiÃªn dá»n bÃ n thÃ´ng minh
  [sim.tables, sim.vipTables, sim.kaitenSeats].forEach((mapObj) => {
    if (!mapObj) return;
    Object.values(mapObj).forEach((rt) => {
      if (rt.dirty) rt.dirtyAge = (rt.dirtyAge || 0) + dt;
      else rt.dirtyAge = 0;
    });
  });

  // 6) BÆ¯á»šC 4, 6 & 7: Äá»˜I NGÅ¨ Bá»’I BÃ€N (ÃP Dá»¤NG Ná»˜I Táº I HANA, NGHIÃŠN Cá»¨U & ÄÃ€O Táº O NV!)
  const wSpeed = getWaiterMoveSpeed(state?.staff?.waiterSpeedLv || 1) * (1 + hallPassive) * rb.staffSpeedMult * ot.staffTrainSpeedMult;
  const cleanDur = getWaiterCleanDurationSec(state?.staff?.waiterCleanLv || 1) / ((1 + hallPassive) * rb.staffSpeedMult * ot.staffTrainSpeedMult);

  for (let i = 0; i < sim.waiters.length; i++) {
    const w = sim.waiters[i];

    // Bá»™ GiÃ¡m SÃ¡t Watchdog cho Bá»“i bÃ n: quÃ¡ 8s á»Ÿ 1 tÃ¡c vá»¥ -> há»§y khÃ³a & tráº£ vá» idle ngay!
    if (w.task !== 'idle') {
      w.taskAge = (w.taskAge || 0) + dt;
      if (w.taskAge > 8.0) {
        if (w.targetTableId) {
          const obj = getSeatObj(sim, w.targetSeatKind || 'main', w.targetTableId);
          if (obj && obj.cleaningBy === w.id) obj.cleaningBy = null;
        }
        [sim.passPlates, sim.hotPassPlates].forEach((arr) => {
          (arr || []).forEach((p) => {
            if (p.claimedBy === w.id) p.claimedBy = null;
          });
        });
        w.carryingDish = null;
        w.carryingDirty = false;
        w.progressPct = 0;
        w.targetTableId = null;
        w.targetCustId = null;
        w.targetPlateId = null;
        w.task = 'idle';
        w.taskAge = 0;
      }
    } else {
      w.taskAge = 0;
    }

    if (w.task === 'idle') {
      const readyHotPlate = sim.hotPassPlates.find((p) => !p.claimedBy);
      const readyMainPlate = sim.passPlates.find((p) => !p.claimedBy);
      const readyPlate = readyHotPlate || readyMainPlate;

      const allCleanable = [
        ...Object.values(sim.vipTables || {}).map((t) => ({ ...t, seatKind: 'vip' })),
        ...Object.values(sim.tables || {}).map((t) => ({ ...t, seatKind: 'main' })),
        ...Object.values(sim.kaitenSeats || {}).map((t) => ({ ...t, seatKind: 'kaiten' }))
      ];
      // Æ¯u tiÃªn bÃ n báº©n lÃ¢u nháº¥t (>4s) hoáº·c gáº§n nháº¥t
      const dirtyList = allCleanable.filter((t) => t.dirty && !t.cleaningBy);
      dirtyList.sort((a, b) => (b.dirtyAge || 0) - (a.dirtyAge || 0));
      const dirtySpot = dirtyList[0] || null;
      const urgentDirty = Boolean(dirtySpot && ((dirtySpot.dirtyAge || 0) >= 4.0 || sim.queueIds.length > 0));

      const waitingCust =
        sim.customers.find(
          (c) => c.active && c.isVip && c.state === 'waiting_order' && !sim.waiters.some((ow) => ow.targetCustId === c.id)
        ) ||
        sim.customers.find(
          (c) => c.active && c.state === 'waiting_order' && !sim.waiters.some((ow) => ow.targetCustId === c.id)
        );

      if (urgentDirty && dirtySpot) {
        const realObj = getSeatObj(sim, dirtySpot.seatKind, dirtySpot.id);
        realObj.cleaningBy = w.id;
        w.task = 'clean_table';
        w.taskAge = 0;
        w.targetTableId = dirtySpot.id;
        w.targetSeatKind = dirtySpot.seatKind;
        w.timer = 0;
      } else if (readyPlate) {
        readyPlate.claimedBy = w.id;
        w.task = 'pickup_plate';
        w.taskAge = 0;
        w.targetPlateId = readyPlate.id;
        w.targetFromHot = Boolean(readyPlate.fromHot);
        w.targetTableId = readyPlate.tableId;
        w.targetSeatKind = readyPlate.seatKind || 'main';
        w.targetCustId = readyPlate.custId;
      } else if (dirtySpot) {
        const realObj = getSeatObj(sim, dirtySpot.seatKind, dirtySpot.id);
        realObj.cleaningBy = w.id;
        w.task = 'clean_table';
        w.taskAge = 0;
        w.targetTableId = dirtySpot.id;
        w.targetSeatKind = dirtySpot.seatKind;
        w.timer = 0;
      } else if (waitingCust) {
        w.task = 'take_order';
        w.taskAge = 0;
        w.targetCustId = waitingCust.id;
        w.targetTableId = waitingCust.tableId;
        w.targetSeatKind = waitingCust.seatKind || 'main';
        w.timer = 0;
      } else {
        moveSmart(w, w.homeGx, w.homeGy, wSpeed * 0.85, dt);
      }
    } else if (w.task === 'take_order') {
      const cust = sim.customers.find((c) => c.id === w.targetCustId && c.active);
      const tbl = getSeatObj(sim, w.targetSeatKind, w.targetTableId);
      if (!cust || !tbl || cust.state !== 'waiting_order') {
        w.task = 'idle';
        w.targetCustId = null;
        w.progressPct = 0;
      } else if (moveSmart(w, tbl.gx + 0.85, tbl.gy + 0.15, wSpeed, dt) || checkStuck(w, dt, true)) {
        w.timer += dt;
        w.progressPct = Math.min(1, w.timer / 0.9);
        w.progressColor = '#38BDF8';
        if (w.timer >= 0.9) {
          w.progressPct = 0;
          cust.state = 'ordered';
          w.orderDishId = cust.dishId;
          w.task = 'deliver_ticket';
          w.taskAge = 0;
        }
      }
    } else if (w.task === 'deliver_ticket') {
      const dishDef = getDishById(w.orderDishId);
      const goHot = dishDef.group === 'hot' && state?.hotKitchen?.unlocked;
      const passPos = goHot ? HOT_KITCHEN_AREA.passSpot : SUSHI_SPOTS.kitchenPass;
      if (moveSmart(w, passPos.gx, passPos.gy + 0.35, wSpeed, dt) || checkStuck(w, dt, true)) {
        const ticket = {
          tableId: w.targetTableId,
          seatKind: w.targetSeatKind || 'main',
          custId: w.targetCustId,
          dishId: w.orderDishId || country.dishes[0].id
        };
        if (goHot) sim.hotOrders.push(ticket);
        else sim.kitchenOrders.push(ticket);
        w.task = 'idle';
        w.targetTableId = null;
        w.targetCustId = null;
        w.orderDishId = null;
      }
    } else if (w.task === 'pickup_plate') {
      const passPos = w.targetFromHot ? HOT_KITCHEN_AREA.passSpot : SUSHI_SPOTS.kitchenPass;
      if (moveSmart(w, passPos.gx, passPos.gy + 0.35, wSpeed, dt) || checkStuck(w, dt, true)) {
        const arr = w.targetFromHot ? sim.hotPassPlates : sim.passPlates;
        const idx = arr.findIndex((p) => p.id === w.targetPlateId);
        if (idx >= 0) {
          const pl = arr[idx];
          arr.splice(idx, 1);
          w.carryingDish = pl.dishId;
          w.task = 'serve_plate';
          w.taskAge = 0;
        } else {
          w.task = 'idle';
        }
      }
    } else if (w.task === 'serve_plate') {
      const tbl = getSeatObj(sim, w.targetSeatKind, w.targetTableId);
      const cust = sim.customers.find((c) => c.id === w.targetCustId && c.active);
      if (!tbl || !cust) {
        w.carryingDish = null;
        w.task = 'idle';
      } else if (moveSmart(w, tbl.gx + 0.85, tbl.gy + 0.15, wSpeed, dt) || checkStuck(w, dt, true)) {
        if (tbl.servedDish !== undefined) tbl.servedDish = w.carryingDish;
        w.carryingDish = null;
        if (cust.isVip && cust.vipPatience > 0) {
          cust.vipTipEarned = true;
        }
        cust.state = 'eating';
        cust.timer = 3.4;
        w.task = 'idle';
        w.targetTableId = null;
        w.targetCustId = null;
        w.targetPlateId = null;
      }
    } else if (w.task === 'clean_table') {
      const tbl = getSeatObj(sim, w.targetSeatKind, w.targetTableId);
      if (!tbl || !tbl.dirty) {
        if (tbl && tbl.cleaningBy === w.id) tbl.cleaningBy = null;
        w.task = 'idle';
        w.targetTableId = null;
        w.progressPct = 0;
      } else if (moveSmart(w, tbl.gx + 0.85, tbl.gy + 0.15, wSpeed, dt) || checkStuck(w, dt, true)) {
        w.timer += dt;
        w.progressPct = Math.min(1, w.timer / cleanDur);
        w.progressColor = '#22C55E';
        if (w.timer >= cleanDur) {
          w.progressPct = 0;
          tbl.dirty = false;
          tbl.dirtyAge = 0;
          tbl.cleaningBy = null;
          w.carryingDirty = true;
          w.task = 'dump_dirty';
          w.taskAge = 0;
          callbacks?.onSound?.('sushiClear');
          emitSushiFloater(sim, tbl.gx, tbl.gy, 'Sáº¡ch sáº½! âœ¨', '#86EFAC');
        }
      }
    } else if (w.task === 'dump_dirty') {
      if (moveSmart(w, SUSHI_SPOTS.kitchenSink.gx, SUSHI_SPOTS.kitchenSink.gy + 0.45, wSpeed, dt) || checkStuck(w, dt, true)) {
        w.carryingDirty = false;
        w.task = 'idle';
        w.targetTableId = null;
      }
    }
  }
}


// =========================================================================
// PHASE 1: VÃ’NG Láº¶P Váº¬N HÃ€NH THáº¬T 7 BÆ¯á»šC CHO Sáº¢NH Báº¾P NÆ¯á»šNG TEPPANYAKI (teppan_wing)
// KhÃ¡ch tháº­t -> ngá»“i bÃ n T1..T6 -> gá»i 3 mÃ³n Teppan -> Äáº§u báº¿p nÆ°á»›ng (trá»« nguyÃªn liá»‡u tháº­t Kho Láº¡nh!)
// -> Bá»“i bÃ n Teppan bÆ°ng mÃ³n -> KhÃ¡ch Äƒn tráº£ tiá»n $ + Tip -> Ä‘Ä©a báº©n -> Dá»n sáº¡ch & Leaving Fail-Safe!
// =========================================================================
const TEPPAN_FURS = ['#FFF7ED', '#FDE68A', '#FED7AA', '#E2E8F0', '#FBCFE8'];
const TEPPAN_SHIRTS = ['#3B82F6', '#EC4899', '#10B981', '#8B5CF6', '#F59E0B'];

function ensureTeppanRuntime(sim) {
  if (sim.teppan) return sim.teppan;
  const cfg = TEPPAN_WING_CONFIG;
  sim.teppan = {
    active: false,
    nextId: 1,
    spawnTimer: 1.2,
    tables: cfg.tables.map((t) => ({
      id: t.id,
      gx: t.gx,
      gy: t.gy,
      occupantId: null,
      dirty: false,
      dirtySince: 0,
      plateDishId: null
    })),
    chefs: [],
    waiters: [],
    customers: [],
    orders: []
  };
  return sim.teppan;
}

function movePointStep(ent, tx, ty, speed, dt) {
  const dx = tx - ent.gx;
  const dy = ty - ent.gy;
  const dist = Math.hypot(dx, dy);
  if (dist <= 0.12) {
    ent.gx = tx;
    ent.gy = ty;
    return true;
  }
  const step = Math.min(dist, speed * dt);
  ent.gx += (dx / dist) * step;
  ent.gy += (dy / dist) * step;
  return false;
}

export function cleanTeppanTableManually(sim, tableId, callbacks) {
  const tp = sim?.teppan;
  if (!tp || !tp.active) return false;
  const tbl = tp.tables.find((t) => t.id === tableId);
  if (!tbl || !tbl.dirty) return false;
  tbl.dirty = false;
  tbl.dirtySince = 0;
  // Giáº£i phÃ³ng bá»“i bÃ n Ä‘ang Ä‘i dá»n bÃ n nÃ y (Anti-Stuck!)
  tp.waiters.forEach((w) => {
    if (w.task === 'clean' && w.targetTableId === tableId) {
      w.task = 'idle';
      w.targetTableId = null;
      w.cleanTimer = 0;
      w.progressPct = 0;
    }
  });
  callbacks?.onSound?.('clean');
  emitSushiFloater(sim, tbl.gx, tbl.gy, 'Sáº¡ch bÃ³ng! âœ¨', '#86EFAC');
  return true;
}

function stepTeppanWingSimulation(sim, state, dt, callbacks, rb) {
  const tp = ensureTeppanRuntime(sim);
  const tw = state?.wings?.teppan_wing;
  const isLoc0 = (state?.currentLocation || 0) === 0;
  if (!isLoc0 || !tw?.unlocked) {
    tp.active = false;
    return;
  }
  tp.active = true;
  const cfg = TEPPAN_WING_CONFIG;

  // 1) Äá»“ng bá»™ sá»‘ Äáº§u Báº¿p NÆ°á»›ng (1..3) & Bá»“i BÃ n Teppan (1..3)
  const wantChefs = Math.max(1, Math.min(3, tw.chefs || 1));
  while (tp.chefs.length < wantChefs) {
    const idx = tp.chefs.length;
    const spot = cfg.chefSpots[idx] || cfg.chefSpots[0];
    tp.chefs.push({
      id: `tchef_${idx}`,
      gx: spot.gx,
      gy: spot.gy,
      busy: false,
      orderId: null,
      dishId: null,
      timer: 0,
      duration: 2.8,
      progressPct: 0,
      waitingIngredient: false
    });
  }
  if (tp.chefs.length > wantChefs) tp.chefs.length = wantChefs;

  const wantWaiters = Math.max(1, Math.min(3, tw.waiters || 1));
  while (tp.waiters.length < wantWaiters) {
    const idx = tp.waiters.length;
    const spot = cfg.waiterIdleSpots[idx] || cfg.waiterIdleSpots[0];
    tp.waiters.push({
      id: `twaiter_${idx}`,
      gx: spot.gx,
      gy: spot.gy,
      homeGx: spot.gx,
      homeGy: spot.gy,
      task: 'idle',
      targetTableId: null,
      orderId: null,
      carryingDishId: null,
      cleanTimer: 0,
      taskAge: 0,
      progressPct: 0
    });
  }
  if (tp.waiters.length > wantWaiters) tp.waiters.length = wantWaiters;

  // 2) Sinh khÃ¡ch má»›i Ä‘i tá»« vá»‰a hÃ¨ qua cá»­a Noren Ä‘á» vÃ o bÃ n trá»‘ng sáº¡ch (T1..T6)
  tp.spawnTimer -= dt;
  if (tp.spawnTimer <= 0 && tp.customers.length < 10) {
    const freeTbl = tp.tables.find((t) => tw.tables?.[t.id]?.unlocked && !t.occupantId && !t.dirty);
    if (freeTbl) {
      const cid = `tcust_${tp.nextId++}`;
      freeTbl.occupantId = cid;
      const unlockedDishes = cfg.dishes.filter((d) => tw.dishes?.[d.id]?.unlocked);
      const pick = unlockedDishes[Math.floor(Math.random() * unlockedDishes.length)] || cfg.dishes[0];
      tp.customers.push({
        id: cid,
        gx: cfg.doorOut.gx,
        gy: 11.4,
        phase: 'to_door',
        state: 'walking_in',
        tableId: freeTbl.id,
        dishId: pick.id,
        eatTimer: 0,
        leaveTimer: 0,
        fur: TEPPAN_FURS[tp.nextId % TEPPAN_FURS.length],
        shirt: TEPPAN_SHIRTS[tp.nextId % TEPPAN_SHIRTS.length],
        bobPhase: Math.random() * 6
      });
      tp.spawnTimer = 2.6 + Math.random() * 1.8;
    } else {
      tp.spawnTimer = 1.2;
    }
  }

  const waiterSpeed = 2.9 + (tw.waiterSpeedLv || 1) * 0.14;
  const cleanDur = Math.max(0.55, 1.5 - (tw.waiterSpeedLv || 1) * 0.05);

  // 3) Cáº­p nháº­t KhÃ¡ch Sáº£nh Teppan (vÃ o cá»­a -> ngá»“i bÃ n -> chá» mÃ³n -> Äƒn & tráº£ tiá»n -> Leaving Fail-Safe!)
  for (let i = tp.customers.length - 1; i >= 0; i--) {
    const c = tp.customers[i];
    const tbl = tp.tables.find((t) => t.id === c.tableId);
    if (c.state === 'walking_in') {
      if (c.phase === 'to_door') {
        if (movePointStep(c, cfg.doorOut.gx, cfg.doorOut.gy, 2.7, dt)) c.phase = 'in_door';
      } else if (c.phase === 'in_door') {
        if (movePointStep(c, cfg.doorIn.gx, cfg.doorIn.gy, 2.7, dt)) c.phase = 'to_seat';
      } else if (tbl) {
        if (movePointStep(c, tbl.gx, tbl.gy - 0.55, 2.6, dt)) {
          c.state = 'waiting_order';
        }
      }
    } else if (c.state === 'eating') {
      c.eatTimer -= dt;
      if (c.eatTimer <= 0) {
        const dish = getTeppanDishById(c.dishId);
        const dishLv = tw.dishes?.[dish.id]?.level || 1;
        const tblLv = tw.tables?.[c.tableId]?.level || 1;
        const pay = Math.round(
          getTeppanDishPrice(dish, dishLv) *
          getTeppanTableTipMult(tblLv) *
          (rb?.globalPriceMult || 1)
        );
        callbacks?.onEarnCash?.(pay, true);
        callbacks?.onSound?.('coin');
        if (tbl) {
          emitSushiFloater(sim, tbl.gx, tbl.gy, `+$${pay}`, '#FEF08A');
          tbl.plateDishId = null;
          tbl.occupantId = null;
          tbl.dirty = true;
          tbl.dirtySince = 0;
        }
        c.state = 'leaving';
        c.phase = 'to_door_in';
        c.leaveTimer = 0;
      }
    } else if (c.state === 'leaving') {
      c.leaveTimer += dt;
      if (c.leaveTimer >= 10) {
        tp.customers.splice(i, 1);
        continue;
      }
      if (c.phase === 'to_door_in') {
        if (movePointStep(c, cfg.doorIn.gx, cfg.doorIn.gy, 2.9, dt)) c.phase = 'to_door_out';
      } else if (c.phase === 'to_door_out') {
        if (movePointStep(c, cfg.doorOut.gx, cfg.doorOut.gy, 2.9, dt)) c.phase = 'to_sidewalk';
      } else {
        if (movePointStep(c, cfg.doorOut.gx + 4.5, 12.2, 3.0, dt)) {
          tp.customers.splice(i, 1);
        }
      }
    }
  }

  // TÄƒng tuá»•i bÃ n báº©n
  tp.tables.forEach((t) => {
    if (t.dirty) t.dirtySince += dt;
  });

  // 4) Äáº§u Báº¿p NÆ°á»›ng Teppan (trá»« nguyÃªn liá»‡u tháº­t tá»« Kho Láº¡nh chung -> nÆ°á»›ng -> Ä‘áº·t lÃªn pickupCounter!)
  const stock = state?.coldStorage?.stock || {};
  tp.chefs.forEach((ch) => {
    if (!ch.busy) {
      const nextOrd = tp.orders.find((o) => o.status === 'queued');
      if (nextOrd) {
        const dish = getTeppanDishById(nextOrd.dishId);
        const req = dish.ingredients || {};
        const hasAll = Object.entries(req).every(([k, v]) => (stock[k] ?? 0) >= v);
        if (!hasAll) {
          ch.waitingIngredient = true;
          return;
        }
        ch.waitingIngredient = false;
        callbacks?.onConsumeRawIngredients?.(req);
        nextOrd.status = 'cooking';
        ch.busy = true;
        ch.orderId = nextOrd.id;
        ch.dishId = dish.id;
        ch.duration = getTeppanCookSec(dish, tw.chefSpeedLv || 1);
        ch.timer = ch.duration;
        ch.progressPct = 0;
      } else {
        ch.waitingIngredient = false;
      }
    } else {
      ch.timer -= dt;
      ch.progressPct = Math.max(0, Math.min(1, 1 - ch.timer / Math.max(0.2, ch.duration)));
      if (ch.timer <= 0) {
        const ord = tp.orders.find((o) => o.id === ch.orderId);
        if (ord) ord.status = 'ready';
        ch.busy = false;
        ch.orderId = null;
        ch.dishId = null;
        ch.progressPct = 0;
      }
    }
  });

  // 5) Bá»“i BÃ n Teppan (Æ°u tiÃªn dá»n bÃ n báº©n > bÆ°ng Ä‘Ä©a sáºµn > ghi order khÃ¡ch chá»!)
  tp.waiters.forEach((w) => {
    w.taskAge += dt;
    if (w.task !== 'idle' && w.taskAge > 14) {
      // Anti-Stuck Watchdog
      w.task = 'idle';
      w.targetTableId = null;
      w.orderId = null;
      w.carryingDishId = null;
      w.progressPct = 0;
      w.taskAge = 0;
    }

    if (w.task === 'idle') {
      w.taskAge = 0;
      // Æ¯u tiÃªn 1: BÃ n báº©n chÆ°a cÃ³ ai dá»n
      const dirtyTbl = tp.tables.find(
        (t) => t.dirty && !tp.waiters.some((ow) => ow.task === 'clean' && ow.targetTableId === t.id)
      );
      if (dirtyTbl) {
        w.task = 'clean';
        w.targetTableId = dirtyTbl.id;
        w.cleanTimer = cleanDur;
        return;
      }
      // Æ¯u tiÃªn 2: ÄÄ©a mÃ³n Ä‘Ã£ nÆ°á»›ng xong trÃªn pickupCounter
      const readyOrd = tp.orders.find((o) => o.status === 'ready');
      if (readyOrd) {
        readyOrd.status = 'delivering';
        w.task = 'pickup';
        w.orderId = readyOrd.id;
        w.targetTableId = readyOrd.tableId;
        return;
      }
      // Æ¯u tiÃªn 3: KhÃ¡ch Ä‘ang chá» ghi mÃ³n
      const waitingCust = tp.customers.find(
        (c) =>
          c.state === 'waiting_order' &&
          !tp.waiters.some((ow) => ow.task === 'take_order' && ow.targetTableId === c.tableId)
      );
      if (waitingCust) {
        w.task = 'take_order';
        w.targetTableId = waitingCust.tableId;
        return;
      }
      movePointStep(w, w.homeGx, w.homeGy, waiterSpeed * 0.7, dt);
    } else if (w.task === 'clean') {
      const tbl = tp.tables.find((t) => t.id === w.targetTableId);
      if (!tbl || !tbl.dirty) {
        w.task = 'idle';
        w.targetTableId = null;
        w.progressPct = 0;
        return;
      }
      if (movePointStep(w, tbl.gx, tbl.gy + 0.65, waiterSpeed, dt)) {
        w.cleanTimer -= dt;
        w.progressPct = Math.max(0, Math.min(1, 1 - w.cleanTimer / Math.max(0.2, cleanDur)));
        if (w.cleanTimer <= 0) {
          tbl.dirty = false;
          tbl.dirtySince = 0;
          w.task = 'idle';
          w.targetTableId = null;
          w.progressPct = 0;
        }
      }
    } else if (w.task === 'take_order') {
      const cust = tp.customers.find((c) => c.tableId === w.targetTableId && c.state === 'waiting_order');
      const tbl = tp.tables.find((t) => t.id === w.targetTableId);
      if (!cust || !tbl) {
        w.task = 'idle';
        w.targetTableId = null;
        return;
      }
      if (movePointStep(w, tbl.gx, tbl.gy + 0.65, waiterSpeed, dt)) {
        cust.state = 'waiting_food';
        tp.orders.push({
          id: `tord_${tp.nextId++}`,
          tableId: tbl.id,
          dishId: cust.dishId,
          status: 'queued'
        });
        w.task = 'idle';
        w.targetTableId = null;
      }
    } else if (w.task === 'pickup') {
      const ord = tp.orders.find((o) => o.id === w.orderId);
      if (!ord) {
        w.task = 'idle';
        w.orderId = null;
        return;
      }
      if (movePointStep(w, cfg.pickupCounter.gx, cfg.pickupCounter.gy + 0.35, waiterSpeed, dt)) {
        w.carryingDishId = ord.dishId;
        w.task = 'deliver';
      }
    } else if (w.task === 'deliver') {
      const tbl = tp.tables.find((t) => t.id === w.targetTableId);
      const cust = tp.customers.find((c) => c.tableId === w.targetTableId && c.state === 'waiting_food');
      if (!tbl || !cust) {
        tp.orders = tp.orders.filter((o) => o.id !== w.orderId);
        w.task = 'idle';
        w.carryingDishId = null;
        w.orderId = null;
        w.targetTableId = null;
        return;
      }
      if (movePointStep(w, tbl.gx, tbl.gy + 0.65, waiterSpeed, dt)) {
        tbl.plateDishId = w.carryingDishId;
        cust.state = 'eating';
        cust.eatTimer = 3.8;
        tp.orders = tp.orders.filter((o) => o.id !== w.orderId);
        w.task = 'idle';
        w.carryingDishId = null;
        w.orderId = null;
        w.targetTableId = null;
      }
    }
  });
}

// =========================================================================
// PHASE 2: VÃ’NG Láº¶P Váº¬N HÃ€NH THáº¬T 7 BÆ¯á»šC CHO QUÃN MÃŒ RAMEN & GYOZA (ramen_wing)
// KhÃ¡ch qua váº¡ch Zebra Crosswalk -> Xáº¿p hÃ ng mini -> Ngá»“i Bar R1-R2 / BÃ n R3-R6
// -> Gá»i 4 mÃ³n Ramen/Gyoza -> Äáº§u báº¿p Ramen trá»¥ng mÃ¬ (trá»« nguyÃªn liá»‡u tháº­t Kho Láº¡nh!)
// -> Bá»“i bÃ n Ramen bÆ°ng 1-2 bÃ¡t -> KhÃ¡ch Äƒn tráº£ $ + Tip -> BÃ¡t báº©n -> Dá»n sáº¡ch & Leaving Fail-Safe!
// =========================================================================
function ensureRamenRuntime(sim) {
  if (sim.ramen) return sim.ramen;
  const cfg = RAMEN_WING_CONFIG;
  sim.ramen = {
    active: false,
    nextId: 1,
    spawnTimer: 1.4,
    tables: cfg.tables.map((t) => ({
      id: t.id,
      gx: t.gx,
      gy: t.gy,
      isBar: Boolean(t.isBar),
      occupantId: null,
      dirty: false,
      dirtySince: 0,
      plateDishId: null
    })),
    chefs: [],
    waiters: [],
    customers: [],
    orders: []
  };
  return sim.ramen;
}

export function cleanRamenTableManually(sim, tableId, callbacks) {
  const rm = sim?.ramen;
  if (!rm || !rm.active) return false;
  const tbl = rm.tables.find((t) => t.id === tableId);
  if (!tbl || !tbl.dirty) return false;
  tbl.dirty = false;
  tbl.dirtySince = 0;
  rm.waiters.forEach((w) => {
    if (w.task === 'clean' && w.targetTableId === tableId) {
      w.task = 'idle';
      w.targetTableId = null;
      w.cleanTimer = 0;
      w.progressPct = 0;
    }
  });
  callbacks?.onSound?.('clean');
  emitSushiFloater(sim, tbl.gx, tbl.gy, 'Sáº¡ch bÃ³ng! âœ¨', '#86EFAC');
  return true;
}

function stepRamenWingSimulation(sim, state, dt, callbacks, rb) {
  const rm = ensureRamenRuntime(sim);
  const rw = state?.wings?.ramen_wing;
  const isLoc0 = (state?.currentLocation || 0) === 0;
  if (!isLoc0 || !rw?.unlocked) {
    rm.active = false;
    return;
  }
  rm.active = true;
  const cfg = RAMEN_WING_CONFIG;

  // 1) Äá»“ng bá»™ Äáº§u Báº¿p Ramen (1..3) & Bá»“i BÃ n Ramen (1..3)
  const wantChefs = Math.max(1, Math.min(3, rw.chefs || 1));
  while (rm.chefs.length < wantChefs) {
    const idx = rm.chefs.length;
    const spot = cfg.chefSpots[idx] || cfg.chefSpots[0];
    rm.chefs.push({
      id: `rchef_${idx}`,
      gx: spot.gx,
      gy: spot.gy,
      dir: 1,
      busy: false,
      orderId: null,
      dishId: null,
      timer: 0,
      duration: 2.6,
      progressPct: 0,
      waitingIngredient: false
    });
  }
  if (rm.chefs.length > wantChefs) rm.chefs.length = wantChefs;

  const wantWaiters = Math.max(1, Math.min(3, rw.waiters || 1));
  while (rm.waiters.length < wantWaiters) {
    const idx = rm.waiters.length;
    const spot = cfg.waiterIdleSpots[idx] || cfg.waiterIdleSpots[0];
    rm.waiters.push({
      id: `rwaiter_${idx}`,
      gx: spot.gx,
      gy: spot.gy,
      homeGx: spot.gx,
      homeGy: spot.gy,
      dir: 1,
      task: 'idle',
      targetTableId: null,
      orderId: null,
      carryingDishId: null,
      carryingQueue: [],
      cleanTimer: 0,
      taskAge: 0,
      progressPct: 0
    });
  }
  if (rm.waiters.length > wantWaiters) rm.waiters.length = wantWaiters;

  // 2) Sinh khÃ¡ch tá»« phÃ­a Báº¯c Ä‘Æ°á»ng Ä‘i qua váº¡ch Zebra Crosswalk sang QuÃ¡n MÃ¬ Ramen (tá»‘i Ä‘a 4 khÃ¡ch xáº¿p hÃ ng mini)
  rm.spawnTimer -= dt;
  const queuedCusts = rm.customers.filter((c) => c.state === 'queued');
  if (rm.spawnTimer <= 0 && rm.customers.length < 12) {
    const freeSeat = rm.tables.find((t) => rw.tables?.[t.id]?.unlocked && !t.occupantId && !t.dirty);
    if (freeSeat || queuedCusts.length < cfg.queueSlots.length) {
      const cid = `rcust_${rm.nextId++}`;
      const unlockedDishes = cfg.dishes.filter((d) => rw.dishes?.[d.id]?.unlocked);
      const pick = unlockedDishes[Math.floor(Math.random() * unlockedDishes.length)] || cfg.dishes[0];
      if (freeSeat) freeSeat.occupantId = cid;
      rm.customers.push({
        id: cid,
        gx: cfg.crosswalkNorth.gx + (Math.random() - 0.5) * 2.2,
        gy: 13.0,
        phase: 'to_crosswalk_n',
        state: freeSeat ? 'walking_in' : 'to_queue',
        tableId: freeSeat ? freeSeat.id : null,
        queueSlot: freeSeat ? -1 : queuedCusts.length,
        dishId: pick.id,
        eatTimer: 0,
        leaveTimer: 0,
        fur: TEPPAN_FURS[rm.nextId % TEPPAN_FURS.length],
        shirt: TEPPAN_SHIRTS[(rm.nextId + 2) % TEPPAN_SHIRTS.length],
        bobPhase: Math.random() * 6
      });
      rm.spawnTimer = 2.4 + Math.random() * 1.6;
    } else {
      rm.spawnTimer = 1.2;
    }
  }

  // Cho khÃ¡ch Ä‘áº§u hÃ ng Ä‘á»£i (queue) vÃ o gháº¿ trá»‘ng sáº¡ch ngay khi cÃ³ chá»—!
  const nextQueued = rm.customers.find((c) => c.state === 'queued');
  if (nextQueued) {
    const freeSeat = rm.tables.find((t) => rw.tables?.[t.id]?.unlocked && !t.occupantId && !t.dirty);
    if (freeSeat) {
      freeSeat.occupantId = nextQueued.id;
      nextQueued.tableId = freeSeat.id;
      nextQueued.state = 'walking_in';
      nextQueued.phase = 'to_door';
      nextQueued.queueSlot = -1;
      let qIdx = 0;
      rm.customers.forEach((c) => {
        if (c.state === 'queued' || c.state === 'to_queue') {
          c.queueSlot = Math.min(cfg.queueSlots.length - 1, qIdx++);
        }
      });
    }
  }

  const waiterSpeed = 3.0 + (rw.waiterSpeedLv || 1) * 0.14;
  const waiterCap = getRamenWaiterCapacity(rw.waiterSpeedLv || 1);
  const cleanDur = Math.max(0.55, 1.45 - (rw.waiterSpeedLv || 1) * 0.05);

  // 3) Cáº­p nháº­t KhÃ¡ch QuÃ¡n MÃ¬ (Crosswalk -> Queue -> Door -> Seat -> Ä‚n tráº£ $ + Tip -> Leaving Fail-Safe!)
  for (let i = rm.customers.length - 1; i >= 0; i--) {
    const c = rm.customers[i];
    const tbl = c.tableId ? rm.tables.find((t) => t.id === c.tableId) : null;

    if (c.state === 'to_queue' || c.state === 'walking_in') {
      if (c.phase === 'to_crosswalk_n') {
        if (movePointStep(c, cfg.crosswalkNorth.gx, cfg.crosswalkNorth.gy, 2.7, dt)) c.phase = 'crossing_south';
      } else if (c.phase === 'crossing_south') {
        if (movePointStep(c, cfg.crosswalkSouth.gx, cfg.crosswalkSouth.gy, 2.8, dt)) {
          c.phase = c.state === 'to_queue' ? 'to_slot' : 'to_door';
        }
      } else if (c.state === 'to_queue') {
        const slot = cfg.queueSlots[Math.max(0, Math.min(cfg.queueSlots.length - 1, c.queueSlot))] || cfg.queueSlots[0];
        if (movePointStep(c, slot.gx, slot.gy, 2.6, dt)) {
          c.state = 'queued';
        }
      } else if (c.phase === 'to_door') {
        if (movePointStep(c, cfg.doorOut.gx, cfg.doorOut.gy, 2.7, dt)) c.phase = 'in_door';
      } else if (c.phase === 'in_door') {
        if (movePointStep(c, cfg.doorIn.gx, cfg.doorIn.gy, 2.7, dt)) c.phase = 'to_seat';
      } else if (tbl) {
        const seatGy = tbl.isBar ? tbl.gy + 0.05 : tbl.gy - 0.55;
        if (movePointStep(c, tbl.gx, seatGy, 2.6, dt)) {
          c.state = 'waiting_order';
        }
      }
    } else if (c.state === 'queued') {
      const slot = cfg.queueSlots[Math.max(0, Math.min(cfg.queueSlots.length - 1, c.queueSlot))] || cfg.queueSlots[0];
      movePointStep(c, slot.gx, slot.gy, 2.2, dt);
    } else if (c.state === 'eating') {
      c.eatTimer -= dt;
      if (c.eatTimer <= 0) {
        const dish = getRamenDishById(c.dishId);
        const dishLv = rw.dishes?.[dish.id]?.level || 1;
        const tblLv = rw.tables?.[c.tableId]?.level || 1;
        const pay = Math.round(
          getRamenDishPrice(dish, dishLv) *
          getRamenTableTipMult(tblLv) *
          (rb?.globalPriceMult || 1)
        );
        callbacks?.onEarnCash?.(pay, true);
        callbacks?.onSound?.('coin');
        if (tbl) {
          emitSushiFloater(sim, tbl.gx, tbl.gy, `+$${pay}`, '#FEF08A');
          tbl.plateDishId = null;
          tbl.occupantId = null;
          tbl.dirty = true;
          tbl.dirtySince = 0;
        }
        c.state = 'leaving';
        c.phase = 'to_door_in';
        c.leaveTimer = 0;
      }
    } else if (c.state === 'leaving') {
      c.leaveTimer += dt;
      if (c.leaveTimer >= 10) {
        rm.customers.splice(i, 1);
        continue;
      }
      if (c.phase === 'to_door_in') {
        if (movePointStep(c, cfg.doorIn.gx, cfg.doorIn.gy, 2.9, dt)) c.phase = 'to_door_out';
      } else if (c.phase === 'to_door_out') {
        if (movePointStep(c, cfg.doorOut.gx, cfg.doorOut.gy, 2.9, dt)) c.phase = 'to_cw_s';
      } else if (c.phase === 'to_cw_s') {
        if (movePointStep(c, cfg.crosswalkSouth.gx, cfg.crosswalkSouth.gy, 3.0, dt)) c.phase = 'to_cw_n';
      } else if (c.phase === 'to_cw_n') {
        if (movePointStep(c, cfg.crosswalkNorth.gx, cfg.crosswalkNorth.gy, 3.1, dt)) c.phase = 'despawn';
      } else {
        if (movePointStep(c, cfg.crosswalkNorth.gx + 5.0, 12.6, 3.2, dt)) {
          rm.customers.splice(i, 1);
        }
      }
    }
  }

  rm.tables.forEach((t) => {
    if (t.dirty) t.dirtySince += dt;
  });

  // 4) Äáº§u Báº¿p Ramen (trá»« nguyÃªn liá»‡u tháº­t tá»« Kho Láº¡nh chung -> trá»¥ng mÃ¬/Ã¡p cháº£o -> Ä‘áº·t bÃ¡t lÃªn pickupCounter!)
  const stock = state?.coldStorage?.stock || {};
  rm.chefs.forEach((ch) => {
    if (!ch.busy) {
      const nextOrd = rm.orders.find((o) => o.status === 'queued');
      if (nextOrd) {
        const dish = getRamenDishById(nextOrd.dishId);
        const req = dish.ingredients || {};
        const hasAll = Object.entries(req).every(([k, v]) => (stock[k] ?? 0) >= v);
        if (!hasAll) {
          ch.waitingIngredient = true;
          return;
        }
        ch.waitingIngredient = false;
        callbacks?.onConsumeRawIngredients?.(req);
        nextOrd.status = 'cooking';
        ch.busy = true;
        ch.orderId = nextOrd.id;
        ch.dishId = dish.id;
        ch.duration = getRamenCookSec(dish, rw.chefSpeedLv || 1);
        ch.timer = ch.duration;
        ch.progressPct = 0;
      } else {
        ch.waitingIngredient = false;
      }
    } else {
      ch.timer -= dt;
      ch.progressPct = Math.max(0, Math.min(1, 1 - ch.timer / Math.max(0.2, ch.duration)));
      if (ch.timer <= 0) {
        const ord = rm.orders.find((o) => o.id === ch.orderId);
        if (ord) ord.status = 'ready';
        ch.busy = false;
        ch.orderId = null;
        ch.dishId = null;
        ch.progressPct = 0;
      }
    }
  });

  // 5) Bá»“i BÃ n Ramen (Æ°u tiÃªn dá»n bÃ¡t báº©n > bÆ°ng 1-2 bÃ¡t sáºµn tá»« Lv.6+ > ghi order khÃ¡ch chá»!)
  const hasQueuedWaiterTrigger = rm.customers.some((c) => c.state === 'queued');
  rm.waiters.forEach((w) => {
    w.taskAge += dt;
    if (w.task !== 'idle' && w.taskAge > 14) {
      w.task = 'idle';
      w.targetTableId = null;
      w.orderId = null;
      w.carryingDishId = null;
      w.carryingQueue = [];
      w.progressPct = 0;
      w.taskAge = 0;
    }

    const moveW = (tx, ty, spd) => {
      if (Math.abs(tx - w.gx) > 0.05) w.dir = tx >= w.gx ? 1 : -1;
      return movePointStep(w, tx, ty, spd, dt);
    };

    if (w.task === 'idle') {
      w.taskAge = 0;
      const urgentDirty = rm.tables.find(
        (t) =>
          t.dirty &&
          (t.dirtySince >= 4 || hasQueuedWaiterTrigger) &&
          !rm.waiters.some((ow) => ow.task === 'clean' && ow.targetTableId === t.id)
      );
      if (urgentDirty) {
        w.task = 'clean';
        w.targetTableId = urgentDirty.id;
        w.cleanTimer = cleanDur;
        return;
      }
      const readyOrds = rm.orders.filter((o) => o.status === 'ready').slice(0, waiterCap);
      if (readyOrds.length > 0) {
        readyOrds.forEach((o) => {
          o.status = 'delivering';
        });
        w.task = 'pickup';
        w.carryingQueue = readyOrds.map((o) => ({ orderId: o.id, tableId: o.tableId, dishId: o.dishId }));
        w.orderId = readyOrds[0].id;
        w.targetTableId = readyOrds[0].tableId;
        return;
      }
      const waitingCust = rm.customers.find(
        (c) =>
          c.state === 'waiting_order' &&
          !rm.waiters.some((ow) => ow.task === 'take_order' && ow.targetTableId === c.tableId)
      );
      if (waitingCust) {
        w.task = 'take_order';
        w.targetTableId = waitingCust.tableId;
        return;
      }
      const anyDirty = rm.tables.find(
        (t) => t.dirty && !rm.waiters.some((ow) => ow.task === 'clean' && ow.targetTableId === t.id)
      );
      if (anyDirty) {
        w.task = 'clean';
        w.targetTableId = anyDirty.id;
        w.cleanTimer = cleanDur;
        return;
      }
      moveW(w.homeGx, w.homeGy, waiterSpeed * 0.7);
    } else if (w.task === 'clean') {
      const tbl = rm.tables.find((t) => t.id === w.targetTableId);
      if (!tbl || !tbl.dirty) {
        w.task = 'idle';
        w.targetTableId = null;
        w.progressPct = 0;
        return;
      }
      const targetGx = tbl.isBar ? tbl.gx + 0.6 : tbl.gx;
      const targetGy = tbl.isBar ? tbl.gy : tbl.gy + 0.65;
      if (moveW(targetGx, targetGy, waiterSpeed)) {
        w.cleanTimer -= dt;
        w.progressPct = Math.max(0, Math.min(1, 1 - w.cleanTimer / Math.max(0.2, cleanDur)));
        if (w.cleanTimer <= 0) {
          tbl.dirty = false;
          tbl.dirtySince = 0;
          w.task = 'idle';
          w.targetTableId = null;
          w.progressPct = 0;
        }
      }
    } else if (w.task === 'take_order') {
      const cust = rm.customers.find((c) => c.tableId === w.targetTableId && c.state === 'waiting_order');
      const tbl = rm.tables.find((t) => t.id === w.targetTableId);
      if (!cust || !tbl) {
        w.task = 'idle';
        w.targetTableId = null;
        return;
      }
      const targetGx = tbl.isBar ? tbl.gx + 0.6 : tbl.gx;
      const targetGy = tbl.isBar ? tbl.gy : tbl.gy + 0.65;
      if (moveW(targetGx, targetGy, waiterSpeed)) {
        cust.state = 'waiting_food';
        rm.orders.push({
          id: `rord_${rm.nextId++}`,
          tableId: tbl.id,
          dishId: cust.dishId,
          status: 'queued'
        });
        w.task = 'idle';
        w.targetTableId = null;
      }
    } else if (w.task === 'pickup') {
      if (!w.carryingQueue || w.carryingQueue.length === 0) {
        w.task = 'idle';
        w.orderId = null;
        return;
      }
      if (moveW(cfg.pickupCounter.gx + 0.65, cfg.pickupCounter.gy, waiterSpeed)) {
        const cur = w.carryingQueue[0];
        w.carryingDishId = cur.dishId;
        w.orderId = cur.orderId;
        w.targetTableId = cur.tableId;
        w.task = 'deliver';
      }
    } else if (w.task === 'deliver') {
      const tbl = rm.tables.find((t) => t.id === w.targetTableId);
      const cust = rm.customers.find((c) => c.tableId === w.targetTableId && c.state === 'waiting_food');
      if (!tbl || !cust) {
        rm.orders = rm.orders.filter((o) => o.id !== w.orderId);
        w.carryingQueue = (w.carryingQueue || []).slice(1);
        if (w.carryingQueue.length > 0) {
          const next = w.carryingQueue[0];
          w.carryingDishId = next.dishId;
          w.orderId = next.orderId;
          w.targetTableId = next.tableId;
        } else {
          w.task = 'idle';
          w.carryingDishId = null;
          w.orderId = null;
          w.targetTableId = null;
        }
        return;
      }
      const targetGx = tbl.isBar ? tbl.gx + 0.6 : tbl.gx;
      const targetGy = tbl.isBar ? tbl.gy : tbl.gy + 0.65;
      if (moveW(targetGx, targetGy, waiterSpeed)) {
        tbl.plateDishId = w.carryingDishId;
        cust.state = 'eating';
        cust.eatTimer = tbl.isBar ? 3.4 : 3.8;
        rm.orders = rm.orders.filter((o) => o.id !== w.orderId);
        w.carryingQueue = (w.carryingQueue || []).slice(1);
        if (w.carryingQueue.length > 0) {
          const next = w.carryingQueue[0];
          w.carryingDishId = next.dishId;
          w.orderId = next.orderId;
          w.targetTableId = next.tableId;
        } else {
          w.task = 'idle';
          w.carryingDishId = null;
          w.orderId = null;
          w.targetTableId = null;
        }
      }
    }
  });
}

// =========================================================================
// PHASE 3: VÃ’NG Láº¶P Váº¬N HÃ€NH THáº¬T 7 BÆ¯á»šC CHO VÆ¯á»œN TRÃ€ Äáº O & BÃNH MOCHI (teahouse_wing)
// KhÃ¡ch Ä‘i lá»‘i Ä‘Ã¡ Tobi-ishi -> Cá»•ng Tre -> Xáº¿p hÃ ng mini -> Ngá»“i DÃ¹ Äá» M1-M2 (+15% Tip) / Tatami M3-M6
// -> Gá»i 4 set TrÃ  & Mochi -> Thá»£ Pha TrÃ  trá»« nguyÃªn liá»‡u tháº­t Kho Láº¡nh -> Phá»¥c Vá»¥ Kimono bÆ°ng 1-2 khay
// -> KhÃ¡ch thÆ°á»Ÿng trÃ  tráº£ $ + Tip cao (+20% ná»n) -> Khay báº©n -> Dá»n sáº¡ch & Leaving Fail-Safe!
// =========================================================================
const TEA_KIMONO_SHIRTS = ['#F472B6', '#A78BFA', '#34D399', '#FBBF24', '#FB7185'];

function ensureTeahouseRuntime(sim) {
  if (sim.teahouse) return sim.teahouse;
  const cfg = TEAHOUSE_WING_CONFIG;
  sim.teahouse = {
    active: false,
    nextId: 1,
    spawnTimer: 1.5,
    tables: cfg.tables.map((t) => ({
      id: t.id,
      gx: t.gx,
      gy: t.gy,
      isOutdoor: Boolean(t.isOutdoor),
      occupantId: null,
      dirty: false,
      dirtySince: 0,
      plateDishId: null
    })),
    chefs: [],
    waiters: [],
    customers: [],
    orders: []
  };
  return sim.teahouse;
}

export function cleanTeahouseTableManually(sim, tableId, callbacks) {
  const th = sim?.teahouse;
  if (!th || !th.active) return false;
  const tbl = th.tables.find((t) => t.id === tableId);
  if (!tbl || !tbl.dirty) return false;
  tbl.dirty = false;
  tbl.dirtySince = 0;
  th.waiters.forEach((w) => {
    if (w.task === 'clean' && w.targetTableId === tableId) {
      w.task = 'idle';
      w.targetTableId = null;
      w.cleanTimer = 0;
      w.progressPct = 0;
    }
  });
  callbacks?.onSound?.('clean');
  emitSushiFloater(sim, tbl.gx, tbl.gy, 'Sáº¡ch bÃ³ng! âœ¨', '#86EFAC');
  return true;
}

function stepTeahouseWingSimulation(sim, state, dt, callbacks, rb) {
  const th = ensureTeahouseRuntime(sim);
  const mw = state?.wings?.teahouse_wing;
  const isLoc0 = (state?.currentLocation || 0) === 0;
  if (!isLoc0 || !mw?.unlocked) {
    th.active = false;
    return;
  }
  th.active = true;
  const cfg = TEAHOUSE_WING_CONFIG;

  // 1) Äá»“ng bá»™ Thá»£ Pha TrÃ  (1..3) & Phá»¥c Vá»¥ TrÃ  Äáº¡o (1..3)
  const wantChefs = Math.max(1, Math.min(3, mw.chefs || 1));
  while (th.chefs.length < wantChefs) {
    const idx = th.chefs.length;
    const spot = cfg.chefSpots[idx] || cfg.chefSpots[0];
    th.chefs.push({
      id: `mchef_${idx}`,
      gx: spot.gx,
      gy: spot.gy,
      dir: 1,
      busy: false,
      orderId: null,
      dishId: null,
      timer: 0,
      duration: 2.5,
      progressPct: 0,
      waitingIngredient: false
    });
  }
  if (th.chefs.length > wantChefs) th.chefs.length = wantChefs;

  const wantWaiters = Math.max(1, Math.min(3, mw.waiters || 1));
  while (th.waiters.length < wantWaiters) {
    const idx = th.waiters.length;
    const spot = cfg.waiterIdleSpots[idx] || cfg.waiterIdleSpots[0];
    th.waiters.push({
      id: `mwaiter_${idx}`,
      gx: spot.gx,
      gy: spot.gy,
      homeGx: spot.gx,
      homeGy: spot.gy,
      dir: 1,
      task: 'idle',
      targetTableId: null,
      orderId: null,
      carryingDishId: null,
      carryingQueue: [],
      cleanTimer: 0,
      taskAge: 0,
      progressPct: 0
    });
  }
  if (th.waiters.length > wantWaiters) th.waiters.length = wantWaiters;

  // 2) Sinh khÃ¡ch máº·c Kimono/dáº¡o phá»‘ Ä‘i dá»c lá»‘i Ä‘Ã¡ Tobi-ishi lÃªn Cá»•ng Tre VÆ°á»n TrÃ  Äáº¡o
  th.spawnTimer -= dt;
  const queuedCusts = th.customers.filter((c) => c.state === 'queued');
  if (th.spawnTimer <= 0 && th.customers.length < 12) {
    const freeSeat = th.tables.find((t) => mw.tables?.[t.id]?.unlocked && !t.occupantId && !t.dirty);
    if (freeSeat || queuedCusts.length < cfg.queueSlots.length) {
      const cid = `mcust_${th.nextId++}`;
      const unlockedDishes = cfg.dishes.filter((d) => mw.dishes?.[d.id]?.unlocked);
      const pick = unlockedDishes[Math.floor(Math.random() * unlockedDishes.length)] || cfg.dishes[0];
      if (freeSeat) freeSeat.occupantId = cid;
      th.customers.push({
        id: cid,
        gx: cfg.crosswalkNorth.gx + (Math.random() - 0.5) * 1.8,
        gy: 13.0,
        phase: 'to_cw_n',
        state: freeSeat ? 'walking_in' : 'to_queue',
        tableId: freeSeat ? freeSeat.id : null,
        queueSlot: freeSeat ? -1 : queuedCusts.length,
        dishId: pick.id,
        eatTimer: 0,
        leaveTimer: 0,
        fur: TEPPAN_FURS[th.nextId % TEPPAN_FURS.length],
        shirt: TEA_KIMONO_SHIRTS[th.nextId % TEA_KIMONO_SHIRTS.length],
        bobPhase: Math.random() * 6
      });
      th.spawnTimer = 2.5 + Math.random() * 1.6;
    } else {
      th.spawnTimer = 1.2;
    }
  }

  // Cho khÃ¡ch Ä‘áº§u hÃ ng Ä‘á»£i vÃ o chá»— sáº¡ch ngay khi cÃ³ chá»—!
  const nextQueued = th.customers.find((c) => c.state === 'queued');
  if (nextQueued) {
    const freeSeat = th.tables.find((t) => mw.tables?.[t.id]?.unlocked && !t.occupantId && !t.dirty);
    if (freeSeat) {
      freeSeat.occupantId = nextQueued.id;
      nextQueued.tableId = freeSeat.id;
      nextQueued.state = 'walking_in';
      nextQueued.phase = 'to_gate';
      nextQueued.queueSlot = -1;
      let qIdx = 0;
      th.customers.forEach((c) => {
        if (c.state === 'queued' || c.state === 'to_queue') {
          c.queueSlot = Math.min(cfg.queueSlots.length - 1, qIdx++);
        }
      });
    }
  }

  const waiterSpeed = 3.0 + (mw.waiterSpeedLv || 1) * 0.14;
  const waiterCap = getTeahouseWaiterCapacity(mw.waiterSpeedLv || 1);
  const cleanDur = Math.max(0.55, 1.45 - (mw.waiterSpeedLv || 1) * 0.05);

  // 3) Cáº­p nháº­t KhÃ¡ch VÆ°á»n TrÃ  (Tobi-ishi -> Queue/Gate -> Seat M1..M6 -> ThÆ°á»Ÿng trÃ  tráº£ $ + Tip -> Leaving Fail-Safe!)
  for (let i = th.customers.length - 1; i >= 0; i--) {
    const c = th.customers[i];
    const tbl = c.tableId ? th.tables.find((t) => t.id === c.tableId) : null;

    if (c.state === 'to_queue' || c.state === 'walking_in') {
      if (c.phase === 'to_cw_n') {
        if (movePointStep(c, cfg.crosswalkNorth.gx, cfg.crosswalkNorth.gy, 2.8, dt)) c.phase = 'to_cw_s';
      } else if (c.phase === 'to_cw_s') {
        if (movePointStep(c, cfg.crosswalkSouth.gx, cfg.crosswalkSouth.gy, 2.9, dt)) {
          c.phase = c.state === 'to_queue' ? 'to_slot' : 'to_gate';
        }
      } else if (c.state === 'to_queue') {
        const slot = cfg.queueSlots[Math.max(0, Math.min(cfg.queueSlots.length - 1, c.queueSlot))] || cfg.queueSlots[0];
        if (movePointStep(c, slot.gx, slot.gy, 2.7, dt)) {
          c.state = 'queued';
        }
      } else if (c.phase === 'to_gate') {
        if (movePointStep(c, cfg.gateOut.gx, cfg.gateOut.gy, 2.8, dt)) c.phase = 'in_gate';
      } else if (c.phase === 'in_gate') {
        if (movePointStep(c, cfg.gateIn.gx, cfg.gateIn.gy, 2.8, dt)) c.phase = 'to_seat';
      } else if (tbl) {
        const seatGy = tbl.isOutdoor ? tbl.gy - 0.15 : tbl.gy - 0.55;
        if (movePointStep(c, tbl.gx, seatGy, 2.6, dt)) {
          c.state = 'waiting_order';
        }
      }
    } else if (c.state === 'queued') {
      const slot = cfg.queueSlots[Math.max(0, Math.min(cfg.queueSlots.length - 1, c.queueSlot))] || cfg.queueSlots[0];
      movePointStep(c, slot.gx, slot.gy, 2.2, dt);
    } else if (c.state === 'eating') {
      c.eatTimer -= dt;
      if (c.eatTimer <= 0) {
        const dish = getTeahouseDishById(c.dishId);
        const dishLv = mw.dishes?.[dish.id]?.level || 1;
        const tblLv = mw.tables?.[c.tableId]?.level || 1;
        const pay = Math.round(
          getTeahouseDishPrice(dish, dishLv) *
          getTeahouseTableTipMult(tblLv, Boolean(tbl?.isOutdoor)) *
          (rb?.globalPriceMult || 1)
        );
        callbacks?.onEarnCash?.(pay, true);
        callbacks?.onSound?.('coin');
        if (tbl) {
          emitSushiFloater(sim, tbl.gx, tbl.gy, `+$${pay}`, '#86EFAC');
          tbl.plateDishId = null;
          tbl.occupantId = null;
          tbl.dirty = true;
          tbl.dirtySince = 0;
        }
        c.state = 'leaving';
        c.phase = 'to_gate_in';
        c.leaveTimer = 0;
      }
    } else if (c.state === 'leaving') {
      c.leaveTimer += dt;
      if (c.leaveTimer >= 10) {
        th.customers.splice(i, 1);
        continue;
      }
      if (c.phase === 'to_gate_in') {
        if (movePointStep(c, cfg.gateIn.gx, cfg.gateIn.gy, 2.9, dt)) c.phase = 'to_gate_out';
      } else if (c.phase === 'to_gate_out') {
        if (movePointStep(c, cfg.gateOut.gx, cfg.gateOut.gy, 2.9, dt)) c.phase = 'to_cw_s';
      } else if (c.phase === 'to_cw_s') {
        if (movePointStep(c, cfg.crosswalkSouth.gx, cfg.crosswalkSouth.gy, 3.0, dt)) c.phase = 'to_cw_n';
      } else if (c.phase === 'to_cw_n') {
        if (movePointStep(c, cfg.crosswalkNorth.gx, cfg.crosswalkNorth.gy, 3.1, dt)) c.phase = 'despawn';
      } else {
        if (movePointStep(c, cfg.crosswalkNorth.gx + 5.0, 12.6, 3.2, dt)) {
          th.customers.splice(i, 1);
        }
      }
    }
  }

  th.tables.forEach((t) => {
    if (t.dirty) t.dirtySince += dt;
  });

  // 4) Thá»£ Pha TrÃ  & LÃ m Mochi (trá»« nguyÃªn liá»‡u tháº­t tá»« Kho Láº¡nh chung -> Ä‘Ã¡nh Matcha/náº·n Mochi -> Ä‘áº·t khay lÃªn pickupCounter!)
  const stock = state?.coldStorage?.stock || {};
  th.chefs.forEach((ch) => {
    if (!ch.busy) {
      const nextOrd = th.orders.find((o) => o.status === 'queued');
      if (nextOrd) {
        const dish = getTeahouseDishById(nextOrd.dishId);
        const req = dish.ingredients || {};
        const hasAll = Object.entries(req).every(([k, v]) => (stock[k] ?? 0) >= v);
        if (!hasAll) {
          ch.waitingIngredient = true;
          return;
        }
        ch.waitingIngredient = false;
        callbacks?.onConsumeRawIngredients?.(req);
        nextOrd.status = 'cooking';
        ch.busy = true;
        ch.orderId = nextOrd.id;
        ch.dishId = dish.id;
        ch.duration = getTeahouseCookSec(dish, mw.chefSpeedLv || 1);
        ch.timer = ch.duration;
        ch.progressPct = 0;
      } else {
        ch.waitingIngredient = false;
      }
    } else {
      ch.timer -= dt;
      ch.progressPct = Math.max(0, Math.min(1, 1 - ch.timer / Math.max(0.2, ch.duration)));
      if (ch.timer <= 0) {
        const ord = th.orders.find((o) => o.id === ch.orderId);
        if (ord) ord.status = 'ready';
        ch.busy = false;
        ch.orderId = null;
        ch.dishId = null;
        ch.progressPct = 0;
      }
    }
  });

  // 5) Phá»¥c Vá»¥ TrÃ  Äáº¡o Kimono (Æ°u tiÃªn dá»n khay báº©n > bÆ°ng 1-2 khay sáºµn tá»« Lv.6+ > ghi order khÃ¡ch chá»!)
  const hasQueuedTrigger = th.customers.some((c) => c.state === 'queued');
  th.waiters.forEach((w) => {
    w.taskAge += dt;
    if (w.task !== 'idle' && w.taskAge > 14) {
      w.task = 'idle';
      w.targetTableId = null;
      w.orderId = null;
      w.carryingDishId = null;
      w.carryingQueue = [];
      w.progressPct = 0;
      w.taskAge = 0;
    }

    const moveW = (tx, ty, spd) => {
      if (Math.abs(tx - w.gx) > 0.05) w.dir = tx >= w.gx ? 1 : -1;
      return movePointStep(w, tx, ty, spd, dt);
    };

    if (w.task === 'idle') {
      w.taskAge = 0;
      const urgentDirty = th.tables.find(
        (t) =>
          t.dirty &&
          (t.dirtySince >= 4 || hasQueuedTrigger) &&
          !th.waiters.some((ow) => ow.task === 'clean' && ow.targetTableId === t.id)
      );
      if (urgentDirty) {
        w.task = 'clean';
        w.targetTableId = urgentDirty.id;
        w.cleanTimer = cleanDur;
        return;
      }
      const readyOrds = th.orders.filter((o) => o.status === 'ready').slice(0, waiterCap);
      if (readyOrds.length > 0) {
        readyOrds.forEach((o) => {
          o.status = 'delivering';
        });
        w.task = 'pickup';
        w.carryingQueue = readyOrds.map((o) => ({ orderId: o.id, tableId: o.tableId, dishId: o.dishId }));
        w.orderId = readyOrds[0].id;
        w.targetTableId = readyOrds[0].tableId;
        return;
      }
      const waitingCust = th.customers.find(
        (c) =>
          c.state === 'waiting_order' &&
          !th.waiters.some((ow) => ow.task === 'take_order' && ow.targetTableId === c.tableId)
      );
      if (waitingCust) {
        w.task = 'take_order';
        w.targetTableId = waitingCust.tableId;
        return;
      }
      const anyDirty = th.tables.find(
        (t) => t.dirty && !th.waiters.some((ow) => ow.task === 'clean' && ow.targetTableId === t.id)
      );
      if (anyDirty) {
        w.task = 'clean';
        w.targetTableId = anyDirty.id;
        w.cleanTimer = cleanDur;
        return;
      }
      moveW(w.homeGx, w.homeGy, waiterSpeed * 0.7);
    } else if (w.task === 'clean') {
      const tbl = th.tables.find((t) => t.id === w.targetTableId);
      if (!tbl || !tbl.dirty) {
        w.task = 'idle';
        w.targetTableId = null;
        w.progressPct = 0;
        return;
      }
      if (moveW(tbl.gx, tbl.gy + 0.65, waiterSpeed)) {
        w.cleanTimer -= dt;
        w.progressPct = Math.max(0, Math.min(1, 1 - w.cleanTimer / Math.max(0.2, cleanDur)));
        if (w.cleanTimer <= 0) {
          tbl.dirty = false;
          tbl.dirtySince = 0;
          w.task = 'idle';
          w.targetTableId = null;
          w.progressPct = 0;
        }
      }
    } else if (w.task === 'take_order') {
      const cust = th.customers.find((c) => c.tableId === w.targetTableId && c.state === 'waiting_order');
      const tbl = th.tables.find((t) => t.id === w.targetTableId);
      if (!cust || !tbl) {
        w.task = 'idle';
        w.targetTableId = null;
        return;
      }
      if (moveW(tbl.gx, tbl.gy + 0.65, waiterSpeed)) {
        cust.state = 'waiting_food';
        th.orders.push({
          id: `mord_${th.nextId++}`,
          tableId: tbl.id,
          dishId: cust.dishId,
          status: 'queued'
        });
        w.task = 'idle';
        w.targetTableId = null;
      }
    } else if (w.task === 'pickup') {
      if (!w.carryingQueue || w.carryingQueue.length === 0) {
        w.task = 'idle';
        w.orderId = null;
        return;
      }
      if (moveW(cfg.pickupCounter.gx, cfg.pickupCounter.gy + 0.35, waiterSpeed)) {
        const cur = w.carryingQueue[0];
        w.carryingDishId = cur.dishId;
        w.orderId = cur.orderId;
        w.targetTableId = cur.tableId;
        w.task = 'deliver';
      }
    } else if (w.task === 'deliver') {
      const tbl = th.tables.find((t) => t.id === w.targetTableId);
      const cust = th.customers.find((c) => c.tableId === w.targetTableId && c.state === 'waiting_food');
      if (!tbl || !cust) {
        th.orders = th.orders.filter((o) => o.id !== w.orderId);
        w.carryingQueue = (w.carryingQueue || []).slice(1);
        if (w.carryingQueue.length > 0) {
          const next = w.carryingQueue[0];
          w.carryingDishId = next.dishId;
          w.orderId = next.orderId;
          w.targetTableId = next.tableId;
        } else {
          w.task = 'idle';
          w.carryingDishId = null;
          w.orderId = null;
          w.targetTableId = null;
        }
        return;
      }
      if (moveW(tbl.gx, tbl.gy + 0.65, waiterSpeed)) {
        tbl.plateDishId = w.carryingDishId;
        cust.state = 'eating';
        cust.eatTimer = 3.9;
        th.orders = th.orders.filter((o) => o.id !== w.orderId);
        w.carryingQueue = (w.carryingQueue || []).slice(1);
        if (w.carryingQueue.length > 0) {
          const next = w.carryingQueue[0];
          w.carryingDishId = next.dishId;
          w.orderId = next.orderId;
          w.targetTableId = next.tableId;
        } else {
          w.task = 'idle';
          w.carryingDishId = null;
          w.orderId = null;
          w.targetTableId = null;
        }
      }
    }
  });
}

// =========================================================================
// PHASE 4: VÃ’NG Láº¶P Váº¬N HÃ€NH THáº¬T 7 BÆ¯á»šC CHO Sáº¢NH TIá»†C KAISEKI VEN KÃŠNH (kaiseki_wing)
// KhÃ¡ch VIP (60%) Ä‘i qua Cáº§u Gá»— VÃ²m Äá» Taiko-bashi -> Queue mini -> Ngá»“i ChÃ²i Ven KÃªnh K1-K2 (+20% Tip) / Äáº¡i Sáº£nh K3-K6
// -> Gá»i 4 Äáº¡i Tiá»‡c Kaiseki -> Nghá»‡ NhÃ¢n trá»« nguyÃªn liá»‡u Kho Láº¡nh -> Okami bÆ°ng 1-2 khay
// -> KhÃ¡ch tráº£ $ cao + Tip VÃ ng (+30% ná»n) + cá»© 5 lÆ°á»£t cá»™ng +1â˜… Danh Tiáº¿ng -> Leaving Fail-Safe 12s!
// =========================================================================
const KAISEKI_VIP_KIMONOS = ['#7C3AED', '#DC2626', '#D97706', '#DB2777', '#0D9488'];

function ensureKaisekiRuntime(sim) {
  if (sim.kaiseki) return sim.kaiseki;
  const cfg = KAISEKI_WING_CONFIG;
  sim.kaiseki = {
    active: false,
    nextId: 1,
    spawnTimer: 1.6,
    localServes: 0,
    tables: cfg.tables.map((t) => ({
      id: t.id,
      gx: t.gx,
      gy: t.gy,
      isBalcony: Boolean(t.isBalcony),
      occupantId: null,
      dirty: false,
      dirtySince: 0,
      plateDishId: null
    })),
    chefs: [],
    waiters: [],
    customers: [],
    orders: []
  };
  return sim.kaiseki;
}

export function cleanKaisekiTableManually(sim, tableId, callbacks) {
  const ks = sim?.kaiseki;
  if (!ks || !ks.active) return false;
  const tbl = ks.tables.find((t) => t.id === tableId);
  if (!tbl || !tbl.dirty) return false;
  tbl.dirty = false;
  tbl.dirtySince = 0;
  ks.waiters.forEach((w) => {
    if (w.task === 'clean' && w.targetTableId === tableId) {
      w.task = 'idle';
      w.targetTableId = null;
      w.cleanTimer = 0;
      w.progressPct = 0;
    }
  });
  callbacks?.onSound?.('clean');
  emitSushiFloater(sim, tbl.gx, tbl.gy, 'Sáº¡ch bÃ³ng! âœ¨', '#86EFAC');
  return true;
}

function stepKaisekiWingSimulation(sim, state, dt, callbacks, rb) {
  const ks = ensureKaisekiRuntime(sim);
  const kw = state?.wings?.kaiseki_wing;
  const isLoc0 = (state?.currentLocation || 0) === 0;
  if (!isLoc0 || !kw?.unlocked) {
    ks.active = false;
    return;
  }
  ks.active = true;
  const cfg = KAISEKI_WING_CONFIG;

  // 1) Äá»“ng bá»™ Nghá»‡ NhÃ¢n Kaiseki (1..3) & Phá»¥c Vá»¥ Okami (1..3)
  const wantChefs = Math.max(1, Math.min(3, kw.chefs || 1));
  while (ks.chefs.length < wantChefs) {
    const idx = ks.chefs.length;
    const spot = cfg.chefSpots[idx] || cfg.chefSpots[0];
    ks.chefs.push({
      id: `kchef_${idx}`,
      gx: spot.gx,
      gy: spot.gy,
      dir: -1,
      busy: false,
      orderId: null,
      dishId: null,
      timer: 0,
      duration: 3.0,
      progressPct: 0,
      waitingIngredient: false
    });
  }
  if (ks.chefs.length > wantChefs) ks.chefs.length = wantChefs;

  const wantWaiters = Math.max(1, Math.min(3, kw.waiters || 1));
  while (ks.waiters.length < wantWaiters) {
    const idx = ks.waiters.length;
    const spot = cfg.waiterIdleSpots[idx] || cfg.waiterIdleSpots[0];
    ks.waiters.push({
      id: `kwaiter_${idx}`,
      gx: spot.gx,
      gy: spot.gy,
      homeGx: spot.gx,
      homeGy: spot.gy,
      dir: -1,
      task: 'idle',
      targetTableId: null,
      orderId: null,
      carryingDishId: null,
      carryingQueue: [],
      cleanTimer: 0,
      taskAge: 0,
      progressPct: 0
    });
  }
  if (ks.waiters.length > wantWaiters) ks.waiters.length = wantWaiters;

  // 2) Sinh khÃ¡ch (60% VIP Kimono/Yukata!) Ä‘i tá»« bá» TÃ¢y qua Cáº§u Gá»— VÃ²m Äá» sang Sáº£nh Kaiseki
  ks.spawnTimer -= dt;
  const queuedCusts = ks.customers.filter((c) => c.state === 'queued');
  if (ks.spawnTimer <= 0 && ks.customers.length < 12) {
    const freeSeat = ks.tables.find((t) => kw.tables?.[t.id]?.unlocked && !t.occupantId && !t.dirty);
    if (freeSeat || queuedCusts.length < cfg.queueSlots.length) {
      const cid = `kcust_${ks.nextId++}`;
      const unlockedDishes = cfg.dishes.filter((d) => kw.dishes?.[d.id]?.unlocked);
      const pick = unlockedDishes[Math.floor(Math.random() * unlockedDishes.length)] || cfg.dishes[0];
      const isVip = Math.random() < cfg.vipChance;
      if (freeSeat) freeSeat.occupantId = cid;
      ks.customers.push({
        id: cid,
        gx: cfg.bridgeWest.gx - 0.8,
        gy: 11.6,
        phase: 'to_bridge_w',
        state: freeSeat ? 'walking_in' : 'to_queue',
        tableId: freeSeat ? freeSeat.id : null,
        queueSlot: freeSeat ? -1 : queuedCusts.length,
        dishId: pick.id,
        isVip,
        eatTimer: 0,
        leaveTimer: 0,
        fur: TEPPAN_FURS[ks.nextId % TEPPAN_FURS.length],
        shirt: isVip
          ? KAISEKI_VIP_KIMONOS[ks.nextId % KAISEKI_VIP_KIMONOS.length]
          : TEPPAN_SHIRTS[ks.nextId % TEPPAN_SHIRTS.length],
        bobPhase: Math.random() * 6
      });
      ks.spawnTimer = 2.6 + Math.random() * 1.6;
    } else {
      ks.spawnTimer = 1.2;
    }
  }

  // Cho khÃ¡ch Ä‘áº§u hÃ ng Ä‘á»£i vÃ o bÃ n trá»‘ng sáº¡ch ngay khi cÃ³ chá»—!
  const nextQueued = ks.customers.find((c) => c.state === 'queued');
  if (nextQueued) {
    const freeSeat = ks.tables.find((t) => kw.tables?.[t.id]?.unlocked && !t.occupantId && !t.dirty);
    if (freeSeat) {
      freeSeat.occupantId = nextQueued.id;
      nextQueued.tableId = freeSeat.id;
      nextQueued.state = 'walking_in';
      nextQueued.phase = 'to_door';
      nextQueued.queueSlot = -1;
      let qIdx = 0;
      ks.customers.forEach((c) => {
        if (c.state === 'queued' || c.state === 'to_queue') {
          c.queueSlot = Math.min(cfg.queueSlots.length - 1, qIdx++);
        }
      });
    }
  }

  const waiterSpeed = 3.1 + (kw.waiterSpeedLv || 1) * 0.14;
  const waiterCap = getKaisekiWaiterCapacity(kw.waiterSpeedLv || 1);
  const cleanDur = Math.max(0.55, 1.45 - (kw.waiterSpeedLv || 1) * 0.05);

  // 3) Cáº­p nháº­t KhÃ¡ch Sáº£nh Kaiseki (Bridge W -> Mid -> E -> Queue/Door -> K1..K6 -> Ä‚n tráº£ $ + Tip VÃ ng + +1â˜…/5 lÆ°á»£t -> Leaving Fail-Safe 12s!)
  for (let i = ks.customers.length - 1; i >= 0; i--) {
    const c = ks.customers[i];
    const tbl = c.tableId ? ks.tables.find((t) => t.id === c.tableId) : null;

    if (c.state === 'to_queue' || c.state === 'walking_in') {
      if (c.phase === 'to_bridge_w') {
        if (movePointStep(c, cfg.bridgeWest.gx, cfg.bridgeWest.gy, 2.8, dt)) c.phase = 'to_bridge_m';
      } else if (c.phase === 'to_bridge_m') {
        if (movePointStep(c, cfg.bridgeMid.gx, cfg.bridgeMid.gy, 2.9, dt)) c.phase = 'to_bridge_e';
      } else if (c.phase === 'to_bridge_e') {
        if (movePointStep(c, cfg.bridgeEast.gx, cfg.bridgeEast.gy, 2.9, dt)) {
          c.phase = c.state === 'to_queue' ? 'to_slot' : 'to_door';
        }
      } else if (c.state === 'to_queue') {
        const slot = cfg.queueSlots[Math.max(0, Math.min(cfg.queueSlots.length - 1, c.queueSlot))] || cfg.queueSlots[0];
        if (movePointStep(c, slot.gx, slot.gy, 2.6, dt)) {
          c.state = 'queued';
        }
      } else if (c.phase === 'to_door') {
        if (movePointStep(c, cfg.doorOut.gx, cfg.doorOut.gy, 2.8, dt)) {
          c.phase = tbl?.isBalcony ? 'to_seat' : 'in_door';
        }
      } else if (c.phase === 'in_door') {
        if (movePointStep(c, cfg.doorIn.gx, cfg.doorIn.gy, 2.8, dt)) c.phase = 'to_seat';
      } else if (tbl) {
        if (movePointStep(c, tbl.gx, tbl.gy - 0.55, 2.6, dt)) {
          c.state = 'waiting_order';
        }
      }
    } else if (c.state === 'queued') {
      const slot = cfg.queueSlots[Math.max(0, Math.min(cfg.queueSlots.length - 1, c.queueSlot))] || cfg.queueSlots[0];
      movePointStep(c, slot.gx, slot.gy, 2.2, dt);
    } else if (c.state === 'eating') {
      c.eatTimer -= dt;
      if (c.eatTimer <= 0) {
        const dish = getKaisekiDishById(c.dishId);
        const dishLv = kw.dishes?.[dish.id]?.level || 1;
        const tblLv = kw.tables?.[c.tableId]?.level || 1;
        const vipTipAdd = c.isVip ? 0.15 : 0;
        const pay = Math.round(
          getKaisekiDishPrice(dish, dishLv) *
          (getKaisekiTableTipMult(tblLv, Boolean(tbl?.isBalcony)) + vipTipAdd) *
          (rb?.globalPriceMult || 1)
        );
        callbacks?.onEarnCash?.(pay, true);
        callbacks?.onSound?.('coin');
        ks.localServes += 1;
        const earnedStar = ks.localServes % cfg.reputationEveryServes === 0;
        callbacks?.onKaisekiServeComplete?.(earnedStar);
        if (tbl) {
          emitSushiFloater(sim, tbl.gx, tbl.gy, `+$${pay}`, c.isVip ? '#FACC15' : '#FEF08A');
          if (earnedStar) {
            emitSushiFloater(sim, tbl.gx, tbl.gy - 0.8, '+1â˜… Danh Tiáº¿ng!', '#FDE047');
          }
          tbl.plateDishId = null;
          tbl.occupantId = null;
          tbl.dirty = true;
          tbl.dirtySince = 0;
        }
        c.state = 'leaving';
        c.phase = tbl?.isBalcony ? 'to_door_out' : 'to_door_in';
        c.leaveTimer = 0;
      }
    } else if (c.state === 'leaving') {
      c.leaveTimer += dt;
      if (c.leaveTimer >= 12) {
        ks.customers.splice(i, 1);
        continue;
      }
      if (c.phase === 'to_door_in') {
        if (movePointStep(c, cfg.doorIn.gx, cfg.doorIn.gy, 3.0, dt)) c.phase = 'to_door_out';
      } else if (c.phase === 'to_door_out') {
        if (movePointStep(c, cfg.doorOut.gx, cfg.doorOut.gy, 3.0, dt)) c.phase = 'to_br_e';
      } else if (c.phase === 'to_br_e') {
        if (movePointStep(c, cfg.bridgeEast.gx, cfg.bridgeEast.gy, 3.1, dt)) c.phase = 'to_br_m';
      } else if (c.phase === 'to_br_m') {
        if (movePointStep(c, cfg.bridgeMid.gx, cfg.bridgeMid.gy, 3.2, dt)) c.phase = 'to_br_w';
      } else if (c.phase === 'to_br_w') {
        if (movePointStep(c, cfg.bridgeWest.gx, cfg.bridgeWest.gy, 3.2, dt)) c.phase = 'despawn';
      } else {
        if (movePointStep(c, cfg.bridgeWest.gx - 3.5, 12.2, 3.3, dt)) {
          ks.customers.splice(i, 1);
        }
      }
    }
  }

  ks.tables.forEach((t) => {
    if (t.dirty) t.dirtySince += dt;
  });

  // 4) Nghá»‡ NhÃ¢n Kaiseki (trá»« nguyÃªn liá»‡u tháº­t tá»« Kho Láº¡nh chung -> cháº¿ biáº¿n Ä‘áº¡i tiá»‡c -> Ä‘áº·t lÃªn pickupCounter!)
  const stock = state?.coldStorage?.stock || {};
  ks.chefs.forEach((ch) => {
    if (!ch.busy) {
      const nextOrd = ks.orders.find((o) => o.status === 'queued');
      if (nextOrd) {
        const dish = getKaisekiDishById(nextOrd.dishId);
        const req = dish.ingredients || {};
        const hasAll = Object.entries(req).every(([k, v]) => (stock[k] ?? 0) >= v);
        if (!hasAll) {
          ch.waitingIngredient = true;
          return;
        }
        ch.waitingIngredient = false;
        callbacks?.onConsumeRawIngredients?.(req);
        nextOrd.status = 'cooking';
        ch.busy = true;
        ch.orderId = nextOrd.id;
        ch.dishId = dish.id;
        ch.duration = getKaisekiCookSec(dish, kw.chefSpeedLv || 1);
        ch.timer = ch.duration;
        ch.progressPct = 0;
      } else {
        ch.waitingIngredient = false;
      }
    } else {
      ch.timer -= dt;
      ch.progressPct = Math.max(0, Math.min(1, 1 - ch.timer / Math.max(0.2, ch.duration)));
      if (ch.timer <= 0) {
        const ord = ks.orders.find((o) => o.id === ch.orderId);
        if (ord) ord.status = 'ready';
        ch.busy = false;
        ch.orderId = null;
        ch.dishId = null;
        ch.progressPct = 0;
      }
    }
  });

  // 5) Phá»¥c Vá»¥ Okami (Æ°u tiÃªn dá»n khay báº©n > bÆ°ng 1-2 khay tiá»‡c tá»« Lv.6+ > ghi order khÃ¡ch chá»!)
  const hasQueuedTrigger = ks.customers.some((c) => c.state === 'queued');
  ks.waiters.forEach((w) => {
    w.taskAge += dt;
    if (w.task !== 'idle' && w.taskAge > 14) {
      w.task = 'idle';
      w.targetTableId = null;
      w.orderId = null;
      w.carryingDishId = null;
      w.carryingQueue = [];
      w.progressPct = 0;
      w.taskAge = 0;
    }

    const moveW = (tx, ty, spd) => {
      if (Math.abs(tx - w.gx) > 0.05) w.dir = tx >= w.gx ? 1 : -1;
      return movePointStep(w, tx, ty, spd, dt);
    };

    if (w.task === 'idle') {
      w.taskAge = 0;
      const urgentDirty = ks.tables.find(
        (t) =>
          t.dirty &&
          (t.dirtySince >= 4 || hasQueuedTrigger) &&
          !ks.waiters.some((ow) => ow.task === 'clean' && ow.targetTableId === t.id)
      );
      if (urgentDirty) {
        w.task = 'clean';
        w.targetTableId = urgentDirty.id;
        w.cleanTimer = cleanDur;
        return;
      }
      const readyOrds = ks.orders.filter((o) => o.status === 'ready').slice(0, waiterCap);
      if (readyOrds.length > 0) {
        readyOrds.forEach((o) => {
          o.status = 'delivering';
        });
        w.task = 'pickup';
        w.carryingQueue = readyOrds.map((o) => ({ orderId: o.id, tableId: o.tableId, dishId: o.dishId }));
        w.orderId = readyOrds[0].id;
        w.targetTableId = readyOrds[0].tableId;
        return;
      }
      const waitingCust = ks.customers.find(
        (c) =>
          c.state === 'waiting_order' &&
          !ks.waiters.some((ow) => ow.task === 'take_order' && ow.targetTableId === c.tableId)
      );
      if (waitingCust) {
        w.task = 'take_order';
        w.targetTableId = waitingCust.tableId;
        return;
      }
      const anyDirty = ks.tables.find(
        (t) => t.dirty && !ks.waiters.some((ow) => ow.task === 'clean' && ow.targetTableId === t.id)
      );
      if (anyDirty) {
        w.task = 'clean';
        w.targetTableId = anyDirty.id;
        w.cleanTimer = cleanDur;
        return;
      }
      moveW(w.homeGx, w.homeGy, waiterSpeed * 0.7);
    } else if (w.task === 'clean') {
      const tbl = ks.tables.find((t) => t.id === w.targetTableId);
      if (!tbl || !tbl.dirty) {
        w.task = 'idle';
        w.targetTableId = null;
        w.progressPct = 0;
        return;
      }
      if (moveW(tbl.gx, tbl.gy + 0.65, waiterSpeed)) {
        w.cleanTimer -= dt;
        w.progressPct = Math.max(0, Math.min(1, 1 - w.cleanTimer / Math.max(0.2, cleanDur)));
        if (w.cleanTimer <= 0) {
          tbl.dirty = false;
          tbl.dirtySince = 0;
          w.task = 'idle';
          w.targetTableId = null;
          w.progressPct = 0;
        }
      }
    } else if (w.task === 'take_order') {
      const cust = ks.customers.find((c) => c.tableId === w.targetTableId && c.state === 'waiting_order');
      const tbl = ks.tables.find((t) => t.id === w.targetTableId);
      if (!cust || !tbl) {
        w.task = 'idle';
        w.targetTableId = null;
        return;
      }
      if (moveW(tbl.gx, tbl.gy + 0.65, waiterSpeed)) {
        cust.state = 'waiting_food';
        ks.orders.push({
          id: `kord_${ks.nextId++}`,
          tableId: tbl.id,
          dishId: cust.dishId,
          status: 'queued'
        });
        w.task = 'idle';
        w.targetTableId = null;
      }
    } else if (w.task === 'pickup') {
      if (!w.carryingQueue || w.carryingQueue.length === 0) {
        w.task = 'idle';
        w.orderId = null;
        return;
      }
      if (moveW(cfg.pickupCounter.gx - 0.55, cfg.pickupCounter.gy, waiterSpeed)) {
        const cur = w.carryingQueue[0];
        w.carryingDishId = cur.dishId;
        w.orderId = cur.orderId;
        w.targetTableId = cur.tableId;
        w.task = 'deliver';
      }
    } else if (w.task === 'deliver') {
      const tbl = ks.tables.find((t) => t.id === w.targetTableId);
      const cust = ks.customers.find((c) => c.tableId === w.targetTableId && c.state === 'waiting_food');
      if (!tbl || !cust) {
        ks.orders = ks.orders.filter((o) => o.id !== w.orderId);
        w.carryingQueue = (w.carryingQueue || []).slice(1);
        if (w.carryingQueue.length > 0) {
          const next = w.carryingQueue[0];
          w.carryingDishId = next.dishId;
          w.orderId = next.orderId;
          w.targetTableId = next.tableId;
        } else {
          w.task = 'idle';
          w.carryingDishId = null;
          w.orderId = null;
          w.targetTableId = null;
        }
        return;
      }
      if (moveW(tbl.gx, tbl.gy + 0.65, waiterSpeed)) {
        tbl.plateDishId = w.carryingDishId;
        cust.state = 'eating';
        cust.eatTimer = 4.1;
        ks.orders = ks.orders.filter((o) => o.id !== w.orderId);
        w.carryingQueue = (w.carryingQueue || []).slice(1);
        if (w.carryingQueue.length > 0) {
          const next = w.carryingQueue[0];
          w.carryingDishId = next.dishId;
          w.orderId = next.orderId;
          w.targetTableId = next.tableId;
        } else {
          w.task = 'idle';
          w.carryingDishId = null;
          w.orderId = null;
          w.targetTableId = null;
        }
      }
    }
  });
}
