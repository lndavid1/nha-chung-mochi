// Bộ sinh làn đường an toàn cho "Tôm Chạy Phố" — Hỗ trợ Daily Seed UTC+7 & Solvability Guard (Zero-GC Object Pool)
import { MOCHI_LETTERS } from './runnerConfig';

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
  ob.lane = opts.lane ?? 1; // 0: Trái, 1: Giữa, 2: Phải
  ob.z = opts.z ?? 1.05; // 1.0 = đường chân trời, 0.0 = vị trí Tôm
  ob.lengthZ = opts.lengthZ ?? 0.06;
  ob.hasRamp = Boolean(opts.hasRamp);
  ob.isTrain = Boolean(opts.isTrain);
  ob.speedFactor = opts.speedFactor ?? 1.0; // Tàu ngược chiều = 1.65x
  ob.rollDir = opts.rollDir ?? 0; // Bóng biển lăn chéo (-1 / +1)
  ob.laneFloat = ob.lane;
  ob.nearMissed = false;
  ob.smashed = false;
  ob.warnTimer = opts.warnTimer ?? 0;
  ob.color = opts.color || '#FF9B71';
  return ob;
}

export function spawnItem(pool, opts) {
  const it = acquirePoolSlot(pool);
  if (!it) return null;
  it.kind = opts.kind || 'fish'; // 'fish' | 'magnet' | 'spring_shoes' | 'jetpack' | 'double_score' | 'letter' | 'boss_throw'
  it.lane = opts.lane ?? 1;
  it.laneFloat = it.lane;
  it.z = opts.z ?? 1.05;
  it.y = opts.y ?? 0; // 0 = mặt đất, 1.4 = trên cao/nóc xe, 2.8 = tầng mây jetpack
  it.letter = opts.letter || '';
  it.collected = false;
  return it;
}

/**
 * Sinh 1 đợt chướng ngại vật + Cá Vàng + Vật phẩm có SOLVABILITY GUARD:
 * - Luôn đảm bảo >= 1 làn trong 3 làn (0, 1, 2) vượt qua được (trống / nhảy / lăn / có dốc)!
 * - Không bao giờ sinh 3 xe cao kín 3 làn cùng lúc.
 */
export function spawnTrackWave(w, rng, zoneIdx, isDaily, dailyPreviewEarly = false) {
  // Chọn 1 làn chắc chắn thông thoáng hoặc vượt được dễ dàng (Solvability Guard)
  const safeLane = Math.floor(rng() * 3);
  const blockedLanes = [0, 1, 2].filter((l) => l !== safeLane);

  // Số làn đặt chướng ngại vật: 1 hoặc 2 làn (khu cao hơn tăng mật độ)
  const obstacleCount =
    zoneIdx === 0 && w.distance < 180 ? 1 : rng() < 0.52 + zoneIdx * 0.08 ? 2 : 1;

  for (let i = 0; i < obstacleCount; i++) {
    const lane = blockedLanes[i];
    const roll = rng();

    if (zoneIdx >= 2 && roll < 0.28) {
      // Tàu Điện 2D lao ngược chiều (Zone 3+: Tokyo, Biển Đảo, Cầu Vượt) — có cảnh báo đèn pha 1.2s!
      const withRamp = rng() < 0.35;
      spawnObstacle(w.obstacles, {
        kind: 'tall_truck',
        lane,
        z: 1.32,
        lengthZ: 0.22,
        isTrain: true,
        hasRamp: withRamp,
        speedFactor: 1.55,
        warnTimer: 1.2,
        color: '#38BDF8'
      });
      if (withRamp) {
        for (let c = 0; c < 4; c++) {
          spawnItem(w.items, { kind: 'fish', lane, z: 1.26 + c * 0.045, y: 1.35 });
        }
      }
    } else if (zoneIdx >= 3 && roll < 0.44) {
      // Bóng Biển Khổng Lồ lăn chéo từ khu Biển Đảo trở đi
      spawnObstacle(w.obstacles, {
        kind: 'rolling_ball',
        lane,
        z: 1.08,
        lengthZ: 0.07,
        rollDir: lane === 0 ? 1 : lane === 2 ? -1 : rng() < 0.5 ? 1 : -1,
        color: '#F472B6'
      });
    } else if (roll < 0.6) {
      // Xe Tải (có dốc lên nóc ăn chuỗi Cá Vàng!)
      const withRamp = rng() < 0.48;
      spawnObstacle(w.obstacles, {
        kind: 'tall_truck',
        lane,
        z: 1.08,
        lengthZ: 0.17,
        hasRamp: withRamp,
        color: ['#FF9B71', '#60A5FA', '#FBBF24'][Math.floor(rng() * 3)]
      });
      if (withRamp) {
        for (let c = 0; c < 4; c++) {
          spawnItem(w.items, { kind: 'fish', lane, z: 1.04 + c * 0.04, y: 1.35 });
        }
      }
    } else if (roll < 0.74) {
      // Thùng Gỗ Siêu Thị (Lăn hoặc Cưỡi Ván húc vỡ +40đ!)
      spawnObstacle(w.obstacles, {
        kind: 'crate_stack',
        lane,
        z: 1.05,
        lengthZ: 0.06,
        color: '#D97706'
      });
    } else if (roll < 0.87) {
      // Biển Báo Treo Thấp (Lăn chui gầm!)
      spawnObstacle(w.obstacles, {
        kind: 'high_sign',
        lane,
        z: 1.05,
        lengthZ: 0.05,
        color: '#FB7185'
      });
    } else if (roll < 0.95) {
      // Rào Chắn Thấp (Nhảy qua!)
      spawnObstacle(w.obstacles, {
        kind: 'low_barrier',
        lane,
        z: 1.05,
        lengthZ: 0.05,
        color: '#F59E0B'
      });
    } else {
      // Vũng Dầu Loang / Nước Mưa (trượt loạng choạng 0.9s)
      spawnObstacle(w.obstacles, {
        kind: 'oil_puddle',
        lane,
        z: 1.05,
        lengthZ: 0.08,
        color: '#334155'
      });
    }
  }

  // Rải chuỗi 4 Cá Vàng trên làn an toàn (hoặc hình vòng cung nhảy nếu có rào thấp)
  const coinCount = 4;
  for (let c = 0; c < coinCount; c++) {
    spawnItem(w.items, {
      kind: 'fish',
      lane: safeLane,
      z: 1.02 + c * 0.042,
      y: 0.05
    });
  }

  // Sinh vật phẩm nâng cấp (Nam châm, Giày lò xo, Balo phản lực, x2 Điểm) ~14% mỗi wave
  if (rng() < 0.14 && w.distance > 90) {
    const powerKinds = ['magnet', 'spring_shoes', 'jetpack', 'double_score'];
    const pk = powerKinds[Math.floor(rng() * powerKinds.length)];
    spawnItem(w.items, {
      kind: pk,
      lane: safeLane,
      z: 1.22,
      y: 0.22
    });
  }

  // Trong lúc Đuổi Bắt Boss Trộm Gấu Trúc: sinh vật phẩm ném Boss (Quả Banh Len / Cá Khô)
  if (w.boss.active && rng() < 0.45) {
    const throwLane = Math.floor(rng() * 3);
    spawnItem(w.items, {
      kind: 'boss_throw',
      lane: throwLane,
      z: 1.14,
      y: 0.25
    });
  }

  // Chế độ Đề Thi Ngày: sinh tuần tự 5 chữ M-O-C-H-I chưa nhặt được
  if (isDaily && w.nextLetterIdx < MOCHI_LETTERS.length) {
    const milestones = dailyPreviewEarly
      ? [60, 120, 185, 250, 320]
      : [150, 460, 820, 1180, 1520];
    const needDist = milestones[w.nextLetterIdx] || 1500;
    if (w.distance >= needDist) {
      const ch = MOCHI_LETTERS[w.nextLetterIdx];
      w.nextLetterIdx += 1;
      spawnItem(w.items, {
        kind: 'letter',
        lane: safeLane,
        z: 1.16,
        y: 0.45,
        letter: ch
      });
    }
  }
}
