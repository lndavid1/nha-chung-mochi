import React, { useEffect, useRef } from 'react';
import availableAssets from '../../../data/availableAssets.json';
import {
  ZONES,
  DEPARTMENTS,
  BRANCHES,
  getDeptStarInfo,
  getDeptVisualTier,
  getDeptSingleLevelCost,
  getZoneLicenseCost,
  formatMoney
} from './tycoonConfig';
import {
  FLOATER_POOL_SIZE,
  PARTICLE_POOL_SIZE,
  getParkingSlotCoord,
  getCheckoutLaneCoord,
  getSelfCheckoutCoord,
  stepSimulation,
  triggerBuildingBounce
} from './tycoonEngine';

const TILE_W = 34;
const TILE_H = 17;
const INK = '#4A3525';

// Khung Offscreen Canvas Cache phủ rộng ra ngoài mép pan/zoom 0.55x (không bao giờ thấy khoảng trống cụt lửng!)
const BG_ORIGIN_X = -1320;
const BG_ORIGIN_Y = -280;
const BG_WORLD_W = 2640;
const BG_WORLD_H = 1280;

const ZONE_CENTERS = [
  { id: 'parking', gx: 5.4, gy: 12.6 },
  { id: 'checkout', gx: 5.2, gy: 7.8 },
  { id: 'zone1', gx: 4.5, gy: 3.1 },
  { id: 'zone2', gx: -4.2, gy: 3.1 },
  { id: 'zone3', gx: 14.2, gy: 3.1 }
];

// Vị trí các cây xanh & đèn đường ngoại vi (Y-sorted cùng nhân vật để che khuất đúng chiều sâu 3D!)
const TREE_POSITIONS = [
  { gx: -5.4, gy: 10.6 },
  { gx: -5.4, gy: 13.8 },
  { gx: -0.9, gy: 14.2 },
  { gx: 11.4, gy: 14.2 },
  { gx: 15.8, gy: 10.6 },
  { gx: 15.8, gy: 13.8 },
  { gx: -9.6, gy: 3.2 },
  { gx: 19.6, gy: 3.2 }
];

const LAMP_POSITIONS = [
  { gx: 2.8, gy: 9.75 },
  { gx: 7.2, gy: 9.75 },
  { gx: -1.6, gy: 14.6 },
  { gx: 12.6, gy: 14.6 }
];

function iso(gx, gy, gz = 0) {
  return {
    x: (gx - gy) * TILE_W,
    y: (gx + gy) * TILE_H - gz
  };
}

function invIso(wx, wy) {
  const gx = (wx / TILE_W + wy / TILE_H) * 0.5;
  const gy = (wy / TILE_H - wx / TILE_W) * 0.5;
  return { gx, gy };
}

// Vẽ Sprite 3D Clay neo đáy giữa + hỗ trợ lật ngang theo hướng đi (flipX = 1 hoặc -1) & squash/stretch
function drawAnchoredSprite(ctx, img, anchorX, anchorY, targetW, scaleX = 1, scaleY = 1, flipX = 1) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const aspect = img.naturalHeight / img.naturalWidth;
  const drawW = targetW * scaleX;
  const drawH = targetW * aspect * scaleY;
  if (flipX === 1) {
    ctx.drawImage(img, anchorX - drawW / 2, anchorY - drawH, drawW, drawH);
  } else {
    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.scale(flipX, 1);
    ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
    ctx.restore();
  }
  return true;
}

function drawIsoPoly(ctx, pts, fill, stroke = null, lineWidth = 1.5) {
  ctx.beginPath();
  pts.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawIsoRect(ctx, gx, gy, gw, gh, fill, stroke = null, lw = 1.3) {
  const p1 = iso(gx, gy);
  const p2 = iso(gx + gw, gy);
  const p3 = iso(gx + gw, gy + gh);
  const p4 = iso(gx, gy + gh);
  drawIsoPoly(ctx, [p1, p2, p3, p4], fill, stroke, lw);
}

function drawIsoBox(ctx, gx, gy, gw, gh, height, topCol, leftCol, rightCol, stroke = INK) {
  const b1 = iso(gx, gy, 0);
  const b2 = iso(gx + gw, gy, 0);
  const b3 = iso(gx + gw, gy + gh, 0);
  const b4 = iso(gx, gy + gh, 0);
  const t1 = iso(gx, gy, height);
  const t2 = iso(gx + gw, gy, height);
  const t3 = iso(gx + gw, gy + gh, height);
  const t4 = iso(gx, gy + gh, height);

  drawIsoPoly(ctx, [b4, b3, t3, t4], leftCol, stroke, 1.4);
  drawIsoPoly(ctx, [b2, b3, t3, t2], rightCol, stroke, 1.4);
  drawIsoPoly(ctx, [t1, t2, t3, t4], topCol, stroke, 1.4);
}

function drawPillLabel(ctx, x, y, text, bg = '#FFFDF9', fg = INK, border = INK, fontSize = 9.5) {
  ctx.font = `900 ${fontSize}px Nunito, sans-serif`;
  const w = ctx.measureText(text).width + 13;
  const h = fontSize + 8;
  const rx = x - w / 2;
  const ry = y - h / 2;

  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
}

function createStaticLayerCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') {
    try {
      return new OffscreenCanvas(w, h);
    } catch {
      // fallback
    }
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// =========================================================================
// VẼ TOÀN BỘ NỀN TĨNH & CẢNH QUAN NGOẠI VI VÀO 1 OFFSCREEN CANVAS (0 TỐN FPS!)
// =========================================================================
function buildStaticBackgroundCache(state, cacheDpr) {
  const pw = Math.round(BG_WORLD_W * cacheDpr);
  const ph = Math.round(BG_WORLD_H * cacheDpr);
  const canvas = createStaticLayerCanvas(pw, ph);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(cacheDpr, 0, 0, cacheDpr, -BG_ORIGIN_X * cacheDpr, -BG_ORIGIN_Y * cacheDpr);

  const bIdx = state.branchIndex || 0;
  const branch = BRANCHES[bIdx] || BRANCHES[0];
  const unlockedSlots = state.parking?.slots || 4;

  // 0. LỀ ĐÔ THỊ & CẢNH QUAN BAO QUANH 4 CẠNH BẢN ĐỒ (TRÀN RỘNG CHỐNG CỤT KHI ZOOM 0.55x)
  const outerPalette = [
    { base: '#BBE6AC', patch: '#A8DC96', curb: '#E8DFD3' }, // CN1: Công viên cỏ sáng
    { base: '#EED2A4', patch: '#E3BE86', curb: '#EFE3D4' }, // CN2: Sân gạch ấm mùa thu
    { base: '#CBDCEB', patch: '#B8CDE0', curb: '#E2E8F0' }, // CN3: Phố hiện đại
    { base: '#F5E4BE', patch: '#E9D4A4', curb: '#FFF7E8' }, // CN4: Bờ cát biển đảo
    { base: '#382E5E', patch: '#443772', curb: '#635694' }, // CN5: Phố đêm Tokyo
    { base: '#F4E6C3', patch: '#EAD4A2', curb: '#F5C451' }  // CN6: Cẩm thạch hoàng kim
  ][bIdx] || { base: '#BBE6AC', patch: '#A8DC96', curb: '#E8DFD3' };

  drawIsoRect(ctx, -17, -9, 48, 36, outerPalette.base);

  // Họa tiết cảnh quan ngoại vi nhẹ mắt quanh 4 biên
  for (let gx = -14; gx <= 26; gx += 4) {
    for (let gy = -6; gy <= 22; gy += 4) {
      if (gx > -9 && gx < 19 && gy > -1 && gy < 17) continue;
      drawIsoRect(ctx, gx, gy, 2.2, 2.2, outerPalette.patch);
    }
  }

  // Bờ biển xanh ngọc ở phía dưới cho Chi nhánh 4 (Mall Biển Đảo)
  if (bIdx === 3) {
    drawIsoRect(ctx, -17, 18.2, 48, 8.5, '#67D4E8', '#A5F3FC', 2.4);
    drawIsoRect(ctx, -17, 18.0, 48, 0.45, 'rgba(255,255,255,0.65)');
  }

  // Viền neon tím/hồng dọc vỉa hè cho Chi nhánh 5 (Đêm Tokyo)
  const sidewalkFill = bIdx === 4 ? '#4F4473' : outerPalette.curb;
  const sidewalkStroke = bIdx === 4 ? '#F472B6' : '#B8ADA0';

  // 1. VỈA HÈ LÁT GẠCH BO VIỀN MẶT TIỀN, QUẢNG TRƯỜNG & ĐƯỜNG NHỰA CHÍNH
  drawIsoRect(ctx, -9.8, 9.4, 30.2, 5.7, sidewalkFill, sidewalkStroke, 1.8);
  drawIsoRect(ctx, -15.5, 15.0, 45.0, 2.5, branch.roadColor, '#374151', 1.6);
  // Vỉa hè đối diện bên kia đường (chống trống khi kéo xuống dưới)
  drawIsoRect(ctx, -15.5, 17.5, 45.0, 1.2, sidewalkFill, sidewalkStroke, 1.4);

  // Vạch kẻ đường trắng đứt khúc dọc đại lộ
  for (let rx = -13.5; rx < 27.5; rx += 1.8) {
    drawIsoRect(ctx, rx, 16.18, 0.9, 0.14, '#FFFDF9');
  }

  // 2. SÂN BÃI ĐỖ XE 2 CÁNH TRÁI & PHẢI (40 Ô)
  drawIsoRect(ctx, -0.2, 10.1, 11.4, 4.75, branch.apronColor, '#94A3B8', 1.8);
  for (let i = 0; i < 40; i++) {
    const sp = getParkingSlotCoord(i);
    const isUnlocked = i < unlockedSlots;
    drawIsoRect(
      ctx,
      sp.gx - 0.36,
      sp.gy - 0.42,
      0.72,
      0.84,
      isUnlocked ? '#F1F5F9' : '#CBD5E1',
      isUnlocked ? '#FFFFFF' : '#94A3B8',
      isUnlocked ? 1.6 : 0.9
    );
  }

  // Lối đi trung tâm quảng trường nối bãi xe vào Cổng Chào + VẠCH SANG ĐƯỜNG ZEBRA CROSSWALK!
  drawIsoRect(ctx, 4.75, 9.5, 1.55, 5.4, '#F5EFE6', '#D6CCC0', 1.2);
  // Vạch kẻ đường đi bộ (Zebra Crosswalk) nối từ bãi xe & Trạm Bus vào cổng chính
  for (let z = 0; z < 5; z++) {
    drawIsoRect(ctx, 4.88 + z * 0.28, 10.15, 0.16, 0.65, '#FFFDF9');
    drawIsoRect(ctx, 4.88 + z * 0.28, 14.1, 0.16, 0.65, '#FFFDF9');
  }
  if (bIdx >= 1) {
    for (let z = 0; z < 4; z++) {
      drawIsoRect(ctx, 11.25, 11.8 + z * 0.3, 0.55, 0.16, '#FFFDF9');
    }
  }

  // Hàng cột chắn xe (Bollards) & hàng rào thấp dọc mặt tiền bãi xe
  for (let bx = 0.2; bx <= 4.4; bx += 1.05) {
    drawIsoBox(ctx, bx, 14.78, 0.16, 0.16, 7, '#FFE066', '#E87A4D', '#C96134', INK);
  }
  for (let bx = 6.6; bx <= 10.8; bx += 1.05) {
    drawIsoBox(ctx, bx, 14.78, 0.16, 0.16, 7, '#FFE066', '#E87A4D', '#C96134', INK);
  }
  // Hàng rào gỗ/kính thấp 2 bên sảnh mặt tiền
  drawIsoBox(ctx, 0.2, 9.52, 3.3, 0.12, 6, '#FFF8F0', '#D4A373', '#B5835A', INK);
  drawIsoBox(ctx, 6.6, 9.52, 4.2, 0.12, 6, '#FFF8F0', '#D4A373', '#B5835A', INK);

  // Mái che Năng Lượng Mặt Trời từ 24 ô
  if (unlockedSlots >= 24) {
    drawIsoPoly(
      ctx,
      [iso(0.2, 10.2, 22), iso(4.8, 10.2, 22), iso(4.8, 14.4, 22), iso(0.2, 14.4, 22)],
      'rgba(46, 134, 193, 0.30)',
      '#2E86C1',
      1.6
    );
    if (unlockedSlots >= 32) {
      drawIsoPoly(
        ctx,
        [iso(6.4, 10.2, 22), iso(11.0, 10.2, 22), iso(11.0, 14.4, 22), iso(6.4, 14.4, 22)],
        'rgba(46, 134, 193, 0.30)',
        '#2E86C1',
        1.6
      );
    }
  }

  // 3. KHU KHO, BÃI XE TẢI & SÂN ĐÁP DRONE (GÓC TRÁI MẶT TIỀN)
  drawIsoRect(ctx, -4.6, 10.1, 3.8, 3.9, '#E2E8F0', '#94A3B8', 1.6);
  drawIsoRect(ctx, -4.3, 12.5, 1.0, 1.0, '#FFF8F0', '#E87A4D', 1.6);
  const padPos = iso(-3.8, 13.0);
  drawPillLabel(ctx, padPos.x, padPos.y, 'DRONE', '#FFE082', INK, INK, 7.5);

  // 4. NỀN TRẠM XE BUS DU LỊCH (CHI NHÁNH 2+)
  if (bIdx >= 1) {
    drawIsoRect(ctx, 11.8, 10.6, 3.2, 3.4, '#E0F2FE', '#38BDF8', 1.6);
  }

  // 5. SẢNH THANH TOÁN & 3 KHU VỰC NỘI THẤT SIÊU THỊ
  const hallMinX = state.zones?.zone2 ? -8.6 : -0.6;
  const hallMaxX = state.zones?.zone3 ? 18.6 : 15.2;
  drawIsoRect(ctx, hallMinX, 6.6, hallMaxX - hallMinX, 2.9, '#FFFDF9', INK, 2);

  // Khu 1 Trung tâm + lưới gạch lát sàn nhẹ
  drawIsoRect(ctx, 0, 0, 10.0, 6.6, '#FFFDF9', INK, 2.1);
  ctx.strokeStyle = 'rgba(74,53,37,0.05)';
  ctx.lineWidth = 1;
  for (let gx = 1; gx < 10; gx++) {
    const a = iso(gx, 0);
    const b = iso(gx, 6.6);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  drawIsoBox(ctx, 0, -0.28, 10.0, 0.28, 38, branch.roofColor, '#E2F1FA', '#C7E3F5', INK);
  if (!state.zones?.zone2) {
    drawIsoBox(ctx, -0.28, 0, 0.28, 6.6, 38, branch.roofColor, '#D4EAF7', '#B9DCF2', INK);
  }

  // Khu 2 Cánh Trái
  if (state.zones?.zone2) {
    drawIsoRect(ctx, -8.6, 0, 8.6, 6.6, '#FFF7F9', INK, 2.1);
    drawIsoBox(ctx, -8.6, -0.28, 8.6, 0.28, 38, '#FFB7C5', '#FCE8F0', '#F7D4E2', INK);
    drawIsoBox(ctx, -8.88, 0, 0.28, 6.6, 38, '#FFB7C5', '#FCE8F0', '#F7D4E2', INK);
    const z2Sign = iso(-4.3, -0.1, 46);
    drawPillLabel(ctx, z2Sign.x, z2Sign.y, 'KHU 2 • ĐỜI SỐNG & GIẢI TRÍ', '#FFB7C5', INK, INK, 9);
  } else {
    drawIsoRect(ctx, -8.4, 0.2, 8.0, 6.2, 'rgba(255,247,249,0.55)', '#FF9B71', 2.2);
  }

  // Khu 3 Cánh Phải
  if (state.zones?.zone3) {
    drawIsoRect(ctx, 10.0, 0, 8.6, 6.6, '#FBF7FF', INK, 2.1);
    drawIsoBox(ctx, 10.0, -0.28, 8.6, 0.28, 38, '#C792EA', '#F3E5FD', '#E4CCFA', INK);
    const z3Sign = iso(14.3, -0.1, 46);
    drawPillLabel(ctx, z3Sign.x, z3Sign.y, 'KHU 3 • THƯƠNG MẠI CAO CẤP', '#C792EA', '#FFFDF9', INK, 9);
  } else {
    drawIsoRect(ctx, 10.4, 0.2, 8.0, 6.2, 'rgba(251,247,255,0.55)', '#C792EA', 2.2);
  }

  // Biển hiệu MOCHI MART trung tâm
  const signPos = iso(5.0, -0.1, 48);
  drawPillLabel(
    ctx,
    signPos.x,
    signPos.y,
    `MOCHI MART • ${branch.name.toUpperCase()}`,
    branch.roofColor,
    '#FFFDF9',
    INK,
    10
  );

  return canvas;
}

export default function IsometricCanvas({
  worldRef,
  stateRef,
  isCoopShift,
  isVipBoost,
  activeBuffs = {},
  zoom = 0.82,
  jumpTarget = null,
  selectedTarget = null,
  onSelectTarget,
  onActiveZoneChange,
  onVipArrive,
  onTapDeliveryVan,
  onTapVipCar,
  onTapTrash,
  onTapThief,
  onTapDrone,
  onThiefAppear,
  onThiefCaught,
  onDroneArrive,
  onInspectorStart,
  onInspectorPass,
  onInspectorFail
}) {
  const canvasRef = useRef(null);
  const spritesRef = useRef({});
  const bgCacheRef = useRef({ key: '', canvas: null });
  const activeZoneRef = useRef('zone1');

  const camRef = useRef({
    x: 45,
    y: -145,
    vx: 0,
    vy: 0,
    zoom,
    dragging: false,
    movedDist: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    velSamples: [],
    pinchDist: 0,
    jumpAnim: null
  });

  useEffect(() => {
    const cam = camRef.current;
    if (!cam.jumpAnim && cam.pinchDist === 0) {
      cam.zoom = zoom;
    }
  }, [zoom]);

  useEffect(() => {
    if (!jumpTarget) return;
    const cam = camRef.current;
    const p = iso(jumpTarget.gx, jumpTarget.gy);
    cam.vx = 0;
    cam.vy = 0;
    cam.jumpAnim = {
      startX: cam.x,
      startY: cam.y,
      startZoom: cam.zoom,
      endX: -p.x,
      endY: -p.y,
      endZoom: jumpTarget.zoom || cam.zoom,
      startMs: performance.now(),
      durMs: 380
    };
  }, [jumpTarget?.token]);

  // Preload toàn bộ 34 sprite .webp (12 stall, 7 prop, 7 npc, 5 vehicle, drone, checkout, van)
  useEffect(() => {
    const list = availableAssets?.supermarket || [];
    if (!Array.isArray(list) || list.length === 0) return;
    const base = import.meta.env.BASE_URL || './';
    const normBase = base.endsWith('/') ? base : `${base}/`;
    const cache = spritesRef.current;
    list.forEach((assetId) => {
      if (cache[assetId]) return;
      const img = new Image();
      img.src = `${normBase}assets/supermarket/${assetId}.webp`;
      cache[assetId] = img;
    });
  }, []);

  const propsRef = useRef({});
  propsRef.current = {
    isCoopShift,
    isVipBoost,
    activeBuffs,
    selectedTarget,
    onSelectTarget,
    onActiveZoneChange,
    onVipArrive,
    onTapDeliveryVan,
    onTapVipCar,
    onTapTrash,
    onTapThief,
    onTapDrone,
    onThiefAppear,
    onThiefCaught,
    onDroneArrive,
    onInspectorStart,
    onInspectorPass,
    onInspectorFail
  };

  // Hit-test chính xác (vùng chạm tối thiểu >= 32px cho Trộm & Drone trên iPhone!)
  const handleTapAtScreen = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const cam = camRef.current;
    const wx = (sx - rect.width / 2) / cam.zoom - cam.x;
    const wy = (sy - rect.height / 2) / cam.zoom - cam.y;
    const { gx, gy } = invIso(wx, wy);

    const p = propsRef.current;
    const world = worldRef.current;
    const state = stateRef.current;

    // 1. Drone Giao Nhanh trên bầu trời
    if (world.drone) {
      const hoverZ = 68 + Math.sin(world.drone.phase || 0) * 6;
      const dp = iso(world.drone.gx, world.drone.gy, hoverZ);
      if (Math.hypot(wx - dp.x, wy - dp.y) <= 48) {
        if (p.onTapDrone) p.onTapDrone();
        return;
      }
    }

    // 2. Kẻ Trộm Vặt (ưu tiên bắt quả tang, vùng chạm rộng >= 32px màn hình!)
    if (world.thief) {
      const tp = iso(world.thief.gx, world.thief.gy, 14);
      const screenHitDist = Math.hypot((wx - tp.x) * cam.zoom, (wy - tp.y) * cam.zoom);
      if (screenHitDist <= 34 || Math.hypot(gx - world.thief.gx, gy - world.thief.gy) <= 1.35) {
        if (p.onTapThief) p.onTapThief();
        return;
      }
    }

    // 3. Rác trên sàn
    for (const tr of world.trashes) {
      if (Math.hypot(gx - tr.gx, gy - tr.gy) <= 0.95) {
        if (p.onTapTrash) p.onTapTrash(tr.id);
        return;
      }
    }

    // 4. Xe Limousine VIP
    if (world.vipActive && Math.hypot(gx - 5.2, gy - 15.1) < 1.65) {
      if (p.onTapVipCar) p.onTapVipCar();
      return;
    }

    // 5. Khu Kho & Xe Tải Giao Hàng
    if (gx >= -4.8 && gx <= -0.8 && gy >= 10.0 && gy <= 14.2) {
      triggerBuildingBounce(world, 'delivery');
      if (world.deliveryProgress >= 1 && p.onTapDeliveryVan) {
        p.onTapDeliveryVan();
      } else if (p.onSelectTarget) {
        p.onSelectTarget({ type: 'delivery' });
      }
      return;
    }

    // 6. Khu 2 / Khu 3 chưa mở
    if (!state.zones?.zone2 && gx >= -8.8 && gx < 0 && gy >= -0.2 && gy <= 6.8) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'zone', id: 'zone2' });
      return;
    }
    if (!state.zones?.zone3 && gx > 10 && gx <= 18.8 && gy >= -0.2 && gy <= 6.8) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'zone', id: 'zone3' });
      return;
    }

    // 7. 12 Gian hàng
    for (const dept of DEPARTMENTS) {
      if (!state.zones?.[dept.zone]) continue;
      if (Math.abs(gx - dept.gx) <= 1.65 && Math.abs(gy - dept.gy) <= 1.35) {
        triggerBuildingBounce(world, `dept_${dept.id}`);
        if (p.onSelectTarget) p.onSelectTarget({ type: 'department', id: dept.id });
        return;
      }
    }

    // 8. Sảnh Thanh Toán
    if (gx >= -1.0 && gx <= 15.2 && gy >= 6.8 && gy <= 9.2) {
      triggerBuildingBounce(world, 'checkout');
      if (p.onSelectTarget) p.onSelectTarget({ type: 'checkout' });
      return;
    }

    // 9. Bãi Đỗ Xe 40 ô
    if (gx >= -0.3 && gx <= 11.4 && gy >= 9.9 && gy <= 14.9) {
      triggerBuildingBounce(world, 'parking');
      if (p.onSelectTarget) p.onSelectTarget({ type: 'parking' });
      return;
    }

    if (p.onSelectTarget) p.onSelectTarget(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    let rafId = 0;
    let lastTime = performance.now();
    let zoneCheckAccum = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const getBounceScale = (world, key, now) => {
      const start = world.bounceMap[key];
      if (!start) return { sx: 1, sy: 1 };
      const elapsed = now - start;
      if (elapsed >= 220) {
        delete world.bounceMap[key];
        return { sx: 1, sy: 1 };
      }
      const wave = Math.sin((elapsed / 220) * Math.PI);
      return { sx: 1 + wave * 0.06, sy: 1 + wave * 0.06 };
    };

    const render = (now) => {
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(Math.max(0, rawDt), 0.05);
      lastTime = now;

      const state = stateRef.current;
      const world = worldRef.current;
      const cam = camRef.current;
      const p = propsRef.current;
      const spCache = spritesRef.current;

      // 1. Bước mô phỏng 60fps
      stepSimulation(world, state, dt, {
        isCoopShift: p.isCoopShift,
        isVipBoost: p.isVipBoost,
        activeBuffs: p.activeBuffs,
        onVipArrive: p.onVipArrive,
        onThiefAppear: p.onThiefAppear,
        onThiefCaught: p.onThiefCaught,
        onDroneArrive: p.onDroneArrive,
        onInspectorStart: p.onInspectorStart,
        onInspectorPass: p.onInspectorPass,
        onInspectorFail: p.onInspectorFail
      });

      // 2. Camera Momentum Pan & easeOutCubic Quick Jump
      if (cam.jumpAnim && !cam.dragging) {
        const anim = cam.jumpAnim;
        const t = Math.min(1, (now - anim.startMs) / anim.durMs);
        const ease = 1 - Math.pow(1 - t, 3);
        cam.x = anim.startX + (anim.endX - anim.startX) * ease;
        cam.y = anim.startY + (anim.endY - anim.startY) * ease;
        cam.zoom = anim.startZoom + (anim.endZoom - anim.startZoom) * ease;
        if (t >= 1) cam.jumpAnim = null;
      } else if (!cam.dragging) {
        cam.x += cam.vx * dt;
        cam.y += cam.vy * dt;
        const friction = Math.pow(0.92, dt * 60);
        cam.vx *= friction;
        cam.vy *= friction;
        if (Math.abs(cam.vx) < 1) cam.vx = 0;
        if (Math.abs(cam.vy) < 1) cam.vy = 0;

        // Biên đàn hồi khớp hoàn hảo với vùng cảnh quan ngoại vi mở rộng
        if (cam.x < -620) {
          cam.x += (-620 - cam.x) * Math.min(1, dt * 12);
          cam.vx *= 0.6;
        } else if (cam.x > 640) {
          cam.x += (640 - cam.x) * Math.min(1, dt * 12);
          cam.vx *= 0.6;
        }
        if (cam.y < -480) {
          cam.y += (-480 - cam.y) * Math.min(1, dt * 12);
          cam.vy *= 0.6;
        } else if (cam.y > 160) {
          cam.y += (160 - cam.y) * Math.min(1, dt * 12);
          cam.vy *= 0.6;
        }
      }

      // Auto-highlight thanh Quick Jump
      zoneCheckAccum += dt;
      if (zoneCheckAccum >= 0.22) {
        zoneCheckAccum = 0;
        const centerGrid = invIso(-cam.x, -cam.y);
        let bestId = 'zone1';
        let bestD = Infinity;
        for (const zc of ZONE_CENTERS) {
          const d = Math.hypot(centerGrid.gx - zc.gx, centerGrid.gy - zc.gy);
          if (d < bestD) {
            bestD = d;
            bestId = zc.id;
          }
        }
        if (bestId !== activeZoneRef.current) {
          activeZoneRef.current = bestId;
          if (p.onActiveZoneChange) p.onActiveZoneChange(bestId);
        }
      }

      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      const bIdx = state.branchIndex || 0;
      const branch = BRANCHES[bIdx] || BRANCHES[0];
      const isTokyoNight = bIdx === 4;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, branch.bgTop);
      skyGrad.addColorStop(1, branch.bgBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      const cacheDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cacheKey = `${bIdx}_${Boolean(state.zones?.zone2)}_${Boolean(
        state.zones?.zone3
      )}_${state.parking?.slots || 4}_${cacheDpr}`;
      if (bgCacheRef.current.key !== cacheKey) {
        bgCacheRef.current = {
          key: cacheKey,
          canvas: buildStaticBackgroundCache(state, cacheDpr)
        };
      }

      const isVisible = (wx, wy, margin = 130) => {
        const sx = (wx + cam.x) * cam.zoom + W / 2;
        const sy = (wy + cam.y) * cam.zoom + H / 2;
        return sx >= -margin && sx <= W + margin && sy >= -margin && sy <= H + margin;
      };

      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(cam.x, cam.y);

      // 3. VẼ NỀN TĨNH + CẢNH QUAN NGOẠI VI CHỈ BẰNG 1 DRAW CALL!
      if (bgCacheRef.current.canvas) {
        ctx.drawImage(
          bgCacheRef.current.canvas,
          BG_ORIGIN_X,
          BG_ORIGIN_Y,
          BG_WORLD_W,
          BG_WORLD_H
        );
      }

      const sel = p.selectedTarget;
      const pulseAlpha = 0.22 + Math.sin(now / 260) * 0.1;

      if (sel?.type === 'parking') {
        drawIsoRect(ctx, -0.2, 10.1, 11.4, 4.75, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 3);
      }
      if (sel?.type === 'delivery') {
        drawIsoRect(ctx, -4.6, 10.1, 3.8, 3.9, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 3);
      }
      if (sel?.type === 'checkout') {
        drawIsoRect(ctx, -0.7, 7.0, 15.8, 1.5, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 3);
      }

      // Viền sáng mái siêu thị khi bật Flash Sale / Kỹ năng Quản lý
      const anyBoostActive =
        p.activeBuffs?.rushHourActive ||
        p.activeBuffs?.zone1SpeedActive ||
        p.activeBuffs?.zone2DiscountActive ||
        p.activeBuffs?.zone3TipActive;
      if (anyBoostActive) {
        const glowAlpha = 0.32 + Math.sin(now / 220) * 0.16;
        const rA = iso(state.zones?.zone2 ? -8.6 : 0, -0.15, 39);
        const rB = iso(state.zones?.zone3 ? 18.6 : 10, -0.15, 39);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 102, ${glowAlpha})`;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rA.x, rA.y);
        ctx.lineTo(rB.x, rB.y);
        ctx.stroke();
        ctx.restore();
      }

      if (!state.zones?.zone2) {
        const z2c = iso(-4.3, 3.3);
        if (isVisible(z2c.x, z2c.y, 180)) {
          const z2Def = ZONES[1];
          const z2Cost = getZoneLicenseCost(z2Def, state);
          drawPillLabel(ctx, z2c.x, z2c.y - 10, 'MỞ RỘNG KHU 2 (CÁNH TRÁI)', '#FFB7C5', INK, INK, 9.5);
          drawPillLabel(ctx, z2c.x, z2c.y + 10, `Giấy phép $${formatMoney(z2Cost)} • ★${z2Def.reqStars}`, '#FFE082', INK, INK, 9);
        }
      }
      if (!state.zones?.zone3) {
        const z3c = iso(14.3, 3.3);
        if (isVisible(z3c.x, z3c.y, 180)) {
          const z3Def = ZONES[2];
          const z3Cost = getZoneLicenseCost(z3Def, state);
          drawPillLabel(ctx, z3c.x, z3c.y - 10, 'MỞ RỘNG KHU 3 (CÁNH PHẢI)', '#C792EA', '#FFFDF9', INK, 9.5);
          drawPillLabel(ctx, z3c.x, z3c.y + 10, `Giấy phép $${formatMoney(z3Cost)} • ★${z3Def.reqStars}`, '#FFE082', INK, INK, 9);
        }
      }

      // 4. RÁC THẢI TRÊN SÀN
      world.trashes.forEach((tr) => {
        const tp = iso(tr.gx, tr.gy, 0);
        if (!isVisible(tp.x, tp.y, 50)) return;
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y, 7.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = tr.kind === 0 ? '#A37B5C' : tr.kind === 1 ? '#D97706' : '#94A3B8';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.arc(tp.x + 4, tp.y - 4 + Math.sin(now / 260) * 1.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // 5. HÀNG QUẦY THU NGÂN (10 LÀN) + 4 TRẠM TỰ THANH TOÁN (SPRITE prop_self_checkout & npc_staff!)
      const lanes = state.checkout?.lanes || 1;
      const checkoutImg = spCache.checkout_counter || null;
      const staffImg = spCache.npc_staff || null;
      const selfKioskImg = spCache.prop_self_checkout || null;
      const checkoutBounce = getBounceScale(world, 'checkout', now);

      for (let l = 0; l < 10; l++) {
        const lp = getCheckoutLaneCoord(l);
        const sc = iso(lp.gx, lp.gy);
        if (!isVisible(sc.x, sc.y, 95)) continue;
        if (l < lanes) {
          const cAnchor = iso(lp.gx, lp.gy + 0.32, 0);
          const drewCheckout = drawAnchoredSprite(
            ctx,
            checkoutImg,
            cAnchor.x,
            cAnchor.y,
            56,
            checkoutBounce.sx,
            checkoutBounce.sy
          );
          if (!drewCheckout) {
            drawIsoBox(ctx, lp.gx - 0.34, lp.gy - 0.25, 0.68, 0.55, 13, '#88C9A1', '#E6BD8E', '#C9986B', INK);
          }
          // Nhân viên thu ngân 3D Clay (npc_staff)
          const cp = iso(lp.gx + 0.15, lp.gy + 0.14, 0);
          if (!drawAnchoredSprite(ctx, staffImg, cp.x, cp.y - 4, 24)) {
            ctx.beginPath();
            ctx.arc(cp.x, cp.y - 16, 3.8, 0, Math.PI * 2);
            ctx.fillStyle = '#FFE082';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        } else {
          drawIsoRect(ctx, lp.gx - 0.3, lp.gy - 0.22, 0.6, 0.44, 'rgba(148,163,184,0.2)', '#94A3B8', 1.1);
        }
      }

      const kiosks = state.selfCheckout?.kiosks || 0;
      for (let k = 0; k < 4; k++) {
        const kp = getSelfCheckoutCoord(k);
        const sc = iso(kp.gx, kp.gy);
        if (!isVisible(sc.x, sc.y, 95)) continue;
        if (k < kiosks) {
          const kAnchor = iso(kp.gx, kp.gy + 0.28, 0);
          if (!drawAnchoredSprite(ctx, selfKioskImg, kAnchor.x, kAnchor.y, 44, checkoutBounce.sx, checkoutBounce.sy)) {
            drawIsoBox(ctx, kp.gx - 0.26, kp.gy - 0.22, 0.52, 0.44, 17, '#38BDF8', '#E0F2FE', '#7DD3FC', INK);
          }
        } else {
          drawIsoRect(ctx, kp.gx - 0.26, kp.gy - 0.2, 0.52, 0.4, 'rgba(56,189,248,0.16)', '#38BDF8', 1.1);
        }
      }

      // 6. DANH SÁCH VẼ CHUẨN Y-SORTING (THEO SCREEN-Y) — GỒM CẢ CÂY XANH, ĐÈN ĐƯỜNG, CỔNG CHÀO, ĐÀI PHUN NƯỚC, TRẠM BUS, 12 QUẦY, XE & NPC!
      const drawables = [];

      // 12 Gian hàng
      DEPARTMENTS.forEach((dept) => {
        if (!state.zones?.[dept.zone]) return;
        const centerPt = iso(dept.gx, dept.gy);
        if (!isVisible(centerPt.x, centerPt.y, 170)) return;
        drawables.push({ kind: 'dept', sortY: iso(dept.gx, dept.gy + 0.45).y, obj: dept });
      });

      // Cổng Chào Siêu Thị (prop_arch_gate) ngay cửa kính mặt tiền
      const gatePt = iso(4.85, 9.5);
      if (isVisible(gatePt.x, gatePt.y, 160)) {
        drawables.push({ kind: 'prop_gate', sortY: gatePt.y, obj: { gx: 4.85, gy: 9.5 } });
      }

      // Đài Phun Nước Sảnh Quảng Trường (prop_fountain — giữa 2 cánh bãi đỗ xe)
      const fountPt = iso(5.52, 11.45);
      if (isVisible(fountPt.x, fountPt.y, 140)) {
        drawables.push({ kind: 'prop_fountain', sortY: fountPt.y, obj: { gx: 5.52, gy: 11.45 } });
      }

      // Trạm Xe Bus Du Lịch (prop_bus_stop khi mở từ Chi nhánh 2+)
      if (bIdx >= 1) {
        const bsPt = iso(13.3, 11.4);
        if (isVisible(bsPt.x, bsPt.y, 150)) {
          drawables.push({ kind: 'prop_bus_stop', sortY: bsPt.y, obj: { gx: 13.3, gy: 11.4 } });
        }
      }

      // Cây Xanh & Bồn Hoa (prop_tree_round)
      TREE_POSITIONS.forEach((tp) => {
        const pt = iso(tp.gx, tp.gy);
        if (isVisible(pt.x, pt.y, 120)) {
          drawables.push({ kind: 'prop_tree', sortY: pt.y, obj: tp });
        }
      });

      // Đèn Đường & Ghế Chờ (prop_street_lamp — tự bật quầng sáng vàng ấm ở Chi nhánh 5 Đêm Tokyo!)
      LAMP_POSITIONS.forEach((lp) => {
        const pt = iso(lp.gx, lp.gy);
        if (isVisible(pt.x, pt.y, 120)) {
          drawables.push({ kind: 'prop_lamp', sortY: pt.y, obj: lp });
        }
      });

      // Xe tải giao hàng
      const vanScreen = iso(world.deliveryVanX, 11.65);
      if (isVisible(vanScreen.x, vanScreen.y, 150)) {
        drawables.push({ kind: 'van', sortY: vanScreen.y, obj: world });
      }

      // Xe Bus Du Lịch
      if (world.bus && world.bus.state !== 'idle') {
        const bp = iso(world.bus.gx, world.bus.gy);
        if (isVisible(bp.x, bp.y, 160)) {
          drawables.push({ kind: 'bus', sortY: bp.y, obj: world.bus });
        }
      }

      // Xe Limousine VIP
      if (world.vipActive) {
        const vp = iso(5.2, 15.1);
        if (isVisible(vp.x, vp.y, 150)) {
          drawables.push({ kind: 'vip', sortY: vp.y, obj: world });
        }
      }

      // Xe hơi, Khách, Lao công, Bảo vệ, Trộm, Đánh giá viên
      world.cars.forEach((c) => {
        const sp = iso(c.gx, c.gy);
        if (isVisible(sp.x, sp.y, 100)) drawables.push({ kind: 'car', sortY: sp.y, obj: c });
      });
      world.shoppers.forEach((s) => {
        const sp = iso(s.gx, s.gy);
        if (isVisible(sp.x, sp.y, 85)) drawables.push({ kind: 'shopper', sortY: sp.y, obj: s });
      });
      world.janitors.forEach((j) => {
        const sp = iso(j.gx, j.gy);
        if (isVisible(sp.x, sp.y, 85)) drawables.push({ kind: 'janitor', sortY: sp.y, obj: j });
      });
      world.guards.forEach((g) => {
        const sp = iso(g.gx, g.gy);
        if (isVisible(sp.x, sp.y, 85)) drawables.push({ kind: 'guard', sortY: sp.y, obj: g });
      });
      if (world.thief) {
        const sp = iso(world.thief.gx, world.thief.gy);
        if (isVisible(sp.x, sp.y, 95)) drawables.push({ kind: 'thief', sortY: sp.y, obj: world.thief });
      }
      if (world.inspector) {
        const sp = iso(world.inspector.gx, world.inspector.gy);
        if (isVisible(sp.x, sp.y, 95)) drawables.push({ kind: 'inspector', sortY: sp.y, obj: world.inspector });
      }

      drawables.sort((a, b) => a.sortY - b.sortY);

      // Helper vẽ NPC (ưu tiên Sprite 3D Clay .webp có lật hướng flipX & nhịp nhún 2.5px, fallback Chibi Canvas!)
      const drawNpcSpriteOrFallback = (sp, spriteKey, fallbackColor, phase, flipX = 1, spriteW = 30, isTall = false) => {
        const hop = Math.abs(Math.sin(phase || 0)) * 2.5;
        // Bóng elip mềm dưới chân
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y + 1, 7.5, 3.4, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(74,53,37,0.22)';
        ctx.fill();

        const img = spCache[spriteKey];
        if (drawAnchoredSprite(ctx, img, sp.x, sp.y + 1 - hop, spriteW, 1, 1, flipX || 1)) {
          return true;
        }

        // Fallback Chibi Canvas nếu sprite chưa tải kịp
        const sway = Math.sin(phase || 0) * 0.052;
        ctx.save();
        ctx.translate(sp.x, sp.y - hop);
        ctx.rotate(sway);
        const bh = isTall ? 12 : 10.5;
        const bw = isTall ? 10 : 8.6;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -bh - 1, bw, bh, 4);
        ctx.fillStyle = fallbackColor;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -bh - 4.5, isTall ? 4.6 : 4.3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFE4C4';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return false;
      };

      drawables.forEach(({ kind, obj }) => {
        if (kind === 'prop_gate') {
          const gp = iso(obj.gx, obj.gy + 0.15);
          if (!drawAnchoredSprite(ctx, spCache.prop_arch_gate, gp.x, gp.y, 112)) {
            const slide = world.doorOpenAmount * 0.55;
            drawIsoBox(ctx, 4.1 - slide, 9.35, 0.65, 0.12, 22, '#CFEAF7', '#9AD6F5', '#78C2E6', INK);
            drawIsoBox(ctx, 4.85 + slide, 9.35, 0.65, 0.12, 22, '#CFEAF7', '#9AD6F5', '#78C2E6', INK);
          }
        } else if (kind === 'prop_fountain') {
          const fp = iso(obj.gx, obj.gy + 0.25);
          if (!drawAnchoredSprite(ctx, spCache.prop_fountain, fp.x, fp.y, 64)) {
            ctx.beginPath();
            ctx.ellipse(fp.x, fp.y - 6, 18, 9, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#7DD3FC';
            ctx.fill();
            ctx.strokeStyle = '#E5A93B';
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
        } else if (kind === 'prop_bus_stop') {
          const bp = iso(obj.gx, obj.gy + 0.35);
          if (!drawAnchoredSprite(ctx, spCache.prop_bus_stop, bp.x, bp.y, 92)) {
            drawIsoBox(ctx, 12.2, 10.8, 2.2, 0.6, 20, '#38BDF8', '#E0F2FE', '#BAE6FD', INK);
          }
          const lbl = iso(obj.gx, obj.gy - 0.1, 44);
          drawPillLabel(ctx, lbl.x, lbl.y, 'TRẠM XE BUS VIP', '#38BDF8', '#FFFDF9', INK, 8);
        } else if (kind === 'prop_tree') {
          const tp = iso(obj.gx, obj.gy + 0.2);
          if (!drawAnchoredSprite(ctx, spCache.prop_tree_round, tp.x, tp.y, 58)) {
            ctx.beginPath();
            ctx.arc(tp.x, tp.y - 20, 14, 0, Math.PI * 2);
            ctx.fillStyle = '#7AC98E';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        } else if (kind === 'prop_lamp') {
          const lp = iso(obj.gx, obj.gy + 0.2);
          // Quầng sáng vàng ấm tỏa ra từ bóng đèn đường ở Chi nhánh 5 (Đêm Tokyo)!
          if (isTokyoNight) {
            const rad = ctx.createRadialGradient(lp.x, lp.y - 36, 4, lp.x, lp.y - 30, 44);
            rad.addColorStop(0, 'rgba(255, 224, 120, 0.55)');
            rad.addColorStop(1, 'rgba(255, 224, 120, 0)');
            ctx.fillStyle = rad;
            ctx.beginPath();
            ctx.arc(lp.x, lp.y - 30, 44, 0, Math.PI * 2);
            ctx.fill();
          }
          if (!drawAnchoredSprite(ctx, spCache.prop_street_lamp, lp.x, lp.y, 50)) {
            drawIsoBox(ctx, obj.gx - 0.1, obj.gy - 0.1, 0.2, 0.2, 26, '#FFE082', '#6B4E3D', '#4A3525', INK);
          }
        } else if (kind === 'dept') {
          const dept = obj;
          const ds = state.departments[dept.id] || { level: 0, staff: 1 };
          const isSelected = sel?.type === 'department' && sel.id === dept.id;
          const { stars } = getDeptStarInfo(ds.level);
          const tier = getDeptVisualTier(ds.level);
          const mgr = state.managers?.[dept.id];
          const bScale = getBounceScale(world, `dept_${dept.id}`, now);

          const isBuffed =
            p.activeBuffs?.rushHourActive ||
            (dept.zone === 'zone1' && p.activeBuffs?.zone1SpeedActive) ||
            p.activeBuffs?.zone3TipActive;

          if (isSelected) {
            drawIsoRect(
              ctx,
              dept.gx - 1.6,
              dept.gy - 1.2,
              3.2,
              2.4,
              `rgba(255,224,130,${pulseAlpha})`,
              '#FF9B71',
              2.8
            );
          }

          const borderCol = isSelected
            ? '#FF9B71'
            : tier >= 5
            ? '#F5C451'
            : 'rgba(74,53,37,0.24)';
          drawIsoRect(
            ctx,
            dept.gx - 1.45,
            dept.gy - 1.05,
            2.9,
            2.1,
            ds.level > 0 ? (tier >= 5 ? '#FFF9DF' : dept.accent) : '#EFECE6',
            borderCol,
            isSelected || tier >= 5 ? 3 : 1.3
          );

          if (ds.level <= 0) {
            drawIsoBox(ctx, dept.gx - 0.95, dept.gy - 0.5, 1.9, 1.0, 12, '#FFE066', '#E8A838', '#C98A28', INK);
            const lbl = iso(dept.gx, dept.gy, 26);
            const cost = getDeptSingleLevelCost(dept, 0, bIdx, p.activeBuffs?.zone2DiscountActive);
            drawPillLabel(ctx, lbl.x, lbl.y - 8, dept.shortName, '#FFFDF9', INK, INK, 9);
            drawPillLabel(ctx, lbl.x, lbl.y + 10, `Mở $${formatMoney(cost)}`, '#88C9A1', INK, INK, 9);
          } else {
            if (tier >= 2) {
              drawIsoRect(ctx, dept.gx - 1.25, dept.gy - 0.85, 2.5, 1.7, 'rgba(255,255,255,0.45)', dept.color, 1.2);
            }

            // Nhân viên đứng phía sau quầy (npc_staff 3D Clay!)
            const staffVis = Math.min(4, ds.staff || 1);
            for (let st = 0; st < staffVis; st++) {
              const sx = dept.gx - 0.65 + st * 0.44;
              const sy = dept.gy - 0.72;
              const sp = iso(sx, sy, Math.sin(now / 420 + st) * 1.1);
              if (!drawAnchoredSprite(ctx, staffImg, sp.x, sp.y + 4, 22)) {
                ctx.beginPath();
                ctx.arc(sp.x, sp.y - 12, 3.8, 0, Math.PI * 2);
                ctx.fillStyle = '#FFFDF9';
                ctx.fill();
                ctx.strokeStyle = INK;
                ctx.lineWidth = 1.2;
                ctx.stroke();
              }
            }

            const spriteImg = dept.spriteKey ? spCache[dept.spriteKey] : null;
            const anchor = iso(dept.gx, dept.gy + 0.45, 0);
            const drewSprite = drawAnchoredSprite(
              ctx,
              spriteImg,
              anchor.x,
              anchor.y,
              tier >= 3 ? 124 : 116,
              bScale.sx,
              bScale.sy
            );

            if (!drewSprite) {
              ctx.save();
              ctx.translate(anchor.x, anchor.y);
              ctx.scale(bScale.sx, bScale.sy);
              ctx.translate(-anchor.x, -anchor.y);
              const baseH = tier >= 3 ? 22 : 17;
              drawIsoBox(ctx, dept.gx - 1.0, dept.gy - 0.55, 2.0, 0.95, baseH, dept.color, '#E6BD8E', '#C9986B', INK);
              if (tier >= 2) {
                drawIsoBox(ctx, dept.gx - 0.9, dept.gy - 0.85, 1.8, 0.28, 30, '#FFFDF9', dept.color, dept.color, INK);
              }
              if (tier >= 3) {
                drawIsoBox(ctx, dept.gx - 0.55, dept.gy + 0.42, 1.1, 0.35, 14, '#FFE082', dept.color, dept.color, INK);
              }
              ctx.restore();
            }

            if (tier >= 5 || isBuffed) {
              const spk = iso(dept.gx + Math.sin(now / 360) * 0.7, dept.gy - 0.2, 36 + Math.cos(now / 280) * 5);
              ctx.fillStyle = tier >= 5 ? '#F5C451' : '#FFE066';
              ctx.beginPath();
              ctx.arc(spk.x, spk.y, 3.2, 0, Math.PI * 2);
              ctx.fill();
            }

            const lbl = iso(dept.gx, dept.gy - 0.65, tier >= 4 ? 48 : 38);
            const starStr = stars > 0 ? ` ★${stars}` : '';
            const mgrStr = mgr?.hired ? ' 👑' : '';
            drawPillLabel(
              ctx,
              lbl.x,
              lbl.y,
              `${dept.shortName} Lv.${ds.level}${starStr}${mgrStr}`,
              tier >= 5 ? '#FFE066' : '#FFFDF9',
              INK,
              tier >= 5 ? '#B7791F' : INK,
              8.5
            );
          }
        } else if (kind === 'van') {
          const vanImg = spCache.delivery_van || null;
          const isContainer = (state.delivery?.capacityLv || 1) >= 5;
          const vanAnchor = iso(world.deliveryVanX + 0.1, 11.65, 0);
          const vb = getBounceScale(world, 'delivery', now);
          const drewVan = drawAnchoredSprite(
            ctx,
            vanImg,
            vanAnchor.x,
            vanAnchor.y,
            isContainer ? 104 : 88,
            vb.sx,
            vb.sy
          );
          if (!drewVan) {
            drawIsoBox(ctx, world.deliveryVanX - 0.6, 11.0, isContainer ? 1.7 : 1.3, 0.8, 20, '#FFFDF9', '#FF9B71', '#E87A4D', INK);
          }
          const vanTop = iso(world.deliveryVanX + 0.1, 11.2, 32);
          if (world.deliveryProgress >= 1 && !world.deliveryDispatching) {
            const bounce = Math.sin(now / 180) * 4;
            drawPillLabel(ctx, vanTop.x, vanTop.y - 10 + bounce, 'GIAO HÀNG! +$$', '#FFE066', INK, INK, 9);
          } else {
            ctx.fillStyle = '#FFFDF9';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(vanTop.x - 20, vanTop.y - 4, 40, 7, 3.5);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#88C9A1';
            ctx.beginPath();
            ctx.roundRect(vanTop.x - 19, vanTop.y - 3, 38 * world.deliveryProgress, 5, 2.5);
            ctx.fill();
          }
        } else if (kind === 'bus') {
          const isBusMoving = obj.state === 'arriving' || obj.state === 'leaving';
          const vib = isBusMoving ? Math.sin(obj.phase || 0) * 0.6 : 0;
          const bp = iso(obj.gx, obj.gy + 0.35, vib);
          if (!drawAnchoredSprite(ctx, spCache.bus_tour, bp.x, bp.y, 108, 1, 1, obj.flipX || 1)) {
            drawIsoBox(ctx, obj.gx - 1.1, obj.gy - 0.45, 2.2, 0.9, 19 + vib, '#FFE066', '#38BDF8', '#0284C7', INK);
          }
          const bt = iso(obj.gx, obj.gy, 42);
          drawPillLabel(ctx, bt.x, bt.y, 'BUS DU LỊCH', '#38BDF8', '#FFFDF9', INK, 8.5);
        } else if (kind === 'vip') {
          const vp = iso(5.2, 15.25);
          if (!drawAnchoredSprite(ctx, spCache.car_vip_limo, vp.x, vp.y, 102)) {
            drawIsoBox(ctx, 4.1, 14.8, 2.2, 0.65, 14, '#FFE066', '#E5B437', '#C9961D', INK);
          }
          const vlbl = iso(5.2, 15.1, 36 + Math.sin(now / 200) * 3);
          drawPillLabel(ctx, vlbl.x, vlbl.y, 'VIP LIMO! CHẠM', '#FFE066', INK, INK, 9);
        } else if (kind === 'car') {
          const isMoving = obj.state !== 'parked';
          // Rung động cơ cực nhẹ 0.6px khi chạy, tắt hẳn rung khi đã đỗ trong ô!
          const carVib = isMoving ? Math.sin(obj.bouncePhase || 0) * 0.6 : 0;

          if (isTokyoNight && isMoving) {
            const headPos = iso(obj.gx + Math.cos(obj.angle || 0) * 0.55, obj.gy + Math.sin(obj.angle || 0) * 0.55, 5);
            ctx.beginPath();
            ctx.arc(headPos.x, headPos.y, 12, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 232, 140, 0.34)';
            ctx.fill();
            const tailPos = iso(obj.gx - Math.cos(obj.angle || 0) * 0.45, obj.gy - Math.sin(obj.angle || 0) * 0.45, 5);
            ctx.beginPath();
            ctx.arc(tailPos.x, tailPos.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 90, 95, 0.32)';
            ctx.fill();
          }

          const carAnchor = iso(obj.gx, obj.gy + 0.34, carVib);
          const carImg = spCache[obj.spriteKey || 'car_red'];
          if (!drawAnchoredSprite(ctx, carImg, carAnchor.x, carAnchor.y, 56, 1, 1, obj.flipX || 1)) {
            drawIsoBox(ctx, obj.gx - 0.34, obj.gy - 0.38, 0.68, 0.76, 11 + carVib, obj.color, obj.color, '#4A3525', INK);
            drawIsoBox(ctx, obj.gx - 0.22, obj.gy - 0.22, 0.44, 0.44, 16 + carVib, '#DFF3FA', '#BBE3F5', '#95CCE6', INK);
          }

          if (obj.bubble && obj.bubbleTimer > 0) {
            const bp = iso(obj.gx, obj.gy, 32);
            drawPillLabel(ctx, bp.x, bp.y, obj.bubble, '#FF5A5F', '#FFFDF9', INK, 8.5);
          }
        } else if (kind === 'janitor') {
          drawNpcSpriteOrFallback(iso(obj.gx, obj.gy), 'npc_janitor', '#38BDF8', obj.phase, obj.flipX, 31, false);
        } else if (kind === 'guard') {
          drawNpcSpriteOrFallback(iso(obj.gx, obj.gy), 'npc_security', '#1E3A8A', obj.phase, obj.flipX, 28, true);
        } else if (kind === 'thief') {
          const sp = iso(obj.gx, obj.gy);
          drawNpcSpriteOrFallback(sp, 'npc_thief', '#374151', obj.phase, obj.flipX, 34, true);
          const bounce = Math.sin(now / 120) * 3;
          drawPillLabel(ctx, sp.x, sp.y - 42 + bounce, '! BẮT TRỘM', '#FF5A5F', '#FFFDF9', INK, 8.5);
        } else if (kind === 'inspector') {
          const sp = iso(obj.gx, obj.gy);
          drawNpcSpriteOrFallback(sp, 'npc_inspector', '#FFE066', obj.phase, obj.flipX, 32, true);
          drawPillLabel(ctx, sp.x, sp.y - 40, `★ ĐÁNH GIÁ ${Math.ceil(obj.timeLeft)}s`, '#FFE066', INK, INK, 8.5);
        } else if (kind === 'shopper') {
          const sp = iso(obj.gx, obj.gy);
          const isWalking = obj.state !== 'shopping' && obj.state !== 'checkout';
          // Đẩy xe hàng -> npc_customer_cart; đi vào/xách túi ra -> npc_customer_bag
          const npcKey = obj.hasCart ? 'npc_customer_cart' : 'npc_customer_bag';
          drawNpcSpriteOrFallback(
            sp,
            npcKey,
            obj.color,
            isWalking ? obj.phase : 0,
            obj.flipX,
            obj.hasCart ? 28 : 30,
            false
          );

          if (obj.state === 'shopping' || (obj.state === 'checkout' && obj.progress > 0)) {
            const pct = Math.min(1, obj.progress / Math.max(0.1, obj.maxProgress));
            const ringPop = pct > 0.9 ? 1 + (pct - 0.9) * 1.4 : 1;
            const ringR = 5.4 * ringPop;
            const cy = sp.y - 38;

            ctx.beginPath();
            ctx.arc(sp.x, cy, ringR, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFDF9';
            ctx.fill();
            ctx.strokeStyle = 'rgba(74,53,37,0.22)';
            ctx.lineWidth = 2.2;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(sp.x, cy, ringR - 0.3, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
            ctx.strokeStyle = pct > 0.68 ? '#2E9E5B' : '#38BDF8';
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }
      });

      // 7. TẦNG BẦU TRỜI: KHINH KHÍ CẦU (prop_blimp) & DRONE (drone_delivery + 2 ĐÈN LED XANH NHẤP NHÁY!)
      if ((state.marketing?.blimp || 0) > 0) {
        const blimpZ = 88 + Math.sin(world.blimpPhase || 0) * 7;
        const blimpPos = iso(world.blimpX, -1.5, blimpZ);
        if (isVisible(blimpPos.x, blimpPos.y, 150)) {
          const bShadow = iso(world.blimpX + 1.2, -0.4, 0);
          ctx.beginPath();
          ctx.ellipse(bShadow.x, bShadow.y, 28, 12, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.12)';
          ctx.fill();

          if (!drawAnchoredSprite(ctx, spCache.prop_blimp, blimpPos.x, blimpPos.y + 24, 96, 1, 1, -1)) {
            ctx.beginPath();
            ctx.ellipse(blimpPos.x, blimpPos.y, 34, 17, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#FFB7C5';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      }

      if (world.drone) {
        const dr = world.drone;
        const hoverZ = 68 + Math.sin(dr.phase || 0) * 6;
        const dp = iso(dr.gx, dr.gy, hoverZ);
        if (isVisible(dp.x, dp.y, 110)) {
          // Bóng tròn mờ lệch độ cao dưới đất
          const shadow = iso(dr.gx + 0.8, dr.gy + 0.5, 0);
          ctx.beginPath();
          ctx.ellipse(shadow.x, shadow.y, 13, 6, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.17)';
          ctx.fill();

          const drewDrone = drawAnchoredSprite(
            ctx,
            spCache.drone_delivery,
            dp.x,
            dp.y + 22,
            52,
            1,
            1,
            dr.flipX || -1
          );
          if (!drewDrone) {
            ctx.fillStyle = '#FFE066';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(dp.x - 9, dp.y + 4, 18, 14, 4);
            ctx.fill();
            ctx.stroke();
          }

          // 2 chấm đèn LED xanh nhỏ nhấp nháy ở cánh Drone!
          const ledOn = Math.floor(now / 220) % 2 === 0;
          ctx.fillStyle = ledOn ? '#34D399' : '#38BDF8';
          ctx.beginPath();
          ctx.arc(dp.x - 14, dp.y - 6, 2.6, 0, Math.PI * 2);
          ctx.arc(dp.x + 14, dp.y - 6, 2.6, 0, Math.PI * 2);
          ctx.fill();

          drawPillLabel(ctx, dp.x, dp.y - 26, 'DRONE QUÀ! CHẠM', '#FF9B71', '#FFFDF9', INK, 8.5);
        }
      }

      // 8. CẢNH BÁO NÚT THẮT CỔ CHAI + OBJECT POOL PARTICLES & FLOATERS
      if (world.parkingFullTimer > 0) {
        const pp = iso(5.4, 12.2, 32);
        if (isVisible(pp.x, pp.y, 120)) {
          drawPillLabel(ctx, pp.x, pp.y, 'Bãi đỗ đầy! Mở thêm ô', '#FF5A5F', '#FFFDF9', INK, 9);
        }
      }
      if (world.checkoutCongested) {
        const cp = iso(4.8, 7.6, 32);
        if (isVisible(cp.x, cp.y, 120)) {
          drawPillLabel(ctx, cp.x, cp.y, 'Ùn tắc thu ngân! Mở thêm làn', '#FFE066', INK, INK, 9);
        }
      }

      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const pt = world.particlePool[i];
        if (!pt.active) continue;
        const pos = iso(pt.gx, pt.gy, Math.max(0, pt.gz));
        if (!isVisible(pos.x, pos.y, 50)) continue;
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pt.size * (pt.kind === 'dust' ? 1.4 - alpha * 0.5 : alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (let i = 0; i < FLOATER_POOL_SIZE; i++) {
        const f = world.floaterPool[i];
        if (!f.active) continue;
        const fp = iso(f.gx, f.gy, f.gz);
        if (!isVisible(fp.x, fp.y, 100)) continue;
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        drawPillLabel(ctx, fp.x, fp.y, f.text, '#E6F7EC', f.color, '#4F9A6D', 9.5);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [worldRef, stateRef]);

  // Momentum Panning + Focal-Point Pinch-to-Zoom
  const onPointerDown = (e) => {
    const cam = camRef.current;
    cam.dragging = true;
    cam.jumpAnim = null;
    cam.movedDist = 0;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.lastTime = performance.now();
    cam.velSamples = [];
    cam.vx = 0;
    cam.vy = 0;
  };

  const onPointerMove = (e) => {
    const cam = camRef.current;
    if (!cam.dragging || cam.pinchDist > 0) return;
    const now = performance.now();
    const dx = e.clientX - cam.lastX;
    const dy = e.clientY - cam.lastY;
    const dtSec = Math.max(0.008, (now - cam.lastTime) / 1000);
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.lastTime = now;
    cam.movedDist += Math.hypot(dx, dy);

    const wdx = dx / cam.zoom;
    const wdy = dy / cam.zoom;
    cam.x += wdx;
    cam.y += wdy;

    cam.velSamples.push({ vx: wdx / dtSec, vy: wdy / dtSec });
    if (cam.velSamples.length > 3) cam.velSamples.shift();
  };

  const onPointerUp = (e) => {
    const cam = camRef.current;
    const wasTap = cam.dragging && cam.movedDist < 10 && cam.pinchDist === 0;
    cam.dragging = false;

    if (wasTap) {
      cam.vx = 0;
      cam.vy = 0;
      handleTapAtScreen(e.clientX, e.clientY);
    } else if (cam.velSamples.length > 0) {
      let sumVx = 0;
      let sumVy = 0;
      cam.velSamples.forEach((s) => {
        sumVx += s.vx;
        sumVy += s.vy;
      });
      cam.vx = Math.max(-1400, Math.min(1400, sumVx / cam.velSamples.length));
      cam.vy = Math.max(-1400, Math.min(1400, sumVy / cam.velSamples.length));
    }
    cam.velSamples = [];
  };

  const onTouchMove = (e) => {
    if (e.touches.length === 2) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
      const midX = (t0.clientX + t1.clientX) / 2 - rect.left;
      const midY = (t0.clientY + t1.clientY) / 2 - rect.top;

      const cam = camRef.current;
      cam.jumpAnim = null;
      cam.dragging = false;

      if (cam.pinchDist > 0 && dist > 0) {
        const oldZoom = cam.zoom;
        const newZoom = Math.max(0.55, Math.min(1.35, oldZoom * (dist / cam.pinchDist)));
        const wx = (midX - rect.width / 2) / oldZoom - cam.x;
        const wy = (midY - rect.height / 2) / oldZoom - cam.y;
        cam.zoom = newZoom;
        cam.x = (midX - rect.width / 2) / newZoom - wx;
        cam.y = (midY - rect.height / 2) / newZoom - wy;
      }
      cam.pinchDist = dist;
    }
  };

  const onTouchEnd = (e) => {
    if (e.touches.length < 2) {
      camRef.current.pinchDist = 0;
    }
  };

  return (
    <canvas
      ref={canvasRef}
      style={{ touchAction: 'none' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        camRef.current.dragging = false;
        camRef.current.velSamples = [];
      }}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      className="fixed inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing"
    />
  );
}
