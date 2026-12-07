// Đồ Họa 2D Vector Isometric Màn 2 (loc_1): Quảng Trường Tuscany — Trattoria Ý (Ban Ngày Nắng Ấm Địa Trung Hải)
// Bake tĩnh 100% lên cùng OffscreenCanvas (<= 2800px) tái sử dụng toàn bộ hàm khối/đổ bóng/AO từ sushiArtUtils.js
import {
  WORLD_W,
  WORLD_H,
  SUSHI_TABLES,
  SUSHI_SPOTS,
  getExpansionConfig,
  getNextExpansionCost,
  isoToScreen,
  formatCurrency
} from './sushiConfig';
import { FARM_AREA, COLD_STORAGE_SPOT } from './sushiFarmConfig';
import { ITALY_FARM_PLOTS } from './sushiItalyConfig';
import {
  KAITEN_AREA,
  KAITEN_SEATS,
  HOT_KITCHEN_AREA,
  GARDEN_VIP_TABLES
} from './sushiPhase3Config';
import { TAKEAWAY_AREA, DELIVERY_DOCK } from './sushiBusinessConfig';
import { OLD_TOWN_AREAS } from './sushiOldTownConfig';
import {
  ART_INK,
  HIGHLIGHT_CREAM,
  shadeHex,
  drawContactShadow,
  drawWallAO,
  drawIsoBoxShaded,
  drawStonePath
} from './sushiArtUtils';

const INK = ART_INK;

function drawIsoQuad(ctx, gx0, gy0, gx1, gy1, fill, stroke = null, lw = 1) {
  const p0 = isoToScreen(gx0, gy0);
  const p1 = isoToScreen(gx1, gy0);
  const p2 = isoToScreen(gx1, gy1);
  const p3 = isoToScreen(gx0, gy1);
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
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawIsoBox(ctx, gx0, gy0, gx1, gy1, h, topFill, leftFill, rightFill, stroke = INK, lw = 1.5) {
  drawIsoBoxShaded(ctx, isoToScreen, gx0, gy0, gx1, gy1, h, topFill, leftFill, rightFill, stroke, lw);
}

// Vẽ Mái Ngói Ống Đất Nung Terracotta (Địa Trung Hải) có gân ngói cong rõ nét
function drawTerracottaRoof(ctx, gx0, gy0, gx1, gy1, baseH, peakH, mainColor = '#C2410C', trimColor = '#9A3412') {
  const p0 = isoToScreen(gx0, gy0);
  const p1 = isoToScreen(gx1, gy0);
  const p2 = isoToScreen(gx1, gy1);
  const p3 = isoToScreen(gx0, gy1);
  const mx = (p0.x + p1.x + p2.x + p3.x) * 0.25;
  const my = (p0.y + p1.y + p2.y + p3.y) * 0.25 - baseH - peakH;

  // 4 mặt mái vát dốc
  const faces = [
    { pts: [p0, p1], fill: shadeHex(mainColor, 0.14) },
    { pts: [p1, p2], fill: shadeHex(mainColor, -0.08) },
    { pts: [p2, p3], fill: shadeHex(mainColor, -0.18) },
    { pts: [p3, p0], fill: mainColor }
  ];
  faces.forEach((f) => {
    ctx.beginPath();
    ctx.moveTo(f.pts[0].x, f.pts[0].y - baseH);
    ctx.lineTo(f.pts[1].x, f.pts[1].y - baseH);
    ctx.lineTo(mx, my);
    ctx.closePath();
    ctx.fillStyle = f.fill;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  // Gân ngói ống dọc mái tạo chất liệu đất nung Địa Trung Hải
  ctx.strokeStyle = 'rgba(255, 245, 230, 0.24)';
  ctx.lineWidth = 1.2;
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const ax = p3.x + (p2.x - p3.x) * t;
    const ay = p3.y + (p2.y - p3.y) * t - baseH;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(mx, my);
    ctx.stroke();
    const bx = p1.x + (p2.x - p1.x) * t;
    const by = p1.y + (p2.y - p1.y) * t - baseH;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(mx, my);
    ctx.stroke();
  }

  // Nóc mái đất nung đậm
  ctx.fillStyle = trimColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// =========================================================================
// 1. THIÊN NHIÊN ĐỊA TRUNG HẢI: CÂY BÁCH Ý (CYPRESS), CÂY Ô-LIU, OẢI HƯƠNG & HƯỚNG DƯƠNG
// =========================================================================
function drawCypressTree(ctx, gx, gy, scale = 1.0) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(scale, scale);

  // Bóng đổ dài ấm nắng Tuscany
  ctx.fillStyle = 'rgba(74, 53, 37, 0.22)';
  ctx.beginPath();
  ctx.ellipse(16, 4, 24, 9, -0.18, 0, Math.PI * 2);
  ctx.fill();

  // Thân gỗ nâu mảnh
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-3.5, -14, 7, 16);
  ctx.strokeRect(-3.5, -14, 7, 16);

  // Tán Bách Ý cao nhọn nhiều tầng xanh thẫm -> xanh lá sáng bên Tây-Bắc
  const tiers = [
    { y: -22, rx: 14, ry: 22, c: '#14532D' },
    { y: -42, rx: 12, ry: 22, c: '#166534' },
    { y: -62, rx: 9.5, ry: 20, c: '#15803D' },
    { y: -79, rx: 6, ry: 15, c: '#22C55E' }
  ];
  tiers.forEach((t) => {
    ctx.fillStyle = t.c;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, t.y, t.rx, t.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  // Highlight nắng sáng bên trái tán
  ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
  ctx.beginPath();
  ctx.ellipse(-4, -56, 4.5, 22, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOliveTree(ctx, gx, gy, scale = 1.0) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(scale, scale);
  drawContactShadow(ctx, 2, 4, 34, 15);

  // Thân cây ô-liu xoắn cổ thụ
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-5, -20, 2, -40);
  ctx.stroke();
  ctx.strokeStyle = '#8B6F52';
  ctx.lineWidth = 8.5;
  ctx.stroke();

  // Tán ô-liu xanh bạc Địa Trung Hải
  const blobs = [
    { x: -16, y: -42, r: 16, c: '#4D7C5D' },
    { x: 16, y: -40, r: 15, c: '#4D7C5D' },
    { x: 0, y: -52, r: 20, c: '#6B9E78' },
    { x: -10, y: -54, r: 14, c: '#86B891' },
    { x: 10, y: -48, r: 13, c: '#A3CCA8' }
  ];
  blobs.forEach((b) => {
    ctx.fillStyle = b.c;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  // Quả ô-liu nhỏ li ti
  ctx.fillStyle = '#365314';
  [[-12, -48], [6, -54], [14, -44], [-4, -42]].forEach(([ox, oy]) => {
    ctx.beginPath();
    ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawLavenderBed(ctx, gx, gy, isSunflower = false) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  // Bồn đá vôi thấp
  ctx.fillStyle = '#D6D3D1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#78563B';
  ctx.beginPath();
  ctx.ellipse(0, -1, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Khóm hoa Oải Hương tím hoặc Hướng Dương vàng
  for (let i = -2; i <= 2; i++) {
    const fx = i * 6;
    const fy = -6 - (Math.abs(i) % 2) * 3;
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx, 0);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    if (isSunflower) {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(fx, fy - 2, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.arc(fx, fy - 2, 2.0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = i % 2 === 0 ? '#7C3AED' : '#A78BFA';
      ctx.beginPath();
      ctx.ellipse(fx, fy - 3, 2.6, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawEuropeanLamp(ctx, gx, gy) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  drawContactShadow(ctx, 0, 2, 10, 4.5);
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -40);
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-5.5, -52, 11, 12, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(-7, -52);
  ctx.lineTo(0, -58);
  ctx.lineTo(7, -52);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Nhà phố gạch nung Tuscany cửa chớp xanh lá đặt rìa bản đồ
function drawTuscanyVilla(ctx, gx0, gy0, gx1, gy1, wallColor = '#FDE6C4') {
  drawIsoBox(ctx, gx0, gy0, gx1, gy1, 56, wallColor, shadeHex(wallColor, -0.06), shadeHex(wallColor, -0.14), INK, 1.6);
  drawTerracottaRoof(ctx, gx0 - 0.15, gy0 - 0.15, gx1 + 0.15, gy1 + 0.15, 56, 26, '#C2410C', '#9A3412');
  // Cửa sổ chớp xanh lá Địa Trung Hải
  const wP = isoToScreen((gx0 + gx1) * 0.5, gy1);
  ctx.save();
  ctx.fillStyle = '#15803D';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(wP.x - 10, wP.y - 36, 8, 14);
  ctx.strokeRect(wP.x - 10, wP.y - 36, 8, 14);
  ctx.fillRect(wP.x + 2, wP.y - 36, 8, 14);
  ctx.strokeRect(wP.x + 2, wP.y - 36, 8, 14);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(wP.x - 2, wP.y - 36, 4, 14);
  ctx.restore();
}

// =========================================================================
// 2. QUẢNG TRƯỜNG ĐÁ CUỘI (COBBLESTONE PIAZZA), BÃI XE FIAT 500 & BẾN VESPA
// =========================================================================
function drawPiazzaAndParking(ctx, unlockedSlots = 3) {
  // Đại lộ lát đá cuội Tuscany chạy ngang phía Nam
  drawIsoQuad(ctx, -14.5, 13.4, 29.0, 20.4, '#8A7E72', INK, 1.6);
  // Vỉa hè đá kem Địa Trung Hải
  drawIsoQuad(ctx, -14.5, 11.2, 29.0, 13.5, '#F5E6D3', INK, 1.4);

  // Họa tiết đá cuội lát đều trên vỉa hè Piazza
  for (let gx = -13; gx <= 27; gx += 1.6) {
    drawIsoQuad(
      ctx,
      gx,
      11.4,
      gx + 1.35,
      13.25,
      Math.floor(gx) % 2 === 0 ? '#EFE0C9' : '#E5D0B5',
      'rgba(74, 53, 37, 0.16)',
      0.8
    );
  }

  // Vạch kẻ đường đại lộ Tuscany
  for (let gx = -12; gx <= 26; gx += 2.6) {
    drawIsoQuad(ctx, gx, 18.25, gx + 1.3, 18.55, '#FEF9C3');
  }

  // Bãi Đỗ Xe Fiat 500 cổ điển (Tây-Nam)
  drawIsoQuad(ctx, -10.8, 13.5, 2.8, 17.5, '#78716C', INK, 1.6);
  for (let i = 0; i < 16; i++) {
    const sl = SUSHI_SPOTS.parkingSlots[i];
    if (!sl) continue;
    const isOpen = i < unlockedSlots;
    drawIsoQuad(
      ctx,
      sl.gx - 0.72,
      sl.gy - 0.82,
      sl.gx + 0.72,
      sl.gy + 0.82,
      isOpen ? '#A8A29E' : '#57534E',
      isOpen ? '#FEF3C7' : 'rgba(255,255,255,0.2)',
      1.3
    );
    if (!isOpen) {
      const sp = isoToScreen(sl.gx, sl.gy);
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '800 9px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KHÓA', sp.x, sp.y + 3);
      ctx.restore();
    }
  }

  // Đài phun nước đá Piazza nhỏ bên quảng trường (Tây-Nam)
  const fp = isoToScreen(-10.5, 10.2);
  ctx.save();
  drawContactShadow(ctx, fp.x, fp.y + 4, 34, 15);
  ctx.fillStyle = '#D6D3D1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(fp.x, fp.y, 32, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.ellipse(fp.x, fp.y - 2, 25, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E7E5E4';
  ctx.fillRect(fp.x - 5, fp.y - 24, 10, 22);
  ctx.strokeRect(fp.x - 5, fp.y - 24, 10, 22);
  ctx.beginPath();
  ctx.ellipse(fp.x, fp.y - 24, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 3. NÔNG TRẠI TUSCANY (4 KHU KHAI THÁC Ý) & HẦM KHO LẠNH ĐỘC LẬP
// =========================================================================
function drawItalyFarmAndCellar(ctx, state) {
  // Sân đệm & lối đá nối Khu Vườn <-> Cửa Trệt Hầm Kho Lạnh (gx: 1.45)
  drawIsoQuad(ctx, FARM_AREA.x0 - 0.5, FARM_AREA.y0 - 0.5, FARM_AREA.x1 + 0.5, FARM_AREA.y1 + 0.4, '#C5D68A', '#78716C', 1.6);
  drawStonePath(ctx, isoToScreen, 1.0, -7.2, 1.9, -2.5, '#E7DDD0');
  drawStonePath(ctx, isoToScreen, -3.2, -7.35, 10.1, -6.65, '#E7DDD0');

  // Vẽ 4 Khu Khai Thác Đặc Trưng Nước Ý
  ITALY_FARM_PLOTS.forEach((p) => {
    const unlocked = Boolean(state?.farm?.plots?.[p.id]?.unlocked);
    const center = isoToScreen(p.gx, p.gy);
    if (!unlocked) {
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#A3B18A', INK, 1.5);
      ctx.save();
      ctx.fillStyle = 'rgba(74, 53, 37, 0.88)';
      ctx.beginPath();
      ctx.roundRect(center.x - 46, center.y - 16, 92, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 10px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.short, center.x, center.y - 3);
      ctx.fillStyle = '#FFFDF9';
      ctx.fillText(`Mở ${formatCurrency(p.unlockCost, 1)}`, center.x, center.y + 10);
      ctx.restore();
      return;
    }

    if (p.id === 'wheat_field') {
      // Cánh Đồng Lúa Mì Vàng Rực (4 thửa đất màu mỡ)
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#A16207', INK, 1.6);
      for (let r = 0; r < 4; r++) {
        const gy = p.y0 + 0.5 + r * 1.0;
        drawIsoQuad(ctx, p.x0 + 0.3, gy, p.x1 - 0.3, gy + 0.62, r % 2 === 0 ? '#EAB308' : '#FACC15', '#854D0E', 1.0);
      }
    } else if (p.id === 'tomato_garden') {
      // Vườn Cà Chua Đỏ San Marzano (6 luống giàn tre)
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#78563B', INK, 1.6);
      for (let r = 0; r < 4; r++) {
        const gy = p.y0 + 0.55 + r * 1.0;
        drawIsoQuad(ctx, p.x0 + 0.35, gy, p.x1 - 0.35, gy + 0.55, '#15803D', '#14532D', 1.0);
        for (let c = 0; c < 4; c++) {
          const tp = isoToScreen(p.x0 + 0.9 + c * 1.25, gy + 0.25);
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(tp.x, tp.y - 4, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (p.id === 'cheese_farm') {
      // Trang Trại Phô Mai Mozzarella (nhà gỗ mái đất nung + kệ ủ bánh phô mai vàng + cừu trắng mini)
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#86EFAC', INK, 1.6);
      drawIsoBox(ctx, p.x0 + 0.4, p.y0 + 0.4, p.x0 + 2.3, p.y0 + 2.1, 24, '#FEF3C7', '#FDE68A', '#D97706', INK, 1.4);
      drawTerracottaRoof(ctx, p.x0 + 0.3, p.y0 + 0.3, p.x0 + 2.4, p.y0 + 2.2, 24, 12, '#C2410C', '#9A3412');
      // 3 Bánh phô mai tròn vàng ủ trên kệ gỗ
      [0, 1, 2].forEach((k) => {
        const cp = isoToScreen(p.x1 - 0.85, p.y0 + 0.9 + k * 0.9);
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cp.x, cp.y - 3, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Chú cừu trắng Tuscany mini trên thảm cỏ
      const sp = isoToScreen(p.gx - 0.4, p.y1 - 0.9);
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y - 5, 8, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4A3525';
      ctx.beginPath();
      ctx.arc(sp.x + 7, sp.y - 7, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Vườn Ô-liu & Nấm Truffle
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#4D7C5D', INK, 1.6);
      drawOliveTree(ctx, p.x0 + 1.1, p.y0 + 1.6, 0.52);
      drawOliveTree(ctx, p.x1 - 1.0, p.y1 - 1.2, 0.52);
      // Hốc nấm Truffle nâu tím
      for (let k = 0; k < 4; k++) {
        const tp = isoToScreen(p.x0 + 0.9 + k * 0.7, p.y1 - 0.85);
        ctx.fillStyle = '#6D28D9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y - 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Nhãn nhỏ tên phân khu vườn
    const lp = isoToScreen(p.gx, p.y1 - 0.25);
    ctx.save();
    ctx.fillStyle = 'rgba(74, 53, 37, 0.84)';
    ctx.beginPath();
    ctx.roundRect(lp.x - 42, lp.y - 8, 84, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#FEF9C3';
    ctx.font = '800 9.5px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.short, lp.x, lp.y + 3);
    ctx.restore();
  });

  // Tòa Nhà Hầm Kho Lạnh Ý Độc Lập (kiến trúc tường đá vòm cổ điển + mái đất nung + 2 cục lạnh)
  const cs = COLD_STORAGE_SPOT;
  drawIsoQuad(ctx, cs.x0 - 0.6, cs.y0 - 0.4, cs.x1 + 0.6, cs.y1 + 0.6, '#D6C7B2', INK, 1.4);
  drawIsoBox(ctx, cs.x0, cs.y0, cs.x1, cs.y1, 44, '#E7DDD0', '#D6C7B2', '#B8A894', INK, 1.8);
  drawTerracottaRoof(ctx, cs.x0 - 0.12, cs.y0 - 0.12, cs.x1 + 0.12, cs.y1 + 0.12, 44, 22, '#B45309', '#78350F');
  // Cửa vòm đá Hầm Kho Lạnh
  const cp = isoToScreen(cs.gx, cs.gy);
  ctx.save();
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cp.x - 24, cp.y - 26, 48, 28, [12, 12, 2, 2]);
  ctx.fill();
  ctx.stroke();
  // Biển Bông Tuyết xanh dương & nhãn HẦM KHO Ý
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.roundRect(cp.x - 36, cp.y - 68, 72, 16, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFDF9';
  ctx.font = '900 9.5px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`❄ HẦM KHO Lv.${state?.coldStorage?.storageLv || 1}`, cp.x, cp.y - 57);
  ctx.restore();

  // 2 Cục làm lạnh gắn tường phải Hầm Kho
  (cs.acUnits || []).forEach((ac) => {
    const ap = isoToScreen(ac.gx, ac.gy);
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.fillRect(ap.x - 4, ap.y - 24, 15, 14);
    ctx.strokeRect(ap.x - 4, ap.y - 24, 15, 14);
  });
}

// =========================================================================
// 4. NHÀ HÀNG TRATTORIA TRUNG TÂM (4 CẤP MỞ RỘNG • LÒ PIZZA CỦI ĐÁ • 16 BÀN KHĂN CARO ĐỎ-TRẮNG)
// =========================================================================
function drawTrattoriaMain(ctx, state) {
  const expLv = state?.expansionLv || 1;
  const cfg = getExpansionConfig(expLv);
  const hallMaxX = cfg.hallMaxX;

  // Nền sân gạch lát đất nung ấm (Terracotta Floor)
  drawIsoQuad(ctx, 0.0, 0.0, hallMaxX, 11.2, '#F3D9B5', INK, 2.0);
  // Lát gạch vuông đất nung
  for (let gx = 0; gx < hallMaxX; gx += 1.2) {
    for (let gy = 2.4; gy < 11.0; gy += 1.2) {
      drawIsoQuad(
        ctx,
        gx,
        gy,
        Math.min(hallMaxX, gx + 1.2),
        Math.min(11.0, gy + 1.2),
        (Math.floor(gx) + Math.floor(gy)) % 2 === 0 ? '#EED0A7' : '#F6DFBE',
        'rgba(154, 52, 18, 0.14)',
        0.7
      );
    }
  }

  // Khu Bếp Chính — Sàn đá cẩm thạch trắng kem
  drawIsoQuad(ctx, 0.1, 0.1, hallMaxX - 0.1, 2.5, '#F5F5F4', '#78716C', 1.4);

  // Tường hậu & tường trái vữa kem nắng Tuscany có vòm gạch đỏ
  drawIsoBox(ctx, 0.0, -0.35, hallMaxX, 0.05, 42, '#FEF3C7', '#FDE6C4', '#E5C69B', INK, 1.8);
  drawIsoBox(ctx, -0.35, 0.0, 0.05, 11.2, 42, '#FEF3C7', '#FDE6C4', '#E5C69B', INK, 1.8);
  const ao0 = isoToScreen(0.05, 0.05);
  const ao1 = isoToScreen(hallMaxX - 0.05, 0.05);
  drawWallAO(ctx, ao0.x, ao0.y, ao1.x, ao1.y, -0.6, 0.8, 10, 0.22);

  // LÒ NƯỚNG PIZZA CỦI ĐÁ (FORNO A LEGNA) — Khối vòm gạch đỏ rực ở giữa bếp
  const ovenP = isoToScreen(5.8, 0.65);
  ctx.save();
  drawContactShadow(ctx, ovenP.x, ovenP.y + 4, 34, 14);
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(ovenP.x, ovenP.y - 12, 26, Math.PI, 0);
  ctx.lineTo(ovenP.x + 26, ovenP.y + 4);
  ctx.lineTo(ovenP.x - 26, ovenP.y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Ống khói gạch
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(ovenP.x - 6, ovenP.y - 52, 12, 18);
  ctx.strokeRect(ovenP.x - 6, ovenP.y - 52, 12, 18);
  // Vòm cửa lò cháy lửa đỏ cam
  ctx.fillStyle = '#450A0A';
  ctx.beginPath();
  ctx.arc(ovenP.x, ovenP.y + 2, 13, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.arc(ovenP.x, ovenP.y + 2, 9, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(ovenP.x, ovenP.y + 2, 5, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Bàn đá cẩm thạch nhào bột & Quầy ra đồ Pizza
  drawIsoBox(ctx, 3.0, 1.85, 8.6, 2.35, 16, '#FFFDF9', '#E7E5E4', '#D6D3D1', INK, 1.5);
  // Quầy Lễ Tân gỗ sồi + thực đơn Ý
  drawIsoBox(ctx, 1.4, 9.3, 2.8, 10.1, 18, '#B45309', '#92400E', '#78350F', INK, 1.5);

  // Mái hiên mặt tiền đất nung + Biển gỗ TRATTORIA MOCHI & Vòng lá nguyệt quế
  const signP = isoToScreen(3.9, 11.2);
  ctx.save();
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(signP.x - 66, signP.y - 46, 132, 24, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.font = '900 11px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TRATTORIA MOCHI', signP.x, signP.y - 30);
  ctx.restore();

  // LINE XẾP HÀNG RIÊNG (Trụ sắt rèn đen & dây nhung đỏ rượu vang bên trái cửa vào)
  const qStart = isoToScreen(3.15, 12.15);
  const qEnd = isoToScreen(-5.8, 12.15);
  ctx.save();
  ctx.strokeStyle = '#9F1239';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(qStart.x, qStart.y - 12);
  ctx.lineTo(qEnd.x, qEnd.y - 12);
  ctx.stroke();
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const sx = qStart.x + (qEnd.x - qStart.x) * t;
    const sy = qStart.y + (qEnd.y - qStart.y) * t;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(sx - 2, sy - 16, 4, 16);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(sx, sy - 16, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 16 BÀN ĂN KHĂN TRẢI BÀN KẺ CARO ĐỎ-TRẮNG Ý + LỌ DẦU Ô-LIU & NẾN NHỎ
  SUSHI_TABLES.forEach((t) => {
    const st = state?.tables?.[t.id];
    if ((t.reqExp || 1) > expLv) return;
    const p = isoToScreen(t.gx, t.gy);
    if (!st?.unlocked) {
      drawIsoQuad(ctx, t.gx - 0.65, t.gy - 0.55, t.gx + 0.65, t.gy + 0.55, 'rgba(180,83,9,0.12)', '#9A3412', 1.2);
      ctx.save();
      ctx.fillStyle = 'rgba(74, 53, 37, 0.85)';
      ctx.beginPath();
      ctx.roundRect(p.x - 34, p.y - 11, 68, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 9.5px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Mở ${formatCurrency(t.unlockCost, 1)}`, p.x, p.y + 3);
      ctx.restore();
      return;
    }

    // Ghế gỗ tựa lưng hai bên bàn
    drawIsoBox(ctx, t.gx - 0.72, t.gy - 0.2, t.gx - 0.42, t.gy + 0.25, 10, '#A16207', '#78350F', '#451A03', INK, 1.1);
    drawIsoBox(ctx, t.gx + 0.42, t.gy - 0.2, t.gx + 0.72, t.gy + 0.25, 10, '#A16207', '#78350F', '#451A03', INK, 1.1);

    // Mặt bàn khăn caro đỏ-trắng Ý
    const lv = st.level || 1;
    const clothBase = lv >= 30 ? '#FEF08A' : '#FFFDF9';
    drawIsoBox(ctx, t.gx - 0.52, t.gy - 0.45, t.gx + 0.52, t.gy + 0.45, 15, clothBase, '#DC2626', '#991B1B', INK, 1.4);
    // Ô caro đỏ đặc trưng Trattoria trên mặt bàn
    drawIsoQuad(ctx, t.gx - 0.45, t.gy - 0.38, t.gx, t.gy, '#EF4444');
    drawIsoQuad(ctx, t.gx, t.gy, t.gx + 0.45, t.gy + 0.38, '#EF4444');
    // Lọ dầu ô-liu & nến nhỏ
    ctx.fillStyle = '#15803D';
    ctx.fillRect(p.x - 8, p.y - 22, 3, 6);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(p.x + 6, p.y - 21, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Biển nâng cấp mở rộng mặt bằng (nếu chưa đạt Cấp 4)
  if (expLv < 4) {
    const nextCost = getNextExpansionCost(expLv, 1);
    const ep = isoToScreen(hallMaxX + 0.8, 5.5);
    ctx.save();
    ctx.fillStyle = 'rgba(21, 128, 61, 0.92)';
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(ep.x - 54, ep.y - 14, 108, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '900 9.5px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Mở Rộng Cấp ${expLv + 1}`, ep.x, ep.y - 2);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText(formatCurrency(nextCost, 1), ep.x, ep.y + 10);
    ctx.restore();
  }
}

// =========================================================================
// 5. QUẦY BAR ANTIPASTI, BẾP PASTA/ESPRESSO, CỬA SỔ PIZZA MANG ĐI & 7 PHÂN KHU TUSCANY
// =========================================================================
function drawItalyExpansionsAndZones(ctx, state) {
  // A) QUẦY BAR ANTIPASTI TỰ CHỌN (KAITEN SLOT — Đá Cẩm Thạch)
  const k = KAITEN_AREA;
  if (state?.kaiten?.unlocked) {
    drawIsoQuad(ctx, k.x0, k.y0, k.x1, k.y1, '#F5F0E6', INK, 1.8);
    drawIsoBox(ctx, k.trackX0, k.trackY0, k.trackX1, k.trackY1, 14, '#E7E5E4', '#D6D3D1', '#A8A29E', INK, 1.5);
    drawIsoQuad(ctx, k.trackX0 + 0.55, k.trackY0 + 0.55, k.trackX1 - 0.55, k.trackY1 - 0.55, '#F5F0E6', '#78716C', 1.2);
    const seats = state.kaiten.seats || 4;
    KAITEN_SEATS.slice(0, seats).forEach((s) => {
      const sp = isoToScreen(s.gx, s.gy);
      ctx.fillStyle = '#B91C1C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y - 6, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else {
    drawIsoQuad(ctx, k.x0, k.y0, k.x1, k.y1, 'rgba(214,211,209,0.55)', '#78716C', 1.4);
    const kp = isoToScreen(k.gx, k.gy);
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,37,0.88)';
    ctx.beginPath();
    ctx.roundRect(kp.x - 56, kp.y - 16, 112, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Bar Antipasti', kp.x, kp.y - 3);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillText(`Mở ${formatCurrency(k.unlockCost, 1)}`, kp.x, kp.y + 10);
    ctx.restore();
  }

  // B) BẾP NÓNG PASTA & ESPRESSO (HOT KITCHEN SLOT — Đồng thau)
  const hk = HOT_KITCHEN_AREA;
  if (state?.hotKitchen?.unlocked) {
    drawIsoQuad(ctx, hk.x0, hk.y0, hk.x1, hk.y1, '#FEF3C7', INK, 1.8);
    drawIsoBox(ctx, hk.x0 + 0.4, hk.y0 + 0.4, hk.x1 - 0.4, hk.y0 + 1.5, 18, '#D97706', '#B45309', '#92400E', INK, 1.5);
    // Máy pha cà phê Espresso sáng bóng
    const ep = isoToScreen(hk.x1 - 1.1, hk.y0 + 0.9);
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(ep.x - 8, ep.y - 28, 16, 14);
    ctx.strokeRect(ep.x - 8, ep.y - 28, 16, 14);
  } else {
    drawIsoQuad(ctx, hk.x0, hk.y0, hk.x1, hk.y1, 'rgba(254,215,170,0.45)', '#C2410C', 1.4);
    const hp = isoToScreen(hk.gx, hk.gy);
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,37,0.88)';
    ctx.beginPath();
    ctx.roundRect(hp.x - 56, hp.y - 16, 112, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Bếp Pasta & Espresso', hp.x, hp.y - 3);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillText(`Mở ${formatCurrency(hk.unlockCost, 1)}`, hp.x, hp.y + 10);
    ctx.restore();
  }

  // C) CỬA SỔ PIZZA MANG ĐI (Mái hiên sọc Xanh Lá - Trắng - Đỏ cờ Ý) & BẾN VESPA
  const tw = TAKEAWAY_AREA;
  if (state?.takeaway?.unlocked) {
    drawIsoBox(ctx, tw.x0, tw.y0, tw.x1, tw.y1 - 0.5, 22, '#FFFDF9', '#15803D', '#DC2626', INK, 1.5);
    // 3 sọc cờ Ý trên mái hiên
    const seg = (tw.x1 - tw.x0) / 3;
    drawIsoQuad(ctx, tw.x0, tw.y0 - 0.1, tw.x0 + seg, tw.y1 - 0.4, '#15803D');
    drawIsoQuad(ctx, tw.x0 + seg, tw.y0 - 0.1, tw.x0 + seg * 2, tw.y1 - 0.4, '#FFFDF9');
    drawIsoQuad(ctx, tw.x0 + seg * 2, tw.y0 - 0.1, tw.x1, tw.y1 - 0.4, '#DC2626');
    // Bến 8 xe Vespa giao Pizza
    drawIsoQuad(ctx, DELIVERY_DOCK.x0, DELIVERY_DOCK.y0, DELIVERY_DOCK.x1, DELIVERY_DOCK.y1, '#E7E5E4', INK, 1.5);
  } else {
    const tp = isoToScreen(tw.gx, tw.gy);
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,37,0.86)';
    ctx.beginPath();
    ctx.roundRect(tp.x - 52, tp.y - 14, 104, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 9.5px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Pizza Mang Đi ${formatCurrency(tw.unlockCost, 1)}`, tp.x, tp.y + 3);
    ctx.restore();
  }

  const ot = state?.oldTownZones || {};

  // D) CHỢ NÔNG SẢN MERCATO (Cánh Tây — €28K)
  const mk = OLD_TOWN_AREAS.souvenirMarket;
  const mkLv = ot.souvenirMarket?.level || 0;
  drawIsoQuad(ctx, mk.x0, mk.y0, mk.x1, mk.y1, mkLv > 0 ? '#EFE0C9' : 'rgba(214,211,209,0.55)', INK, 1.5);
  if (mkLv > 0) {
    // 4 gian bạt sọc cam/xanh bán ô-liu, gốm & bánh mì
    const stalls = [
      { x0: -7.1, y0: 3.0, c1: '#EA580C', c2: '#FFFDF9' },
      { x0: -4.2, y0: 3.0, c1: '#15803D', c2: '#FFFDF9' },
      { x0: -7.1, y0: 6.4, c1: '#DC2626', c2: '#FEF08A' },
      { x0: -4.2, y0: 6.4, c1: '#0284C7', c2: '#FFFDF9' }
    ];
    stalls.forEach((st) => {
      drawIsoBox(ctx, st.x0, st.y0, st.x0 + 2.1, st.y0 + 1.8, 18, st.c1, st.c2, shadeHex(st.c1, -0.15), INK, 1.4);
    });
    // Xe đẩy Kem Gelato màu hồng pastel giữa chợ
    const gp = isoToScreen(-4.6, 5.4);
    ctx.fillStyle = '#F9A8D4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(gp.x - 10, gp.y - 14, 20, 11);
    ctx.strokeRect(gp.x - 10, gp.y - 14, 20, 11);
  } else {
    const mp = isoToScreen(mk.gx, mk.gy);
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,37,0.88)';
    ctx.beginPath();
    ctx.roundRect(mp.x - 56, mp.y - 16, 112, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Chợ Nông Sản Mercato', mp.x, mp.y - 3);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillText(`Mở ${formatCurrency(mk.unlockCost, 1)}`, mp.x, mp.y + 10);
    ctx.restore();
  }

  // E) XƯỞNG BỘT MÌ & HẦM Ủ LỚN (Đông-Bắc — €240K)
  const pl = OLD_TOWN_AREAS.processingPlant;
  const plLv = ot.processingPlant?.level || 0;
  drawIsoQuad(ctx, pl.x0, pl.y0, pl.x1, pl.y1, plLv > 0 ? '#E7DDD0' : 'rgba(214,211,209,0.55)', INK, 1.5);
  if (plLv > 0) {
    drawIsoBox(ctx, 14.2, -9.8, 17.6, -6.2, 46, '#F5EFE6', '#E7DDD0', '#D6C7B2', INK, 1.6);
    drawTerracottaRoof(ctx, 14.0, -10.0, 17.8, -6.0, 46, 20, '#B45309', '#78350F');
    drawIsoBox(ctx, 18.2, -9.4, 21.0, -5.8, 34, '#E7DDD0', '#D6C7B2', '#B8A894', INK, 1.5);
    drawTerracottaRoof(ctx, 18.0, -9.6, 21.2, -5.6, 34, 16, '#C2410C', '#9A3412');
  } else {
    const pp = isoToScreen(pl.gx, pl.gy);
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,37,0.88)';
    ctx.beginPath();
    ctx.roundRect(pp.x - 58, pp.y - 16, 116, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Xưởng Bột Mì & Cối Xay', pp.x, pp.y - 3);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillText(`Mở ${formatCurrency(pl.unlockCost, 1)}`, pp.x, pp.y + 10);
    ctx.restore();
  }

  // F) SÂN VƯỜN VIP PERGOLA VƯỜN NHO (Cánh Đông — €650K, 3 giàn nho & đài phun nước 2 tầng)
  const gv = OLD_TOWN_AREAS.gardenVip;
  const vipOpen = Boolean(state?.vipRoom?.unlocked);
  drawIsoQuad(ctx, gv.bridge.x0, gv.bridge.y0, gv.bridge.x1, gv.bridge.y1, '#D6C7B2', INK, 1.4);
  drawIsoQuad(ctx, gv.x0, gv.y0, gv.x1, gv.y1, vipOpen ? '#D9E5A3' : 'rgba(214,211,209,0.55)', INK, 1.6);
  if (vipOpen) {
    // Đài phun nước đá 2 tầng ở giữa vườn VIP
    const dfp = isoToScreen(23.6, 5.4);
    ctx.fillStyle = '#E7E5E4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(dfp.x, dfp.y, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(dfp.x, dfp.y - 1.5, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3 Giàn gỗ Pergola phủ dây leo nho tím & hoa giấy hồng đậm
    const vipCount = state.vipRoom.tablesUnlocked || 2;
    gv.pavilions.forEach((pav, pIdx) => {
      const openPav = pIdx === 0 || (pIdx === 1 && vipCount >= 3) || (pIdx === 2 && vipCount >= 5);
      drawIsoQuad(ctx, pav.x0, pav.y0, pav.x1, pav.y1, openPav ? '#F5E6D3' : '#CBD5E1', INK, 1.4);
      if (openPav) {
        // Giàn gỗ Pergola trên cao phủ lá nho xanh + chùm nho tím + hoa giấy hồng
        drawIsoBox(ctx, pav.x0 + 0.1, pav.y0 + 0.1, pav.x1 - 0.1, pav.y1 - 0.1, 3, '#15803D', '#78350F', '#451A03', INK, 1.2);
        const pc = isoToScreen(pav.gx, pav.gy);
        ctx.fillStyle = '#7C3AED';
        ctx.beginPath();
        ctx.arc(pc.x - 16, pc.y - 18, 4.5, 0, Math.PI * 2);
        ctx.arc(pc.x + 14, pc.y - 16, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EC4899';
        ctx.beginPath();
        ctx.arc(pc.x, pc.y - 22, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    // Vẽ bàn đá cẩm thạch trắng trong các giàn đã mở
    GARDEN_VIP_TABLES.slice(0, vipCount).forEach((vt) => {
      drawIsoBox(ctx, vt.gx - 0.42, vt.gy - 0.42, vt.gx + 0.42, vt.gy + 0.42, 14, '#FFFDF9', '#E7E5E4', '#CBD5E1', '#CA8A04', 1.4);
    });
  } else {
    const vp = isoToScreen(gv.gx, gv.gy);
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,37,0.88)';
    ctx.beginPath();
    ctx.roundRect(vp.x - 62, vp.y - 16, 124, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VIP Pergola Vườn Nho', vp.x, vp.y - 3);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillText(`Mở ${formatCurrency(gv.unlockCost, 1)}`, vp.x, vp.y + 10);
    ctx.restore();
  }

  // G) SÂN KHẤU VIOLIN & QUẦY VANG Ý (Đông-Nam — €1.2M)
  const sk = OLD_TOWN_AREAS.sakeStage;
  const skLv = ot.sakeStage?.level || 0;
  drawIsoQuad(ctx, sk.x0, sk.y0, sk.x1, sk.y1, skLv > 0 ? '#F3DEC0' : 'rgba(214,211,209,0.55)', INK, 1.5);
  if (skLv > 0) {
    // Sân khấu gạch vòm
    drawIsoBox(ctx, 21.4, 12.2, 25.8, 14.8, 12, '#B45309', '#92400E', '#78350F', INK, 1.5);
    // Quầy bar thùng rượu gỗ sồi
    drawIsoBox(ctx, 20.6, 16.0, 26.4, 17.4, 18, '#78350F', '#9F1239', '#451A03', INK, 1.5);
  } else {
    const sp = isoToScreen(sk.gx, sk.gy);
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,37,0.88)';
    ctx.beginPath();
    ctx.roundRect(sp.x - 60, sp.y - 16, 120, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Violin & Quầy Vang Ý', sp.x, sp.y - 3);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillText(`Mở ${formatCurrency(sk.unlockCost, 1)}`, sp.x, sp.y + 10);
    ctx.restore();
  }

  // H) HỌC VIỆN ĐẦU BẾP Ý & PHÒNG NGHỈ NV (Nam-Đông — €420K)
  const lg = OLD_TOWN_AREAS.staffLounge;
  const lgLv = ot.staffLounge?.level || 0;
  drawIsoQuad(ctx, lg.x0, lg.y0, lg.x1, lg.y1, lgLv > 0 ? '#FEF3C7' : 'rgba(214,211,209,0.55)', INK, 1.5);
  if (lgLv > 0) {
    drawIsoBox(ctx, lg.x0 + 0.3, lg.y0 + 0.3, lg.x1 - 0.3, lg.y1 - 0.3, 30, '#BAE6FD', '#FEF3C7', '#E5C69B', INK, 1.5);
    drawTerracottaRoof(ctx, lg.x0 + 0.2, lg.y0 + 0.2, lg.x1 - 0.2, lg.y1 - 0.2, 30, 14, '#C2410C', '#9A3412');
  } else {
    const lp = isoToScreen(lg.gx, lg.gy);
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,37,0.88)';
    ctx.beginPath();
    ctx.roundRect(lp.x - 54, lp.y - 16, 108, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Học Viện Đầu Bếp Ý', lp.x, lp.y - 3);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillText(`Mở ${formatCurrency(lg.unlockCost, 1)}`, lp.x, lp.y + 10);
    ctx.restore();
  }
}

// =========================================================================
// HÀM VẼ TOÀN BỘ MÔI TRƯỜNG TĨNH MÀN 2 (QUẢNG TRƯỜNG TUSCANY — TRATTORIA Ý)
// =========================================================================
export function drawItalyTuscanyEnvironment(ctx, state, th) {
  // 1) Nền đồi cỏ xanh ô-liu nắng ấm Tuscany
  const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  bgGrad.addColorStop(0, th.grassTop || '#D9E5A3');
  bgGrad.addColorStop(0.55, th.grassMid || '#C5D68A');
  bgGrad.addColorStop(1, th.grassBot || '#B1C472');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Hoa dại vàng & chấm nắng ấm Địa Trung Hải trên thảm cỏ
  for (let i = 0; i < 60; i++) {
    const fx = (i * 197 + 43) % WORLD_W;
    const fy = (i * 131 + 29) % WORLD_H;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(250,204,21,0.45)' : i % 3 === 1 ? 'rgba(167,139,250,0.42)' : 'rgba(255,253,249,0.42)';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // 2) Quảng trường lát đá cuội, Bãi đỗ xe Fiat 500 & Đài phun nước Piazza
  drawPiazzaAndParking(ctx, state?.parking?.slots || 3);

  // 3) Nông trại Tuscany (4 khu khai thác Ý) & Hầm Kho Lạnh Ý độc lập
  drawItalyFarmAndCellar(ctx, state);

  // 4) Nhà hàng Trattoria Trung Tâm (4 Cấp Mở Rộng)
  drawTrattoriaMain(ctx, state);

  // 5) Quầy Bar Antipasti, Bếp Pasta/Espresso, Pizza Mang Đi & 7 Phân Khu Tuscany
  drawItalyExpansionsAndZones(ctx, state);

  // 6) Rìa bản đồ: Nhà phố Tuscany, Cây Bách Ý (Cypress), Cây Ô-liu, Oải Hương & Hướng Dương, Đèn đường Châu Âu
  drawTuscanyVilla(ctx, -13.6, -4.2, -10.4, -0.4, '#FDE6C4');
  drawTuscanyVilla(ctx, -13.6, 2.2, -10.4, 6.0, '#FED7AA');

  drawCypressTree(ctx, -11.6, -12.6, 1.05);
  drawCypressTree(ctx, -10.2, -13.2, 0.92);
  drawCypressTree(ctx, 13.8, -12.6, 1.05);
  drawCypressTree(ctx, 23.2, -11.4, 1.02);
  drawCypressTree(ctx, 28.6, 2.0, 1.04);
  drawCypressTree(ctx, 28.6, 9.2, 0.98);
  drawCypressTree(ctx, 28.6, 15.2, 1.05);

  drawOliveTree(ctx, -13.2, 9.6, 1.02);
  drawOliveTree(ctx, -1.6, -13.6, 0.96);
  drawOliveTree(ctx, 14.5, -13.2, 0.98);

  drawLavenderBed(ctx, -8.8, 1.2, false);
  drawLavenderBed(ctx, -8.8, 9.2, true);
  drawLavenderBed(ctx, 0.9, -5.2, false);
  drawLavenderBed(ctx, 7.6, -5.2, true);

  drawEuropeanLamp(ctx, -8.4, 11.4);
  drawEuropeanLamp(ctx, 0.8, 11.4);
  drawEuropeanLamp(ctx, 8.2, 11.4);
  drawEuropeanLamp(ctx, 17.4, 11.4);
}
