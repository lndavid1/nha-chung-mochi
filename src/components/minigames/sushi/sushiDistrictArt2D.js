// Đồ họa 2D Vector Isometric Chi Tiết Cao cho Đủ 15 Khu Vực Kinh Doanh Mở Rộng (Nhật Bản loc_0 & Ý loc_1)
// Bake 1 lần duy nhất lên Static Canvas — Bảo toàn 0.7-1.5ms/frame & Bake: 1 trên Redmi Pad 2!

import { isoToScreen, formatCurrency } from './sushiConfig';
import {
  DISTRICT_ZONES,
  getDistrictZoneMeta,
  getDistrictVisualTier
} from './sushiDistrictConfig';
import {
  drawStonePath,
  drawKawaraRoof
} from './sushiArtUtils';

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
  // Mặt trái (Tây-Nam)
  ctx.fillStyle = left;
  ctx.beginPath();
  ctx.moveTo(p3.x, p3.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p2.x, p2.y - h);
  ctx.lineTo(p3.x, p3.y - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Mặt phải (Đông-Nam)
  ctx.fillStyle = right;
  ctx.beginPath();
  ctx.moveTo(p2.x, p2.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p1.x, p1.y - h);
  ctx.lineTo(p2.x, p2.y - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Mặt đỉnh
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

function slopedRoof(ctx, x0, y0, x1, y1, baseH, ridgeH, colA, colB) {
  const p0 = isoToScreen(x0, y0);
  const p1 = isoToScreen(x1, y0);
  const p2 = isoToScreen(x1, y1);
  const p3 = isoToScreen(x0, y1);
  const r0 = isoToScreen((x0 + x1) * 0.5, y0);
  const r1 = isoToScreen((x0 + x1) * 0.5, y1);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  // Mái phải (sáng hơn)
  ctx.fillStyle = colA;
  ctx.beginPath();
  ctx.moveTo(r0.x, r0.y - baseH - ridgeH);
  ctx.lineTo(p1.x, p1.y - baseH);
  ctx.lineTo(p2.x, p2.y - baseH);
  ctx.lineTo(r1.x, r1.y - baseH - ridgeH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Mái trái (đậm hơn)
  ctx.fillStyle = colB;
  ctx.beginPath();
  ctx.moveTo(r0.x, r0.y - baseH - ridgeH);
  ctx.lineTo(p0.x, p0.y - baseH);
  ctx.lineTo(p3.x, p3.y - baseH);
  ctx.lineTo(r1.x, r1.y - baseH - ridgeH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawAwning(ctx, x0, y0, x1, y1, h, c1, c2, stripes = 5) {
  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const sx0 = x0 + (x1 - x0) * t0;
    const sx1 = x0 + (x1 - x0) * t1;
    const p0 = isoToScreen(sx0, y0);
    const p1 = isoToScreen(sx1, y0);
    const p2 = isoToScreen(sx1, y1);
    const p3 = isoToScreen(sx0, y1);
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - h - 5);
    ctx.lineTo(p1.x, p1.y - h - 5);
    ctx.lineTo(p2.x, p2.y - h + 3);
    ctx.lineTo(p3.x, p3.y - h + 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawMiniLantern(ctx, x, y, color = '#EF4444') {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(x, y, 4.2, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawTierDecor(ctx, zone, tier, isIt) {
  if (tier < 2) return;
  const cLeft = isoToScreen(zone.x0 + 0.5, zone.y1 - 0.35);
  const cRight = isoToScreen(zone.x1 - 0.5, zone.y1 - 0.35);
  ctx.save();
  // Tier 2: cờ vải Nobori (Nhật) hoặc chậu cây hoa đỏ-vàng (Ý) + đèn ấm
  if (!isIt) {
    [cLeft, cRight].forEach((p, idx) => {
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, p.y - 28);
      ctx.stroke();
      ctx.fillStyle = idx === 0 ? '#EF4444' : '#F59E0B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.fillRect(p.x, p.y - 26, 7, 15);
      ctx.strokeRect(p.x, p.y - 26, 7, 15);
    });
  } else {
    [cLeft, cRight].forEach((p) => {
      ctx.fillStyle = '#C2410C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.fillRect(p.x - 5, p.y - 8, 10, 8);
      ctx.strokeRect(p.x - 5, p.y - 8, 10, 8);
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(p.x, p.y - 12, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(p.x - 2, p.y - 13, 1.8, 0, Math.PI * 2);
      ctx.arc(p.x + 2.5, p.y - 11, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  // Tier 3: ánh sáng vàng kim ấm + cây anh đào/cây chanh mini nổi bật
  if (tier >= 3) {
    const topP = isoToScreen(zone.gx, zone.gy);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
    ctx.beginPath();
    ctx.arc(topP.x, topP.y - 44, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(topP.x, topP.y - 68, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// TẦNG 4: Ô ĐẤT QUY HOẠCH CHƯA MỞ (HÀNG RÀO GỖ/ĐÁ + BẢN VẼ MỜ — 0 Ô XÁM CHẾT!)
// =========================================================================
export function drawDistrictLockedPlot(ctx, zone, locIdx = 0) {
  const isIt = Number(locIdx) === 1;
  // Nền đất sỏi ấm gọn gàng
  quad(
    ctx,
    zone.x0,
    zone.y0,
    zone.x1,
    zone.y1,
    isIt ? '#E8DCC8' : '#E7DEC8',
    isIt ? '#A8947A' : '#92623A',
    1.8
  );
  // 4 cọc góc nổi khối + hàng rào gỗ 2 thanh (Nhật) / trụ đá dây xích (Ý)
  const corners = [
    [zone.x0 + 0.15, zone.y0 + 0.15],
    [zone.x1 - 0.15, zone.y0 + 0.15],
    [zone.x1 - 0.15, zone.y1 - 0.15],
    [zone.x0 + 0.15, zone.y1 - 0.15]
  ];
  const pts = corners.map(([gx, gy]) => isoToScreen(gx, gy));
  ctx.save();
  ctx.strokeStyle = isIt ? '#78716C' : '#92400E';
  ctx.lineWidth = 2.0;
  for (let i = 0; i < 4; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % 4];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 5);
    ctx.lineTo(b.x, b.y - 5);
    ctx.moveTo(a.x, a.y - 10);
    ctx.lineTo(b.x, b.y - 10);
    ctx.stroke();
  }
  pts.forEach((p) => {
    ctx.fillStyle = isIt ? '#D6D3D1' : '#B45309';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(p.x - 3, p.y - 14, 6, 14);
    ctx.strokeRect(p.x - 3, p.y - 14, 6, 14);
  });
  // Biểu tượng bản vẽ kiến trúc mảnh bán trong suốt ở tâm ô đất
  const cp = isoToScreen(zone.gx, zone.gy);
  ctx.globalAlpha = 0.32;
  ctx.strokeStyle = '#6B4E37';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cp.x - 16, cp.y + 4);
  ctx.lineTo(cp.x - 16, cp.y - 10);
  ctx.lineTo(cp.x, cp.y - 20);
  ctx.lineTo(cp.x + 16, cp.y - 10);
  ctx.lineTo(cp.x + 16, cp.y + 4);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// TẦNG 6: BIỂN TÊN 2 DÒNG CỰC RÕ NÉT CHO Ô ĐẤT CHƯA MỞ (KHÔNG BAO GIỜ BỊ CHE!)
// =========================================================================
export function drawDistrictLockedSign(ctx, zone, locIdx = 0) {
  const cp = isoToScreen(zone.gx, zone.gy);
  const meta = getDistrictZoneMeta(zone, locIdx);
  const priceTxt = formatCurrency(zone.unlockCost, locIdx);

  ctx.save();
  // Chân cọc cắm đất
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(cp.x - 3, cp.y - 8, 6, 14);
  ctx.strokeRect(cp.x - 3, cp.y - 8, 6, 14);

  // Tấm bảng gỗ bo góc rộng rõ chữ
  const bw = 114;
  const bh = 38;
  const bx = cp.x - bw * 0.5;
  const by = cp.y - bh - 6;

  ctx.fillStyle = '#FFF8EE';
  ctx.strokeStyle = '#5C3D28';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.stroke();

  // Dải màu nhận diện trên đỉnh bảng
  ctx.fillStyle = zone.accent || '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(bx + 3, by + 3, bw - 6, 5, 3);
  ctx.fill();

  // Dòng 1: Tên ngắn công trình
  ctx.fillStyle = '#4A3525';
  ctx.font = '900 12px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(meta.short, cp.x, by + 16);

  // Dòng 2: Ổ khóa vector nhỏ + giá tiền nổi bật
  ctx.fillStyle = '#C2410C';
  ctx.font = '900 13px Nunito, sans-serif';
  ctx.fillText(`🔒 ${priceTxt}`, cp.x, by + 30);
  ctx.restore();
}

// =========================================================================
// TẦNG 5: VẼ ĐỦ 15 CÔNG TRÌNH NHẬT BẢN (loc_0) & 15 CÔNG TRÌNH Ý (loc_1)
// =========================================================================
export function drawDistrictZoneBuilding(ctx, zone, lv, locIdx = 0) {
  const tier = getDistrictVisualTier(lv);
  if (tier <= 0) return;
  const isIt = Number(locIdx) === 1;
  const { x0, y0, x1, y1, gx, gy } = zone;
  const cx = (x0 + x1) * 0.5;
  const cy = (y0 + y1) * 0.5;

  // Nền sân lát đá gọn cho mọi khu đã mở
  drawStonePath(ctx, isoToScreen, x0, y0, x1, y1, isIt ? '#EFE0C9' : '#EAE0D0');
  quad(ctx, x0, y0, x1, y1, null, INK, 1.5);

  const bx0 = x0 + 0.55;
  const by0 = y0 + 0.55;
  const bx1 = x1 - 0.55;
  const by1 = y1 - 0.95;

  if (!isIt) {
    drawJapanDistrictBuilding(ctx, zone, tier, bx0, by0, bx1, by1, cx, cy);
  } else {
    drawItalyDistrictBuilding(ctx, zone, tier, bx0, by0, bx1, by1, cx, cy);
  }
  drawTierDecor(ctx, zone, tier, isIt);
}

function drawJapanDistrictBuilding(ctx, zone, tier, bx0, by0, bx1, by1, cx, cy) {
  const { x0, y0, x1, y1 } = zone;
  const fp = isoToScreen(cx, by1 + 0.25);
  const topH = tier >= 3 ? 46 : 38;

  switch (zone.id) {
    case 'zone_bakery': {
      // Tiệm Bánh Mochi & Dango: Machiya mái Kawara + mái hiên hồng dâu + tủ kính Dango 3 màu!
      box(ctx, bx0, by0, bx1, by1, topH, '#FFF7ED', '#FDE8D7', '#EAD2BE');
      drawKawaraRoof(ctx, isoToScreen, bx0 - 0.25, by0 - 0.25, bx1 + 0.25, by1 + 0.25, topH, 20, '#475569', '#334155');
      drawAwning(ctx, bx0 + 0.2, by1 - 0.1, bx1 - 0.2, by1 + 0.6, 18, '#F472B6', '#FFFDF9', 6);
      // Tủ kính bày xiên Dango 3 màu hồng-trắng-xanh
      ctx.save();
      ctx.fillStyle = '#E0F2FE';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.fillRect(fp.x - 16, fp.y - 16, 32, 12);
      ctx.strokeRect(fp.x - 16, fp.y - 16, 32, 12);
      ['#F472B6', '#FFFDF9', '#4ADE80'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(fp.x - 8 + i * 8, fp.y - 10, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
      break;
    }
    case 'zone_arcade': {
      // Phố Đèn Lồng & Gacha: 2 gian đối mặt + dây đèn lồng đỏ-vàng + 4 máy Gachapon!
      box(ctx, bx0, by0, cx - 0.25, by1, 36, '#FEF3C7', '#FDE68A', '#D97706');
      box(ctx, cx + 0.25, by0, bx1, by1, 36, '#FEF3C7', '#FED7AA', '#EA580C');
      drawKawaraRoof(ctx, isoToScreen, bx0 - 0.15, by0 - 0.15, cx - 0.15, by1 + 0.15, 36, 16, '#334155', '#1E293B');
      drawKawaraRoof(ctx, isoToScreen, cx + 0.15, by0 - 0.15, bx1 + 0.15, by1 + 0.15, 36, 16, '#334155', '#1E293B');
      ctx.save();
      // 4 máy quay trứng Gachapon mặt tiền
      ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B'].forEach((c, i) => {
        const gx = fp.x - 21 + i * 13;
        ctx.fillStyle = '#FFFDF9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.fillRect(gx, fp.y - 18, 10, 14);
        ctx.strokeRect(gx, fp.y - 18, 10, 14);
        ctx.fillStyle = c;
        ctx.fillRect(gx, fp.y - 10, 10, 6);
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(gx + 5, fp.y - 14, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      // Dây đèn lồng đỏ-vàng giăng chéo trên cao
      for (let i = 0; i < 4; i++) {
        drawMiniLantern(ctx, fp.x - 18 + i * 12, fp.y - 44, i % 2 === 0 ? '#EF4444' : '#FACC15');
      }
      ctx.restore();
      break;
    }
    case 'zone_grill': {
      // Quán Xiên Yakitori: gỗ tối ấm + mái hiên đỏ thẫm + ống khói + vỉ xiên gà + đèn lồng Akachochin
      box(ctx, bx0, by0, bx1, by1, 36, '#92400E', '#78350F', '#451A03');
      drawKawaraRoof(ctx, isoToScreen, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.2, 36, 18, '#7F1D1D', '#450A0A');
      drawAwning(ctx, bx0 + 0.2, by1 - 0.1, bx1 - 0.2, by1 + 0.55, 16, '#DC2626', '#991B1B', 5);
      // Ống khói kim loại cao
      const chim = isoToScreen(bx1 - 0.4, by0 + 0.4);
      ctx.save();
      ctx.fillStyle = '#64748B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.fillRect(chim.x - 4, chim.y - 68, 8, 28);
      ctx.strokeRect(chim.x - 4, chim.y - 68, 8, 28);
      drawMiniLantern(ctx, fp.x - 14, fp.y - 22, '#DC2626');
      drawMiniLantern(ctx, fp.x + 14, fp.y - 22, '#DC2626');
      // Vỉ nướng than đỏ
      ctx.fillStyle = '#F97316';
      ctx.fillRect(fp.x - 9, fp.y - 10, 18, 6);
      ctx.strokeRect(fp.x - 9, fp.y - 10, 18, 6);
      ctx.restore();
      break;
    }
    case 'zone_museum': {
      // Bảo Tàng Ẩm Thực Cổ: Kura trắng 2 tầng mái ngói đen + mô hình Sushi khổng lồ trước cửa!
      box(ctx, bx0, by0, bx1, by1, 46, '#FFFDF9', '#F1F5F9', '#CBD5E1');
      drawKawaraRoof(ctx, isoToScreen, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.2, 46, 18, '#1E293B', '#0F172A');
      box(ctx, bx0 + 0.8, by0 + 0.6, bx1 - 0.8, by1 - 0.6, 62, '#FFFDF9', '#E2E8F0', '#94A3B8');
      drawKawaraRoof(ctx, isoToScreen, bx0 + 0.5, by0 + 0.3, bx1 - 0.5, by1 - 0.3, 62, 16, '#1E293B', '#0F172A');
      // Bệ trưng bày đĩa Sushi Nigiri khổng lồ
      ctx.save();
      ctx.fillStyle = '#1E3A8A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.fillRect(fp.x - 14, fp.y - 10, 28, 10);
      ctx.strokeRect(fp.x - 14, fp.y - 10, 28, 10);
      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.ellipse(fp.x, fp.y - 14, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'zone_teahouse': {
      // Trà Đạo & Wagashi: mái gỗ tranh + dù đỏ Nhật Wagasa + ghế phủ vải đỏ!
      box(ctx, bx0, by0, bx1, by1 - 0.5, 34, '#FEF9C3', '#F5E6D3', '#D6C7B2');
      slopedRoof(ctx, bx0 - 0.25, by0 - 0.25, bx1 + 0.25, by1 - 0.25, 34, 18, '#92400E', '#78350F');
      // Dù đỏ Wagasa & ghế phủ vải đỏ ở sân trước
      const um = isoToScreen(cx, y1 - 0.65);
      ctx.save();
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.fillRect(um.x - 13, um.y - 7, 26, 7);
      ctx.strokeRect(um.x - 13, um.y - 7, 26, 7);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(um.x, um.y - 7);
      ctx.lineTo(um.x, um.y - 26);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.ellipse(um.x, um.y - 27, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'zone_streetfood': {
      // Hẻm Ramen & Takoyaki: 2 xe đẩy gỗ Yatai ghép chữ L + mái vải xanh chàm-đỏ!
      box(ctx, bx0, by0, cx + 0.5, by0 + 1.6, 22, '#F7E3C3', '#C98A55', '#92400E');
      drawAwning(ctx, bx0 - 0.1, by0 - 0.1, cx + 0.6, by0 + 1.7, 24, '#1E3A8A', '#FFFDF9', 5);
      box(ctx, bx0, by0 + 1.8, bx0 + 1.8, by1, 22, '#F7E3C3', '#C98A55', '#92400E');
      drawAwning(ctx, bx0 - 0.1, by0 + 1.7, bx0 + 1.9, by1 + 0.1, 24, '#DC2626', '#FEF3C7', 4);
      drawMiniLantern(ctx, fp.x + 8, fp.y - 18, '#EF4444');
      break;
    }
    case 'zone_craft': {
      // Tiệm Thuê Kimono: nhà gỗ cửa kính trưng bày 2 Kimono đỏ & xanh ngọc + đèn hồng!
      box(ctx, bx0, by0, bx1, by1, topH, '#FFF1F2', '#FFE4E6', '#FECDD3');
      drawKawaraRoof(ctx, isoToScreen, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.2, topH, 18, '#475569', '#334155');
      ctx.save();
      ctx.fillStyle = '#E0F2FE';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.fillRect(fp.x - 18, fp.y - 24, 36, 18);
      ctx.strokeRect(fp.x - 18, fp.y - 24, 36, 18);
      // 2 ma-nơ-canh Kimono đỏ & xanh ngọc
      ctx.fillStyle = '#E11D48';
      ctx.fillRect(fp.x - 13, fp.y - 21, 9, 13);
      ctx.fillStyle = '#0D9488';
      ctx.fillRect(fp.x + 4, fp.y - 21, 9, 13);
      drawMiniLantern(ctx, fp.x - 20, fp.y - 26, '#F472B6');
      ctx.restore();
      break;
    }
    case 'zone_mill': {
      // Xưởng Matcha & Đậu Phụ: xưởng gỗ + bánh xe nước gỗ lớn + cối đá xanh xay Matcha!
      box(ctx, bx0, by0, bx1 - 0.6, by1, 38, '#ECFCCB', '#D9B382', '#A46A3D');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 - 0.4, by1 + 0.2, 38, 18, '#3F6212', '#365314');
      // Bánh xe nước bên hông phải + cối đá Matcha sân trước
      const wh = isoToScreen(bx1 - 0.2, cy);
      ctx.save();
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(wh.x, wh.y - 14, 11, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.ellipse(fp.x, fp.y - 7, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'zone_brewery': {
      // Hầm Ủ Sake: kho tường đen-trắng + quả cầu tuyết tùng xanh Sugidama + tháp 6 thùng Komodaru!
      box(ctx, bx0, by0, bx1, by1 - 0.4, 42, '#FFFDF9', '#334155', '#1E293B');
      drawKawaraRoof(ctx, isoToScreen, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 - 0.2, 42, 20, '#1E293B', '#0F172A');
      ctx.save();
      // Quả cầu lá tuyết tùng xanh Sugidama
      ctx.fillStyle = '#15803D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y - 30, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tháp 3+2+1 thùng rượu Sake quấn rơm trắng-nâu
      [[-10, -6], [0, -6], [10, -6], [-5, -14], [5, -14], [0, -21]].forEach(([ox, oy]) => {
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(fp.x + ox - 4, fp.y + oy, 8, 7);
        ctx.strokeRect(fp.x + ox - 4, fp.y + oy, 8, 7);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(fp.x + ox - 4, fp.y + oy + 2, 8, 2);
      });
      ctx.restore();
      break;
    }
    case 'zone_seasoning': {
      // Xưởng Nước Tương Cổ: mái gỗ tối + 4 thùng gỗ tuyết tùng cực đại Kioke!
      box(ctx, bx0, by0, bx1, by1 - 0.8, 36, '#78350F', '#5C2D0C', '#451A03');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 - 0.6, 36, 16, '#451A03', '#291002');
      ctx.save();
      [-15, -5, 5, 15].forEach((ox) => {
        ctx.fillStyle = '#78350F';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.fillRect(fp.x + ox - 4, fp.y - 12, 8, 11);
        ctx.strokeRect(fp.x + ox - 4, fp.y - 12, 8, 11);
        ctx.fillStyle = '#B45309';
        ctx.beginPath();
        ctx.ellipse(fp.x + ox, fp.y - 12, 4.5, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
      break;
    }
    case 'zone_greenhouse': {
      // Nhà Kính Wasabi Quý: mái vòm kính xanh ngọc trong suốt thấy 4 luống Wasabi!
      quad(ctx, bx0, by0, bx1, by1, '#DCFCE7', '#0F766E', 1.6);
      for (let r = 0; r < 3; r++) {
        const ry = by0 + 0.5 + r * 0.9;
        quad(ctx, bx0 + 0.4, ry, bx1 - 0.4, ry + 0.45, '#15803D');
      }
      box(ctx, bx0, by0, bx1, by1, 30, 'rgba(186,230,253,0.45)', 'rgba(125,211,252,0.42)', 'rgba(56,189,248,0.38)');
      slopedRoof(ctx, bx0, by0, bx1, by1, 30, 14, 'rgba(224,242,254,0.58)', 'rgba(186,230,253,0.5)');
      break;
    }
    case 'zone_export': {
      // Trạm Xuất Khẩu Đặc Sản: kho bến bốc hàng + xe tải Kei-truck trắng + thùng quà Furoshiki!
      box(ctx, bx0, by0, bx1, by1 - 0.8, 40, '#E2E8F0', '#CBD5E1', '#94A3B8');
      slopedRoof(ctx, bx0 - 0.15, by0 - 0.15, bx1 + 0.15, by1 - 0.65, 40, 14, '#0369A1', '#075985');
      // Xe tải trắng nhỏ Kei-truck đỗ trước cửa kho
      box(ctx, cx - 0.9, by1 - 0.3, cx + 0.8, by1 + 0.6, 15, '#FFFDF9', '#E2E8F0', '#CBD5E1');
      ctx.save();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(fp.x + 12, fp.y - 10, 9, 8);
      ctx.strokeStyle = INK;
      ctx.strokeRect(fp.x + 12, fp.y - 10, 9, 8);
      ctx.restore();
      break;
    }
    case 'zone_spa': {
      // Suối Onsen & Ryokan: nhà trọ 2 tầng + hồ suối nước nóng xanh ngọc viền đá tảng + rèm ゆ đỏ!
      box(ctx, bx0, by0, bx1, cy, 46, '#FFF7ED', '#F5E6D3', '#D6C7B2');
      drawKawaraRoof(ctx, isoToScreen, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, cy + 0.2, 46, 20, '#334155', '#1E293B');
      // Hồ Onsen ngoài trời
      const pond = isoToScreen(cx, cy + 1.3);
      ctx.save();
      ctx.fillStyle = '#78716C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(pond.x, pond.y, 34, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.ellipse(pond.x, pond.y, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Hơi nước trắng mềm
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pond.x - 8, pond.y - 4);
      ctx.quadraticCurveTo(pond.x - 4, pond.y - 14, pond.x - 8, pond.y - 20);
      ctx.moveTo(pond.x + 8, pond.y - 2);
      ctx.quadraticCurveTo(pond.x + 12, pond.y - 12, pond.x + 8, pond.y - 18);
      ctx.stroke();
      // Rèm đỏ chữ ゆ
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(fp.x - 9, fp.y - 36, 18, 14);
      ctx.strokeStyle = INK;
      ctx.strokeRect(fp.x - 9, fp.y - 36, 18, 14);
      ctx.fillStyle = '#FFFDF9';
      ctx.font = '900 10px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ゆ', fp.x, fp.y - 26);
      ctx.restore();
      break;
    }
    case 'zone_cruise': {
      // Bến Thuyền Thưởng Trà: nhà chờ mái cong + cầu tàu gỗ vươn ra mép kênh + thuyền neo bến!
      box(ctx, x0 + 1.6, by0, bx1, by1, 34, '#FEF3C7', '#D9B382', '#B45309');
      drawKawaraRoof(ctx, isoToScreen, x0 + 1.4, by0 - 0.2, bx1 + 0.2, by1 + 0.2, 34, 18, '#991B1B', '#7F1D1D');
      // Cầu tàu ván gỗ vươn sát mặt kênh x0 - 1.2
      box(ctx, x0 - 1.4, cy - 0.8, x0 + 1.6, cy + 0.8, 8, '#C98A55', '#92400E', '#78350F');
      // Thuyền gỗ mái che neo bên bến
      const bt = isoToScreen(x0 - 1.8, cy + 1.2);
      ctx.save();
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(bt.x, bt.y, 18, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(bt.x - 8, bt.y - 10, 16, 7);
      ctx.strokeRect(bt.x - 8, bt.y - 10, 16, 7);
      ctx.restore();
      break;
    }
    case 'zone_landmark': {
      // Quảng Trường Tháp Ngũ Trùng (Gojunoto): sân tròn lát đá + tháp đỏ son 4 tầng chóp vàng cao vút!
      const cP = isoToScreen(cx, cy);
      ctx.save();
      ctx.fillStyle = '#F5EFE6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cP.x, cP.y, 58, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const tiers = tier >= 3 ? 4 : 3;
      for (let t = 0; t < tiers; t++) {
        const shrink = t * 0.32;
        const base = t * 24;
        box(ctx, cx - 1.5 + shrink, cy - 1.5 + shrink, cx + 1.5 - shrink, cy + 1.5 - shrink, base + 20, '#DC2626', '#B91C1C', '#7F1D1D');
        drawKawaraRoof(ctx, isoToScreen, cx - 1.85 + shrink, cy - 1.85 + shrink, cx + 1.85 - shrink, cy + 1.85 - shrink, base + 20, 10, '#1E293B', '#0F172A');
      }
      // Chóp nhọn vàng kim
      ctx.save();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cP.x, cP.y - tiers * 24 - 10);
      ctx.lineTo(cP.x, cP.y - tiers * 24 - 34);
      ctx.stroke();
      ctx.restore();
      break;
    }
    default:
      box(ctx, bx0, by0, bx1, by1, topH, '#FFF8EE', '#F5E6D3', '#D6C7B2');
  }
}

function drawItalyDistrictBuilding(ctx, zone, tier, bx0, by0, bx1, by1, cx, cy) {
  const { x0, y0, x1, y1 } = zone;
  const fp = isoToScreen(cx, by1 + 0.25);
  const topH = tier >= 3 ? 46 : 38;

  switch (zone.id) {
    case 'zone_bakery': {
      // Tiệm Tiramisu & Cannoli: tường kem + mái ngói đỏ + bạt sọc hồng-kem + tủ bánh
      box(ctx, bx0, by0, bx1, by1, topH, '#FFF7ED', '#FDE6C4', '#E5C69B');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.2, topH, 18, '#C2410C', '#9A3412');
      drawAwning(ctx, bx0 + 0.2, by1 - 0.1, bx1 - 0.2, by1 + 0.6, 18, '#F472B6', '#FFFDF9', 6);
      ctx.save();
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.fillRect(fp.x - 14, fp.y - 14, 28, 10);
      ctx.strokeRect(fp.x - 14, fp.y - 14, 28, 10);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(fp.x - 10, fp.y - 11, 8, 4);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(fp.x + 2, fp.y - 11, 8, 4);
      ctx.restore();
      break;
    }
    case 'zone_arcade': {
      // Phố Tranh & Tiệm Hoa: 2 gian bạt vàng-xanh + xô hoa hướng dương/oải hương + giá vẽ!
      box(ctx, bx0, by0, cx - 0.2, by1, 34, '#FEF9C3', '#FDE68A', '#D97706');
      box(ctx, cx + 0.2, by0, bx1, by1, 34, '#DCFCE7', '#BBF7D0', '#16A34A');
      drawAwning(ctx, bx0 - 0.1, by1 - 0.1, bx1 + 0.1, by1 + 0.5, 22, '#FACC15', '#15803D', 6);
      ctx.save();
      ['#FACC15', '#A855F7', '#EF4444', '#F472B6'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(fp.x - 15 + i * 10, fp.y - 8, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
      break;
    }
    case 'zone_grill': {
      // Quán Tapas & Phô Mai Nướng: vòm gạch lộ thiên + dù tròn cam đất!
      box(ctx, bx0, by0, bx1, by1, 34, '#FED7AA', '#FDBA74', '#EA580C');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.2, 34, 16, '#9A3412', '#7C2D12');
      ctx.save();
      ctx.fillStyle = '#EA580C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(fp.x, fp.y - 20, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'zone_museum': {
      // Phòng Trưng Bày Tuscany: 4 cột đá vôi trắng La Mã + mái tam giác!
      box(ctx, bx0, by0, bx1, by1, 46, '#FFFDF9', '#EFE5D6', '#D6C7B2');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.2, 46, 20, '#E7DDD0', '#C8B59B');
      ctx.save();
      [-15, -5, 5, 15].forEach((ox) => {
        ctx.fillStyle = '#FFFDF9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.fillRect(fp.x + ox - 2.5, fp.y - 34, 5, 28);
        ctx.strokeRect(fp.x + ox - 2.5, fp.y - 34, 5, 28);
      });
      ctx.restore();
      break;
    }
    case 'zone_teahouse': {
      // Tiệm Bánh Mì & Cà Phê: tường vàng mù tạt + biển Espresso + sọt bánh mì!
      box(ctx, bx0, by0, bx1, by1, 36, '#FEF08A', '#FDE047', '#CA8A04');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.2, 36, 16, '#C2410C', '#9A3412');
      drawAwning(ctx, bx0 + 0.2, by1 - 0.1, bx1 - 0.2, by1 + 0.5, 16, '#78350F', '#FFFDF9', 5);
      break;
    }
    case 'zone_streetfood': {
      // Tiệm Kem Gelateria: pastel hồng-mint + cây kem ốc quế khổng lồ!
      box(ctx, bx0, by0, bx1, by1, 36, '#FCE7F3', '#FBCFE8', '#F9A8D4');
      drawAwning(ctx, bx0 - 0.1, by1 - 0.1, bx1 + 0.1, by1 + 0.6, 20, '#34D399', '#FFFDF9', 6);
      ctx.save();
      // Cây kem ốc quế khổng lồ bên cửa
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fp.x + 16, fp.y - 4);
      ctx.lineTo(fp.x + 10, fp.y - 18);
      ctx.lineTo(fp.x + 22, fp.y - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(fp.x + 16, fp.y - 22, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'zone_craft': {
      // Xưởng Gốm Địa Trung Hải: nhà đá vôi + kệ bình gốm xanh-vàng Majolica!
      box(ctx, bx0, by0, bx1, by1, 36, '#FFFDF9', '#E7E5E4', '#D6D3D1');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 + 0.2, 36, 16, '#0284C7', '#0369A1');
      ctx.save();
      [-10, 0, 10].forEach((ox, i) => {
        ctx.fillStyle = i % 2 === 0 ? '#2563EB' : '#FACC15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(fp.x + ox, fp.y - 10, 4, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
      break;
    }
    case 'zone_mill': {
      // Xưởng Ép Dầu Ô-liu: nhà đá cổ + bánh đá nghiền ô-liu tròn + vò đất nung!
      box(ctx, bx0, by0, bx1, by1 - 0.5, 36, '#E7E5E4', '#D6D3D1', '#A8A29E');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 - 0.3, 36, 16, '#B45309', '#92400E');
      ctx.save();
      ctx.fillStyle = '#A8A29E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(fp.x, fp.y - 6, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#84CC16';
      ctx.beginPath();
      ctx.arc(fp.x, fp.y - 7, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'zone_brewery': {
      // Hầm Vang Đỏ Tuscany: hầm đá cửa vòm + 6 thùng gỗ sồi lớn!
      box(ctx, bx0, by0, bx1, by1 - 0.4, 38, '#E7DDD0', '#D6C7B2', '#B8A894');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 - 0.2, 38, 18, '#7C2D12', '#5C1E0A');
      ctx.save();
      [[-10, -6], [0, -6], [10, -6], [-5, -14], [5, -14]].forEach(([ox, oy]) => {
        ctx.fillStyle = '#92400E';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.fillRect(fp.x + ox - 4, fp.y + oy, 8, 7);
        ctx.strokeRect(fp.x + ox - 4, fp.y + oy, 8, 7);
      });
      ctx.restore();
      break;
    }
    case 'zone_seasoning': {
      // Xưởng Giấm Balsamic: gian ngói Terracotta + dãy thùng gỗ ủ giấm xếp tầng!
      box(ctx, bx0, by0, bx1, by1 - 0.6, 34, '#FED7AA', '#D9B382', '#92400E');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, by1 - 0.4, 34, 16, '#C2410C', '#9A3412');
      ctx.save();
      [10, 8.5, 7, 5.5].forEach((sz, i) => {
        ctx.fillStyle = '#451A03';
        ctx.strokeStyle = INK;
        ctx.fillRect(fp.x - 16 + i * 10, fp.y - sz, sz, sz);
        ctx.strokeRect(fp.x - 16 + i * 10, fp.y - sz, sz, sz);
      });
      ctx.restore();
      break;
    }
    case 'zone_greenhouse': {
      // Nhà Kính Nấm & Cà Chua: khung sắt xanh rêu mái vòm kính + giàn cà chua đỏ!
      quad(ctx, bx0, by0, bx1, by1, '#ECFCCB', '#166534', 1.6);
      box(ctx, bx0, by0, bx1, by1, 30, 'rgba(224,242,254,0.45)', 'rgba(186,230,253,0.4)', 'rgba(125,211,252,0.36)');
      slopedRoof(ctx, bx0, by0, bx1, by1, 30, 14, 'rgba(240,253,244,0.55)', 'rgba(220,252,231,0.48)');
      break;
    }
    case 'zone_export': {
      // Trạm Xuất Khẩu Hàng Ý: kho gạch vòm + xe van cổ điển kem-xanh!
      box(ctx, bx0, by0, bx1, by1 - 0.8, 40, '#FEF3C7', '#E7DDD0', '#C8B59B');
      slopedRoof(ctx, bx0 - 0.15, by0 - 0.15, bx1 + 0.15, by1 - 0.65, 40, 14, '#15803D', '#166534');
      box(ctx, cx - 0.9, by1 - 0.3, cx + 0.8, by1 + 0.6, 15, '#BAE6FD', '#0284C7', '#0369A1');
      break;
    }
    case 'zone_spa': {
      // Biệt Thự Villa Spa: biệt thự cam đào 2 tầng + hồ bơi cẩm thạch trắng & dù trắng!
      box(ctx, bx0, by0, bx1, cy, 46, '#FED7AA', '#FDBA74', '#FB923C');
      slopedRoof(ctx, bx0 - 0.2, by0 - 0.2, bx1 + 0.2, cy + 0.2, 46, 18, '#C2410C', '#9A3412');
      quad(ctx, bx0 + 0.5, cy + 0.5, bx1 - 0.5, y1 - 0.5, '#FFFDF9', INK, 1.5);
      quad(ctx, bx0 + 0.75, cy + 0.75, bx1 - 0.75, y1 - 0.75, '#38BDF8');
      break;
    }
    case 'zone_cruise': {
      // Bến Thuyền Gondola: cọc gỗ sọc xoắn đỏ-trắng Venice + cầu tàu đá + thuyền Gondola đen-vàng!
      box(ctx, x0 + 1.6, by0, bx1, by1, 34, '#FEF3C7', '#FDE6C4', '#D6C7B2');
      slopedRoof(ctx, x0 + 1.4, by0 - 0.2, bx1 + 0.2, by1 + 0.2, 34, 16, '#C2410C', '#9A3412');
      box(ctx, x0 - 1.4, cy - 0.8, x0 + 1.6, cy + 0.8, 8, '#E7DDD0', '#D6C7B2', '#A8A29E');
      const bt = isoToScreen(x0 - 1.8, cy + 1.2);
      ctx.save();
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(bt.x, bt.y, 19, 6, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'zone_landmark': {
      // Quảng Trường Tháp Chuông (Campanile): sân lát đá ngôi sao + Tháp Chuông cao vút có mặt đồng hồ tròn!
      const cP = isoToScreen(cx, cy);
      ctx.save();
      ctx.fillStyle = '#EFE5D6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cP.x, cP.y, 58, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const towerH = tier >= 3 ? 116 : 92;
      box(ctx, cx - 1.2, cy - 1.2, cx + 1.2, cy + 1.2, towerH, '#FFFDF9', '#EFE5D6', '#C8B59B');
      slopedRoof(ctx, cx - 1.4, cy - 1.4, cx + 1.4, cy + 1.4, towerH, 28, '#C2410C', '#9A3412');
      ctx.save();
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cP.x, cP.y - towerH + 22, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#78350F';
      ctx.beginPath();
      ctx.moveTo(cP.x, cP.y - towerH + 22);
      ctx.lineTo(cP.x, cP.y - towerH + 15);
      ctx.moveTo(cP.x, cP.y - towerH + 22);
      ctx.lineTo(cP.x + 5, cP.y - towerH + 22);
      ctx.stroke();
      ctx.restore();
      break;
    }
    default:
      box(ctx, bx0, by0, bx1, by1, topH, '#FFF7ED', '#FDE6C4', '#D6C7B2');
  }
}

// =========================================================================
// LIVE CANVAS SIÊU NHẸ: 1-2 THUYỀN DU NGOẠN TRÔI DỌC KÊNH KHI MỞ zone_cruise + CHẤM XANH BÁO ĐỦ TIỀN
// =========================================================================
let cachedBoatCanvasJp = null;
let cachedBoatCanvasIt = null;

function getCachedBoatSprite(isIt) {
  if (isIt && cachedBoatCanvasIt) return cachedBoatCanvasIt;
  if (!isIt && cachedBoatCanvasJp) return cachedBoatCanvasJp;
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 30;
  const g = c.getContext('2d');
  g.translate(24, 18);
  g.fillStyle = isIt ? '#1E293B' : '#78350F';
  g.strokeStyle = isIt ? '#FACC15' : INK;
  g.lineWidth = 1.5;
  g.beginPath();
  g.ellipse(0, 0, 18, 6.5, 0.25, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = isIt ? '#DC2626' : '#FEF3C7';
  g.fillRect(-7, -9, 14, 7);
  g.strokeStyle = INK;
  g.strokeRect(-7, -9, 14, 7);
  if (isIt) cachedBoatCanvasIt = c;
  else cachedBoatCanvasJp = c;
  return c;
}

export function drawDistrictLiveExtras(ctx, state, now, viewBounds, perfProf) {
  const dz = state?.districtZones;
  if (!dz) return 0;
  let count = 0;

  // 1) Chấm xanh nhỏ báo đủ tiền mở khu mới (không gây re-bake Static Canvas khi tiền tăng!)
  const cash = state?.cash || 0;
  for (let i = 0; i < DISTRICT_ZONES.length; i++) {
    const z = DISTRICT_ZONES[i];
    if ((dz[z.id] || 0) > 0) continue;
    if (cash < z.unlockCost) continue;
    const p = isoToScreen(z.gx, z.gy);
    if (viewBounds && (p.x < viewBounds.minX || p.x > viewBounds.maxX || p.y < viewBounds.minY || p.y > viewBounds.maxY)) {
      continue;
    }
    ctx.fillStyle = '#22C55E';
    ctx.fillRect((p.x + 48) | 0, (p.y - 44) | 0, 10, 10);
    count += 1;
  }

  // 2) 1-2 thuyền du ngoạn đã cache trôi dọc kênh khi đã mở zone_cruise (tắt ở eco30!)
  if ((dz.zone_cruise || 0) > 0 && perfProf?.id !== 'eco30') {
    const isIt = Number(state?.currentLocation || 0) === 1;
    const sprite = getCachedBoatSprite(isIt);
    const boatCount = perfProf?.id === 'high' ? 2 : 1;
    for (let b = 0; b < boatCount; b++) {
      const cyc = ((now * 0.000035 + b * 0.5) % 1);
      const gy = -14 + cyc * 48;
      const p = isoToScreen(32.3, gy);
      if (viewBounds && (p.x < viewBounds.minX || p.x > viewBounds.maxX || p.y < viewBounds.minY || p.y > viewBounds.maxY)) {
        continue;
      }
      ctx.drawImage(sprite, (p.x - 24) | 0, (p.y - 18) | 0);
      count += 1;
    }
  }
  return count;
}
