import {
  getChapterForLevel,
  getLevelDifficulty,
  createSeededRng
} from './grillChapters';

function shuffleWithRng(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

let uidCounter = 1;
export function nextSkewerId(prefix = 'sk') {
  uidCounter += 1;
  return `${prefix}_${Date.now()}_${uidCounter}`;
}

export function isTripleMatch(slots) {
  if (!Array.isArray(slots) || slots.length < 3) return false;
  const [a, b, c] = slots;
  if (!a || !b || !c) return false;
  if (a.mystery || b.mystery || c.mystery) return false;
  return a.type === b.type && b.type === c.type;
}

export function hasThreeSameType(slots) {
  if (!Array.isArray(slots) || slots.length < 3) return false;
  const [a, b, c] = slots;
  if (!a || !b || !c) return false;
  return a.type === b.type && b.type === c.type;
}

export function isGrillLocked(grill) {
  if (!grill) return true;
  return (grill.ice || 0) > 0 || (grill.chain || 0) > 0 || Boolean(grill.lidTarget);
}

export function countRemainingByType(grills) {
  const counts = {};
  (grills || []).forEach((g) => {
    if (!g.active) return;
    (g.slots || []).forEach((s) => {
      if (s && s.type) counts[s.type] = (counts[s.type] || 0) + 1;
    });
    (g.queue || []).forEach((layer) => {
      (layer || []).forEach((s) => {
        if (s && s.type) counts[s.type] = (counts[s.type] || 0) + 1;
      });
    });
  });
  return counts;
}

export function pickNextOrderType(grills, activeOrders = []) {
  const remaining = countRemainingByType(grills);
  const committedCounts = {};
  const existingTypes = new Set();
  (activeOrders || []).forEach((ord) => {
    if (ord && ord.type) {
      committedCounts[ord.type] = (committedCounts[ord.type] || 0) + 3;
      existingTypes.add(ord.type);
    }
  });

  const eligibleTypes = Object.keys(remaining).filter((type) => {
    const freeCount = remaining[type] - (committedCounts[type] || 0);
    return freeCount >= 3;
  });

  if (eligibleTypes.length === 0) return null;

  const nonDuplicateTypes = eligibleTypes.filter((t) => !existingTypes.has(t));
  const candidatePool = nonDuplicateTypes.length > 0 ? nonDuplicateTypes : eligibleTypes;

  const visibleScore = {};
  candidatePool.forEach((t) => {
    visibleScore[t] = 0;
  });

  (grills || []).forEach((g) => {
    if (!g.active || isGrillLocked(g)) return;
    (g.slots || []).forEach((s) => {
      if (s && !s.mystery && visibleScore[s.type] !== undefined) {
        visibleScore[s.type] += 3;
      }
    });
  });

  const sorted = [...candidatePool].sort(
    (a, b) =>
      visibleScore[b] + Math.random() * 1.4 - (visibleScore[a] + Math.random() * 1.4)
  );
  return sorted[0] || null;
}

function eliminatePreMatches(grills) {
  const activeGrills = grills.filter((g) => g.active);

  const getAllContainers = () => {
    const list = [];
    activeGrills.forEach((g) => {
      list.push(g.slots);
      g.queue.forEach((layer) => list.push(layer));
    });
    return list;
  };

  for (let pass = 0; pass < 45; pass++) {
    const containers = getAllContainers();
    let foundBad = false;

    for (let i = 0; i < containers.length; i++) {
      const box = containers[i];
      if (!hasThreeSameType(box)) continue;
      foundBad = true;
      const badType = box[0].type;

      let swapped = false;
      for (let j = 0; j < containers.length && !swapped; j++) {
        if (i === j) continue;
        const other = containers[j];
        for (let slotIdx = 0; slotIdx < other.length; slotIdx++) {
          const cand = other[slotIdx];
          if (!cand || cand.type === badType) continue;

          const origA = box[2];
          box[2] = cand;
          other[slotIdx] = origA;

          if (!hasThreeSameType(box) && !hasThreeSameType(other)) {
            swapped = true;
            break;
          }
          other[slotIdx] = cand;
          box[2] = origA;
        }
      }
    }

    if (!foundBad) break;
  }
}

// Bộ Kiểm Chứng Giải Được (Solvability Guard):
// Đảm bảo ngay nước đầu trên các bếp mở (không bị khóa & không bọc giấy bạc) có >= 1 loại xiên xuất hiện đủ >= 3 cái!
function ensureValidOpeningMove(grills) {
  const openGrills = grills.filter((g) => g.active && !isGrillLocked(g));
  const openCounts = {};
  openGrills.forEach((g) => {
    g.slots.forEach((s) => {
      if (s && !s.mystery) {
        openCounts[s.type] = (openCounts[s.type] || 0) + 1;
      }
    });
  });

  if (Object.values(openCounts).some((c) => c >= 3)) return;

  // Tìm loại có nhiều bản sao nhất đang lộ diện (2 cái -> kéo thêm 1 cái từ queue lên!)
  const sortedTypes = Object.entries(openCounts).sort((a, b) => b[1] - a[1]);
  const targetType = sortedTypes[0]?.[0];
  if (!targetType) return;

  let needed = 3 - (openCounts[targetType] || 0);
  if (needed <= 0) return;

  for (let gi = 0; gi < grills.length && needed > 0; gi++) {
    const g = grills[gi];
    for (let qi = 0; qi < g.queue.length && needed > 0; qi++) {
      const layer = g.queue[qi];
      for (let si = 0; si < layer.length && needed > 0; si++) {
        if (layer[si] && layer[si].type === targetType) {
          // Tìm 1 slot đang có xiên khác targetType trên 1 bếp mở để hoán đổi (không gây pre-match)
          let didSwap = false;
          for (let ogIdx = 0; ogIdx < openGrills.length && !didSwap; ogIdx++) {
            const og = openGrills[ogIdx];
            for (let os = 0; os < 3; os++) {
              const cur = og.slots[os];
              if (!cur || cur.mystery || cur.type === targetType) continue;
              const origTop = cur;
              og.slots[os] = layer[si];
              layer[si] = origTop;
              if (!hasThreeSameType(og.slots) && !hasThreeSameType(layer)) {
                og.slots[os].mystery = false;
                needed -= 1;
                didSwap = true;
                break;
              }
              // rollback
              layer[si] = og.slots[os];
              og.slots[os] = origTop;
            }
          }
        }
      }
    }
  }
}

/**
 * Bộ sinh màn chơi Bếp Nướng Mochi 100 Màn (5 Phố Nướng • Deterministic Seed • Solvability Guard)
 */
export function generateGrillLevel(level = 1) {
  const safeLevel = Math.max(1, Math.min(100, Number(level) || 1));
  const chapter = getChapterForLevel(safeLevel);
  const difficulty = getLevelDifficulty(safeLevel); // 'normal' | 'hard' | 'boss'
  const rng = createSeededRng(safeLevel * 2654435761 + 1013904223);

  const posInChapter = (safeLevel - 1) % 20; // 0..19
  const baseTypes = Math.round(
    chapter.minTypes + (posInChapter / 19) * (chapter.maxTypes - chapter.minTypes)
  );
  const typeCount = Math.min(
    chapter.unlockedPool.length,
    baseTypes + (difficulty === 'hard' ? 2 : difficulty === 'boss' ? 2 : 0)
  );
  const chosenTypes = shuffleWithRng(chapter.unlockedPool, rng).slice(0, typeCount);

  // Tổng số bộ 3 tăng dần theo chương & độ khó (Màn 1: 9 bộ -> Màn Boss 10: 18 bộ -> Phố 5: 30 bộ)
  const chapterBaseTriplets = 9 + (chapter.id - 1) * 4 + Math.floor(posInChapter * 0.45);
  const totalTriplets =
    safeLevel === 1
      ? 9
      : Math.min(
          32,
          Math.max(
            typeCount,
            chapterBaseTriplets + (difficulty === 'hard' ? 3 : difficulty === 'boss' ? 5 : 0)
          )
        );

  const pool = [];
  chosenTypes.forEach((t) => pool.push(t, t, t));
  let remainingTriplets = totalTriplets - chosenTypes.length;
  while (remainingTriplets > 0) {
    const pick = chosenTypes[Math.floor(rng() * chosenTypes.length)];
    pool.push(pick, pick, pick);
    remainingTriplets -= 1;
  }
  const shuffledPool = shuffleWithRng(pool, rng);

  const activeGrillCount = safeLevel === 1 ? 9 : 12;
  const grills = Array.from({ length: activeGrillCount }, (_, idx) => ({
    id: idx,
    active: true,
    slots: [null, null, null],
    queue: [],
    ice: 0,
    chain: 0,
    lidTarget: null
  }));

  // Chướng ngại vật dày hơn rõ rệt trên Màn Khó & Màn Boss!
  const lockedGrillSet = new Set();
  if (safeLevel >= 2) {
    const iceCount =
      difficulty === 'boss' ? 3 : difficulty === 'hard' ? 2 : Math.min(2, Math.floor(safeLevel / 2));
    for (let k = 0; k < iceCount; k++) {
      const idx = 7 + k;
      if (grills[idx]) {
        grills[idx].ice = difficulty === 'boss' ? (chapter.id >= 3 ? 3 : 2) : 2;
        lockedGrillSet.add(idx);
      }
    }
    if (grills[10]) {
      grills[10].chain = difficulty === 'boss' ? 5 : difficulty === 'hard' ? 4 : safeLevel >= 4 ? 4 : 3;
      lockedGrillSet.add(10);
    }
    if (safeLevel >= 3 && grills[11]) {
      lockedGrillSet.add(11);
    }
  }

  // Kiểm soát chặt số Ô TRỐNG khởi đầu trên các bếp đang mở:
  // - Màn 1-4: 5-6 ô trống (thoáng làm quen)
  // - Màn Thường 5+: 4-5 ô trống
  // - Màn Khó (5, 15, 25...): ĐÚNG 3 ô trống
  // - Màn Boss (10, 20, 30...): 2 hoặc 3 ô trống!
  const openGrillIds = grills.filter((g) => !lockedGrillSet.has(g.id)).map((g) => g.id);
  const targetEmptySlots =
    safeLevel <= 4
      ? 6
      : difficulty === 'boss'
      ? chapter.id >= 3
        ? 2
        : 3
      : difficulty === 'hard'
      ? 3
      : 4;

  // Tổng số slot tối đa trên các bếp mở = openGrillIds.length * 3
  const openTopTarget = Math.max(
    openGrillIds.length,
    openGrillIds.length * 3 - targetEmptySlots
  );

  // Phân bổ số xiên cho từng bếp mở (tránh nhồi 3 xiên ở mọi bếp -> ưu tiên 2-3 xiên vừa đủ chừa đúng targetEmptySlots)
  const openCountsPlan = openGrillIds.map(() => 3);
  let emptyToCarve = openGrillIds.length * 3 - openTopTarget;
  let carveIdx = openGrillIds.length - 1;
  while (emptyToCarve > 0 && openGrillIds.length > 0) {
    if (openCountsPlan[carveIdx] > 1) {
      openCountsPlan[carveIdx] -= 1;
      emptyToCarve -= 1;
    }
    carveIdx = (carveIdx - 1 + openGrillIds.length) % openGrillIds.length;
  }

  let cursor = 0;
  let openPlanCursor = 0;
  for (let i = 0; i < activeGrillCount && cursor < shuffledPool.length; i++) {
    const isLocked = lockedGrillSet.has(i);
    const countForTop = isLocked ? 3 : openCountsPlan[openPlanCursor++] ?? 2;
    for (let s = 0; s < countForTop && cursor < shuffledPool.length; s++) {
      grills[i].slots[s] = {
        id: nextSkewerId('top'),
        type: shuffledPool[cursor++],
        mystery: false,
        timer: null
      };
    }
  }

  // Chia phần còn lại vào Khay Xem Trước (queue)
  let grillCursor = 0;
  while (cursor < shuffledPool.length) {
    const remaining = shuffledPool.length - cursor;
    const layerSize = remaining >= 3 ? (remaining === 4 ? 2 : 3) : remaining;
    const layer = [];
    for (let s = 0; s < layerSize && cursor < shuffledPool.length; s++) {
      layer.push({
        id: nextSkewerId('q'),
        type: shuffledPool[cursor++],
        mystery: false,
        timer: null
      });
    }
    grills[grillCursor].queue.push(layer);
    grillCursor = (grillCursor + 1) % activeGrillCount;
  }

  // Cấm 100% Pre-Match
  eliminatePreMatches(grills);

  // Gắn chướng ngại vật an toàn (lidTarget, mystery ?, timer)
  const openGrills = grills.filter((g) => !lockedGrillSet.has(g.id));
  if (safeLevel === 1) {
    const mg = openGrills.find((g) => g.slots.filter(Boolean).length >= 2);
    if (mg && mg.slots[1]) mg.slots[1].mystery = true;
  } else {
    if (safeLevel >= 3 && grills[11]) {
      const openTypeCounts = {};
      grills.forEach((g) => {
        if (g.id === 11 || g.ice > 0 || g.chain > 0) return;
        g.slots.forEach((s) => {
          if (s) openTypeCounts[s.type] = (openTypeCounts[s.type] || 0) + 1;
        });
        g.queue.forEach((layer) =>
          layer.forEach((s) => {
            if (s) openTypeCounts[s.type] = (openTypeCounts[s.type] || 0) + 1;
          })
        );
      });
      const safeLidCandidates = Object.keys(openTypeCounts).filter((t) => openTypeCounts[t] >= 3);
      if (safeLidCandidates.length > 0) {
        grills[11].lidTarget = safeLidCandidates[Math.floor(rng() * safeLidCandidates.length)];
      }
    }

    const mysteryCandidates = openGrills.filter((g) => g.slots.filter(Boolean).length >= 2);
    const mysteryCount = Math.min(
      difficulty === 'boss' ? 4 : difficulty === 'hard' ? 3 : 2,
      mysteryCandidates.length
    );
    for (let m = 0; m < mysteryCount; m++) {
      const targetGrill = mysteryCandidates[m];
      if (targetGrill?.slots[1]) targetGrill.slots[1].mystery = true;
    }

    const timerCount = Math.min(difficulty === 'boss' ? 3 : 2, openGrills.length);
    for (let t = 0; t < timerCount; t++) {
      const targetGrill = openGrills[(t + 2) % openGrills.length];
      if (targetGrill?.slots[0] && !targetGrill.slots[0].mystery) {
        targetGrill.slots[0].timer = difficulty === 'boss' ? 10 : 12;
      }
    }
  }

  // Solvability Guard: đảm bảo nước đầu luôn có >= 1 bộ 3 giải được không cần Booster!
  ensureValidOpeningMove(grills);

  // Đồng hồ đếm ngược (Màn 1-4: null / không giới hạn; Màn 5+: 130s -> 95s)
  const timeLimitSec =
    safeLevel <= 4
      ? null
      : difficulty === 'boss'
      ? Math.max(95, 118 - (chapter.id - 1) * 4)
      : difficulty === 'hard'
      ? Math.max(95, 115 - (chapter.id - 1) * 4)
      : Math.max(100, 130 - (chapter.id - 1) * 5 - Math.floor(posInChapter * 0.6));

  // Giới hạn lượt kéo (chỉ áp dụng trên Màn Boss: totalSets * 3.1 + 5)
  const maxMoves = difficulty === 'boss' ? Math.ceil(totalTriplets * 3.1 + 5) : null;

  // Giới hạn Booster tối đa trên Màn Boss = 2 lần!
  const maxBoostersPerRun = difficulty === 'boss' ? 2 : null;

  const orders = [];
  for (let i = 0; i < 4; i++) {
    const nextType = pickNextOrderType(grills, orders);
    if (nextType) {
      orders.push({ id: nextSkewerId('ord'), type: nextType });
    } else {
      orders.push(null);
    }
  }

  return {
    level: safeLevel,
    chapterId: chapter.id,
    chapter,
    difficulty,
    timeLimitSec,
    timeLeftSec: timeLimitSec,
    maxMoves,
    movesLeft: maxMoves,
    maxBoostersPerRun,
    boostersUsedThisRun: 0,
    revivedOnce: false,
    totalOrders: totalTriplets,
    completedOrders: 0,
    grills,
    orders
  };
}
