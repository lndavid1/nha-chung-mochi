// Đồ họa 2D Vector thuần (Canvas 2D + Inline SVG Cozy Pastel) cho Quầy Pate Đặc Sản & Hộp Quà Tiếp Tế Cặp Đôi
// 0% ảnh Flow, 0% emoji thô — đồng bộ viền #4A3525 / #3B3430!

import React from 'react';
import { iso, drawIsoBox, drawIsoPoly, drawIsoRect, ARCH_INK, STRONG_INK } from './cityEnvironment';

const INK = '#4A3525';

// =========================================================================
// 1. VẼ QUẦY ĐẶC SẢN "PATE NHÀ LÀM" 2D TRONG SẢNH SIÊU THỊ
// =========================================================================
export function drawPateStand2D(ctx, gx, gy, pateStand, now = 0, isSelected = false, drawPillLabel) {
  const jars = pateStand?.jars || 0;
  const hasPremium = (pateStand?.premiumJars || 0) > 0;
  const hasStock = jars > 0;

  // Thảm sàn dưới quầy (sáng vàng dịu khi có hàng hoặc đang chọn)
  if (isSelected) {
    drawIsoRect(ctx, gx - 1.1, gy - 0.72, 2.2, 1.44, 'rgba(255, 224, 130, 0.35)', '#FF9B71', 2.4);
  } else if (hasStock) {
    drawIsoRect(
      ctx,
      gx - 1.0,
      gy - 0.64,
      2.0,
      1.28,
      hasPremium ? 'rgba(254, 240, 138, 0.32)' : 'rgba(255, 215, 186, 0.32)',
      hasPremium ? '#EAB308' : '#FB923C',
      1.4
    );
  }

  // Thân quầy gỗ thủ công Cozy 2D
  drawIsoBox(
    ctx,
    gx - 0.85,
    gy - 0.44,
    1.7,
    0.88,
    13,
    { top: '#FFF3E2', left: '#D4A373', right: '#B5835A' },
    { stroke: STRONG_INK, lw: 1.1, shadow: true }
  );

  // 2 Cột đỡ mái hiên phía sau
  drawIsoBox(ctx, gx - 0.78, gy - 0.4, 0.12, 0.12, 27, { top: '#8C6239', left: '#8C6239', right: '#6B4828' });
  drawIsoBox(ctx, gx + 0.66, gy - 0.4, 0.12, 0.12, 27, { top: '#8C6239', left: '#8C6239', right: '#6B4828' });

  // Bày hũ thủy tinh Pate 2D trên mặt quầy khi có hàng!
  if (hasStock) {
    const visibleJars = Math.min(6, jars);
    for (let i = 0; i < visibleJars; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const jx = gx - 0.48 + col * 0.46;
      const jy = gy - 0.14 + row * 0.34;
      const jp = iso(jx, jy, 13.5);
      // Thân hũ thủy tinh
      ctx.fillStyle = hasPremium ? '#FDBA74' : '#E9A87C';
      ctx.strokeStyle = STRONG_INK;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(jp.x - 4.2, jp.y - 7.5, 8.4, 7.5, 2.4);
      ctx.fill();
      ctx.stroke();
      // Nắp hũ (vàng kim cho 3⭐, kem đỏ cho thường)
      ctx.fillStyle = hasPremium ? '#FACC15' : '#FF8FA3';
      ctx.beginPath();
      ctx.roundRect(jp.x - 4.6, jp.y - 9.8, 9.2, 2.8, 1.2);
      ctx.fill();
      ctx.stroke();
      // Vệt sáng thủy tinh
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(jp.x - 2.6, jp.y - 6.2, 1.5, 4.2);
    }
  } else {
    // Biển gỗ mini hình dấu chân mèo mờ khi quầy trống
    const sp = iso(gx, gy, 15);
    ctx.fillStyle = 'rgba(138, 110, 86, 0.45)';
    ctx.beginPath();
    ctx.ellipse(sp.x, sp.y - 2, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mái che vải sọc san hô 2D (sáng rực khi có hàng, dịu khi trống)
  const stripes = 5;
  const sw = 1.84 / stripes;
  for (let s = 0; s < stripes; s++) {
    const sx = gx - 0.92 + s * sw;
    const col =
      s % 2 === 0
        ? hasStock
          ? hasPremium
            ? '#F59E0B'
            : '#FF7B7B'
          : '#D6C7B5'
        : '#FFFDF9';
    drawIsoPoly(
      ctx,
      [
        iso(sx, gy - 0.52, 28),
        iso(sx + sw, gy - 0.52, 28),
        iso(sx + sw, gy + 0.5, 24.5),
        iso(sx, gy + 0.5, 24.5)
      ],
      col,
      STRONG_INK,
      0.85
    );
  }

  // Lấp lánh nhẹ trên mái khi có Pate 3⭐
  if (hasPremium) {
    const spk = iso(gx + Math.sin(now / 320) * 0.55, gy, 32 + Math.cos(now / 260) * 3);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(spk.x, spk.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nhãn 2D trên mái quầy
  if (drawPillLabel) {
    const lbl = iso(gx, gy, 39);
    if (hasStock) {
      drawPillLabel(
        ctx,
        lbl.x,
        lbl.y,
        `PATE ${hasPremium ? 'x15' : 'x12'} • Còn ${jars}`,
        hasPremium ? '#FEF08A' : '#FFEDD5',
        hasPremium ? '#854D0E' : '#9A3412',
        hasPremium ? '#CA8A04' : '#EA580C',
        8.0
      );
    } else {
      drawPillLabel(ctx, lbl.x, lbl.y, 'Quầy Pate (Trống)', '#F5EFE6', '#7D6352', '#B8A694', 7.6);
    }
  }
}

// =========================================================================
// 2. BONG BÓNG SUY NGHĨ HŨ PATE 2D TRÊN ĐẦU KHÁCH HÀNG
// =========================================================================
export function drawPateThoughtBubble2D(ctx, sx, sy) {
  ctx.save();
  ctx.translate(sx, sy - 34);
  // Bong bóng tròn trắng
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.strokeStyle = STRONG_INK;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Chấm đuôi bong bóng
  ctx.beginPath();
  ctx.arc(-2, 10.5, 2, 0, Math.PI * 2);
  ctx.fill();
  // Hũ Pate 2D tí hon bên trong
  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.roundRect(-3.6, -2.5, 7.2, 6.2, 1.8);
  ctx.fill();
  ctx.strokeStyle = STRONG_INK;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-4, -4.4, 8, 2.2);
  ctx.strokeRect(-4, -4.4, 8, 2.2);
  ctx.restore();
}

// =========================================================================
// 3. HỘP QUÀ TIẾP TẾ CẶP ĐÔI 2D BUỘC BÓNG BAY TIM TRÊN QUẢNG TRƯỜNG
// =========================================================================
export function drawPartnerDropBox2D(ctx, gx, gy, drop, now = 0, drawPillLabel) {
  const base = iso(gx, gy, 0);
  // Nhịp nhún nhảy dịu mỗi ~2 giây
  const cycle = (now % 2000) / 2000;
  const bounce = cycle < 0.25 ? Math.sin((cycle / 0.25) * Math.PI) * 5.5 : 0;
  const pulse = 1 + Math.sin(now / 320) * 0.1;
  const sway = Math.sin(now / 480) * 3.5;

  ctx.save();
  // Vòng sáng nhịp thở màu hồng pastel dưới chân hộp quà
  ctx.beginPath();
  ctx.ellipse(base.x, base.y + 1, 18 * pulse, 8.8 * pulse, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(244, 114, 182, 0.26)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236, 72, 153, 0.72)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Hộp quà 2D pastel buộc ruy băng đỏ
  ctx.save();
  ctx.translate(0, -bounce);
  drawIsoBox(
    ctx,
    gx - 0.42,
    gy - 0.42,
    0.84,
    0.84,
    13,
    { top: '#FFF0F5', left: '#FBCFE8', right: '#F9A8D4' },
    { stroke: STRONG_INK, lw: 1.2 }
  );
  // Dải ruy băng đỏ chữ thập trên nắp hộp
  drawIsoRect(ctx, gx - 0.42, gy - 0.09, 0.84, 0.18, '#EF4444');
  // Vẽ ruy băng nổi lên nắp (z = 13)
  drawIsoPoly(
    ctx,
    [iso(gx - 0.42, gy - 0.09, 13.2), iso(gx + 0.42, gy - 0.09, 13.2), iso(gx + 0.42, gy + 0.09, 13.2), iso(gx - 0.42, gy + 0.09, 13.2)],
    '#EF4444',
    ARCH_INK,
    0.6
  );
  drawIsoPoly(
    ctx,
    [iso(gx - 0.09, gy - 0.42, 13.2), iso(gx + 0.09, gy - 0.42, 13.2), iso(gx + 0.09, gy + 0.42, 13.2), iso(gx - 0.09, gy + 0.42, 13.2)],
    '#EF4444',
    ARCH_INK,
    0.6
  );

  // Dây bóng bay + Quả bóng bay hình trái tim 2D đung đưa phía trên!
  const boxTop = iso(gx, gy, 13.5);
  const balX = boxTop.x + sway;
  const balY = boxTop.y - 24;
  ctx.strokeStyle = STRONG_INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(boxTop.x, boxTop.y);
  ctx.quadraticCurveTo(boxTop.x + sway * 0.4, boxTop.y - 12, balX, balY + 6);
  ctx.stroke();

  // Hình trái tim 2D nổi bật
  ctx.save();
  ctx.translate(balX, balY);
  ctx.fillStyle = '#FB7185';
  ctx.strokeStyle = STRONG_INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.bezierCurveTo(-11, 0, -11, -10, -4.5, -10);
  ctx.bezierCurveTo(-1.5, -10, 0, -7.5, 0, -6);
  ctx.bezierCurveTo(0, -7.5, 1.5, -10, 4.5, -10);
  ctx.bezierCurveTo(11, -10, 11, 0, 0, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Điểm sáng highlight trên bóng tim
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(-4.5, -5.5, 2.2, 1.2, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore(); // end bounce

  // Nhãn nổi phía trên hộp quà
  if (drawPillLabel) {
    const lblPos = iso(gx, gy, 48 + bounce);
    drawPillLabel(
      ctx,
      lblPos.x,
      lblPos.y,
      `Quà từ ${drop.fromName || 'Nửa Kia'}!`,
      '#FDF2F8',
      '#9D174D',
      '#EC4899',
      8.4
    );
  }
  ctx.restore();
}

// =========================================================================
// 4. INLINE SVG 2D CHO HŨ PATE & 3 GÓI TIẾP TẾ CẶP ĐÔI
// =========================================================================
export function PateJarSVG({ premium = true, size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="shrink-0">
      <rect x="11" y="15" width="26" height="25" rx="7" fill={premium ? '#FDBA74' : '#E9A87C'} stroke={INK} strokeWidth="2.4" />
      <rect x="15" y="21" width="18" height="12" rx="3" fill="#FFFDF9" stroke={INK} strokeWidth="1.6" />
      {/* Dấu chân mèo trên nhãn hũ */}
      <circle cx="24" cy="28" r="2.6" fill={premium ? '#EAB308' : '#FF8FA3'} />
      <circle cx="20.5" cy="24.5" r="1.2" fill={premium ? '#EAB308' : '#FF8FA3'} />
      <circle cx="24" cy="23.5" r="1.2" fill={premium ? '#EAB308' : '#FF8FA3'} />
      <circle cx="27.5" cy="24.5" r="1.2" fill={premium ? '#EAB308' : '#FF8FA3'} />
      {/* Nắp hũ */}
      <rect x="9" y="10" width="30" height="7" rx="3.2" fill={premium ? '#FACC15' : '#FF8FA3'} stroke={INK} strokeWidth="2.4" />
      <path d="M15 12.5 H33" stroke="rgba(255,255,255,0.65)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function DropPackSVG({ packId = 'pack_coffee', size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="shrink-0">
      {packId === 'pack_coffee' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 16 H34 L31 40 H17 Z" fill="#FFFDF9" />
          <path d="M15.2 24 H32.8 L31.6 33 H16.4 Z" fill="#D4A373" />
          <rect x="11" y="12" width="26" height="5" rx="2.5" fill="#FF9B71" />
          <path d="M20 7 C20 5 22 5 22 7 M26 7 C26 5 28 5 28 7" stroke="#E87A4D" strokeWidth="2" />
          <circle cx="24" cy="28.5" r="2.6" fill="#FFFDF9" strokeWidth="1.6" />
        </g>
      )}
      {packId === 'pack_pastry' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8" y="20" width="32" height="20" rx="5" fill="#FDE68A" />
          <rect x="6" y="14" width="36" height="8" rx="3" fill="#FBBF24" />
          <rect x="21" y="14" width="6" height="26" fill="#FB7185" />
          <path d="M24 14 C19 8 13 10 16 14 M24 14 C29 8 35 10 32 14" fill="#FB7185" />
        </g>
      )}
      {packId === 'pack_basket' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 20 C16 10 32 10 32 20" fill="none" />
          <circle cx="18" cy="20" r="5" fill="#FB7185" />
          <circle cx="25" cy="18" r="5.5" fill="#86EFAC" />
          <circle cx="31" cy="20" r="4.8" fill="#FACC15" />
          <path d="M9 21 H39 L35 39 H13 Z" fill="#D4A373" />
          <path d="M12 27 H36 M13 33 H35" stroke="#A67648" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
}
