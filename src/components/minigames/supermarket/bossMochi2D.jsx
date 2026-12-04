// Đồ họa 2D Vector thuần (Canvas 2D + Inline SVG Cozy Pastel) cho Sếp Mochi, 15 Trang Bị & Rương Gỗ/Vàng
// 0% ảnh Flow, 0% emoji thô — đồng bộ viền #4A3525 / #3B3430, đổ khối 2 tông màu & highlight sắc nét!

import React from 'react';

const INK = '#4A3525';
const CANVAS_INK = '#3B3430';

// =========================================================================
// 1. VẼ SẾP MOCHI 2D VECTOR TRÊN CANVAS BẢN ĐỒ ISOMETRIC (MẶC ĐÚNG 3 Ô TRANG BỊ!)
// =========================================================================
export function drawBossMochi2D(ctx, sp, boss, bossGear, now = 0) {
  const equipped = bossGear?.equipped || {};
  const isMoving = boss.state === 'moving' || boss.sprintLeft > 0;
  const hop = isMoving ? Math.abs(Math.sin(boss.phase || 0)) * 3.0 : Math.sin(now / 420) * 0.7;
  const flipX = boss.flipX || 1;
  const tailWag = Math.sin(now / 160 + (boss.phase || 0) * 0.4) * 3.2;
  const isSprinting = (boss.sprintLeft || 0) > 0;

  ctx.save();
  ctx.translate(sp.x, sp.y);

  // Vòng hào quang vàng dịu dưới chân để luôn nổi bật giữa đám đông!
  const auraPulse = 1 + Math.sin(now / 260) * 0.08;
  ctx.beginPath();
  ctx.ellipse(0, 1.5, 13.5 * auraPulse, 6.2 * auraPulse, 0, 0, Math.PI * 2);
  ctx.fillStyle = isSprinting ? 'rgba(255, 224, 102, 0.42)' : 'rgba(255, 224, 130, 0.28)';
  ctx.fill();
  ctx.strokeStyle = isSprinting ? 'rgba(245, 158, 11, 0.85)' : 'rgba(234, 179, 8, 0.65)';
  ctx.lineWidth = isSprinting ? 1.5 : 1.0;
  ctx.stroke();

  // Bóng đổ elip mềm
  ctx.beginPath();
  ctx.ellipse(0, 1, 8.2, 3.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(59, 52, 48, 0.22)';
  ctx.fill();

  // Thân mèo Sếp Mochi (nhỉnh hơn NPC thường ~10%, tự lật ngang flipX!)
  ctx.save();
  ctx.translate(0, -hop);
  ctx.scale(flipX, 1);

  // Đuôi mèo tam thể vẫy nhịp nhàng
  ctx.strokeStyle = CANVAS_INK;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(5.5, -5.5);
  ctx.quadraticCurveTo(11, -9 + tailWag * 0.6, 10.5, -14 + tailWag);
  ctx.stroke();
  ctx.strokeStyle = '#F5B971';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Áo choàng Hoàng Kim bay phía sau nếu đang mặc outfit_royal
  if (equipped.outfit === 'outfit_royal') {
    ctx.beginPath();
    ctx.moveTo(-4, -12.5);
    ctx.lineTo(10.5, -3.5 + tailWag * 0.25);
    ctx.lineTo(4, -2);
    ctx.closePath();
    ctx.fillStyle = '#E11D48';
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Thân bo tròn (mặc đúng trang phục 2D!)
  const bodyColors = {
    outfit_apron: { base: '#FFFDF9', accent: '#D4A373' },
    outfit_barista: { base: '#FFFDF9', accent: '#6EE7B7' },
    outfit_suit: { base: '#1E3A5F', accent: '#F8FAFC' },
    outfit_kimono: { base: '#EF4444', accent: '#FDE047' },
    outfit_royal: { base: '#FEF08A', accent: '#EAB308' }
  }[equipped.outfit] || { base: '#FFF8F0', accent: '#FF9B71' };

  ctx.beginPath();
  ctx.roundRect(-6.8, -13.5, 13.6, 12.2, 5.2);
  ctx.fillStyle = bodyColors.base;
  ctx.fill();
  ctx.strokeStyle = CANVAS_INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Chi tiết trang phục trên thân
  if (equipped.outfit === 'outfit_apron' || equipped.outfit === 'outfit_barista') {
    ctx.fillStyle = bodyColors.accent;
    ctx.beginPath();
    ctx.roundRect(-4.6, -11.5, 9.2, 9.4, 2.5);
    ctx.fill();
    ctx.strokeStyle = CANVAS_INK;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  } else if (equipped.outfit === 'outfit_suit') {
    // Cổ áo sơ mi trắng + cà vạt đỏ
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-2.8, -13);
    ctx.lineTo(2.8, -13);
    ctx.lineTo(0, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-0.8, -11.8, 1.6, 4.5);
  } else if (equipped.outfit === 'outfit_kimono') {
    // Đai obi vàng lễ hội Tokyo
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(-6.4, -7.8, 12.8, 2.8);
    ctx.strokeStyle = CANVAS_INK;
    ctx.lineWidth = 0.75;
    ctx.strokeRect(-6.4, -7.8, 12.8, 2.8);
  } else if (equipped.outfit === 'outfit_royal') {
    // Cổ lông trắng + nút vàng
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.roundRect(-6.2, -13.5, 12.4, 3.2, 1.5);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, -7.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Yếm cổ nhỏ mặc định của Sếp Mochi
    ctx.fillStyle = '#FF9B71';
    ctx.beginPath();
    ctx.arc(0, -11.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Đầu mèo Mochi tam thể bo tròn + tai động nhẹ
  const earTwitch = Math.sin(now / 650) * 0.6;
  // Tai trái & tai phải
  ctx.fillStyle = '#FFF8F0';
  ctx.strokeStyle = CANVAS_INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-6.2, -19.5);
  ctx.lineTo(-7.2, -25.8 + earTwitch);
  ctx.lineTo(-2.0, -22.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(6.2, -19.5);
  ctx.lineTo(7.2, -25.8 - earTwitch);
  ctx.lineTo(2.0, -22.5);
  ctx.closePath();
  ctx.fillStyle = '#F5B971'; // Mảng cam tam thể đặc trưng
  ctx.fill();
  ctx.stroke();

  // Khuôn mặt tròn
  ctx.beginPath();
  ctx.ellipse(0, -17.8, 7.6, 6.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.strokeStyle = CANVAS_INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Mảng màu tam thể góc trán phải
  ctx.beginPath();
  ctx.arc(3.8, -21.2, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#F5B971';
  ctx.fill();

  // Mắt tròn sáng & má hồng
  ctx.fillStyle = CANVAS_INK;
  ctx.beginPath();
  ctx.arc(-2.8, -17.6, 1.15, 0, Math.PI * 2);
  ctx.arc(2.4, -17.6, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-3.1, -18.0, 0.45, 0, Math.PI * 2);
  ctx.arc(2.1, -18.0, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 140, 148, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-5.0, -16.0, 1.6, 1.0, 0, 0, Math.PI * 2);
  ctx.ellipse(4.6, -16.0, 1.6, 1.0, 0, 0, Math.PI * 2);
  ctx.fill();

  // ======================== VẼ MŨ ĐANG MẶC TRÊN ĐỈNH ĐẦU ========================
  const hat = equipped.hat;
  if (hat === 'hat_visor') {
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = CANVAS_INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(-1.2, -23.5, 7.2, 2.6, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -23.8, 5.2, Math.PI, 0);
    ctx.fillStyle = '#0284C7';
    ctx.fill();
    ctx.stroke();
  } else if (hat === 'hat_chef') {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = CANVAS_INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(-3.4, -27.2, 3.6, 0, Math.PI * 2);
    ctx.arc(0, -28.6, 4.2, 0, Math.PI * 2);
    ctx.arc(3.4, -27.2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-5.2, -25.4, 10.4, 3.0);
    ctx.strokeRect(-5.2, -25.4, 10.4, 3.0);
  } else if (hat === 'hat_beret') {
    ctx.fillStyle = '#F5DEB3';
    ctx.strokeStyle = CANVAS_INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0.6, -24.5, 7.6, 3.6, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.8, -28.0);
    ctx.lineTo(1.8, -29.6);
    ctx.stroke();
  } else if (hat === 'hat_captain') {
    ctx.fillStyle = '#1E3A8A';
    ctx.strokeStyle = CANVAS_INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-6.8, -27.5, 13.6, 4.4, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-6.2, -24.2, 12.4, 1.4);
    ctx.beginPath();
    ctx.arc(0, -25.6, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'hat_crown') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-5.8, -23.5);
    ctx.lineTo(-6.4, -29.4);
    ctx.lineTo(-2.4, -26.4);
    ctx.lineTo(0, -30.5);
    ctx.lineTo(2.4, -26.4);
    ctx.lineTo(6.4, -29.4);
    ctx.lineTo(5.8, -23.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, -25.4, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // ======================== VẼ DỤNG CỤ CẦM TAY BÊN TRÁI ========================
  const tool = equipped.tool;
  const toolSwing = isMoving ? Math.sin(boss.phase || 0) * 0.25 : 0;
  if (tool) {
    ctx.save();
    ctx.translate(-7.8, -8.5);
    ctx.rotate(toolSwing);
    if (tool === 'tool_whisk') {
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.lineTo(0, -4);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -6.5, 2.8, 3.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tool === 'tool_scanner') {
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = CANVAS_INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-2.5, -5.5, 5, 4, 1.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-4.5, -4, 2, 1.2);
    } else if (tool === 'tool_clipboard') {
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = CANVAS_INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-3.2, -6, 6.4, 8, 1.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(-2.2, -4.5, 4.4, 5.2);
    } else if (tool === 'tool_bell') {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -4.5, 3.6, Math.PI, 0);
      ctx.lineTo(4.2, -1);
      ctx.lineTo(-4.2, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (tool === 'tool_scepter') {
      ctx.strokeStyle = '#EAB308';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 4.5);
      ctx.lineTo(0, -7.5);
      ctx.stroke();
      // Đỉnh kim cương xanh lấp lánh
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(3.4, -8.5);
      ctx.lineTo(0, -5.2);
      ctx.lineTo(-3.4, -8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore(); // end hop & flipX

  // Bong bóng lời thoại khi người chơi chạm kích hoạt Chạy Nước Rút!
  if (boss.bubble && (boss.bubbleTimer || 0) > 0) {
    const text = boss.bubble;
    ctx.font = '900 8.2px Nunito, sans-serif';
    const bw = ctx.measureText(text).width + 12;
    const bh = 16;
    const bx = -bw / 2;
    const by = -46 - hop;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 8);
    ctx.fillStyle = '#FFE066';
    ctx.fill();
    ctx.strokeStyle = CANVAS_INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = CANVAS_INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, by + bh / 2 + 0.5);
  }

  ctx.restore();
}

// =========================================================================
// 2. INLINE SVG 2D SẮC NÉT CHO 15 MÓN TRANG BỊ (COZY PASTEL VIỀN #4A3525)
// =========================================================================
export function GearIconSVG({ itemId, size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="shrink-0">
      {/* === 5 MŨ === */}
      {itemId === 'hat_visor' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 27 C10 16 17 12 24 12 C31 12 38 16 38 27 Z" fill="#38BDF8" />
          <path d="M16 15 C19 13 24 13 27 14" stroke="#BAE6FD" strokeWidth="2.2" />
          <path d="M7 28 C14 24 32 24 42 29 C38 33 14 34 7 28 Z" fill="#0284C7" />
          <circle cx="24" cy="11" r="2.2" fill="#FFE082" />
        </g>
      )}
      {itemId === 'hat_chef' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 27 C8 25 8 15 15 14 C17 9 31 9 33 14 C40 15 40 25 35 27 Z" fill="#FFFDF9" />
          <path d="M14 27 H34 V36 H14 Z" fill="#F3EAE0" />
          <path d="M19 20 V26 M24 18 V26 M29 20 V26" stroke="#D6C7B5" strokeWidth="2" />
          <path d="M14 32 H34" stroke="#FF9B71" strokeWidth="2.2" />
        </g>
      )}
      {itemId === 'hat_beret' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 29 C8 19 18 14 28 16 C37 18 41 24 38 30 C32 34 12 34 8 29 Z" fill="#F5DEB3" />
          <path d="M13 31 C19 34 31 34 36 30" fill="#E3C18D" />
          <path d="M24 15 L26 10" stroke={INK} strokeWidth="2.6" />
          <path d="M15 21 C19 18 25 18 29 19" stroke="#FFFDF9" strokeWidth="2" />
        </g>
      )}
      {itemId === 'hat_captain' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 21 L14 12 H34 L39 21 L35 28 H13 Z" fill="#1E3A8A" />
          <path d="M13 28 H35 L38 33 C30 36 18 36 10 33 Z" fill="#0F172A" />
          <path d="M13 25 H35" stroke="#FACC15" strokeWidth="3.2" />
          <circle cx="24" cy="19" r="3.4" fill="#FACC15" />
        </g>
      )}
      {itemId === 'hat_crown' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 34 L10 15 L18 23 L24 11 L30 23 L38 15 L40 34 Z" fill="#FACC15" />
          <path d="M9 34 H39 V38 H9 Z" fill="#EAB308" />
          <circle cx="24" cy="27" r="3.2" fill="#EF4444" />
          <circle cx="15" cy="28" r="2.2" fill="#38BDF8" />
          <circle cx="33" cy="28" r="2.2" fill="#38BDF8" />
          <circle cx="24" cy="10" r="2.2" fill="#FEF08A" />
        </g>
      )}

      {/* === 5 TRANG PHỤC === */}
      {itemId === 'outfit_apron' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 11 C18 7 30 7 30 11" fill="none" />
          <path d="M15 13 H33 L36 39 H12 Z" fill="#D4A373" />
          <path d="M18 26 H30 V34 H18 Z" fill="#E9C7A3" />
          <path d="M11 22 H15 M33 22 H37" />
        </g>
      )}
      {itemId === 'outfit_barista' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 13 L18 10 H30 L36 13 L40 22 L34 25 L34 38 H14 V25 L8 22 Z" fill="#6EE7B7" />
          <path d="M18 18 H30 V38 H18 Z" fill="#34D399" />
          <path d="M21 10 L24 16 L27 10" fill="#FFFDF9" />
          <rect x="20" y="27" width="8" height="6" rx="1.5" fill="#FFFDF9" />
        </g>
      )}
      {itemId === 'outfit_suit' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 14 L18 10 H30 L37 14 L40 26 L34 27 V39 H14 V27 L8 26 Z" fill="#1E3A5F" />
          <path d="M18 10 L24 22 L30 10 Z" fill="#FFFDF9" />
          <path d="M24 13 L26 21 L24 25 L22 21 Z" fill="#EF4444" />
          <circle cx="24" cy="30" r="1.5" fill="#FACC15" stroke="none" />
        </g>
      )}
      {itemId === 'outfit_kimono' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 12 H35 L42 22 L36 27 L34 24 V38 H14 V24 L12 27 L6 22 Z" fill="#EF4444" />
          <path d="M18 12 L24 25 L30 12" fill="#FFFDF9" />
          <rect x="14" y="25" width="20" height="5.5" fill="#FDE047" />
          <path d="M18 33 H30" stroke="#FDE047" strokeWidth="2.2" />
        </g>
      )}
      {itemId === 'outfit_royal' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 14 L8 38 H40 L34 14 Z" fill="#E11D48" />
          <path d="M17 15 H31 V38 H17 Z" fill="#FEF08A" />
          <rect x="12" y="10" width="24" height="7" rx="3.5" fill="#FFFDF9" />
          <circle cx="24" cy="21" r="3" fill="#FACC15" />
          <path d="M19 32 H29" stroke="#EAB308" strokeWidth="2.4" />
        </g>
      )}

      {/* === 5 DỤNG CỤ === */}
      {itemId === 'tool_whisk' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="21" y="26" width="6" height="14" rx="3" fill="#FF9B71" />
          <ellipse cx="24" cy="17" rx="9" ry="10" fill="#E2E8F0" />
          <ellipse cx="24" cy="17" rx="4.5" ry="10" fill="none" />
          <path d="M24 7 V27" />
        </g>
      )}
      {itemId === 'tool_scanner' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 14 H33 L35 24 H22 L25 38 H17 L14 24 Z" fill="#38BDF8" />
          <rect x="33" y="15" width="4" height="8" rx="1" fill="#0F172A" />
          <path d="M38 19 H44" stroke="#EF4444" strokeWidth="2.8" />
          <circle cx="21" cy="19" r="2" fill="#BAE6FD" stroke="none" />
        </g>
      )}
      {itemId === 'tool_clipboard' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="11" y="11" width="26" height="30" rx="4" fill="#F59E0B" />
          <rect x="15" y="16" width="18" height="21" rx="2" fill="#FFFDF9" />
          <rect x="18" y="8" width="12" height="6" rx="2.5" fill="#FDE047" />
          <path d="M19 22 H29 M19 27 H29 M19 32 H25" stroke="#5EA87A" strokeWidth="2.2" />
        </g>
      )}
      {itemId === 'tool_bell' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 34 C10 20 15 14 24 14 C33 14 38 20 38 34 Z" fill="#FACC15" />
          <rect x="8" y="34" width="32" height="5" rx="2.5" fill="#EAB308" />
          <circle cx="24" cy="11" r="3" fill="#FEF08A" />
          <path d="M17 21 C18 18 21 17 23 17" stroke="#FFFDF9" strokeWidth="2.2" />
        </g>
      )}
      {itemId === 'tool_scepter' && (
        <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 22 V41" stroke="#EAB308" strokeWidth="4.4" />
          <path d="M24 22 V41" stroke={INK} strokeWidth="1.6" />
          <polygon points="24,6 34,15 24,24 14,15" fill="#38BDF8" />
          <polygon points="24,9 30,15 24,21 18,15" fill="#BAE6FD" stroke="none" />
          <circle cx="24" cy="24" r="3" fill="#FACC15" />
        </g>
      )}
    </svg>
  );
}

// =========================================================================
// 3. RƯƠNG GỖ & RƯƠNG VÀNG 2D VECTOR SẮC NÉT
// =========================================================================
export function ChestSVG({ type = 'wood', open = false, size = 56 }) {
  const isGold = type === 'gold';
  const bodyCol = isGold ? '#F59E0B' : '#B87B4B';
  const bodyDark = isGold ? '#D97706' : '#945E34';
  const bandCol = isGold ? '#FEF08A' : '#94A3B8';
  const claspCol = isGold ? '#FFFBEB' : '#FACC15';

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="shrink-0">
      {/* Đế bóng */}
      <ellipse cx="32" cy="55" rx="22" ry="5" fill="rgba(74,53,37,0.18)" />
      {/* Thân rương */}
      <rect x="10" y="28" width="44" height="24" rx="5" fill={bodyCol} stroke={INK} strokeWidth="2.6" />
      <rect x="10" y="42" width="44" height="10" rx="4" fill={bodyDark} stroke={INK} strokeWidth="2.4" />
      {/* Đai kim loại dọc */}
      <rect x="16" y="28" width="6" height="24" fill={bandCol} stroke={INK} strokeWidth="2" />
      <rect x="42" y="28" width="6" height="24" fill={bandCol} stroke={INK} strokeWidth="2" />

      {/* Ánh sáng phát ra khi mở nắp */}
      {open && (
        <path d="M12 29 L6 10 H58 L52 29 Z" fill={isGold ? 'rgba(253,224,71,0.55)' : 'rgba(186,230,253,0.5)'} />
      )}

      {/* Nắp rương */}
      <g transform={open ? 'translate(0, -10) rotate(-14 14 28)' : ''}>
        <path
          d="M9 28 C9 16 16 12 32 12 C48 12 55 16 55 28 Z"
          fill={isGold ? '#FACC15' : '#D4945F'}
          stroke={INK}
          strokeWidth="2.6"
        />
        <rect x="16" y="13" width="6" height="15" fill={bandCol} stroke={INK} strokeWidth="2" />
        <rect x="42" y="13" width="6" height="15" fill={bandCol} stroke={INK} strokeWidth="2" />
        <path d="M16 18 H48" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Khóa giữa */}
      <rect x="27" y="24" width="10" height="12" rx="3" fill={claspCol} stroke={INK} strokeWidth="2.2" />
      <circle cx="32" cy="30" r="2" fill={INK} />
    </svg>
  );
}

// =========================================================================
// 4. CHÂN DUNG SẾP MOCHI 2D VECTOR LỚN (XEM TRƯỚC TRONG MODAL & NÚT HUD 44x44)
// =========================================================================
export function BossMochiPreviewSVG({ equipped = {}, size = 112 }) {
  const { hat, outfit, tool } = equipped;
  const bodyColors = {
    outfit_apron: { base: '#FFFDF9', accent: '#D4A373' },
    outfit_barista: { base: '#FFFDF9', accent: '#6EE7B7' },
    outfit_suit: { base: '#1E3A5F', accent: '#F8FAFC' },
    outfit_kimono: { base: '#EF4444', accent: '#FDE047' },
    outfit_royal: { base: '#FEF08A', accent: '#EAB308' }
  }[outfit] || { base: '#FFF8F0', accent: '#FF9B71' };

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className="shrink-0">
      {/* Hào quang nền vàng dịu */}
      <circle cx="60" cy="64" r="46" fill="rgba(255, 224, 130, 0.28)" />
      <ellipse cx="60" cy="106" rx="28" ry="7" fill="rgba(74, 53, 37, 0.16)" />

      {/* Đuôi cong mềm */}
      <path d="M80 90 Q100 84 96 64" stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M80 90 Q100 84 96 64" stroke="#F5B971" strokeWidth="5" strokeLinecap="round" fill="none" />

      {/* Áo choàng Hoàng Kim phía sau */}
      {outfit === 'outfit_royal' && (
        <path d="M36 66 L20 102 H100 L84 66 Z" fill="#E11D48" stroke="#FACC15" strokeWidth="2.5" />
      )}

      {/* Thân Mochi */}
      <rect x="36" y="64" width="48" height="40" rx="18" fill={bodyColors.base} stroke={INK} strokeWidth="3" />
      {(outfit === 'outfit_apron' || outfit === 'outfit_barista') && (
        <rect x="44" y="70" width="32" height="32" rx="7" fill={bodyColors.accent} stroke={INK} strokeWidth="2.2" />
      )}
      {outfit === 'outfit_suit' && (
        <g>
          <polygon points="50,65 70,65 60,84" fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          <polygon points="60,68 64,79 60,86 56,79" fill="#EF4444" stroke={INK} strokeWidth="1.6" />
        </g>
      )}
      {outfit === 'outfit_kimono' && (
        <rect x="38" y="82" width="44" height="10" fill="#FDE047" stroke={INK} strokeWidth="2.2" />
      )}
      {outfit === 'outfit_royal' && (
        <g>
          <rect x="38" y="64" width="44" height="10" rx="5" fill="#FFFDF9" stroke={INK} strokeWidth="2.2" />
          <circle cx="60" cy="82" r="4.5" fill="#FACC15" stroke={INK} strokeWidth="2" />
        </g>
      )}
      {!outfit && <circle cx="60" cy="72" r="5" fill="#FF9B71" stroke={INK} strokeWidth="2" />}

      {/* Tai mèo tam thể */}
      <polygon points="36,42 32,20 50,32" fill="#FFFDF9" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <polygon points="84,42 88,20 70,32" fill="#F5B971" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <polygon points="38,38 36,26 46,33" fill="#FFB7C5" />

      {/* Đầu Mochi */}
      <ellipse cx="60" cy="48" rx="28" ry="22" fill="#FFFDF9" stroke={INK} strokeWidth="3" />
      <path d="M68 28 C78 30 85 37 86 44 C78 44 71 38 68 28 Z" fill="#F5B971" />

      {/* Khuôn mặt tươi */}
      <circle cx="49" cy="48" r="3.6" fill={INK} />
      <circle cx="71" cy="48" r="3.6" fill={INK} />
      <circle cx="47.8" cy="46.8" r="1.2" fill="#FFFFFF" />
      <circle cx="69.8" cy="46.8" r="1.2" fill="#FFFFFF" />
      <ellipse cx="41" cy="54" rx="5" ry="3" fill="#FFB7C5" opacity="0.75" />
      <ellipse cx="79" cy="54" rx="5" ry="3" fill="#FFB7C5" opacity="0.75" />
      <path d="M55 54 Q60 58 65 54" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />

      {/* Mũ đang mặc trên đầu */}
      {hat && (
        <g transform="translate(36, 4) scale(1.0)">
          <GearIconSVG itemId={hat} size={48} />
        </g>
      )}

      {/* Dụng cụ cầm ở tay phải */}
      {tool && (
        <g transform="translate(76, 56) scale(0.88)">
          <GearIconSVG itemId={tool} size={44} />
        </g>
      )}
    </svg>
  );
}
