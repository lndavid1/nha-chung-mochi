// Bộ mô phỏng tác nhân 60fps cho "Siêu Thị Mochi Tycoon" (Polish & Performance Pass)
// - Object Pooling cố định (50 Floating Texts + 70 Particles) tránh GC stutter trên Safari iOS
// - Đường cong Quadratic Bezier cho xe hơi rẽ vào/lùi ra ô đỗ kèm xoay góc mượt & nhún thân xe
// - Nhịp đi Chibi (bounce + sway) cho toàn bộ nhân vật & đồng bộ HUD theo batch 200ms

import {
  ISO_LAYOUT,
  DEPARTMENTS,
  MARKETING_LIST,
  getParkingSlotCoord,
  getCheckoutLaneCoord,
  getSelfCheckoutCoord,
  getDeptPrice,
  getDeptServiceSec,
  estimateIncomePerMin,
  formatMoney
} from './tycoonConfig';
import { computeBossGearStats } from './bossGearData';
import { WEATHER_META } from './weatherSystem';
import { getDeptTotalStock, getDeptStockBreakdown } from './supplyMarketSystem';
import { createWeatherPool } from './weatherOverlay2D';
import {
  computeCodexPermanentStats,
  getEligibleVipCustomers,
  getCodexPreviewFlag,
  VIP_BY_ID
} from './vipCodexSystem';

export { getParkingSlotCoord, getCheckoutLaneCoord, getSelfCheckoutCoord };

const CAR_COLORS = ['#E85D75', '#4DA8DA', '#FFD166', '#FFFDF9', '#7AC98E', '#C792EA', '#FF9B71'];
const CAR_SPRITE_KEYS = ['car_red', 'car_mint', 'car_yellow'];
const SHOPPER_COLORS = ['#FF9B71', '#67B7E8', '#FFB7C5', '#88C9A1', '#FFE082', '#C792EA', '#F48FB1'];

const MAX_VISUAL_CARS = 11;
const MAX_VISUAL_SHOPPERS = 13; // + max 4 janitors + 3 guards + 1 thief + 1 inspector <= 32 tác nhân!
export const FLOATER_POOL_SIZE = 50;
export const PARTICLE_POOL_SIZE = 70;

function getStallAisleY(dept) {
  return dept.gy < 3.5 ? ISO_LAYOUT.aisles.row1Y : ISO_LAYOUT.aisles.row2Y;
}

function buildCarToDoorWaypoints(carGx, carGy) {
  const aisleGy = carGy - 0.52;
  const cx = ISO_LAYOUT.centerX;
  return [
    { gx: carGx, gy: aisleGy },
    { gx: cx, gy: aisleGy },
    { gx: cx, gy: ISO_LAYOUT.gate.gy + 0.9 },
    { gx: cx, gy: ISO_LAYOUT.gate.gy },
    { gx: cx, gy: ISO_LAYOUT.aisles.exitCorridorY }
  ];
}

function buildBusToDoorWaypoints() {
  const cx = ISO_LAYOUT.centerX;
  return [
    { gx: 12.0, gy: ISO_LAYOUT.busStop.bayMinY + 0.1 },
    { gx: 12.0, gy: ISO_LAYOUT.gate.gy + 1.1 },
    { gx: cx, gy: ISO_LAYOUT.gate.gy + 1.1 },
    { gx: cx, gy: ISO_LAYOUT.gate.gy },
    { gx: cx, gy: ISO_LAYOUT.aisles.exitCorridorY }
  ];
}

function buildDoorToDeptWaypoints(dept, shopperId) {
  const cx = ISO_LAYOUT.centerX;
  const zoneAisleX = ISO_LAYOUT.zones[dept.zone]?.aisleX ?? cx;
  const aisleY = getStallAisleY(dept);
  const standGx = Number((dept.gx + ((shopperId % 3) - 1) * 0.66).toFixed(3));
  const standGy = Number((dept.gy + 1.15).toFixed(3));
  const pts = [{ gx: cx, gy: ISO_LAYOUT.aisles.concourseY }];
  if (Math.abs(zoneAisleX - cx) > 0.1) {
    pts.push({ gx: zoneAisleX, gy: ISO_LAYOUT.aisles.concourseY });
  }
  pts.push({ gx: zoneAisleX, gy: aisleY });
  pts.push({ gx: standGx, gy: aisleY });
  pts.push({ gx: standGx, gy: standGy });
  return pts;
}

function buildDeptToCheckoutWaypoints(dept, currentGx, isSelf, lanePos, qLen) {
  const cx = ISO_LAYOUT.centerX;
  const zoneAisleX = ISO_LAYOUT.zones[dept.zone]?.aisleX ?? cx;
  const aisleY = getStallAisleY(dept);
  const pts = [
    { gx: currentGx, gy: aisleY },
    { gx: zoneAisleX, gy: aisleY },
    { gx: zoneAisleX, gy: ISO_LAYOUT.aisles.concourseY }
  ];
  if (isSelf) {
    pts.push({ gx: cx, gy: ISO_LAYOUT.aisles.concourseY });
    pts.push({ gx: cx, gy: ISO_LAYOUT.aisles.exitCorridorY });
    pts.push({ gx: lanePos.gx, gy: ISO_LAYOUT.aisles.exitCorridorY });
  } else {
    pts.push({ gx: lanePos.gx, gy: ISO_LAYOUT.aisles.concourseY });
    const qY =
      lanePos.gy +
      ISO_LAYOUT.checkout.queueStartOffsetY +
      Math.min(3, qLen) * ISO_LAYOUT.checkout.queueStepY;
    pts.push({ gx: lanePos.gx, gy: qY });
  }
  return pts;
}

function buildCheckoutToExitWaypoints(lanePos, isTourist, carPos) {
  const cx = ISO_LAYOUT.centerX;
  const pts = [
    { gx: lanePos.gx, gy: ISO_LAYOUT.aisles.exitCorridorY },
    { gx: cx, gy: ISO_LAYOUT.aisles.exitCorridorY },
    { gx: cx, gy: ISO_LAYOUT.gate.gy },
    { gx: cx, gy: ISO_LAYOUT.gate.gy + 1.1 }
  ];
  if (isTourist || !carPos) {
    pts.push({ gx: 12.0, gy: ISO_LAYOUT.gate.gy + 1.1 });
    pts.push({ gx: 12.0, gy: ISO_LAYOUT.busStop.bayMinY + 0.1 });
    pts.push({ gx: ISO_LAYOUT.busStop.shelterGx, gy: ISO_LAYOUT.busStop.bayMinY + 0.1 });
  } else {
    const aisleGy = carPos.gy - 0.52;
    pts.push({ gx: cx, gy: aisleGy });
    pts.push({ gx: carPos.gx, gy: aisleGy });
    pts.push({ gx: carPos.gx, gy: carPos.gy });
  }
  return pts;
}

function followWaypoints(entity, speed, dt) {
  if (!entity.waypoints || entity.waypoints.length === 0) return true;
  const wp = entity.waypoints[0];
  if (moveToward(entity, wp.gx, wp.gy, speed, dt)) {
    entity.waypoints.shift();
    return entity.waypoints.length === 0;
  }
  return false;
}

function createFloaterPool() {
  return Array.from({ length: FLOATER_POOL_SIZE }, () => ({
    active: false,
    gx: 0,
    gy: 0,
    gz: 24,
    text: '',
    color: '#2E9E5B',
    life: 0,
    maxLife: 1.1
  }));
}

function createParticlePool() {
  return Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    active: false,
    kind: 'dust', // 'dust' | 'sparkle' | 'confetti'
    gx: 0,
    gy: 0,
    gz: 4,
    vx: 0,
    vy: 0,
    vz: 0,
    color: '#FFF8F0',
    size: 5,
    life: 0,
    maxLife: 0.75
  }));
}

export function createSimulationWorld() {
  return {
    cars: [],
    shoppers: [],
    janitors: [],
    guards: [],
    trashes: [],
    thief: null,
    inspector: null,
    drone: null,
    // Sếp Mochi Tuần Tra (luôn hoạt động ngay từ Chi nhánh 1!)
    bossMochi: {
      gx: ISO_LAYOUT.centerX,
      gy: ISO_LAYOUT.aisles.concourseY,
      targetGx: ISO_LAYOUT.centerX,
      targetGy: ISO_LAYOUT.aisles.concourseY,
      state: 'idle', // 'idle' | 'moving' | 'assisting'
      targetKind: null, // 'dept' | 'checkout'
      targetId: null,
      scanTimer: 0.4,
      dustTimer: 0,
      sprintLeft: 0,
      cooldownLeft: 0,
      bubble: null,
      bubbleTimer: 0,
      flipX: 1,
      phase: 0
    },
    bus: { state: 'idle', gx: 23.0, gy: ISO_LAYOUT.road.laneLeftY, timer: 42, phase: 0, flipX: 1 },
    blimpX: -6,
    blimpPhase: 0,
    // Fixed Object Pools (Zero GC allocation trong vòng lặp 60fps!)
    floaterPool: createFloaterPool(),
    floaterCursor: 0,
    particlePool: createParticlePool(),
    particleCursor: 0,
    weatherPool: createWeatherPool(),
    // Hiệu ứng nảy đàn hồi khi chạm công trình: { [key]: startMs }
    bounceMap: {},
    spawnTimer: 0.7,
    trashTimer: 10,
    thiefTimer: 45,
    droneTimer: 55,
    inspectorTimer: 105,
    deliveryProgress: 0.18,
    deliveryVanX: ISO_LAYOUT.deliveryBay.vanGx,
    deliveryVanY: ISO_LAYOUT.deliveryBay.vanGy,
    deliveryDispatching: false,
    doorOpenAmount: 0,
    parkingFullTimer: 0,
    checkoutCongested: false,
    vipActive: false,
    vipTimer: 115,
    vipCodexTimer: 18,
    vipPreviewSeeded: false,
    macroTimer: 0,
    visualEarnedWindow: 0,
    cleanliness: 100,
    // Buffer tích lũy sự kiện HUD (đồng bộ sang React mỗi 200ms thay vì mỗi frame!)
    hudBuffer: {
      cashDelta: 0,
      servedEvents: [], // [{ amount, deptId, zone }]
      pateSoldEvents: [], // [{ isPremium, cash, coins }]
      vipServedEvents: [], // [{ vipId, vipName, amount }]
      walkoutEvents: [], // [{ deptId }]
      outOfStockEvents: [], // [{ deptId }]
      stockUsedEvents: [], // [{ deptId, qty, usedPremium }]
      thiefEscapedEvents: [], // [{ stolen }]
      passiveCash: 0,
      cashSfxPending: false,
      perfectSfxPending: false,
      pateSfxPending: false,
      vipArrivalSfxPending: false
    },
    nextId: 1
  };
}

export function triggerFestivalBurst(world, themeId = 'night_market') {
  if (!world) return;
  const colors =
    themeId === 'night_market'
      ? ['#EF4444', '#FACC15', '#FB923C']
      : themeId === 'spring_blossom'
      ? ['#F472B6', '#FBCFE8', '#FFFDF9']
      : ['#38BDF8', '#7DD3FC', '#FB923C'];
  for (let i = 0; i < 24; i++) {
    const gx = 0.5 + Math.random() * 9.5;
    const gy = 7.5 + Math.random() * 5.0;
    const col = colors[i % colors.length];
    spawnParticles(world, gx, gy, 'confetti', 1, col);
  }
  addFloater(
    world,
    ISO_LAYOUT.fairPavilionSpot.gx,
    ISO_LAYOUT.fairPavilionSpot.gy - 0.6,
    '★ LỄ HỘI +45Đ • +35% TIỀN!',
    '#854D0E',
    'perfect'
  );
}

export function triggerBossSprint(world) {
  const b = world?.bossMochi;
  if (!b) return { activated: false, cooldownLeft: 0 };
  if ((b.cooldownLeft || 0) > 0) {
    b.bubble = `Chờ ${Math.ceil(b.cooldownLeft)}s nha!`;
    b.bubbleTimer = 1.6;
    spawnParticles(world, b.gx, b.gy, 'sparkle', 4, '#FFE082');
    return { activated: false, cooldownLeft: Math.ceil(b.cooldownLeft) };
  }
  b.sprintLeft = 10;
  b.cooldownLeft = 30;
  b.bubble = 'Meow! Tăng tốc nào!';
  b.bubbleTimer = 2.6;
  spawnParticles(world, b.gx, b.gy, 'sparkle', 9, '#FACC15');
  return { activated: true, cooldownLeft: 30 };
}

function moveToward(entity, tx, ty, speed, dt) {
  const dx = tx - entity.gx;
  const dy = ty - entity.gy;
  const dist = Math.hypot(dx, dy);
  // Hướng màn hình Isometric: screenX = (gx - gy) * TILE_W -> screenDx = dx - dy
  // Sprite gốc quay mặt xuống-trái (screenDx < 0 -> facingX = 1); khi đi sang phải (screenDx > 0.05) lật ngang (-1)
  const screenDx = dx - dy;
  if (screenDx > 0.05) entity.flipX = -1;
  else if (screenDx < -0.05) entity.flipX = 1;

  if (dist <= speed * dt || dist < 0.04) {
    entity.gx = tx;
    entity.gy = ty;
    return true;
  }
  entity.gx += (dx / dist) * speed * dt;
  entity.gy += (dy / dist) * speed * dt;
  entity.phase = (entity.phase || 0) + speed * dt * 4.4;
  return false;
}

// Nội suy Quadratic Bezier cho đường cua xe mượt tự nhiên
function evalQuadBezier(b, t) {
  const mt = 1 - t;
  const x = mt * mt * b.p0x + 2 * mt * t * b.cpx + t * t * b.p1x;
  const y = mt * mt * b.p0y + 2 * mt * t * b.cpy + t * t * b.p1y;
  const dx = 2 * mt * (b.cpx - b.p0x) + 2 * t * (b.p1x - b.cpx);
  const dy = 2 * mt * (b.cpy - b.p0y) + 2 * t * (b.p1y - b.cpy);
  return { x, y, dx, dy };
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * Math.min(1, t);
}

// Object Pool Allocators (Zero GC!)
export function addFloater(world, gx, gy, text, color = '#2E9E5B', style = 'normal') {
  const pool = world.floaterPool;
  let slot = null;
  for (let i = 0; i < FLOATER_POOL_SIZE; i++) {
    const idx = (world.floaterCursor + i) % FLOATER_POOL_SIZE;
    if (!pool[idx].active) {
      slot = pool[idx];
      world.floaterCursor = (idx + 1) % FLOATER_POOL_SIZE;
      break;
    }
  }
  if (!slot) {
    slot = pool[world.floaterCursor];
    world.floaterCursor = (world.floaterCursor + 1) % FLOATER_POOL_SIZE;
  }
  slot.active = true;
  slot.gx = gx;
  slot.gy = gy;
  slot.gz = style === 'perfect' ? 30 : 24;
  slot.text = text;
  slot.color = color;
  slot.style = style; // 'normal' | 'perfect' | 'instant'
  slot.life = style === 'perfect' ? 1.45 : 1.1;
  slot.maxLife = slot.life;
}

export function spawnParticles(world, gx, gy, kind = 'dust', count = 8, color = '#FFF8F0') {
  const pool = world.particlePool;
  for (let n = 0; n < count; n++) {
    let slot = null;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const idx = (world.particleCursor + i) % PARTICLE_POOL_SIZE;
      if (!pool[idx].active) {
        slot = pool[idx];
        world.particleCursor = (idx + 1) % PARTICLE_POOL_SIZE;
        break;
      }
    }
    if (!slot) {
      slot = pool[world.particleCursor];
      world.particleCursor = (world.particleCursor + 1) % PARTICLE_POOL_SIZE;
    }
    const ang = Math.random() * Math.PI * 2;
    const spd = kind === 'sparkle' ? 0.6 + Math.random() * 0.8 : 0.8 + Math.random() * 1.1;
    slot.active = true;
    slot.kind = kind;
    slot.gx = gx + (Math.random() - 0.5) * 0.9;
    slot.gy = gy + (Math.random() - 0.5) * 0.7;
    slot.gz = kind === 'sparkle' ? 14 + Math.random() * 14 : 4;
    slot.vx = Math.cos(ang) * spd;
    slot.vy = Math.sin(ang) * spd * 0.6;
    slot.vz = kind === 'sparkle' ? 18 + Math.random() * 14 : 16 + Math.random() * 10;
    slot.color = color;
    slot.size = kind === 'sparkle' ? 3.5 + Math.random() * 2.5 : 5 + Math.random() * 4;
    slot.life = kind === 'sparkle' ? 0.65 : 0.8;
    slot.maxLife = slot.life;
  }
}

export function spawnBuildDust(world, gx, gy) {
  spawnParticles(world, gx, gy, 'dust', 12, '#FFF8F0');
  spawnParticles(world, gx, gy, 'sparkle', 6, '#FFE066');
}

export function triggerBuildingBounce(world, key) {
  if (!world || !key) return;
  world.bounceMap[key] = performance.now();
}

export function cleanTrashById(world, trashId, state) {
  const idx = world.trashes.findIndex((t) => t.id === trashId);
  if (idx === -1) return 0;
  const tr = world.trashes[idx];
  world.trashes.splice(idx, 1);
  const perSec = Math.max(2, estimateIncomePerMin(state) / 60);
  const bonus = Math.max(15, Math.round(perSec * 4));
  spawnParticles(world, tr.gx, tr.gy, 'sparkle', 7, '#7DD3FC');
  addFloater(world, tr.gx, tr.gy - 0.2, `Sạch sẽ! +$${formatMoney(bonus)}`, '#3B82A6');
  return bonus;
}

export function bustThief(world, state, byGuard = false) {
  if (!world.thief) return 0;
  const t = world.thief;
  world.thief = null;
  const radarMult = 1 + (state.research?.securityRadar || 0) * 0.3;
  const perSec = Math.max(3, estimateIncomePerMin(state) / 60);
  const bounty = Math.max(40, Math.round(perSec * 20 * radarMult));
  spawnParticles(world, t.gx, t.gy, 'sparkle', 10, '#FFE066');
  addFloater(
    world,
    t.gx,
    t.gy - 0.5,
    `${byGuard ? 'Bảo vệ bắt trộm!' : 'Tóm gọn trộm!'} +$${formatMoney(bounty)}`,
    '#E85D75'
  );
  return bounty;
}

function getUnlockedDepartments(state) {
  return DEPARTMENTS.filter(
    (d) => Boolean(state.zones?.[d.zone]) && (state.departments?.[d.id]?.level || 0) >= 1
  );
}

function pickWeightedDept(unlockedDepts) {
  if (unlockedDepts.length <= 1) return unlockedDepts[0];
  const totalW = unlockedDepts.reduce((s, _, i) => s + (1 + i * 0.18), 0);
  let r = Math.random() * totalW;
  for (let i = 0; i < unlockedDepts.length; i++) {
    r -= 1 + i * 0.18;
    if (r <= 0) return unlockedDepts[i];
  }
  return unlockedDepts[unlockedDepts.length - 1];
}

export function stepSimulation(
  world,
  state,
  dt,
  {
    isCoopShift,
    isVipBoost,
    activeBuffs = {},
    onVipArrive,
    onThiefAppear,
    onThiefCaught,
    onDroneArrive,
    onInspectorStart,
    onInspectorPass,
    onInspectorFail
  }
) {
  const safeDt = Math.min(Math.max(0, dt), 0.05);
  const unlockedDepts = getUnlockedDepartments(state);
  if (unlockedDepts.length === 0) return;

  const rushMult = activeBuffs.rushHourActive ? 2.1 : 1;
  const coopMult = isCoopShift ? 2.5 + (state.research?.coopBond || 0) * 0.1 : 1;
  const vipMult = isVipBoost ? 2 : 1;

  // Khinh khí cầu Mochi bay hình sin êm dịu
  if ((state.marketing?.blimp || 0) > 0) {
    world.blimpX += 0.55 * safeDt;
    world.blimpPhase += safeDt * 1.4;
    if (world.blimpX > 22) world.blimpX = -10;
  }

  // -------------------------------------------------------------------------
  // 0. ĐỒNG BỘ SỐ LƯỢNG NHÂN VIÊN LAO CÔNG (0..4) & BẢO VỆ (0..3)
  // -------------------------------------------------------------------------
  const targetJanitors = state.operations?.janitors || 0;
  while (world.janitors.length < targetJanitors) {
    const idx = world.janitors.length;
    world.janitors.push({
      id: world.nextId++,
      gx: 1.6 + idx * 2.2,
      gy: ISO_LAYOUT.aisles.row2Y,
      phase: Math.random() * 6,
      flipX: 1,
      targetTrashId: null,
      cleaningTimer: 0
    });
  }
  if (world.janitors.length > targetJanitors) world.janitors.length = targetJanitors;

  const targetGuards = state.operations?.guards || 0;
  const guardPosts = [
    { gx: 4.15, gy: ISO_LAYOUT.aisles.exitCorridorY + 0.55 },
    { gx: 0.9, gy: ISO_LAYOUT.aisles.row2Y },
    { gx: 9.1, gy: ISO_LAYOUT.aisles.row2Y }
  ];
  while (world.guards.length < targetGuards) {
    const post = guardPosts[world.guards.length % guardPosts.length];
    world.guards.push({
      id: world.nextId++,
      gx: post.gx,
      gy: post.gy,
      homeGx: post.gx,
      homeGy: post.gy,
      flipX: 1,
      phase: 0
    });
  }
  if (world.guards.length > targetGuards) world.guards.length = targetGuards;

  // -------------------------------------------------------------------------
  // 1. SINH XE HƠI (Đường cua Quadratic Bezier mượt vào đúng tâm PARKING_SLOTS!)
  // -------------------------------------------------------------------------
  const m = state.marketing || {};
  const mktBoost =
    1 +
    MARKETING_LIST.reduce((acc, item) => acc + (m[item.id] || 0) * (item.flowBoost || 0.2), 0);
  const smartPark = 1 + (state.research?.smartParking || 0) * 0.14;
  const weatherMeta = activeBuffs.weatherType ? WEATHER_META[activeBuffs.weatherType] : null;
  const phoneTraffic = activeBuffs.phoneBuff?.kind === 'trafficBoost' ? activeBuffs.phoneBuff.mult || 1 : 1;
  const phoneSpeed = activeBuffs.phoneBuff?.kind === 'speedBoost' ? activeBuffs.phoneBuff.mult || 1 : 1;
  const partnerSpeed = activeBuffs.partnerBuff?.speedMult || 1;
  const weatherCarFlow = (weatherMeta?.carFlowMult || 1) * phoneTraffic;
  const spawnInterval = Math.max(
    0.62,
    3.6 / (mktBoost * (1 + ((state.parking?.barrierLv || 1) - 1) * 0.09) * smartPark * rushMult * weatherCarFlow)
  );
  const laneRightY = ISO_LAYOUT.road.laneRightY;
  const laneLeftY = ISO_LAYOUT.road.laneLeftY;

  world.spawnTimer -= safeDt;
  if (world.spawnTimer <= 0 && world.cars.length < MAX_VISUAL_CARS) {
    world.spawnTimer = spawnInterval * (0.75 + Math.random() * 0.45);
    const occupied = new Set(world.cars.filter((c) => c.slotIdx >= 0).map((c) => c.slotIdx));
    let freeSlot = -1;
    const totalSlots = state.parking?.slots || 4;
    for (let i = 0; i < totalSlots; i++) {
      if (!occupied.has(i)) {
        freeSlot = i;
        break;
      }
    }

    const fromLeft = Math.random() < 0.55;
    const carId = world.nextId++;
    const color = CAR_COLORS[carId % CAR_COLORS.length];
    const spriteKey = CAR_SPRITE_KEYS[carId % CAR_SPRITE_KEYS.length];
    const startGx = fromLeft ? -11.5 : 23.0;
    const startGy = fromLeft ? laneRightY : laneLeftY;

    if (freeSlot === -1) {
      world.parkingFullTimer = 3.0;
      world.cars.push({
        id: carId,
        gx: startGx,
        gy: startGy,
        targetGx: fromLeft ? 23.5 : -12.0,
        targetGy: startGy,
        color,
        spriteKey,
        state: 'passby',
        slotIdx: -1,
        bubble: 'Hết chỗ!',
        bubbleTimer: 2.5,
        angle: fromLeft ? 0 : Math.PI,
        flipX: fromLeft ? -1 : 1,
        bouncePhase: Math.random() * 6,
        curve: null
      });
    } else {
      const slotPos = getParkingSlotCoord(freeSlot);
      world.cars.push({
        id: carId,
        gx: startGx,
        gy: startGy,
        targetGx: slotPos.gx,
        targetGy: slotPos.gy,
        color,
        spriteKey,
        state: 'entering_road',
        slotIdx: freeSlot,
        bubble: null,
        bubbleTimer: 0,
        angle: fromLeft ? 0 : Math.PI,
        flipX: fromLeft ? -1 : 1,
        bouncePhase: Math.random() * 6,
        curve: null
      });
    }
  }

  if (world.parkingFullTimer > 0) world.parkingFullTimer = Math.max(0, world.parkingFullTimer - safeDt);

  // -------------------------------------------------------------------------
  // 2. XE BUS DU LỊCH (Chi nhánh 2+ — Đỗ gọn trong vịnh xe bus cánh phải!)
  // -------------------------------------------------------------------------
  if ((state.branchIndex || 0) >= 1) {
    const bus = world.bus;
    bus.phase = (bus.phase || 0) + safeDt * 8;
    if (bus.state === 'idle') {
      bus.timer -= safeDt;
      if (bus.timer <= 0) {
        bus.state = 'arriving';
        bus.gx = 23.5;
        bus.gy = laneLeftY;
      }
    } else if (bus.state === 'arriving') {
      if (moveToward(bus, ISO_LAYOUT.busStop.busStopGx, ISO_LAYOUT.busStop.busStopGy, 3.8, safeDt)) {
        bus.state = 'unloading';
        bus.flipX = 1;
        bus.timer = 4.5;
        const roomLeft = Math.max(1, MAX_VISUAL_SHOPPERS - world.shoppers.length);
        const spawnCount = Math.min(5, roomLeft);
        for (let k = 0; k < spawnCount; k++) {
          const dept = pickWeightedDept(unlockedDepts);
          const sId = world.nextId++;
          world.shoppers.push({
            id: sId,
            gx: ISO_LAYOUT.busStop.shelterGx + (Math.random() - 0.5) * 0.8,
            gy: ISO_LAYOUT.busStop.bayMinY + 0.15,
            color: '#FFE066',
            state: 'to_door',
            waypoints: buildBusToDoorWaypoints(),
            deptId: dept.id,
            zone: dept.zone,
            laneIdx: 0,
            isSelfCheckout: false,
            carId: -1,
            progress: 0,
            maxProgress: 1,
            basketValue: 0,
            hasCart: false,
            isTourist: true,
            flipX: 1,
            phase: Math.random() * 6
          });
        }
        addFloater(
          world,
          ISO_LAYOUT.busStop.shelterGx,
          ISO_LAYOUT.busStop.shelterGy - 0.3,
          'Xe Bus Du Lịch đến! +Khách VIP',
          '#E87A4D'
        );
      }
    } else if (bus.state === 'unloading') {
      bus.timer -= safeDt;
      if (bus.timer <= 0) bus.state = 'leaving';
    } else if (bus.state === 'leaving') {
      if (moveToward(bus, -12.0, laneLeftY, 4.4, safeDt)) {
        bus.state = 'idle';
        bus.timer = 58;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3. CẬP NHẬT XE HƠI (QUADRATIC BEZIER CURVE + KHỚP TÂM Ô ĐỖ 100%)
  // -------------------------------------------------------------------------
  const carSpeed = 4.1 * (1 + ((state.parking?.barrierLv || 1) - 1) * 0.08) * smartPark;
  for (let i = world.cars.length - 1; i >= 0; i--) {
    const car = world.cars[i];
    if (car.bubbleTimer > 0) car.bubbleTimer -= safeDt;

    if (car.state === 'passby') {
      car.bouncePhase += safeDt * 14;
      if (moveToward(car, car.targetGx, car.targetGy, 4.8, safeDt)) {
        world.cars.splice(i, 1);
      }
    } else if (car.state === 'entering_road') {
      car.bouncePhase += safeDt * 13;
      const turnApproachX = car.targetGx + (car.gx < car.targetGx ? -1.4 : 1.4);
      const reachedApproach = moveToward(car, turnApproachX, car.gy, carSpeed, safeDt);
      if (reachedApproach) {
        car.state = 'entering_turn';
        const dist = Math.hypot(car.targetGx - car.gx, car.targetGy - car.gy);
        car.curve = {
          p0x: car.gx,
          p0y: car.gy,
          cpx: car.targetGx,
          cpy: ISO_LAYOUT.road.minY - 0.25,
          p1x: car.targetGx,
          p1y: car.targetGy,
          t: 0,
          dur: Math.max(0.55, dist / (carSpeed * 0.85))
        };
      }
    } else if (car.state === 'entering_turn') {
      car.bouncePhase += safeDt * 11;
      const c = car.curve;
      c.t = Math.min(1, c.t + safeDt / c.dur);
      const pt = evalQuadBezier(c, c.t);
      car.gx = pt.x;
      car.gy = pt.y;
      car.angle = lerpAngle(car.angle, Math.atan2(pt.dy, pt.dx), safeDt * 10);
      const sDx = pt.dx - pt.dy;
      if (sDx > 0.05) car.flipX = -1;
      else if (sDx < -0.05) car.flipX = 1;
      if (c.t >= 1) {
        car.gx = car.targetGx;
        car.gy = car.targetGy;
        car.state = 'parked';
        car.curve = null;
        car.angle = -Math.PI / 2;
        car.flipX = 1; // Đồng bộ hướng đỗ gọn theo chiều dọc ô đỗ Isometric
        if (world.shoppers.length < MAX_VISUAL_SHOPPERS) {
          const chosenDept = pickWeightedDept(unlockedDepts);
          const sId = world.nextId++;
          world.shoppers.push({
            id: sId,
            gx: car.gx,
            gy: car.gy - 0.35,
            color: SHOPPER_COLORS[sId % SHOPPER_COLORS.length],
            state: 'to_door',
            waypoints: buildCarToDoorWaypoints(car.gx, car.gy),
            deptId: chosenDept.id,
            zone: chosenDept.zone,
            laneIdx: 0,
            isSelfCheckout: false,
            carId: car.id,
            progress: 0,
            maxProgress: 1,
            basketValue: 0,
            hasCart: false,
            isTourist: false,
            flipX: 1,
            phase: Math.random() * 6
          });
        } else {
          car.state = 'leaving_turn';
          car.slotIdx = -1;
          car.curve = {
            p0x: car.gx,
            p0y: car.gy,
            cpx: car.gx + 0.5,
            cpy: laneRightY,
            p1x: car.gx + 2.4,
            p1y: laneRightY,
            t: 0,
            dur: 0.75
          };
        }
      }
    } else if (car.state === 'leaving_turn') {
      car.bouncePhase += safeDt * 12;
      if (!car.curve) {
        car.curve = {
          p0x: car.gx,
          p0y: car.gy,
          cpx: car.gx + 0.45,
          cpy: laneRightY,
          p1x: car.gx + 2.3,
          p1y: laneRightY,
          t: 0,
          dur: Math.max(0.6, (laneRightY - car.gy) / (carSpeed * 0.8))
        };
      }
      const c = car.curve;
      c.t = Math.min(1, c.t + safeDt / c.dur);
      const pt = evalQuadBezier(c, c.t);
      car.gx = pt.x;
      car.gy = pt.y;
      car.angle = lerpAngle(car.angle, Math.atan2(pt.dy, pt.dx), safeDt * 10);
      const sDx = pt.dx - pt.dy;
      if (sDx > 0.05) car.flipX = -1;
      else if (sDx < -0.05) car.flipX = 1;
      if (c.t >= 1) {
        car.state = 'leaving_road';
        car.curve = null;
        car.angle = 0;
        car.flipX = -1;
      }
    } else if (car.state === 'leaving_road') {
      car.bouncePhase += safeDt * 14;
      if (moveToward(car, 24.0, laneRightY, carSpeed * 1.15, safeDt)) {
        world.cars.splice(i, 1);
      }
    }
  }

  const gearStats = computeBossGearStats(state.bossGear);
  const codexStats = computeCodexPermanentStats(state.vipCodex);
  const boss = world.bossMochi;

  // -------------------------------------------------------------------------
  // 3b. SINH KHÁCH VIP CỐT TRUYỆN 2D (35-50s/LẦN HOẶC 2 VIP NGAY KHI ?codexPreview=1)
  // -------------------------------------------------------------------------
  const spawnVipShopper = (vipDef, startInside = false) => {
    const favDept = unlockedDepts.find((d) => d.id === vipDef.favoriteStall);
    const chosenDept = favDept || pickWeightedDept(unlockedDepts);
    const sId = world.nextId++;
    const startGx = startInside
      ? ISO_LAYOUT.centerX + (sId % 2 === 0 ? -0.9 : 0.9)
      : ISO_LAYOUT.gate.gx + (Math.random() - 0.5) * 1.4;
    const startGy = startInside ? ISO_LAYOUT.aisles.concourseY : ISO_LAYOUT.gate.gy + 1.5;
    world.shoppers.push({
      id: sId,
      gx: startGx,
      gy: startGy,
      color: vipDef.accent || '#FACC15',
      state: startInside ? 'to_dept' : 'to_door',
      waypoints: startInside
        ? buildDoorToDeptWaypoints(chosenDept, sId)
        : [{ gx: ISO_LAYOUT.gate.gx, gy: ISO_LAYOUT.aisles.exitCorridorY }],
      deptId: chosenDept.id,
      zone: chosenDept.zone,
      laneIdx: 0,
      isSelfCheckout: false,
      carId: -1,
      progress: 0,
      maxProgress: 1,
      basketValue: 0,
      hasCart: startInside,
      isTourist: true,
      vipId: vipDef.id,
      flipX: 1,
      phase: Math.random() * 6
    });
    world.hudBuffer.vipArrivalSfxPending = true;
    addFloater(
      world,
      startGx,
      startGy - 0.4,
      `★ VIP ${vipDef.name} ghé thăm!`,
      '#854D0E',
      'perfect'
    );
  };

  const activeVipCount = world.shoppers.filter((sh) => Boolean(sh.vipId)).length;
  if (getCodexPreviewFlag() && !world.vipPreviewSeeded) {
    world.vipPreviewSeeded = true;
    const eligible = getEligibleVipCustomers(state, { weatherType: activeBuffs.weatherType });
    if (eligible.length > 0) spawnVipShopper(eligible[0], true);
    if (eligible.length > 1) spawnVipShopper(eligible[1], true);
    else if (eligible.length === 1) spawnVipShopper(eligible[0], false);
  } else {
    world.vipCodexTimer -= safeDt * (1 + codexStats.vipRate);
    if (world.vipCodexTimer <= 0) {
      world.vipCodexTimer = 35 + Math.random() * 15;
      if (activeVipCount < 2 && world.shoppers.length < MAX_VISUAL_SHOPPERS + 2) {
        const eligible = getEligibleVipCustomers(state, { weatherType: activeBuffs.weatherType });
        if (eligible.length > 0) {
          const picked = eligible[Math.floor(Math.random() * eligible.length)];
          spawnVipShopper(picked, false);
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. KHÁCH HÀNG (ORTHOGONAL WAYPOINT PATHFINDING + HỖ TRỢ SẾP MOCHI!)
  // -------------------------------------------------------------------------
  const dirtyPenalty = world.trashes.length >= 4 ? 0.78 : world.trashes.length >= 2 ? 0.9 : 1;
  const weatherWalkGlobal = weatherMeta?.globalWalkMult || 1;
  const weatherWalkOutdoor = weatherMeta?.outdoorWalkMult || 1;
  const walkSpeed =
    2.2 *
    (1 + (state.research?.walkSpeed || 0) * 0.15 + gearStats.teamSpeed * 0.35 + codexStats.walkSpeed) *
    dirtyPenalty *
    weatherWalkGlobal *
    (activeBuffs.rushHourActive ? 1.45 : 1);
  const lanesCount = Math.max(1, state.checkout?.lanes || 1);
  const kiosksCount = Math.max(0, state.selfCheckout?.kiosks || 0);
  const laserMult =
    (1 + (state.research?.barcodeScanner || 0) * 0.14) *
    (1 + gearStats.checkoutSpeed + codexStats.checkoutSpeed) *
    (1 + gearStats.teamSpeed + codexStats.serviceSpeed) *
    phoneSpeed *
    partnerSpeed;
  const scanSec = Math.max(
    0.4,
    2.9 / ((1 + ((state.checkout?.speedLv || 1) - 1) * 0.14) * laserMult)
  );
  const kioskScanSec = Math.max(0.4, 1.5 / laserMult);
  let nearDoor = false;

  const laneQueues = Array.from({ length: lanesCount }, () => []);
  const kioskQueues = Array.from({ length: kiosksCount }, () => []);
  const deptServing = {};

  world.shoppers.forEach((s) => {
    if (s.state === 'checkout') {
      if (s.isSelfCheckout && kiosksCount > 0) {
        kioskQueues[Math.min(kiosksCount - 1, s.laneIdx || 0)].push(s);
      } else {
        laneQueues[Math.min(lanesCount - 1, s.laneIdx || 0)].push(s);
      }
    } else if (s.state === 'shopping') {
      deptServing[s.deptId] = (deptServing[s.deptId] || 0) + 1;
    }
  });

  // -------------------------------------------------------------------------
  // 4b. AI SẾP MOCHI TUẦN TRA GỠ NÚT THẮT CỔ CHAI (QUÉT MỖI 0.5s!)
  // -------------------------------------------------------------------------
  if (boss) {
    if (boss.sprintLeft > 0) boss.sprintLeft = Math.max(0, boss.sprintLeft - safeDt);
    if (boss.cooldownLeft > 0) boss.cooldownLeft = Math.max(0, boss.cooldownLeft - safeDt);
    if (boss.bubbleTimer > 0) boss.bubbleTimer = Math.max(0, boss.bubbleTimer - safeDt);

    const bossSpeed =
      3.5 *
      (1 + gearStats.bossSpeed + gearStats.teamSpeed) *
      (boss.sprintLeft > 0 ? 2.0 : 1.0);

    boss.scanTimer -= safeDt;
    if (boss.scanTimer <= 0) {
      boss.scanTimer = 0.5;
      let bestScore = -1;
      let bestTarget = null;

      // Ưu tiên làn thu ngân có hàng chờ dài nhất
      for (let l = 0; l < lanesCount; l++) {
        const qLen = laneQueues[l].length;
        if (qLen > 0 && qLen * 1.35 > bestScore) {
          bestScore = qLen * 1.35;
          const lp = getCheckoutLaneCoord(l);
          bestTarget = { kind: 'checkout', id: l, gx: lp.gx + 0.32, gy: lp.gy - 0.15 };
        }
      }
      // Hoặc gian hàng còn hàng đang có khách đông nhất (Sếp Mochi tự bỏ qua quầy hết hàng!)
      unlockedDepts.forEach((d) => {
        if (state.inventory && getDeptTotalStock(state.inventory, d.id) <= 0) return;
        const count = deptServing[d.id] || 0;
        if (count > 0 && count > bestScore) {
          bestScore = count;
          bestTarget = { kind: 'dept', id: d.id, gx: d.gx + 0.55, gy: d.gy + 0.95 };
        }
      });
      // Không kẹt -> tuần tra tới gian hàng còn hàng giá trị cao nhất đã mở
      if (!bestTarget && unlockedDepts.length > 0) {
        const inStockDepts = unlockedDepts.filter(
          (d) => !state.inventory || getDeptTotalStock(state.inventory, d.id) > 0
        );
        const pool = inStockDepts.length > 0 ? inStockDepts : unlockedDepts;
        const topDept = pool[pool.length - 1];
        bestTarget = { kind: 'dept', id: topDept.id, gx: topDept.gx + 0.55, gy: topDept.gy + 0.95 };
      }

      if (bestTarget) {
        const same =
          boss.targetKind === bestTarget.kind && boss.targetId === bestTarget.id;
        if (!same || boss.state === 'idle') {
          boss.targetKind = bestTarget.kind;
          boss.targetId = bestTarget.id;
          boss.targetGx = bestTarget.gx;
          boss.targetGy = bestTarget.gy;
          boss.state = 'moving';
        }
      }
    }

    if (boss.state === 'moving') {
      const arrived = moveToward(boss, boss.targetGx, boss.targetGy, bossSpeed, safeDt);
      boss.dustTimer -= safeDt;
      if (boss.dustTimer <= 0) {
        boss.dustTimer = boss.sprintLeft > 0 ? 0.09 : 0.2;
        spawnParticles(
          world,
          boss.gx,
          boss.gy,
          boss.sprintLeft > 0 ? 'sparkle' : 'dust',
          1,
          boss.sprintLeft > 0 ? '#FDE047' : '#FFFDF9'
        );
      }
      if (arrived) {
        boss.state = 'assisting';
      }
    } else if (boss.state === 'assisting') {
      // Đứng nhún nhẹ khi đang hỗ trợ quầy
      boss.phase += safeDt * 2.2;
    }
  }

  world.checkoutCongested = laneQueues.some((q) => q.length > 3);

  for (let i = world.shoppers.length - 1; i >= 0; i--) {
    const s = world.shoppers[i];
    if (Math.hypot(s.gx - ISO_LAYOUT.gate.gx, s.gy - ISO_LAYOUT.gate.gy) < 1.35) nearDoor = true;

    // Đảm bảo khách CHỈ bao giờ đi tới gian hàng ĐÃ MỞ KHÓA (level >= 1)!
    let targetDept = unlockedDepts.find((d) => d.id === s.deptId);
    if (!targetDept) {
      targetDept = pickWeightedDept(unlockedDepts);
      s.deptId = targetDept.id;
      s.zone = targetDept.zone;
      if (s.state === 'to_dept') {
        s.waypoints = buildDoorToDeptWaypoints(targetDept, s.id);
      }
    }

    if (s.state === 'to_door') {
      if (!s.waypoints || s.waypoints.length === 0) {
        s.waypoints = [{ gx: ISO_LAYOUT.gate.gx, gy: ISO_LAYOUT.aisles.exitCorridorY }];
      }
      const effSpeed = s.gy > ISO_LAYOUT.hall.frontWallY ? walkSpeed * weatherWalkOutdoor : walkSpeed;
      if (followWaypoints(s, effSpeed, safeDt)) {
        s.hasCart = true;
        // 50% khách ưu tiên ghé Quầy Ký Gửi Pate Nhà Làm Độc Quyền nếu trên kệ còn hũ!
        const availPate = Math.max(
          0,
          (state.coopSupply?.pateStand?.jars || 0) - world.hudBuffer.pateSoldEvents.length
        );
        const queuedPate = world.shoppers.filter(
          (sh) => sh.state === 'to_pate' || sh.state === 'buying_pate'
        ).length;
        if (availPate > queuedPate && Math.random() < 0.5) {
          s.wantPate = true;
          s.state = 'to_pate';
          const ps = ISO_LAYOUT.pateStand;
          s.waypoints = [
            { gx: ISO_LAYOUT.centerX, gy: ISO_LAYOUT.aisles.exitCorridorY },
            { gx: ps.gx, gy: ISO_LAYOUT.aisles.exitCorridorY },
            { gx: ps.gx + ((s.id % 3) - 1) * 0.24, gy: ps.gy - 0.42 }
          ];
        } else {
          s.state = 'to_dept';
          s.waypoints = buildDoorToDeptWaypoints(targetDept, s.id);
        }
      }
    } else if (s.state === 'to_pate') {
      if (followWaypoints(s, walkSpeed * 1.05, safeDt)) {
        s.state = 'buying_pate';
        s.progress = 0;
        s.maxProgress = 1.05;
      }
    } else if (s.state === 'buying_pate') {
      s.progress += safeDt;
      if (s.progress >= s.maxProgress) {
        const pateEvents = world.hudBuffer.pateSoldEvents;
        const availPate = Math.max(
          0,
          (state.coopSupply?.pateStand?.jars || 0) - pateEvents.length
        );
        if (availPate > 0) {
          const premUsed = pateEvents.filter((e) => e.isPremium).length;
          const isPremium = Math.max(0, (state.coopSupply?.pateStand?.premiumJars || 0) - premUsed) > 0;
          const pateMult = (isPremium ? 15 : 12) * (1 + codexStats.patePrice);
          const earned = Math.max(
            180,
            Math.round(getDeptPrice(targetDept, state, activeBuffs) * pateMult * coopMult * vipMult)
          );
          const alreadyCoins =
            (state.coopSupply?.pateStand?.dailyCoins?.earned || 0) +
            pateEvents.reduce((sum, e) => sum + e.coins, 0);
          const rawCoins = isPremium ? 4 : 2;
          const coins = Math.max(0, Math.min(rawCoins, 45 - alreadyCoins));
          pateEvents.push({ isPremium, cash: earned, coins });
          world.hudBuffer.cashDelta += earned;
          world.hudBuffer.pateSfxPending = true;
          world.visualEarnedWindow += earned;
          const ps = ISO_LAYOUT.pateStand;
          spawnParticles(world, ps.gx, ps.gy - 0.3, 'sparkle', isPremium ? 8 : 5, '#FACC15');
          addFloater(
            world,
            ps.gx,
            ps.gy - 0.85,
            `★ PATE +$${formatMoney(earned)}${coins > 0 ? ` • +${coins} Xu` : ''}`,
            '#92400E',
            'perfect'
          );
        }
        s.wantPate = false;
        const myCar = world.cars.find((c) => c.id === s.carId);
        s.waypoints = buildCheckoutToExitWaypoints(ISO_LAYOUT.pateStand, s.isTourist, myCar);
        s.state = 'to_exit';
      }
    } else if (s.state === 'to_dept') {
      if (!s.waypoints || s.waypoints.length === 0) {
        s.waypoints = buildDoorToDeptWaypoints(targetDept, s.id);
      }
      if (followWaypoints(s, walkSpeed, safeDt)) {
        // Kiểm tra tồn kho của quầy tại Chi nhánh hiện tại
        const usedInBuf = (world.hudBuffer.stockUsedEvents || []).reduce(
          (acc, ev) => (ev.deptId === targetDept.id ? acc + (ev.qty || 1) : acc),
          0
        );
        const availStock = state.inventory
          ? Math.max(0, getDeptTotalStock(state.inventory, targetDept.id) - usedInBuf)
          : 999;

        if (availStock <= 0) {
          s.state = 'oos_disappointed';
          s.progress = 0;
          s.maxProgress = 1.5;
          s.oosBubble = true;
        } else {
          s.state = 'shopping';
          s.progress = 0;
          const ds = state.departments[targetDept.id];
          const bossNearDept =
            boss && Math.hypot(boss.gx - targetDept.gx, boss.gy - targetDept.gy) <= 1.9;
          s.bossAssisted = Boolean(bossNearDept);
          const totalInstantChance = Math.min(0.75, gearStats.instantChance + codexStats.instantChance);
          const canInstant =
            (bossNearDept || gearStats.teamInstant || codexStats.instantChance > 0) &&
            totalInstantChance > 0;
          if (canInstant && Math.random() < totalInstantChance) {
            s.maxProgress = 0.15;
            spawnParticles(world, s.gx, s.gy, 'sparkle', 5, '#38BDF8');
            addFloater(world, s.gx, s.gy - 0.35, '⚡ TỨC THÌ!', '#0284C7', 'instant');
          } else {
            s.maxProgress =
              getDeptServiceSec(targetDept, ds, activeBuffs) /
              ((1 + gearStats.teamSpeed + codexStats.serviceSpeed) * phoneSpeed * partnerSpeed);
          }
        }
      }
    } else if (s.state === 'oos_disappointed') {
      // Dừng 1.5s bật bong bóng "Hết hàng!", rồi bỏ về tay không ($0) & trừ -0.04★ Maps
      s.progress += safeDt;
      if (s.progress >= s.maxProgress) {
        s.oosBubble = false;
        s.angryWalkout = true;
        s.hasCart = false;
        world.hudBuffer.outOfStockEvents.push({ deptId: s.deptId });
        addFloater(world, s.gx, s.gy - 0.55, 'Hết hàng! -0.04★', '#DC2626', 'normal');
        const myCar = s.carId >= 0 ? world.cars.find((c) => c.id === s.carId) : null;
        s.waypoints = buildCheckoutToExitWaypoints({ gx: s.gx, gy: s.gy }, s.isTourist, myCar);
        s.state = 'to_car';
      }
    } else if (s.state === 'shopping') {
      const staffCount = state.departments[targetDept.id]?.staff || 1;
      const crowding = Math.max(1, (deptServing[targetDept.id] || 1) / staffCount);
      const bossNearDept =
        boss && Math.hypot(boss.gx - targetDept.gx, boss.gy - targetDept.gy) <= 1.9;
      if (bossNearDept) s.bossAssisted = true;
      const assistMult = bossNearDept ? 2.5 : 1;
      s.progress += (safeDt * assistMult) / crowding;
      // Thanh kiên nhẫn Hardcore (~12-15s): kẹt hàng quá lâu khách bỏ về tay không!
      if (s.patience === undefined) s.patience = 12.5 + Math.random() * 2.5;
      if (crowding > 1.2 && !bossNearDept) {
        s.patience -= safeDt;
      }
      if (s.patience <= 0) {
        s.angryWalkout = true;
        s.hasCart = false;
        world.hudBuffer.walkoutEvents.push({ deptId: s.deptId });
        addFloater(world, s.gx, s.gy - 0.55, 'Chờ lâu quá! Bỏ về!', '#DC2626', 'normal');
        const myCar = s.carId >= 0 ? world.cars.find((c) => c.id === s.carId) : null;
        s.waypoints = buildCheckoutToExitWaypoints({ gx: s.gx, gy: s.gy }, s.isTourist, myCar);
        s.state = 'to_car';
      } else if (s.progress >= s.maxProgress) {
        // Kiểm tra & trừ tồn kho (khách thường -1, VIP -2; ưu tiên hàng Hữu Cơ +35% doanh thu!)
        const usedInBuf = (world.hudBuffer.stockUsedEvents || []).reduce(
          (acc, ev) => (ev.deptId === targetDept.id ? acc + (ev.qty || 1) : acc),
          0
        );
        const stockBd = state.inventory ? getDeptStockBreakdown(state.inventory, targetDept.id) : null;
        const availNow = stockBd ? Math.max(0, stockBd.total - usedInBuf) : 999;
        if (availNow <= 0) {
          s.state = 'oos_disappointed';
          s.progress = 0;
          s.maxProgress = 1.2;
          s.oosBubble = true;
          continue;
        }
        const consumeQty = s.vipId ? Math.min(2, availNow) : 1;
        const usedPremium = Boolean(stockBd && stockBd.premiumStock > 0);
        const usedStandard = Boolean(!usedPremium && stockBd && stockBd.standardStock > 0);
        const stockQualityMult = usedPremium ? 1.35 : usedStandard ? 1.05 : 1.0;
        if (state.inventory) {
          world.hudBuffer.stockUsedEvents.push({
            deptId: targetDept.id,
            qty: consumeQty,
            usedPremium
          });
        }

        const touristBonus =
          s.isTourist ? 1.5 * (1 + (state.research?.vipSpending || 0) * 0.2) : 1;
        const vipOrderMult = s.vipId ? 4 : 1;
        s.basketValue = Math.max(
          1,
          Math.round(
            getDeptPrice(targetDept, state, activeBuffs) *
              stockQualityMult *
              coopMult *
              vipMult *
              touristBonus *
              vipOrderMult
          )
        );

        let useSelf = false;
        let bestIdx = 0;
        if (kiosksCount > 0) {
          let bestK = 0;
          for (let k = 1; k < kiosksCount; k++) {
            if (kioskQueues[k].length < kioskQueues[bestK].length) bestK = k;
          }
          let bestL = 0;
          for (let l = 1; l < lanesCount; l++) {
            if (laneQueues[l].length < laneQueues[bestL].length) bestL = l;
          }
          if (kioskQueues[bestK].length <= laneQueues[bestL].length) {
            useSelf = true;
            bestIdx = bestK;
          } else {
            bestIdx = bestL;
          }
        } else {
          for (let l = 1; l < lanesCount; l++) {
            if (laneQueues[l].length < laneQueues[bestIdx].length) bestIdx = l;
          }
        }

        s.isSelfCheckout = useSelf;
        s.laneIdx = bestIdx;
        const lanePos = useSelf ? getSelfCheckoutCoord(bestIdx) : getCheckoutLaneCoord(bestIdx);
        const qLen = useSelf
          ? kioskQueues[bestIdx]?.length || 0
          : laneQueues[bestIdx]?.length || 0;
        s.waypoints = buildDeptToCheckoutWaypoints(targetDept, s.gx, useSelf, lanePos, qLen);
        s.state = 'to_checkout';
        s.progress = 0;
        s.maxProgress = useSelf ? kioskScanSec : scanSec;
      }
    } else if (s.state === 'to_checkout') {
      const isSelf = s.isSelfCheckout && kiosksCount > 0;
      const idx = isSelf
        ? Math.min(kiosksCount - 1, s.laneIdx)
        : Math.min(lanesCount - 1, s.laneIdx);
      const pos = isSelf ? getSelfCheckoutCoord(idx) : getCheckoutLaneCoord(idx);
      if (!s.waypoints || s.waypoints.length === 0) {
        s.waypoints = [
          {
            gx: pos.gx,
            gy: isSelf ? ISO_LAYOUT.aisles.exitCorridorY : pos.gy + ISO_LAYOUT.checkout.queueStartOffsetY
          }
        ];
      }
      if (followWaypoints(s, walkSpeed, safeDt)) {
        s.state = 'checkout';
        s.progress = 0;
        s.maxProgress = isSelf ? kioskScanSec : scanSec;
      }
    } else if (s.state === 'checkout') {
      const isSelf = s.isSelfCheckout && kiosksCount > 0;
      const idx = isSelf
        ? Math.min(kiosksCount - 1, s.laneIdx)
        : Math.min(lanesCount - 1, s.laneIdx);
      const q = isSelf ? kioskQueues[idx] : laneQueues[idx];
      const myPosInQueue = q.indexOf(s);
      const pos = isSelf ? getSelfCheckoutCoord(idx) : getCheckoutLaneCoord(idx);

      const standGy = isSelf
        ? ISO_LAYOUT.aisles.exitCorridorY - Math.max(0, myPosInQueue) * 0.48
        : pos.gy +
          ISO_LAYOUT.checkout.queueStartOffsetY +
          Math.max(0, myPosInQueue) * ISO_LAYOUT.checkout.queueStepY;
      moveToward(s, pos.gx, standGy, walkSpeed * 1.2, safeDt);

      if (myPosInQueue > 0) {
        if (s.patience === undefined) s.patience = 12.5 + Math.random() * 2.5;
        s.patience -= safeDt;
        if (s.patience <= 0) {
          s.angryWalkout = true;
          s.hasCart = false;
          world.hudBuffer.walkoutEvents.push({ deptId: s.deptId });
          addFloater(world, s.gx, s.gy - 0.55, 'Kẹt thu ngân! Bỏ về!', '#DC2626', 'normal');
          const myCar = s.carId >= 0 ? world.cars.find((c) => c.id === s.carId) : null;
          s.waypoints = buildCheckoutToExitWaypoints(pos, s.isTourist, myCar);
          s.state = 'to_car';
          continue;
        }
      }

      if (myPosInQueue <= 0) {
        const bossNearCheckout =
          boss && Math.hypot(boss.gx - pos.gx, boss.gy - pos.gy) <= 1.75;
        if (bossNearCheckout) s.bossAssisted = true;

        // Kiểm tra Tức Thì tại quầy thu ngân (chỉ roll 1 lần khi bắt đầu tính tiền)
        if (!s.checkoutInstantRolled) {
          s.checkoutInstantRolled = true;
          const totalInstantChance = Math.min(0.75, gearStats.instantChance + codexStats.instantChance);
          const canInstant =
            (bossNearCheckout || gearStats.teamInstant || codexStats.instantChance > 0) &&
            totalInstantChance > 0;
          if (canInstant && Math.random() < totalInstantChance) {
            s.maxProgress = 0.15;
            spawnParticles(world, pos.gx, pos.gy - 0.15, 'sparkle', 5, '#38BDF8');
            addFloater(world, pos.gx, pos.gy - 0.55, '⚡ TỨC THÌ!', '#0284C7', 'instant');
          }
        }

        const checkoutAssist = bossNearCheckout ? 2.5 : 1;
        s.progress += safeDt * checkoutAssist;
        if (s.progress >= s.maxProgress) {
          const totalPerfectChance = Math.min(0.75, gearStats.perfectChance + codexStats.perfectChance);
          const canPerfect =
            (bossNearCheckout || s.bossAssisted || gearStats.teamPerfect || codexStats.perfectChance > 0) &&
            totalPerfectChance > 0;
          const isPerfect = canPerfect && Math.random() < totalPerfectChance;
          const perfectMult = 6 + codexStats.perfectMultAdd;
          const earned = Math.max(1, Math.round(s.basketValue * (isPerfect ? perfectMult : 1)));
          world.visualEarnedWindow += earned;
          world.hudBuffer.cashDelta += earned;
          world.hudBuffer.servedEvents.push({ amount: earned, deptId: s.deptId, zone: s.zone });
          if (s.vipId) {
            const vName = VIP_BY_ID[s.vipId]?.name || 'Khách VIP';
            world.hudBuffer.vipServedEvents.push({ vipId: s.vipId, vipName: vName, amount: earned });
            world.hudBuffer.vipArrivalSfxPending = true;
            spawnParticles(world, pos.gx, pos.gy - 0.25, 'sparkle', 9, '#FACC15');
            addFloater(
              world,
              pos.gx,
              pos.gy - 0.78,
              `★ VIP ${vName} +$${formatMoney(earned)}`,
              '#854D0E',
              'perfect'
            );
          } else if (isPerfect) {
            world.hudBuffer.perfectSfxPending = true;
            spawnParticles(world, pos.gx, pos.gy - 0.25, 'sparkle', 8, '#FACC15');
            addFloater(
              world,
              pos.gx,
              pos.gy - 0.72,
              `★ HOÀN HẢO +$${formatMoney(earned)}`,
              '#854D0E',
              'perfect'
            );
          } else {
            world.hudBuffer.cashSfxPending = true;
            spawnParticles(world, pos.gx, pos.gy - 0.2, 'sparkle', 4, '#88C9A1');
            addFloater(
              world,
              pos.gx,
              pos.gy - 0.65,
              `+$${formatMoney(earned)}`,
              s.isTourist ? '#D97706' : '#2E9E5B',
              'normal'
            );
          }
          s.hasCart = false;
          s.checkoutInstantRolled = false;
          s.bossAssisted = false;
          const myCar = s.carId >= 0 ? world.cars.find((c) => c.id === s.carId) : null;
          s.waypoints = buildCheckoutToExitWaypoints(pos, s.isTourist, myCar);
          s.state = 'to_car';
        }
      }
    } else if (s.state === 'to_car') {
      if (!s.waypoints || s.waypoints.length === 0) {
        const myCar = s.carId >= 0 ? world.cars.find((c) => c.id === s.carId) : null;
        if (myCar) {
          myCar.state = 'leaving_turn';
          myCar.slotIdx = -1;
          myCar.curve = null;
        }
        world.shoppers.splice(i, 1);
        continue;
      }
      if (followWaypoints(s, walkSpeed * 1.15, safeDt)) {
        const myCar = s.carId >= 0 ? world.cars.find((c) => c.id === s.carId) : null;
        if (myCar) {
          myCar.state = 'leaving_turn';
          myCar.slotIdx = -1;
          myCar.curve = null;
        }
        world.shoppers.splice(i, 1);
      }
    }
  }

  const targetDoor = nearDoor ? 1 : 0;
  world.doorOpenAmount += (targetDoor - world.doorOpenAmount) * Math.min(1, safeDt * 9);

  // -------------------------------------------------------------------------
  // 5. BÙ DOANH THU TOÁN HỌC VÀO HUD BUFFER (ZERO RE-RENDER TRONG FRAME!)
  // -------------------------------------------------------------------------
  world.macroTimer += safeDt;
  if (world.macroTimer >= 2.0) {
    const expectedWindow =
      (estimateIncomePerMin(state, { isCoopShift, isVipBoost, activeBuffs }) / 60) *
      world.macroTimer;
    const shortfall = Math.floor(expectedWindow - world.visualEarnedWindow);
    if (shortfall > 0) {
      world.hudBuffer.passiveCash += shortfall;
    }
    world.macroTimer = 0;
    world.visualEarnedWindow = 0;
  }

  // -------------------------------------------------------------------------
  // 6. RÁC THẢI & LAO CÔNG
  // -------------------------------------------------------------------------
  const lessTrashMult = 1 + (state.research?.janitorBot || 0) * 0.15;
  world.trashTimer -= safeDt;
  if (world.trashTimer <= 0 && world.trashes.length < 9) {
    world.trashTimer = (10.5 + Math.random() * 6.5) * lessTrashMult;
    const minGx = state.zones?.zone2 ? -6.5 : 0.9;
    const maxGx = state.zones?.zone3 ? 16.5 : 9.1;
    world.trashes.push({
      id: world.nextId++,
      gx: minGx + Math.random() * (maxGx - minGx),
      gy: 3.1 + Math.random() * 3.8,
      kind: Math.floor(Math.random() * 3)
    });
  }

  const janitorSpeed = 2.1 * (1 + (state.research?.janitorBot || 0) * 0.25);
  world.janitors.forEach((j) => {
    let target = world.trashes.find((t) => t.id === j.targetTrashId);
    if (!target && world.trashes.length > 0) {
      let best = world.trashes[0];
      let bestD = Infinity;
      world.trashes.forEach((t) => {
        const d = Math.hypot(t.gx - j.gx, t.gy - j.gy);
        if (d < bestD) {
          bestD = d;
          best = t;
        }
      });
      j.targetTrashId = best.id;
      target = best;
    }
    if (target) {
      if (moveToward(j, target.gx, target.gy, janitorSpeed, safeDt)) {
        j.cleaningTimer += safeDt;
        if (j.cleaningTimer >= 0.7) {
          j.cleaningTimer = 0;
          const idx = world.trashes.findIndex((t) => t.id === target.id);
          if (idx !== -1) {
            world.trashes.splice(idx, 1);
            spawnParticles(world, j.gx, j.gy, 'sparkle', 5, '#7DD3FC');
            addFloater(world, j.gx, j.gy - 0.3, 'Sạch bóng!', '#3B82A6');
          }
          j.targetTrashId = null;
        }
      }
    } else {
      const patrolX = 2.2 + ((j.id * 3) % 6);
      moveToward(j, patrolX, ISO_LAYOUT.aisles.row2Y, janitorSpeed * 0.5, safeDt);
    }
  });

  // Chỉ cần 2 vết rác tụt < 80%, 4 vết rác tụt < 45% (áp lực thuê Lao Công thật!)
  world.cleanliness = Math.max(15, 100 - world.trashes.length * 14);

  // -------------------------------------------------------------------------
  // 7. KẺ TRỘM VẶT & ĐỘI BẢO VỆ (40-60s/lần — thoát ra đường bị cướp tiền thật + -0.18★!)
  // -------------------------------------------------------------------------
  if (!world.thief) {
    world.thiefTimer -= safeDt;
    if (world.thiefTimer <= 0) {
      world.thiefTimer = 40 + Math.random() * 20;
      const startDept = pickWeightedDept(unlockedDepts);
      world.thief = {
        id: world.nextId++,
        gx: startDept.gx,
        gy: startDept.gy + 1.05,
        speed: 1.45,
        flipX: 1,
        waypoints: [
          { gx: ISO_LAYOUT.zones[startDept.zone]?.aisleX ?? ISO_LAYOUT.centerX, gy: getStallAisleY(startDept) },
          { gx: ISO_LAYOUT.centerX, gy: ISO_LAYOUT.aisles.concourseY },
          { gx: ISO_LAYOUT.centerX, gy: ISO_LAYOUT.gate.gy + 1.6 }
        ],
        phase: 0
      };
      if (onThiefAppear) onThiefAppear();
    }
  } else {
    const t = world.thief;
    const reachedDoor = followWaypoints(t, t.speed, safeDt);
    if (reachedDoor) {
      const perSec = estimateIncomePerMin(state, { isCoopShift, isVipBoost, activeBuffs }) / 60;
      const stolen = Math.max(25, Math.round(perSec * 15));
      world.hudBuffer.thiefEscapedEvents.push({ stolen });
      addFloater(
        world,
        ISO_LAYOUT.gate.gx,
        ISO_LAYOUT.gate.gy + 0.5,
        `Bị trộm -$${formatMoney(stolen)} & -0.18★!`,
        '#DC2626'
      );
      world.thief = null;
    } else {
      const radarRange = 2.1 + (state.research?.securityRadar || 0) * 0.45;
      for (const g of world.guards) {
        const dist = Math.hypot(t.gx - g.gx, t.gy - g.gy);
        if (dist < radarRange * 2.2) {
          moveToward(g, t.gx, t.gy, 2.75, safeDt);
        }
        if (dist <= 0.75) {
          const bounty = bustThief(world, state, true);
          if (bounty > 0 && onThiefCaught) onThiefCaught(bounty, true);
          break;
        }
      }
    }
  }

  if (!world.thief) {
    world.guards.forEach((g) => moveToward(g, g.homeGx, g.homeGy, 1.8, safeDt));
  }

  // -------------------------------------------------------------------------
  // 8. XE TẢI GIAO HÀNG (TRONG VỊNH XI-MĂNG CÁNH TRÁI) & DRONE
  // -------------------------------------------------------------------------
  const delSpeed = 0.012 * (1 + ((state.delivery?.speedLv || 1) - 1) * 0.14);
  if (world.deliveryDispatching) {
    if (world.deliveryVanY < laneLeftY) {
      world.deliveryVanY += 3.6 * safeDt;
    } else {
      world.deliveryVanX -= 5.2 * safeDt;
    }
    if (world.deliveryVanX < -12.5) {
      world.deliveryDispatching = false;
      world.deliveryVanX = ISO_LAYOUT.deliveryBay.vanGx;
      world.deliveryVanY = ISO_LAYOUT.deliveryBay.vanGy;
      world.deliveryProgress = 0;
    }
  } else {
    world.deliveryVanX = ISO_LAYOUT.deliveryBay.vanGx;
    world.deliveryVanY = ISO_LAYOUT.deliveryBay.vanGy;
    world.deliveryProgress = Math.min(1, world.deliveryProgress + delSpeed * safeDt);
  }

  if (!world.drone) {
    world.droneTimer -= safeDt;
    if (world.droneTimer <= 0) {
      const droneCd = Math.max(38, 75 - (state.research?.expressDrone || 0) * 6);
      world.droneTimer = droneCd;
      world.drone = {
        id: world.nextId++,
        gx: -8.5,
        gy: 2.8,
        baseGy: 2.8,
        targetGx: 19.5,
        targetGy: 11.2,
        flipX: -1,
        phase: 0
      };
      if (onDroneArrive) onDroneArrive();
    }
  } else {
    const dr = world.drone;
    dr.phase += safeDt * 2.4;
    if (moveToward(dr, dr.targetGx, dr.targetGy, 1.55, safeDt)) {
      world.drone = null;
    }
  }

  // -------------------------------------------------------------------------
  // 9. ĐÁNH GIÁ VIÊN VIP
  // -------------------------------------------------------------------------
  if (!world.inspector) {
    world.inspectorTimer -= safeDt;
    if (world.inspectorTimer <= 0) {
      world.inspectorTimer = 145 + Math.random() * 35;
      world.inspector = {
        id: world.nextId++,
        gx: ISO_LAYOUT.gate.gx,
        gy: ISO_LAYOUT.gate.gy + 0.5,
        timeLeft: 20,
        cleanFailSec: 0,
        flipX: 1,
        phase: 0
      };
      if (onInspectorStart) onInspectorStart();
    }
  } else {
    const ins = world.inspector;
    moveToward(ins, ISO_LAYOUT.centerX, ISO_LAYOUT.aisles.row2Y, 1.5, safeDt);
    ins.timeLeft -= safeDt;
    if (world.trashes.length > 4 || world.checkoutCongested) {
      ins.cleanFailSec += safeDt;
    }
    if (ins.timeLeft <= 0) {
      const passed = ins.cleanFailSec < 5;
      world.inspector = null;
      if (passed) {
        spawnParticles(world, ISO_LAYOUT.centerX, ISO_LAYOUT.aisles.row2Y, 'sparkle', 14, '#FFE066');
        addFloater(
          world,
          ISO_LAYOUT.centerX,
          ISO_LAYOUT.aisles.row2Y - 0.4,
          'Cúp 5 Sao! +30% Doanh thu 5p',
          '#D97706'
        );
        if (onInspectorPass) onInspectorPass();
      } else {
        addFloater(
          world,
          ISO_LAYOUT.centerX,
          ISO_LAYOUT.aisles.row2Y - 0.4,
          'Đánh giá viên chưa hài lòng!',
          '#E85D75'
        );
        if (onInspectorFail) onInspectorFail();
      }
    }
  }

  // -------------------------------------------------------------------------
  // 10. XE LIMOUSINE VIP (Siêu thị >= 4.7★ trên Mochi Maps nhân đôi tỉ lệ VIP!)
  // -------------------------------------------------------------------------
  if (!world.vipActive) {
    const vipStarMult = Number(state.phone?.rating ?? 4.0) >= 4.7 ? 2.0 : 1.0;
    world.vipTimer -= safeDt * vipStarMult;
    if (world.vipTimer <= 0) {
      world.vipActive = true;
      const billboardBonus = (state.marketing?.billboard || 0) * 7;
      world.vipTimer = Math.max(95, 160 - billboardBonus);
      if (onVipArrive) onVipArrive();
    }
  }

  // -------------------------------------------------------------------------
  // 11. CẬP NHẬT OBJECT POOLS (50 FLOATERS + 70 PARTICLES — ZERO GC!)
  // -------------------------------------------------------------------------
  for (let i = 0; i < FLOATER_POOL_SIZE; i++) {
    const f = world.floaterPool[i];
    if (!f.active) continue;
    f.life -= safeDt;
    f.gz += 26 * safeDt;
    if (f.life <= 0) f.active = false;
  }

  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    const p = world.particlePool[i];
    if (!p.active) continue;
    p.life -= safeDt;
    p.gx += p.vx * safeDt;
    p.gy += p.vy * safeDt;
    p.gz += p.vz * safeDt;
    p.vz -= 22 * safeDt;
    if (p.life <= 0) p.active = false;
  }
}
