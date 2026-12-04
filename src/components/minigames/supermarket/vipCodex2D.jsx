// Đồ họa 2D Vector thuần (Canvas 2D + Inline SVG Cozy Pastel) cho Máy Gắp Thú 2D, 20 Khách VIP & 12 Bùa May Mắn
// 0% ảnh Flow, 0% emoji thô — đồng bộ viền #4A3525 / #3B3430!

import React from 'react';
import { iso, drawIsoBox, drawIsoPoly, drawIsoRect, STRONG_INK } from './cityEnvironment';
import { VIP_BY_ID } from './vipCodexSystem';

const INK = '#4A3525';

// =========================================================================
// 1. VẼ MÁY GẮP THÚ MOCHI 2D ISOMETRIC TRONG SẢNH SIÊU THỊ
// =========================================================================
export function drawClawMachine2D(ctx, gx, gy, hasBadge, now = 0, isSelected = false, drawPillLabel) {
  // Thảm sàn pastel dưới chân máy
  if (isSelected) {
    drawIsoRect(ctx, gx - 0.85, gy - 0.65, 1.7, 1.3, 'rgba(255,224,130,0.38)', '#FF9B71', 2.2);
  } else {
    drawIsoRect(ctx, gx - 0.72, gy - 0.56, 1.44, 1.12, 'rgba(255,183,197,0.28)', '#F472B6', 1.2);
  }

  // Chân đế máy gắp thú màu hồng dâu pastel
  drawIsoBox(
    ctx,
    gx - 0.52,
    gy - 0.42,
    1.04,
    0.84,
    12,
    { top: '#FFE4EC', left: '#FF9EB5', right: '#F47294' },
    { stroke: STRONG_INK, lw: 1.1, shadow: true }
  );

  // Khoang kính trong suốt chứa bóng Gacha (z: 12..30)
  const gLeft = [
    iso(gx - 0.5, gy + 0.4, 12),
    iso(gx + 0.5, gy + 0.4, 12),
    iso(gx + 0.5, gy + 0.4, 29),
    iso(gx - 0.5, gy + 0.4, 29)
  ];
  const gRight = [
    iso(gx + 0.5, gy - 0.4, 12),
    iso(gx + 0.5, gy + 0.4, 12),
    iso(gx + 0.5, gy + 0.4, 29),
    iso(gx + 0.5, gy - 0.4, 29)
  ];
  drawIsoPoly(ctx, gLeft, 'rgba(224, 242, 254, 0.72)', STRONG_INK, 1.0);
  drawIsoPoly(ctx, gRight, 'rgba(186, 230, 253, 0.68)', STRONG_INK, 1.0);

  // 5 Quả cầu gacha pastel bên trong tủ kính
  const balls = [
    { dx: -0.25, dy: 0.08, col: '#FACC15' },
    { dx: 0.02, dy: 0.14, col: '#FF8FA3' },
    { dx: 0.24, dy: 0.04, col: '#38BDF8' },
    { dx: -0.1, dy: -0.1, col: '#88C9A1' },
    { dx: 0.14, dy: -0.12, col: '#C084FC' }
  ];
  for (let i = 0; i < balls.length; i++) {
    const b = balls[i];
    const bp = iso(gx + b.dx, gy + b.dy, 14.5);
    ctx.beginPath();
    ctx.arc(bp.x, bp.y, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = b.col;
    ctx.fill();
    ctx.strokeStyle = STRONG_INK;
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bp.x - 1.1, bp.y - 1.1, 1.0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fill();
  }

  // Thanh càng gắp nhỏ đung đưa chậm phía trên khoang kính
  const clawOffset = Math.sin(now / 700) * 0.24;
  const clawTop = iso(gx + clawOffset, gy, 28);
  const clawMid = iso(gx + clawOffset, gy, 22);
  ctx.strokeStyle = STRONG_INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(clawTop.x, clawTop.y);
  ctx.lineTo(clawMid.x, clawMid.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(clawMid.x, clawMid.y + 1.5, 3.0, Math.PI * 0.15, Math.PI * 0.85, true);
  ctx.stroke();

  // Mái tủ màu mint + 2 tai mèo Mochi 2D
  drawIsoBox(
    ctx,
    gx - 0.56,
    gy - 0.46,
    1.12,
    0.92,
    5,
    { top: '#A7F3D0', left: '#6EE7B7', right: '#34D399' },
    { stroke: STRONG_INK, lw: 1.05, baseZ: 29 }
  );
  const earL = iso(gx - 0.24, gy - 0.12, 34);
  const earR = iso(gx + 0.24, gy - 0.12, 34);
  [earL, earR].forEach((ep) => {
    ctx.beginPath();
    ctx.moveTo(ep.x - 4.2, ep.y + 1);
    ctx.lineTo(ep.x, ep.y - 6.5);
    ctx.lineTo(ep.x + 4.2, ep.y + 1);
    ctx.closePath();
    ctx.fillStyle = '#FFE4EC';
    ctx.fill();
    ctx.strokeStyle = STRONG_INK;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  });

  // Dải đèn LED nhấp nháy dịu trên mặt trước mái tủ
  for (let d = 0; d < 3; d++) {
    const lp = iso(gx - 0.3 + d * 0.3, gy + 0.45, 31);
    const on = Math.floor(now / 420 + d) % 2 === 0;
    ctx.beginPath();
    ctx.arc(lp.x, lp.y, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = on ? '#FEF08A' : '#FFFDF9';
    ctx.fill();
  }

  // Nhãn "GẮP!" nhún nhẹ trên nóc máy khi có vé hoặc quà ngày
  if (drawPillLabel) {
    const hop = hasBadge ? Math.abs(Math.sin(now / 320)) * 3.5 : 0;
    const lbl = iso(gx, gy, 44 + hop);
    if (hasBadge) {
      drawPillLabel(ctx, lbl.x, lbl.y, 'GẮP!', '#FFE066', '#4A3525', '#CA8A04', 8.2);
    } else {
      drawPillLabel(ctx, lbl.x, lbl.y, 'Máy Gắp Thú', '#FFE4EC', '#4A3525', '#F472B6', 7.4);
    }
  }
}

// =========================================================================
// 2. VẼ KHÁCH VIP 2D ĐẶC BIỆT TRÊN BẢN ĐỒ (VÒNG SÁNG SAO VÀNG + HUY HIỆU VIP)
// =========================================================================
export function drawVipCustomer2D(ctx, sp, shopper, now = 0) {
  const vip = VIP_BY_ID[shopper.vipId];
  if (!vip) return;

  const isWalking = shopper.state !== 'shopping' && shopper.state !== 'checkout' && shopper.state !== 'buying_pate';
  const hop = isWalking ? Math.abs(Math.sin(shopper.phase || 0)) * 2.5 : Math.sin(now / 360) * 0.7;
  const pulse = 1 + Math.sin(now / 260) * 0.1;

  ctx.save();
  // Vòng ánh sáng sao vàng dịu dưới chân
  ctx.beginPath();
  ctx.ellipse(sp.x, sp.y + 1.5, 11.5 * pulse, 5.4 * pulse, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.85)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Thân thú VIP 2D Cozy Pastel
  ctx.translate(sp.x, sp.y - hop);
  const flip = shopper.flipX || 1;
  ctx.scale(flip, 1);

  // Áo / thân
  ctx.beginPath();
  ctx.roundRect(-5.2, -12, 10.4, 10.5, 4.5);
  ctx.fillStyle = vip.accent || '#FF9B71';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Đầu tròn
  ctx.beginPath();
  ctx.arc(0, -16.5, 5.8, 0, Math.PI * 2);
  ctx.fillStyle = vip.fur || '#F8EAE0';
  ctx.fill();
  ctx.stroke();

  // Tai theo loài
  if (vip.species === 'bunny') {
    [-2.4, 2.4].forEach((ex) => {
      ctx.beginPath();
      ctx.ellipse(ex, -24.5, 1.8, 4.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = vip.fur;
      ctx.fill();
      ctx.stroke();
    });
  } else if (vip.species === 'bear' || vip.species === 'panda' || vip.species === 'hamster' || vip.species === 'lion') {
    [-4.3, 4.3].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -21.2, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = vip.species === 'panda' ? '#3B3430' : vip.fur;
      ctx.fill();
      ctx.stroke();
    });
  } else if (vip.species === 'frog') {
    [-3.2, 3.2].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -21.5, 2.1, 0, Math.PI * 2);
      ctx.fillStyle = '#6BCB77';
      ctx.fill();
      ctx.stroke();
    });
  } else {
    // Tai nhọn (mèo / cáo / shiba / corgi / sóc / kỳ lân / hươu)
    [-3.6, 3.6].forEach((ex) => {
      ctx.beginPath();
      ctx.moveTo(ex - 2.1, -20);
      ctx.lineTo(ex, -24.2);
      ctx.lineTo(ex + 2.1, -20);
      ctx.closePath();
      ctx.fillStyle = vip.fur;
      ctx.fill();
      ctx.stroke();
    });
  }

  // Phụ kiện nổi bật trên đầu (vương miện / mũ bếp / kính râm / sừng kỳ lân)
  if (vip.accessory === 'crown' || vip.accessory === 'tiara') {
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.lineTo(-3, -26.5);
    ctx.lineTo(0, -24);
    ctx.lineTo(3, -26.5);
    ctx.lineTo(4, -22);
    ctx.closePath();
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.stroke();
  } else if (vip.accessory === 'chef_hat') {
    ctx.beginPath();
    ctx.arc(0, -24.5, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.stroke();
  } else if (vip.accessory === 'top_hat' || vip.accessory === 'captain_cap') {
    ctx.fillStyle = vip.accent;
    ctx.fillRect(-4.5, -26, 9, 4.5);
    ctx.strokeRect(-4.5, -26, 9, 4.5);
  } else if (vip.accessory === 'sunglasses') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-4.2, -18, 3.6, 2.2);
    ctx.fillRect(0.6, -18, 3.6, 2.2);
  } else if (vip.accessory === 'horn') {
    ctx.beginPath();
    ctx.moveTo(-1.5, -22);
    ctx.lineTo(0, -28);
    ctx.lineTo(1.5, -22);
    ctx.closePath();
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.stroke();
  }

  // Mắt dễ thương
  if (vip.accessory !== 'sunglasses') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-2.1, -16.8, 1.0, 0, Math.PI * 2);
    ctx.arc(2.1, -16.8, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bỏ flip trước khi vẽ chữ huy hiệu VIP
  ctx.scale(flip, 1);
  // Huy hiệu VIP nhỏ nổi trên đầu
  ctx.beginPath();
  ctx.roundRect(-11, -36.5, 22, 9.5, 4.5);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.font = '900 6.5px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText('★VIP', 0, -31.5);
  ctx.restore();
}

// =========================================================================
// 3. INLINE SVG CHÂN DUNG 20 KHÁCH VIP 2D (CÓ CHẾ ĐỘ SILHOUETTE KHI CHƯA GẶP)
// =========================================================================
export function VipPortraitSVG({ vip, unlocked = true, className = 'w-12 h-12' }) {
  const fur = unlocked ? vip?.fur || '#F8EAE0' : '#B5A89C';
  const accent = unlocked ? vip?.accent || '#FF9B71' : '#8F8276';
  const stroke = unlocked ? INK : '#6B5E54';
  const sp = vip?.species || 'cat';
  const acc = vip?.accessory || '';

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* Nền tròn pastel */}
      <circle cx="32" cy="32" r="29" fill={unlocked ? '#FFFDF9' : '#E7E0D7'} stroke={stroke} strokeWidth="2.4" />
      {/* Vai áo */}
      <path d="M15 56 C16 44, 48 44, 49 56 Z" fill={accent} stroke={stroke} strokeWidth="2.2" />

      {/* Tai theo loài */}
      {sp === 'bunny' && (
        <>
          <ellipse cx="23" cy="15" rx="4.5" ry="11" fill={fur} stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="41" cy="15" rx="4.5" ry="11" fill={fur} stroke={stroke} strokeWidth="2.2" />
        </>
      )}
      {(sp === 'bear' || sp === 'panda' || sp === 'hamster' || sp === 'lion' || sp === 'capybara') && (
        <>
          <circle cx="18" cy="21" r="6" fill={sp === 'panda' ? (unlocked ? '#3B3430' : '#7C7066') : fur} stroke={stroke} strokeWidth="2.2" />
          <circle cx="46" cy="21" r="6" fill={sp === 'panda' ? (unlocked ? '#3B3430' : '#7C7066') : fur} stroke={stroke} strokeWidth="2.2" />
        </>
      )}
      {sp === 'lion' && unlocked && (
        <circle cx="32" cy="33" r="18.5" fill="#C97A2B" stroke={stroke} strokeWidth="2.2" />
      )}
      {sp === 'frog' && (
        <>
          <circle cx="22" cy="20" r="5.5" fill={fur} stroke={stroke} strokeWidth="2.2" />
          <circle cx="42" cy="20" r="5.5" fill={fur} stroke={stroke} strokeWidth="2.2" />
        </>
      )}
      {!['bunny', 'bear', 'panda', 'hamster', 'lion', 'capybara', 'frog', 'duck', 'swan', 'penguin', 'seal'].includes(sp) && (
        <>
          <polygon points="15,29 19,13 28,23" fill={fur} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="49,29 45,13 36,23" fill={fur} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        </>
      )}

      {/* Khuôn mặt */}
      <circle cx="32" cy="34" r="15.5" fill={fur} stroke={stroke} strokeWidth="2.3" />

      {/* Chi tiết mặt nếu đã mở khóa */}
      {unlocked ? (
        <>
          {sp === 'panda' && (
            <>
              <ellipse cx="25.5" cy="34" rx="4.2" ry="3.4" fill="#3B3430" />
              <ellipse cx="38.5" cy="34" rx="4.2" ry="3.4" fill="#3B3430" />
            </>
          )}
          {acc === 'sunglasses' ? (
            <>
              <rect x="20" y="30" width="10.5" height="6.5" rx="2.5" fill="#1E293B" stroke={INK} strokeWidth="1.6" />
              <rect x="33.5" y="30" width="10.5" height="6.5" rx="2.5" fill="#1E293B" stroke={INK} strokeWidth="1.6" />
              <line x1="30.5" y1="32.5" x2="33.5" y2="32.5" stroke={INK} strokeWidth="1.8" />
            </>
          ) : (
            <>
              <circle cx="26" cy="34" r="2.2" fill={sp === 'panda' ? '#FFFDF9' : INK} />
              <circle cx="38" cy="34" r="2.2" fill={sp === 'panda' ? '#FFFDF9' : INK} />
            </>
          )}
          {/* Má hồng */}
          <ellipse cx="21.5" cy="38.5" rx="2.8" ry="1.6" fill="#FF8FA3" opacity="0.6" />
          <ellipse cx="42.5" cy="38.5" rx="2.8" ry="1.6" fill="#FF8FA3" opacity="0.6" />
          {/* Mỏ hoặc mũi cười */}
          {sp === 'duck' || sp === 'swan' || sp === 'owl' || sp === 'penguin' ? (
            <polygon points="28.5,38 35.5,38 32,42.5" fill="#F59E0B" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          ) : (
            <path d="M29.5 39 Q32 42 34.5 39" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          )}

          {/* Phụ kiện đặc trưng */}
          {(acc === 'crown' || acc === 'tiara') && (
            <polygon points="22,20 24,10 29,16 32,9 35,16 40,10 42,20" fill="#FACC15" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          )}
          {acc === 'chef_hat' && (
            <path d="M21 20 C19 11, 27 8, 32 10 C37 8, 45 11, 43 20 Z" fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          )}
          {(acc === 'top_hat' || acc === 'captain_cap') && (
            <>
              <rect x="20" y="17" width="24" height="4" rx="2" fill={accent} stroke={INK} strokeWidth="1.8" />
              <rect x="23" y="9" width="18" height="9" rx="2.5" fill={accent} stroke={INK} strokeWidth="1.8" />
            </>
          )}
          {acc === 'beret' && (
            <ellipse cx="34" cy="18" rx="12" ry="5" fill={accent} stroke={INK} strokeWidth="1.9" />
          )}
          {acc === 'headset' && (
            <>
              <path d="M16 33 C16 15, 48 15, 48 33" fill="none" stroke={accent} strokeWidth="3.2" />
              <rect x="13" y="29" width="5" height="9" rx="2.5" fill={accent} stroke={INK} strokeWidth="1.6" />
              <rect x="46" y="29" width="5" height="9" rx="2.5" fill={accent} stroke={INK} strokeWidth="1.6" />
            </>
          )}
          {acc === 'horn' && (
            <polygon points="29,19 32,7 35,19" fill="#FACC15" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          )}
          {acc === 'bow' && (
            <path d="M32 19 L25 14 L25 23 Z M32 19 L39 14 L39 23 Z" fill="#FF8FA3" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          )}
          {acc === 'scarf' && (
            <rect x="20" y="45" width="24" height="6" rx="3" fill="#E11D48" stroke={INK} strokeWidth="1.8" />
          )}
          {acc === 'glasses' && (
            <>
              <circle cx="26" cy="34" r="4.8" fill="none" stroke={INK} strokeWidth="1.7" />
              <circle cx="38" cy="34" r="4.8" fill="none" stroke={INK} strokeWidth="1.7" />
              <line x1="30.8" y1="34" x2="33.2" y2="34" stroke={INK} strokeWidth="1.7" />
            </>
          )}
          {acc === 'monocle' && (
            <circle cx="38" cy="34" r="5" fill="rgba(250,204,21,0.22)" stroke="#CA8A04" strokeWidth="1.8" />
          )}
        </>
      ) : (
        <text x="32" y="40" textAnchor="middle" fontSize="18" fontWeight="900" fill="#6B5E54">
          ?
        </text>
      )}
    </svg>
  );
}

// =========================================================================
// 4. INLINE SVG 12 BÙA MAY MẮN GACHA 2D (COZY PASTEL VIỀN #4A3525)
// =========================================================================
export function CharmIconSVG({ charmId, className = 'w-10 h-10' }) {
  switch (charmId) {
    case 'charm_maneki':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="27" r="14" fill="#FFFDF9" stroke={INK} strokeWidth="2.3" />
          <polygon points="13,18 16,9 22,15" fill="#FFFDF9" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
          <polygon points="35,18 32,9 26,15" fill="#FFFDF9" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M13 33 Q24 38 35 33" fill="none" stroke="#EF4444" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="24" cy="36" r="3.4" fill="#FACC15" stroke={INK} strokeWidth="1.6" />
          <circle cx="19.5" cy="24" r="1.8" fill={INK} />
          <circle cx="28.5" cy="24" r="1.8" fill={INK} />
          <path d="M22 27.5 Q24 29.5 26 27.5" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'charm_clover':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="7.5" fill="#63C784" stroke={INK} strokeWidth="2.2" />
          <circle cx="30" cy="18" r="7.5" fill="#88C9A1" stroke={INK} strokeWidth="2.2" />
          <circle cx="18" cy="29" r="7.5" fill="#88C9A1" stroke={INK} strokeWidth="2.2" />
          <circle cx="30" cy="29" r="7.5" fill="#63C784" stroke={INK} strokeWidth="2.2" />
          <path d="M24 32 Q24 41 29 43" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="24" cy="23.5" r="3" fill="#FEF08A" stroke={INK} strokeWidth="1.5" />
        </svg>
      );
    case 'charm_bell':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M12 28 C12 15, 36 15, 36 28 Z" fill="#BAE6FD" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <line x1="24" y1="8" x2="24" y2="16" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="24" y1="28" x2="24" y2="35" stroke={INK} strokeWidth="2" />
          <rect x="20" y="34" width="8" height="9" rx="2" fill="#FFB7C5" stroke={INK} strokeWidth="1.9" />
        </svg>
      );
    case 'charm_piggy':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <ellipse cx="24" cy="27" rx="15" ry="12" fill="#FFB7C5" stroke={INK} strokeWidth="2.3" />
          <ellipse cx="37" cy="28" rx="4.5" ry="3.8" fill="#FF8FA3" stroke={INK} strokeWidth="2" />
          <rect x="20" y="16" width="8" height="2.6" rx="1.2" fill={INK} />
          <circle cx="24" cy="11" r="4" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
          <circle cx="29" cy="24" r="1.8" fill={INK} />
        </svg>
      );
    case 'charm_sneaker':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M9 32 L14 18 L24 22 L38 25 C41 26, 42 32, 39 34 L10 34 Z" fill="#38BDF8" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <rect x="9" y="32" width="31" height="4.5" rx="2" fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          <path d="M22 21 L28 16 M26 22 L32 18" stroke="#FFE066" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'charm_koi':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M10 26 C16 14, 30 14, 37 24 C30 34, 16 34, 10 26 Z" fill="#FB923C" stroke={INK} strokeWidth="2.3" />
          <polygon points="36,24 44,17 42,24 44,31" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="17" cy="24" r="2" fill={INK} />
          <circle cx="25" cy="22" r="3" fill="#FFFDF9" opacity="0.85" />
        </svg>
      );
    case 'charm_compass':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="15" fill="#FFE082" stroke={INK} strokeWidth="2.4" />
          <circle cx="24" cy="25" r="11" fill="#FFFDF9" stroke={INK} strokeWidth="1.8" />
          <polygon points="24,15 28,25 24,23 20,25" fill="#EF4444" stroke={INK} strokeWidth="1.4" />
          <polygon points="24,35 28,25 24,27 20,25" fill="#38BDF8" stroke={INK} strokeWidth="1.4" />
        </svg>
      );
    case 'charm_teapot':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <ellipse cx="24" cy="29" rx="13" ry="10.5" fill="#88C9A1" stroke={INK} strokeWidth="2.3" />
          <path d="M11 26 L6 21" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M36 24 C42 24, 42 34, 36 34" fill="none" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="24" cy="19" rx="7" ry="2.6" fill="#FFE082" stroke={INK} strokeWidth="2" />
          <circle cx="24" cy="15" r="2.5" fill="#FFE082" stroke={INK} strokeWidth="1.8" />
        </svg>
      );
    case 'charm_magnet':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M13 14 V27 C13 35, 35 35, 35 27 V14 H28 V26 C28 29, 20 29, 20 26 V14 Z" fill="#EF4444" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <rect x="13" y="12" width="7" height="5" fill="#E2E8F0" stroke={INK} strokeWidth="1.8" />
          <rect x="28" y="12" width="7" height="5" fill="#E2E8F0" stroke={INK} strokeWidth="1.8" />
          <circle cx="24" cy="11" r="3" fill="#FACC15" stroke={INK} strokeWidth="1.4" />
        </svg>
      );
    case 'charm_crown_mini':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon points="8,35 11,15 19,24 24,11 29,24 37,15 40,35" fill="#FACC15" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="9" y="34" width="30" height="5" rx="2.5" fill="#F59E0B" stroke={INK} strokeWidth="2.1" />
          <circle cx="24" cy="28" r="3" fill="#EF4444" stroke={INK} strokeWidth="1.5" />
        </svg>
      );
    case 'charm_hourglass':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="12" y="8" width="24" height="4.5" rx="2" fill="#D97706" stroke={INK} strokeWidth="2" />
          <rect x="12" y="36" width="24" height="4.5" rx="2" fill="#D97706" stroke={INK} strokeWidth="2" />
          <path d="M15 12.5 L33 12.5 L24 24 L33 36 L15 36 L24 24 Z" fill="#E0F2FE" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="18,35 30,35 24,27" fill="#FACC15" />
        </svg>
      );
    case 'charm_star_lantern':
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon
            points="24,7 28.8,18.2 41,19.4 31.8,27.5 34.5,39.5 24,33.2 13.5,39.5 16.2,27.5 7,19.4 19.2,18.2"
            fill="#FACC15"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="4.5" fill="#FFFDF9" stroke={INK} strokeWidth="1.6" />
        </svg>
      );
  }
}

// =========================================================================
// 5. ICON MÓNG GẮP + SAO 2D CHO NÚT TRÒN HUD
// =========================================================================
export function ClawVipIconSVG({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <line x1="18" y1="3" x2="18" y2="11" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="13" y="9" width="10" height="5" rx="2.5" fill="#FF8FA3" stroke={INK} strokeWidth="2" />
      <path d="M14 14 L8 21 L12 26" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 14 L28 21 L24 26" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="18" cy="25" r="7" fill="#FACC15" stroke={INK} strokeWidth="2.1" />
      <path d="M11.5 25 H24.5" stroke={INK} strokeWidth="1.6" />
      <circle cx="18" cy="25" r="2.2" fill="#FFFDF9" stroke={INK} strokeWidth="1.4" />
    </svg>
  );
}
