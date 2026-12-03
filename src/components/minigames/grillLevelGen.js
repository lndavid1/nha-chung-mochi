import { SKEWER_TYPES } from './grillAssets';

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

let uidCounter = 1;
export function nextSkewerId(prefix = 'sk') {
  uidCounter += 1;
  return `${prefix}_${Date.now()}_${uidCounter}`;
}

/**
 * Kiểm tra xem 1 mảng 3 slot có chứa sẵn 3 xiên giống hệt nhau hay không (No Pre-Match)
 */
export function isTripleMatch(slots) {
  if (!Array.isArray(slots) || slots.length < 3) return false;
  const [a, b, c] = slots;
  if (!a || !b || !c) return false;
  if (a.mystery || b.mystery || c.mystery) return false;
  return a.type === b.type && b.type === c.type;
}

/**
 * Kiểm tra loại thuần túy của 3 slot (kể cả khi đang bọc giấy bạc) để tránh sinh sẵn 3 món trùng
 */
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

/**
 * Đếm toàn bộ số lượng xiên còn lại trên các bếp (mặt trên slots + các lớp chờ queue)
 */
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

/**
 * Chọn loại món cho Khay Đơn Hàng mới:
 * - Chỉ chọn món còn đủ >= 3 xiên chưa cam kết với các khay đơn đang mở
 * - Ưu tiên tuyệt đối món CHƯA trùng với các khay đơn hiện có (tránh trùng món liên tiếp trên 4 khay)
 * - Ưu tiên món đang lộ diện trên mặt các bếp mở (không bị khóa)
 */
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

  // Ưu tiên món khác biệt với các khay đang hiển thị
  const nonDuplicateTypes = eligibleTypes.filter((t) => !existingTypes.has(t));
  const candidatePool = nonDuplicateTypes.length > 0 ? nonDuplicateTypes : eligibleTypes;

  // Chấm điểm hiển thị: có mặt trên bếp đang mở càng nhiều càng ưu tiên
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

/**
 * Gỡ bỏ mọi trường hợp 3 xiên trùng loại trong 1 hàng/lớp bằng cách hoán đổi với xiên khác loại ở vị trí khác
 */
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

  for (let pass = 0; pass < 40; pass++) {
    const containers = getAllContainers();
    let foundBad = false;

    for (let i = 0; i < containers.length; i++) {
      const box = containers[i];
      if (!hasThreeSameType(box)) continue;
      foundBad = true;
      const badType = box[0].type;

      // Tìm 1 container khác có xiên khác badType để tráo 1 xiên sao cho cả 2 đều không thành bộ 3 trùng
      let swapped = false;
      for (let j = 0; j < containers.length && !swapped; j++) {
        if (i === j) continue;
        const other = containers[j];
        for (let slotIdx = 0; slotIdx < other.length; slotIdx++) {
          const cand = other[slotIdx];
          if (!cand || cand.type === badType) continue;

          // Thử hoán đổi box[2] <-> other[slotIdx]
          const origA = box[2];
          box[2] = cand;
          other[slotIdx] = origA;

          if (!hasThreeSameType(box) && !hasThreeSameType(other)) {
            swapped = true;
            break;
          }
          // Hoàn lại nếu gây trùng ở other
          other[slotIdx] = cand;
          box[2] = origA;
        }
      }
    }

    if (!foundBad) break;
  }
}

/**
 * Bộ sinh màn chơi Bếp Nướng Mochi (Chạm & Kéo Thả Ghép 3 trong cùng 1 ô bếp)
 * - Bắt buộc chừa tối thiểu 6-10 ô trống trên các bếp mở ngay từ đầu màn (mỗi bếp mở chỉ đặt 1-2 xiên)
 * - Cấm tuyệt đối 3 xiên giống nhau nằm sẵn trong 1 bếp (No Pre-Match ở cả mặt bếp lẫn Khay Xem Trước)
 * - Bảo toàn 100% luật bội số của 3 cho mọi món ăn
 */
export function generateGrillLevel(level = 1) {
  const safeLevel = Math.max(1, Number(level) || 1);

  // Số loại món tăng dần từ 5 -> 12
  const typeCount = Math.min(12, 4 + safeLevel);
  const chosenTypes = shuffleArray(SKEWER_TYPES)
    .slice(0, typeCount)
    .map((t) => t.id);

  // Tổng số bộ 3 tăng dần theo màn:
  // Màn 1: 9 bộ (27 xiên trên lưới 3x3 = 9 bếp, cực kỳ thoáng dễ làm quen)
  // Màn 2: 12 bộ (36 xiên trên 12 bếp)
  // Màn 3+: tăng dần tối đa 24 bộ (72 xiên)
  const totalTriplets =
    safeLevel === 1 ? 9 : Math.min(24, 9 + safeLevel * 2);

  // Tạo pool xiên chia hết cho 3 cho từng loại món
  const pool = [];
  chosenTypes.forEach((t) => {
    pool.push(t, t, t);
  });
  let remainingTriplets = totalTriplets - chosenTypes.length;
  while (remainingTriplets > 0) {
    const pick = chosenTypes[Math.floor(Math.random() * chosenTypes.length)];
    pool.push(pick, pick, pick);
    remainingTriplets -= 1;
  }

  const shuffledPool = shuffleArray(pool);

  // Màn 1 dùng lưới 3x3 (9 bếp hoạt động, KHÔNG hiện chữ "Nghỉ bếp"), Màn 2+ dùng lưới 3x4 (12 bếp)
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

  // Xác định trước các bếp bị khóa ở Màn 2+ (giữ ít nhất 8 bếp mở hoàn toàn để thoải mái kéo thả)
  const lockedGrillSet = new Set();
  if (safeLevel >= 2) {
    const iceCount = Math.min(2, Math.floor(safeLevel / 2));
    for (let k = 0; k < iceCount; k++) {
      const idx = 8 + k; // bếp 8, 9
      if (grills[idx]) {
        grills[idx].ice = 2;
        lockedGrillSet.add(idx);
      }
    }
    if (grills[10]) {
      grills[10].chain = safeLevel >= 4 ? 4 : 3;
      lockedGrillSet.add(10);
    }
    if (safeLevel >= 3 && grills[11]) {
      lockedGrillSet.add(11); // sẽ gán lidTarget sau khi chia xiên để chống deadlock
    }
  }

  // BƯỚC 1: Chia xiên lên mặt bếp (slots) sao cho MỌI bếp đang mở chỉ có 1 hoặc 2 xiên (luôn thừa nhiều ô trống!)
  // Màn 1 (9 bếp mở): đặt 2 xiên vào 7 bếp + 1 xiên vào 2 bếp = 16 xiên trên mặt (còn tới 11 ô trống!)
  // Màn 2+ (8-9 bếp mở + 3-4 bếp khóa): mỗi bếp mở có 1-2 xiên (chừa 9-12 ô trống ngay từ nước đầu!)
  let cursor = 0;
  for (let i = 0; i < activeGrillCount && cursor < shuffledPool.length; i++) {
    const isLocked = lockedGrillSet.has(i);
    // Bếp khóa có thể chứa 2 xiên (hoặc 3 nếu nhiều xiên), bếp mở chỉ chứa 1 hoặc 2 xiên
    let countForTop;
    if (isLocked) {
      countForTop = 2;
    } else if (safeLevel === 1) {
      countForTop = i < 7 ? 2 : 1; // 7 bếp x2 + 2 bếp x1 = 16 xiên, 11 ô trống
    } else {
      // Xen kẽ 2 xiên và 1 xiên ở các bếp mở để luôn cực thoáng
      countForTop = i % 3 === 2 ? 1 : 2;
    }

    // Đặt vào các vị trí ngẫu nhiên trong [0, 1, 2] hoặc trái->phải gọn gàng
    for (let s = 0; s < countForTop && cursor < shuffledPool.length; s++) {
      grills[i].slots[s] = {
        id: nextSkewerId('top'),
        type: shuffledPool[cursor++],
        mystery: false,
        timer: null
      };
    }
  }

  // BƯỚC 2: Phần xiên còn lại chia vào Khay Xem Trước (queue) của các bếp (mỗi lớp 2-3 xiên)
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

  // BƯỚC 3: Đảm bảo KHÔNG có bếp/lớp Preview nào có sẵn 3 xiên giống nhau (No Pre-Match)
  eliminatePreMatches(grills);

  // BƯỚC 4: Gắn chướng ngại vật an toàn (lidTarget, mystery ?, timer)
  const openGrills = grills.filter((g) => !lockedGrillSet.has(g.id));

  if (safeLevel === 1) {
    // Màn 1: 1 xiên giấy bạc ? trên bếp có đủ 2 xiên (để kéo xiên còn lại ra là xé ngay giấy bạc)
    const mysteryGrill = openGrills.find(
      (g) => g.slots.filter(Boolean).length >= 2
    );
    if (mysteryGrill && mysteryGrill.slots[1]) {
      mysteryGrill.slots[1].mystery = true;
    }
  } else {
    // Bếp Đậy Nắp Kín (lidTarget) ở Màn 3+ (bếp số 11) — CHỐNG DEADLOCK: chọn món có >= 3 xiên ở các bếp mở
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
      const safeLidCandidates = Object.keys(openTypeCounts).filter(
        (t) => openTypeCounts[t] >= 3
      );
      if (safeLidCandidates.length > 0) {
        grills[11].lidTarget =
          safeLidCandidates[Math.floor(Math.random() * safeLidCandidates.length)];
      }
    }

    // Xiên Giấy Bạc (?) trên 1-3 bếp mở có >= 2 xiên (luôn có ít nhất 1 xiên khác để kéo mở)
    const mysteryCandidates = openGrills.filter(
      (g) => g.slots.filter(Boolean).length >= 2
    );
    const mysteryCount = Math.min(3, Math.floor(safeLevel / 2), mysteryCandidates.length);
    for (let m = 0; m < mysteryCount; m++) {
      const targetGrill = mysteryCandidates[m];
      if (targetGrill?.slots[1]) {
        targetGrill.slots[1].mystery = true;
      }
    }

    // Xiên Hẹn Giờ (timer: 12 lượt kéo) trên 1-2 xiên ở bếp mở (không đặt lên mystery)
    const timerCount = Math.min(2, Math.floor(safeLevel / 2));
    for (let t = 0; t < timerCount; t++) {
      const targetGrill = openGrills[(t + 2) % openGrills.length];
      if (targetGrill?.slots[0] && !targetGrill.slots[0].mystery) {
        targetGrill.slots[0].timer = 12;
      }
    }
  }

  // BƯỚC 5: Khởi tạo 4 Khay Đơn Hàng không trùng món liên tiếp
  const orders = [];
  for (let i = 0; i < 4; i++) {
    const nextType = pickNextOrderType(grills, orders);
    if (nextType) {
      orders.push({
        id: nextSkewerId('ord'),
        type: nextType
      });
    } else {
      orders.push(null);
    }
  }

  return {
    level: safeLevel,
    totalOrders: totalTriplets,
    completedOrders: 0,
    grills,
    orders,
    boosters: {
      spatula: 1,
      shuffle: 2,
      pack: 2,
      undo: 2
    }
  };
}
