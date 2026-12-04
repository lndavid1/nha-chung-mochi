import React, { useEffect, useRef } from 'react';
import availableAssets from '../../../data/availableAssets.json';
import {
  ISO_LAYOUT,
  PARKING_SLOTS,
  ZONES,
  DEPARTMENTS,
  BRANCHES,
  getParkingSlotCoord,
  getCheckoutLaneCoord,
  getSelfCheckoutCoord,
  getDeptStarInfo,
  getDeptVisualTier,
  getDeptSingleLevelCost,
  getZoneLicenseCost,
  formatMoney
} from './tycoonConfig';
import {
  FLOATER_POOL_SIZE,
  PARTICLE_POOL_SIZE,
  stepSimulation,
  triggerBuildingBounce
} from './tycoonEngine';

const TILE_W = ISO_LAYOUT.tileW;
const TILE_H = ISO_LAYOUT.tileH;
const INK = '#4A3525';

// Khung Offscreen Canvas Cache phủ rộng ra ngoài mép pan/zoom 0.55x (không bao giờ thấy khoảng trống cụt lửng!)
const BG_ORIGIN_X = -1520;
const BG_ORIGIN_Y = -320;
const BG_WORLD_W = 3040;
const BG_WORLD_H = 1520;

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

// =========================================================================
// VẼ SPRITE 3D CLAY NEO CHUẨN TÂM ĐÁY (anchorX = 0.5, anchorY ∈ [0.80, 0.88])
// Điểm (0.5 * drawW, anchorY * drawH) trên ảnh khớp 100% lên tọa độ (screenX, screenY)!
// =========================================================================
function drawIsoSprite(
  ctx,
  img,
  screenX,
  screenY,
  drawWidth,
  anchorY = 0.84,
  flipX = 1,
  scaleX = 1,
  scaleY = 1
) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const aspect = img.naturalHeight / img.naturalWidth;
  const drawW = drawWidth * scaleX;
  const drawH = drawWidth * aspect * scaleY;
  const dx = -drawW * 0.5;
  const dy = -drawH * anchorY;

  if (flipX === 1) {
    ctx.drawImage(img, screenX + dx, screenY + dy, drawW, drawH);
  } else {
    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.scale(flipX, 1);
    ctx.drawImage(img, dx, dy, drawW, drawH);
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

  drawIsoPoly(ctx, [b4, b3, t3, t4], leftCol, stroke, 1.35);
  drawIsoPoly(ctx, [b2, b3, t3, t2], rightCol, stroke, 1.35);
  drawIsoPoly(ctx, [t1, t2, t3, t4], topCol, stroke, 1.35);
}

function drawPillLabel(ctx, x, y, text, bg = '#FFFDF9', fg = INK, border = INK, fontSize = 9.2) {
  ctx.font = `900 ${fontSize}px Nunito, sans-serif`;
  const w = ctx.measureText(text).width + 12;
  const h = fontSize + 7.5;
  const rx = x - w / 2;
  const ry = y - h / 2;

  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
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
// Khớp 100% theo ISO_LAYOUT — Single Source of Truth!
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
  const L = ISO_LAYOUT;

  // 0. LỀ ĐÔ THỊ & CẢNH QUAN BAO QUANH 4 CẠNH BẢN ĐỒ
  const outerPalette = [
    { base: '#BBE6AC', patch: '#A8DC96', curb: '#EFE8DC' }, // CN1: Công viên cỏ sáng
    { base: '#EED2A4', patch: '#E3BE86', curb: '#F3E8DA' }, // CN2: Sân gạch ấm mùa thu
    { base: '#CBDCEB', patch: '#B8CDE0', curb: '#E6ECF2' }, // CN3: Phố hiện đại
    { base: '#F5E4BE', patch: '#E9D4A4', curb: '#FFF7E8' }, // CN4: Bờ cát biển đảo
    { base: '#382E5E', patch: '#443772', curb: '#5A4E82' }, // CN5: Phố đêm Tokyo
    { base: '#F4E6C3', patch: '#EAD4A2', curb: '#F8DF98' } // CN6: Cẩm thạch hoàng kim
  ][bIdx] || { base: '#BBE6AC', patch: '#A8DC96', curb: '#EFE8DC' };

  drawIsoRect(ctx, -18, -10, 50, 40, outerPalette.base);

  // Họa tiết cảnh quan ngoại vi nhẹ mắt quanh 4 biên
  for (let gx = -16; gx <= 28; gx += 4) {
    for (let gy = -8; gy <= 26; gy += 4) {
      if (gx > -10 && gx < 20 && gy > -1 && gy < 22) continue;
      drawIsoRect(ctx, gx, gy, 2.2, 2.2, outerPalette.patch);
    }
  }

  // Bờ biển xanh ngọc phía dưới cho Chi nhánh 4 (Mall Biển Đảo)
  if (bIdx === 3) {
    drawIsoRect(ctx, -18, 22.1, 50, 8.5, '#67D4E8', '#A5F3FC', 2.2);
    drawIsoRect(ctx, -18, 21.9, 50, 0.45, 'rgba(255,255,255,0.65)');
  }

  const sidewalkFill = bIdx === 4 ? '#4F4473' : outerPalette.curb;
  const sidewalkStroke = bIdx === 4 ? '#F472B6' : '#BFB4A6';

  // 1. VỈA HÈ MẶT TIỀN (gy: 10.6..12.75) & QUẢNG TRƯỜNG ĐÀI PHUN NƯỚC TRÒN
  drawIsoRect(
    ctx,
    L.sidewalk.minX,
    L.sidewalk.minY,
    L.sidewalk.maxX - L.sidewalk.minX,
    L.sidewalk.maxY - L.sidewalk.minY,
    sidewalkFill,
    sidewalkStroke,
    1.6
  );

  // Quảng trường tròn riêng cho Đài Phun Nước ở góc phải vỉa hè mặt tiền (cách bãi xe > 2.2 ô!)
  const fCenter = iso(L.fountain.gx, L.fountain.gy);
  const fRadX = L.fountain.plazaRadius * TILE_W * 1.15;
  const fRadY = L.fountain.plazaRadius * TILE_H * 1.15;
  ctx.beginPath();
  ctx.ellipse(fCenter.x, fCenter.y, fRadX, fRadY, 0, 0, Math.PI * 2);
  ctx.fillStyle = bIdx === 4 ? '#645896' : '#FFFDF9';
  ctx.fill();
  ctx.strokeStyle = bIdx === 4 ? '#F472B6' : '#C9B9A6';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(fCenter.x, fCenter.y, fRadX * 0.78, fRadY * 0.78, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(74,53,37,0.16)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 2. ĐƯỜNG NHỰA 2 LÀN CHÍNH (gy: 17.75..20.6) + VỈA HÈ ĐỐI DIỆN
  drawIsoRect(
    ctx,
    L.road.minX,
    L.road.minY,
    L.road.maxX - L.road.minX,
    L.road.maxY - L.road.minY,
    branch.roadColor,
    '#374151',
    1.6
  );
  // Vỉa hè đối diện bên kia đường
  drawIsoRect(
    ctx,
    L.road.minX,
    L.road.maxY,
    L.road.maxX - L.road.minX,
    1.4,
    sidewalkFill,
    sidewalkStroke,
    1.4
  );

  // Vạch kẻ đường trắng đứt khúc chia 2 làn ngược chiều
  for (let rx = L.road.minX + 1.5; rx < L.road.maxX - 1.5; rx += 1.9) {
    // Chừa trống khu vực vạch sang đường chính
    if (rx > 3.6 && rx < 6.0) continue;
    drawIsoRect(ctx, rx, L.road.centerLineY, 0.95, 0.14, '#FFFDF9');
  }

  // Làn rẽ tách biệt từ đường nhựa vào Bãi Xe Trái, Bãi Xe Phải & Vịnh Xe Tải
  drawIsoRect(ctx, 1.0, L.road.minY - 0.35, 1.6, 0.55, branch.apronColor);
  drawIsoRect(ctx, 7.4, L.road.minY - 0.35, 1.6, 0.55, branch.apronColor);
  drawIsoRect(ctx, -5.2, L.road.minY - 0.35, 1.8, 0.55, '#CBD5E1');

  // 3. BÃI ĐỖ XE 2 CÁNH TRÁI & PHẢI (40 Ô — TÂM Ô TRÙNG KHỚP 100% PARKING_SLOTS!)
  const lw = L.parking.leftWing;
  const rw = L.parking.rightWing;
  drawIsoRect(ctx, lw.minX, lw.minY, lw.maxX - lw.minX, lw.maxY - lw.minY, branch.apronColor, '#94A3B8', 1.6);
  drawIsoRect(ctx, rw.minX, rw.minY, rw.maxX - rw.minX, rw.maxY - rw.minY, branch.apronColor, '#94A3B8', 1.6);

  const halfW = L.parking.slotW * 0.5;
  const halfH = L.parking.slotH * 0.5;
  for (let i = 0; i < PARKING_SLOTS.length; i++) {
    const sp = PARKING_SLOTS[i];
    const isUnlocked = i < unlockedSlots;
    drawIsoRect(
      ctx,
      sp.gx - halfW,
      sp.gy - halfH,
      L.parking.slotW,
      L.parking.slotH,
      isUnlocked ? '#EDF2F7' : '#CBD5E1',
      isUnlocked ? '#FFFFFF' : '#94A3B8',
      isUnlocked ? 1.6 : 0.9
    );
  }

  // 4. LỐI ĐI BỘ TRUNG TÂM RỘNG RÃI (gx: 3.95..6.05) + VẠCH SANG ĐƯỜNG ZEBRA NGOÀI TRỜI 100%!
  const cw = L.centralWalkway;
  drawIsoRect(ctx, cw.minX, cw.minY, cw.maxX - cw.minX, cw.maxY - cw.minY, '#FAF5EC', '#D6C9B8', 1.4);

  // Vạch sang đường Zebra 1: nối 2 cánh bãi xe qua Lối đi trung tâm ở đầu bãi xe (ngoài trời!)
  for (let z = 0; z < 5; z++) {
    drawIsoRect(ctx, 4.18 + z * 0.35, 12.88, 0.19, 0.62, '#FFFFFF');
  }
  // Vạch sang đường Zebra 2: băng qua mặt đường nhựa (ngoài trời!)
  for (let z = 0; z < 6; z++) {
    drawIsoRect(ctx, 4.12 + z * 0.31, L.road.minY + 0.32, 0.17, 2.2, '#FFFFFF');
  }

  // Hàng cột chắn xe (Bollards) dọc mép đường nhựa của 2 bãi xe (chừa lối rẽ vào!)
  for (let bx = lw.minX + 0.25; bx <= lw.maxX - 0.25; bx += 0.95) {
    if (bx >= 0.85 && bx <= 2.75) continue;
    drawIsoBox(ctx, bx, L.road.minY - 0.2, 0.14, 0.14, 6, '#FFE066', '#E87A4D', '#C96134', INK);
  }
  for (let bx = rw.minX + 0.25; bx <= rw.maxX - 0.25; bx += 0.95) {
    if (bx >= 7.25 && bx <= 9.15) continue;
    drawIsoBox(ctx, bx, L.road.minY - 0.2, 0.14, 0.14, 6, '#FFE066', '#E87A4D', '#C96134', INK);
  }

  // Mái che Năng Lượng Mặt Trời từ 24 ô
  if (unlockedSlots >= 24) {
    drawIsoPoly(
      ctx,
      [iso(lw.minX + 0.2, lw.minY + 0.2, 22), iso(lw.maxX - 0.2, lw.minY + 0.2, 22), iso(lw.maxX - 0.2, lw.maxY - 0.2, 22), iso(lw.minX + 0.2, lw.maxY - 0.2, 22)],
      'rgba(46, 134, 193, 0.26)',
      '#2E86C1',
      1.5
    );
    if (unlockedSlots >= 32) {
      drawIsoPoly(
        ctx,
        [iso(rw.minX + 0.2, rw.minY + 0.2, 22), iso(rw.maxX - 0.2, rw.minY + 0.2, 22), iso(rw.maxX - 0.2, rw.maxY - 0.2, 22), iso(rw.minX + 0.2, rw.maxY - 0.2, 22)],
        'rgba(46, 134, 193, 0.26)',
        '#2E86C1',
        1.5
      );
    }
  }

  // 5. VỊNH ĐỖ XE TẢI GIAO HÀNG & SÂN ĐÁP DRONE LÁT XI-MĂNG RIÊNG (CÁNH TRÁI NỐI ĐƯỜNG NHỰA)
  const db = L.deliveryBay;
  drawIsoRect(ctx, db.minX, db.minY, db.maxX - db.minX, db.maxY - db.minY, '#DCE3EC', '#94A3B8', 1.6);
  // Khung sơn vàng vị trí đỗ xe tải khớp đúng (vanGx, vanGy)
  drawIsoRect(ctx, db.vanGx - 0.9, db.vanGy - 1.1, 1.8, 2.2, '#E2E8F0', '#F59E0B', 1.6);
  // Sân đáp Drone
  drawIsoRect(ctx, db.dronePadGx - 0.55, db.dronePadGy - 0.55, 1.1, 1.1, '#FFF8F0', '#E87A4D', 1.6);
  const padPos = iso(db.dronePadGx, db.dronePadGy);
  drawPillLabel(ctx, padPos.x, padPos.y, 'DRONE', '#FFE082', INK, INK, 7.2);

  // 6. VỊNH TRẠM XE BUS DU LỊCH SÁT MÉP ĐƯỜNG NHỰA CÁNH PHẢI (CHI NHÁNH 2+)
  if (bIdx >= 1) {
    const bs = L.busStop;
    drawIsoRect(
      ctx,
      bs.bayMinX,
      bs.bayMinY,
      bs.bayMaxX - bs.bayMinX,
      bs.bayMaxY - bs.bayMinY,
      '#DBEAFE',
      '#38BDF8',
      1.6
    );
    // Vạch sang đường ngoài trời từ vịnh xe bus nối vào vỉa hè phải
    for (let z = 0; z < 4; z++) {
      drawIsoRect(ctx, bs.bayMinX - 0.6, bs.bayMinY + 0.25 + z * 0.34, 0.45, 0.18, '#FFFFFF');
    }
  }

  // 7. SẢNH THANH TOÁN & 3 KHU VỰC NỘI THẤT SIÊU THỊ (BÊN TRONG TƯỜNG MẶT TIỀN gy <= 10.6!)
  const hallMinX = state.zones?.zone2 ? L.zones.zone2.minX : L.zones.zone1.minX;
  const hallMaxX = state.zones?.zone3 ? L.zones.zone3.maxX : L.zones.zone1.maxX;

  // Nền sảnh thu ngân bên trong siêu thị (gy: 7.2..10.6)
  drawIsoRect(ctx, hallMinX, L.hall.minY, hallMaxX - hallMinX, L.hall.maxY - L.hall.minY, '#FFFDF9', INK, 2);

  // Khu 1 Trung tâm (gx: 0..10, gy: 0..7.2) + lưới gạch lát sàn sạch
  const z1 = L.zones.zone1;
  drawIsoRect(ctx, z1.minX, z1.minY, z1.maxX - z1.minX, z1.maxY - z1.minY, '#FFFDF9', INK, 2);
  ctx.strokeStyle = 'rgba(74,53,37,0.045)';
  ctx.lineWidth = 1;
  for (let gx = 1; gx < 10; gx++) {
    const a = iso(gx, 0);
    const b = iso(gx, L.hall.maxY);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // Thảm lối đi trung tâm bên trong siêu thị (dẫn từ Cổng chính vào Lối đi rộng 2.4 ô)
  drawIsoRect(ctx, 4.15, 0.4, 1.7, 10.1, 'rgba(255,224,130,0.16)');
  drawIsoRect(ctx, hallMinX + 0.4, L.aisles.concourseY - 0.45, hallMaxX - hallMinX - 0.8, 0.9, 'rgba(255,224,130,0.14)');

  // Tường hậu & tường bên Khu 1
  drawIsoBox(ctx, z1.minX, -0.28, z1.maxX - z1.minX, 0.28, 36, branch.roofColor, '#E2F1FA', '#C7E3F5', INK);
  if (!state.zones?.zone2) {
    drawIsoBox(ctx, z1.minX - 0.28, 0, 0.28, L.hall.maxY, 36, branch.roofColor, '#D4EAF7', '#B9DCF2', INK);
  }
  if (!state.zones?.zone3) {
    drawIsoBox(ctx, z1.maxX, 0, 0.28, L.hall.maxY, 24, branch.roofColor, '#D4EAF7', '#B9DCF2', INK);
  }

  // Khu 2 Cánh Trái
  const z2 = L.zones.zone2;
  if (state.zones?.zone2) {
    drawIsoRect(ctx, z2.minX, z2.minY, z2.maxX - z2.minX, z2.maxY - z2.minY, '#FFF7F9', INK, 2);
    drawIsoBox(ctx, z2.minX, -0.28, z2.maxX - z2.minX, 0.28, 36, '#FFB7C5', '#FCE8F0', '#F7D4E2', INK);
    drawIsoBox(ctx, z2.minX - 0.28, 0, 0.28, L.hall.maxY, 36, '#FFB7C5', '#FCE8F0', '#F7D4E2', INK);
    const z2Sign = iso(-4.5, -0.1, 44);
    drawPillLabel(ctx, z2Sign.x, z2Sign.y, 'KHU 2 • ĐỜI SỐNG & GIẢI TRÍ', '#FFB7C5', INK, INK, 8.8);
  } else {
    drawIsoRect(ctx, z2.minX + 0.3, 0.2, z2.maxX - z2.minX - 0.7, 6.8, 'rgba(255,247,249,0.52)', '#FF9B71', 2);
  }

  // Khu 3 Cánh Phải
  const z3 = L.zones.zone3;
  if (state.zones?.zone3) {
    drawIsoRect(ctx, z3.minX, z3.minY, z3.maxX - z3.minX, z3.maxY - z3.minY, '#FBF7FF', INK, 2);
    drawIsoBox(ctx, z3.minX, -0.28, z3.maxX - z3.minX, 0.28, 36, '#C792EA', '#F3E5FD', '#E4CCFA', INK);
    drawIsoBox(ctx, z3.maxX, 0, 0.28, L.hall.maxY, 24, '#C792EA', '#F3E5FD', '#E4CCFA', INK);
    const z3Sign = iso(14.5, -0.1, 44);
    drawPillLabel(ctx, z3Sign.x, z3Sign.y, 'KHU 3 • THƯƠNG MẠI CAO CẤP', '#C792EA', '#FFFDF9', INK, 8.8);
  } else {
    drawIsoRect(ctx, z3.minX + 0.4, 0.2, z3.maxX - z3.minX - 0.7, 6.8, 'rgba(251,247,255,0.52)', '#C792EA', 2);
  }

  // Biển hiệu MOCHI MART trung tâm trên mái sau
  const signPos = iso(L.centerX, -0.1, 46);
  drawPillLabel(
    ctx,
    signPos.x,
    signPos.y,
    `MOCHI MART • ${branch.name.toUpperCase()}`,
    branch.roofColor,
    '#FFFDF9',
    INK,
    9.5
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
  const isoDebugRef = useRef(
    typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('isoDebug') === '1'
  );

  // Camera khởi tạo căn giữa đẹp từ Cổng Chào + Thu Ngân + Khu 1
  const initFocus = iso(5.0, 9.2);
  const camRef = useRef({
    x: -initFocus.x,
    y: -initFocus.y + 30,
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

  // Preload toàn bộ 34 sprite .webp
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

  // Hit-test chính xác dựa 100% theo ISO_LAYOUT (vùng chạm tối thiểu >= 32px cho Trộm & Drone!)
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
    const L = ISO_LAYOUT;

    // 1. Drone Giao Nhanh trên bầu trời
    if (world.drone) {
      const hoverZ = 68 + Math.sin(world.drone.phase || 0) * 6;
      const dp = iso(world.drone.gx, world.drone.gy, hoverZ);
      if (Math.hypot(wx - dp.x, wy - dp.y) <= 46) {
        if (p.onTapDrone) p.onTapDrone();
        return;
      }
    }

    // 2. Kẻ Trộm Vặt (vùng chạm rộng >= 34px màn hình!)
    if (world.thief) {
      const tp = iso(world.thief.gx, world.thief.gy, 12);
      const screenHitDist = Math.hypot((wx - tp.x) * cam.zoom, (wy - tp.y) * cam.zoom);
      if (screenHitDist <= 34 || Math.hypot(gx - world.thief.gx, gy - world.thief.gy) <= 1.3) {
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
    if (world.vipActive && Math.hypot(gx - L.road.vipStopGx, gy - L.road.vipStopGy) < 1.6) {
      if (p.onTapVipCar) p.onTapVipCar();
      return;
    }

    // 5. Khu Kho & Vịnh Xe Tải Giao Hàng
    const db = L.deliveryBay;
    if (gx >= db.minX && gx <= db.maxX && gy >= db.minY && gy <= db.maxY) {
      triggerBuildingBounce(world, 'delivery');
      if (world.deliveryProgress >= 1 && p.onTapDeliveryVan) {
        p.onTapDeliveryVan();
      } else if (p.onSelectTarget) {
        p.onSelectTarget({ type: 'delivery' });
      }
      return;
    }

    // 6. Khu 2 / Khu 3 chưa mở
    if (!state.zones?.zone2 && gx >= L.zones.zone2.minX && gx < 0 && gy >= 0 && gy <= L.zones.zone2.maxY) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'zone', id: 'zone2' });
      return;
    }
    if (!state.zones?.zone3 && gx > 10 && gx <= L.zones.zone3.maxX && gy >= 0 && gy <= L.zones.zone3.maxY) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'zone', id: 'zone3' });
      return;
    }

    // 7. 12 Gian hàng (cùng tâm (dept.gx, dept.gy) với bệ vàng và sprite .webp!)
    for (const dept of DEPARTMENTS) {
      if (!state.zones?.[dept.zone]) continue;
      if (Math.abs(gx - dept.gx) <= 1.35 && Math.abs(gy - dept.gy) <= 1.1) {
        triggerBuildingBounce(world, `dept_${dept.id}`);
        if (p.onSelectTarget) p.onSelectTarget({ type: 'department', id: dept.id });
        return;
      }
    }

    // 8. Sảnh Thanh Toán (bên trong tường mặt tiền gy: 7.2..10.6)
    const hallMinX = state.zones?.zone2 ? L.zones.zone2.minX : L.zones.zone1.minX;
    const hallMaxX = state.zones?.zone3 ? L.zones.zone3.maxX : L.zones.zone1.maxX;
    if (gx >= hallMinX && gx <= hallMaxX && gy >= L.hall.minY && gy <= L.hall.maxY) {
      triggerBuildingBounce(world, 'checkout');
      if (p.onSelectTarget) p.onSelectTarget({ type: 'checkout' });
      return;
    }

    // 9. Bãi Đỗ Xe 2 cánh (40 ô)
    const lw = L.parking.leftWing;
    const rw = L.parking.rightWing;
    if (
      (gx >= lw.minX && gx <= lw.maxX && gy >= lw.minY && gy <= lw.maxY) ||
      (gx >= rw.minX && gx <= rw.maxX && gy >= rw.minY && gy <= rw.maxY)
    ) {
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
    let logicalW = window.innerWidth;
    let logicalH = Math.max(window.innerHeight, document.documentElement.clientHeight);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vvH = window.visualViewport ? window.visualViewport.height : 0;
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, document.documentElement.clientHeight, vvH);
      logicalW = w;
      logicalH = h;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resize);
    }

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
      const L = ISO_LAYOUT;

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

        // Biên đàn hồi phủ trọn toàn bộ bản đồ mở rộng
        if (cam.x < -700) {
          cam.x += (-700 - cam.x) * Math.min(1, dt * 12);
          cam.vx *= 0.6;
        } else if (cam.x > 740) {
          cam.x += (740 - cam.x) * Math.min(1, dt * 12);
          cam.vx *= 0.6;
        }
        if (cam.y < -560) {
          cam.y += (-560 - cam.y) * Math.min(1, dt * 12);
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
        for (const zc of L.zoneCenters) {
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

      const W = logicalW;
      const H = logicalH;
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
      const hallMinX = state.zones?.zone2 ? L.zones.zone2.minX : L.zones.zone1.minX;
      const hallMaxX = state.zones?.zone3 ? L.zones.zone3.maxX : L.zones.zone1.maxX;

      if (sel?.type === 'parking') {
        const lw = L.parking.leftWing;
        const rw = L.parking.rightWing;
        drawIsoRect(ctx, lw.minX, lw.minY, lw.maxX - lw.minX, lw.maxY - lw.minY, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.8);
        drawIsoRect(ctx, rw.minX, rw.minY, rw.maxX - rw.minX, rw.maxY - rw.minY, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.8);
      }
      if (sel?.type === 'delivery') {
        const db = L.deliveryBay;
        drawIsoRect(ctx, db.minX, db.minY, db.maxX - db.minX, db.maxY - db.minY, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.8);
      }
      if (sel?.type === 'checkout') {
        drawIsoRect(ctx, 0.2, L.hall.minY + 0.15, 9.6, L.hall.maxY - L.hall.minY - 0.3, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.8);
      }

      // Viền sáng mái siêu thị khi bật Flash Sale / Kỹ năng Quản lý
      const anyBoostActive =
        p.activeBuffs?.rushHourActive ||
        p.activeBuffs?.zone1SpeedActive ||
        p.activeBuffs?.zone2DiscountActive ||
        p.activeBuffs?.zone3TipActive;
      if (anyBoostActive) {
        const glowAlpha = 0.32 + Math.sin(now / 220) * 0.16;
        const rA = iso(hallMinX, -0.15, 37);
        const rB = iso(hallMaxX, -0.15, 37);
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

      // Nhãn mở rộng Khu 2 / Khu 3
      if (!state.zones?.zone2) {
        const z2c = iso(-4.5, 3.6);
        if (isVisible(z2c.x, z2c.y, 180)) {
          const z2Def = ZONES[1];
          const z2Cost = getZoneLicenseCost(z2Def, state);
          drawPillLabel(ctx, z2c.x, z2c.y - 10, 'MỞ RỘNG KHU 2 (CÁNH TRÁI)', '#FFB7C5', INK, INK, 9);
          drawPillLabel(ctx, z2c.x, z2c.y + 10, `Giấy phép $${formatMoney(z2Cost)} • ★${z2Def.reqStars}`, '#FFE082', INK, INK, 8.8);
        }
      }
      if (!state.zones?.zone3) {
        const z3c = iso(14.5, 3.6);
        if (isVisible(z3c.x, z3c.y, 180)) {
          const z3Def = ZONES[2];
          const z3Cost = getZoneLicenseCost(z3Def, state);
          drawPillLabel(ctx, z3c.x, z3c.y - 10, 'MỞ RỘNG KHU 3 (CÁNH PHẢI)', '#C792EA', '#FFFDF9', INK, 9);
          drawPillLabel(ctx, z3c.x, z3c.y + 10, `Giấy phép $${formatMoney(z3Cost)} • ★${z3Def.reqStars}`, '#FFE082', INK, INK, 8.8);
        }
      }

      // Ô sàn mờ rất nhẹ đánh dấu vị trí làn thu ngân / tự thanh toán chưa mở (bên trong sảnh, KHÔNG giống vạch sang đường!)
      const lanes = state.checkout?.lanes || 1;
      for (let l = lanes; l < 10; l++) {
        const lp = getCheckoutLaneCoord(l);
        const sc = iso(lp.gx, lp.gy);
        if (!isVisible(sc.x, sc.y, 80)) continue;
        drawIsoRect(ctx, lp.gx - 0.25, lp.gy - 0.25, 0.5, 0.5, 'rgba(203,213,225,0.22)', 'rgba(148,163,184,0.35)', 0.9);
      }
      const kiosks = state.selfCheckout?.kiosks || 0;
      for (let k = kiosks; k < 4; k++) {
        const kp = getSelfCheckoutCoord(k);
        const sc = iso(kp.gx, kp.gy);
        if (!isVisible(sc.x, sc.y, 80)) continue;
        drawIsoRect(ctx, kp.gx - 0.22, kp.gy - 0.2, 0.44, 0.4, 'rgba(56,189,248,0.12)', 'rgba(56,189,248,0.32)', 0.9);
      }

      // 4. RÁC THẢI TRÊN SÀN
      world.trashes.forEach((tr) => {
        const tp = iso(tr.gx, tr.gy, 0);
        if (!isVisible(tp.x, tp.y, 50)) return;
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y, 6.5, 3.8, 0, 0, Math.PI * 2);
        ctx.fillStyle = tr.kind === 0 ? '#A37B5C' : tr.kind === 1 ? '#D97706' : '#94A3B8';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.arc(tp.x + 3.5, tp.y - 3.5 + Math.sin(now / 260) * 1.1, 2.0, 0, Math.PI * 2);
        ctx.fill();
      });

      // 5. DANH SÁCH VẼ THỐNG NHẤT CHUẨN Y-SORTING THEO DEPTH = gx + gy (ĐIỂM NEO ĐÁY)!
      // Gồm: Tường Mặt Tiền, Cổng Chào, 12 Quầy, Thu Ngân + Nhân viên, Tự Thanh Toán, Đài Phun, Trạm Bus, Cây, Đèn, Xe & Toàn bộ NPC!
      const drawables = [];
      const pushDrawable = (kind, gx, gy, obj, depthBias = 0) => {
        drawables.push({ kind, depth: gx + gy + depthBias, obj });
      };

      // 5a. Bức tường mặt tiền tại gy = 10.6 (chừa cửa ra vào gx: 3.8..6.2 — chia nhỏ đoạn để Y-sort chính xác!)
      const pushWallStrip = (startGx, endGx, topCol) => {
        const step = 1.9;
        for (let x = startGx; x < endGx - 0.01; x += step) {
          const w = Math.min(step, endGx - x);
          const midX = x + w * 0.5;
          const pt = iso(midX, L.hall.frontWallY);
          if (isVisible(pt.x, pt.y, 120)) {
            pushDrawable('front_wall', midX, L.hall.frontWallY, { gx: x, gw: w, topCol });
          }
        }
      };
      if (state.zones?.zone2) pushWallStrip(L.zones.zone2.minX, 0, '#FFB7C5');
      pushWallStrip(0, L.hall.doorMinX, branch.roofColor);
      pushWallStrip(L.hall.doorMaxX, 10.0, branch.roofColor);
      if (state.zones?.zone3) pushWallStrip(10.0, L.zones.zone3.maxX, '#C792EA');

      // 5b. Cổng Chào Siêu Thị (prop_arch_gate) lồng khít ngay giữa khoảng hở tường mặt tiền (5.0, 10.6)!
      const gatePt = iso(L.gate.gx, L.gate.gy);
      if (isVisible(gatePt.x, gatePt.y, 150)) {
        pushDrawable('prop_gate', L.gate.gx, L.gate.gy, L.gate, 0.08);
      }

      // 5c. 10 Làn Thu Ngân & 4 Máy Tự Thanh Toán (HOÀN TOÀN BÊN TRONG SIÊU THỊ!)
      for (let l = 0; l < lanes; l++) {
        const lp = getCheckoutLaneCoord(l);
        const sc = iso(lp.gx, lp.gy);
        if (!isVisible(sc.x, sc.y, 90)) continue;
        pushDrawable('checkout_lane', lp.gx, lp.gy, lp);
      }
      for (let k = 0; k < kiosks; k++) {
        const kp = getSelfCheckoutCoord(k);
        const sc = iso(kp.gx, kp.gy);
        if (!isVisible(sc.x, sc.y, 90)) continue;
        pushDrawable('self_checkout', kp.gx, kp.gy, kp);
      }

      // 5d. 12 Gian hàng
      DEPARTMENTS.forEach((dept) => {
        if (!state.zones?.[dept.zone]) return;
        const centerPt = iso(dept.gx, dept.gy);
        if (!isVisible(centerPt.x, centerPt.y, 160)) return;
        pushDrawable('dept', dept.gx, dept.gy, dept);
      });

      // 5e. Đài Phun Nước ở Quảng trường tròn góc phải vỉa hè mặt tiền
      const fountPt = iso(L.fountain.gx, L.fountain.gy);
      if (isVisible(fountPt.x, fountPt.y, 120)) {
        pushDrawable('prop_fountain', L.fountain.gx, L.fountain.gy, L.fountain);
      }

      // 5f. Trạm Xe Bus Du Lịch (Chi nhánh 2+)
      if (bIdx >= 1) {
        const bs = L.busStop;
        const bsPt = iso(bs.shelterGx, bs.shelterGy);
        if (isVisible(bsPt.x, bsPt.y, 130)) {
          pushDrawable('prop_bus_stop', bs.shelterGx, bs.shelterGy, { gx: bs.shelterGx, gy: bs.shelterGy });
        }
      }

      // 5g. Cây Xanh & Đèn Đường ngoại vi (100% ở mép vỉa hè / 4 góc khuôn viên)
      L.trees.forEach((tp) => {
        const pt = iso(tp.gx, tp.gy);
        if (isVisible(pt.x, pt.y, 110)) pushDrawable('prop_tree', tp.gx, tp.gy, tp);
      });
      L.lamps.forEach((lp) => {
        const pt = iso(lp.gx, lp.gy);
        if (isVisible(pt.x, pt.y, 110)) pushDrawable('prop_lamp', lp.gx, lp.gy, lp);
      });

      // 5h. Xe tải giao hàng (nằm gọn trong vịnh xi-măng cánh trái)
      const vanY = world.deliveryVanY ?? L.deliveryBay.vanGy;
      const vanScreen = iso(world.deliveryVanX, vanY);
      if (isVisible(vanScreen.x, vanScreen.y, 140)) {
        pushDrawable('van', world.deliveryVanX, vanY, { gx: world.deliveryVanX, gy: vanY });
      }

      // 5i. Xe Bus Du Lịch & Xe Limousine VIP
      if (world.bus && world.bus.state !== 'idle') {
        const bp = iso(world.bus.gx, world.bus.gy);
        if (isVisible(bp.x, bp.y, 150)) pushDrawable('bus', world.bus.gx, world.bus.gy, world.bus);
      }
      if (world.vipActive) {
        const vp = iso(L.road.vipStopGx, L.road.vipStopGy);
        if (isVisible(vp.x, vp.y, 140)) {
          pushDrawable('vip', L.road.vipStopGx, L.road.vipStopGy, {
            gx: L.road.vipStopGx,
            gy: L.road.vipStopGy
          });
        }
      }

      // 5j. Xe hơi, Khách, Lao công, Bảo vệ, Trộm, Đánh giá viên
      world.cars.forEach((c) => {
        const sp = iso(c.gx, c.gy);
        if (isVisible(sp.x, sp.y, 90)) pushDrawable('car', c.gx, c.gy, c);
      });
      world.shoppers.forEach((s) => {
        const sp = iso(s.gx, s.gy);
        if (isVisible(sp.x, sp.y, 80)) pushDrawable('shopper', s.gx, s.gy, s);
      });
      world.janitors.forEach((j) => {
        const sp = iso(j.gx, j.gy);
        if (isVisible(sp.x, sp.y, 80)) pushDrawable('janitor', j.gx, j.gy, j);
      });
      world.guards.forEach((g) => {
        const sp = iso(g.gx, g.gy);
        if (isVisible(sp.x, sp.y, 80)) pushDrawable('guard', g.gx, g.gy, g);
      });
      if (world.thief) {
        const sp = iso(world.thief.gx, world.thief.gy);
        if (isVisible(sp.x, sp.y, 90)) pushDrawable('thief', world.thief.gx, world.thief.gy, world.thief);
      }
      if (world.inspector) {
        const sp = iso(world.inspector.gx, world.inspector.gy);
        if (isVisible(sp.x, sp.y, 90)) pushDrawable('inspector', world.inspector.gx, world.inspector.gy, world.inspector);
      }

      drawables.sort((a, b) => a.depth - b.depth);

      const checkoutImg = spCache.checkout_counter || null;
      const staffImg = spCache.npc_staff || null;
      const selfKioskImg = spCache.prop_self_checkout || null;
      const checkoutBounce = getBounceScale(world, 'checkout', now);

      // Helper vẽ NPC (đã thu nhỏ ~22–25%, neo chuẩn đáy anchorY = 0.86!)
      const drawNpcSpriteOrFallback = (sp, spriteKey, fallbackColor, phase, flipX = 1, spriteW = 22, isTall = false) => {
        const hop = Math.abs(Math.sin(phase || 0)) * 2.1;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y + 1, 5.8, 2.6, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(74,53,37,0.20)';
        ctx.fill();

        const img = spCache[spriteKey];
        if (drawIsoSprite(ctx, img, sp.x, sp.y - hop, spriteW, 0.86, flipX || 1)) {
          return true;
        }

        const sway = Math.sin(phase || 0) * 0.05;
        ctx.save();
        ctx.translate(sp.x, sp.y - hop);
        ctx.rotate(sway);
        const bh = isTall ? 10 : 8.5;
        const bw = isTall ? 8 : 7;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -bh - 1, bw, bh, 3.5);
        ctx.fillStyle = fallbackColor;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -bh - 3.8, isTall ? 3.8 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFE4C4';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return false;
      };

      drawables.forEach(({ kind, obj }) => {
        if (kind === 'front_wall') {
          // Bức tường mặt tiền trắng-xanh có viền mái & cửa kính showroom
          drawIsoBox(ctx, obj.gx, L.hall.frontWallY - 0.24, obj.gw, 0.24, 18, obj.topCol, '#E8F4FA', '#CDE6F5', INK);
        } else if (kind === 'prop_gate') {
          const gp = iso(obj.gx, obj.gy);
          // Lật ngang flipX = -1 để cửa kính & thảm chân mèo hướng thẳng xuống Lối Đi Trung Tâm (+gy)!
          if (!drawIsoSprite(ctx, spCache.prop_arch_gate, gp.x, gp.y, 82, 0.84, -1)) {
            const slide = world.doorOpenAmount * 0.5;
            drawIsoBox(ctx, obj.gx - 0.9 - slide, obj.gy - 0.12, 0.75, 0.16, 20, '#CFEAF7', '#9AD6F5', '#78C2E6', INK);
            drawIsoBox(ctx, obj.gx + 0.15 + slide, obj.gy - 0.12, 0.75, 0.16, 20, '#CFEAF7', '#9AD6F5', '#78C2E6', INK);
          }
        } else if (kind === 'checkout_lane') {
          const cp = iso(obj.gx, obj.gy);
          // Nhân viên thu ngân đứng gọn phía sau máy tính tiền (bên trong quầy)
          const sp = iso(obj.gx - 0.26, obj.gy - 0.12);
          if (!drawIsoSprite(ctx, staffImg, sp.x, sp.y, 18, 0.86, 1)) {
            ctx.beginPath();
            ctx.arc(sp.x, sp.y - 11, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = '#FFE082';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
          if (!drawIsoSprite(ctx, checkoutImg, cp.x, cp.y, 40, 0.8, 1, checkoutBounce.sx, checkoutBounce.sy)) {
            drawIsoBox(ctx, obj.gx - 0.3, obj.gy - 0.22, 0.6, 0.44, 11, '#88C9A1', '#E6BD8E', '#C9986B', INK);
          }
        } else if (kind === 'self_checkout') {
          const kp = iso(obj.gx, obj.gy);
          if (!drawIsoSprite(ctx, selfKioskImg, kp.x, kp.y, 32, 0.84, 1, checkoutBounce.sx, checkoutBounce.sy)) {
            drawIsoBox(ctx, obj.gx - 0.22, obj.gy - 0.18, 0.44, 0.36, 14, '#38BDF8', '#E0F2FE', '#7DD3FC', INK);
          }
        } else if (kind === 'prop_fountain') {
          const fp = iso(obj.gx, obj.gy);
          if (!drawIsoSprite(ctx, spCache.prop_fountain, fp.x, fp.y, 46, 0.82, 1)) {
            ctx.beginPath();
            ctx.ellipse(fp.x, fp.y - 4, 14, 7, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#7DD3FC';
            ctx.fill();
            ctx.strokeStyle = '#E5A93B';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        } else if (kind === 'prop_bus_stop') {
          const bp = iso(obj.gx, obj.gy);
          if (!drawIsoSprite(ctx, spCache.prop_bus_stop, bp.x, bp.y, 66, 0.84, 1)) {
            drawIsoBox(ctx, obj.gx - 0.9, obj.gy - 0.3, 1.8, 0.6, 17, '#38BDF8', '#E0F2FE', '#BAE6FD', INK);
          }
          const lbl = iso(obj.gx, obj.gy, 38);
          drawPillLabel(ctx, lbl.x, lbl.y, 'TRẠM XE BUS VIP', '#38BDF8', '#FFFDF9', INK, 7.6);
        } else if (kind === 'prop_tree') {
          const tp = iso(obj.gx, obj.gy);
          if (!drawIsoSprite(ctx, spCache.prop_tree_round, tp.x, tp.y, 42, 0.86, 1)) {
            ctx.beginPath();
            ctx.arc(tp.x, tp.y - 14, 11, 0, Math.PI * 2);
            ctx.fillStyle = '#7AC98E';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
        } else if (kind === 'prop_lamp') {
          const lp = iso(obj.gx, obj.gy);
          if (isTokyoNight) {
            const rad = ctx.createRadialGradient(lp.x, lp.y - 26, 3, lp.x, lp.y - 22, 34);
            rad.addColorStop(0, 'rgba(255, 224, 120, 0.55)');
            rad.addColorStop(1, 'rgba(255, 224, 120, 0)');
            ctx.fillStyle = rad;
            ctx.beginPath();
            ctx.arc(lp.x, lp.y - 22, 34, 0, Math.PI * 2);
            ctx.fill();
          }
          if (!drawIsoSprite(ctx, spCache.prop_street_lamp, lp.x, lp.y, 36, 0.86, 1)) {
            drawIsoBox(ctx, obj.gx - 0.08, obj.gy - 0.08, 0.16, 0.16, 22, '#FFE082', '#6B4E3D', '#4A3525', INK);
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

          // Thảm bệ gian hàng căn tâm 100% tại (dept.gx, dept.gy)
          if (isSelected) {
            drawIsoRect(ctx, dept.gx - 1.32, dept.gy - 1.0, 2.64, 2.0, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.6);
          }
          const borderCol = isSelected ? '#FF9B71' : tier >= 5 ? '#F5C451' : 'rgba(74,53,37,0.22)';
          drawIsoRect(
            ctx,
            dept.gx - 1.2,
            dept.gy - 0.9,
            2.4,
            1.8,
            ds.level > 0 ? (tier >= 5 ? '#FFF9DF' : dept.accent) : '#EFECE6',
            borderCol,
            isSelected || tier >= 5 ? 2.6 : 1.2
          );

          if (ds.level <= 0) {
            // Bệ khóa màu vàng căn tâm chính xác (dept.gx, dept.gy)
            drawIsoBox(ctx, dept.gx - 0.8, dept.gy - 0.45, 1.6, 0.9, 10, '#FFE066', '#E8A838', '#C98A28', INK);
            const lbl = iso(dept.gx, dept.gy, 22);
            const cost = getDeptSingleLevelCost(dept, 0, bIdx, p.activeBuffs?.zone2DiscountActive);
            drawPillLabel(ctx, lbl.x, lbl.y - 8, dept.shortName, '#FFFDF9', INK, INK, 8.5);
            drawPillLabel(ctx, lbl.x, lbl.y + 9, `Mở $${formatMoney(cost)}`, '#88C9A1', INK, INK, 8.5);
          } else {
            if (tier >= 2) {
              drawIsoRect(ctx, dept.gx - 1.04, dept.gy - 0.74, 2.08, 1.48, 'rgba(255,255,255,0.45)', dept.color, 1.1);
            }

            // Nhân viên đứng phía sau quầy (npc_staff thu gọn 18px)
            const staffVis = Math.min(4, ds.staff || 1);
            for (let st = 0; st < staffVis; st++) {
              const sx = dept.gx - 0.52 + st * 0.36;
              const sy = dept.gy - 0.62;
              const sp = iso(sx, sy, Math.sin(now / 420 + st) * 0.9);
              if (!drawIsoSprite(ctx, staffImg, sp.x, sp.y, 18, 0.86, 1)) {
                ctx.beginPath();
                ctx.arc(sp.x, sp.y - 10, 3.2, 0, Math.PI * 2);
                ctx.fillStyle = '#FFFDF9';
                ctx.fill();
                ctx.strokeStyle = INK;
                ctx.lineWidth = 1.1;
                ctx.stroke();
              }
            }

            // Sprite gian hàng thu gọn ~28% (84px / 90px tier 3+) neo chuẩn đáy trên tâm (dept.gx, dept.gy)!
            const spriteImg = dept.spriteKey ? spCache[dept.spriteKey] : null;
            const anchor = iso(dept.gx, dept.gy, 0);
            const stallW = tier >= 3 ? 90 : 84;
            const drewSprite = drawIsoSprite(ctx, spriteImg, anchor.x, anchor.y, stallW, 0.83, 1, bScale.sx, bScale.sy);

            if (!drewSprite) {
              ctx.save();
              ctx.translate(anchor.x, anchor.y);
              ctx.scale(bScale.sx, bScale.sy);
              ctx.translate(-anchor.x, -anchor.y);
              const baseH = tier >= 3 ? 20 : 15;
              drawIsoBox(ctx, dept.gx - 0.85, dept.gy - 0.45, 1.7, 0.9, baseH, dept.color, '#E6BD8E', '#C9986B', INK);
              ctx.restore();
            }

            if (tier >= 5 || isBuffed) {
              const spk = iso(dept.gx + Math.sin(now / 360) * 0.6, dept.gy - 0.15, 32 + Math.cos(now / 280) * 4);
              ctx.fillStyle = tier >= 5 ? '#F5C451' : '#FFE066';
              ctx.beginPath();
              ctx.arc(spk.x, spk.y, 2.8, 0, Math.PI * 2);
              ctx.fill();
            }

            // Nhãn tên + Level đặt gọn trên mái (không che sản phẩm bên trong quầy!)
            const lbl = iso(dept.gx, dept.gy, tier >= 3 ? 64 : 58);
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
              8.0
            );
          }
        } else if (kind === 'van') {
          const vanImg = spCache.delivery_van || null;
          const isContainer = (state.delivery?.capacityLv || 1) >= 5;
          const vanAnchor = iso(obj.gx, obj.gy, 0);
          const vb = getBounceScale(world, 'delivery', now);
          const drewVan = drawIsoSprite(
            ctx,
            vanImg,
            vanAnchor.x,
            vanAnchor.y,
            isContainer ? 72 : 62,
            0.82,
            1,
            vb.sx,
            vb.sy
          );
          if (!drewVan) {
            drawIsoBox(ctx, obj.gx - 0.55, obj.gy - 0.4, isContainer ? 1.4 : 1.1, 0.75, 16, '#FFFDF9', '#FF9B71', '#E87A4D', INK);
          }
          const vanTop = iso(obj.gx, obj.gy, 34);
          if (world.deliveryProgress >= 1 && !world.deliveryDispatching) {
            const bounce = Math.sin(now / 180) * 3.5;
            drawPillLabel(ctx, vanTop.x, vanTop.y - 8 + bounce, 'GIAO HÀNG! +$$', '#FFE066', INK, INK, 8.2);
          } else {
            ctx.fillStyle = '#FFFDF9';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.roundRect(vanTop.x - 18, vanTop.y - 3.5, 36, 6.5, 3.2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#88C9A1';
            ctx.beginPath();
            ctx.roundRect(vanTop.x - 17, vanTop.y - 2.5, 34 * world.deliveryProgress, 4.5, 2.2);
            ctx.fill();
          }
        } else if (kind === 'bus') {
          const isBusMoving = obj.state === 'arriving' || obj.state === 'leaving';
          const vib = isBusMoving ? Math.sin(obj.phase || 0) * 0.6 : 0;
          const bp = iso(obj.gx, obj.gy, vib);
          if (!drawIsoSprite(ctx, spCache.bus_tour, bp.x, bp.y, 76, 0.82, obj.flipX || 1)) {
            drawIsoBox(ctx, obj.gx - 0.9, obj.gy - 0.4, 1.8, 0.8, 16 + vib, '#FFE066', '#38BDF8', '#0284C7', INK);
          }
          const bt = iso(obj.gx, obj.gy, 38);
          drawPillLabel(ctx, bt.x, bt.y, 'BUS DU LỊCH', '#38BDF8', '#FFFDF9', INK, 8.0);
        } else if (kind === 'vip') {
          const vp = iso(obj.gx, obj.gy);
          if (!drawIsoSprite(ctx, spCache.car_vip_limo, vp.x, vp.y, 70, 0.8, -1)) {
            drawIsoBox(ctx, obj.gx - 0.9, obj.gy - 0.3, 1.8, 0.55, 12, '#FFE066', '#E5B437', '#C9961D', INK);
          }
          const vlbl = iso(obj.gx, obj.gy, 32 + Math.sin(now / 200) * 3);
          drawPillLabel(ctx, vlbl.x, vlbl.y, 'VIP LIMO! CHẠM', '#FFE066', INK, INK, 8.4);
        } else if (kind === 'car') {
          const isMoving = obj.state !== 'parked';
          const carVib = isMoving ? Math.sin(obj.bouncePhase || 0) * 0.6 : 0;

          if (isTokyoNight && isMoving) {
            const headPos = iso(obj.gx + Math.cos(obj.angle || 0) * 0.45, obj.gy + Math.sin(obj.angle || 0) * 0.45, 4);
            ctx.beginPath();
            ctx.arc(headPos.x, headPos.y, 10, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 232, 140, 0.34)';
            ctx.fill();
            const tailPos = iso(obj.gx - Math.cos(obj.angle || 0) * 0.4, obj.gy - Math.sin(obj.angle || 0) * 0.4, 4);
            ctx.beginPath();
            ctx.arc(tailPos.x, tailPos.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 90, 95, 0.32)';
            ctx.fill();
          }

          // Xe hơi giảm 36% (36px) neo đúng tâm ô đỗ (obj.gx, obj.gy) -> lọt gọn ~78% khung vạch trắng!
          const carAnchor = iso(obj.gx, obj.gy, carVib);
          const carImg = spCache[obj.spriteKey || 'car_red'];
          if (!drawIsoSprite(ctx, carImg, carAnchor.x, carAnchor.y, 36, 0.8, obj.flipX || 1)) {
            drawIsoBox(ctx, obj.gx - 0.28, obj.gy - 0.32, 0.56, 0.64, 9 + carVib, obj.color, obj.color, '#4A3525', INK);
          }

          if (obj.bubble && obj.bubbleTimer > 0) {
            const bp = iso(obj.gx, obj.gy, 26);
            drawPillLabel(ctx, bp.x, bp.y, obj.bubble, '#FF5A5F', '#FFFDF9', INK, 8.0);
          }
        } else if (kind === 'janitor') {
          drawNpcSpriteOrFallback(iso(obj.gx, obj.gy), 'npc_janitor', '#38BDF8', obj.phase, obj.flipX, 23, false);
        } else if (kind === 'guard') {
          drawNpcSpriteOrFallback(iso(obj.gx, obj.gy), 'npc_security', '#1E3A8A', obj.phase, obj.flipX, 22, true);
        } else if (kind === 'thief') {
          const sp = iso(obj.gx, obj.gy);
          drawNpcSpriteOrFallback(sp, 'npc_thief', '#374151', obj.phase, obj.flipX, 26, true);
          const bounce = Math.sin(now / 120) * 2.5;
          drawPillLabel(ctx, sp.x, sp.y - 34 + bounce, '! BẮT TRỘM', '#FF5A5F', '#FFFDF9', INK, 8.0);
        } else if (kind === 'inspector') {
          const sp = iso(obj.gx, obj.gy);
          drawNpcSpriteOrFallback(sp, 'npc_inspector', '#FFE066', obj.phase, obj.flipX, 24, true);
          drawPillLabel(ctx, sp.x, sp.y - 32, `★ ĐÁNH GIÁ ${Math.ceil(obj.timeLeft)}s`, '#FFE066', INK, INK, 8.0);
        } else if (kind === 'shopper') {
          const sp = iso(obj.gx, obj.gy);
          const isWalking = obj.state !== 'shopping' && obj.state !== 'checkout';
          const npcKey = obj.hasCart ? 'npc_customer_cart' : 'npc_customer_bag';
          drawNpcSpriteOrFallback(sp, npcKey, obj.color, isWalking ? obj.phase : 0, obj.flipX, 22, false);

          if (obj.state === 'shopping' || (obj.state === 'checkout' && obj.progress > 0)) {
            const pct = Math.min(1, obj.progress / Math.max(0.1, obj.maxProgress));
            const ringPop = pct > 0.9 ? 1 + (pct - 0.9) * 1.4 : 1;
            const ringR = 4.6 * ringPop;
            const cy = sp.y - 30;

            ctx.beginPath();
            ctx.arc(sp.x, cy, ringR, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFDF9';
            ctx.fill();
            ctx.strokeStyle = 'rgba(74,53,37,0.22)';
            ctx.lineWidth = 2.0;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(sp.x, cy, ringR - 0.25, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
            ctx.strokeStyle = pct > 0.68 ? '#2E9E5B' : '#38BDF8';
            ctx.lineWidth = 2.3;
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }
      });

      // 6. TẦNG BẦU TRỜI: KHINH KHÍ CẦU (prop_blimp) & DRONE (drone_delivery + 2 ĐÈN LED NHẤP NHÁY)
      if ((state.marketing?.blimp || 0) > 0) {
        const blimpZ = 88 + Math.sin(world.blimpPhase || 0) * 7;
        const blimpPos = iso(world.blimpX, -1.5, blimpZ);
        if (isVisible(blimpPos.x, blimpPos.y, 140)) {
          const bShadow = iso(world.blimpX + 1.2, -0.4, 0);
          ctx.beginPath();
          ctx.ellipse(bShadow.x, bShadow.y, 24, 10, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.12)';
          ctx.fill();

          if (!drawIsoSprite(ctx, spCache.prop_blimp, blimpPos.x, blimpPos.y, 74, 0.5, -1)) {
            ctx.beginPath();
            ctx.ellipse(blimpPos.x, blimpPos.y, 28, 14, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#FFB7C5';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.8;
            ctx.stroke();
          }
        }
      }

      if (world.drone) {
        const dr = world.drone;
        const hoverZ = 68 + Math.sin(dr.phase || 0) * 6;
        const dp = iso(dr.gx, dr.gy, hoverZ);
        if (isVisible(dp.x, dp.y, 100)) {
          const shadow = iso(dr.gx + 0.8, dr.gy + 0.5, 0);
          ctx.beginPath();
          ctx.ellipse(shadow.x, shadow.y, 11, 5, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.17)';
          ctx.fill();

          if (!drawIsoSprite(ctx, spCache.drone_delivery, dp.x, dp.y, 40, 0.5, dr.flipX || -1)) {
            ctx.fillStyle = '#FFE066';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(dp.x - 8, dp.y - 6, 16, 12, 3.5);
            ctx.fill();
            ctx.stroke();
          }

          const ledOn = Math.floor(now / 220) % 2 === 0;
          ctx.fillStyle = ledOn ? '#34D399' : '#38BDF8';
          ctx.beginPath();
          ctx.arc(dp.x - 11, dp.y - 5, 2.2, 0, Math.PI * 2);
          ctx.arc(dp.x + 11, dp.y - 5, 2.2, 0, Math.PI * 2);
          ctx.fill();

          drawPillLabel(ctx, dp.x, dp.y - 24, 'DRONE QUÀ! CHẠM', '#FF9B71', '#FFFDF9', INK, 8.0);
        }
      }

      // 7. CẢNH BÁO NÚT THẮT CỔ CHAI + OBJECT POOL PARTICLES & FLOATERS
      if (world.parkingFullTimer > 0) {
        const pp = iso(L.centerX, 15.1, 30);
        if (isVisible(pp.x, pp.y, 120)) {
          drawPillLabel(ctx, pp.x, pp.y, 'Bãi đỗ đầy! Mở thêm ô', '#FF5A5F', '#FFFDF9', INK, 8.6);
        }
      }
      if (world.checkoutCongested) {
        const cp = iso(L.centerX, L.checkout.gy, 30);
        if (isVisible(cp.x, cp.y, 120)) {
          drawPillLabel(ctx, cp.x, cp.y, 'Ùn tắc thu ngân! Mở thêm làn', '#FFE066', INK, INK, 8.6);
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
        ctx.arc(pos.x, pos.y, pt.size * (pt.kind === 'dust' ? 1.35 - alpha * 0.5 : alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (let i = 0; i < FLOATER_POOL_SIZE; i++) {
        const f = world.floaterPool[i];
        if (!f.active) continue;
        const fp = iso(f.gx, f.gy, f.gz);
        if (!isVisible(fp.x, fp.y, 100)) continue;
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        drawPillLabel(ctx, fp.x, fp.y, f.text, '#E6F7EC', f.color, '#4F9A6D', 9.0);
      }
      ctx.globalAlpha = 1;

      // 8. CHẾ ĐỘ KIỂM TRA LƯỚI NHANH (?isoDebug=1): KHUNG LƯỚI MỜ + CHẤM ĐỎ NEO TÂM + WAYPOINTS!
      if (isoDebugRef.current) {
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.20)';
        ctx.lineWidth = 0.9;
        for (let gx = -9; gx <= 19; gx++) {
          const a = iso(gx, 0);
          const b = iso(gx, 21);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        for (let gy = 0; gy <= 21; gy++) {
          const a = iso(-9, gy);
          const b = iso(19, gy);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        const drawRedDot = (gx, gy, radius = 3.2) => {
          const pt = iso(gx, gy);
          if (!isVisible(pt.x, pt.y, 60)) return;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = '#FF2D55';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1;
          ctx.stroke();
        };

        // Chấm đỏ điểm neo mọi ô đỗ xe, gian hàng, thu ngân, cổng, đài phun, xe tải, trạm bus, cây, đèn
        PARKING_SLOTS.forEach((sp) => drawRedDot(sp.gx, sp.gy, 2.8));
        DEPARTMENTS.forEach((d) => drawRedDot(d.gx, d.gy, 4.0));
        for (let l = 0; l < 10; l++) {
          const lp = getCheckoutLaneCoord(l);
          drawRedDot(lp.gx, lp.gy, 2.8);
        }
        for (let k = 0; k < 4; k++) {
          const kp = getSelfCheckoutCoord(k);
          drawRedDot(kp.gx, kp.gy, 2.6);
        }
        drawRedDot(L.gate.gx, L.gate.gy, 4.5);
        drawRedDot(L.fountain.gx, L.fountain.gy, 4.0);
        drawRedDot(L.deliveryBay.vanGx, L.deliveryBay.vanGy, 4.0);
        drawRedDot(L.busStop.shelterGx, L.busStop.shelterGy, 3.8);
        L.trees.forEach((t) => drawRedDot(t.gx, t.gy, 3.0));
        L.lamps.forEach((lp) => drawRedDot(lp.gx, lp.gy, 3.0));

        // Đường Waypoint trực quan của toàn bộ khách hàng đang di chuyển
        world.shoppers.forEach((s) => {
          if (!s.waypoints || s.waypoints.length === 0) return;
          ctx.beginPath();
          const start = iso(s.gx, s.gy);
          ctx.moveTo(start.x, start.y);
          s.waypoints.forEach((wp) => {
            const pWp = iso(wp.gx, wp.gy);
            ctx.lineTo(pWp.x, pWp.y);
          });
          ctx.strokeStyle = '#06B6D4';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        });
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', resize);
      }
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
      className="fixed inset-0 w-full h-[100lvh] min-h-[100dvh] touch-none cursor-grab active:cursor-grabbing"
    />
  );
}
