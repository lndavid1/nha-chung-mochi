// Bộ vẽ HTML5 Canvas 2.5D Vector 60fps Zero-GC cho "Tôm Chạy Phố"
// Phép chiếu phối cảnh thực 1/z thống nhất • 2-layer City Skyline • Vỉa hè lát gạch • Xe 2.5D có nóc & dốc nghiêng • Mèo Tôm Back-3/4
import { RUNNER_ZONES, getBoardById } from './runnerConfig';

const INK = '#3B3430';
const HORIZON_Y_RATIO = 0.30;
const PLAYER_BASE_Y_RATIO = 0.81; // Nằm gọn trên vùng Home Indicator iPhone
const Z_NEAR = 0.163;
const FOCAL = 0.163; // Tại z=0 -> scale = 1.0; tại z=1.0 -> scale = 0.140
export const TRUCK_ROOF_Y = 1.24;

export function laneToWorldX(laneFloat) {
  return (laneFloat - 1) * 0.64;
}

// Phép chiếu phối cảnh 1/z thống nhất cho MỌI thực thể (đường, vỉa hè, cây, nhà, xe, xu, Tôm)
export function projectWorld(worldX, worldY, z, width, height) {
  const horizonY = height * HORIZON_Y_RATIO;
  const playerBaseY = height * PLAYER_BASE_Y_RATIO;
  const vpX = width * 0.5;
  const baseRoadHalfW = Math.min(width * 0.45, height * 0.36);

  const safeZ = Math.max(-0.075, Math.min(1.55, z));
  const scale = FOCAL / (safeZ + Z_NEAR);
  const roadHalfWAtZ = baseRoadHalfW * scale;
  const screenX = vpX + worldX * roadHalfWAtZ;
  const screenY = horizonY + (playerBaseY - horizonY) * scale - worldY * (height * 0.125) * scale;

  return { x: screenX, y: screenY, scale, roadHalfW: roadHalfWAtZ };
}

// Wrapper tương thích theo laneFloat (0: Trái, 1: Giữa, 2: Phải)
export function projectPoint(laneFloat, z, yHeight, width, height) {
  return projectWorld(laneToWorldX(laneFloat), yHeight, z, width, height);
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

function drawFourPointStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
  ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// 1. ĐƯỜNG CHÂN TRỜI THÀNH PHỐ 2 LỚP (2D PASTEL SKYLINE)
// =========================================================================
function drawCitySkyline(ctx, zone, width, height, now) {
  const horizonY = height * HORIZON_Y_RATIO;

  // Mặt trời / Mặt trăng dịu
  ctx.save();
  const sunX = width * 0.78;
  const sunY = horizonY * 0.44;
  if (zone.index === 2) {
    // Trăng lưỡi liềm ở Phố Đêm Tokyo
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = zone.skyMid;
    ctx.beginPath();
    ctx.arc(sunX + 7, sunY - 4, 16, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 38);
    sunGlow.addColorStop(0, '#FFFDF9');
    sunGlow.addColorStop(0.45, zone.index === 1 ? '#FDBA74' : '#FEF08A');
    sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Mây trắng mềm trôi chậm (hoặc sao lấp lánh khu đêm)
  ctx.save();
  if (zone.index === 2) {
    ctx.fillStyle = 'rgba(254, 240, 138, 0.8)';
    for (let i = 0; i < 12; i++) {
      const sx = ((i * 73 + 29) % width);
      const sy = 14 + ((i * 37) % Math.max(20, horizonY - 36));
      const sr = 1.2 + Math.sin(now * 0.004 + i) * 0.7;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.6, sr), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255, 253, 249, 0.78)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 128 + now * 0.009) % (width + 90)) - 45;
      const cy = 28 + (i % 2) * 28;
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.arc(cx + 15, cy - 5, 18, 0, Math.PI * 2);
      ctx.arc(cx + 31, cy, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Lớp Silhouette xa (đồi / cao ốc mờ)
  const farColors = ['#C4D7E0', '#7E3B59', '#1E1B4B', '#7DD3FC', '#FDE68A'];
  const nearColors = ['#A9C4B8', '#5E2B3E', '#312E81', '#38BDF8', '#F59E0B'];
  const farFill = farColors[zone.index] || '#C4D7E0';
  const nearFill = nearColors[zone.index] || '#A9C4B8';

  ctx.save();
  ctx.fillStyle = farFill;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 2);
  if (zone.index === 3) {
    // Đại Lộ Biển Đảo: dãy núi đồi lượn sóng
    ctx.quadraticCurveTo(width * 0.18, horizonY - 46, width * 0.38, horizonY - 12);
    ctx.quadraticCurveTo(width * 0.62, horizonY - 54, width * 0.85, horizonY - 16);
    ctx.lineTo(width, horizonY - 26);
  } else {
    // Tòa nhà & tháp thành phố lớp xa
    const step = 32;
    for (let x = 0; x <= width + step; x += step) {
      const h = 18 + (((x * 17) % 35) + (zone.index === 2 ? 16 : 0));
      ctx.lineTo(x, horizonY - h);
      ctx.lineTo(x + step - 4, horizonY - h);
      ctx.lineTo(x + step - 4, horizonY - 6);
    }
  }
  ctx.lineTo(width, horizonY + 2);
  ctx.closePath();
  ctx.fill();

  // Lớp Silhouette gần (nhà mái ngói / tháp Tokyo / cổng cầu)
  ctx.fillStyle = nearFill;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 2);
  const stepNear = 42;
  for (let x = -10; x <= width + stepNear; x += stepNear) {
    const idx = Math.abs(Math.floor(x / stepNear));
    const h = 12 + ((idx * 19) % 24);
    ctx.lineTo(x, horizonY - h);
    if (zone.index === 0 && idx % 2 === 0) {
      // Mái nhọn khu phố ấm áp
      ctx.lineTo(x + stepNear * 0.45, horizonY - h - 10);
    }
    ctx.lineTo(x + stepNear - 6, horizonY - h);
    ctx.lineTo(x + stepNear - 6, horizonY - 2);
  }
  ctx.lineTo(width, horizonY + 2);
  ctx.closePath();
  ctx.fill();

  // Điểm nhấn tháp xa ở khu Tokyo / Hoàng Kim
  if (zone.index === 2 || zone.index === 4) {
    const tx = width * 0.24;
    ctx.fillStyle = zone.index === 2 ? '#EC4899' : '#FACC15';
    ctx.beginPath();
    ctx.moveTo(tx - 9, horizonY);
    ctx.lineTo(tx, horizonY - 58);
    ctx.lineTo(tx + 9, horizonY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// 2. MẶT ĐƯỜNG 3 LÀN, BÓ VỈA 2 MÀU & VỈA HÈ LÁT GẠCH 1/Z
// =========================================================================
function drawRoadAndSidewalks(ctx, w, zone, width, height) {
  const horizonY = height * HORIZON_Y_RATIO;

  // Nền cỏ / đất 2 bên ngoài vỉa hè
  ctx.fillStyle = zone.groundBg;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Vẽ mặt đường & vỉa hè theo các lát cắt z chuẩn 1/z (từ xa tới gần, tràn xuống tận đáy màn hình!)
  const zFar = 1.25;
  const zNear = -0.068;

  const pFarOutL = projectWorld(-1.34, 0, zFar, width, height);
  const pFarOutR = projectWorld(1.34, 0, zFar, width, height);
  const pNearOutL = projectWorld(-1.34, 0, zNear, width, height);
  const pNearOutR = projectWorld(1.34, 0, zNear, width, height);

  // Vỉa hè lát gạch 2 bên (|worldX| = 1.00 .. 1.34)
  ctx.fillStyle = zone.index === 2 ? '#475569' : '#EFE3D3';
  ctx.beginPath();
  ctx.moveTo(pFarOutL.x, pFarOutL.y);
  ctx.lineTo(pFarOutR.x, pFarOutR.y);
  ctx.lineTo(pNearOutR.x, pNearOutR.y);
  ctx.lineTo(pNearOutL.x, pNearOutL.y);
  ctx.closePath();
  ctx.fill();

  // Mặt đường nhựa chính (|worldX| = 1.00)
  const pFarRoadL = projectWorld(-1.0, 0, zFar, width, height);
  const pFarRoadR = projectWorld(1.0, 0, zFar, width, height);
  const pNearRoadL = projectWorld(-1.0, 0, zNear, width, height);
  const pNearRoadR = projectWorld(1.0, 0, zNear, width, height);

  ctx.fillStyle = zone.roadFill;
  ctx.beginPath();
  ctx.moveTo(pFarRoadL.x, pFarRoadL.y);
  ctx.lineTo(pFarRoadR.x, pFarRoadR.y);
  ctx.lineTo(pNearRoadR.x, pNearRoadR.y);
  ctx.lineTo(pNearRoadL.x, pNearRoadL.y);
  ctx.closePath();
  ctx.fill();

  // Bó vỉa 2 màu + đường ron gạch vỉa hè + vạch đứt 3 làn cuộn mượt theo roadOffset!
  const segLen = 0.095;
  const offset = (w.roadOffset * 0.22) % segLen;
  const curbA = zone.index === 1 ? '#EF4444' : zone.index === 2 ? '#38BDF8' : '#FFF4E6';
  const curbB = zone.index === 1 ? '#FEF3C7' : zone.index === 2 ? '#1E293B' : '#B8A898';

  for (let k = 13; k >= -1; k--) {
    const z1 = k * segLen - offset;
    const z0 = z1 - segLen;
    if (z1 < -0.06 || z0 > 1.22) continue;
    const cZ0 = Math.max(-0.065, z0);
    const cZ1 = Math.min(1.24, z1);

    const isEven = (Math.floor(w.roadOffset * 0.22 / segLen) + k) % 2 === 0;
    const curbFill = isEven ? curbA : curbB;

    // Bó vỉa trái & phải (|worldX| = 1.00 .. 1.07)
    for (let side = -1; side <= 1; side += 2) {
      const a0 = projectWorld(side * 1.0, 0, cZ0, width, height);
      const b0 = projectWorld(side * 1.07, 0, cZ0, width, height);
      const b1 = projectWorld(side * 1.07, 0, cZ1, width, height);
      const a1 = projectWorld(side * 1.0, 0, cZ1, width, height);
      ctx.fillStyle = curbFill;
      ctx.beginPath();
      ctx.moveTo(a0.x, a0.y);
      ctx.lineTo(b0.x, b0.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(a1.x, a1.y);
      ctx.closePath();
      ctx.fill();

      // Đường ron chia ô gạch vỉa hè ngang
      const gIn = projectWorld(side * 1.07, 0, cZ0, width, height);
      const gOut = projectWorld(side * 1.34, 0, cZ0, width, height);
      ctx.strokeStyle = 'rgba(74, 53, 37, 0.24)';
      ctx.lineWidth = Math.max(0.8, 1.8 * gIn.scale);
      ctx.beginPath();
      ctx.moveTo(gIn.x, gIn.y);
      ctx.lineTo(gOut.x, gOut.y);
      ctx.stroke();
    }

    // Vạch kẻ phân 3 làn đứt đoạn thu nhỏ chuẩn theo scale (worldX = -0.32 & +0.32)
    if (isEven) {
      const dZ0 = Math.max(-0.05, cZ0 + segLen * 0.16);
      const dZ1 = Math.min(1.2, cZ1 - segLen * 0.16);
      if (dZ1 > dZ0) {
        ctx.fillStyle = zone.stripe;
        for (let l = -1; l <= 1; l += 2) {
          const lx = l * 0.32;
          const halfW = 0.018;
          const p0L = projectWorld(lx - halfW, 0, dZ0, width, height);
          const p0R = projectWorld(lx + halfW, 0, dZ0, width, height);
          const p1R = projectWorld(lx + halfW, 0, dZ1, width, height);
          const p1L = projectWorld(lx - halfW, 0, dZ1, width, height);
          ctx.beginPath();
          ctx.moveTo(p0L.x, p0L.y);
          ctx.lineTo(p0R.x, p0R.y);
          ctx.lineTo(p1R.x, p1R.y);
          ctx.lineTo(p1L.x, p1L.y);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  // Viền trắng mép đường sắc nét tại |worldX| = 1.00
  ctx.strokeStyle = zone.roadEdge;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(pFarRoadL.x, pFarRoadL.y);
  ctx.lineTo(pNearRoadL.x, pNearRoadL.y);
  ctx.moveTo(pFarRoadR.x, pFarRoadR.y);
  ctx.lineTo(pNearRoadR.x, pNearRoadR.y);
  ctx.stroke();
}

// =========================================================================
// 3. CÂY XANH (|worldX|=1.50) & NHÀ PHỐ (|worldX|=2.08) — 0% LẤN ĐƯỜNG!
// =========================================================================
function drawScenerySideItem(ctx, sc, zoneIdx, width, height) {
  if (sc.z > 1.2 || sc.z < -0.06) return;
  const side = sc.side; // -1 Trái, +1 Phải

  // 1) Dãy nhà phố đặt ở |worldX| = 2.05 với bóng đổ mềm & giãn cách 1.45x (chỉ vẽ trên mỗi slot chẵn của mỗi bên)
  const houseP = projectWorld(side * 2.05, 0, sc.z, width, height);
  const hs = houseP.scale;
  if (hs > 0.13 && sc.hasHouse !== false) {
    const unit = houseP.roadHalfW;
    const hw = unit * 0.68;
    const hh = unit * (zoneIdx === 2 ? 1.25 : 0.82);
    const hx = houseP.x - hw * 0.5;
    const hy = houseP.y - hh;

    ctx.save();
    // Bóng đổ tiếp đất mềm dưới chân nhà
    ctx.fillStyle = 'rgba(42, 30, 22, 0.16)';
    ctx.beginPath();
    ctx.ellipse(houseP.x, houseP.y + 2 * hs, hw * 0.56, unit * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    if (zoneIdx === 0) {
      // Khu Phố Ấm Áp: nhà mái ngói pastel
      drawRoundedRect(ctx, hx, hy, hw, hh, 4 * hs, sc.variant % 4 === 0 ? '#FFE8D6' : '#FFF3C4', INK, Math.max(1, 2 * hs));
      ctx.beginPath();
      ctx.moveTo(hx - hw * 0.1, hy + 2 * hs);
      ctx.lineTo(houseP.x, hy - hh * 0.36);
      ctx.lineTo(hx + hw * 1.1, hy + 2 * hs);
      ctx.closePath();
      ctx.fillStyle = sc.variant % 4 === 0 ? '#FF9B71' : '#F472B6';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1, 2 * hs);
      ctx.stroke();
      drawRoundedRect(ctx, houseP.x - hw * 0.24, hy + hh * 0.25, hw * 0.48, hh * 0.3, 3 * hs, '#BAE6FD', INK, Math.max(0.8, 1.5 * hs));
    } else if (zoneIdx === 1) {
      // Chợ Đêm Ẩm Thực: sạp đèn lồng
      drawRoundedRect(ctx, hx, hy, hw, hh, 4 * hs, '#7C2D12', INK, Math.max(1, 2 * hs));
      drawRoundedRect(ctx, hx - hw * 0.08, hy - hh * 0.12, hw * 1.16, hh * 0.22, 3 * hs, '#EF4444', INK, Math.max(1, 1.8 * hs));
      ctx.beginPath();
      ctx.arc(houseP.x - side * hw * 0.25, hy + hh * 0.28, hw * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.stroke();
    } else if (zoneIdx === 2) {
      // Phố Đêm Tokyo: cao ốc Neon
      drawRoundedRect(ctx, hx, hy, hw, hh, 4 * hs, '#1E1B4B', '#38BDF8', Math.max(1, 2 * hs));
      drawRoundedRect(ctx, hx + hw * 0.18, hy + hh * 0.18, hw * 0.64, hh * 0.14, 2 * hs, sc.variant % 2 === 0 ? '#EC4899' : '#22D3EE', INK, Math.max(0.6, 1.2 * hs));
      drawRoundedRect(ctx, hx + hw * 0.18, hy + hh * 0.44, hw * 0.64, hh * 0.12, 2 * hs, '#FACC15', INK, Math.max(0.6, 1.2 * hs));
    } else if (zoneIdx === 3) {
      // Biển Đảo: nhà gỗ resort mái lá
      drawRoundedRect(ctx, hx, hy + hh * 0.15, hw, hh * 0.85, 4 * hs, '#FEF3C7', INK, Math.max(1, 1.8 * hs));
      ctx.beginPath();
      ctx.moveTo(hx - hw * 0.12, hy + hh * 0.2);
      ctx.lineTo(houseP.x, hy - hh * 0.22);
      ctx.lineTo(hx + hw * 1.12, hy + hh * 0.2);
      ctx.closePath();
      ctx.fillStyle = '#D97706';
      ctx.fill();
      ctx.stroke();
    } else {
      // Cầu Vượt Hoàng Kim: tháp ánh sáng vàng
      drawRoundedRect(ctx, hx + hw * 0.22, hy, hw * 0.56, hh, 4 * hs, '#FEF08A', INK, Math.max(1, 1.8 * hs));
    }
    ctx.restore();
  }

  // 2) Cây xanh / Đèn đường khóa cứng ở |worldX| = 1.50 (tán tối đa 0.24*roadHalfW -> mép trong >= 1.26 > 1.00!)
  const treeP = projectWorld(side * 1.50, 0, sc.z, width, height);
  const ts = treeP.scale;
  if (ts > 0.13) {
    const unit = treeP.roadHalfW;
    ctx.save();
    ctx.translate(treeP.x, treeP.y);
    // Bóng đổ nhỏ trên bãi cỏ
    ctx.fillStyle = 'rgba(59, 52, 48, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 0, unit * 0.18, unit * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();

    if (zoneIdx === 3) {
      // Cây dừa 2D
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = Math.max(2, unit * 0.08);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * unit * 0.06, -unit * 0.32, side * unit * 0.03, -unit * 0.58);
      ctx.stroke();
      ctx.fillStyle = '#22C55E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(0.8, 1.6 * ts);
      for (let a = 0; a < 4; a++) {
        ctx.beginPath();
        ctx.ellipse(side * unit * 0.03 + (a - 1.5) * unit * 0.1, -unit * 0.58, unit * 0.14, unit * 0.05, (a - 1.5) * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (zoneIdx === 2 || zoneIdx === 4) {
      // Đèn đường hiện đại / vàng
      drawRoundedRect(ctx, -unit * 0.035, -unit * 0.62, unit * 0.07, unit * 0.62, 2 * ts, zoneIdx === 4 ? '#FACC15' : '#64748B', INK, Math.max(0.8, 1.5 * ts));
      ctx.beginPath();
      ctx.arc(-side * unit * 0.06, -unit * 0.64, unit * 0.09, 0, Math.PI * 2);
      ctx.fillStyle = zoneIdx === 2 ? '#22D3EE' : '#FEF08A';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(0.8, 1.4 * ts);
      ctx.stroke();
    } else {
      // Cây tròn Cozy Pastel (bán kính tán = 0.22 * unit -> luôn nằm ngoài 1.28!)
      drawRoundedRect(ctx, -unit * 0.055, -unit * 0.3, unit * 0.11, unit * 0.3, 2 * ts, '#A16207', INK, Math.max(0.8, 1.8 * ts));
      ctx.beginPath();
      ctx.arc(0, -unit * 0.42, unit * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = zoneIdx === 1 ? '#FB923C' : '#86EFAC';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1, 2 * ts);
      ctx.stroke();
      // Đốm sáng tán cây
      ctx.beginPath();
      ctx.arc(-unit * 0.06, -unit * 0.48, unit * 0.07, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.fill();
    }
    ctx.restore();
  }
}

// =========================================================================
// 4. KHỐI XE BUÝT / TÀU ĐIỆN 2.5D THỰC (CÓ NÓC, MẶT HÔNG & DỐC NGHIÊNG 3D)
// =========================================================================
function drawExtrudedVehicle(ctx, ob, width, height, now) {
  const wx = laneToWorldX(ob.laneFloat);
  const halfW = 0.255; // Nằm gọn trong 1 làn đường (mỗi làn rộng ~0.64)
  const vehH = TRUCK_ROOF_Y;
  const zFront = Math.max(-0.04, ob.z);
  const zBack = Math.min(1.45, ob.z + Math.max(0.14, ob.lengthZ));

  const fBL = projectWorld(wx - halfW, 0, zFront, width, height);
  const fBR = projectWorld(wx + halfW, 0, zFront, width, height);
  const fTL = projectWorld(wx - halfW, vehH, zFront, width, height);
  const fTR = projectWorld(wx + halfW, vehH, zFront, width, height);

  const bBL = projectWorld(wx - halfW, 0, zBack, width, height);
  const bBR = projectWorld(wx + halfW, 0, zBack, width, height);
  const bTL = projectWorld(wx - halfW, vehH, zBack, width, height);
  const bTR = projectWorld(wx + halfW, vehH, zBack, width, height);

  const lw = Math.max(1.2, 2.4 * fBL.scale);
  const bodyColor = ob.isTrain ? '#38BDF8' : ob.color || '#FF9B71';
  const sideColor = ob.isTrain ? '#0284C7' : '#D97757';
  const roofColor = ob.isTrain ? '#BAE6FD' : '#FFE8D6';

  ctx.save();
  ctx.lineJoin = 'round';

  // 1) Bóng đổ mềm trên mặt đường từ zFront -> zBack
  ctx.fillStyle = 'rgba(30, 20, 14, 0.28)';
  ctx.beginPath();
  ctx.moveTo(fBL.x - 4 * fBL.scale, fBL.y + 2 * fBL.scale);
  ctx.lineTo(fBR.x + 4 * fBL.scale, fBR.y + 2 * fBL.scale);
  ctx.lineTo(bBR.x + 3 * bBL.scale, bBR.y + 1 * bBL.scale);
  ctx.lineTo(bBL.x - 3 * bBL.scale, bBL.y + 1 * bBL.scale);
  ctx.closePath();
  ctx.fill();

  // 2) Mặt hông nhìn nghiêng (xe làn trái lộ hông phải; xe làn phải lộ hông trái)
  if (wx < -0.1) {
    // Hông phải
    ctx.fillStyle = sideColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(fBR.x, fBR.y);
    ctx.lineTo(bBR.x, bBR.y);
    ctx.lineTo(bTR.x, bTR.y);
    ctx.lineTo(fTR.x, fTR.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cửa sổ kính dọc hông xe
    const wFBot = projectWorld(wx + halfW, vehH * 0.45, zFront + 0.02, width, height);
    const wBBot = projectWorld(wx + halfW, vehH * 0.45, zBack - 0.02, width, height);
    const wBTop = projectWorld(wx + halfW, vehH * 0.82, zBack - 0.02, width, height);
    const wFTop = projectWorld(wx + halfW, vehH * 0.82, zFront + 0.02, width, height);
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.moveTo(wFBot.x, wFBot.y);
    ctx.lineTo(wBBot.x, wBBot.y);
    ctx.lineTo(wBTop.x, wBTop.y);
    ctx.lineTo(wFTop.x, wFTop.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(0.8, lw * 0.65);
    ctx.stroke();
  } else if (wx > 0.1) {
    // Hông trái
    ctx.fillStyle = sideColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(fBL.x, fBL.y);
    ctx.lineTo(bBL.x, bBL.y);
    ctx.lineTo(bTL.x, bTL.y);
    ctx.lineTo(fTL.x, fTL.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const wFBot = projectWorld(wx - halfW, vehH * 0.45, zFront + 0.02, width, height);
    const wBBot = projectWorld(wx - halfW, vehH * 0.45, zBack - 0.02, width, height);
    const wBTop = projectWorld(wx - halfW, vehH * 0.82, zBack - 0.02, width, height);
    const wFTop = projectWorld(wx - halfW, vehH * 0.82, zFront + 0.02, width, height);
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.moveTo(wFBot.x, wFBot.y);
    ctx.lineTo(wBBot.x, wBBot.y);
    ctx.lineTo(wBTop.x, wBTop.y);
    ctx.lineTo(wFTop.x, wFTop.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(0.8, lw * 0.65);
    ctx.stroke();
  }

  // 3) Mặt nóc xe sáng hơn kéo sâu về chân trời (nhìn phát biết chạy lên nóc được!)
  ctx.fillStyle = roofColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(fTL.x, fTL.y);
  ctx.lineTo(fTR.x, fTR.y);
  ctx.lineTo(bTR.x, bTR.y);
  ctx.lineTo(bTL.x, bTL.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vạch chống trượt & cục điều hòa trên nóc
  const rMidF = projectWorld(wx, vehH, zFront + (zBack - zFront) * 0.25, width, height);
  const rMidB = projectWorld(wx, vehH, zFront + (zBack - zFront) * 0.72, width, height);
  ctx.strokeStyle = 'rgba(74, 53, 37, 0.26)';
  ctx.lineWidth = Math.max(1, 2.2 * rMidF.scale);
  ctx.beginPath();
  ctx.moveTo(rMidF.x - 10 * rMidF.scale, rMidF.y);
  ctx.lineTo(rMidF.x + 10 * rMidF.scale, rMidF.y);
  ctx.moveTo(rMidB.x - 10 * rMidB.scale, rMidB.y);
  ctx.lineTo(rMidB.x + 10 * rMidB.scale, rMidB.y);
  ctx.stroke();

  // 4) Mặt trước xe (Kính lái phản chiếu chéo, đèn pha vàng, lưới tản nhiệt, bánh xe)
  const frontW = fBR.x - fBL.x;
  const frontH = fBL.y - fTL.y;

  // 2 bánh xe dưới gầm
  ctx.fillStyle = '#262220';
  drawRoundedRect(ctx, fBL.x + frontW * 0.06, fBL.y - frontH * 0.1, frontW * 0.18, frontH * 0.14, 3 * fBL.scale, '#262220', INK, lw * 0.5);
  drawRoundedRect(ctx, fBR.x - frontW * 0.24, fBL.y - frontH * 0.1, frontW * 0.18, frontH * 0.14, 3 * fBL.scale, '#262220', INK, lw * 0.5);

  // Thân trước
  drawRoundedRect(ctx, fTL.x, fTL.y, frontW, frontH, Math.max(2, 7 * fBL.scale), bodyColor, INK, lw);

  // Kính lái + vệt sáng chéo
  const wsX = fTL.x + frontW * 0.1;
  const wsY = fTL.y + frontH * 0.12;
  const wsW = frontW * 0.8;
  const wsH = frontH * 0.38;
  drawRoundedRect(ctx, wsX, wsY, wsW, wsH, Math.max(1.5, 4 * fBL.scale), ob.isTrain ? '#1E293B' : '#E0F2FE', INK, lw * 0.75);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = Math.max(1, 2.2 * fBL.scale);
  ctx.beginPath();
  ctx.moveTo(wsX + wsW * 0.16, wsY + wsH * 0.82);
  ctx.lineTo(wsX + wsW * 0.38, wsY + wsH * 0.18);
  ctx.moveTo(wsX + wsW * 0.34, wsY + wsH * 0.82);
  ctx.lineTo(wsX + wsW * 0.48, wsY + wsH * 0.36);
  ctx.stroke();

  // Đèn pha sáng vàng + lưới tản nhiệt
  const lampR = Math.max(2, frontW * 0.085);
  const lampY = fTL.y + frontH * 0.7;
  ctx.fillStyle = ob.isTrain && Math.sin(now * 0.025) > 0 ? '#FEF08A' : '#FACC15';
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(0.8, lw * 0.6);
  ctx.beginPath();
  ctx.arc(fTL.x + frontW * 0.19, lampY, lampR, 0, Math.PI * 2);
  ctx.arc(fBR.x - frontW * 0.19, lampY, lampR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawRoundedRect(
    ctx,
    fTL.x + frontW * 0.34,
    fTL.y + frontH * 0.64,
    frontW * 0.32,
    frontH * 0.18,
    Math.max(1, 3 * fBL.scale),
    '#4A3525',
    null,
    0
  );

  // 5) Dốc leo nóc 3D thực có 2 mép gờ viền nâu ấm + 3 vạch mũi tên ▲ nhấp nháy nối đuôi nhau hướng lên nóc!
  if (ob.hasRamp) {
    const rLen = ob.rampLen || 0.14;
    const rampZ0 = Math.max(-0.06, zFront - rLen);
    const rBL = projectWorld(wx - halfW * 0.95, 0, rampZ0, width, height);
    const rBR = projectWorld(wx + halfW * 0.95, 0, rampZ0, width, height);

    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(rBL.x, rBL.y);
    ctx.lineTo(rBR.x, rBR.y);
    ctx.lineTo(fTR.x, fTR.y);
    ctx.lineTo(fTL.x, fTL.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2 mép gờ viền nâu ấm dọc 2 bên dốc
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = Math.max(2, 4.2 * rBL.scale);
    ctx.beginPath();
    ctx.moveTo(rBL.x, rBL.y);
    ctx.lineTo(fTL.x, fTL.y);
    ctx.moveTo(rBR.x, rBR.y);
    ctx.lineTo(fTR.x, fTR.y);
    ctx.stroke();

    // 3 vạch mũi tên ▲ sáng nhấp nháy nối đuôi nhau hướng lên nóc!
    const activePulseIdx = Math.floor(now / 190) % 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let a = 0; a < 3; a++) {
      const frac = 0.22 + a * 0.26;
      const zArrow = rampZ0 + (zFront - rampZ0) * frac;
      const yArrow = vehH * frac;
      const pL = projectWorld(wx - halfW * 0.44, yArrow, zArrow, width, height);
      const pC = projectWorld(wx, yArrow + vehH * 0.13, zArrow + 0.018, width, height);
      const pR = projectWorld(wx + halfW * 0.44, yArrow, zArrow, width, height);
      const lit = a === activePulseIdx;
      ctx.strokeStyle = lit ? '#FFFDF9' : INK;
      ctx.lineWidth = Math.max(1.5, (lit ? 3.8 : 2.8) * pC.scale);
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pC.x, pC.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawObstacle2D(ctx, ob, width, height, now) {
  if (ob.kind === 'tall_truck') {
    drawExtrudedVehicle(ctx, ob, width, height, now);
    return;
  }

  const wx = laneToWorldX(ob.laneFloat);
  const p = projectWorld(wx, 0, ob.z, width, height);
  const s = p.scale;
  if (s < 0.09) return;
  const unit = p.roadHalfW;
  const lw = Math.max(1.1, 2.3 * s);

  ctx.save();
  ctx.translate(p.x, p.y);

  if (ob.kind === 'low_barrier') {
    // Rào chắn gỗ đỏ-trắng (Nhảy qua!)
    const bw = unit * 0.54;
    const bh = unit * 0.34;
    // Bóng đổ
    ctx.fillStyle = 'rgba(30,20,14,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, bw * 0.56, bh * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    // 2 chân gỗ
    drawRoundedRect(ctx, -bw * 0.42, -bh * 0.95, bw * 0.11, bh * 0.95, 2 * s, '#92400E', INK, lw);
    drawRoundedRect(ctx, bw * 0.31, -bh * 0.95, bw * 0.11, bh * 0.95, 2 * s, '#92400E', INK, lw);
    // Thanh chắn sọc đỏ-trắng
    drawRoundedRect(ctx, -bw * 0.5, -bh, bw, bh * 0.48, 4 * s, '#EF4444', INK, lw);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(-bw * 0.3, -bh + lw * 0.5, bw * 0.18, bh * 0.48 - lw);
    ctx.fillRect(bw * 0.12, -bh + lw * 0.5, bw * 0.18, bh * 0.48 - lw);
  } else if (ob.kind === 'high_sign') {
    // Cổng vòm biển báo treo cao (Lăn chui gầm!)
    const bw = unit * 0.58;
    const postH = unit * 0.92;
    drawRoundedRect(ctx, -bw * 0.48, -postH, bw * 0.1, postH, 2 * s, '#64748B', INK, lw);
    drawRoundedRect(ctx, bw * 0.38, -postH, bw * 0.1, postH, 2 * s, '#64748B', INK, lw);
    // Bảng trên cao để trống khoảng gầm
    drawRoundedRect(ctx, -bw * 0.52, -postH - unit * 0.04, bw * 1.04, unit * 0.38, 5 * s, '#FB7185', INK, lw);
    drawRoundedRect(ctx, -bw * 0.42, -postH + unit * 0.04, bw * 0.84, unit * 0.22, 3 * s, '#FFFDF9', INK, lw * 0.7);
    ctx.fillStyle = '#E11D48';
    ctx.font = `900 ${Math.max(8, Math.round(unit * 0.14))}px Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LĂN ▼', 0, -postH + unit * 0.15);
  } else if (ob.kind === 'crate_stack') {
    // Thùng gỗ siêu thị 2.5D (Lăn hoặc Ván húc vỡ +40đ!)
    const cw = unit * 0.46;
    const ch = unit * 0.42;
    // Nắp trên 2.5D
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.5, -ch);
    ctx.lineTo(-cw * 0.38, -ch - ch * 0.22);
    ctx.lineTo(cw * 0.38, -ch - ch * 0.22);
    ctx.lineTo(cw * 0.5, -ch);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Mặt trước thùng gỗ
    drawRoundedRect(ctx, -cw * 0.5, -ch, cw, ch, 4 * s, '#D97706', INK, lw);
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = lw * 0.9;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.42, -ch + 4 * s);
    ctx.lineTo(cw * 0.42, -4 * s);
    ctx.moveTo(cw * 0.42, -ch + 4 * s);
    ctx.lineTo(-cw * 0.42, -4 * s);
    ctx.stroke();
  } else if (ob.kind === 'oil_puddle' || ob.kind === 'banana_peel') {
    if (ob.kind === 'banana_peel') {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(0, -unit * 0.05, unit * 0.16, unit * 0.075, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = Math.max(0.8, 1.5 * s);
      ctx.beginPath();
      ctx.ellipse(0, -unit * 0.02, unit * 0.24, unit * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (ob.kind === 'rolling_ball') {
    const r = unit * 0.24;
    ctx.fillStyle = 'rgba(30,20,14,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, r * 0.85, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(0, -r);
    ctx.rotate(now * 0.008 * (ob.rollDir || 1));
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#F472B6';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, 0, Math.PI * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, Math.PI, Math.PI * 1.55);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

// =========================================================================
// 5. VẬT PHẨM THU THẬP (CÁ VÀNG, POWER-UP, CHỮ M-O-C-H-I, ĐỒ NÉM BOSS)
// =========================================================================
function drawCollectible2D(ctx, it, width, height, now) {
  const wx = laneToWorldX(it.laneFloat);
  const bob = Math.sin(now * 0.007 + it.z * 14) * 0.07;
  const p = projectWorld(wx, it.y + bob, it.z, width, height);
  const s = p.scale;
  if (s < 0.09) return;
  const unit = p.roadHalfW;
  const lw = Math.max(1, 2 * s);

  ctx.save();
  ctx.translate(p.x, p.y - unit * 0.14);

  if (it.kind === 'fish') {
    const r = unit * 0.13;
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.1, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Đuôi cá
    ctx.beginPath();
    ctx.moveTo(r * 0.9, 0);
    ctx.lineTo(r * 1.65, -r * 0.55);
    ctx.lineTo(r * 1.65, r * 0.55);
    ctx.closePath();
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.stroke();
    // Ánh sáng
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -r * 0.24, r * 0.35, r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (it.kind === 'letter') {
    const r = unit * 0.2;
    drawRoundedRect(ctx, -r, -r, r * 2, r * 2, r * 0.36, '#FACC15', INK, lw * 1.1);
    ctx.fillStyle = INK;
    ctx.font = `900 ${Math.max(10, Math.round(r * 1.25))}px Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.letter || 'M', 0, 1);
  } else if (it.kind === 'boss_throw') {
    // Quả Banh Len Ném Boss 2D Vector (đường chỉ xoắn + vòng sáng đỏ)
    const r = unit * 0.19;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#FB923C';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = Math.max(1, 1.8 * s);
    ctx.beginPath();
    ctx.arc(-r * 0.2, 0, r * 0.55, -0.9, 1.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.25, -r * 0.1, r * 0.5, 1.4, 3.6);
    ctx.stroke();
  } else if (it.kind === 'magnet') {
    // NAM CHÂM MÓNG NGỰA CHỮ U 2D VECTOR ĐỎ + 2 ĐẦU CỰC BẠC + SÓNG TỪ TRƯỜNG TRẮNG!
    const r = unit * 0.2;
    // 2 tia sóng từ trường trắng xung quanh
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.9)';
    ctx.lineWidth = Math.max(1, 1.8 * s);
    ctx.beginPath();
    ctx.arc(0, -r * 0.55, r * 0.95, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -r * 0.55, r * 1.3, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.stroke();

    // Thân chữ U đỏ cong 3D-2D
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.72 + lw * 1.4;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.55);
    ctx.lineTo(-r * 0.62, r * 0.15);
    ctx.arc(0, r * 0.15, r * 0.62, Math.PI, 0, true);
    ctx.lineTo(r * 0.62, -r * 0.55);
    ctx.stroke();

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = r * 0.56;
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.55);
    ctx.lineTo(-r * 0.62, r * 0.15);
    ctx.arc(0, r * 0.15, r * 0.62, Math.PI, 0, true);
    ctx.lineTo(r * 0.62, -r * 0.55);
    ctx.stroke();

    // 2 đầu cực màu bạc sáng
    const poleW = r * 0.58;
    const poleH = r * 0.36;
    drawRoundedRect(ctx, -r * 0.62 - poleW * 0.5, -r * 0.85, poleW, poleH, 2 * s, '#E2E8F0', INK, lw * 0.85);
    drawRoundedRect(ctx, r * 0.62 - poleW * 0.5, -r * 0.85, poleW, poleH, 2 * s, '#E2E8F0', INK, lw * 0.85);
  } else if (it.kind === 'spring_shoes') {
    // GIÀY LÒ XO 2D VECTOR
    const r = unit * 0.2;
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = Math.max(1.4, 2.4 * s);
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.4);
    ctx.lineTo(r * 0.55, r * 0.6);
    ctx.moveTo(-r * 0.55, r * 0.72);
    ctx.lineTo(r * 0.55, r * 0.92);
    ctx.stroke();
    drawRoundedRect(ctx, -r * 0.85, -r * 0.3, r * 1.7, r * 0.72, r * 0.28, '#22C55E', INK, lw);
    drawRoundedRect(ctx, -r * 0.75, -r * 0.78, r * 0.85, r * 0.6, r * 0.22, '#4ADE80', INK, lw);
  } else if (it.kind === 'jetpack') {
    // BALO PHẢN LỰC 2D VECTOR
    const r = unit * 0.2;
    drawRoundedRect(ctx, -r * 0.85, -r * 0.8, r * 0.7, r * 1.35, r * 0.32, '#3B82F6', INK, lw);
    drawRoundedRect(ctx, r * 0.15, -r * 0.8, r * 0.7, r * 1.35, r * 0.32, '#3B82F6', INK, lw);
    drawRoundedRect(ctx, -r * 0.25, -r * 0.2, r * 0.5, r * 0.45, 2 * s, '#FACC15', INK, lw * 0.75);
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, r * 0.55);
    ctx.lineTo(-r * 0.5, r * 1.1);
    ctx.lineTo(-r * 0.3, r * 0.55);
    ctx.moveTo(r * 0.3, r * 0.55);
    ctx.lineTo(r * 0.5, r * 1.1);
    ctx.lineTo(r * 0.7, r * 0.55);
    ctx.fill();
  } else {
    // HUY HIỆU x2 NGÔI SAO VÀNG 2D VECTOR
    const r = unit * 0.22;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + (k * Math.PI) / 5;
      const rad = k % 2 === 0 ? r : r * 0.54;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `900 ${Math.max(8, Math.round(r * 0.85))}px Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('x2', 0, 1);
  }

  ctx.restore();
}

// =========================================================================
// 6. VẼ MÈO TÔM BACK-3/4 SẮC NÉT & DẢI LỤA TỐC ĐỘ MỀM MẠI (KHÔNG MÃ VẠCH!)
// =========================================================================
function drawZoomiesSilkTrail(ctx, w, width, height, now) {
  if (w.zoomiesTimer <= 0) return;
  const wx = laneToWorldX(w.laneFloat);
  const pFoot = projectWorld(wx, w.y, 0, width, height);
  const pBack = projectWorld(wx, Math.max(0, w.y * 0.7), -0.068, width, height);
  const colors = ['rgba(251, 113, 133, 0.42)', 'rgba(250, 204, 21, 0.42)', 'rgba(56, 189, 248, 0.42)'];

  ctx.save();
  // Dải lụa cong mượt thu nhỏ từ gót chân Tôm kéo về phía sau (KHÔNG che người mèo!)
  for (let i = 0; i < 3; i++) {
    const sway = Math.sin(now * 0.015 + i * 1.2) * 8;
    const xOff = (i - 1) * 10;
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = 7 - i * 0.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pFoot.x + xOff, pFoot.y - 6);
    ctx.quadraticCurveTo(pFoot.x + xOff + sway, (pFoot.y + pBack.y) * 0.5 + 16, pBack.x + xOff * 1.9, pBack.y + 28);
    ctx.stroke();
  }

  // Ngôi sao 4 cánh lấp lánh bay ra 2 bên (không đè thân Tôm)
  for (let s = 0; s < 4; s++) {
    const side = s % 2 === 0 ? -1 : 1;
    const phase = ((now * 0.0028 + s * 0.25) % 1);
    const sx = pFoot.x + side * (26 + phase * 34);
    const sy = pFoot.y - 24 + phase * 42;
    drawFourPointStar(ctx, sx, sy, 6 * (1 - phase * 0.5), s % 2 === 0 ? '#FEF08A' : '#7DD3FC');
  }
  ctx.restore();
}

function drawPlayerTom2D(ctx, w, width, height, now) {
  const wx = laneToWorldX(w.laneFloat);
  const floorY = w.groundY || 0;
  // Bóng đổ bám ĐÚNG mặt sàn hiện tại (dốc vàng / nóc xe / mặt đường — KHÔNG tụt xuống đường!)
  const pGround = projectWorld(wx, floorY, 0, width, height);
  const pTom = projectWorld(wx, w.y, 0, width, height);
  const scale = Math.max(0.75, Math.min(1.15, pTom.roadHalfW / 145));

  // Dải lụa Zoomies nằm SAU lưng / dưới chân Tôm
  drawZoomiesSilkTrail(ctx, w, width, height, now);

  // Bóng đổ trên mặt sàn thu nhỏ theo độ cao nhảy tương đối (w.y - floorY)
  const relH = Math.max(0, w.y - floorY);
  const shadowShrink = Math.max(0.38, 1 - relH * 0.26);
  ctx.save();
  ctx.fillStyle = 'rgba(42, 30, 22, 0.28)';
  ctx.beginPath();
  ctx.ellipse(pGround.x, pGround.y + 2, 24 * scale * shadowShrink, 8.5 * scale * shadowShrink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Nhấp nháy nhẹ khi đang bất tử sau hồi sinh
  if (w.invulnTimer > 0 && Math.floor(now / 70) % 2 === 0) return;

  ctx.save();
  ctx.translate(pTom.x, pTom.y);
  ctx.scale(scale, scale);

  // Nghiêng nhẹ khi rẽ làn hoặc trượt dầu
  const tilt = (w.lane - w.laneFloat) * 0.24 + (w.slipTimer > 0 ? Math.sin(now * 0.04) * 0.22 : 0);
  ctx.rotate(tilt);

  // Ván Trượt 2D sắc nét dưới chân khi kích hoạt
  if (w.boardTimer > 0) {
    const board = getBoardById(w.equippedBoard);
    // Tia sáng gầm ván
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Thân ván trượt nghiêng 2.5D
    drawRoundedRect(ctx, -26, -7, 52, 11, 5.5, board.color, INK, 2.4);
    drawRoundedRect(ctx, -18, -5, 36, 5, 2.5, board.accent, null, 0);
    // 2 bánh xe nhỏ
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-14, 5, 3.5, 0, Math.PI * 2);
    ctx.arc(14, 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(0, -8);
  }

  // Balo Phản Lực khi đang bay
  if (w.jetpackTimer > 0) {
    drawRoundedRect(ctx, -17, -44, 11, 20, 4, '#3B82F6', INK, 2.2);
    drawRoundedRect(ctx, 6, -44, 11, 20, 4, '#3B82F6', INK, 2.2);
    ctx.fillStyle = '#F97316';
    const flameH = 14 + Math.sin(now * 0.04) * 5;
    ctx.beginPath();
    ctx.moveTo(-14, -24);
    ctx.lineTo(-11.5, -24 + flameH);
    ctx.lineTo(-9, -24);
    ctx.moveTo(9, -24);
    ctx.lineTo(11.5, -24 + flameH);
    ctx.lineTo(14, -24);
    ctx.fill();
  }

  if (w.rollTimer > 0) {
    // TRẠNG THÁI LĂN / TRƯỢT GẦM: Cuộn tròn + vòng xoáy gió trắng nhẹ
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.78)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -16, 23, now * 0.02, now * 0.02 + Math.PI * 1.3);
    ctx.stroke();

    ctx.rotate(now * 0.022);
    ctx.beginPath();
    ctx.arc(0, -16, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Đốm cam tam thể
    ctx.beginPath();
    ctx.arc(-6, -20, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#FF9B71';
    ctx.fill();
    ctx.restore();
    return;
  }

  // TRẠNG THÁI CHẠY / NHẢY: Mèo Tam Thể Mochi Back-3/4 cực dễ thương!
  const runPhase = now * 0.021;
  const legL = w.y > 0.15 ? 4 : Math.sin(runPhase) * 9;
  const legR = w.y > 0.15 ? -4 : -Math.sin(runPhase) * 9;
  const bodyBob = w.y > 0.15 ? -3 : Math.abs(Math.sin(runPhase)) * 4;
  const stretchY = w.y > 0.2 ? 1.07 : 1;

  ctx.translate(0, -bodyBob);
  ctx.scale(1, stretchY);

  // 1) Đuôi mèo cong vẫy sang 2 bên
  const tailWag = Math.sin(now * 0.014) * 11;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(tailWag * 0.8, -28, tailWag * 1.35, -39);
  ctx.stroke();
  ctx.strokeStyle = '#FF9B71';
  ctx.lineWidth = 4.8;
  ctx.stroke();

  // 2) 2 Chân sau chạy guồng luân phiên
  drawRoundedRect(ctx, -13, -15 + legL * 0.5, 10, 15, 5, '#FFFDF9', INK, 2.4);
  drawRoundedRect(ctx, 3, -15 + legR * 0.5, 10, 15, 5, '#FFFDF9', INK, 2.4);

  // 3) Thân mèo bo tròn + mảng lông tam thể cam-nâu trên lưng
  drawRoundedRect(ctx, -16, -42, 32, 30, 14, '#FFFDF9', INK, 2.6);
  ctx.fillStyle = '#FF9B71';
  ctx.beginPath();
  ctx.ellipse(-6, -32, 7.5, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8B5E3C';
  ctx.beginPath();
  ctx.ellipse(8, -26, 6, 4.5, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // 4) Khăn quàng cổ đỏ có 2 dải bay nhẹ phía sau
  const scarfFlutter = Math.sin(now * 0.025) * 4;
  drawRoundedRect(ctx, -15, -44, 30, 7, 3.5, '#EF4444', INK, 2.1);
  ctx.fillStyle = '#EF4444';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -39);
  ctx.lineTo(13 + scarfFlutter, -28);
  ctx.lineTo(6 + scarfFlutter, -25);
  ctx.lineTo(0, -37);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5) Đầu mèo tròn + 2 tai vểnh nhọn (lòng tai hồng)
  const earTuck = w.y > 0.25 ? 2 : 0;
  // Tai trái
  ctx.beginPath();
  ctx.moveTo(-15, -56);
  ctx.lineTo(-19, -73 + earTuck);
  ctx.lineTo(-5, -64);
  ctx.closePath();
  ctx.fillStyle = '#FF9B71';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -59);
  ctx.lineTo(-16.5, -68 + earTuck);
  ctx.lineTo(-8.5, -63);
  ctx.closePath();
  ctx.fillStyle = '#FBCFE8';
  ctx.fill();

  // Tai phải
  ctx.beginPath();
  ctx.moveTo(15, -56);
  ctx.lineTo(19, -73 + earTuck);
  ctx.lineTo(5, -64);
  ctx.closePath();
  ctx.fillStyle = '#8B5E3C';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -59);
  ctx.lineTo(16.5, -68 + earTuck);
  ctx.lineTo(8.5, -63);
  ctx.closePath();
  ctx.fillStyle = '#FBCFE8';
  ctx.fill();

  // Đầu tròn nhìn từ phía sau
  ctx.beginPath();
  ctx.arc(0, -54, 18.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Mảng tam thể sau gáy đặc trưng
  ctx.beginPath();
  ctx.arc(-8, -59, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FF9B71';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(9, -56, 5.2, 0, Math.PI * 2);
  ctx.fillStyle = '#8B5E3C';
  ctx.fill();

  // Vòng sáng Nam Châm nếu đang bật
  if (w.magnetTimer > 0 || (w.boardTimer > 0 && getBoardById(w.equippedBoard).fullMagnet)) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.52)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -34, 34 + Math.sin(now * 0.015) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

// =========================================================================
// 7. BÓNG MA ĐỐI TÁC & BOSS TRỘM GẤU TRÚC
// =========================================================================
function drawPartnerGhost2D(ctx, w, width, height) {
  if (!w.partnerGhost.active) return;
  const relZ = (w.partnerGhost.distance - w.distance) / 65;
  if (relZ < -0.05 || relZ > 1.2) return;
  const p = projectWorld(laneToWorldX(w.partnerGhost.laneFloat), 0, relZ, width, height);
  const s = Math.max(0.22, p.scale);

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);
  drawRoundedRect(ctx, -16, -42, 32, 30, 13, '#F472B6', '#EC4899', 2.4);
  ctx.beginPath();
  ctx.arc(0, -52, 16, 0, Math.PI * 2);
  ctx.fillStyle = '#FBCFE8';
  ctx.fill();
  ctx.strokeStyle = '#EC4899';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.globalAlpha = 0.92;
  drawRoundedRect(ctx, -38, -86, 76, 18, 9, '#FFFDF9', '#EC4899', 1.8);
  ctx.fillStyle = '#9D174D';
  ctx.font = '900 10px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(w.partnerGhost.name || 'Đối Tác', 0, -77);
  ctx.restore();
}

function drawBossRaccoon2D(ctx, w, width, height, now) {
  if (!w.boss.active) return;
  const p = projectWorld(laneToWorldX(w.boss.laneFloat), 0, 0.44, width, height);
  const s = Math.max(0.45, p.scale * 1.45);
  const flash = w.boss.hitFlash > 0 && Math.sin(now * 0.06) > 0;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);
  drawRoundedRect(ctx, -28, -26, 56, 20, 8, flash ? '#FFFDF9' : '#334155', INK, 2.5);
  drawRoundedRect(ctx, -10, -13, 20, 13, 5, '#0F172A', INK, 2);
  drawRoundedRect(ctx, -22, -60, 44, 36, 14, flash ? '#FCA5A5' : '#64748B', INK, 2.5);
  ctx.beginPath();
  ctx.arc(0, -70, 20, 0, Math.PI * 2);
  ctx.fillStyle = flash ? '#FEE2E2' : '#94A3B8';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  drawRoundedRect(ctx, -16, -76, 32, 11, 5, '#1E293B', INK, 1.5);
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(-6, -70.5, 2.5, 0, Math.PI * 2);
  ctx.arc(6, -70.5, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (w.boss.projectile.active) {
    const pr = w.boss.projectile;
    const t = pr.t;
    const curLane = pr.startLane + (w.boss.laneFloat - pr.startLane) * t;
    const curZ = 0.04 + 0.40 * t;
    const curY = Math.sin(t * Math.PI) * 2.1;
    const pp = projectWorld(laneToWorldX(curLane), curY, curZ, width, height);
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

// =========================================================================
// 8. RENDER FRAME CHÍNH 60FPS ZERO-GC
// =========================================================================
export function renderRunnerFrame(ctx, w, width, height, now) {
  const zone = RUNNER_ZONES[w.zoneIdx] || RUNNER_ZONES[0];
  const horizonY = height * HORIZON_Y_RATIO;

  ctx.save();
  if (w.shakeTime > 0) {
    const mag = w.shakeIntensity * (w.shakeTime / 0.16);
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  // 1. Bầu trời gradient + Đường chân trời thành phố 2 lớp
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, zone.skyTop);
  skyGrad.addColorStop(0.6, zone.skyMid);
  skyGrad.addColorStop(1, zone.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, horizonY + 4);

  drawCitySkyline(ctx, zone, width, height, now);

  // 2. Mặt đường 3 làn + Bó vỉa 2 màu + Vỉa hè lát gạch chuẩn 1/z
  drawRoadAndSidewalks(ctx, w, zone, width, height);

  // 3. Đèn pha cảnh báo Tàu Điện ngược chiều
  for (let i = 0; i < w.obstacles.length; i++) {
    const ob = w.obstacles[i];
    if (!ob.active || !ob.isTrain || ob.z <= 0.6) continue;
    const wx = laneToWorldX(ob.lane);
    const pNear = projectWorld(wx, 0, 0.02, width, height);
    const pFar = projectWorld(wx, 0, 1.1, width, height);
    const pulse = 0.22 + Math.sin(now * 0.025) * 0.14;
    ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
    ctx.lineWidth = Math.max(12, pNear.roadHalfW * 0.42);
    ctx.beginPath();
    ctx.moveTo(pFar.x, pFar.y);
    ctx.lineTo(pNear.x, pNear.y);
    ctx.stroke();
  }

  // 4. Nhà phố & Cây xanh 2 bên lề (sắp xếp xa -> gần bằng z, 0% lấn đường!)
  // Vì mảng scenery nhỏ (16 phần tử), duyệt 2 lượt không tạo mảng mới (Zero-GC)
  for (let pass = 0; pass < 2; pass++) {
    const zMin = pass === 0 ? 0.45 : -0.06;
    const zMax = pass === 0 ? 1.25 : 0.45;
    for (let i = 0; i < w.scenery.length; i++) {
      const sc = w.scenery[i];
      if (sc.z >= zMin && sc.z < zMax) {
        drawScenerySideItem(ctx, sc, w.zoneIdx, width, height);
      }
    }
  }

  // 5. Cổng Vòm Chuyển Cảnh 2D
  if (w.biomeGate.active) {
    const gL = projectWorld(-1.05, 0, w.biomeGate.z, width, height);
    const gR = projectWorld(1.05, 0, w.biomeGate.z, width, height);
    const gs = gL.scale;
    const gateH = gL.roadHalfW * 1.15;
    ctx.save();
    drawRoundedRect(ctx, gL.x - 10 * gs, gL.y - gateH, 16 * gs, gateH, 4 * gs, zone.gateColor, INK, Math.max(1, 2.5 * gs));
    drawRoundedRect(ctx, gR.x - 6 * gs, gR.y - gateH, 16 * gs, gateH, 4 * gs, zone.gateColor, INK, Math.max(1, 2.5 * gs));
    drawRoundedRect(ctx, gL.x - 12 * gs, gL.y - gateH - 18 * gs, (gR.x - gL.x) + 24 * gs, 28 * gs, 8 * gs, '#FFFDF9', INK, Math.max(1, 2.5 * gs));
    ctx.fillStyle = INK;
    ctx.font = `900 ${Math.max(9, Math.round(15 * gs))}px Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(w.biomeGate.label || zone.name, (gL.x + gR.x) * 0.5, gL.y - gateH - 4 * gs);
    ctx.restore();
  }

  // 6. Cổng Băng Rôn Kỷ Lục Đối Tác 2D
  if (w.partnerRibbon.active && !w.partnerRibbon.passed) {
    const rz = (w.partnerRibbon.distance - w.distance) / 65;
    if (rz > -0.04 && rz < 1.15) {
      const rL = projectWorld(-1.02, 0, rz, width, height);
      const rR = projectWorld(1.02, 0, rz, width, height);
      const rs = rL.scale;
      const rh = rL.roadHalfW * 0.72;
      ctx.save();
      drawRoundedRect(ctx, rL.x - 6 * rs, rL.y - rh, 10 * rs, rh, 3 * rs, '#EC4899', INK, Math.max(1, 2 * rs));
      drawRoundedRect(ctx, rR.x - 4 * rs, rR.y - rh, 10 * rs, rh, 3 * rs, '#EC4899', INK, Math.max(1, 2 * rs));
      drawRoundedRect(ctx, rL.x, rL.y - rh, rR.x - rL.x, 22 * rs, 6 * rs, '#FCE7F3', '#EC4899', Math.max(1, 2 * rs));
      ctx.fillStyle = '#9D174D';
      ctx.font = `900 ${Math.max(8, Math.round(13 * rs))}px Nunito, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🏁 ${w.partnerRibbon.name} • ${w.partnerRibbon.distance}m`, (rL.x + rR.x) * 0.5, rL.y - rh + 11 * rs);
      ctx.restore();
    }
  }

  // 7. PAINTER'S ALGORITHM CHUẨN:
  // Bước 7A: Vẽ toàn bộ vật cản & vật phẩm phía xa hơn Tôm (từ xa -> gần)
  const zBands = [
    [0.72, 1.5],
    [0.32, 0.72],
    [0.01, 0.32]
  ];
  for (let b = 0; b < zBands.length; b++) {
    const [zLo, zHi] = zBands[b];
    for (let i = 0; i < w.obstacles.length; i++) {
      const ob = w.obstacles[i];
      if (!ob.active) continue;
      const frontEdge = ob.hasRamp ? ob.z - (ob.rampLen || 0.14) : ob.z;
      if (frontEdge >= zLo && frontEdge < zHi) drawObstacle2D(ctx, ob, width, height, now);
    }
    for (let i = 0; i < w.items.length; i++) {
      const it = w.items[i];
      if (it.active && !it.collected && it.z >= zLo && it.z < zHi) drawCollectible2D(ctx, it, width, height, now);
    }
  }

  // Bước 7B: Vẽ TRƯỚC mọi xe/dốc đang nằm dưới chân Tôm (đang leo dốc hoặc đứng trên nóc xe) để Tôm luôn nổi TRÊN!
  for (let i = 0; i < w.obstacles.length; i++) {
    const ob = w.obstacles[i];
    if (!ob.active) continue;
    const frontEdge = ob.hasRamp ? ob.z - (ob.rampLen || 0.14) : ob.z;
    if (frontEdge < 0.01) {
      const isUnderPlayer =
        ob.kind === 'tall_truck' &&
        Math.abs(w.laneFloat - ob.laneFloat) < 0.55 &&
        ob.z + ob.lengthZ >= -0.05 &&
        (w.y >= (w.groundY || 0) - 0.12 || ob.hasRamp);
      if (isUnderPlayer) {
        drawObstacle2D(ctx, ob, width, height, now);
      }
    }
  }

  // 8. Boss Trộm Gấu Trúc & Bóng Ma Đối Tác
  drawBossRaccoon2D(ctx, w, width, height, now);
  drawPartnerGhost2D(ctx, w, width, height);

  // 9. Nhân vật Mèo Tôm Back-3/4 (luôn nổi TRÊN dốc vàng & nóc xe!)
  drawPlayerTom2D(ctx, w, width, height, now);

  // 10. Vật cản ở làn bên cạnh đã lướt qua gần sát camera hơn Tôm (không phải xe Tôm đang đứng lên)
  for (let i = 0; i < w.obstacles.length; i++) {
    const ob = w.obstacles[i];
    if (!ob.active) continue;
    const frontEdge = ob.hasRamp ? ob.z - (ob.rampLen || 0.14) : ob.z;
    if (frontEdge < 0.01) {
      const isUnderPlayer =
        ob.kind === 'tall_truck' &&
        Math.abs(w.laneFloat - ob.laneFloat) < 0.55 &&
        ob.z + ob.lengthZ >= -0.05 &&
        (w.y >= (w.groundY || 0) - 0.12 || ob.hasRamp);
      if (!isUnderPlayer) {
        drawObstacle2D(ctx, ob, width, height, now);
      }
    }
  }
  for (let i = 0; i < w.items.length; i++) {
    const it = w.items[i];
    if (it.active && !it.collected && it.z < 0.01) drawCollectible2D(ctx, it, width, height, now);
  }

  // 11. Bom khói Boss che 1 làn
  if (w.smokeLaneTimer > 0 && w.smokeLane >= 0) {
    const sp = projectWorld(laneToWorldX(w.smokeLane), 0.5, 0.2, width, height);
    ctx.save();
    ctx.globalAlpha = Math.min(0.82, w.smokeLaneTimer * 0.65);
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.arc(sp.x - 18, sp.y, 40, 0, Math.PI * 2);
    ctx.arc(sp.x + 20, sp.y - 8, 44, 0, Math.PI * 2);
    ctx.arc(sp.x, sp.y + 16, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 12. Cảnh báo Gió Bão Ngang (Zone 4)
  if (w.windWarnTimer > 0) {
    ctx.save();
    drawRoundedRect(ctx, width * 0.5 - 92, height * 0.25, 184, 28, 14, '#E0F2FE', '#0284C7', 2);
    ctx.fillStyle = '#0369A1';
    ctx.font = '900 12px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      w.windDir < 0 ? '«« GIÓ BÃO ĐẨY TRÁI! ««' : '»» GIÓ BÃO ĐẨY PHẢI! »»',
      width * 0.5,
      height * 0.25 + 14
    );
    ctx.restore();
  }

  // 13. Sóng Xung Kích 2D
  if (w.shockwaveTimer > 0) {
    const prog = 1 - w.shockwaveTimer / 0.45;
    const pp = projectWorld(laneToWorldX(w.laneFloat), 0.2, 0, width, height);
    ctx.save();
    ctx.strokeStyle = `rgba(56, 189, 248, ${1 - prog})`;
    ctx.lineWidth = 8 * (1 - prog);
    ctx.beginPath();
    ctx.arc(pp.x, pp.y - 20, 28 + prog * 210, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 14. Hạt bụi / sao / pháo giấy (Pooled)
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

  // 15. Chữ nổi (giới hạn sạch, không chồng đè)
  for (let i = 0; i < w.floaters.length; i++) {
    const fl = w.floaters[i];
    if (!fl.active) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
    ctx.font = '900 14px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.strokeText(fl.text, fl.x, fl.y);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
    ctx.restore();
  }

  ctx.restore();
}
