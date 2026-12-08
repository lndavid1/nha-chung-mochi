// Đồ Họa 2D Vector Isometric Cắt Lớp + Sprite Cache cho Sảnh Bếp Nướng Teppanyaki (Phase 1)
// + 3 Lô Đất Quy Hoạch Sẵn cho Phase 2, 3, 4 (Quán Mì Ramen, Vườn Trà Đạo, Sảnh Tiệc Kaiseki)

import { isoToScreen, formatCurrency } from './sushiConfig';
import { TEPPAN_WING_CONFIG, FUTURE_WING_PLOTS } from './sushiWingsConfig';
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
  const cfg = TEPPAN_WING_CONFIG;
  // Lối đá Ishidatami nối thẳng từ vỉa hè mặt tiền (gy = 11.2) lên cửa Noren Sảnh Teppanyaki (gy = 5.8)
  drawStonePath(ctx, isoToScreen, -15.2, 5.8, -13.1, 11.4, '#E6D9C7', 'rgba(74,53,37,0.22)');

  // Nếu Sảnh Teppan chưa mở -> vẽ ô đất quy hoạch rào gỗ gọn đẹp
  if (!tw?.unlocked) {
    drawFencedPlot(ctx, cfg.x0, cfg.y0, cfg.x1, cfg.y1);
  }
  // 3 lô đất quy hoạch cho Phase 2, 3, 4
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
// TẦNG 6: BIỂN TÊN RÕ NÉT CHO LÔ ĐẤT SẢNH TEPPAN (KHI CHƯA MỞ) & 3 PHASE TƯƠNG LAI
// =========================================================================
export function drawKyotoWingsSigns(ctx, state) {
  const tw = state?.wings?.teppan_wing;
  const cfg = TEPPAN_WING_CONFIG;
  if (!tw?.unlocked) {
    drawWoodenSign(ctx, cfg.gx, cfg.gy, 'Sảnh Teppanyaki', `🔒 ${formatCurrency(cfg.unlockCost, 0)}`, '#DC2626');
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
