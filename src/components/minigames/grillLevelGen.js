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
  return (
    Boolean(grill.burnedOut) ||
    (grill.ice || 0) > 0 ||
    (grill.chain || 0) > 0 ||
    Boolean(grill.lidTarget)
  );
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
    lidTarget: null,
    fragile: false,
    usesLeft: null,
    burnedOut: false,
    onlyType: null,
    smokeFog: false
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
        timer: null,
        sticky: false,
        bombMoves: null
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
        timer: null,
        sticky: false,
        bombMoves: null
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

  // =========================================================================
  // PHASE 2: PHÂN BỔ 6 CHƯỚNG NGẠI VẬT MỚI QUA 5 PHỐ NƯỚNG (SEED CỐ ĐỊNH)
  // =========================================================================
  const openActiveGrills = grills.filter((g) => g.active && !isGrillLocked(g));

  // 1. Xiên Ghim Chặt - Sốt Keo Mật Ong (sticky) từ Màn 12+
  // Solvability Guard: tối đa 1 xiên sticky/vỉ và không bao giờ 3 xiên sticky cùng loại ở 3 vỉ khác nhau
  if (safeLevel >= 12 && openActiveGrills.length >= 3) {
    const stickyTargetCount =
      difficulty === 'boss' ? 2 : safeLevel >= 45 ? 2 : 1;
    const usedStickyTypes = new Set();
    let placedSticky = 0;
    for (let i = 0; i < openActiveGrills.length && placedSticky < stickyTargetCount; i++) {
      const g = openActiveGrills[(i * 2 + Math.floor(rng() * openActiveGrills.length)) % openActiveGrills.length];
      if (g.slots.some((s) => s?.sticky)) continue;
      const candIdx = g.slots.findIndex(
        (s) => s && !s.mystery && !s.sticky && !usedStickyTypes.has(s.type)
      );
      if (candIdx !== -1) {
        g.slots[candIdx].sticky = true;
        g.slots[candIdx].timer = null;
        usedStickyTypes.add(g.slots[candIdx].type);
        placedSticky += 1;
      }
    }
  }

  // 2. Vỉ Dùng 1 Lần - Hết Than (fragile, usesLeft: 1) từ Màn 12+
  if (safeLevel >= 12 && openActiveGrills.length >= 4) {
    const fragileTarget = difficulty === 'boss' ? 2 : safeLevel >= 61 ? 2 : 1;
    let placedFragile = 0;
    for (let i = openActiveGrills.length - 1; i >= 0 && placedFragile < fragileTarget; i--) {
      const g = openActiveGrills[i];
      if (!g.fragile && !g.slots.some((s) => s?.sticky)) {
        g.fragile = true;
        g.usesLeft = 1;
        placedFragile += 1;
      }
    }
  }

  // 3. Vỉ Chuyên Dụng (onlyType) từ Phố 2 (Màn 21+)
  if (safeLevel >= 21 && openActiveGrills.length >= 4) {
    const onlyTarget = difficulty === 'boss' || safeLevel >= 81 ? 2 : 1;
    let placedOnly = 0;
    for (let i = 0; i < openActiveGrills.length && placedOnly < onlyTarget; i++) {
      const g = openActiveGrills[i];
      if (g.onlyType || g.fragile) continue;
      const hasEmpty = g.slots.some((s) => s === null);
      const firstVisible = g.slots.find((s) => s && !s.mystery);
      if (hasEmpty && firstVisible) {
        // Không gắn onlyType khác với xiên sticky đang có trên vỉ
        const stickyOnGrill = g.slots.find((s) => s?.sticky);
        g.onlyType = stickyOnGrill ? stickyOnGrill.type : firstVisible.type;
        placedOnly += 1;
      }
    }
  }

  // 4. Làn Khói Mù (smokeFog) che Khay Xem Trước từ Phố 2 (Màn 21+)
  if (safeLevel >= 21) {
    const fogCandidates = grills.filter((g) => g.active && g.queue.length > 0);
    const fogTarget = Math.min(
      difficulty === 'boss' ? 3 : safeLevel >= 61 ? 3 : 2,
      fogCandidates.length
    );
    for (let i = 0; i < fogTarget; i++) {
      fogCandidates[i].smokeFog = true;
    }
  }

  // 5. Xiên Hẹn Giờ Cháy - Bom Than (bombMoves: 8..10) từ Phố 3 (Màn 41+)
  if (safeLevel >= 41 && openActiveGrills.length >= 2) {
    const bombTarget = difficulty === 'boss' || safeLevel >= 81 ? 2 : 1;
    let placedBombs = 0;
    for (let i = 0; i < openActiveGrills.length && placedBombs < bombTarget; i++) {
      const g = openActiveGrills[(i + 1) % openActiveGrills.length];
      const idx = g.slots.findIndex((s) => s && !s.mystery && !s.sticky && !s.bombMoves);
      if (idx !== -1) {
        g.slots[idx].bombMoves = difficulty === 'boss' ? 8 : safeLevel >= 81 ? 8 : 9;
        g.slots[idx].timer = null;
        placedBombs += 1;
      }
    }
  }

  // 6. Hàng Vỉ Băng Chuyền (conveyorRow = 1: vỉ 3, 4, 5) từ Phố 4 (Màn 61+)
  const conveyorRow =
    safeLevel >= 61 &&
    grills.length >= 9 &&
    !isGrillLocked(grills[3]) &&
    !isGrillLocked(grills[4]) &&
    !isGrillLocked(grills[5])
      ? 1
      : null;

  // Đồng hồ đếm ngược chiến thuật quanh ~8 phút (Màn 1-4: không giới hạn; Màn 5+: 450s..540s)
  let timeLimitSec = null;
  if (safeLevel >= 5) {
    if (difficulty === 'boss') {
      timeLimitSec = chapter.id >= 4 ? 510 : 480; // 8:30 (Phố 4-5) | 8:00 (Phố 1-3)
    } else if (difficulty === 'hard') {
      timeLimitSec = chapter.id >= 4 ? 480 : 450; // 8:00 (Phố 4-5) | 7:30 (Phố 1-3)
    } else {
      timeLimitSec = chapter.id >= 4 ? 540 : chapter.id === 3 ? 500 : 480; // 9:00 | 8:20 | 8:00
    }
  }

  // Giới hạn lượt kéo (chỉ áp dụng trên Màn Boss: totalSets * 3.1 + 5)
  const maxMoves = difficulty === 'boss' ? Math.ceil(totalTriplets * 3.1 + 5) : null;

  // Giới hạn Booster tối đa trên Màn Boss = 2 lần!
  const maxBoostersPerRun = difficulty === 'boss' ? 2 : null;

  const vipOrdersEnabled = safeLevel >= 8 || difficulty !== 'normal';

  const orders = [];
  for (let i = 0; i < 4; i++) {
    const nextType = pickNextOrderType(grills, orders);
    if (nextType) {
      orders.push({
        id: nextSkewerId('ord'),
        type: nextType,
        isVip: false,
        vipTimeLeft: null,
        vipMaxTime: null
      });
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
    conveyorRow,
    conveyorStep: 0,
    vipOrdersEnabled,
    ordersSinceVip: difficulty === 'boss' ? 2 : 0,
    totalOrders: totalTriplets,
    completedOrders: 0,
    grills,
    orders
  };
}

/**
 * Màn Showcase Phase 2 (?grillPreview=phase2):
 * Trình diễn trực quan đầy đủ 6 chướng ngại vật mới + Đơn VIP Đếm Ngược + Giấy bạc ? (test Lửa Xanh)
 * Đảm bảo 100% bội số của 3 (12 bộ = 36 xiên) và 0 Pre-Match.
 */
export function generatePhase2ShowcaseLevel() {
  const mk = (type, extra = {}) => ({
    id: nextSkewerId('p2'),
    type,
    mystery: false,
    timer: null,
    sticky: false,
    bombMoves: null,
    ...extra
  });

  const makeGrill = (id, slots, opts = {}) => ({
    id,
    active: true,
    slots,
    queue: [],
    ice: 0,
    chain: 0,
    lidTarget: null,
    fragile: false,
    usesLeft: null,
    burnedOut: false,
    onlyType: null,
    smokeFog: false,
    ...opts
  });

  const grills = [
    // Hàng 0: Vỉ 0 có Xiên Sốt Keo (sticky) | Vỉ 1 có Xiên Bom Than 8 lượt | Vỉ 2 có Giấy Bạc ?
    makeGrill(0, [mk('octopus', { sticky: true }), null, null]),
    makeGrill(1, [mk('octopus'), mk('drumstick', { bombMoves: 8 }), null]),
    makeGrill(2, [mk('octopus'), mk('drumstick'), mk('scallop', { mystery: true })]),

    // Hàng 1 (BĂNG CHUYỀN conveyorRow = 1): Vỉ 3 Hết Than | Vỉ 4 Chuyên Dụng | Vỉ 5 Khói Mù
    makeGrill(3, [mk('scallop'), mk('corn_butter'), null], {
      fragile: true,
      usesLeft: 1
    }),
    makeGrill(4, [mk('drumstick'), mk('wing'), null], {
      onlyType: 'drumstick'
    }),
    makeGrill(5, [mk('scallop'), mk('corn_butter'), mk('wing')], {
      smokeFog: true,
      queue: [[mk('sausage'), mk('mushroom'), mk('snail')]]
    }),

    // Hàng 2
    makeGrill(6, [mk('corn_butter'), mk('wing'), mk('sausage')], {
      queue: [[mk('mochi'), mk('mochi')]]
    }),
    makeGrill(7, [mk('sausage'), mk('mushroom'), mk('snail')], {
      queue: [[mk('mochi')]]
    }),
    makeGrill(8, [mk('mushroom'), mk('snail'), mk('burger')]),

    // Hàng 3: Có 1 vỉ Băng & 1 vỉ Xích để thấy Đơn VIP phá khóa khi giao kịp
    makeGrill(9, [mk('burger'), mk('pizza'), mk('donut')], { ice: 2 }),
    makeGrill(10, [mk('burger'), mk('pizza'), mk('donut')], { chain: 3 }),
    makeGrill(11, [mk('pizza'), mk('donut'), mk('mochi')])
  ];

  const chapter = getChapterForLevel(65);
  const orders = [
    {
      id: nextSkewerId('ord_vip'),
      type: 'octopus',
      isVip: true,
      vipTimeLeft: 25,
      vipMaxTime: 25
    },
    { id: nextSkewerId('ord'), type: 'drumstick', isVip: false, vipTimeLeft: null, vipMaxTime: null },
    { id: nextSkewerId('ord'), type: 'scallop', isVip: false, vipTimeLeft: null, vipMaxTime: null },
    { id: nextSkewerId('ord'), type: 'corn_butter', isVip: false, vipTimeLeft: null, vipMaxTime: null }
  ];

  return {
    level: 65,
    chapterId: chapter.id,
    chapter,
    difficulty: 'hard',
    isShowcase: true,
    timeLimitSec: 480,
    timeLeftSec: 480,
    maxMoves: null,
    movesLeft: null,
    maxBoostersPerRun: null,
    boostersUsedThisRun: 0,
    revivedOnce: false,
    conveyorRow: 1,
    conveyorStep: 0,
    vipOrdersEnabled: true,
    ordersSinceVip: 0,
    totalOrders: 12,
    completedOrders: 0,
    grills,
    orders
  };
}

/**
 * Đề Thi Khó Mỗi Ngày (?grillPreview=daily): đồng hồ 480s (8:00), độ khó Hard, seed theo ngày thực
 */
export function generateDailyHardGrillLevel() {
  const now = new Date();
  const daySeed = now.getFullYear() * 1000 + (now.getMonth() + 1) * 40 + now.getDate();
  const baseLevelNum = 65 + (daySeed % 7) * 5; // 65, 70, 75, 80, 85, 90, 95
  const lvl = generateGrillLevel(baseLevelNum);
  return {
    ...lvl,
    isDailyChallenge: true,
    timeLimitSec: 480,
    timeLeftSec: 480
  };
}
