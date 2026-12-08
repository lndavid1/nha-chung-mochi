// Đồ Họa 2D Vector Isometric Cắt Lớp + Sprite Cache cho:
// - Phase 1: Sảnh Bếp Nướng Teppanyaki (teppan_wing)
// - Phase 2: Quán Mì Ramen & Gyoza (ramen_wing)
// - Phase 3: Vườn Trà Đạo & Bánh Mochi (teahouse_wing)
// - Phase 4: Sảnh Tiệc Kaiseki Ven Kênh (kaiseki_wing)

import { isoToScreen, formatCurrency } from './sushiConfig';
import {
  TEPPAN_WING_CONFIG,
  RAMEN_WING_CONFIG,
  TEAHOUSE_WING_CONFIG,
  KAISEKI_WING_CONFIG,
  FUTURE_WING_PLOTS
} from './sushiWingsConfig';
import {
  drawStonePath,
  drawKawaraRoof,
  drawIsoCutawayEnclosure,
  drawDoorPorchAndThreshold,
  drawCozyQueueLane,
  drawArchitecturalSignboard
} from './sushiArtUtils';
import { getPerfProfile, subscribePerfMode } from '../../../utils/perfConfig';

const INK = '#4A3525';

function quad(ctx, x0, y0, x1, y1, fill, stroke = null, lw = 1.4) {
  const p0 = isoToScreen(x0, y0);
  const p1 = isoToScreen(x1, y0);
  const p2 = isoToScreen(x1, y1);
  const p3 = isoToScreen(x0, y1);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function box(ctx, x0, y0, x1, y1, h, top, left, right, lw = 1.5) {
  const p0 = isoToScreen(x0, y0);
  const p1 = isoToScreen(x1, y0);
  const p2 = isoToScreen(x1, y1);
  const p3 = isoToScreen(x0, y1);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.fillStyle = left;
  ctx.beginPath();
  ctx.moveTo(p3.x, p3.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p2.x, p2.y - h);
  ctx.lineTo(p3.x, p3.y - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = right;
  ctx.beginPath();
  ctx.moveTo(p2.x, p2.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p1.x, p1.y - h);
  ctx.lineTo(p2.x, p2.y - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y - h);
  ctx.lineTo(p1.x, p1.y - h);
  ctx.lineTo(p2.x, p2.y - h);
  ctx.lineTo(p3.x, p3.y - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawFencedPlot(ctx, x0, y0, x1, y1) {
  quad(ctx, x0, y0, x1, y1, '#E7DEC8', '#92623A', 1.8);
  const corners = [
    [x0 + 0.18, y0 + 0.18],
    [x1 - 0.18, y0 + 0.18],
    [x1 - 0.18, y1 - 0.18],
    [x0 + 0.18, y1 - 0.18]
  ];
  const pts = corners.map(([gx, gy]) => isoToScreen(gx, gy));
  ctx.save();
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2.0;
  for (let i = 0; i < 4; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % 4];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 5);
    ctx.lineTo(b.x, b.y - 5);
    ctx.moveTo(a.x, a.y - 11);
    ctx.lineTo(b.x, b.y - 11);
    ctx.stroke();
  }
  pts.forEach((p) => {
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(p.x - 3, p.y - 15, 6, 15);
    ctx.strokeRect(p.x - 3, p.y - 15, 6, 15);
  });
  ctx.restore();
}

function drawWoodenSign(ctx, gx, gy, line1, line2, accent = '#EF4444') {
  const cp = isoToScreen(gx, gy);
  ctx.save();
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(cp.x - 3.5, cp.y - 8, 7, 15);
  ctx.strokeRect(cp.x - 3.5, cp.y - 8, 7, 15);

  const bw = 128;
  const bh = 40;
  const bx = cp.x - bw * 0.5;
  const by = cp.y - bh - 6;

  ctx.fillStyle = '#FFF8EE';
  ctx.strokeStyle = '#5C3D28';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(bx + 3, by + 3, bw - 6, 5, 3);
  ctx.fill();

  ctx.fillStyle = '#4A3525';
  ctx.font = '900 12px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1, cp.x, by + 17);

  ctx.fillStyle = '#B45309';
  ctx.font = '900 12px Nunito, sans-serif';
  ctx.fillText(line2, cp.x, by + 31);
  ctx.restore();
}

// =========================================================================
// TẦNG 3-4: LỐI ĐÁ NỐI TỪ VỈA HÈ ĐẾN SẢNH TEPPANYAKI & Ô ĐẤT QUY HOẠCH
// =========================================================================
export function drawKyotoWingsGround(ctx, state) {
  const tw = state?.wings?.teppan_wing;
  const rw = state?.wings?.ramen_wing;
  const mw = state?.wings?.teahouse_wing;
  const kw = state?.wings?.kaiseki_wing;
  const cfg = TEPPAN_WING_CONFIG;
  const rcfg = RAMEN_WING_CONFIG;
  const mcfg = TEAHOUSE_WING_CONFIG;
  const kcfg = KAISEKI_WING_CONFIG;
  // Lối đá Ishidatami nối thẳng từ vỉa hè mặt tiền (gy = 11.4) lên cửa Noren Sảnh Teppanyaki (gy = 3.4, đi ngoài bờ Ao Koi >= 1.7 ô!)
  drawStonePath(ctx, isoToScreen, -16.4, 3.4, -14.4, 11.4, '#E6D9C7', 'rgba(74,53,37,0.22)');

  // Vỉa hè lát đá Ishidatami bờ Nam đường nhựa nối thẳng từ đầu Nam Zebra Crosswalk sang Quán Ramen & Vườn Trà Đạo!
  drawStonePath(ctx, isoToScreen, -2.0, 21.15, 18.0, 22.8, '#E6D9C7', 'rgba(74,53,37,0.22)');
  // Dải lối đi đá Ishidatami rộng 1.2 ô ngăn cách gọn đẹp giữa Quán Ramen (x1=5.0) & Vườn Trà Đạo (x0=6.2)!
  drawStonePath(ctx, isoToScreen, 5.0, 22.8, 6.2, 30.8, '#E5DDD0', 'rgba(74,53,37,0.2)');

  // Lối đá đầu Tây Cầu Gỗ Đỏ nối từ vỉa hè/Bar Sake sang đầu cầu Taiko-bashi (gx: 27.6..29.2, gy: 7.8..12.2)
  drawStonePath(ctx, isoToScreen, 27.6, 7.8, 29.2, 12.2, '#E6D9C7', 'rgba(74,53,37,0.22)');

  // Nếu Sảnh Teppan chưa mở -> vẽ ô đất quy hoạch rào gỗ gọn đẹp
  if (!tw?.unlocked) {
    drawFencedPlot(ctx, cfg.x0, cfg.y0, cfg.x1, cfg.y1);
  }
  // Nếu Quán Mì Ramen chưa mở -> vẽ ô đất quy hoạch rào gỗ + nét mờ hình bát mì bên trong
  if (!rw?.unlocked) {
    drawFencedPlot(ctx, rcfg.x0, rcfg.y0, rcfg.x1, rcfg.y1);
    const rp = isoToScreen(rcfg.gx, rcfg.gy + 0.6);
    ctx.save();
    ctx.strokeStyle = 'rgba(146, 64, 14, 0.28)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(rp.x, rp.y, 26, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, 22, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }
  // Nếu Vườn Trà Đạo chưa mở -> vẽ ô đất rào tre + nền sỏi trắng kẻ sóng mờ + nét ấm trà & dù Nhật
  if (!mw?.unlocked) {
    quad(ctx, mcfg.x0, mcfg.y0, mcfg.x1, mcfg.y1, '#F1EFE9', '#15803D', 1.8);
    drawFencedPlot(ctx, mcfg.x0, mcfg.y0, mcfg.x1, mcfg.y1);
    const mp = isoToScreen(mcfg.gx, mcfg.gy + 0.5);
    ctx.save();
    ctx.strokeStyle = 'rgba(21, 128, 61, 0.26)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(mp.x - 16, mp.y, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(mp.x + 18, mp.y - 4, 18, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Nếu Sảnh Tiệc Kaiseki chưa mở -> vẽ lô đất bờ kênh kè đá + rào đỏ trầm + nét cổng Torii hoàng gia mờ
  if (!kw?.unlocked) {
    quad(ctx, kcfg.x0, kcfg.y0, kcfg.x1, kcfg.y1, '#EFE5D6', '#991B1B', 2.0);
    drawFencedPlot(ctx, kcfg.x0, kcfg.y0, kcfg.x1, kcfg.y1);
    const kp = isoToScreen(kcfg.gx, kcfg.gy + 0.6);
    ctx.save();
    ctx.strokeStyle = 'rgba(153, 27, 27, 0.28)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(kp.x - 18, kp.y + 8);
    ctx.lineTo(kp.x - 18, kp.y - 16);
    ctx.moveTo(kp.x + 18, kp.y + 8);
    ctx.lineTo(kp.x + 18, kp.y - 16);
    ctx.moveTo(kp.x - 26, kp.y - 16);
    ctx.lineTo(kp.x + 26, kp.y - 16);
    ctx.moveTo(kp.x - 20, kp.y - 8);
    ctx.lineTo(kp.x + 20, kp.y - 8);
    ctx.stroke();
    ctx.restore();
  }
  FUTURE_WING_PLOTS.forEach((fp) => {
    drawFencedPlot(ctx, fp.x0, fp.y0, fp.x1, fp.y1);
  });
}

// =========================================================================
// TẦNG 5: KIẾN TRÚC CẮT LỚP SẢNH BẾP NƯỚNG TEPPANYAKI (KHI ĐÃ MỞ KHÓA!)
// =========================================================================
export function drawTeppanWingBuilding(ctx, state, skipSmallLabels = false) {
  const tw = state?.wings?.teppan_wing;
  if (!tw?.unlocked) return;
  const cfg = TEPPAN_WING_CONFIG;
  const { x0, y0, x1, y1 } = cfg;

  // 1) Nền sàn gỗ sẫm Hinoki ấm cúng + kẻ vân ván gỗ
  quad(ctx, x0, y0, x1, y1, '#D7B996', INK, 2.0);
  ctx.save();
  ctx.strokeStyle = 'rgba(74, 53, 37, 0.18)';
  ctx.lineWidth = 1.1;
  for (let gy = y0 + 1.1; gy < y1; gy += 1.1) {
    const a = isoToScreen(x0 + 0.15, gy);
    const b = isoToScreen(x1 - 0.15, gy);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();

  // 2) Tường quán cắt lớp chuẩn (tường hậu Bắc & Tây dày 0.24 ô + mái ngói Kawara khít góc + gờ tường thấp mặt tiền & bên Đông!)
  drawIsoCutawayEnclosure(ctx, isoToScreen, {
    x0,
    y0,
    x1,
    y1,
    wallH: 46,
    lowWallH: 15,
    wallThick: 0.24,
    eaveOverhang: 0.18,
    roofColor: '#334155',
    roofTrim: '#1E293B',
    wallLight: '#6B625B',
    wallMid: '#785138',
    wallDark: '#5C3A24',
    plinthColor: '#5C2D0C',
    postColor: '#451A03',
    backNorth: true,
    backWest: true,
    frontSouth: true,
    frontEast: true,
    door: { side: 'south', start: -16.3, end: -14.5 }
  });
  drawKawaraRoof(ctx, isoToScreen, x0 - 0.18, y0 - 0.18, x1 + 0.18, y0 + 0.65, 46, 15, '#334155', '#1E293B');

  // 3) Quầy Bếp Nướng Teppanyaki (Đá đen bóng + Vỉ gang thép sáng + Chụp hút khói kim loại!)
  const ka = cfg.kitchenArea;
  box(ctx, ka.x0, ka.y0, ka.x1, ka.y1, 20, '#334155', '#1E293B', '#0F172A', 1.6);
  // Vỉ gang nướng thép sáng bóng đặt trên mặt đá đen
  quad(ctx, ka.x0 + 0.35, ka.y0 + 0.3, ka.x1 - 0.35, ka.y1 - 0.3, '#CBD5E1', '#475569', 1.4);
  quad(ctx, ka.x0 + 0.55, ka.y0 + 0.48, ka.x1 - 0.55, ka.y0 + 0.72, '#F1F5F9');
  // Khay đặt đĩa thành phẩm (pickupCounter)
  box(ctx, -18.7, -4.95, -16.9, -4.45, 16, '#F5E6D3', '#C98A55', '#92400E', 1.3);
  // Chụp hút khói kim loại treo phía trên bếp gang
  box(ctx, ka.x0 + 0.6, ka.y0 + 0.15, ka.x1 - 0.6, ka.y0 + 0.9, 54, '#94A3B8', '#64748B', '#475569', 1.2);

  // 4) 6 Ô Bàn Nướng Teppanyaki (T1..T6)
  const nextLocked = cfg.tables
    .filter((t) => !tw.tables?.[t.id]?.unlocked)
    .sort((a, b) => a.unlockCost - b.unlockCost)[0];

  cfg.tables.forEach((tbl) => {
    const st = tw.tables?.[tbl.id];
    const p = isoToScreen(tbl.gx, tbl.gy);
    if (st?.unlocked) {
      [isoToScreen(tbl.gx, tbl.gy - 0.65), isoToScreen(tbl.gx, tbl.gy + 0.65)].forEach((cp) => {
        ctx.save();
        ctx.fillStyle = '#991B1B';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cp.x, cp.y, 12, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      box(ctx, tbl.gx - 0.62, tbl.gy - 0.44, tbl.gx + 0.62, tbl.gy + 0.44, 15, '#78350F', '#5C2D0C', '#451A03', 1.5);
      quad(ctx, tbl.gx - 0.32, tbl.gy - 0.22, tbl.gx + 0.32, tbl.gy + 0.22, '#94A3B8', '#D97706', 1.2);
    } else {
      quad(
        ctx,
        tbl.gx - 0.6,
        tbl.gy - 0.42,
        tbl.gx + 0.6,
        tbl.gy + 0.42,
        'rgba(255, 248, 238, 0.32)',
        'rgba(74, 53, 37, 0.35)',
        1.3
      );
      if (!skipSmallLabels && nextLocked && nextLocked.id === tbl.id) {
        ctx.save();
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(p.x - 34, p.y - 9, 68, 18, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = '800 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Mở ${formatCurrency(tbl.unlockCost, 0)}`, p.x, p.y);
        ctx.restore();
      }
    }
  });

  // 5) Thềm đón khách liền mạch lối đá + Line xếp hàng Cozy 4 chỗ + Cổng Noren đỏ son & Biển hiệu TEPPANYAKI!
  drawDoorPorchAndThreshold(ctx, isoToScreen, {
    x0: -16.3,
    y0: y1,
    x1: -14.5,
    y1: y1 + 1.15,
    matX0: -16.0,
    matY0: y1 + 0.08,
    matX1: -14.8,
    matY1: y1 + 0.62,
    matFill: '#C8B8A2'
  });
  drawCozyQueueLane(ctx, isoToScreen, {
    x0: -19.5,
    y0: y1 + 0.48,
    x1: -16.25,
    y1: y1 + 1.32,
    ropeEdge: 'south',
    postCount: 4,
    style: 'japan'
  });

  // Khung cổng gỗ + Rèm Noren đỏ son + 2 đèn lồng Akachochin + Biển hiệu TEPPANYAKI gắn đỉnh cổng
  const doorP = isoToScreen(-15.4, y1);
  ctx.save();
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(doorP.x - 21, doorP.y - 2);
  ctx.lineTo(doorP.x - 21, doorP.y - 36);
  ctx.lineTo(doorP.x + 21, doorP.y - 36);
  ctx.lineTo(doorP.x + 21, doorP.y - 2);
  ctx.stroke();
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    const rx = doorP.x - 18 + i * 12.2;
    ctx.fillRect(rx, doorP.y - 35, 11.2, 13);
    ctx.strokeRect(rx, doorP.y - 35, 11.2, 13);
  }
  [-24, 24].forEach((ox) => {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.ellipse(doorP.x + ox, doorP.y - 24, 4.8, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
  drawArchitecturalSignboard(ctx, doorP.x, doorP.y - 45, 'TEPPANYAKI', {
    bg: '#4A3322',
    border: '#DC2626',
    textColor: '#FFF8EE',
    fontSize: 8.5,
    padX: 7,
    height: 15
  });
}

// =========================================================================
// TẦNG 5: KIẾN TRÚC CẮT LỚP QUÁN MÌ RAMEN & GYOZA (PHASE 2 — ĐỐI DIỆN ĐƯỜNG NHỰA!)
// =========================================================================
export function drawRamenWingBuilding(ctx, state, skipSmallLabels = false) {
  const rw = state?.wings?.ramen_wing;
  if (!rw?.unlocked) return;
  const cfg = RAMEN_WING_CONFIG;
  const { x0, y0, x1, y1 } = cfg;

  // 1) Nền sàn gỗ tối ấm + kẻ vân ván gỗ
  quad(ctx, x0, y0, x1, y1, '#C9A37C', INK, 2.0);
  ctx.save();
  ctx.strokeStyle = 'rgba(74, 53, 37, 0.2)';
  ctx.lineWidth = 1.1;
  for (let gx = x0 + 1.1; gx < x1; gx += 1.1) {
    const a = isoToScreen(gx, y0 + 0.15);
    const b = isoToScreen(gx, y1 - 0.15);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();

  // 2) Tường quán cắt lớp chuẩn: Tường hậu Tây (vữa kem ốp gỗ) + Mái ngói Kawara khít góc + Gờ tường cắt lớp bọc kín 3 cạnh Bắc/Nam/Đông!
  drawIsoCutawayEnclosure(ctx, isoToScreen, {
    x0,
    y0,
    x1,
    y1,
    wallH: 46,
    lowWallH: 15,
    wallThick: 0.24,
    eaveOverhang: 0.18,
    roofColor: '#1E293B',
    roofTrim: '#334155',
    wallLight: '#FFF7EB',
    wallMid: '#F5E6D3',
    wallDark: '#D6B896',
    plinthColor: '#78350F',
    postColor: '#5C2D0C',
    backNorth: false,
    backWest: true,
    frontNorth: true,
    frontSouth: true,
    frontEast: true,
    door: { side: 'north', start: 1.85, end: 3.35 }
  });
  drawKawaraRoof(ctx, isoToScreen, x0 - 0.18, y0 - 0.18, x0 + 0.65, y1 + 0.18, 46, 14, '#1E293B', '#0F172A');

  // Ống khói kim loại phía sau khu bếp hầm nước dùng
  const chP = isoToScreen(x0 + 0.15, y0 + 2.2);
  ctx.save();
  ctx.fillStyle = '#94A3B8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(chP.x - 5, chP.y - 72, 10, 26);
  ctx.strokeRect(chP.x - 5, chP.y - 72, 10, 26);
  ctx.fillStyle = '#475569';
  ctx.fillRect(chP.x - 7, chP.y - 75, 14, 4);
  ctx.strokeRect(chP.x - 7, chP.y - 75, 14, 4);
  ctx.restore();

  // 3) Thềm đón khách liền mạch vỉa hè bờ Nam + Line xếp hàng Cozy (XÓA ô xanh dương chói!)
  drawDoorPorchAndThreshold(ctx, isoToScreen, {
    x0: 1.75,
    y0: y0 - 1.15,
    x1: 3.45,
    y1: y0,
    matX0: 2.0,
    matY0: y0 - 0.6,
    matX1: 3.2,
    matY1: y0 - 0.08,
    matFill: '#C8B8A2'
  });
  drawCozyQueueLane(ctx, isoToScreen, {
    x0: -1.45,
    y0: y0 - 1.28,
    x1: 1.75,
    y1: y0 - 0.45,
    ropeEdge: 'north',
    postCount: 4,
    style: 'japan'
  });

  // Cửa gỗ lùa treo Rèm Noren xanh chàm họa tiết sóng trắng + 2 đèn lồng Akachochin đỏ gọn trên 2 trụ cửa + Biển RAMEN!
  const doorP = isoToScreen(2.6, y0);
  ctx.save();
  ctx.strokeStyle = '#5C2D0C';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(doorP.x - 21, doorP.y - 2);
  ctx.lineTo(doorP.x - 21, doorP.y - 36);
  ctx.lineTo(doorP.x + 21, doorP.y - 36);
  ctx.lineTo(doorP.x + 21, doorP.y - 2);
  ctx.stroke();
  ctx.fillStyle = '#1E3A8A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    const rx = doorP.x - 18 + i * 12.2;
    ctx.fillRect(rx, doorP.y - 35, 11.2, 13.5);
    ctx.strokeRect(rx, doorP.y - 35, 11.2, 13.5);
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(rx + 5.6, doorP.y - 25, 3.2, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
  }
  [-24, 24].forEach((ox) => {
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(doorP.x + ox, doorP.y - 24, 5, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(doorP.x + ox - 2.6, doorP.y - 25.2, 5.2, 2);
  });
  ctx.restore();
  drawArchitecturalSignboard(ctx, doorP.x, doorP.y - 45, 'RAMEN', {
    bg: '#1E3A8A',
    border: '#FEF3C7',
    textColor: '#FFF8EE',
    fontSize: 9,
    padX: 9,
    height: 15
  });

  // 4) Bếp Hầm Nước Dùng & Chảo Gyoza (dọc tường Tây: 2 nồi inox/đồng, giá trụng mì, chảo Gyoza vàng rộm, kệ bát sứ)
  const ka = cfg.kitchenArea;
  box(ctx, ka.x0, ka.y0, ka.x1, ka.y1, 18, '#475569', '#334155', '#1E293B', 1.5);
  // 2 nồi hầm nước dùng inox/đồng lớn viền phản quang
  [
    { gx: -3.55, gy: 24.7, rim: '#E2E8F0', broth: '#B45309' },
    { gx: -3.55, gy: 26.2, rim: '#F59E0B', broth: '#FEF3C7' }
  ].forEach((pot) => {
    const pp = isoToScreen(pot.gx, pot.gy);
    ctx.save();
    ctx.fillStyle = pot.rim;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(pp.x, pp.y - 19, 13, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pot.broth;
    ctx.beginPath();
    ctx.ellipse(pp.x, pp.y - 19, 9.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  // Chảo gang phẳng áp chảo bánh Gyoza vàng rộm (gy: 27.4..28.9)
  quad(ctx, -4.15, 27.3, -2.85, 28.9, '#1E293B', '#94A3B8', 1.4);
  for (let g = 0; g < 4; g++) {
    const gp = isoToScreen(-3.65 + (g % 2) * 0.45, 27.7 + Math.floor(g / 2) * 0.55);
    ctx.save();
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(gp.x, gp.y - 18, 4.2, 2.3, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Kệ bát sứ đỏ-đen cuối bếp
  box(ctx, -4.2, 29.1, -2.7, 29.7, 24, '#DC2626', '#1E293B', '#0F172A', 1.2);

  // 5) Quầy Bar Mì gỗ sáng Hinoki chạy sát trước khu bếp + khay pickupCounter
  const bc = cfg.barCounter;
  box(ctx, bc.x0, bc.y0, bc.x1, bc.y1, 17, '#F5DEC0', '#D4A574', '#B78350', 1.5);
  // Khay đặt bát mì đã nấu xong (pickupCounter)
  box(ctx, -1.95, 26.2, -1.35, 27.3, 19, '#FEF3C7', '#B45309', '#78350F', 1.2);

  // 6) 6 Vị Trí Ngồi (R1-R2 Ghế Đẩu Quầy Bar mặt đệm đỏ | R3-R6 Bàn Nhóm Gỗ 2x2)
  const nextLocked = cfg.tables
    .filter((t) => !rw.tables?.[t.id]?.unlocked)
    .sort((a, b) => a.unlockCost - b.unlockCost)[0];

  cfg.tables.forEach((seat) => {
    const st = rw.tables?.[seat.id];
    const p = isoToScreen(seat.gx, seat.gy);
    if (st?.unlocked) {
      if (seat.isBar) {
        // Ghế đẩu tròn Quầy Bar mặt đệm đỏ
        ctx.save();
        ctx.fillStyle = '#78350F';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.fillRect(p.x - 3, p.y - 10, 6, 11);
        ctx.strokeRect(p.x - 3, p.y - 10, 6, 11);
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 11, 10.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        // 2 đệm ngồi màu chàm trên & dưới bàn nhóm
        [isoToScreen(seat.gx, seat.gy - 0.65), isoToScreen(seat.gx, seat.gy + 0.65)].forEach((cp) => {
          ctx.save();
          ctx.fillStyle = '#1E3A8A';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cp.x, cp.y, 11.5, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        // Bàn nhóm gỗ ấm có lọ tương ớt, lọ giấm & hộp đũa tre
        box(ctx, seat.gx - 0.62, seat.gy - 0.44, seat.gx + 0.62, seat.gy + 0.44, 15, '#D9A066', '#A46A3D', '#7C4D2B', 1.5);
        ctx.save();
        // Lọ tương ớt đỏ + lọ giấm vàng + hộp đũa tre nhỏ trên mặt bàn
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(p.x - 10, p.y - 20, 3.5, 5);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(p.x - 5.5, p.y - 20, 3.5, 5);
        ctx.fillStyle = '#92400E';
        ctx.fillRect(p.x + 4, p.y - 19, 7, 3.5);
        ctx.restore();
      }
    } else {
      quad(
        ctx,
        seat.gx - (seat.isBar ? 0.42 : 0.6),
        seat.gy - 0.42,
        seat.gx + (seat.isBar ? 0.42 : 0.6),
        seat.gy + 0.42,
        'rgba(255, 248, 238, 0.32)',
        'rgba(74, 53, 37, 0.35)',
        1.3
      );
      if (!skipSmallLabels && nextLocked && nextLocked.id === seat.id) {
        ctx.save();
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(p.x - 34, p.y - 9, 68, 18, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = '800 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Mở ${formatCurrency(seat.unlockCost, 0)}`, p.x, p.y);
        ctx.restore();
      }
    }
  });
}

// =========================================================================
// TẦNG 5: KIẾN TRÚC VƯỜN ZEN SỎI CÀO & NHÀ TRÀ ĐẠO CẮT LỚP (PHASE 3 — BỜ NAM CẠNH RAMEN!)
// =========================================================================
export function drawTeahouseWingBuilding(ctx, state, skipSmallLabels = false) {
  const mw = state?.wings?.teahouse_wing;
  if (!mw?.unlocked) return;
  const cfg = TEAHOUSE_WING_CONFIG;
  const { x0, y0, x1, y1 } = cfg;
  const ga = cfg.gardenArea;
  const th = cfg.teahouseArea;

  // 1) Sân Vườn Đá Sỏi Trắng Karesansui mặt tiền hướng Bắc (y: 22.8..25.8) với đường cào sóng tinh tế
  quad(ctx, ga.x0, ga.y0, ga.x1, ga.y1, '#F1EFE9', INK, 1.8);
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 1.1;
  for (let gy = ga.y0 + 0.45; gy < ga.y1 - 0.25; gy += 0.55) {
    const a = isoToScreen(ga.x0 + 0.3, gy);
    const b = isoToScreen(ga.x1 - 0.3, gy);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();

  // Hàng rào tre sắc nét theo đúng lưới ô (XÓA thanh xanh chói thô, bo gọn sân sỏi trắng & chừa đúng Cổng Tre 7.5..9.3!)
  const drawBambooFence = (fx0, fy0, fx1, fy1) => {
    const len = Math.hypot(fx1 - fx0, fy1 - fy0);
    const slats = Math.max(3, Math.round(len * 3.2));
    ctx.save();
    for (let i = 0; i <= slats; i++) {
      const t = i / slats;
      const sp = isoToScreen(fx0 + (fx1 - fx0) * t, fy0 + (fy1 - fy0) * t);
      ctx.strokeStyle = i % 2 === 0 ? '#6B8E4E' : '#55783A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x, sp.y - 13);
      ctx.stroke();
    }
    const a = isoToScreen(fx0, fy0);
    const b = isoToScreen(fx1, fy1);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 4);
    ctx.lineTo(b.x, b.y - 4);
    ctx.moveTo(a.x, a.y - 11);
    ctx.lineTo(b.x, b.y - 11);
    ctx.stroke();
    [a, b].forEach((ep) => {
      ctx.fillStyle = '#5C3D28';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.fillRect(ep.x - 2.2, ep.y - 15, 4.4, 15);
      ctx.strokeRect(ep.x - 2.2, ep.y - 15, 4.4, 15);
    });
    ctx.restore();
  };
  drawBambooFence(x0, y0, 7.5, y0);
  drawBambooFence(9.3, y0, x1, y0);
  drawBambooFence(x0, y0, x0, ga.y1);
  drawBambooFence(x1, y0, x1, ga.y1);

  // Thềm đón khách liền mạch vỉa hè bờ Nam + Line xếp hàng Cozy (XÓA ô xanh lá dạ quang!)
  drawDoorPorchAndThreshold(ctx, isoToScreen, {
    x0: 7.5,
    y0: y0 - 1.15,
    x1: 9.3,
    y1: y0,
    matX0: 7.8,
    matY0: y0 - 0.58,
    matX1: 9.0,
    matY1: y0 - 0.08,
    matFill: '#C8B8A2'
  });
  drawCozyQueueLane(ctx, isoToScreen, {
    x0: 9.35,
    y0: y0 - 1.28,
    x1: 12.6,
    y1: y0 - 0.45,
    ropeEdge: 'north',
    postCount: 4,
    style: 'japan'
  });

  // Cổng tre Shiori-do mái tranh + Biển hiệu TRÀ ĐẠO gỗ sáng chữ xanh đậm căn giữa mái cổng
  const gateP = isoToScreen(8.4, y0);
  ctx.save();
  ctx.strokeStyle = '#5C3D28';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(gateP.x - 18, gateP.y);
  ctx.lineTo(gateP.x - 18, gateP.y - 36);
  ctx.moveTo(gateP.x + 18, gateP.y);
  ctx.lineTo(gateP.x + 18, gateP.y - 36);
  ctx.stroke();
  ctx.fillStyle = '#5C3D28';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gateP.x - 26, gateP.y - 34);
  ctx.lineTo(gateP.x, gateP.y - 48);
  ctx.lineTo(gateP.x + 26, gateP.y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  drawArchitecturalSignboard(ctx, gateP.x, gateP.y - 36, 'TRÀ ĐẠO', {
    bg: '#F7E8D0',
    border: '#4D7C0F',
    textColor: '#14532D',
    fontSize: 8.5,
    padX: 8,
    height: 14
  });

  // Lối đá bước Tobi-ishi trong sân vườn nối Cổng Tre (8.4, 23.2) -> Nhà Trà
  [
    [8.4, 23.4],
    [8.9, 24.2],
    [9.4, 25.0],
    [10.0, 25.7]
  ].forEach(([sx, sy]) => {
    const sp = isoToScreen(sx, sy);
    ctx.save();
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(sp.x, sp.y, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Máng nước tre Shishi-odoshi cạnh tảng đá rêu (góc Đông sân sỏi)
  const rockP = isoToScreen(16.6, 24.1);
  ctx.save();
  ctx.fillStyle = '#64748B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(rockP.x, rockP.y - 4, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4ADE80';
  ctx.beginPath();
  ctx.ellipse(rockP.x - 4, rockP.y - 8, 6, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#15803D';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(rockP.x + 8, rockP.y - 16);
  ctx.lineTo(rockP.x - 4, rockP.y - 7);
  ctx.stroke();
  ctx.restore();

  // Bậc gỗ hiên Engawa tách rõ sân sỏi trắng phía trước & Nhà Trà Tatami phía sau!
  box(ctx, th.x0, th.y0 - 0.25, th.x1, th.y0 + 0.12, 7, '#E0C097', '#B48353', '#8C6036', 1.3);

  // 2) Nhà Trà Đạo Cắt Lớp Chashitsu phía sau sân vườn (y: 25.8..31.4): Chiếu Tatami xanh dịu
  quad(ctx, th.x0, th.y0, th.x1, th.y1, '#C5D8A4', INK, 2.0);
  ctx.save();
  ctx.strokeStyle = '#3F6212';
  ctx.lineWidth = 1.5;
  for (let gx = th.x0 + 2.6; gx < th.x1; gx += 2.6) {
    const a = isoToScreen(gx, th.y0 + 0.15);
    const b = isoToScreen(gx, th.y1 - 0.15);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  const midA = isoToScreen(th.x0 + 0.2, 28.5);
  const midB = isoToScreen(th.x1 - 0.2, 28.5);
  ctx.beginPath();
  ctx.moveTo(midA.x, midA.y);
  ctx.lineTo(midB.x, midB.y);
  ctx.stroke();
  ctx.restore();

  // 3) Tường gỗ tuyết tùng cắt lớp chuẩn + Mái ngói nâu trà khít góc + gờ tường thấp bọc Nam & Đông
  drawIsoCutawayEnclosure(ctx, isoToScreen, {
    x0: th.x0,
    y0: th.y0,
    x1: th.x1,
    y1: th.y1,
    wallH: 44,
    lowWallH: 13,
    wallThick: 0.24,
    eaveOverhang: 0.18,
    roofColor: '#5C3D28',
    roofTrim: '#3F2718',
    wallLight: '#F3E3CA',
    wallMid: '#EAD5B8',
    wallDark: '#D4B48C',
    plinthColor: '#8C6036',
    postColor: '#5C3D28',
    backNorth: false,
    backWest: true,
    frontSouth: true,
    frontEast: true
  });
  drawKawaraRoof(ctx, isoToScreen, th.x0 - 0.18, th.y0 - 0.18, th.x0 + 0.65, th.y1 + 0.18, 44, 14, '#5C3D28', '#3F2718');

  // 4) Quầy Pha Trà Matcha & Nặn Mochi dọc tường Tây (cối đá xanh Chausu, ấm gang Tetsubin, tủ kính Dango/Mochi)
  const ka = cfg.kitchenArea;
  box(ctx, ka.x0, ka.y0, ka.x1, ka.y1, 18, '#E5C69B', '#C49A6C', '#9E7447', 1.5);
  const millP = isoToScreen(7.5, 27.1);
  ctx.save();
  ctx.fillStyle = '#4ADE80';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(millP.x, millP.y - 19, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#15803D';
  ctx.beginPath();
  ctx.arc(millP.x, millP.y - 20, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const ketP = isoToScreen(7.5, 28.6);
  ctx.save();
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(ketP.x, ketP.y - 19, 8.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(ketP.x, ketP.y - 23, 6, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  // Tủ kính nhỏ bày Dango 3 màu & Mochi hồng
  box(ctx, 6.8, 29.6, 8.3, 30.6, 24, 'rgba(224,242,254,0.8)', '#BAE6FD', '#7DD3FC', 1.2);
  const dispP = isoToScreen(7.55, 30.1);
  ctx.save();
  ['#F472B6', '#FFFDF9', '#4ADE80'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(dispP.x - 6 + i * 6, dispP.y - 22, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  // Mặt quầy pickupCounter đặt khay trà đã pha
  box(ctx, 8.45, 27.8, 9.2, 29.2, 16, '#FEF3C7', '#C98A55', '#92400E', 1.2);

  // 5) 6 Vị Trí Ngồi (M1–M2 Ghế Dài Dù Đỏ Wagasa sân trước | M3–M6 Bàn Chiếu Tatami Nhà Trà)
  const nextLocked = cfg.tables
    .filter((t) => !mw.tables?.[t.id]?.unlocked)
    .sort((a, b) => a.unlockCost - b.unlockCost)[0];

  cfg.tables.forEach((seat) => {
    const st = mw.tables?.[seat.id];
    const p = isoToScreen(seat.gx, seat.gy);
    if (st?.unlocked) {
      if (seat.isOutdoor) {
        ctx.save();
        ctx.fillStyle = 'rgba(30, 20, 14, 0.16)';
        ctx.beginPath();
        ctx.ellipse(p.x + 2, p.y + 4, 24, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        box(ctx, seat.gx - 0.72, seat.gy - 0.42, seat.gx + 0.72, seat.gy + 0.35, 11, '#DC2626', '#991B1B', '#7F1D1D', 1.4);
        ctx.save();
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x + 12, p.y - 8);
        ctx.lineTo(p.x + 12, p.y - 44);
        ctx.stroke();
        ctx.fillStyle = '#DC2626';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(p.x + 8, p.y - 44, 24, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 1.1;
        for (let r = -2; r <= 2; r++) {
          ctx.beginPath();
          ctx.moveTo(p.x + 8, p.y - 46);
          ctx.lineTo(p.x + 8 + r * 9, p.y - 38);
          ctx.stroke();
        }
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(p.x + 8, p.y - 46, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        [isoToScreen(seat.gx, seat.gy - 0.62), isoToScreen(seat.gx, seat.gy + 0.62)].forEach((cp) => {
          ctx.save();
          ctx.fillStyle = '#15803D';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cp.x, cp.y, 11.5, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        box(ctx, seat.gx - 0.62, seat.gy - 0.42, seat.gx + 0.62, seat.gy + 0.42, 12, '#78350F', '#5C2D0C', '#451A03', 1.4);
        ctx.save();
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(p.x + 7, p.y - 17, 3.5, 5);
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.arc(p.x + 8.8, p.y - 18.5, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else {
      quad(
        ctx,
        seat.gx - 0.6,
        seat.gy - 0.42,
        seat.gx + 0.6,
        seat.gy + 0.42,
        'rgba(255, 248, 238, 0.34)',
        'rgba(21, 128, 61, 0.4)',
        1.3
      );
      if (!skipSmallLabels && nextLocked && nextLocked.id === seat.id) {
        ctx.save();
        ctx.fillStyle = '#DCFCE7';
        ctx.strokeStyle = '#14532D';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(p.x - 36, p.y - 9, 72, 18, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#14532D';
        ctx.font = '800 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Mở ${formatCurrency(seat.unlockCost, 0)}`, p.x, p.y);
        ctx.restore();
      }
    }
  });
}

// =========================================================================
// TẦNG 5: KIẾN TRÚC CUNG ĐÌNH SẢNH TIỆC KAISEKI VEN KÊNH (PHASE 4 — BỜ ĐÔNG KÊNH!)
// =========================================================================
export function drawKaisekiWingBuilding(ctx, state, skipSmallLabels = false) {
  const kw = state?.wings?.kaiseki_wing;
  if (!kw?.unlocked) return;
  const cfg = KAISEKI_WING_CONFIG;
  const bal = cfg.balconyArea;
  const hall = cfg.hallArea;

  // Chóp đồng vàng Giboshi trên lan can Cầu Gỗ Đỏ Taiko-bashi (khớp sát đầu Đông vào thềm cổng Sảnh Kaiseki!)
  [
    [29.1, 7.6],
    [32.3, 7.6],
    [35.6, 7.6],
    [29.1, 9.5],
    [32.3, 9.5],
    [35.6, 9.5]
  ].forEach(([gx, gy]) => {
    const gp = isoToScreen(gx, gy);
    ctx.save();
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(gp.x, gp.y - 21, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // 1) Sàn Ban Công Ven Kênh Kawayuka (x: 35.6..38.0): gỗ Hinoki sáng + Thềm nối kín tuyệt đối với đầu Đông Cầu Gỗ Đỏ!
  quad(ctx, bal.x0, bal.y0, bal.x1, bal.y1, '#E6C79C', INK, 2.0);
  drawDoorPorchAndThreshold(ctx, isoToScreen, {
    x0: 35.4,
    y0: 7.7,
    x1: 36.6,
    y1: 9.5,
    matX0: 35.75,
    matY0: 8.0,
    matX1: 36.35,
    matY1: 9.2,
    stoneFill: '#E6C79C',
    matFill: '#991B1B',
    matStroke: '#FACC15'
  });
  // Lan can đỏ son phía Tây ven kênh ăn khít vào 2 mép lan can Cầu Gỗ Đỏ (7.6 & 9.5) — 0 khe hở cỏ!
  box(ctx, bal.x0, bal.y0, bal.x0 + 0.22, 7.65, 14, '#EF4444', '#B91C1C', '#7F1D1D', 1.2);
  box(ctx, bal.x0, 9.55, bal.x0 + 0.22, bal.y1, 14, '#EF4444', '#B91C1C', '#7F1D1D', 1.2);
  box(ctx, bal.x0, bal.y0, bal.x1, bal.y0 + 0.2, 14, '#EF4444', '#B91C1C', '#7F1D1D', 1.2);
  box(ctx, bal.x0, bal.y1 - 0.2, bal.x1, bal.y1, 14, '#EF4444', '#B91C1C', '#7F1D1D', 1.2);

  // Line xếp hàng Cozy 4 chỗ dọc đầu Đông cầu gỗ đỏ (khớp queueSlots gy: 10.15..12.55!)
  drawCozyQueueLane(ctx, isoToScreen, {
    x0: 35.22,
    y0: 9.78,
    x1: 36.08,
    y1: 12.95,
    ropeEdge: 'west',
    postCount: 4,
    style: 'japan'
  });

  // 2) Đại Sảnh Tiệc Hoàng Gia Kaiseki (x: 38.0..45.4): Chiếu Tatami viền gấm đỏ-vàng
  quad(ctx, hall.x0, hall.y0, hall.x1, hall.y1, '#D9E4B5', INK, 2.0);
  ctx.save();
  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 1.6;
  for (let gx = hall.x0 + 2.4; gx < hall.x1; gx += 2.4) {
    const a = isoToScreen(gx, hall.y0 + 0.2);
    const b = isoToScreen(gx, hall.y1 - 0.15);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  const midA = isoToScreen(hall.x0 + 0.2, 8.6);
  const midB = isoToScreen(hall.x1 - 0.2, 8.6);
  ctx.beginPath();
  ctx.moveTo(midA.x, midA.y);
  ctx.lineTo(midB.x, midB.y);
  ctx.stroke();
  ctx.restore();

  // 3) Tường quán cắt lớp cung đình (tường hậu Bắc + gờ tường thấp Nam & Đông + 4 trụ góc + mái ngói Kawara viền vàng kim!)
  drawIsoCutawayEnclosure(ctx, isoToScreen, {
    x0: hall.x0,
    y0: hall.y0,
    x1: hall.x1,
    y1: hall.y1,
    wallH: 48,
    lowWallH: 15,
    wallThick: 0.24,
    eaveOverhang: 0.18,
    roofColor: '#1E293B',
    roofTrim: '#0F172A',
    wallLight: '#FEF3C7',
    wallMid: '#F5E6D3',
    wallDark: '#E5D5C5',
    plinthColor: '#7F1D1D',
    postColor: '#450A0A',
    accentGold: '#FACC15',
    backNorth: true,
    backWest: false,
    frontSouth: true,
    frontEast: true
  });
  drawKawaraRoof(ctx, isoToScreen, hall.x0 - 0.18, hall.y0 - 0.18, hall.x1 + 0.18, hall.y0 + 0.65, 48, 16, '#1E293B', '#0F172A', '#FACC15');

  // Bình phong gấp lá vàng Kin-byobu vẽ cành thông & hoa anh đào dọc tường hậu
  [39.8, 42.4].forEach((bx) => {
    const bp = isoToScreen(bx, hall.y0 + 0.42);
    ctx.save();
    ctx.fillStyle = '#FDE047';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.6;
    ctx.fillRect(bp.x - 16, bp.y - 34, 32, 22);
    ctx.strokeRect(bp.x - 16, bp.y - 34, 32, 22);
    // Cành thông xanh & chấm hoa anh đào hồng trên bình phong vàng
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bp.x - 10, bp.y - 16);
    ctx.quadraticCurveTo(bp.x, bp.y - 26, bp.x + 10, bp.y - 22);
    ctx.stroke();
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(bp.x - 4, bp.y - 25, 2.5, 0, Math.PI * 2);
    ctx.arc(bp.x + 5, bp.y - 24, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 4) Bếp Nghệ Nhân Kaiseki (dọc cánh Đông x: 43.2..45.0): Quầy Hinoki nguyên khối + Nồi lẩu đồng + Khay sơn mài
  const ka = cfg.kitchenArea;
  box(ctx, ka.x0, ka.y0, ka.x1, ka.y1, 18, '#F5DEC0', '#D4A574', '#A46A3D', 1.5);
  // Khay trưng bày cá/nấm quý & nồi lẩu đồng vàng
  const nabeP = isoToScreen(44.1, 8.7);
  ctx.save();
  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(nabeP.x, nabeP.y - 20, 10, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.ellipse(nabeP.x, nabeP.y - 20, 6.5, 3.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Mặt quầy pickupCounter sơn mài đỏ-đen
  box(ctx, 42.3, 8.0, 43.1, 9.4, 17, '#991B1B', '#1E293B', '#0F172A', 1.3);

  // 5) Cổng Chào Sơn Son + Rèm Noren Tím Hoàng Gia + Biển hiệu sơn mài đen chữ vàng KAISEKI gắn đỉnh cổng
  const gateP = isoToScreen(37.9, 8.6);
  ctx.save();
  ctx.strokeStyle = '#B91C1C';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(gateP.x - 19, gateP.y);
  ctx.lineTo(gateP.x - 19, gateP.y - 38);
  ctx.lineTo(gateP.x + 19, gateP.y - 38);
  ctx.lineTo(gateP.x + 19, gateP.y);
  ctx.stroke();
  ctx.fillStyle = '#581C87';
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 1.3;
  ctx.fillRect(gateP.x - 17, gateP.y - 37, 34, 13);
  ctx.strokeRect(gateP.x - 17, gateP.y - 37, 34, 13);
  ctx.restore();
  drawArchitecturalSignboard(ctx, gateP.x, gateP.y - 46, 'KAISEKI', {
    bg: '#1C1917',
    border: '#FACC15',
    textColor: '#FEF08A',
    fontSize: 8.5,
    padX: 8,
    height: 15
  });

  // 6) 6 Bàn Tiệc Kaiseki (K1-K2 Chòi Ven Kênh Kawayuka + Đèn Andon | K3-K6 Bàn Sơn Mài Đại Sảnh)
  const nextLocked = cfg.tables
    .filter((t) => !kw.tables?.[t.id]?.unlocked)
    .sort((a, b) => a.unlockCost - b.unlockCost)[0];

  cfg.tables.forEach((tbl) => {
    const st = kw.tables?.[tbl.id];
    const p = isoToScreen(tbl.gx, tbl.gy);
    if (st?.unlocked) {
      const cushionCol = tbl.isBalcony ? '#F59E0B' : '#991B1B';
      [isoToScreen(tbl.gx, tbl.gy - 0.65), isoToScreen(tbl.gx, tbl.gy + 0.65)].forEach((cp) => {
        ctx.save();
        ctx.fillStyle = cushionCol;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cp.x, cp.y, 11.5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      // Bàn sơn mài đen viền son hoàng gia
      box(ctx, tbl.gx - 0.62, tbl.gy - 0.44, tbl.gx + 0.62, tbl.gy + 0.44, 14, '#1E293B', '#991B1B', '#450A0A', 1.5);
      quad(ctx, tbl.gx - 0.42, tbl.gy - 0.26, tbl.gx + 0.42, tbl.gy + 0.26, '#7F1D1D', '#FACC15', 1.0);
      if (tbl.isBalcony) {
        // Đèn lồng giấy đứng Andon bên chòi ven kênh hắt sáng ấm
        ctx.save();
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 1.3;
        ctx.fillRect(p.x - 18, p.y - 22, 7, 13);
        ctx.strokeRect(p.x - 18, p.y - 22, 7, 13);
        ctx.restore();
      }
    } else {
      quad(
        ctx,
        tbl.gx - 0.6,
        tbl.gy - 0.42,
        tbl.gx + 0.6,
        tbl.gy + 0.42,
        'rgba(255, 248, 238, 0.34)',
        'rgba(124, 58, 237, 0.4)',
        1.3
      );
      if (!skipSmallLabels && nextLocked && nextLocked.id === tbl.id) {
        ctx.save();
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(p.x - 36, p.y - 9, 72, 18, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#78350F';
        ctx.font = '800 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Mở ${formatCurrency(tbl.unlockCost, 0)}`, p.x, p.y);
        ctx.restore();
      }
    }
  });
}

// =========================================================================
// TẦNG 6: BIỂN TÊN RÕ NÉT CHO 4 CÁNH PHỐ CỔ (KHI CHƯA MỞ)
// =========================================================================
export function drawKyotoWingsSigns(ctx, state) {
  const tw = state?.wings?.teppan_wing;
  const rw = state?.wings?.ramen_wing;
  const mw = state?.wings?.teahouse_wing;
  const kw = state?.wings?.kaiseki_wing;
  const cfg = TEPPAN_WING_CONFIG;
  const rcfg = RAMEN_WING_CONFIG;
  const mcfg = TEAHOUSE_WING_CONFIG;
  const kcfg = KAISEKI_WING_CONFIG;
  if (!tw?.unlocked) {
    drawWoodenSign(ctx, cfg.gx, cfg.gy, 'Sảnh Teppanyaki', `🔒 ${formatCurrency(cfg.unlockCost, 0)}`, '#DC2626');
  }
  if (!rw?.unlocked) {
    drawWoodenSign(ctx, rcfg.gx, rcfg.gy, 'Quán Mì Ramen', `🔒 ${formatCurrency(rcfg.unlockCost, 0)}`, '#1E3A8A');
  }
  if (!mw?.unlocked) {
    drawWoodenSign(ctx, mcfg.gx, mcfg.gy, 'Vườn Trà Đạo', `🔒 ${formatCurrency(mcfg.unlockCost, 0)}`, '#16A34A');
  }
  if (!kw?.unlocked) {
    drawWoodenSign(ctx, kcfg.gx, kcfg.gy, 'Sảnh Tiệc Kaiseki', `🔒 ${formatCurrency(kcfg.unlockCost, 0)}`, '#7C3AED');
  }
  FUTURE_WING_PLOTS.forEach((fp) => {
    drawWoodenSign(ctx, fp.gx, fp.gy, fp.name, fp.subtitle, fp.accent);
  });
}

// =========================================================================
// SPRITE CACHE SUPERSAMPLED 2.5x–3.0x (pad=3px chống cắt viền, tự reset khi đổi chế độ đồ họa!)
// =========================================================================
const spriteCache = {};
let cachedSpriteScale = 0;

if (typeof window !== 'undefined') {
  subscribePerfMode(() => {
    Object.keys(spriteCache).forEach((k) => delete spriteCache[k]);
    cachedSpriteScale = 0;
  });
}

function ensureSpriteScaleFresh() {
  const scale = getPerfProfile().spriteScale || 2.5;
  if (cachedSpriteScale && cachedSpriteScale !== scale) {
    Object.keys(spriteCache).forEach((k) => delete spriteCache[k]);
  }
  cachedSpriteScale = scale;
  return scale;
}

function makeHiResSprite(logicalW, logicalH, drawFn) {
  const scale = ensureSpriteScaleFresh();
  const pad = 3;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil((logicalW + pad * 2) * scale));
  c.height = Math.max(1, Math.ceil((logicalH + pad * 2) * scale));
  c._lw = logicalW;
  c._lh = logicalH;
  c._pad = pad;
  const g = c.getContext('2d');
  g.scale(scale, scale);
  g.translate(pad, pad);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  drawFn(g);
  return c;
}

export function getTeppanPlateSprite(dishId) {
  ensureSpriteScaleFresh();
  const key = `plate_${dishId}`;
  if (spriteCache[key]) return spriteCache[key];
  const c = makeHiResSprite(34, 24, (g) => {
    g.translate(17, 13);
    // Đĩa gang đen Teppanyaki
    g.fillStyle = '#1E293B';
    g.strokeStyle = INK;
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(0, 2, 13, 6.5, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    if (dishId === 'teppan_shrimp') {
      g.fillStyle = '#EF4444';
      g.beginPath();
      g.ellipse(-3, 1, 6, 3.2, -0.2, 0, Math.PI * 2);
      g.ellipse(4, 1, 5.5, 3, 0.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FACC15';
      g.fillRect(-2, -1, 4, 2);
    } else if (dishId === 'teppan_garlic_rice') {
      g.fillStyle = '#FDE68A';
      g.beginPath();
      g.ellipse(0, 0, 8.5, 4.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#78350F';
      g.fillRect(-5, -2, 4, 3);
      g.fillRect(1, -1, 4, 3);
      g.fillStyle = '#22C55E';
      g.fillRect(-1, -3, 3, 2);
    } else {
      g.fillStyle = '#FB923C';
      g.fillRect(-8, -2, 16, 6);
      g.strokeStyle = '#9A3412';
      g.lineWidth = 1;
      g.strokeRect(-8, -2, 16, 6);
      g.fillStyle = '#FEF08A';
      g.fillRect(-2, -3, 4, 3);
      g.fillStyle = '#22C55E';
      g.fillRect(5, 0, 4, 3);
    }
  });
  spriteCache[key] = c;
  return c;
}

export function getRamenDishSprite(dishId) {
  const key = `ramen_dish_${dishId}`;
  if (spriteCache[key]) return spriteCache[key];
  const c = makeHiResSprite(36, 26, (g) => {
    g.translate(18, 15);
    if (dishId === 'ramen_gyoza_set') {
      g.fillStyle = '#78350F';
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.beginPath();
      g.roundRect(-14, -5, 28, 13, 4);
      g.fill();
      g.stroke();
      [-7, -2, 3].forEach((gx) => {
        g.fillStyle = '#F59E0B';
        g.beginPath();
        g.ellipse(gx, 1, 3.6, 2.2, -0.25, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      });
      g.fillStyle = '#991B1B';
      g.beginPath();
      g.arc(9, 0, 5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#D97706';
      g.beginPath();
      g.arc(9, -0.5, 3.3, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = '#1E293B';
      g.strokeStyle = INK;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(0, 1, 11.5, 0, Math.PI);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#DC2626';
      g.beginPath();
      g.ellipse(0, 0, 12.2, 6.2, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      const broth =
        dishId === 'ramen_tonkotsu_deluxe'
          ? '#FEF3C7'
          : dishId === 'ramen_seafood_spicy'
          ? '#EF4444'
          : '#B45309';
      g.fillStyle = broth;
      g.beginPath();
      g.ellipse(0, 0, 9.6, 4.6, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#FDE047';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(-6, 0);
      g.quadraticCurveTo(0, 3, 6, 0);
      g.stroke();
      if (dishId === 'ramen_tonkotsu_deluxe') {
        g.fillStyle = '#FFFDF9';
        g.beginPath();
        g.ellipse(-4, -1, 3.6, 2.5, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#F97316';
        g.beginPath();
        g.arc(-4, -1, 1.7, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#92400E';
        g.beginPath();
        g.ellipse(4.5, -1, 3.4, 2.2, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#F472B6';
        g.beginPath();
        g.arc(1, 2, 2.1, 0, Math.PI * 2);
        g.fill();
      } else if (dishId === 'ramen_seafood_spicy') {
        g.fillStyle = '#FB923C';
        g.beginPath();
        g.ellipse(-3, -1, 4.5, 2.4, -0.3, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#FEF08A';
        g.beginPath();
        g.arc(4.5, 0.5, 2.4, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#22C55E';
        g.fillRect(-1, -3, 3, 2);
      } else {
        g.fillStyle = '#14532D';
        g.fillRect(-7, -5, 5, 5);
        g.fillStyle = '#4ADE80';
        g.fillRect(1, -2, 3, 2);
        g.fillRect(4, 0, 2.5, 2);
      }
    }
  });
  spriteCache[key] = c;
  return c;
}

export function getRamenDirtyStackSprite() {
  const key = 'ramen_dirty_stack';
  if (spriteCache[key]) return spriteCache[key];
  const c = makeHiResSprite(28, 24, (g) => {
    g.translate(14, 18);
    [0, -5].forEach((oy, idx) => {
      g.fillStyle = idx === 0 ? '#1E293B' : '#CBD5E1';
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0, oy, 10 - idx, 4.8, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    });
    g.strokeStyle = '#78350F';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-9, -7);
    g.lineTo(10, -4);
    g.stroke();
  });
  spriteCache[key] = c;
  return c;
}

export function getTeahouseDishSprite(dishId) {
  const key = `tea_dish_${dishId}`;
  if (spriteCache[key]) return spriteCache[key];
  const c = makeHiResSprite(36, 26, (g) => {
    g.translate(18, 15);
    g.fillStyle = dishId === 'tea_imperial_wagashi' ? '#1E293B' : '#92400E';
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.roundRect(-14, -5, 28, 13, 4);
    g.fill();
    g.stroke();
    if (dishId === 'tea_sakura_mochi') {
      g.fillStyle = '#15803D';
      g.beginPath();
      g.ellipse(0, 1, 9, 5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#F472B6';
      g.beginPath();
      g.ellipse(0, -1, 7.5, 4.2, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#FCE7F3';
      g.beginPath();
      g.arc(-2, -2, 1.8, 0, Math.PI * 2);
      g.fill();
    } else if (dishId === 'tea_warabi_parfait') {
      g.fillStyle = '#E0F2FE';
      g.beginPath();
      g.moveTo(-6, -8);
      g.lineTo(6, -8);
      g.lineTo(4, 5);
      g.lineTo(-4, 5);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#22C55E';
      g.fillRect(-4.5, -6, 9, 4);
      g.fillStyle = '#FFFDF9';
      g.beginPath();
      g.arc(0, -8, 4.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#15803D';
      g.beginPath();
      g.arc(2, -10, 2.5, 0, Math.PI * 2);
      g.fill();
    } else if (dishId === 'tea_imperial_wagashi') {
      g.fillStyle = '#475569';
      g.beginPath();
      g.arc(-6, 0, 5.2, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#FACC15';
      g.beginPath();
      g.arc(4, -1, 3.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#F472B6';
      g.beginPath();
      g.arc(9, 2, 3.0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = '#1E293B';
      g.beginPath();
      g.arc(-6, 0, 5.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#22C55E';
      g.beginPath();
      g.arc(-6, -0.5, 3.8, 0, Math.PI * 2);
      g.fill();
      [
        [3, -1, '#F472B6'],
        [7, 0.5, '#FFFDF9'],
        [11, 2, '#4ADE80']
      ].forEach(([dx, dy, col]) => {
        g.fillStyle = col;
        g.beginPath();
        g.arc(dx, dy, 2.5, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      });
    }
  });
  spriteCache[key] = c;
  return c;
}

export function getTeahouseDirtyTraySprite() {
  const key = 'tea_dirty_tray';
  if (spriteCache[key]) return spriteCache[key];
  const c = makeHiResSprite(30, 24, (g) => {
    g.translate(15, 17);
    g.fillStyle = '#78350F';
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.roundRect(-12, -3, 24, 9, 3);
    g.fill();
    g.stroke();
    g.fillStyle = '#CBD5E1';
    g.beginPath();
    g.arc(-4, -4, 4.2, 0, Math.PI * 2);
    g.arc(5, -3, 3.2, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  });
  spriteCache[key] = c;
  return c;
}

export function getKaisekiDishSprite(dishId) {
  const key = `kaiseki_dish_${dishId}`;
  if (spriteCache[key]) return spriteCache[key];
  const c = makeHiResSprite(40, 28, (g) => {
    g.translate(20, 16);
    if (dishId === 'kaiseki_otsukuri') {
      g.fillStyle = '#B45309';
      g.strokeStyle = INK;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(-16, 0);
      g.quadraticCurveTo(0, 10, 16, -2);
      g.lineTo(12, -6);
      g.lineTo(-12, -5);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#EF4444';
      g.fillRect(-8, -4, 5, 4);
      g.fillStyle = '#FB923C';
      g.fillRect(-2, -4, 5, 4);
      g.fillStyle = '#FFFDF9';
      g.fillRect(4, -4, 5, 4);
    } else if (dishId === 'kaiseki_wagyu_nabe') {
      g.fillStyle = '#1E293B';
      g.strokeStyle = '#FACC15';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(0, 1, 13, 7, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#DC2626';
      g.beginPath();
      g.ellipse(-4, 0, 5, 3, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#D97706';
      g.beginPath();
      g.arc(5, 0, 3.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#4ADE80';
      g.fillRect(-1, -3, 4, 2);
    } else if (dishId === 'kaiseki_imperial_feast') {
      g.fillStyle = '#0F172A';
      g.strokeStyle = '#FACC15';
      g.lineWidth = 1.8;
      g.beginPath();
      g.roundRect(-16, -7, 32, 16, 4);
      g.fill();
      g.stroke();
      const cols = ['#EF4444', '#FACC15', '#4ADE80', '#FB923C', '#F472B6', '#38BDF8'];
      for (let i = 0; i < 6; i++) {
        g.fillStyle = cols[i];
        g.beginPath();
        g.arc(-10 + (i % 3) * 10, -2 + Math.floor(i / 3) * 6, 3, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      g.fillStyle = '#7F1D1D';
      g.strokeStyle = '#FACC15';
      g.lineWidth = 1.5;
      g.beginPath();
      g.roundRect(-14, -6, 28, 14, 3);
      g.fill();
      g.stroke();
      [
        [-6, -2, '#4ADE80'],
        [5, -2, '#FB923C'],
        [-6, 4, '#FACC15'],
        [5, 4, '#F472B6']
      ].forEach(([dx, dy, col]) => {
        g.fillStyle = col;
        g.beginPath();
        g.arc(dx, dy, 3.1, 0, Math.PI * 2);
        g.fill();
      });
    }
  });
  spriteCache[key] = c;
  return c;
}

export function getKaisekiDirtyTraySprite() {
  const key = 'kaiseki_dirty_tray';
  if (spriteCache[key]) return spriteCache[key];
  const c = makeHiResSprite(32, 24, (g) => {
    g.translate(16, 17);
    [0, -4].forEach((oy, idx) => {
      g.fillStyle = idx === 0 ? '#1E293B' : '#991B1B';
      g.strokeStyle = '#FACC15';
      g.lineWidth = 1.2;
      g.beginPath();
      g.roundRect(-12 + idx, oy - 3, 24 - idx * 2, 7, 2);
      g.fill();
      g.stroke();
    });
  });
  spriteCache[key] = c;
  return c;
}
