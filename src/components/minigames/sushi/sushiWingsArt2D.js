// Đồ Họa 2D Vector Isometric Cắt Lớp + Sprite Cache cho:
// - Phase 1: Sảnh Bếp Nướng Teppanyaki (teppan_wing)
// - Phase 2: Quán Mì Ramen & Gyoza (ramen_wing)
// - 2 Lô Đất Quy Hoạch Sẵn cho Phase 3 & 4 (Vườn Trà Đạo, Sảnh Tiệc Kaiseki)

import { isoToScreen, formatCurrency } from './sushiConfig';
import { TEPPAN_WING_CONFIG, RAMEN_WING_CONFIG, FUTURE_WING_PLOTS } from './sushiWingsConfig';
import { drawStonePath, drawKawaraRoof } from './sushiArtUtils';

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
  const cfg = TEPPAN_WING_CONFIG;
  const rcfg = RAMEN_WING_CONFIG;
  // Lối đá Ishidatami nối thẳng từ vỉa hè mặt tiền (gy = 11.2) lên cửa Noren Sảnh Teppanyaki (gy = 5.8)
  drawStonePath(ctx, isoToScreen, -15.2, 5.8, -13.1, 11.4, '#E6D9C7', 'rgba(74,53,37,0.22)');

  // Vỉa hè lát đá Ishidatami bờ Nam đường nhựa nối thẳng từ đầu Nam Zebra Crosswalk (gx: 3.1..5.2, gy = 21.0) sang cửa Quán Mì Ramen!
  drawStonePath(ctx, isoToScreen, -2.0, 21.15, 5.3, 22.8, '#E6D9C7', 'rgba(74,53,37,0.22)');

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
  // 2 lô đất quy hoạch cho Phase 3 & Phase 4
  FUTURE_WING_PLOTS.forEach((fp) => {
    drawFencedPlot(ctx, fp.x0, fp.y0, fp.x1, fp.y1);
  });
}

// =========================================================================
// TẦNG 5: KIẾN TRÚC CẮT LỚP SẢNH BẾP NƯỚNG TEPPANYAKI (KHI ĐÃ MỞ KHÓA!)
// =========================================================================
export function drawTeppanWingBuilding(ctx, state) {
  const tw = state?.wings?.teppan_wing;
  if (!tw?.unlocked) return;
  const cfg = TEPPAN_WING_CONFIG;
  const { x0, y0, x1, y1 } = cfg;

  // 1) Nền sàn gỗ sẫm Hinoki ấm cúng + kẻ vân ván gỗ
  quad(ctx, x0, y0, x1, y1, '#D7B996', INK, 2.2);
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

  // 2) Tường hậu (Bắc) & Tường hông trái (Tây) kiểu gỗ tối + ốp đá xám + mái ngói Kawara
  box(ctx, x0, y0, x1, y0 + 0.42, 46, '#475569', '#57534E', '#44403C', 1.6);
  box(ctx, x0, y0, x0 + 0.42, y1, 44, '#475569', '#78350F', '#5C2D0C', 1.6);
  drawKawaraRoof(ctx, isoToScreen, x0 - 0.25, y0 - 0.35, x1 + 0.25, y0 + 0.8, 46, 16, '#334155', '#1E293B');

  // 3) Quầy Bếp Nướng Teppanyaki (Đá đen bóng + Vỉ gang thép sáng + Chụp hút khói kim loại!)
  const ka = cfg.kitchenArea;
  box(ctx, ka.x0, ka.y0, ka.x1, ka.y1, 20, '#334155', '#1E293B', '#0F172A', 1.6);
  // Vỉ gang nướng thép sáng bóng đặt trên mặt đá đen
  quad(ctx, ka.x0 + 0.35, ka.y0 + 0.3, ka.x1 - 0.35, ka.y1 - 0.3, '#CBD5E1', '#475569', 1.4);
  quad(ctx, ka.x0 + 0.55, ka.y0 + 0.48, ka.x1 - 0.55, ka.y0 + 0.72, '#F1F5F9');
  // Khay đặt đĩa thành phẩm (pickupCounter)
  box(ctx, -17.5, -2.55, -15.7, -2.05, 16, '#F5E6D3', '#C98A55', '#92400E', 1.3);
  // Chụp hút khói kim loại treo phía trên bếp gang
  box(ctx, ka.x0 + 0.6, ka.y0 + 0.15, ka.x1 - 0.6, ka.y0 + 0.9, 54, '#94A3B8', '#64748B', '#475569', 1.2);

  // 4) 6 Ô Bàn Nướng Teppanyaki (T1..T6 — chỉ hiện DUY NHẤT 1 nhãn "Mở $XX" cho bàn rẻ nhất tiếp theo!)
  const nextLocked = cfg.tables
    .filter((t) => !tw.tables?.[t.id]?.unlocked)
    .sort((a, b) => a.unlockCost - b.unlockCost)[0];

  cfg.tables.forEach((tbl) => {
    const st = tw.tables?.[tbl.id];
    const p = isoToScreen(tbl.gx, tbl.gy);
    if (st?.unlocked) {
      // 2 đệm ngồi đỏ trầm trên & dưới bàn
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
      // Bàn gỗ tối có viền bếp nướng đồng ở giữa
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
      if (nextLocked && nextLocked.id === tbl.id) {
        ctx.save();
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(p.x - 36, p.y - 10, 72, 20, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = '900 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Mở ${formatCurrency(tbl.unlockCost, 0)}`, p.x, p.y);
        ctx.restore();
      }
    }
  });

  // 5) Mặt tiền cắt lớp + Cửa vòm Noren đỏ son + 2 Đèn lồng Akachochin + Line xếp hàng mini 4 chỗ
  box(ctx, x0, y1 - 0.35, -15.1, y1, 16, '#78350F', '#92400E', '#5C2D0C', 1.4);
  box(ctx, -13.3, y1 - 0.35, x1, y1, 16, '#78350F', '#92400E', '#5C2D0C', 1.4);
  // Thảm chào & Line xếp hàng mini 4 chỗ
  quad(ctx, -15.0, y1 + 0.05, -13.4, y1 + 0.72, '#D6D3D1', INK, 1.4);
  quad(ctx, -18.5, y1 + 0.35, -14.8, y1 + 1.15, '#FEF3C7', '#D97706', 1.4);

  // Rèm Noren đỏ son & 2 đèn lồng Akachochin hai bên cổng
  const doorP = isoToScreen(-14.2, y1);
  ctx.save();
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(doorP.x - 19, doorP.y - 34, 38, 13);
  ctx.strokeRect(doorP.x - 19, doorP.y - 34, 38, 13);
  ctx.fillStyle = '#FEF08A';
  ctx.font = '900 8.5px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TEPPAN', doorP.x, doorP.y - 25);
  [-24, 24].forEach((ox) => {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.ellipse(doorP.x + ox, doorP.y - 24, 5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

// =========================================================================
// TẦNG 5: KIẾN TRÚC CẮT LỚP QUÁN MÌ RAMEN & GYOZA (PHASE 2 — ĐỐI DIỆN ĐƯỜNG NHỰA!)
// =========================================================================
export function drawRamenWingBuilding(ctx, state) {
  const rw = state?.wings?.ramen_wing;
  if (!rw?.unlocked) return;
  const cfg = RAMEN_WING_CONFIG;
  const { x0, y0, x1, y1 } = cfg;

  // 1) Nền sàn gỗ tối ấm + kẻ vân ván gỗ + dải bóng tụ chân tường (AO)
  quad(ctx, x0, y0, x1, y1, '#C9A37C', INK, 2.2);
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
  // Bóng tụ chân tường Tây & Bắc
  quad(ctx, x0 + 0.35, y0 + 0.35, x0 + 0.9, y1 - 0.15, 'rgba(42, 28, 18, 0.14)');
  quad(ctx, x0 + 0.35, y0 + 0.35, x1 - 0.15, y0 + 0.85, 'rgba(42, 28, 18, 0.12)');

  // 2) Tường hậu Tây (vữa kem ốp lam gỗ nâu) + Mái ngói Kawara + Ống khói kim loại phía sau
  box(ctx, x0, y0, x0 + 0.42, y1, 46, '#334155', '#F5E6D3', '#D6B896', 1.6);
  // Ốp lam gỗ nâu dưới chân tường Tây
  box(ctx, x0 + 0.02, y0 + 0.1, x0 + 0.44, y1 - 0.1, 16, '#78350F', '#92400E', '#5C2D0C', 1.2);
  drawKawaraRoof(ctx, isoToScreen, x0 - 0.3, y0 - 0.25, x0 + 0.85, y1 + 0.25, 46, 15, '#1E293B', '#0F172A');

  // Ống khói kim loại phía sau khu bếp hầm nước dùng
  const chP = isoToScreen(x0 + 0.15, y0 + 2.2);
  ctx.save();
  ctx.fillStyle = '#94A3B8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(chP.x - 5, chP.y - 74, 10, 26);
  ctx.strokeRect(chP.x - 5, chP.y - 74, 10, 26);
  ctx.fillStyle = '#475569';
  ctx.fillRect(chP.x - 7, chP.y - 77, 14, 4);
  ctx.strokeRect(chP.x - 7, chP.y - 77, 14, 4);
  ctx.restore();

  // 3) Mặt tiền quay lên đường nhựa (hướng Bắc y = y0) — tường cắt lớp thấp chừa cửa lùa rộng (gx: 1.85..3.35)
  box(ctx, x0 + 0.42, y0, 1.85, y0 + 0.36, 22, '#78350F', '#F5E6D3', '#B45309', 1.5);
  box(ctx, 3.35, y0, x1, y0 + 0.36, 22, '#78350F', '#F5E6D3', '#B45309', 1.5);
  // Thảm chào xám & Line xếp hàng mini 4 chỗ dọc vỉa hè mặt tiền
  quad(ctx, 1.85, y0 - 0.72, 3.35, y0 - 0.05, '#D6D3D1', INK, 1.4);
  quad(ctx, -1.6, y0 - 1.12, 1.95, y0 - 0.35, '#E0E7FF', '#3730A3', 1.4);

  // Cửa gỗ lùa treo Rèm Noren xanh chàm họa tiết sóng trắng + 2 đèn lồng Akachochin đỏ + Biển RAMEN!
  const doorP = isoToScreen(2.6, y0);
  ctx.save();
  // Khung cổng gỗ
  ctx.strokeStyle = '#5C2D0C';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(doorP.x - 22, doorP.y - 2);
  ctx.lineTo(doorP.x - 22, doorP.y - 36);
  ctx.lineTo(doorP.x + 22, doorP.y - 36);
  ctx.lineTo(doorP.x + 22, doorP.y - 2);
  ctx.stroke();
  // Rèm Noren xanh chàm đậm (3 vạt rèm + họa tiết sóng trắng)
  ctx.fillStyle = '#1E3A8A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    const rx = doorP.x - 19 + i * 13;
    ctx.fillRect(rx, doorP.y - 35, 12, 14);
    ctx.strokeRect(rx, doorP.y - 35, 12, 14);
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(rx + 6, doorP.y - 25, 3.5, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
  }
  // Biển gỗ nổi RAMEN phía trên mái hiên
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(doorP.x - 24, doorP.y - 50, 48, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#991B1B';
  ctx.font = '900 8.5px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RAMEN', doorP.x, doorP.y - 43.5);
  // 2 đèn lồng đỏ lớn Akachochin hai bên cửa
  [-26, 26].forEach((ox) => {
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(doorP.x + ox, doorP.y - 24, 5.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(doorP.x + ox - 3, doorP.y - 25.5, 6, 2);
  });
  ctx.restore();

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
      if (nextLocked && nextLocked.id === seat.id) {
        ctx.save();
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(p.x - 36, p.y - 10, 72, 20, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = '900 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Mở ${formatCurrency(seat.unlockCost, 0)}`, p.x, p.y);
        ctx.restore();
      }
    }
  });
}

// =========================================================================
// TẦNG 6: BIỂN TÊN RÕ NÉT CHO LÔ ĐẤT TEPPAN, RAMEN (KHI CHƯA MỞ) & 2 PHASE TƯƠNG LAI
// =========================================================================
export function drawKyotoWingsSigns(ctx, state) {
  const tw = state?.wings?.teppan_wing;
  const rw = state?.wings?.ramen_wing;
  const cfg = TEPPAN_WING_CONFIG;
  const rcfg = RAMEN_WING_CONFIG;
  if (!tw?.unlocked) {
    drawWoodenSign(ctx, cfg.gx, cfg.gy, 'Sảnh Teppanyaki', `🔒 ${formatCurrency(cfg.unlockCost, 0)}`, '#DC2626');
  }
  if (!rw?.unlocked) {
    drawWoodenSign(ctx, rcfg.gx, rcfg.gy, 'Quán Mì Ramen', `🔒 ${formatCurrency(rcfg.unlockCost, 0)}`, '#1E3A8A');
  }
  FUTURE_WING_PLOTS.forEach((fp) => {
    drawWoodenSign(ctx, fp.gx, fp.gy, fp.name, fp.subtitle, fp.accent);
  });
}

// =========================================================================
// SPRITE CACHE NHẸ (< 1.5ms/frame): ĐẦU BẾP TEPPAN, BỒI BÀN TEPPAN & 3 ĐĨA MÓN
// =========================================================================
const spriteCache = {};

export function getTeppanPlateSprite(dishId) {
  const key = `plate_${dishId}`;
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas');
  c.width = 34;
  c.height = 24;
  const g = c.getContext('2d');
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
    // Cá hồi áp chảo bơ tỏi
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
  spriteCache[key] = c;
  return c;
}

export function getTeppanStaffSprite(role = 'chef') {
  const key = `staff_${role}`;
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas');
  c.width = 40;
  c.height = 54;
  const g = c.getContext('2d');
  g.translate(20, 46);
  // Bóng tiếp đất
  g.fillStyle = 'rgba(30,20,14,0.22)';
  g.beginPath();
  g.ellipse(0, 1, 10, 4.5, 0, 0, Math.PI * 2);
  g.fill();
  // Thân áo (Đầu bếp Teppan áo đen cổ đỏ | Bồi bàn Teppan tạp dề đỏ trầm)
  g.fillStyle = role === 'chef' ? '#1E293B' : '#991B1B';
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.roundRect(-8, -20, 16, 18, 5);
  g.fill();
  g.stroke();
  if (role === 'chef') {
    g.fillStyle = '#DC2626';
    g.fillRect(-2.5, -20, 5, 10);
  } else {
    g.fillStyle = '#FEF3C7';
    g.fillRect(-6, -20, 12, 5);
  }
  // Đầu mèo Mochi trắng kem + tai mèo
  g.fillStyle = '#FFF7ED';
  g.beginPath();
  g.arc(0, -28, 9.5, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Khăn buộc trán trắng cho Đầu bếp Teppan
  if (role === 'chef') {
    g.fillStyle = '#FFFDF9';
    g.fillRect(-9.5, -34, 19, 4.5);
    g.strokeRect(-9.5, -34, 19, 4.5);
    g.fillStyle = '#DC2626';
    g.beginPath();
    g.arc(0, -31.8, 2, 0, Math.PI * 2);
    g.fill();
  }
  // Mắt & má hồng
  g.fillStyle = INK;
  g.beginPath();
  g.arc(-3.2, -27.5, 1.3, 0, Math.PI * 2);
  g.arc(3.2, -27.5, 1.3, 0, Math.PI * 2);
  g.fill();
  spriteCache[key] = c;
  return c;
}

// =========================================================================
// SPRITE CACHE PHASE 2 (RAMEN & GYOZA): ĐẦU BẾP RAMEN, BỒI BÀN RAMEN (TRÁI/PHẢI),
// 4 BÁT/KHAY MÓN RAMEN & GYOZA + CHỒNG BÁT SỨ BẨN (0 save/restore TRONG LIVE LOOP!)
// =========================================================================
export function getRamenDishSprite(dishId) {
  const key = `ramen_dish_${dishId}`;
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas');
  c.width = 36;
  c.height = 26;
  const g = c.getContext('2d');
  g.translate(18, 15);

  if (dishId === 'ramen_gyoza_set') {
    // Khay Gyoza áp chảo vàng + bát súp Miso nhỏ bên cạnh
    g.fillStyle = '#78350F';
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.roundRect(-14, -5, 28, 13, 4);
    g.fill();
    g.stroke();
    // 3 bánh Gyoza vàng rộm
    [-7, -2, 3].forEach((gx) => {
      g.fillStyle = '#F59E0B';
      g.beginPath();
      g.ellipse(gx, 1, 3.6, 2.2, -0.25, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    });
    // Bát Miso đỏ-đen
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
    // Bát sứ Ramen đỏ-đen chuẩn Nhật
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

    // Nước dùng theo món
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

    // Sợi mì vàng
    g.strokeStyle = '#FDE047';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-6, 0);
    g.quadraticCurveTo(0, 3, 6, 0);
    g.stroke();

    if (dishId === 'ramen_tonkotsu_deluxe') {
      // Nửa quả trứng lòng đào cam + thịt Chashu + chả cá hồng Narutomaki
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
      // Tôm đỏ cong + nghêu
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
      // Mì Shoyu: miếng rong biển Nori + hành lá xanh
      g.fillStyle = '#14532D';
      g.fillRect(-7, -5, 5, 5);
      g.fillStyle = '#4ADE80';
      g.fillRect(1, -2, 3, 2);
      g.fillRect(4, 0, 2.5, 2);
    }
  }
  spriteCache[key] = c;
  return c;
}

export function getRamenDirtyStackSprite() {
  const key = 'ramen_dirty_stack';
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas');
  c.width = 28;
  c.height = 24;
  const g = c.getContext('2d');
  g.translate(14, 18);
  // Chồng 2 bát sứ Ramen bẩn (đỏ-đen & trắng xám)
  [0, -5].forEach((oy, idx) => {
    g.fillStyle = idx === 0 ? '#1E293B' : '#CBD5E1';
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(0, oy, 10 - idx, 4.8, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  });
  // Đôi đũa gác ngang
  g.strokeStyle = '#78350F';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-9, -7);
  g.lineTo(10, -4);
  g.stroke();
  spriteCache[key] = c;
  return c;
}

export function getRamenStaffSprite(role = 'chef', dir = 1) {
  const facing = dir < 0 ? 'L' : 'R';
  const key = `ramen_staff_${role}_${facing}`;
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas');
  c.width = 42;
  c.height = 56;
  const g = c.getContext('2d');
  g.translate(21, 48);
  if (facing === 'L') g.scale(-1, 1);

  // Bóng tiếp đất
  g.fillStyle = 'rgba(30,20,14,0.22)';
  g.beginPath();
  g.ellipse(0, 1, 10, 4.5, 0, 0, Math.PI * 2);
  g.fill();

  // Thân áo: Đầu bếp Ramen áo chàm đậm | Bồi bàn Ramen tạp dề xanh chàm đậm trên nền áo sáng
  g.fillStyle = role === 'chef' ? '#1E3A8A' : '#1E40AF';
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.roundRect(-8, -20, 16, 18, 5);
  g.fill();
  g.stroke();
  if (role === 'chef') {
    // Cổ áo chữ V trắng + rổ trụng mì bên tay phải
    g.fillStyle = '#E0F2FE';
    g.fillRect(-2.5, -20, 5, 8);
    g.strokeStyle = '#92400E';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(7, -12);
    g.lineTo(14, -18);
    g.stroke();
    g.fillStyle = '#CBD5E1';
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(14, -18, 3.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else {
    g.fillStyle = '#FFFDF9';
    g.fillRect(-6, -20, 12, 5);
  }

  // Đầu mèo Mochi trắng kem
  g.fillStyle = '#FFF7ED';
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(0, -28, 9.5, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  // Khăn quấn đầu Tenugui xanh chàm buộc sau gáy cho Đầu bếp Ramen
  if (role === 'chef') {
    g.fillStyle = '#1E3A8A';
    g.fillRect(-9.5, -34.5, 19, 4.8);
    g.strokeRect(-9.5, -34.5, 19, 4.8);
    g.fillStyle = '#E0F2FE';
    g.fillRect(-5, -33, 10, 1.6);
    // Đuôi khăn buộc sau gáy
    g.strokeStyle = '#1E3A8A';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-9, -32);
    g.lineTo(-14, -29);
    g.stroke();
  }

  // Mắt
  g.fillStyle = INK;
  g.beginPath();
  g.arc(-3.0, -27.5, 1.3, 0, Math.PI * 2);
  g.arc(3.4, -27.5, 1.3, 0, Math.PI * 2);
  g.fill();
  spriteCache[key] = c;
  return c;
}
