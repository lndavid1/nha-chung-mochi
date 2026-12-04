// Đồ họa 2D Vector thuần (Canvas 2D + Inline SVG Cozy Pastel) cho Hội Chợ Cuối Tuần 48h & 3 Món Nội Thất Giới Hạn Nhà Chung
// 0% ảnh Flow, 0% emoji thô — đồng bộ viền #4A3525 / #3B3430!

import React from 'react';
import { iso, drawIsoBox, drawIsoPoly, drawIsoRect, STRONG_INK } from './cityEnvironment';

const INK = '#4A3525';

// =========================================================================
// 1. GIAN HÀNG HỘI CHỢ 2D ISOMETRIC TRÊN QUẢNG TRƯỜNG (ĐỔI THEO 3 CHỦ ĐỀ)
// =========================================================================
export function drawFairPavilion2D(
  ctx,
  gx,
  gy,
  themeId = 'night_market',
  pct = 0,
  hasUnclaimed = false,
  now = 0,
  drawPillLabel
) {
  const isNight = themeId === 'night_market';
  const isSpring = themeId === 'spring_blossom';

  // Thảm lễ hội sáng dịu dưới chân gian hàng
  const rugFill = isNight
    ? 'rgba(254, 215, 170, 0.42)'
    : isSpring
    ? 'rgba(251, 207, 232, 0.45)'
    : 'rgba(186, 230, 253, 0.45)';
  const rugBorder = isNight ? '#DC2626' : isSpring ? '#EC4899' : '#0284C7';
  drawIsoRect(ctx, gx - 1.25, gy - 0.9, 2.5, 1.8, rugFill, rugBorder, 1.6);

  // Thân quầy gỗ lễ hội
  const bodyColors = isNight
    ? { top: '#FFF3E0', left: '#C2410C', right: '#9A3412' }
    : isSpring
    ? { top: '#FFF5F7', left: '#F9A8D4', right: '#F472B6' }
    : { top: '#F0F9FF', left: '#38BDF8', right: '#0284C7' };
  drawIsoBox(ctx, gx - 0.95, gy - 0.55, 1.9, 1.1, 13, bodyColors, {
    stroke: STRONG_INK,
    lw: 1.15,
    shadow: true
  });

  // 2 Cột gỗ đỡ mái
  drawIsoBox(ctx, gx - 0.88, gy - 0.5, 0.14, 0.14, 30, {
    top: '#8C6239',
    left: '#8C6239',
    right: '#6B4828'
  });
  drawIsoBox(ctx, gx + 0.74, gy - 0.5, 0.14, 0.14, 30, {
    top: '#8C6239',
    left: '#8C6239',
    right: '#6B4828'
  });

  // Mái che theo từng chủ đề
  const stripes = 5;
  const sw = 2.1 / stripes;
  for (let s = 0; s < stripes; s++) {
    const sx = gx - 1.05 + s * sw;
    let col = '#FFFDF9';
    if (s % 2 === 0) {
      col = isNight ? '#DC2626' : isSpring ? '#F472B6' : '#0EA5E9';
    } else if (isNight) {
      col = '#FEF08A';
    }
    drawIsoPoly(
      ctx,
      [
        iso(sx, gy - 0.62, 31),
        iso(sx + sw, gy - 0.62, 31),
        iso(sx + sw, gy + 0.58, 26),
        iso(sx, gy + 0.58, 26)
      ],
      col,
      STRONG_INK,
      0.9
    );
  }

  // Chi tiết đặc trưng từng chủ đề
  if (isNight) {
    // 3 đèn lồng đỏ-vàng đung đưa dưới mép mái
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(now / 420 + i * 1.1) * 1.8;
      const lp = iso(gx - 0.55 + i * 0.55, gy + 0.55, 25);
      ctx.save();
      ctx.translate(lp.x + sway, lp.y + 4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = i === 1 ? '#FACC15' : '#EF4444';
      ctx.fill();
      ctx.strokeStyle = STRONG_INK;
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.restore();
    }
  } else if (isSpring) {
    // Chùm hoa anh đào hồng pastel nở trên mái
    for (let i = 0; i < 4; i++) {
      const bp = iso(gx - 0.6 + i * 0.4, gy - 0.1, 32 + (i % 2) * 3);
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#F9A8D4' : '#FBCFE8';
      ctx.fill();
      ctx.strokeStyle = STRONG_INK;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  } else {
    // Biểu tượng vỏ sò ngọc trai khổng lồ trên nóc mái
    const sp = iso(gx, gy, 33);
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 7.5, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#FB923C';
    ctx.fill();
    ctx.strokeStyle = STRONG_INK;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sp.x, sp.y - 1.5, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
  }

  // Nhãn nổi trên nóc gian hàng
  if (drawPillLabel) {
    const hop = hasUnclaimed ? Math.abs(Math.sin(now / 280)) * 3.5 : 0;
    const lbl = iso(gx, gy, 44 + hop);
    drawPillLabel(
      ctx,
      lbl.x,
      lbl.y,
      hasUnclaimed ? `★ HỘI CHỢ • NHẬN QUÀ!` : `HỘI CHỢ • ${Math.min(100, Math.round(pct))}%`,
      hasUnclaimed ? '#FEF08A' : '#FFFDF9',
      hasUnclaimed ? '#854D0E' : '#4A3525',
      rugBorder,
      8.0
    );
  }
}

// =========================================================================
// 2. DÂY CỜ / ĐÈN LỒNG LỄ HỘI TREO PHÍA TRÊN CỔNG CHÀO KHI HỘI CHỢ ĐANG MỞ
// =========================================================================
export function drawFairGateGarland2D(ctx, gx, gy, themeId = 'night_market', now = 0) {
  const left = iso(gx - 1.25, gy, 35);
  const right = iso(gx + 1.25, gy, 35);
  const midX = (left.x + right.x) / 2;
  const midY = (left.y + right.y) / 2 + 8;

  ctx.save();
  ctx.strokeStyle = STRONG_INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(left.x, left.y);
  ctx.quadraticCurveTo(midX, midY, right.x, right.y);
  ctx.stroke();

  const colors =
    themeId === 'night_market'
      ? ['#EF4444', '#FACC15', '#FB923C', '#FACC15', '#EF4444']
      : themeId === 'spring_blossom'
      ? ['#F472B6', '#FBCFE8', '#88C9A1', '#FBCFE8', '#F472B6']
      : ['#0EA5E9', '#38BDF8', '#FB923C', '#38BDF8', '#0EA5E9'];

  for (let i = 0; i < 5; i++) {
    const t = (i + 1) / 6;
    const inv = 1 - t;
    const px = inv * inv * left.x + 2 * inv * t * midX + t * t * right.x;
    const py = inv * inv * left.y + 2 * inv * t * midY + t * t * right.y;
    const sway = Math.sin(now / 450 + i) * 1.4;
    if (themeId === 'night_market') {
      ctx.beginPath();
      ctx.ellipse(px + sway, py + 3.8, 3.2, 4.0, 0, 0, Math.PI * 2);
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(px - 3.6, py);
      ctx.lineTo(px + 3.6, py);
      ctx.lineTo(px + sway, py + 6.5);
      ctx.closePath();
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

// =========================================================================
// 3. INLINE SVG HUY HIỆU 3 CHỦ ĐỀ HỘI CHỢ (CHO HUD & MODAL)
// =========================================================================
export function FairThemeIconSVG({ themeId = 'night_market', className = 'w-6 h-6' }) {
  if (themeId === 'spring_blossom') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="18" cy="10" r="6" fill="#F9A8D4" stroke={INK} strokeWidth="1.9" />
        <circle cx="25.5" cy="15.5" r="6" fill="#FBCFE8" stroke={INK} strokeWidth="1.9" />
        <circle cx="22.5" cy="24.5" r="6" fill="#F9A8D4" stroke={INK} strokeWidth="1.9" />
        <circle cx="13.5" cy="24.5" r="6" fill="#FBCFE8" stroke={INK} strokeWidth="1.9" />
        <circle cx="10.5" cy="15.5" r="6" fill="#F9A8D4" stroke={INK} strokeWidth="1.9" />
        <circle cx="18" cy="18" r="4.5" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
      </svg>
    );
  }
  if (themeId === 'seafood_fest') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M5 24 C5 12, 31 12, 31 24 Z" fill="#FB923C" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M10 24 L13 14 M18 24 V13 M26 24 L23 14" stroke={INK} strokeWidth="1.5" />
        <circle cx="18" cy="21" r="4.2" fill="#FFFDF9" stroke={INK} strokeWidth="1.8" />
        <rect x="8" y="24" width="20" height="4.5" rx="2" fill="#38BDF8" stroke={INK} strokeWidth="1.8" />
      </svg>
    );
  }
  // night_market (Đèn lồng tai mèo)
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <line x1="18" y1="3" x2="18" y2="8" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <polygon points="10,12 12,6 16,10" fill="#EF4444" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="26,12 24,6 20,10" fill="#EF4444" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="18" cy="19" rx="11" ry="9.5" fill="#EF4444" stroke={INK} strokeWidth="2.1" />
      <ellipse cx="18" cy="19" rx="5.5" ry="9" fill="#FACC15" stroke={INK} strokeWidth="1.5" />
      <rect x="13" y="27.5" width="10" height="3.2" rx="1.4" fill="#FACC15" stroke={INK} strokeWidth="1.6" />
      <line x1="18" y1="31" x2="18" y2="34.5" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

// =========================================================================
// 4. 3 MÓN NỘI THẤT GIỚI HẠN 2D VECTOR CÓ HOẠT ẢNH (CHO PHÒNG KHÁCH NHÀ CHUNG)
// =========================================================================
export function LimitedFairDecorSVG({ decorId, className = 'w-full h-full' }) {
  if (decorId === 'fair_sakura') {
    return (
      <svg viewBox="0 0 120 130" className={className} aria-hidden="true">
        {/* Bóng sàn */}
        <ellipse cx="60" cy="118" rx="34" ry="7" fill="rgba(74,53,37,0.16)" />
        {/* Chậu gốm men xanh */}
        <path d="M36 92 H84 L77 115 H43 Z" fill="#6EC1B4" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
        <rect x="32" y="86" width="56" height="9" rx="4.5" fill="#88D4C8" stroke={INK} strokeWidth="3" />
        {/* Thân cây bonsai uốn lượn */}
        <path d="M60 86 C58 72, 46 66, 52 50 C56 39, 68 38, 66 28" fill="none" stroke="#7C4D30" strokeWidth="9" strokeLinecap="round" />
        <path d="M53 60 C42 56, 36 52, 32 45" fill="none" stroke="#7C4D30" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M61 48 C74 46, 82 42, 87 36" fill="none" stroke="#7C4D30" strokeWidth="5.5" strokeLinecap="round" />
        {/* Tán hoa anh đào nhiều lớp */}
        <circle cx="34" cy="42" r="16" fill="#F9A8D4" stroke={INK} strokeWidth="2.8" />
        <circle cx="84" cy="36" r="17" fill="#FBCFE8" stroke={INK} strokeWidth="2.8" />
        <circle cx="58" cy="26" r="21" fill="#F472B6" stroke={INK} strokeWidth="3" />
        <circle cx="48" cy="30" r="14" fill="#FBCFE8" stroke={INK} strokeWidth="2.4" />
        <circle cx="71" cy="28" r="15" fill="#F9A8D4" stroke={INK} strokeWidth="2.4" />
        {/* Điểm hoa trắng nhụy vàng */}
        <circle cx="56" cy="22" r="4" fill="#FFFDF9" />
        <circle cx="56" cy="22" r="1.8" fill="#FACC15" />
        <circle cx="75" cy="30" r="3.6" fill="#FFFDF9" />
        <circle cx="33" cy="40" r="3.6" fill="#FFFDF9" />
        {/* 2 cánh hoa rơi chậm bằng CSS animate-bounce */}
        <ellipse cx="26" cy="68" rx="4" ry="2.3" fill="#F9A8D4" stroke={INK} strokeWidth="1.2" className="animate-bounce" />
        <ellipse cx="94" cy="62" rx="3.8" ry="2.2" fill="#FBCFE8" stroke={INK} strokeWidth="1.2" className="animate-pulse" />
      </svg>
    );
  }

  if (decorId === 'fair_aquarium') {
    return (
      <svg viewBox="0 0 120 130" className={className} aria-hidden="true">
        <ellipse cx="60" cy="119" rx="40" ry="7" fill="rgba(74,53,37,0.16)" />
        {/* Chân tủ gỗ kem đỡ bể kính */}
        <rect x="22" y="76" width="76" height="40" rx="8" fill="#FFF3E0" stroke={INK} strokeWidth="3.2" />
        <line x1="60" y1="76" x2="60" y2="116" stroke={INK} strokeWidth="2.4" />
        <circle cx="52" cy="96" r="2.8" fill="#D4A373" stroke={INK} strokeWidth="1.6" />
        <circle cx="68" cy="96" r="2.8" fill="#D4A373" stroke={INK} strokeWidth="1.6" />
        {/* Bể kính xanh ngọc */}
        <rect x="20" y="22" width="80" height="54" rx="10" fill="#BAE6FD" stroke={INK} strokeWidth="3.2" />
        <rect x="24" y="28" width="72" height="44" rx="6" fill="#38BDF8" opacity="0.45" />
        {/* Cát vàng & san hô pastel */}
        <path d="M23 64 Q45 59 64 64 T97 63 V73 H23 Z" fill="#FDE68A" />
        <path d="M34 64 C32 54, 38 48, 36 42 M36 53 L43 49" fill="none" stroke="#FB7185" strokeWidth="5" strokeLinecap="round" />
        <path d="M84 64 C86 52, 80 46, 84 40 M82 54 L75 50" fill="none" stroke="#F472B6" strokeWidth="5" strokeLinecap="round" />
        {/* 2 chú cá hề mini bơi qua lại */}
        <g className="animate-pulse">
          <ellipse cx="52" cy="44" rx="7.5" ry="4.8" fill="#FB923C" stroke={INK} strokeWidth="1.8" />
          <polygon points="44,44 39,40 39,48" fill="#FB923C" stroke={INK} strokeWidth="1.6" />
          <line x1="51" y1="40" x2="51" y2="48" stroke="#FFFDF9" strokeWidth="2.4" />
          <circle cx="55.5" cy="43" r="1.3" fill={INK} />
        </g>
        <g className="animate-bounce">
          <ellipse cx="70" cy="54" rx="6.2" ry="4" fill="#FACC15" stroke={INK} strokeWidth="1.7" />
          <polygon points="76,54 80,51 80,57" fill="#FACC15" stroke={INK} strokeWidth="1.5" />
          <circle cx="67.5" cy="53" r="1.2" fill={INK} />
        </g>
        {/* Bong bóng nổi */}
        <circle cx="42" cy="34" r="2.6" fill="#FFFDF9" opacity="0.85" />
        <circle cx="76" cy="35" r="2.1" fill="#FFFDF9" opacity="0.85" />
        {/* Nắp đèn LED bể cá */}
        <rect x="28" y="16" width="64" height="7" rx="3.5" fill="#4A3525" />
      </svg>
    );
  }

  // fair_lantern — Đèn Lồng Mèo Chợ Đêm (tỏa ánh đèn ấm áp lung linh!)
  return (
    <svg viewBox="0 0 120 130" className={className} aria-hidden="true">
      <ellipse cx="60" cy="119" rx="28" ry="6.5" fill="rgba(74,53,37,0.16)" />
      {/* Quầng sáng ấm áp có nhịp thở */}
      <circle cx="42" cy="52" r="26" fill="#FDE047" opacity="0.28" className="animate-pulse" />
      <circle cx="78" cy="64" r="22" fill="#FB923C" opacity="0.24" className="animate-pulse" />
      {/* Chân đế & cột đèn gỗ */}
      <rect x="44" y="109" width="32" height="9" rx="4.5" fill="#8C6239" stroke={INK} strokeWidth="3" />
      <rect x="56" y="20" width="8" height="91" rx="4" fill="#A67449" stroke={INK} strokeWidth="3" />
      {/* 2 Tay treo ngang */}
      <path d="M58 26 H38 V34" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M62 40 H80 V48" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Đèn lồng tai mèo lớn bên trái */}
      <polygon points="29,39 31,31 37,36" fill="#EF4444" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <polygon points="51,39 49,31 43,36" fill="#EF4444" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <ellipse cx="40" cy="50" rx="15" ry="13.5" fill="#EF4444" stroke={INK} strokeWidth="2.8" />
      <ellipse cx="40" cy="50" rx="8" ry="13" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
      <circle cx="36" cy="49" r="1.6" fill={INK} />
      <circle cx="44" cy="49" r="1.6" fill={INK} />
      <path d="M38 52 Q40 54 42 52" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <line x1="40" y1="64" x2="40" y2="73" stroke="#FACC15" strokeWidth="3.2" strokeLinecap="round" />
      {/* Đèn lồng mini bên phải */}
      <ellipse cx="80" cy="61" rx="11.5" ry="10.5" fill="#FB923C" stroke={INK} strokeWidth="2.6" />
      <ellipse cx="80" cy="61" rx="6" ry="10" fill="#FEF08A" stroke={INK} strokeWidth="1.6" />
      <line x1="80" y1="72" x2="80" y2="80" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
