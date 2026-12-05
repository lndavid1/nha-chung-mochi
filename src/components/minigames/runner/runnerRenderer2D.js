// Bộ vẽ HTML5 Canvas 2D Vector 60fps Zero-GC cho "Tôm Chạy Phố"
// Góc nhìn pseudo-3D phối cảnh 3 làn (0: Trái, 1: Giữa, 2: Phải) • 5 Cung Đường • Boss Gấu Trúc • Bóng Ma Đối Tác
import { RUNNER_ZONES, getBoardById } from './runnerConfig';

const INK = '#4A3525';
const HORIZON_Y_RATIO = 0.30;

// Phép chiếu pseudo-3D đơn giản, siêu nhanh (0 allocation)
export function projectPoint(laneFloat, z, yHeight, width, height) {
  // laneFloat: 0 (trái), 1 (giữa), 2 (phải) -> relLane: -1..+1
  const relLane = laneFloat - 1;
  const horizonY = height * HORIZON_Y_RATIO;
  const playerY = height * 0.84;
  // depth: 1.0 ở gần Tôm (z=0), ~0.08 ở chân trời (z=1)
  const clampedZ = Math.max(-0.18, Math.min(1.45, z));
  const perspective = 1 / (1 + Math.max(0, clampedZ) * 4.4);
  const screenY = horizonY + (playerY - horizonY) * perspective - yHeight * 56 * perspective;
  const roadHalfW = width * 0.44 * perspective;
  const laneSpread = roadHalfW * 0.65;
  const screenX = width * 0.5 + relLane * laneSpread;
  return { x: screenX, y: screenY, scale: perspective, roadHalfW };
}

function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke = INK, lw = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawScenerySideItem(ctx, x, y, scale, side, zoneIdx, variant) {
  const s = Math.max(0.15, scale);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  if (zoneIdx === 0) {
    // Khu Phố Ấm Áp: nhà mái ngói pastel + cây tròn
    if (variant % 2 === 0) {
      drawRoundedRect(ctx, -28, -56, 56, 56, 6, variant % 4 === 0 ? '#FFE8D6' : '#FFF3C4', INK, 2.5);
      ctx.beginPath();
      ctx.moveTo(-34, -54);
      ctx.lineTo(0, -82);
      ctx.lineTo(34, -54);
      ctx.closePath();
      ctx.fillStyle = variant % 4 === 0 ? '#FF9B71' : '#F472B6';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawRoundedRect(ctx, -12, -38, 24, 18, 4, '#BAE6FD', INK, 2);
    } else {
      drawRoundedRect(ctx, -6, -32, 12, 32, 3, '#A16207', INK, 2.2);
      ctx.beginPath();
      ctx.arc(0, -44, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#86EFAC';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  } else if (zoneIdx === 1) {
    // Chợ Đêm Ẩm Thực: sạp đèn lồng đỏ cam
    drawRoundedRect(ctx, -26, -54, 52, 54, 5, '#7C2D12', INK, 2.4);
    drawRoundedRect(ctx, -30, -60, 60, 14, 4, '#EF4444', INK, 2.4);
    ctx.beginPath();
    ctx.arc(side < 0 ? 22 : -22, -40, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  } else if (zoneIdx === 2) {
    // Phố Đêm Tokyo: tòa nhà Neon hồng-xanh
    drawRoundedRect(ctx, -26, -86, 52, 86, 5, '#1E1B4B', '#38BDF8', 2.4);
    drawRoundedRect(ctx, -16, -70, 32, 12, 3, variant % 2 === 0 ? '#EC4899' : '#22D3EE', INK, 1.5);
    drawRoundedRect(ctx, -16, -48, 32, 10, 3, '#FACC15', INK, 1.5);
  } else if (zoneIdx === 3) {
    // Đại Lộ Biển Đảo: cây dừa 2D
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * -10, -34, side * -6, -64);
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.fillStyle = '#22C55E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (let a = 0; a < 4; a++) {
      ctx.beginPath();
      ctx.ellipse(side * -6 + (a - 1.5) * 14, -64 + Math.abs(a - 1.5) * 4, 16, 6, (a - 1.5) * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Cầu Vượt Hoàng Kim: trụ đèn vàng & mây trắng
    drawRoundedRect(ctx, -6, -68, 12, 68, 4, '#FACC15', INK, 2.2);
    ctx.beginPath();
    ctx.arc(0, -72, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#FEF08A';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawObstacle2D(ctx, ob, width, height, now) {
  const p = projectPoint(ob.laneFloat, ob.z, 0, width, height);
  const s = Math.max(0.14, p.scale);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);

  if (ob.kind === 'low_barrier') {
    // Rào chắn thấp sọc vàng-nâu (Nhảy qua!)
    drawRoundedRect(ctx, -40, -34, 80, 18, 5, '#FACC15', INK, 2.6);
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(-26, -33, 12, 16);
    ctx.fillRect(0, -33, 12, 16);
    ctx.fillRect(22, -33, 10, 16);
    drawRoundedRect(ctx, -34, -16, 10, 16, 2, '#9CA3AF', INK, 2);
    drawRoundedRect(ctx, 24, -16, 10, 16, 2, '#9CA3AF', INK, 2);
  } else if (ob.kind === 'high_sign') {
    // Biển báo treo thấp (Lăn chui gầm!)
    drawRoundedRect(ctx, -44, -92, 8, 92, 2, '#64748B', INK, 2.2);
    drawRoundedRect(ctx, 36, -92, 8, 92, 2, '#64748B', INK, 2.2);
    drawRoundedRect(ctx, -46, -94, 92, 42, 8, '#FB7185', INK, 2.8);
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '900 14px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LĂN ↓', 0, -68);
  } else if (ob.kind === 'crate_stack') {
    // Thùng gỗ siêu thị (Lăn hoặc Ván Trượt húc vỡ +40đ!)
    drawRoundedRect(ctx, -34, -52, 68, 52, 7, '#D97706', INK, 2.8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-30, -48);
    ctx.lineTo(30, -4);
    ctx.moveTo(30, -48);
    ctx.lineTo(-30, -4);
    ctx.stroke();
    drawRoundedRect(ctx, -20, -34, 40, 16, 4, '#FEF08A', INK, 1.8);
  } else if (ob.kind === 'oil_puddle') {
    // Vũng dầu loang / nước mưa trượt loạng choạng
    ctx.beginPath();
    ctx.ellipse(0, -4, 38, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-10, -7, 12, 3.5, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(167, 139, 250, 0.6)';
    ctx.fill();
  } else if (ob.kind === 'rolling_ball') {
    // Bóng biển khổng lồ lăn chéo
    const spin = now * 0.008 * (ob.rollDir || 1);
    ctx.translate(0, -30);
    ctx.rotate(spin);
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 29, 0, Math.PI * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 29, Math.PI, Math.PI * 1.65);
    ctx.closePath();
    ctx.fill();
  } else if (ob.kind === 'tall_truck') {
    // Xe tải / Tàu điện ngược chiều (thân cao kín làn, có thể gắn Dốc phía trước!)
    const bodyCol = ob.isTrain ? '#38BDF8' : ob.color || '#FF9B71';
    const roofCol = ob.isTrain ? '#E0F2FE' : '#FFFDF9';
    drawRoundedRect(ctx, -42, -96, 84, 88, 10, bodyCol, INK, 3);
    drawRoundedRect(ctx, -38, -104, 76, 16, 6, roofCol, INK, 2.4);
    // Kính chắn gió + Đèn pha sáng rực
    drawRoundedRect(ctx, -30, -82, 60, 26, 6, ob.isTrain ? '#1E293B' : '#BAE6FD', INK, 2.2);
    ctx.fillStyle = ob.isTrain ? '#FACC15' : '#FEF08A';
    ctx.beginPath();
    ctx.arc(-26, -34, 7, 0, Math.PI * 2);
    ctx.arc(26, -34, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Bánh xe
    drawRoundedRect(ctx, -36, -12, 16, 12, 3, INK, INK, 1);
    drawRoundedRect(ctx, 20, -12, 16, 12, 3, INK, INK, 1);

    // Nếu có Dốc (Ramp) phía trước để nhảy lên chạy nóc xe/tàu
    if (ob.hasRamp) {
      ctx.beginPath();
      ctx.moveTo(-38, 6);
      ctx.lineTo(38, 6);
      ctx.lineTo(32, -48);
      ctx.lineTo(-32, -48);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '900 13px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▲ DỐC ▲', 0, -14);
    }
  } else if (ob.kind === 'banana_peel') {
    // Vỏ chuối do Trộm Gấu Trúc tung ra
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.quadraticCurveTo(0, -24, 18, -2);
    ctx.quadraticCurveTo(0, -8, -18, -2);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCollectible2D(ctx, it, width, height, now) {
  const p = projectPoint(it.laneFloat, it.z, it.y, width, height);
  const s = Math.max(0.16, p.scale);
  const bob = Math.sin(now * 0.008 + it.z * 12) * 5;
  ctx.save();
  ctx.translate(p.x, p.y - 18 * s + bob * s);
  ctx.scale(s, s);

  if (it.kind === 'fish') {
    // Cá Vàng 2D lấp lánh
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(18, -7);
    ctx.lineTo(17, 7);
    ctx.closePath();
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-2, 0, 12, 8.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-7, -1.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (it.kind === 'letter') {
    // Huy hiệu Chữ M-O-C-H-I phát sáng vàng pastel
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fillStyle = '#FEF08A';
    ctx.fill();
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 22px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.letter || 'M', 0, 1);
  } else if (it.kind === 'boss_throw') {
    // Quả Banh Len / Cá Khô Ném Boss
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#FF9B71';
    ctx.fill();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NÉM!', 0, 0);
  } else {
    // 4 Vật phẩm nâng cấp (magnet, spring_shoes, jetpack, double_score)
    const bgMap = {
      magnet: '#EF4444',
      spring_shoes: '#22C55E',
      jetpack: '#3B82F6',
      double_score: '#F59E0B'
    };
    const txtMap = {
      magnet: 'HÚT',
      spring_shoes: 'NHẢY',
      jetpack: 'BAY',
      double_score: 'x2'
    };
    drawRoundedRect(ctx, -18, -18, 36, 36, 10, bgMap[it.kind] || '#F59E0B', '#FFFDF9', 2.8);
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '900 11px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txtMap[it.kind] || '★', 0, 0);
  }
  ctx.restore();
}

function drawPlayerTom2D(ctx, w, width, height, now) {
  const p = projectPoint(w.laneFloat, 0, w.y, width, height);
  const groundP = projectPoint(w.laneFloat, 0, 0, width, height);

  // Bóng tiếp đất
  ctx.save();
  ctx.fillStyle = 'rgba(74, 53, 37, 0.25)';
  const shadowR = Math.max(12, 28 - w.y * 5);
  ctx.beginPath();
  ctx.ellipse(groundP.x, groundP.y + 4, shadowR, shadowR * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Vệt cầu vồng Tăng Động (Zoomies)
  if (w.zoomiesTimer > 0) {
    const rbColors = ['#FB7185', '#FBBF24', '#4ADE80', '#38BDF8', '#A78BFA'];
    rbColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.roundRect(p.x - 24 + i * 10, p.y - 8, 8, 42, 4);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  const tilt = w.laneTilt * 0.24 + (w.slipTimer > 0 ? Math.sin(now * 0.04) * 0.25 : 0);
  ctx.rotate(tilt);

  const isRolling = w.rollTimer > 0 && w.y <= 0.1;
  if (isRolling) {
    ctx.scale(1.12, 0.58);
  }

  // Cưỡi Ván Trượt 2D nếu đang kích hoạt
  if (w.boardTimer > 0) {
    const board = getBoardById(w.equippedBoard);
    drawRoundedRect(ctx, -32, -8, 64, 15, 7, board.color, INK, 2.4);
    drawRoundedRect(ctx, -20, -5, 40, 8, 4, board.accent, null, 0);
  }

  // Balo Phản Lực 2D khi đang bay Jetpack
  if (w.jetpackTimer > 0) {
    drawRoundedRect(ctx, -24, -46, 12, 22, 5, '#60A5FA', INK, 2.2);
    drawRoundedRect(ctx, 12, -46, 12, 22, 5, '#60A5FA', INK, 2.2);
    const flH = 14 + Math.sin(now * 0.05) * 6;
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(-22, -24);
    ctx.lineTo(-18, -24 + flH);
    ctx.lineTo(-14, -24);
    ctx.moveTo(14, -24);
    ctx.lineTo(18, -24 + flH);
    ctx.lineTo(22, -24);
    ctx.fill();
  }

  // Nhân vật Mèo Tôm 2D Cozy Pastel (nhìn từ sau-trên khi chạy phố)
  const stride = Math.sin(w.runCycle) * 7;
  // Hai chân sau nhún theo nhịp chạy
  drawRoundedRect(ctx, -14, -18 + (w.y > 0.1 ? -4 : stride), 11, 16, 5, '#FFFDF9', INK, 2.4);
  drawRoundedRect(ctx, 3, -18 + (w.y > 0.1 ? 4 : -stride), 11, 16, 5, '#FFFDF9', INK, 2.4);

  // Đuôi mèo đung đưa
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.quadraticCurveTo(Math.sin(w.runCycle * 0.8) * 16, -24, Math.sin(w.runCycle * 0.8) * 20, -34);
  ctx.strokeStyle = '#FF9B71';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Thân mèo + áo yếm pastel
  drawRoundedRect(ctx, -19, -46, 38, 32, 14, '#FFFDF9', INK, 2.6);
  drawRoundedRect(ctx, -15, -34, 30, 17, 7, w.zoomiesTimer > 0 ? '#38BDF8' : '#FF9B71', INK, 2);

  // Đầu mèo + 2 tai cam mật
  ctx.beginPath();
  ctx.moveTo(-16, -56);
  ctx.lineTo(-22, -74);
  ctx.lineTo(-6, -64);
  ctx.closePath();
  ctx.fillStyle = '#FF9B71';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(16, -56);
  ctx.lineTo(22, -74);
  ctx.lineTo(6, -64);
  ctx.closePath();
  ctx.fillStyle = '#FF9B71';
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -54, 19, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.stroke();

  // Đốm tai cam đặc trưng của Tôm/Mochi
  ctx.beginPath();
  ctx.arc(-9, -58, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#FF9B71';
  ctx.fill();

  // Vòng sáng Nam Châm nếu đang bật
  if (w.magnetTimer > 0 || (w.boardTimer > 0 && getBoardById(w.equippedBoard).fullMagnet)) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -36, 36 + Math.sin(now * 0.015) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPartnerGhost2D(ctx, w, width, height) {
  if (!w.partnerGhost.active) return;
  const relZ = (w.partnerGhost.distance - w.distance) / 65;
  if (relZ < -0.15 || relZ > 1.25) return;
  const p = projectPoint(w.partnerGhost.laneFloat, relZ, 0, width, height);
  const s = Math.max(0.22, p.scale);

  ctx.save();
  ctx.globalAlpha = 0.48;
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);
  drawRoundedRect(ctx, -18, -46, 36, 34, 14, '#F472B6', '#EC4899', 2.4);
  ctx.beginPath();
  ctx.arc(0, -54, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#FBCFE8';
  ctx.fill();
  ctx.strokeStyle = '#EC4899';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Thẻ tên đối tác trên đầu Bóng Ma
  ctx.globalAlpha = 0.88;
  drawRoundedRect(ctx, -38, -90, 76, 18, 9, '#FFFDF9', '#EC4899', 1.8);
  ctx.fillStyle = '#9D174D';
  ctx.font = '900 10px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(w.partnerGhost.name || 'Đối Tác', 0, -81);
  ctx.restore();
}

function drawBossRaccoon2D(ctx, w, width, height, now) {
  if (!w.boss.active) return;
  const p = projectPoint(w.boss.laneFloat, 0.56, 0, width, height);
  const s = Math.max(0.45, p.scale * 1.15);
  const flash = w.boss.hitFlash > 0 && Math.sin(now * 0.06) > 0;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);
  // Xe máy mini của Trộm Gấu Trúc
  drawRoundedRect(ctx, -28, -28, 56, 22, 8, flash ? '#FFFDF9' : '#334155', INK, 2.6);
  drawRoundedRect(ctx, -10, -14, 20, 14, 5, '#0F172A', INK, 2);
  // Gấu Trúc mang mặt nạ trộm + bao tải
  drawRoundedRect(ctx, -22, -62, 44, 36, 14, flash ? '#FCA5A5' : '#64748B', INK, 2.6);
  ctx.beginPath();
  ctx.arc(0, -72, 20, 0, Math.PI * 2);
  ctx.fillStyle = flash ? '#FEE2E2' : '#94A3B8';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // Mặt nạ đen trộm
  drawRoundedRect(ctx, -16, -78, 32, 11, 5, '#1E293B', INK, 1.5);
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(-6, -72.5, 2.4, 0, Math.PI * 2);
  ctx.arc(6, -72.5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Đạn vòng cung Tôm ném trúng Boss
  if (w.boss.projectile.active) {
    const pr = w.boss.projectile;
    const t = pr.t;
    const curLane = pr.startLane + (w.boss.laneFloat - pr.startLane) * t;
    const curZ = 0.05 + 0.51 * t;
    const curY = Math.sin(t * Math.PI) * 2.1;
    const pp = projectPoint(curLane, curZ, curY, width, height);
    ctx.save();
    ctx.translate(pp.x, pp.y);
    ctx.beginPath();
    ctx.arc(0, 0, 11 * Math.max(0.5, pp.scale), 0, Math.PI * 2);
    ctx.fillStyle = '#FF9B71';
    ctx.fill();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  }
}

export function renderRunnerFrame(ctx, w, width, height, now) {
  const zone = RUNNER_ZONES[w.zoneIdx] || RUNNER_ZONES[0];
  const horizonY = height * HORIZON_Y_RATIO;

  ctx.save();
  // Rung màn hình khi vỡ ván / đánh trúng Boss
  if (w.shakeTime > 0) {
    const mag = w.shakeIntensity * (w.shakeTime / 0.16);
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  // 1. Bầu trời gradient theo Cung Đường
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, zone.skyTop);
  skyGrad.addColorStop(0.6, zone.skyMid);
  skyGrad.addColorStop(1, zone.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, horizonY + 4);

  // Mây trắng 2D hoặc ánh trăng/sao ở khu đêm
  ctx.fillStyle = zone.index === 2 ? 'rgba(254, 240, 138, 0.75)' : 'rgba(255, 253, 249, 0.72)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 115 + now * 0.012) % (width + 80)) - 40;
    const cy = 44 + (i % 2) * 32;
    if (zone.index === 2) {
      ctx.beginPath();
      ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.arc(cx + 16, cy - 4, 20, 0, Math.PI * 2);
      ctx.arc(cx + 32, cy, 15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Nền mặt đất hai bên đường
  ctx.fillStyle = zone.groundBg;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // 3. Mặt đường phối cảnh 3 làn (tràn xuống tận mép dưới cùng!)
  const topHalfW = width * 0.085;
  const botHalfW = width * 0.54;
  ctx.beginPath();
  ctx.moveTo(width * 0.5 - topHalfW, horizonY);
  ctx.lineTo(width * 0.5 + topHalfW, horizonY);
  ctx.lineTo(width * 0.5 + botHalfW, height);
  ctx.lineTo(width * 0.5 - botHalfW, height);
  ctx.closePath();
  ctx.fillStyle = zone.roadFill;
  ctx.fill();

  // Viền lề đường 2 bên
  ctx.strokeStyle = zone.roadEdge;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(width * 0.5 - topHalfW, horizonY);
  ctx.lineTo(width * 0.5 - botHalfW, height);
  ctx.moveTo(width * 0.5 + topHalfW, horizonY);
  ctx.lineTo(width * 0.5 + botHalfW, height);
  ctx.stroke();

  // 2 Vạch kẻ phân 3 làn chuyển động theo roadOffset
  ctx.strokeStyle = zone.stripe;
  ctx.lineWidth = 2.6;
  ctx.setLineDash([16, 18]);
  ctx.lineDashOffset = -w.roadOffset * 260;
  [-0.33, 0.33].forEach((ratio) => {
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + topHalfW * ratio, horizonY);
    ctx.lineTo(width * 0.5 + botHalfW * ratio, height);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // 4. Vệt đèn pha cảnh báo Tàu Điện ngược chiều (1.2s trước khi tàu lao tới!)
  for (let i = 0; i < w.obstacles.length; i++) {
    const ob = w.obstacles[i];
    if (!ob.active || !ob.isTrain || ob.z <= 0.7) continue;
    const pNear = projectPoint(ob.lane, 0.05, 0, width, height);
    const pFar = projectPoint(ob.lane, 1.0, 0, width, height);
    const pulse = 0.25 + Math.sin(now * 0.025) * 0.15;
    ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(pFar.x, pFar.y);
    ctx.lineTo(pNear.x, pNear.y);
    ctx.stroke();
  }

  // 5. Công trình 2 bên lề phố (từ xa tới gần)
  for (let i = 0; i < w.scenery.length; i++) {
    const sc = w.scenery[i];
    const p = projectPoint(sc.side < 0 ? -0.95 : 2.95, sc.z, 0, width, height);
    drawScenerySideItem(ctx, p.x, p.y, p.scale, sc.side, w.zoneIdx, sc.variant);
  }

  // 6. Cổng Vòm Chuyển Cảnh 2D (khi chạm mốc Cung Đường mới)
  if (w.biomeGate.active) {
    const gp = projectPoint(1, w.biomeGate.z, 0, width, height);
    const gs = Math.max(0.2, gp.scale);
    ctx.save();
    ctx.translate(gp.x, gp.y);
    ctx.scale(gs, gs);
    drawRoundedRect(ctx, -165, -145, 22, 145, 5, zone.gateColor, INK, 3);
    drawRoundedRect(ctx, 143, -145, 22, 145, 5, zone.gateColor, INK, 3);
    drawRoundedRect(ctx, -172, -162, 344, 34, 10, '#FFFDF9', INK, 3);
    ctx.fillStyle = INK;
    ctx.font = '900 18px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(w.biomeGate.label || zone.name, 0, -145);
    ctx.restore();
  }

  // 7. Cổng Băng Rôn Kỷ Lục Đối Tác 2D
  if (w.partnerRibbon.active && !w.partnerRibbon.passed) {
    const rz = (w.partnerRibbon.distance - w.distance) / 65;
    if (rz > -0.1 && rz < 1.2) {
      const rp = projectPoint(1, rz, 0, width, height);
      const rs = Math.max(0.22, rp.scale);
      ctx.save();
      ctx.translate(rp.x, rp.y);
      ctx.scale(rs, rs);
      drawRoundedRect(ctx, -155, -90, 12, 90, 3, '#EC4899', INK, 2.5);
      drawRoundedRect(ctx, 143, -90, 12, 90, 3, '#EC4899', INK, 2.5);
      drawRoundedRect(ctx, -150, -82, 300, 28, 7, '#FCE7F3', '#EC4899', 2.5);
      ctx.fillStyle = '#9D174D';
      ctx.font = '900 14px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🏁 ${w.partnerRibbon.name} • ${w.partnerRibbon.distance}m`, 0, -68);
      ctx.restore();
    }
  }

  // 8. Vẽ Chướng Ngại Vật & Vật Phẩm từ xa tới gần (Painter's Algorithm đơn giản)
  // Vẽ các vật thể xa (z > 0.05) trước Tôm
  for (let i = 0; i < w.obstacles.length; i++) {
    const ob = w.obstacles[i];
    if (ob.active && ob.z > 0.04) drawObstacle2D(ctx, ob, width, height, now);
  }
  for (let i = 0; i < w.items.length; i++) {
    const it = w.items[i];
    if (it.active && !it.collected && it.z > 0.04) drawCollectible2D(ctx, it, width, height, now);
  }

  // 9. Boss Trộm Gấu Trúc & Bóng Ma Đối Tác
  drawBossRaccoon2D(ctx, w, width, height, now);
  drawPartnerGhost2D(ctx, w, width, height);

  // 10. Nhân vật Tôm (Player)
  drawPlayerTom2D(ctx, w, width, height, now);

  // 11. Vật thể rất gần (z <= 0.04)
  for (let i = 0; i < w.obstacles.length; i++) {
    const ob = w.obstacles[i];
    if (ob.active && ob.z <= 0.04) drawObstacle2D(ctx, ob, width, height, now);
  }

  // 12. Bom khói Boss che mờ 1 làn (1.5s)
  if (w.smokeLaneTimer > 0 && w.smokeLane >= 0) {
    const sp = projectPoint(w.smokeLane, 0.25, 0.6, width, height);
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, w.smokeLaneTimer * 0.7);
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.arc(sp.x - 20, sp.y, 44, 0, Math.PI * 2);
    ctx.arc(sp.x + 22, sp.y - 10, 48, 0, Math.PI * 2);
    ctx.arc(sp.x, sp.y + 18, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 13. Cảnh báo Gió Bão Ngang (Zone 4 Biển Đảo)
  if (w.windWarnTimer > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 132, 199, 0.88)';
    drawRoundedRect(ctx, width * 0.5 - 92, height * 0.24, 184, 28, 14, '#E0F2FE', '#0284C7', 2);
    ctx.fillStyle = '#0369A1';
    ctx.font = '900 12px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      w.windDir < 0 ? '«« GIÓ BÃO ĐẨY TRÁI! ««' : '»» GIÓ BÃO ĐẨY PHẢI! »»',
      width * 0.5,
      height * 0.24 + 14
    );
    ctx.restore();
  }

  // 14. Sóng Xung Kích 2D (khi vỡ Ván Trượt hoặc Hồi Sinh)
  if (w.shockwaveTimer > 0) {
    const prog = 1 - w.shockwaveTimer / 0.45;
    const pp = projectPoint(w.laneFloat, 0, 0.2, width, height);
    ctx.save();
    ctx.strokeStyle = `rgba(56, 189, 248, ${1 - prog})`;
    ctx.lineWidth = 8 * (1 - prog);
    ctx.beginPath();
    ctx.arc(pp.x, pp.y - 20, 30 + prog * 220, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 15. Hạt bụi / sao / pháo giấy (Pooled)
  for (let i = 0; i < w.particles.length; i++) {
    const pt = w.particles[i];
    if (!pt.active) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 16. Chữ nổi (SÁT NÚT! +50, +40 THÙNG GỖ, HẠ BOSS!)
  for (let i = 0; i < w.floaters.length; i++) {
    const fl = w.floaters[i];
    if (!fl.active) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
    ctx.font = '900 14px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#4A3525';
    ctx.strokeText(fl.text, fl.x, fl.y);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
    ctx.restore();
  }

  ctx.restore();
}
