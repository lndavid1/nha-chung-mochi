// Bộ mô phỏng tác nhân thời gian thực cho "Siêu Thị Mochi Tycoon — Mega Expansion"
// Khóa cứng hiệu năng Safari iOS 60fps: tối đa 32 tác nhân động trên Canvas
// Hỗ trợ: 3 Khu vực • 12 Gian hàng • 40 Ô đỗ xe • Xe Bus Du Lịch • 10 Thu ngân + 4 Self-Checkout
// • Rác & Lao công • Trộm & Bảo vệ • Drone Giao Nhanh • Đánh Giá Viên VIP • Khinh Khí Cầu

import {
  DEPARTMENTS,
  MARKETING_LIST,
  getDeptPrice,
  getDeptServiceSec,
  estimateIncomePerMin,
  formatMoney
} from './tycoonConfig';

const CAR_COLORS = ['#E85D75', '#4DA8DA', '#FFD166', '#FFFDF9', '#7AC98E', '#C792EA', '#FF9B71'];
const SHOPPER_COLORS = ['#FF9B71', '#67B7E8', '#FFB7C5', '#88C9A1', '#FFE082', '#C792EA', '#F48FB1'];
const MAX_VISUAL_CARS = 11;
const MAX_VISUAL_SHOPPERS = 13; // + tối đa 4 lao công + 3 bảo vệ + 1 trộm = luôn <= 32 tác nhân!

// 40 tọa độ ô đỗ xe chia 2 cánh Trái (0..19) & Phải (20..39)
export function getParkingSlotCoord(slotIndex) {
  const isRightWing = slotIndex >= 20;
  const localIdx = isRightWing ? slotIndex - 20 : slotIndex;
  const row = Math.floor(localIdx / 5); // 0..3
  const col = localIdx % 5; // 0..4
  const baseGx = isRightWing ? 6.6 : 0.4;
  return {
    gx: baseGx + col * 0.92,
    gy: 10.6 + row * 1.05
  };
}

// 10 làn thu ngân dọc sảnh thanh toán
export function getCheckoutLaneCoord(laneIdx) {
  return {
    gx: -0.2 + laneIdx * 1.12,
    gy: 7.75
  };
}

// 4 máy Tự Thanh Toán (Self-Checkout Kiosks) ở cánh phải sảnh thanh toán
export function getSelfCheckoutCoord(kioskIdx) {
  return {
    gx: 11.4 + kioskIdx * 0.95,
    gy: 7.75
  };
}

export function createSimulationWorld() {
  return {
    cars: [], // { id, gx, gy, targetGx, targetGy, color, state, slotIdx, bubble, bubbleTimer, dir }
    shoppers: [], // { id, gx, gy, color, state, deptId, zone, laneIdx, isSelfCheckout, carId, progress, maxProgress, basketValue, hasCart, isTourist }
    janitors: [], // { id, gx, gy, targetTrashId, cleaningTimer }
    guards: [], // { id, gx, gy, homeGx, homeGy }
    trashes: [], // { id, gx, gy, kind }
    thief: null, // { id, gx, gy, speed, alertPulse }
    inspector: null, // { id, gx, gy, timeLeft, cleanFailSec }
    drone: null, // { id, gx, gy, targetGx, targetGy, phase }
    bus: { state: 'idle', gx: 19.5, gy: 15.8, timer: 42 }, // Xe Bus Du Lịch (Chi nhánh 2+)
    blimpX: -6,
    floaters: [], // { id, gx, gy, text, color, life, maxLife }
    dustPuffs: [], // { id, gx, gy, life, maxLife }
    spawnTimer: 0.7,
    trashTimer: 16,
    thiefTimer: 65,
    droneTimer: 55,
    inspectorTimer: 105,
    deliveryProgress: 0.18, // 0..1
    deliveryVanX: -2.6,
    deliveryDispatching: false,
    doorOpenAmount: 0, // 0..1
    parkingFullTimer: 0,
    checkoutCongested: false,
    vipActive: false,
    vipTimer: 115,
    macroTimer: 0,
    visualEarnedWindow: 0,
    nextId: 1
  };
}

function moveToward(entity, tx, ty, speed, dt) {
  const dx = tx - entity.gx;
  const dy = ty - entity.gy;
  const dist = Math.hypot(dx, dy);
  if (dist <= speed * dt || dist < 0.05) {
    entity.gx = tx;
    entity.gy = ty;
    return true;
  }
  entity.gx += (dx / dist) * speed * dt;
  entity.gy += (dy / dist) * speed * dt;
  return false;
}

export function spawnBuildDust(world, gx, gy) {
  for (let i = 0; i < 10; i++) {
    world.dustPuffs.push({
      id: world.nextId++,
      gx: gx + (Math.random() - 0.5) * 1.8,
      gy: gy + (Math.random() - 0.5) * 1.3,
      life: 0.85,
      maxLife: 0.85
    });
  }
}

export function addFloater(world, gx, gy, text, color = '#2E9E5B') {
  world.floaters.push({
    id: world.nextId++,
    gx,
    gy,
    text,
    color,
    life: 1.15,
    maxLife: 1.15
  });
}

// Dọn thủ công 1 vết rác khi người chơi chạm trực tiếp trên bản đồ
export function cleanTrashById(world, trashId, state) {
  const idx = world.trashes.findIndex((t) => t.id === trashId);
  if (idx === -1) return 0;
  const tr = world.trashes[idx];
  world.trashes.splice(idx, 1);
  const perSec = Math.max(2, estimateIncomePerMin(state) / 60);
  const bonus = Math.max(15, Math.round(perSec * 4));
  addFloater(world, tr.gx, tr.gy - 0.2, `Sạch sẽ! +$${formatMoney(bonus)}`, '#3B82A6');
  return bonus;
}

// Bắt trộm trực tiếp (do người chơi chạm hoặc Bảo vệ tóm)
export function bustThief(world, state, byGuard = false) {
  if (!world.thief) return 0;
  const t = world.thief;
  world.thief = null;
  const radarMult = 1 + (state.research?.securityRadar || 0) * 0.3;
  const perSec = Math.max(3, estimateIncomePerMin(state) / 60);
  const bounty = Math.max(40, Math.round(perSec * 20 * radarMult));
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
    (d) => state.zones?.[d.zone] && (state.departments[d.id]?.level || 0) > 0
  );
}

function pickWeightedDept(unlockedDepts) {
  // Hơi ưu tiên các gian hàng mới hơn để dòng khách trải đều cả 3 khu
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
    onCustomerServed,
    onPassiveCash,
    onVipArrive,
    onThiefAppear,
    onThiefCaught,
    onDroneArrive,
    onInspectorStart,
    onInspectorPass,
    onInspectorFail,
    onCleanlinessChange
  }
) {
  const safeDt = Math.min(dt, 0.05);
  const unlockedDepts = getUnlockedDepartments(state);
  if (unlockedDepts.length === 0) return;

  const rushMult = activeBuffs.rushHourActive ? 2.1 : 1;
  const coopMult = isCoopShift ? 2.5 + (state.research?.coopBond || 0) * 0.1 : 1;
  const vipMult = isVipBoost ? 2 : 1;

  // Khinh khí cầu Mochi bay ngang bầu trời khi Marketing blimp > 0
  if ((state.marketing?.blimp || 0) > 0) {
    world.blimpX += 0.55 * safeDt;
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
      gx: 1.5 + idx * 2.2,
      gy: 6.2,
      targetTrashId: null,
      cleaningTimer: 0
    });
  }
  if (world.janitors.length > targetJanitors) {
    world.janitors.length = targetJanitors;
  }

  const targetGuards = state.operations?.guards || 0;
  const guardPosts = [
    { gx: 4.5, gy: 8.9 },
    { gx: 0.4, gy: 6.1 },
    { gx: 9.2, gy: 6.1 }
  ];
  while (world.guards.length < targetGuards) {
    const post = guardPosts[world.guards.length % guardPosts.length];
    world.guards.push({
      id: world.nextId++,
      gx: post.gx,
      gy: post.gy,
      homeGx: post.gx,
      homeGy: post.gy
    });
  }
  if (world.guards.length > targetGuards) {
    world.guards.length = targetGuards;
  }

  // -------------------------------------------------------------------------
  // 1. SINH XE HƠI (Bị giới hạn MAX_VISUAL_CARS để giữ 60fps trên iOS)
  // -------------------------------------------------------------------------
  const m = state.marketing || {};
  const mktBoost =
    1 +
    MARKETING_LIST.reduce((acc, item) => acc + (m[item.id] || 0) * (item.flowBoost || 0.2), 0);
  const smartPark = 1 + (state.research?.smartParking || 0) * 0.14;
  const spawnInterval = Math.max(
    0.8,
    3.6 / (mktBoost * (1 + ((state.parking?.barrierLv || 1) - 1) * 0.09) * smartPark * rushMult)
  );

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

    if (freeSlot === -1) {
      world.parkingFullTimer = 3.0;
      world.cars.push({
        id: carId,
        gx: fromLeft ? -7.5 : 19.0,
        gy: fromLeft ? 15.7 : 16.5,
        targetGx: fromLeft ? 19.5 : -8.0,
        targetGy: fromLeft ? 15.7 : 16.5,
        color,
        state: 'passby',
        slotIdx: -1,
        bubble: 'Hết chỗ!',
        bubbleTimer: 2.5,
        dir: fromLeft ? 1 : -1
      });
    } else {
      const slotPos = getParkingSlotCoord(freeSlot);
      world.cars.push({
        id: carId,
        gx: fromLeft ? -7.5 : 19.0,
        gy: fromLeft ? 15.7 : 16.5,
        targetGx: slotPos.gx,
        targetGy: slotPos.gy,
        color,
        state: 'entering',
        slotIdx: freeSlot,
        bubble: null,
        bubbleTimer: 0,
        dir: fromLeft ? 1 : -1
      });
    }
  }

  if (world.parkingFullTimer > 0) world.parkingFullTimer = Math.max(0, world.parkingFullTimer - safeDt);

  // -------------------------------------------------------------------------
  // 2. XE BUS DU LỊCH (Mở khóa từ Chi nhánh 2: branchIndex >= 1)
  // -------------------------------------------------------------------------
  if ((state.branchIndex || 0) >= 1) {
    const bus = world.bus;
    if (bus.state === 'idle') {
      bus.timer -= safeDt;
      if (bus.timer <= 0) {
        bus.state = 'arriving';
        bus.gx = 19.5;
        bus.gy = 15.8;
      }
    } else if (bus.state === 'arriving') {
      if (moveToward(bus, 13.0, 13.4, 3.8, safeDt)) {
        bus.state = 'unloading';
        bus.timer = 4.5;
        // Đổ 4-6 khách giàu vào siêu thị (tôn trọng giới hạn MAX_VISUAL_SHOPPERS)
        const roomLeft = Math.max(1, MAX_VISUAL_SHOPPERS - world.shoppers.length);
        const spawnCount = Math.min(5, roomLeft);
        for (let k = 0; k < spawnCount; k++) {
          const dept = pickWeightedDept(unlockedDepts);
          const sId = world.nextId++;
          world.shoppers.push({
            id: sId,
            gx: 12.6 + (Math.random() - 0.5) * 1.2,
            gy: 12.6 + (Math.random() - 0.5) * 0.6,
            color: '#FFE066',
            state: 'to_door',
            deptId: dept.id,
            zone: dept.zone,
            laneIdx: 0,
            isSelfCheckout: false,
            carId: -1,
            progress: 0,
            maxProgress: 1,
            basketValue: 0,
            hasCart: false,
            isTourist: true
          });
        }
        addFloater(world, 13.0, 12.2, 'Xe Bus Du Lịch đến! +Khách VIP', '#E87A4D');
      }
    } else if (bus.state === 'unloading') {
      bus.timer -= safeDt;
      if (bus.timer <= 0) bus.state = 'leaving';
    } else if (bus.state === 'leaving') {
      if (moveToward(bus, -8.5, 16.4, 4.4, safeDt)) {
        bus.state = 'idle';
        bus.timer = 58;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3. CẬP NHẬT XE HƠI
  // -------------------------------------------------------------------------
  const carSpeed = 4.0 * (1 + ((state.parking?.barrierLv || 1) - 1) * 0.08) * smartPark;
  for (let i = world.cars.length - 1; i >= 0; i--) {
    const car = world.cars[i];
    if (car.bubbleTimer > 0) car.bubbleTimer -= safeDt;

    if (car.state === 'passby') {
      if (moveToward(car, car.targetGx, car.targetGy, 4.8, safeDt)) {
        world.cars.splice(i, 1);
      }
    } else if (car.state === 'entering') {
      if (Math.abs(car.gx - car.targetGx) > 0.3 && car.gy > 15.0) {
        moveToward(car, car.targetGx, car.gy, carSpeed, safeDt);
      } else if (moveToward(car, car.targetGx, car.targetGy, carSpeed * 0.85, safeDt)) {
        car.state = 'parked';
        if (world.shoppers.length < MAX_VISUAL_SHOPPERS) {
          const chosenDept = pickWeightedDept(unlockedDepts);
          const sId = world.nextId++;
          world.shoppers.push({
            id: sId,
            gx: car.gx,
            gy: car.gy - 0.3,
            color: SHOPPER_COLORS[sId % SHOPPER_COLORS.length],
            state: 'to_door',
            deptId: chosenDept.id,
            zone: chosenDept.zone,
            laneIdx: 0,
            isSelfCheckout: false,
            carId: car.id,
            progress: 0,
            maxProgress: 1,
            basketValue: 0,
            hasCart: false,
            isTourist: false
          });
        } else {
          // Quá giới hạn tác nhân hiển thị -> xe tự rời sau khi nhường slot (thu nhập vẫn bù ở tầng toán học)
          car.state = 'leaving';
          car.slotIdx = -1;
        }
      }
    } else if (car.state === 'leaving') {
      if (car.gy < 15.8) {
        moveToward(car, car.gx, 16.2, carSpeed * 0.9, safeDt);
      } else if (moveToward(car, 19.5, 16.2, carSpeed * 1.15, safeDt)) {
        world.cars.splice(i, 1);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. CẬP NHẬT KHÁCH HÀNG (3 KHU • 10 THU NGÂN • 4 SELF-CHECKOUT)
  // -------------------------------------------------------------------------
  const dirtyPenalty = world.trashes.length > 5 ? 0.85 : 1;
  const walkSpeed =
    2.15 * (1 + (state.research?.walkSpeed || 0) * 0.15) * dirtyPenalty * (activeBuffs.rushHourActive ? 1.45 : 1);
  const lanesCount = Math.max(1, state.checkout?.lanes || 1);
  const kiosksCount = Math.max(0, state.selfCheckout?.kiosks || 0);
  const laserMult = 1 + (state.research?.barcodeScanner || 0) * 0.14;
  const scanSec = Math.max(
    0.5,
    2.9 / ((1 + ((state.checkout?.speedLv || 1) - 1) * 0.14) * laserMult)
  );
  const kioskScanSec = Math.max(0.45, 1.5 / laserMult);
  let nearDoor = false;

  const laneQueues = Array.from({ length: lanesCount }, () => []);
  const kioskQueues = Array.from({ length: kiosksCount }, () => []);
  const deptServing = {};

  world.shoppers.forEach((s) => {
    if (s.state === 'checkout') {
      if (s.isSelfCheckout && kiosksCount > 0) {
        const kIdx = Math.min(kiosksCount - 1, s.laneIdx || 0);
        kioskQueues[kIdx].push(s);
      } else {
        const lIdx = Math.min(lanesCount - 1, s.laneIdx || 0);
        laneQueues[lIdx].push(s);
      }
    } else if (s.state === 'shopping') {
      deptServing[s.deptId] = (deptServing[s.deptId] || 0) + 1;
    }
  });

  world.checkoutCongested = laneQueues.some((q) => q.length > 3);

  for (let i = world.shoppers.length - 1; i >= 0; i--) {
    const s = world.shoppers[i];
    if (Math.hypot(s.gx - 4.8, s.gy - 9.4) < 1.35) nearDoor = true;

    if (s.state === 'to_door') {
      if (moveToward(s, 4.8, 9.2, walkSpeed, safeDt)) {
        s.hasCart = true;
        s.state = 'to_dept';
      }
    } else if (s.state === 'to_dept') {
      const dept = DEPARTMENTS.find((d) => d.id === s.deptId) || unlockedDepts[0];
      const tx = dept.gx + ((s.id % 3) - 1) * 0.5;
      const ty = dept.gy + 1.05;
      if (moveToward(s, tx, ty, walkSpeed, safeDt)) {
        s.state = 'shopping';
        s.progress = 0;
        const ds = state.departments[dept.id];
        s.maxProgress = getDeptServiceSec(dept, ds, activeBuffs);
      }
    } else if (s.state === 'shopping') {
      const dept = DEPARTMENTS.find((d) => d.id === s.deptId) || unlockedDepts[0];
      const staffCount = state.departments[dept.id]?.staff || 1;
      const crowding = Math.max(1, (deptServing[dept.id] || 1) / staffCount);
      s.progress += safeDt / crowding;
      if (s.progress >= s.maxProgress) {
        const touristBonus = s.isTourist ? 1.5 * (1 + (state.research?.vipSpending || 0) * 0.2) : 1;
        s.basketValue = Math.max(
          1,
          Math.round(getDeptPrice(dept, state, activeBuffs) * coopMult * vipMult * touristBonus)
        );

        // Chọn Trạm Tự Thanh Toán nếu có và ít người hơn, ngược lại chọn làn thu ngân ngắn nhất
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
        s.state = 'to_checkout';
        s.progress = 0;
        s.maxProgress = useSelf ? kioskScanSec : scanSec;
      }
    } else if (s.state === 'to_checkout') {
      const pos =
        s.isSelfCheckout && kiosksCount > 0
          ? getSelfCheckoutCoord(Math.min(kiosksCount - 1, s.laneIdx))
          : getCheckoutLaneCoord(Math.min(lanesCount - 1, s.laneIdx));
      const qLen =
        s.isSelfCheckout && kiosksCount > 0
          ? kioskQueues[Math.min(kiosksCount - 1, s.laneIdx)]?.length || 0
          : laneQueues[Math.min(lanesCount - 1, s.laneIdx)]?.length || 0;
      if (moveToward(s, pos.gx, pos.gy - 0.4 - Math.min(3, qLen) * 0.42, walkSpeed, safeDt)) {
        s.state = 'checkout';
        s.progress = 0;
        s.maxProgress = s.isSelfCheckout ? kioskScanSec : scanSec;
      }
    } else if (s.state === 'checkout') {
      const isSelf = s.isSelfCheckout && kiosksCount > 0;
      const idx = isSelf
        ? Math.min(kiosksCount - 1, s.laneIdx)
        : Math.min(lanesCount - 1, s.laneIdx);
      const q = isSelf ? kioskQueues[idx] : laneQueues[idx];
      const myPosInQueue = q.indexOf(s);
      const pos = isSelf ? getSelfCheckoutCoord(idx) : getCheckoutLaneCoord(idx);

      moveToward(s, pos.gx, pos.gy - 0.35 - Math.max(0, myPosInQueue) * 0.42, walkSpeed * 1.2, safeDt);

      if (myPosInQueue <= 0) {
        s.progress += safeDt;
        if (s.progress >= s.maxProgress) {
          const earned = Math.max(1, s.basketValue);
          world.visualEarnedWindow += earned;
          if (onCustomerServed) {
            onCustomerServed({ amount: earned, deptId: s.deptId, zone: s.zone });
          }
          addFloater(
            world,
            pos.gx,
            pos.gy - 0.65,
            `+$${formatMoney(earned)}`,
            s.isTourist ? '#D97706' : '#2E9E5B'
          );
          s.hasCart = false;
          s.state = 'to_car';
        }
      }
    } else if (s.state === 'to_car') {
      if (s.isTourist || s.carId < 0) {
        if (moveToward(s, 12.6, 12.8, walkSpeed * 1.15, safeDt)) {
          world.shoppers.splice(i, 1);
        }
        continue;
      }
      const myCar = world.cars.find((c) => c.id === s.carId);
      if (!myCar) {
        world.shoppers.splice(i, 1);
        continue;
      }
      if (moveToward(s, myCar.gx, myCar.gy, walkSpeed * 1.15, safeDt)) {
        myCar.state = 'leaving';
        myCar.slotIdx = -1;
        world.shoppers.splice(i, 1);
      }
    }
  }

  const targetDoor = nearDoor ? 1 : 0;
  world.doorOpenAmount += (targetDoor - world.doorOpenAmount) * Math.min(1, safeDt * 9);

  // -------------------------------------------------------------------------
  // 5. BÙ DOANH THU TOÁN HỌC KHI SIÊU THỊ LÊN CẤP LỚN (VƯỢT GIỚI HẠN 32 TÁC NHÂN)
  // -------------------------------------------------------------------------
  world.macroTimer += safeDt;
  if (world.macroTimer >= 2.0) {
    const expectedWindow =
      (estimateIncomePerMin(state, { isCoopShift, isVipBoost, activeBuffs }) / 60) *
      world.macroTimer;
    const shortfall = Math.floor(expectedWindow - world.visualEarnedWindow);
    if (shortfall > 0 && onPassiveCash) {
      onPassiveCash(shortfall);
    }
    world.macroTimer = 0;
    world.visualEarnedWindow = 0;
  }

  // -------------------------------------------------------------------------
  // 6. RÁC THẢI & NHÂN VIÊN LAO CÔNG (JANITORS)
  // -------------------------------------------------------------------------
  const lessTrashMult = 1 + (state.research?.janitorBot || 0) * 0.15;
  world.trashTimer -= safeDt;
  if (world.trashTimer <= 0 && world.trashes.length < 8) {
    world.trashTimer = (16 + Math.random() * 10) * lessTrashMult;
    const minGx = state.zones?.zone2 ? -5.8 : 0.8;
    const maxGx = state.zones?.zone3 ? 15.8 : 8.8;
    world.trashes.push({
      id: world.nextId++,
      gx: minGx + Math.random() * (maxGx - minGx),
      gy: 2.8 + Math.random() * 4.2,
      kind: Math.floor(Math.random() * 3)
    });
  }

  const janitorSpeed = 2.1 * (1 + (state.research?.janitorBot || 0) * 0.25);
  world.janitors.forEach((j) => {
    let target = world.trashes.find((t) => t.id === j.targetTrashId);
    if (!target && world.trashes.length > 0) {
      // Tìm vết rác gần nhất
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
            addFloater(world, j.gx, j.gy - 0.3, 'Sạch bóng!', '#3B82A6');
          }
          j.targetTrashId = null;
        }
      }
    } else {
      // Đi tuần nhẹ quanh sảnh
      const patrolX = 2.0 + ((j.id * 3) % 6);
      moveToward(j, patrolX, 6.2, janitorSpeed * 0.5, safeDt);
    }
  });

  const computedCleanliness = Math.max(20, 100 - world.trashes.length * 11);
  if (onCleanlinessChange) onCleanlinessChange(computedCleanliness);

  // -------------------------------------------------------------------------
  // 7. KẺ TRỘM VẶT & ĐỘI BẢO VỆ (THIEF & SECURITY GUARDS)
  // -------------------------------------------------------------------------
  if (!world.thief) {
    world.thiefTimer -= safeDt;
    if (world.thiefTimer <= 0) {
      world.thiefTimer = 62 + Math.random() * 28;
      const startDept = pickWeightedDept(unlockedDepts);
      world.thief = {
        id: world.nextId++,
        gx: startDept.gx,
        gy: startDept.gy + 0.6,
        speed: 1.45
      };
      if (onThiefAppear) onThiefAppear();
    }
  } else {
    const t = world.thief;
    const reachedDoor = moveToward(t, 4.8, 10.6, t.speed, safeDt);
    if (reachedDoor) {
      // Tên trộm tẩu thoát!
      addFloater(world, 4.8, 9.8, 'Trộm đã chạy thoát!', '#E85D75');
      world.thief = null;
    } else {
      // Kiểm tra Bảo vệ tự động chặn bắt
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
  // 8. XE TẢI GIAO HÀNG & DRONE GIAO NHANH
  // -------------------------------------------------------------------------
  const delSpeed = 0.012 * (1 + ((state.delivery?.speedLv || 1) - 1) * 0.14);
  if (world.deliveryDispatching) {
    world.deliveryVanX -= 4.5 * safeDt;
    if (world.deliveryVanX < -7.5) {
      world.deliveryDispatching = false;
      world.deliveryVanX = -2.6;
      world.deliveryProgress = 0;
    }
  } else {
    world.deliveryProgress = Math.min(1, world.deliveryProgress + delSpeed * safeDt);
  }

  // Drone Giao Nhanh bay chéo qua bầu trời mỗi ~75s (nhanh hơn khi nâng expressDrone)
  if (!world.drone) {
    world.droneTimer -= safeDt;
    if (world.droneTimer <= 0) {
      const droneCd = Math.max(38, 75 - (state.research?.expressDrone || 0) * 6);
      world.droneTimer = droneCd;
      world.drone = {
        id: world.nextId++,
        gx: -7.5,
        gy: 2.2,
        targetGx: 18.5,
        targetGy: 9.8
      };
      if (onDroneArrive) onDroneArrive();
    }
  } else {
    if (moveToward(world.drone, world.drone.targetGx, world.drone.targetGy, 1.55, safeDt)) {
      world.drone = null;
    }
  }

  // -------------------------------------------------------------------------
  // 9. ĐÁNH GIÁ VIÊN VIP (INSPECTOR — 20s sạch sẽ & không kẹt hàng -> Cúp 5 Sao!)
  // -------------------------------------------------------------------------
  if (!world.inspector) {
    world.inspectorTimer -= safeDt;
    if (world.inspectorTimer <= 0) {
      world.inspectorTimer = 145 + Math.random() * 35;
      world.inspector = {
        id: world.nextId++,
        gx: 4.8,
        gy: 9.2,
        timeLeft: 20,
        cleanFailSec: 0
      };
      if (onInspectorStart) onInspectorStart();
    }
  } else {
    const ins = world.inspector;
    moveToward(ins, 4.8, 5.8, 1.5, safeDt);
    ins.timeLeft -= safeDt;
    if (world.trashes.length > 4 || world.checkoutCongested) {
      ins.cleanFailSec += safeDt;
    }
    if (ins.timeLeft <= 0) {
      const passed = ins.cleanFailSec < 5;
      world.inspector = null;
      if (passed) {
        addFloater(world, 4.8, 5.2, 'Cúp 5 Sao! +30% Doanh thu 5p', '#D97706');
        if (onInspectorPass) onInspectorPass();
      } else {
        addFloater(world, 4.8, 5.2, 'Đánh giá viên chưa hài lòng!', '#E85D75');
        if (onInspectorFail) onInspectorFail();
      }
    }
  }

  // -------------------------------------------------------------------------
  // 10. XE LIMOUSINE VIP
  // -------------------------------------------------------------------------
  if (!world.vipActive) {
    world.vipTimer -= safeDt;
    if (world.vipTimer <= 0) {
      world.vipActive = true;
      const billboardBonus = (state.marketing?.billboard || 0) * 7;
      world.vipTimer = Math.max(95, 160 - billboardBonus);
      if (onVipArrive) onVipArrive();
    }
  }

  // -------------------------------------------------------------------------
  // 11. FLOATERS & DUST PUFFS
  // -------------------------------------------------------------------------
  for (let i = world.floaters.length - 1; i >= 0; i--) {
    const f = world.floaters[i];
    f.life -= safeDt;
    f.gy -= 0.7 * safeDt;
    if (f.life <= 0) world.floaters.splice(i, 1);
  }
  for (let i = world.dustPuffs.length - 1; i >= 0; i--) {
    const d = world.dustPuffs[i];
    d.life -= safeDt;
    if (d.life <= 0) world.dustPuffs.splice(i, 1);
  }
}
