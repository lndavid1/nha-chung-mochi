// Bộ sinh làn đường an toàn cho "Tôm Chạy Phố" — Cấm sinh xu xuyên xe kín • Đa dạng chướng ngại • Chuẩn thứ tự M-O-C-H-I (Zero-GC Object Pool)
import { MOCHI_LETTERS } from './runnerConfig';
import { TRUCK_ROOF_Y } from './runnerRenderer2D';

// Mulberry32 PRNG xác định từ chuỗi seed (Daily Seed YYYY-MM-DD -> 2 người chạy đúng 1 cung đường!)
export function createSeededRunnerRng(seedStr = 'default') {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Mượn 1 slot trống trong Object Pool mảng cố định (0 allocation trong vòng lặp 60fps!)
export function acquirePoolSlot(pool) {
  for (let i = 0; i < pool.length; i++) {
    if (!pool[i].active) {
      pool[i].active = true;
      return pool[i];
    }
  }
  return null;
}

export function spawnObstacle(pool, opts) {
  const ob = acquirePoolSlot(pool);
  if (!ob) return null;
  ob.kind = opts.kind || 'low_barrier';
  ob.lane = opts.lane ?? 1;
  ob.z = opts.z ?? 1.05;
  ob.lengthZ = opts.lengthZ ?? 0.06;
  ob.hasRamp = Boolean(opts.hasRamp);
  ob.rampLen = ob.hasRamp ? (opts.rampLen ?? 0.14) : 0;
  ob.isTrain = Boolean(opts.isTrain);
  ob.speedFactor = opts.speedFactor ?? 1.0;
  ob.rollDir = opts.rollDir ?? 0;
  ob.laneFloat = ob.lane;
  ob.nearMissAwarded = false;
  ob.smashed = false;
  ob.warnTimer = opts.warnTimer ?? 0;
  ob.color = opts.color || '#FF9B71';
  return ob;
}

export function spawnItem(pool, opts) {
  const it = acquirePoolSlot(pool);
  if (!it) return null;
  it.kind = opts.kind || 'fish';
  it.lane = opts.lane ?? 1;
  it.laneFloat = it.lane;
  it.z = opts.z ?? 1.05;
  it.y = opts.y ?? 0;
  it.letter = opts.letter || '';
  it.collected = false;
  return it;
}

// Kiểm tra 1 tọa độ (lane, z) có bị che bởi xe kín / thùng gỗ hay không (cấm sinh xu xuyên đầu xe!)
export function isBlockedBySolidObstacle(obstacles, lane, z) {
  for (let i = 0; i < obstacles.length; i++) {
    const ob = obstacles[i];
    if (!ob.active) continue;
    if (ob.lane !== lane && Math.abs(ob.laneFloat - lane) > 0.55) continue;
    if (ob.kind === 'tall_truck') {
      const zMin = ob.z - (ob.hasRamp ? 0.14 : 0.07);
      const zMax = ob.z + ob.lengthZ + 0.07;
      if (z >= zMin && z <= zMax) return true;
    } else if (ob.kind === 'crate_stack' || ob.kind === 'high_sign' || ob.kind === 'low_barrier') {
      if (z >= ob.z - 0.06 && z <= ob.z + ob.lengthZ + 0.06) return true;
    }
  }
  return false;
}

function findSafeCoinLane(obstacles, preferredLane, zStart, zEnd) {
  const order = [preferredLane, (preferredLane + 1) % 3, (preferredLane + 2) % 3];
  for (let o = 0; o < order.length; o++) {
    const lane = order[o];
    let ok = true;
    for (let s = 0; s <= 3; s++) {
      const zCheck = zStart + ((zEnd - zStart) * s) / 3;
      if (isBlockedBySolidObstacle(obstacles, lane, zCheck)) {
        ok = false;
        break;
      }
    }
    if (ok) return lane;
  }
  return -1;
}

function hasActiveLetterOnTrack(items) {
  for (let i = 0; i < items.length; i++) {
    if (items[i].active && !items[i].collected && items[i].kind === 'letter') return true;
  }
  return false;
}

/**
 * Sinh 1 đợt chướng ngại vật + Cá Vàng + Vật phẩm có SOLVABILITY GUARD & COIN-IN-TRUCK GUARD:
 * - Cân bằng tỉ lệ: xe có dốc (~20%), tăng mạnh Rào chắn gỗ, Biển báo lăn gầm, Thùng gỗ húc vỡ, xe tải/tàu kín xen kẽ.
 * - Xu KHÔNG BAO GIỜ xuyên vào xe kín; xe có dốc đặt xu chạy theo đường nghiêng dốc lên thẳng mặt nóc;
 *   rào thấp uốn xu theo vòng cung nhảy (parabola arc).
 * - Đề Thi Ngày: sinh tuần tự chính xác từng chữ chưa nhặt từ trái sang phải (M -> O -> C -> H -> I).
 */
export function spawnTrackWave(w, rng, zoneIdx, isDaily, dailyPreviewEarly = false) {
  const safeLane = Math.floor(rng() * 3);
  const blockedLanes = [0, 1, 2].filter((l) => l !== safeLane);

  const obstacleCount =
    zoneIdx === 0 && w.distance < 150 ? 1 : rng() < 0.54 + zoneIdx * 0.07 ? 2 : 1;

  let lowBarrierLane = -1;
  let lowBarrierZ = 1.05;
  let rampedTruckSpawned = false;

  for (let i = 0; i < obstacleCount; i++) {
    const lane = blockedLanes[i];
    const roll = rng();

    if (zoneIdx >= 2 && roll < 0.19) {
      // Tàu Điện 2D lao ngược chiều (Zone 3+)
      const withRamp = !rampedTruckSpawned && rng() < 0.25;
      if (withRamp) rampedTruckSpawned = true;
      const zStart = 1.24;
      const lenZ = 0.22;
      spawnObstacle(w.obstacles, {
        kind: 'tall_truck',
        lane,
        z: zStart,
        lengthZ: lenZ,
        isTrain: true,
        hasRamp: withRamp,
        rampLen: withRamp ? 0.14 : 0,
        speedFactor: 1.48,
        warnTimer: 1.2,
        color: '#38BDF8'
      });
      if (withRamp) {
        // Xu leo theo dốc nghiêng rồi nằm gọn trên mặt nóc tàu!
        spawnItem(w.items, { kind: 'fish', lane, z: zStart - 0.10, y: 0.36 });
        spawnItem(w.items, { kind: 'fish', lane, z: zStart - 0.045, y: 0.88 });
        for (let c = 0; c < 3; c++) {
          spawnItem(w.items, { kind: 'fish', lane, z: zStart + 0.035 + c * 0.055, y: TRUCK_ROOF_Y + 0.08 });
        }
      }
    } else if (zoneIdx >= 3 && roll < 0.31) {
      // Bóng Biển lăn chéo (Zone 4+)
      spawnObstacle(w.obstacles, {
        kind: 'rolling_ball',
        lane,
        z: 1.08,
        lengthZ: 0.07,
        rollDir: lane === 0 ? 1 : lane === 2 ? -1 : rng() < 0.5 ? 1 : -1,
        color: '#F472B6'
      });
    } else if (roll < 0.42) {
      // Xe Tải / Xe Buýt 2.5D (~20% có dốc lên nóc, còn lại xe kín xen kẽ)
      const withRamp = !rampedTruckSpawned && rng() < 0.48;
      if (withRamp) rampedTruckSpawned = true;
      const zStart = 1.08;
      const lenZ = 0.19;
      spawnObstacle(w.obstacles, {
        kind: 'tall_truck',
        lane,
        z: zStart,
        lengthZ: lenZ,
        hasRamp: withRamp,
        rampLen: withRamp ? 0.14 : 0,
        color: ['#FF9B71', '#60A5FA', '#34D399'][Math.floor(rng() * 3)]
      });
      if (withRamp) {
        // Dẫn dãy xu chạy theo đường nghiêng dốc rồi nằm trên mặt nóc xe!
        spawnItem(w.items, { kind: 'fish', lane, z: zStart - 0.10, y: 0.36 });
        spawnItem(w.items, { kind: 'fish', lane, z: zStart - 0.045, y: 0.88 });
        for (let c = 0; c < 3; c++) {
          spawnItem(w.items, { kind: 'fish', lane, z: zStart + 0.035 + c * 0.05, y: TRUCK_ROOF_Y + 0.08 });
        }
      }
    } else if (roll < 0.62) {
      // Rào Chắn Gỗ Đỏ-Trắng (Nhảy qua!)
      spawnObstacle(w.obstacles, {
        kind: 'low_barrier',
        lane,
        z: 1.05,
        lengthZ: 0.05,
        color: '#EF4444'
      });
      lowBarrierLane = lane;
      lowBarrierZ = 1.05;
    } else if (roll < 0.80) {
      // Biển Báo Cổng Vòm Treo Cao (Lăn chui gầm!)
      spawnObstacle(w.obstacles, {
        kind: 'high_sign',
        lane,
        z: 1.05,
        lengthZ: 0.05,
        color: '#FB7185'
      });
    } else if (roll < 0.94) {
      // Thùng Gỗ Siêu Thị (Lăn hoặc Ván húc vỡ +40đ!)
      spawnObstacle(w.obstacles, {
        kind: 'crate_stack',
        lane,
        z: 1.05,
        lengthZ: 0.06,
        color: '#D97706'
      });
    } else {
      // Vũng Dầu Loang (trượt loạng choạng 0.9s)
      spawnObstacle(w.obstacles, {
        kind: 'oil_puddle',
        lane,
        z: 1.05,
        lengthZ: 0.08,
        color: '#334155'
      });
    }
  }

  // Rải chuỗi Cá Vàng AN TOÀN TUYỆT ĐỐI (không bao giờ xuyên qua xe kín!)
  if (lowBarrierLane >= 0 && rng() < 0.45) {
    // Uốn dãy 5 xu thành vòng cung nhảy (parabola arc) vượt qua đỉnh rào thấp!
    const arcY = [0.16, 0.72, 1.05, 0.72, 0.16];
    for (let c = 0; c < 5; c++) {
      const cz = lowBarrierZ - 0.08 + c * 0.04;
      if (!isBlockedBySolidObstacle(w.obstacles, lowBarrierLane, cz) || c === 2) {
        spawnItem(w.items, {
          kind: 'fish',
          lane: lowBarrierLane,
          z: cz,
          y: arcY[c]
        });
      }
    }
  } else {
    const coinLane = findSafeCoinLane(w.obstacles, safeLane, 1.0, 1.18);
    if (coinLane >= 0) {
      for (let c = 0; c < 4; c++) {
        const cz = 1.01 + c * 0.044;
        if (!isBlockedBySolidObstacle(w.obstacles, coinLane, cz)) {
          spawnItem(w.items, {
            kind: 'fish',
            lane: coinLane,
            z: cz,
            y: 0.06
          });
        }
      }
    }
  }

  // Sinh vật phẩm nâng cấp (Nam châm, Giày lò xo, Balo phản lực, x2 Điểm) ~14% mỗi wave ở làn trống
  if (rng() < 0.14 && w.distance > 90) {
    const pLane = findSafeCoinLane(w.obstacles, safeLane, 1.16, 1.24);
    if (pLane >= 0) {
      const powerKinds = ['magnet', 'spring_shoes', 'jetpack', 'double_score'];
      const pk = powerKinds[Math.floor(rng() * powerKinds.length)];
      spawnItem(w.items, {
        kind: pk,
        lane: pLane,
        z: 1.21,
        y: 0.24
      });
    }
  }

  // Boss Trộm Gấu Trúc: sinh vật phẩm phản công ở làn an toàn
  if (w.boss.active && rng() < 0.46) {
    const tLane = findSafeCoinLane(w.obstacles, safeLane, 1.08, 1.18);
    if (tLane >= 0) {
      spawnItem(w.items, {
        kind: 'boss_throw',
        lane: tLane,
        z: 1.14,
        y: 0.26
      });
    }
  }

  // ĐỀ THI NGÀY: Sinh tuần tự CHÍNH XÁC từng chữ chưa nhặt từ trái sang phải (M -> O -> C -> H -> I)
  if (isDaily && !hasActiveLetterOnTrack(w.items)) {
    // Tìm chữ cái đầu tiên trong M-O-C-H-I chưa có trong lettersRun
    let targetLetter = '';
    for (let idx = 0; idx < MOCHI_LETTERS.length; idx++) {
      if (!w.lettersRun.includes(MOCHI_LETTERS[idx])) {
        targetLetter = MOCHI_LETTERS[idx];
        break;
      }
    }
    if (targetLetter) {
      const stepDist = dailyPreviewEarly ? 115 : 220;
      if (w.distance >= (w.nextLetterDist || (dailyPreviewEarly ? 45 : 150))) {
        const lLane = findSafeCoinLane(w.obstacles, safeLane, 1.10, 1.22);
        if (lLane >= 0) {
          w.nextLetterDist = w.distance + stepDist;
          spawnItem(w.items, {
            kind: 'letter',
            lane: lLane,
            z: 1.16,
            y: 0.35,
            letter: targetLetter
          });
        }
      }
    }
  }
}
