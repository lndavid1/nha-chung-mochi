// Vẽ thực thể động 2D Vector trên Live Canvas 60fps:
// Khách mèo đa dạng trang phục, Bồi bàn bưng khay sushi / chồng đĩa bẩn, Đầu bếp khăn Hachimaki,
// Xe Kei-car pastel, 4 Đĩa Sushi 2D chi tiết, Chồng đĩa bẩn, Cá Koi bơi, Hoa anh đào rơi, Đèn lồng Chochin & Khói bếp
import { isoToScreen, SUSHI_TABLES, SUSHI_SPOTS } from './sushiConfig';

const INK = '#3B3430';

// =========================================================================
// 1. VẼ 4 ĐĨA MÓN SUSHI 2D CHI TIẾT (DÙNG CHO BÀN, BỒI BÀN, BẾP & BONG BÓNG)
// =========================================================================
export function drawSushiDish2D(ctx, x, y, dishId, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Đĩa gốm Nhật bầu dục viền mảnh
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 1, 10, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (dishId === 'maki_cucumber') {
    // 2 cuộn Maki rong biển xanh đen nhân trứng & dưa leo
    [-3.5, 3.5].forEach((ox) => {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(ox, -1, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(ox, -1, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(ox - 0.6, -1, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(ox + 0.8, -1, 0.9, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (dishId === 'sashimi_shrimp') {
    // Sashimi Tôm ngọt cam trắng trên lá tía tô xanh
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(-1, -1.5, 6.5, 2.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(-3, -3, 1.6, 3);
    ctx.fillRect(0.5, -3, 1.6, 3);
  } else if (dishId === 'matcha_tea') {
    // Chén trà đạo Matcha xanh ngọc nổi bọt mịn
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -1, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#84CC16';
    ctx.beginPath();
    ctx.arc(0, -1.8, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ECFCCB';
    ctx.beginPath();
    ctx.arc(-1.2, -2.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Nigiri Cá Hồi (mặc định)
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-6, -2.5, 12, 4.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(0, -2.6, 7.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Vân mỡ cá hồi trắng
    ctx.strokeStyle = '#FFE4E6';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-3, -4);
    ctx.lineTo(-1, -1.2);
    ctx.moveTo(1, -4.2);
    ctx.lineTo(3, -1.4);
    ctx.stroke();
  }
  ctx.restore();
}

// Chồng đĩa bẩn 2D (vài vết xám nhẹ, nổi bật trên bàn ăn)
export function drawDirtyDishes2D(ctx, x, y, now) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 3; i++) {
    const oy = -i * 3.5;
    ctx.fillStyle = i % 2 === 0 ? '#E2E8F0' : '#CBD5E1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, oy, 9.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Đôi đũa gác lệch & vệt mờ nhỏ
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.lineTo(9, -5);
  ctx.stroke();
  // Nhấp nháy nhẹ nhắc dọn bàn 1 chạm
  const pulse = 0.45 + Math.sin(now * 0.008) * 0.35;
  ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -6, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Vòng tròn tiến độ 2D gọn nhẹ trên đầu nhân viên / khách
function drawProgressRing(ctx, x, y, pct, color = '#22C55E') {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 249, 0.92)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 5.5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.max(0, Math.min(1, pct)));
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 2. VẼ NHÂN VẬT MÈO COZY PASTEL (KHÁCH • BỒI BÀN • ĐẦU BẾP • LỄ TÂN)
// =========================================================================
export function drawCatCharacter2D(ctx, entity, now) {
  const p = isoToScreen(entity.gx, entity.gy);
  const bob = entity.moving ? Math.abs(Math.sin(now * 0.014 + entity.seed)) * 3.5 : Math.sin(now * 0.005 + entity.seed) * 1;
  const x = p.x;
  const y = p.y - (entity.sitting ? 6 : 0);

  ctx.save();
  ctx.translate(x, y);

  // Bóng đổ mềm dưới chân
  ctx.fillStyle = 'rgba(42, 30, 22, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 10, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  // Thân áo theo vai trò
  const shirtColor =
    entity.role === 'chef'
      ? '#FFFDF9'
      : entity.role === 'waiter'
      ? '#1E3A8A'
      : entity.role === 'reception'
      ? '#F43F5E'
      : entity.outfitColor || '#FB923C';

  ctx.fillStyle = shirtColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-8.5, -18, 17, 17, 6);
  ctx.fill();
  ctx.stroke();

  // Tạp dề trắng của Bồi bàn hoặc đai áo của Đầu bếp
  if (entity.role === 'waiter') {
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(-5.5, -12, 11, 10);
    ctx.strokeRect(-5.5, -12, 11, 10);
  } else if (entity.role === 'chef') {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-8, -11, 16, 3.5);
  }

  // Đầu mèo tròn + 2 tai nhọn
  const fur = entity.furColor || '#FFF8EE';
  ctx.fillStyle = fur;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  // Tai trái & phải
  ctx.beginPath();
  ctx.moveTo(-8, -26);
  ctx.lineTo(-10, -35);
  ctx.lineTo(-2, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -26);
  ctx.lineTo(10, -35);
  ctx.lineTo(2, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mặt tròn
  ctx.beginPath();
  ctx.arc(0, -24, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Mắt & má hồng dễ thương
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-3.2, -24, 1.3, 0, Math.PI * 2);
  ctx.arc(3.2, -24, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FDA4AF';
  ctx.beginPath();
  ctx.arc(-5.6, -22, 1.8, 0, Math.PI * 2);
  ctx.arc(5.6, -22, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Khăn buộc trán Hachimaki cho Đầu bếp (kèm hoạt ảnh thái sushi khi đang nấu!)
  if (entity.role === 'chef') {
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-9.5, -31, 19, 4.2, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, -29, 1.8, 0, Math.PI * 2);
    ctx.fill();

    if (entity.cooking) {
      // Con dao nhỏ thái nhịp nhàng
      const chop = Math.sin(now * 0.03) * 4;
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.fillRect(6, -15 + chop, 8, 3.5);
      ctx.strokeRect(6, -15 + chop, 8, 3.5);
    }
  }

  // BỒI BÀN BƯNG KHAY SUSHI HOẶC CHỒNG ĐĨA BẨN TRÊN TAY!
  if (entity.role === 'waiter' && entity.carryingDish) {
    // Khay gỗ nhật
    ctx.fillStyle = '#92400E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(10, -14, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawSushiDish2D(ctx, 10, -16, entity.carryingDish, 0.72);
  } else if (entity.role === 'waiter' && entity.carryingDirty) {
    drawDirtyDishes2D(ctx, 10, -13, now);
  }

  // Bong bóng gọi món trên đầu Khách đang chờ ghi đơn
  if (entity.role === 'customer' && entity.state === 'waiting_order' && entity.dishId) {
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-14, -56, 28, 20, 8);
    ctx.fill();
    ctx.stroke();
    drawSushiDish2D(ctx, 0, -46, entity.dishId, 0.85);
  }

  // Gợn tim nhỏ khi khách đang ăn ngon miệng
  if (entity.role === 'customer' && entity.state === 'eating') {
    const hy = -44 - ((now * 0.02 + entity.seed * 10) % 10);
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(-2, hy, 2.5, 0, Math.PI * 2);
    ctx.arc(2, hy, 2.5, 0, Math.PI * 2);
    ctx.moveTo(-4.5, hy + 0.5);
    ctx.lineTo(0, hy + 5.5);
    ctx.lineTo(4.5, hy + 0.5);
    ctx.fill();
  }

  // Vòng tròn tiến độ hành động (ghi đơn, nấu ăn, dọn bàn, xếp chỗ)
  if (entity.progressPct > 0 && entity.progressPct < 1) {
    drawProgressRing(ctx, 0, -45, entity.progressPct, entity.progressColor || '#22C55E');
  }

  ctx.restore();
}

// =========================================================================
// 3. XE KEI-CAR PASTEL NHẬT BẢN (CHẠY TRÊN ĐƯỜNG & ĐỖ VÀO BÃI XE)
// =========================================================================
export function drawKeiCar2D(ctx, car) {
  const p = isoToScreen(car.gx, car.gy);
  ctx.save();
  ctx.translate(p.x, p.y);

  // Bóng đổ xe mềm
  ctx.fillStyle = 'rgba(30, 20, 14, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Thân xe Kei-car hộp vuông dễ thương
  ctx.fillStyle = car.color || '#A7F3D0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-20, -18, 40, 18, 6);
  ctx.fill();
  ctx.stroke();

  // Mui kính trên
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.roundRect(-14, -28, 28, 13, 5);
  ctx.fill();
  ctx.stroke();

  // Kính lái xanh nhạt
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(-10, -25, 20, 7);
  ctx.strokeRect(-10, -25, 20, 7);

  // Đèn pha vàng & bánh xe
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(-14, -8, 2.8, 0, Math.PI * 2);
  ctx.arc(14, -8, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(-11, 1, 4.5, 0, Math.PI * 2);
  ctx.arc(11, 1, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// 4. HIỆU ỨNG MÔI TRƯỜNG SỐNG 60FPS (CÁ KOI, HOA ANH ĐÀO, ĐÈN LỒNG CHOCHIN, KHÓI BẾP)
// =========================================================================
export function drawLiveAmbience(ctx, sim, now) {
  // 1) 4 chú Cá Koi cam-trắng bơi lượn trong ao cá Koi kèm vòng sóng nước!
  const pc = isoToScreen(-4.3, 2.2);
  for (let i = 0; i < sim.koiFish.length; i++) {
    const k = sim.koiFish[i];
    const ang = now * 0.00055 * k.speed + k.phase;
    const kx = pc.x + Math.cos(ang) * k.rx;
    const ky = pc.y + Math.sin(ang) * k.ry + 4;
    const heading = Math.atan2(Math.cos(ang) * k.ry, -Math.sin(ang) * k.rx);

    ctx.save();
    // Vòng sóng nước lăn tăn
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 9 + Math.sin(now * 0.005 + i) * 2, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.translate(kx, ky);
    ctx.rotate(heading);
    ctx.fillStyle = k.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Đuôi cá vẫy
    const wag = Math.sin(now * 0.015 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-10, -2.5 + wag);
    ctx.lineTo(-10, 2.5 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2) Đĩa Sushi nằm trên Cửa Ra Đồ (Kitchen Pass) & Đĩa/Chồng đĩa bẩn trên từng bàn
  for (let i = 0; i < sim.passPlates.length; i++) {
    const pl = sim.passPlates[i];
    const pp = isoToScreen(5.7 + (i % 4) * 0.48, 1.9);
    drawSushiDish2D(ctx, pp.x, pp.y - 22, pl.dishId, 0.92);
  }

  for (let i = 0; i < SUSHI_TABLES.length; i++) {
    const tbl = SUSHI_TABLES[i];
    const rt = sim.tables[tbl.id];
    if (!rt) continue;
    const tp = isoToScreen(tbl.gx, tbl.gy);
    if (rt.servedDish) {
      drawSushiDish2D(ctx, tp.x, tp.y - 16, rt.servedDish, 1.0);
    } else if (rt.dirty) {
      drawDirtyDishes2D(ctx, tp.x, tp.y - 15, now);
    }
  }

  // 3) Khói bếp bốc lên nhẹ nhàng từ nồi Dashi
  const steamBase = isoToScreen(8.6, 0.65);
  for (let s = 0; s < 3; s++) {
    const cycle = ((now * 0.0007 + s * 0.33) % 1);
    ctx.save();
    ctx.globalAlpha = (1 - cycle) * 0.42;
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.arc(steamBase.x + Math.sin(cycle * 6 + s) * 5, steamBase.y - 24 - cycle * 26, 4 + cycle * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4) 2 Đèn lồng giấy đỏ Chochin treo 2 bên cổng Noren đung đưa tỏa ánh sáng ấm!
  [2.15, 4.45].forEach((lx, idx) => {
    const lp = isoToScreen(lx, 8.1);
    const sway = Math.sin(now * 0.003 + idx * 1.4) * 0.14;
    ctx.save();
    ctx.translate(lp.x, lp.y - 44);
    ctx.rotate(sway);
    // Quầng sáng ấm
    ctx.fillStyle = 'rgba(254, 215, 170, 0.34)';
    ctx.beginPath();
    ctx.arc(0, 10, 18, 0, Math.PI * 2);
    ctx.fill();
    // Thân đèn lồng đỏ
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 10, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-4, 0, 8, 2.5);
    ctx.fillRect(-4, 18.5, 8, 2.5);
    ctx.restore();
  });

  // 5) Cánh Hoa Anh Đào rơi chậm bồng bềnh trên Live Canvas (Pooled)
  ctx.save();
  for (let i = 0; i < sim.petals.length; i++) {
    const pt = sim.petals[i];
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, pt.size, pt.size * 0.55, pt.rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// 5. RENDER TOÀN BỘ LIVE CANVAS (Y-SORTING CHUẨN XÁC + FLOATERS)
// =========================================================================
export function renderSushiLiveFrame(ctx, sim, now) {
  // Vẽ môi trường tĩnh động phía dưới (Ao cá Koi, đĩa trên bếp/bàn, khói bếp)
  drawLiveAmbience(ctx, sim, now);

  // Tập hợp danh sách vẽ Y-Sorted (Xe + Đầu bếp + Lễ tân + Bồi bàn + Khách) — tái sử dụng mảng sim.renderList (Zero-GC!)
  const list = sim.renderList;
  list.length = 0;

  for (let i = 0; i < sim.cars.length; i++) {
    if (sim.cars[i].active) list.push(sim.cars[i]);
  }
  list.push(sim.receptionist);
  for (let i = 0; i < sim.chefs.length; i++) list.push(sim.chefs[i]);
  for (let i = 0; i < sim.waiters.length; i++) list.push(sim.waiters[i]);
  for (let i = 0; i < sim.customers.length; i++) {
    if (sim.customers[i].active) list.push(sim.customers[i]);
  }

  list.sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy));

  for (let i = 0; i < list.length; i++) {
    const ent = list[i];
    if (ent.isCar) drawKeiCar2D(ctx, ent);
    else drawCatCharacter2D(ctx, ent, now);
  }

  // Chữ nổi +$XX và tia lấp lánh (Pooled)
  for (let i = 0; i < sim.floaters.length; i++) {
    const fl = sim.floaters[i];
    if (!fl.active) continue;
    const p = isoToScreen(fl.gx, fl.gy);
    ctx.save();
    ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
    ctx.font = '900 14px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = INK;
    ctx.strokeText(fl.text, p.x, p.y - 38 + fl.offsetY);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, p.x, p.y - 38 + fl.offsetY);
    ctx.restore();
  }
}
