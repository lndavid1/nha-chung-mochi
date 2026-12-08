// Đồ Họa 2D Vector Isometric Chi Tiết Cao — Màn 2 (loc_1): Quảng Trường Tuscany — Trattoria Ý
// 100% Canvas 2D Vector sắc nét, nội thất cắt lớp, ánh sáng Tây-Bắc (NW) 3 mặt & bóng tiếp đất 2 tầng AO
// Bake tĩnh lên 1 OffscreenCanvas duy nhất (<= 2800px) — Zero-Overlap & 60fps iOS/Tablet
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
import { PASTA_WING_CONFIG, ITALY_FUTURE_WING_PLOTS } from './sushiWingsConfig';
import { drawItalyWingsGround, drawPastaWingBuilding } from './sushiItalyWingsArt2D';
import {
  ART_INK,
  shadeHex,
  drawContactShadow,
  drawWallAO,
  drawIsoBoxShaded,
  drawStonePath,
  drawIsoCutawayEnclosure,
  drawDoorPorchAndThreshold,
  drawCozyQueueLane,
  drawArchitecturalSignboard,
  drawIsoWallQuad
} from './sushiArtUtils';

const ITALY_TREE_EXCLUSION_BOXES = [
  { x0: 0, y0: 0, x1: 12.2, y1: 11.2 },
  FARM_AREA,
  COLD_STORAGE_SPOT,
  KAITEN_AREA,
  HOT_KITCHEN_AREA,
  PASTA_WING_CONFIG,
  ...ITALY_FUTURE_WING_PLOTS,
  OLD_TOWN_AREAS.souvenirMarket,
  OLD_TOWN_AREAS.processingPlant,
  OLD_TOWN_AREAS.gardenVip,
  OLD_TOWN_AREAS.sakeStage,
  OLD_TOWN_AREAS.staffLounge,
  { x0: -30, y0: 17.6, x1: 48, y1: 21.0 },
  { x0: 29.4, y0: -28, x1: 35.2, y1: 44 }
];

function isItalyTreeClear(gx, gy, minDist = 1.3) {
  for (let i = 0; i < ITALY_TREE_EXCLUSION_BOXES.length; i++) {
    const b = ITALY_TREE_EXCLUSION_BOXES[i];
    if (!b) continue;
    const dx = Math.max(b.x0 - gx, 0, gx - b.x1);
    const dy = Math.max(b.y0 - gy, 0, gy - b.y1);
    if (Math.hypot(dx, dy) < minDist) return false;
  }
  return true;
}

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

// Biển kem pastel mảnh gọn (dùng cho khu chưa mở / tối đa 2 bàn kế tiếp — KHÔNG dùng hộp đen cục mịch!)
function drawPastelSign(ctx, x, y, title, subText = null, accent = '#9A3412') {
  ctx.save();
  const w = subText ? Math.max(96, title.length * 6.2 + 16) : Math.max(66, title.length * 6.0 + 14);
  const h = subText ? 28 : 19;
  ctx.fillStyle = 'rgba(255, 248, 238, 0.94)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4A3525';
  ctx.font = '900 9.5px Nunito, sans-serif';
  if (subText) {
    ctx.fillText(title, x, y - 2.5);
    ctx.fillStyle = accent;
    ctx.font = '900 9.5px Nunito, sans-serif';
    ctx.fillText(subText, x, y + 9.5);
  } else {
    ctx.fillText(title, x, y + 3.2);
  }
  ctx.restore();
}

// Mái Ngói Ống Đất Nung Terracotta có sống mái, sóng ngói cong & viền bóng đổ
function drawTerracottaRoof(ctx, gx0, gy0, gx1, gy1, baseH, peakH, mainColor = '#C2410C', trimColor = '#9A3412') {
  const p0 = isoToScreen(gx0, gy0);
  const p1 = isoToScreen(gx1, gy0);
  const p2 = isoToScreen(gx1, gy1);
  const p3 = isoToScreen(gx0, gy1);
  const mx = (p0.x + p1.x + p2.x + p3.x) * 0.25;
  const my = (p0.y + p1.y + p2.y + p3.y) * 0.25 - baseH - peakH;

  const faces = [
    { pts: [p0, p1], fill: shadeHex(mainColor, 0.14) },
    { pts: [p1, p2], fill: shadeHex(mainColor, -0.08, 0.2) },
    { pts: [p2, p3], fill: shadeHex(mainColor, -0.18, 0.3) },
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
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Sóng ngói ống Terracotta rõ nét
  for (let i = 1; i <= 6; i++) {
    const t = i / 7;
    const ax = p3.x + (p2.x - p3.x) * t;
    const ay = p3.y + (p2.y - p3.y) * t - baseH;
    const bx = p1.x + (p2.x - p1.x) * t;
    const by = p1.y + (p2.y - p1.y) * t - baseH;
    ctx.strokeStyle = 'rgba(255, 245, 230, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(mx, my);
    ctx.moveTo(bx, by);
    ctx.lineTo(mx, my);
    ctx.stroke();
  }

  // Viền diềm ngói gợn sóng dưới mái
  ctx.fillStyle = trimColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(mx, my, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// Mái bạt vải sọc uốn lượn (cho Chợ Mercato, Pizza Mang Đi, Bến Vespa)
function drawStripedAwning(ctx, gx0, gy0, gx1, gy1, h, c1 = '#DC2626', c2 = '#FFFDF9', stripes = 6) {
  const step = (gx1 - gx0) / stripes;
  for (let i = 0; i < stripes; i++) {
    const xA = gx0 + i * step;
    const xB = xA + step;
    const p0 = isoToScreen(xA, gy0);
    const p1 = isoToScreen(xB, gy0);
    const p2 = isoToScreen(xB, gy1);
    const p3 = isoToScreen(xA, gy1);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - h - 7);
    ctx.lineTo(p1.x, p1.y - h - 7);
    ctx.lineTo(p2.x, p2.y - h);
    ctx.lineTo(p3.x, p3.y - h);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // Diềm bạt lượn sóng rủ xuống
    const mx = (p2.x + p3.x) * 0.5;
    const my = (p2.y + p3.y) * 0.5 - h + 4;
    ctx.fillStyle = shadeHex(i % 2 === 0 ? c1 : c2, -0.1);
    ctx.beginPath();
    ctx.moveTo(p3.x, p3.y - h);
    ctx.quadraticCurveTo(mx, my + 3, p2.x, p2.y - h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

// =========================================================================
// 1. THIÊN NHIÊN & CẢNH QUAN VÙNG QUÊ TUSCANY (BÁCH Ý • Ô-LIU • OẢI HƯƠNG • TƯỜNG ĐÁ • CUỘN RƠM)
// =========================================================================
function drawCypressTree(ctx, gx, gy, scale = 1.0) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(scale, scale);

  // Bóng đổ dài ấm nắng vùng Tuscany
  ctx.fillStyle = 'rgba(74, 53, 37, 0.22)';
  ctx.beginPath();
  ctx.ellipse(20, 4, 28, 9.5, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6B4423';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-3.5, -15, 7, 17);
  ctx.strokeRect(-3.5, -15, 7, 17);

  // 5 tầng tán lá Bách Ý có rim light nắng vàng phía Tây-Bắc
  const tiers = [
    { y: -22, rx: 14.5, ry: 22, c: '#14532D' },
    { y: -38, rx: 13, ry: 22, c: '#166534' },
    { y: -55, rx: 11, ry: 21, c: '#15803D' },
    { y: -71, rx: 8.5, ry: 18, c: '#16A34A' },
    { y: -84, rx: 5.5, ry: 13, c: '#4ADE80' }
  ];
  tiers.forEach((t) => {
    ctx.fillStyle = t.c;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, t.y, t.rx, t.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  // Rim light nắng vàng dọc mép trái tán
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -25);
  ctx.quadraticCurveTo(-11, -55, -2, -88);
  ctx.stroke();
  ctx.restore();
}

function drawOliveTree(ctx, gx, gy, scale = 1.0) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(scale, scale);
  drawContactShadow(ctx, 3, 4, 34, 15);

  // Thân gỗ xoắn cổ thụ nâu xám
  ctx.strokeStyle = INK;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-7, -18, 2, -40);
  ctx.stroke();
  ctx.strokeStyle = '#8C7A6B';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = '#B8A89A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-2, -2);
  ctx.quadraticCurveTo(-7, -18, 0, -36);
  ctx.stroke();

  // Tán 4 tầng xanh bạc Địa Trung Hải mềm mại
  const blobs = [
    { x: -17, y: -40, r: 16, c: '#3F624D' },
    { x: 17, y: -39, r: 15, c: '#3F624D' },
    { x: 0, y: -51, r: 21, c: '#5B8A6B' },
    { x: -11, y: -53, r: 15, c: '#7AA887' },
    { x: 10, y: -48, r: 14, c: '#9CC4A6' },
    { x: -3, y: -59, r: 11, c: '#B8DAC0' }
  ];
  blobs.forEach((b) => {
    ctx.fillStyle = b.c;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.fillStyle = '#365314';
  [[-12, -48], [6, -54], [14, -44], [-4, -42], [2, -60]].forEach(([ox, oy]) => {
    ctx.beginPath();
    ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// Chậu đất nung trồng cây chanh vàng & hoa phong lữ đỏ dọc vỉa hè
function drawTerracottaPlanter(ctx, gx, gy, isLemon = true) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  drawContactShadow(ctx, 0, 2, 11, 5);
  ctx.fillStyle = '#C2410C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-7, -10);
  ctx.lineTo(7, -10);
  ctx.lineTo(5.5, 0);
  ctx.lineTo(-5.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(-8, -12, 16, 3);
  ctx.strokeRect(-8, -12, 16, 3);
  ctx.fillStyle = '#15803D';
  ctx.beginPath();
  ctx.arc(0, -20, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isLemon ? '#FACC15' : '#EF4444';
  [[-4, -22], [4, -19], [0, -25]].forEach(([fx, fy]) => {
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawLavenderCluster(ctx, gx, gy, isSunflower = false) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = '#D6D3D1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#78563B';
  ctx.beginPath();
  ctx.ellipse(0, -1, 18, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = -3; i <= 3; i++) {
    const fx = i * 5;
    const fy = -7 - (Math.abs(i) % 2) * 3.5;
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fx, 0);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    if (isSunflower) {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(fx, fy - 2, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.arc(fx, fy - 2, 2.0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = i % 2 === 0 ? '#7C3AED' : '#A78BFA';
      ctx.beginPath();
      ctx.ellipse(fx, fy - 3, 2.4, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Cuộn rơm tròn vàng Tuscany & Bờ tường đá thấp vùng quê
function drawHayBale(ctx, gx, gy) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  drawContactShadow(ctx, 2, 3, 18, 8);
  ctx.fillStyle = '#EAB308';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, -7, 15, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.ellipse(-5, -7, 8, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#A16207';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(-5, -7, 4.2, 0, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();
}

function drawRusticStoneWall(ctx, gx0, gy0, gx1, gy1) {
  drawIsoBox(ctx, gx0, gy0, gx1, gy1, 10, '#E7E5E4', '#D6D3D1', '#A8A29E', INK, 1.3);
}

// Cột đèn đường sắt rèn đen hai bóng cổ điển Châu Âu
function drawDoubleStreetLamp(ctx, gx, gy) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  drawContactShadow(ctx, 0, 2, 10, 4.5);
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -44);
  ctx.moveTo(-10, -40);
  ctx.quadraticCurveTo(0, -48, 10, -40);
  ctx.stroke();
  [-10, 10].forEach((lx) => {
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(lx, -43, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

// Nhà phố gạch nung Tuscany cửa chớp xanh lá + bồn hoa cửa sổ
function drawTuscanyVilla(ctx, gx0, gy0, gx1, gy1, wallColor = '#FDE6C4') {
  drawIsoBox(ctx, gx0, gy0, gx1, gy1, 58, wallColor, shadeHex(wallColor, -0.06), shadeHex(wallColor, -0.14), INK, 1.6);
  drawTerracottaRoof(ctx, gx0 - 0.15, gy0 - 0.15, gx1 + 0.15, gy1 + 0.15, 58, 26, '#C2410C', '#9A3412');
  const wP = isoToScreen((gx0 + gx1) * 0.5, gy1);
  ctx.save();
  // Cửa chớp xanh lá & bồn hoa phong lữ đỏ
  ctx.fillStyle = '#15803D';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(wP.x - 12, wP.y - 40, 8, 15);
  ctx.strokeRect(wP.x - 12, wP.y - 40, 8, 15);
  ctx.fillRect(wP.x + 4, wP.y - 40, 8, 15);
  ctx.strokeRect(wP.x + 4, wP.y - 40, 8, 15);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(wP.x - 4, wP.y - 40, 8, 15);
  ctx.strokeRect(wP.x - 4, wP.y - 40, 8, 15);
  // Bồn hoa đỏ dưới bệ cửa sổ
  ctx.fillStyle = '#9A3412';
  ctx.fillRect(wP.x - 10, wP.y - 25, 20, 4);
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(wP.x - 5, wP.y - 26, 2.5, 0, Math.PI * 2);
  ctx.arc(wP.x, wP.y - 27, 2.8, 0, Math.PI * 2);
  ctx.arc(wP.x + 5, wP.y - 26, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// 2. QUẢNG TRƯỜNG ĐÁ CUỘI PIAZZA, ĐẠI LỘ XUYÊN THỊ TRẤN, PHỐ ĐỐI DIỆN & KÊNH ĐÁ CỔ
// =========================================================================
function drawTuscanyTownBackdrop(ctx) {
  // A) Đồi quê Tuscany (Val d'Orcia) nhiều tầng sắc xanh ô-liu – vàng nắng phía Bắc/Tây-Bắc
  ctx.save();
  ctx.fillStyle = '#B7CA7C';
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.quadraticCurveTo(520, 140, 1180, 260);
  ctx.quadraticCurveTo(1880, 360, 2620, 180);
  ctx.quadraticCurveTo(3060, 90, WORLD_W, 240);
  ctx.lineTo(WORLD_W, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#A7BC6A';
  ctx.beginPath();
  ctx.moveTo(0, 220);
  ctx.quadraticCurveTo(720, 70, 1520, 190);
  ctx.quadraticCurveTo(2340, 280, WORLD_W, 130);
  ctx.lineTo(WORLD_W, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  // Dải vườn nho bậc thang xanh-tím thẳng hàng trên sườn đồi Bắc (sau Nông Trại)
  for (let row = 0; row < 5; row++) {
    const gy = -15.2 - row * 1.1;
    drawIsoQuad(ctx, -14.0, gy, 18.0, gy + 0.52, row % 2 === 0 ? '#4D7C0F' : '#65A30D', '#3F6212', 0.9);
  }
  // Đường đất nắng uốn lượn lên đồi Bách Ý
  drawIsoQuad(ctx, -19.5, -18.0, -17.2, -5.0, '#E7D3B0', '#C2A87E', 1.0);
  ctx.restore();

  // Tháp Chuông Đá Cổ (Campanile) có đồng hồ tròn & Biệt Thự Đá trên đồi (góc trên-trái)
  drawIsoBox(ctx, -16.8, -16.8, -14.6, -14.6, 118, '#EFE5D6', '#E5D5BE', '#C8B59B', INK, 1.7);
  drawTerracottaRoof(ctx, -17.0, -17.0, -14.4, -14.4, 118, 34, '#C2410C', '#9A3412');
  const bellP = isoToScreen(-15.7, -14.6);
  ctx.save();
  // Đồng hồ tròn cổ trên tháp chuông
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(bellP.x, bellP.y - 84, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bellP.x, bellP.y - 84);
  ctx.lineTo(bellP.x, bellP.y - 90);
  ctx.moveTo(bellP.x, bellP.y - 84);
  ctx.lineTo(bellP.x + 5, bellP.y - 84);
  ctx.stroke();
  ctx.restore();
  // Cụm Biệt Thự Đá bên cạnh tháp chuông
  drawTuscanyVilla(ctx, -13.6, -17.8, -10.2, -14.8, '#FDE6C4');
  drawTuscanyVilla(ctx, -9.4, -18.2, -6.2, -15.2, '#FBCFE8');

  // C) Kênh Nước Xanh Ngọc (Canale) chảy XUYÊN SUỐT hai mép bản đồ (-28 -> +44, KHÔNG BAO GIỜ cụt!)
  drawIsoQuad(ctx, 29.4, -28.0, 35.2, 44.0, '#E7E5E4', INK, 1.6); // Bờ kè đá vôi
  drawIsoQuad(ctx, 30.1, -28.0, 34.5, 44.0, '#0EA5E9', '#0369A1', 1.4); // Lòng kênh xanh ngọc
  drawIsoQuad(ctx, 30.6, -28.0, 33.9, 44.0, '#38BDF8');
}

function drawPiazzaAndParking(ctx, unlockedSlots = 3) {
  // Tầng 3: Đại lộ chính Tuscany gy: 17.6..21.0 XUYÊN SUỐT hai mép bản đồ + Mạng lưới đường đá nối 4 Cụm (15 khu)
  drawIsoQuad(ctx, -30.0, 17.6, 29.4, 21.0, '#7C7267', INK, 1.6);
  drawIsoQuad(ctx, 35.2, 17.6, 48.0, 21.0, '#7C7267', INK, 1.6);
  drawIsoQuad(ctx, -30.0, 17.45, 29.4, 17.7, '#57534E');
  // Cầu 1: Cầu đá vòm cổ kiểu Ý bắc ngang Đại lộ (17.6..21.0) & Kênh Nước (29.4..35.2)
  drawIsoBox(ctx, 29.0, 17.5, 35.6, 21.1, 10, '#E7DDD0', '#D6C7B2', '#B8A894', INK, 1.6);
  drawIsoQuad(ctx, 29.1, 17.7, 35.5, 20.9, '#7C7267');
  drawIsoBox(ctx, 29.0, 17.3, 35.6, 17.65, 18, '#EFE5D6', '#D6C7B2', '#A8A29E', INK, 1.3);
  drawIsoBox(ctx, 29.0, 20.95, 35.6, 21.3, 18, '#EFE5D6', '#D6C7B2', '#A8A29E', INK, 1.3);

  // Cầu 2: Cầu Đi Bộ Đá Vòm Venice nối VIP Pergola sang Cụm 4 Bờ Kênh (gy: 7.6..9.6)
  drawIsoBox(ctx, 28.8, 7.7, 35.8, 9.5, 11, '#EFE5D6', '#D6C7B2', '#A8A29E', INK, 1.5);
  drawIsoBox(ctx, 28.8, 7.5, 35.8, 7.8, 18, '#FFFDF9', '#D6C7B2', '#A8A29E', INK, 1.2);
  drawIsoBox(ctx, 28.8, 9.4, 35.8, 9.7, 18, '#FFFDF9', '#D6C7B2', '#A8A29E', INK, 1.2);

  // Vỉa hè Piazza lát đá cuội & đường nối 4 cụm kinh doanh
  drawStonePath(ctx, isoToScreen, -30.0, 11.15, 29.3, 13.35, '#F2E3CE', 'rgba(74,53,37,0.22)');
  drawStonePath(ctx, isoToScreen, -24.0, 21.0, 29.3, 23.2, '#EFE0C9', 'rgba(74,53,37,0.22)');
  drawStonePath(ctx, isoToScreen, -14.6, -11.4, -13.2, 13.4, '#EFE0C9', 'rgba(74,53,37,0.2)');
  drawStonePath(ctx, isoToScreen, -20.2, 6.5, -13.2, 7.9, '#EFE0C9', 'rgba(74,53,37,0.2)');
  drawStonePath(ctx, isoToScreen, 4.8, -13.5, 25.6, -12.0, '#EFE0C9', 'rgba(74,53,37,0.2)');
  drawStonePath(ctx, isoToScreen, 21.6, -13.5, 23.0, -4.5, '#EFE0C9', 'rgba(74,53,37,0.2)');
  drawStonePath(ctx, isoToScreen, 35.2, -2.0, 36.4, 29.5, '#EFE0C9', 'rgba(74,53,37,0.22)');

  // Ngã ba phố cổ Via Roma rẽ nhánh xuống phía Tây-Nam
  drawStonePath(ctx, isoToScreen, -1.2, 21.0, 4.2, 36.0, '#8A7E72', 'rgba(74,53,37,0.28)');
  for (let k = 0; k < 5; k++) {
    drawIsoQuad(ctx, -0.8 + k * 0.95, 21.2, -0.25 + k * 0.95, 22.5, '#FFFDF9');
  }

  // Vạch kẻ đường kem sáng chạy dài xuyên suốt đại lộ (giữa gy = 19.25)
  for (let gx = -26; gx <= 44; gx += 2.6) {
    drawIsoQuad(ctx, gx, 19.2, gx + 1.35, 19.45, '#FEF9C3');
  }

  // Bãi Đỗ Xe Fiat 500 cổ điển (Tây-Nam, phía Bắc đại lộ gy: 13.55..17.45)
  drawStonePath(ctx, isoToScreen, -10.8, 13.55, 2.8, 17.45, '#A8A29E', 'rgba(74,53,37,0.28)');
  drawIsoQuad(ctx, -10.8, 13.55, 2.8, 17.45, null, INK, 1.6);
  for (let i = 0; i < 16; i++) {
    const sl = SUSHI_SPOTS.parkingSlots[i];
    if (!sl) continue;
    const isOpen = i < unlockedSlots;
    drawIsoQuad(
      ctx,
      sl.gx - 0.7,
      sl.gy - 0.8,
      sl.gx + 0.7,
      sl.gy + 0.8,
      isOpen ? 'rgba(255,248,238,0.16)' : 'rgba(68,64,60,0.42)',
      isOpen ? '#FEF3C7' : 'rgba(255,255,255,0.24)',
      1.25
    );
    if (!isOpen) {
      const sp = isoToScreen(sl.gx, sl.gy);
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -4, 3.5, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = 'rgba(254, 243, 199, 0.78)';
      ctx.beginPath();
      ctx.roundRect(-5, -4, 10, 7.5, 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Quảng Trường Nhỏ (Piazzetta) với Đài phun nước đá tròn ở góc đường Tây-Nam
  const fp = isoToScreen(-10.5, 10.2);
  ctx.save();
  drawContactShadow(ctx, fp.x, fp.y + 4, 34, 15);
  ctx.fillStyle = '#E7E5E4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(fp.x, fp.y, 33, 15.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.ellipse(fp.x, fp.y - 2, 26, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F5F5F4';
  ctx.fillRect(fp.x - 5.5, fp.y - 25, 11, 23);
  ctx.strokeRect(fp.x - 5.5, fp.y - 25, 11, 23);
  ctx.beginPath();
  ctx.ellipse(fp.x, fp.y - 25, 13.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// 3. 4 KHU NÔNG TRẠI TUSCANY CHI TIẾT CAO & HẦM KHO LẠNH Ý ĐỘC LẬP
// =========================================================================
function drawItalyFarmAndCellar(ctx, state) {
  // Sân đệm & lối đá nối Khu Vườn <-> Cửa Trệt Hầm Kho Lạnh (gx: 1.45)
  drawIsoQuad(ctx, FARM_AREA.x0 - 0.5, FARM_AREA.y0 - 0.5, FARM_AREA.x1 + 0.5, FARM_AREA.y1 + 0.4, '#C5D68A', '#78716C', 1.6);
  drawStonePath(ctx, isoToScreen, 1.0, -7.2, 1.9, -2.5, '#E7DDD0');
  drawStonePath(ctx, isoToScreen, -3.2, -7.35, 10.1, -6.65, '#E7DDD0');

  ITALY_FARM_PLOTS.forEach((p) => {
    const unlocked = Boolean(state?.farm?.plots?.[p.id]?.unlocked);
    const center = isoToScreen(p.gx, p.gy);
    if (!unlocked) {
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#B5C496', '#78716C', 1.4);
      drawPastelSign(ctx, center.x, center.y, p.short, `Mở ${formatCurrency(p.unlockCost, 1)}`, '#15803D');
      return;
    }

    if (p.id === 'wheat_field') {
      // Đồng Lúa Mì: 4 thửa bậc thang viền đá thấp + nhiều hàng bông lúa mì vàng óng xếp lớp + bù nhìn rơm mini
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#A16207', INK, 1.6);
      drawRusticStoneWall(ctx, p.x0, p.y0 - 0.15, p.x1, p.y0 + 0.1);
      for (let r = 0; r < 4; r++) {
        const gy = p.y0 + 0.45 + r * 1.0;
        drawIsoQuad(ctx, p.x0 + 0.25, gy, p.x1 - 0.25, gy + 0.72, '#CA8A04', '#854D0E', 1.0);
        for (let c = 0; c < 6; c++) {
          const wp = isoToScreen(p.x0 + 0.55 + c * 0.65, gy + 0.35);
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(wp.x, wp.y);
          ctx.lineTo(wp.x + 2, wp.y - 10);
          ctx.stroke();
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.ellipse(wp.x + 2.5, wp.y - 11, 2.2, 4.2, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Bù nhìn rơm mini góc ruộng
      const scP = isoToScreen(p.x1 - 0.5, p.y0 + 0.7);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(scP.x, scP.y);
      ctx.lineTo(scP.x, scP.y - 20);
      ctx.moveTo(scP.x - 8, scP.y - 14);
      ctx.lineTo(scP.x + 8, scP.y - 14);
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(scP.x, scP.y - 22, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.id === 'tomato_garden') {
      // Vườn Cà Chua: luống đất nâu nổi khối, hàng cọc tre + giàn dây leo xanh rậm lấm tấm cà chua đỏ bóng + hàng rào gỗ mộc
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#78563B', INK, 1.6);
      for (let r = 0; r < 4; r++) {
        const gy = p.y0 + 0.5 + r * 1.02;
        drawIsoBox(ctx, p.x0 + 0.35, gy, p.x1 - 0.35, gy + 0.55, 5, '#5C402B', '#4A3321', '#3B2819', INK, 1.0);
        for (let c = 0; c < 5; c++) {
          const tp = isoToScreen(p.x0 + 0.8 + c * 1.0, gy + 0.28);
          ctx.strokeStyle = '#B45309';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(tp.x, tp.y - 4);
          ctx.lineTo(tp.x, tp.y - 18);
          ctx.stroke();
          ctx.fillStyle = '#15803D';
          ctx.beginPath();
          ctx.arc(tp.x, tp.y - 12, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(tp.x - 2, tp.y - 10, 2.4, 0, Math.PI * 2);
          ctx.arc(tp.x + 2.4, tp.y - 14, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Bình tưới đồng đặt ở mép vườn
      const canP = isoToScreen(p.x1 - 0.5, p.y1 - 0.5);
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.fillRect(canP.x - 4, canP.y - 8, 8, 7);
      ctx.strokeRect(canP.x - 4, canP.y - 8, 8, 7);
    } else if (p.id === 'cheese_farm') {
      // Trại Phô Mai (XÓA nền xanh lơ!): thảm cỏ đồng quê xanh mướt + hàng rào gỗ trắng + chòi ủ phô mai CẮT LỚP + 2 chú bò sữa/cừu!
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#65A30D', INK, 1.6);
      drawIsoQuad(ctx, p.x0 + 0.15, p.y0 + 0.15, p.x1 - 0.15, p.y1 - 0.15, '#84CC16', '#FFFDF9', 1.6);
      // Chòi gỗ ủ phô mai cắt lớp mái đất nung lộ kệ gỗ đầy bánh phô mai vàng ươm
      drawIsoBox(ctx, p.x0 + 0.35, p.y0 + 0.35, p.x0 + 2.35, p.y0 + 2.15, 22, '#FEF3C7', '#E7DDD0', '#D6C7B2', INK, 1.4);
      // Mặt cắt kệ gỗ xếp 6 bánh phô mai tròn vàng
      const shP = isoToScreen(p.x0 + 1.35, p.y0 + 2.15);
      ctx.fillStyle = '#78350F';
      ctx.fillRect(shP.x - 16, shP.y - 18, 32, 16);
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#A16207';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.ellipse(shP.x - 10 + col * 10, shP.y - 13 + row * 7, 4.2, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      drawTerracottaRoof(ctx, p.x0 + 0.25, p.y0 + 0.25, p.x0 + 2.45, p.y0 + 2.25, 22, 11, '#C2410C', '#9A3412');
      // 2 thùng sữa inox bên cạnh chòi
      [0, 1].forEach((k) => {
        const mp = isoToScreen(p.x1 - 0.7, p.y0 + 0.8 + k * 0.75);
        ctx.fillStyle = '#E2E8F0';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.fillRect(mp.x - 4, mp.y - 11, 8, 11);
        ctx.strokeRect(mp.x - 4, mp.y - 11, 8, 11);
      });
      // 2 chú bò sữa / cừu 2D dễ thương gặm cỏ
      [
        { gx: p.gx - 0.7, gy: p.y1 - 0.9, cow: true },
        { gx: p.gx + 0.7, gy: p.y1 - 1.2, cow: false }
      ].forEach((an) => {
        const ap = isoToScreen(an.gx, an.gy);
        ctx.fillStyle = '#FFFDF9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(ap.x, ap.y - 5, 8.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (an.cow) {
          ctx.fillStyle = '#1E293B';
          ctx.beginPath();
          ctx.arc(ap.x - 2, ap.y - 6, 2.6, 0, Math.PI * 2);
          ctx.arc(ap.x + 2.5, ap.y - 4, 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#4A3525';
        ctx.beginPath();
        ctx.arc(ap.x + 7.5, ap.y - 7, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Vườn Ô-liu & Nấm Truffle (XÓA nền tím phẳng!): nền đất rừng rêu xanh nâu + 3 cây Ô-liu/Sồi + cụm nấm Truffle nâu sẫm + giỏ mây!
      drawIsoQuad(ctx, p.x0, p.y0, p.x1, p.y1, '#5C6B43', INK, 1.6);
      drawIsoQuad(ctx, p.x0 + 0.25, p.y0 + 0.25, p.x1 - 0.25, p.y1 - 0.25, '#6B7A4F');
      drawOliveTree(ctx, p.x0 + 0.95, p.y0 + 1.4, 0.56);
      drawOliveTree(ctx, p.x1 - 0.9, p.y0 + 1.8, 0.52);
      drawOliveTree(ctx, p.gx - 0.2, p.y1 - 1.1, 0.55);
      // Cụm nấm Truffle nâu sẫm & bụi thảo mộc quanh gốc + giỏ mây thu hoạch
      [
        [p.x0 + 1.0, p.y1 - 0.85],
        [p.gx + 0.5, p.y1 - 0.95],
        [p.x1 - 0.85, p.y1 - 0.85]
      ].forEach(([tx, ty]) => {
        const tp = isoToScreen(tx, ty);
        ctx.fillStyle = '#451A03';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(tp.x - 2.5, tp.y - 2, 3.0, 0, Math.PI * 2);
        ctx.arc(tp.x + 2.5, tp.y - 1.5, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      const bsk = isoToScreen(p.x0 + 0.7, p.y1 - 0.55);
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bsk.x - 6, bsk.y - 7, 12, 7, 2);
      ctx.fill();
      ctx.stroke();
    }

    // Nhãn pastel gọn nhỏ tên khu vườn
    const lp = isoToScreen(p.gx, p.y1 - 0.2);
    drawPastelSign(ctx, lp.x, lp.y, p.short, null, '#4A3525');
  });

  // TÒA NHÀ HẦM KHO LẠNH Ý ĐỘC LẬP (biển HẦM KHO gắn mặt tiền DƯỚI mái ngói — không đè đỉnh mái!)
  const cs = COLD_STORAGE_SPOT;
  drawStonePath(ctx, isoToScreen, cs.x0 - 0.5, cs.y0 - 0.35, cs.x1 + 0.5, cs.y1 + 0.5, '#D6C7B2');
  drawIsoBox(ctx, cs.x0, cs.y0, cs.x1, cs.y1, 44, '#EFE5D6', '#DECDB6', '#C2B097', INK, 1.8);
  drawTerracottaRoof(ctx, cs.x0 - 0.14, cs.y0 - 0.14, cs.x1 + 0.14, cs.y1 + 0.14, 44, 22, '#B45309', '#78350F');
  // Cửa hầm kho chiếu đúng mặt tường Isometric (gy = cs.y1, đáy cao hơn chân tường 1.5px -> 0% lệch!)
  drawIsoWallQuad(ctx, isoToScreen, cs.gx - 1.05, cs.y1, cs.gx + 1.05, cs.y1, 1.5, 25, '#292524', INK, 1.6);
  const cp = isoToScreen(cs.gx, cs.y1);
  // Tấm biển gỗ mặt tiền phía DƯỚI mái ngói
  drawArchitecturalSignboard(ctx, cp.x, cp.y - 34, `❄ HẦM KHO Lv.${state?.coldStorage?.storageLv || 1}`, {
    bg: '#78350F',
    border: '#FEF08A',
    textColor: '#E0F2FE',
    fontSize: 8.5,
    padX: 7,
    height: 15
  });

  (cs.acUnits || []).forEach((ac) => {
    drawIsoWallQuad(ctx, isoToScreen, cs.x1, ac.gy - 0.35, cs.x1, ac.gy + 0.35, 10, 23, '#E2E8F0', INK, 1.3);
  });
}

// =========================================================================
// 4. TRUNG TÂM: TRATTORIA MOCHI, LÒ PIZZA CỦI ĐÁ, 16 BÀN KHĂN CARO & CỬA SỔ TAKEAWAY
// =========================================================================
function drawTrattoriaMain(ctx, state, skipSmallLabels = false) {
  const expLv = state?.expansionLv || 1;
  const cfg = getExpansionConfig(expLv);
  const hallMaxX = cfg.hallMaxX;

  // Sàn sảnh lát gạch đất nung ô vuông so le ấm áp
  drawIsoQuad(ctx, 0.0, 0.0, hallMaxX, 11.2, '#F3D9B5', INK, 2.0);
  for (let gx = 0; gx < hallMaxX; gx += 1.1) {
    for (let gy = 2.45; gy < 11.0; gy += 1.1) {
      drawIsoQuad(
        ctx,
        gx,
        gy,
        Math.min(hallMaxX, gx + 1.1),
        Math.min(11.0, gy + 1.1),
        (Math.floor(gx * 2) + Math.floor(gy * 2)) % 2 === 0 ? '#E8C59A' : '#F4D8B4',
        'rgba(154, 52, 18, 0.16)',
        0.75
      );
    }
  }

  // Sàn Bếp Chính đá cẩm thạch trắng kem
  drawIsoQuad(ctx, 0.1, 0.1, hallMaxX - 0.1, 2.5, '#F5F5F4', '#78716C', 1.4);

  // Tường vữa vàng kem Tuscany cắt lớp chuẩn (mái ngói Terracotta khít góc 0px hở + gờ tường thấp mặt tiền & hông phải!)
  drawIsoCutawayEnclosure(ctx, isoToScreen, {
    x0: 0,
    y0: 0,
    x1: hallMaxX,
    y1: 11.2,
    wallH: 48,
    lowWallH: 16,
    wallThick: 0.24,
    eaveOverhang: 0.18,
    roofColor: '#C2410C',
    roofTrim: '#9A3412',
    wallLight: '#FEF3C7',
    wallMid: '#FDE6C4',
    wallDark: '#E5C69B',
    plinthColor: '#A8A29E',
    postColor: '#78350F',
    backNorth: true,
    backWest: true,
    frontSouth: true,
    frontEast: !(expLv >= 2 && Boolean(state?.kaiten?.unlocked)),
    door: { side: 'south', start: 2.9, end: 4.9 },
    style: 'italy'
  });

  // Mảng gạch đỏ lộ thiên tinh tế ở góc tường trái Trattoria
  const cornerP = isoToScreen(0.2, 0.05);
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(cornerP.x - 6, cornerP.y - 26, 7, 3.5);
  ctx.fillRect(cornerP.x + 2, cornerP.y - 21, 7, 3.5);
  ctx.fillRect(cornerP.x - 4, cornerP.y - 16, 7, 3.5);

  // LÒ NƯỚNG PIZZA CỦI ĐÁ (FORNO A LEGNA) — Khối vòm gạch đỏ, ống khói, đống củi khô & xẻng nướng Pizza!
  const ovenP = isoToScreen(5.8, 0.65);
  ctx.save();
  drawContactShadow(ctx, ovenP.x, ovenP.y + 5, 36, 15);
  // Bệ đá vòm lò
  ctx.fillStyle = '#D6D3D1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(ovenP.x - 28, ovenP.y - 8, 56, 14, 4);
  ctx.fill();
  ctx.stroke();
  // Đống củi khô xếp bên hông lò
  for (let l = 0; l < 3; l++) {
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(ovenP.x - 32, ovenP.y + 1 - l * 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Vòm gạch đỏ xây nổi
  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.arc(ovenP.x, ovenP.y - 8, 27, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Ống khói gạch
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(ovenP.x - 6, ovenP.y - 52, 12, 20);
  ctx.strokeRect(ovenP.x - 6, ovenP.y - 52, 12, 20);
  // Miệng lò rực lửa vàng-cam
  ctx.fillStyle = '#450A0A';
  ctx.beginPath();
  ctx.arc(ovenP.x, ovenP.y - 6, 13, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.arc(ovenP.x, ovenP.y - 6, 9, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(ovenP.x, ovenP.y - 6, 5, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // Xẻng gỗ nướng Pizza (Pizza Peel) dựng bên phải lò
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ovenP.x + 28, ovenP.y + 4);
  ctx.lineTo(ovenP.x + 34, ovenP.y - 26);
  ctx.stroke();
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.ellipse(ovenP.x + 34, ovenP.y - 28, 6, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Bàn đá cẩm thạch nhào bột trắng + khay cà chua/phô mai/húng quế
  drawIsoBox(ctx, 2.8, 1.85, 8.8, 2.35, 16, '#FFFDF9', '#E7E5E4', '#D6D3D1', INK, 1.5);
  const prepP = isoToScreen(4.6, 2.05);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(prepP.x - 16, prepP.y - 21, 7, 4);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(prepP.x - 7, prepP.y - 21, 7, 4);
  ctx.fillStyle = '#15803D';
  ctx.fillRect(prepP.x + 2, prepP.y - 21, 7, 4);

  // Quầy Lễ Tân gỗ sồi + sổ đặt bàn
  drawIsoBox(ctx, 1.4, 9.3, 2.8, 10.1, 18, '#B45309', '#92400E', '#78350F', INK, 1.5);

  // 16 BÀN ĂN KHĂN TRẢI BÀN KẺ CARO ĐỎ-TRẮNG RỦ MÉP 4 CẠNH + CHỈ HIỆN TỐI ĐA 2 NHÃN MỞ BÀN KẾ TIẾP!
  let lockedBadgesShown = 0;
  SUSHI_TABLES.forEach((t) => {
    const st = state?.tables?.[t.id];
    if ((t.reqExp || 1) > expLv) return;
    const p = isoToScreen(t.gx, t.gy);
    if (!st?.unlocked) {
      // Chỉ vẽ khung gạch mờ nhẹ trên sàn tầng dưới!
      drawIsoQuad(ctx, t.gx - 0.62, t.gy - 0.52, t.gx + 0.62, t.gy + 0.52, 'rgba(180,83,9,0.08)', 'rgba(154,52,18,0.35)', 1.1);
      if (!skipSmallLabels && lockedBadgesShown < 1) {
        lockedBadgesShown++;
        drawPastelSign(ctx, p.x, p.y + 4, `Mở ${formatCurrency(t.unlockCost, 1)}`, null, '#B45309');
      }
      return;
    }

    // Ghế gỗ tựa thanh mảnh hai bên bàn
    drawIsoBox(ctx, t.gx - 0.72, t.gy - 0.22, t.gx - 0.44, t.gy + 0.22, 11, '#A16207', '#78350F', '#451A03', INK, 1.1);
    drawIsoBox(ctx, t.gx + 0.44, t.gy - 0.22, t.gx + 0.72, t.gy + 0.22, 11, '#A16207', '#78350F', '#451A03', INK, 1.1);

    // Bàn phủ khăn kẻ caro đỏ-trắng rủ mép có bóng tiếp đất
    const lv = st.level || 1;
    const clothBase = lv >= 30 ? '#FEF08A' : '#FFFDF9';
    drawIsoBox(ctx, t.gx - 0.54, t.gy - 0.46, t.gx + 0.54, t.gy + 0.46, 15, clothBase, '#DC2626', '#991B1B', INK, 1.4);
    drawIsoQuad(ctx, t.gx - 0.46, t.gy - 0.38, t.gx, t.gy, '#EF4444');
    drawIsoQuad(ctx, t.gx, t.gy, t.gx + 0.46, t.gy + 0.38, '#EF4444');
    // Chai dầu ô-liu xanh, hũ gia vị & nến nhỏ
    ctx.fillStyle = '#15803D';
    ctx.fillRect(p.x - 9, p.y - 23, 3.2, 6.5);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(p.x + 6.5, p.y - 21.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // THỀM ĐÓN KHÁCH LIỀN MẠCH VỈA HÈ PIAZZA + CỔNG CHÍNH & BIỂN HIỆU TRATTORIA MOCHI GẮN ĐỈNH MÁI HIÊN!
  drawDoorPorchAndThreshold(ctx, isoToScreen, {
    x0: 2.9,
    y0: 11.15,
    x1: 4.9,
    y1: 12.35,
    matX0: 3.15,
    matY0: 11.2,
    matX1: 4.65,
    matY1: 11.8,
    stoneFill: '#F2E3CE',
    matFill: '#9A3412',
    matStroke: '#FEF3C7'
  });
  drawStripedAwning(ctx, 2.75, 10.85, 5.05, 11.55, 34, '#C2410C', '#FFFDF9', 6);
  const signP = isoToScreen(3.9, 11.12);
  drawArchitecturalSignboard(ctx, signP.x, signP.y - 54, 'TRATTORIA MOCHI', {
    bg: '#4A3322',
    border: '#FACC15',
    textColor: '#FEF08A',
    fontSize: 9.5,
    padX: 11,
    height: 18
  });

  // LINE XẾP HÀNG COZY PHONG CÁCH Ý (Nền kem đá + trụ sắt rèn đen + dây nhung đỏ vang!)
  drawCozyQueueLane(ctx, isoToScreen, {
    x0: -6.4,
    y0: 11.72,
    x1: 3.05,
    y1: 12.58,
    ropeEdge: 'south',
    postCount: 6,
    style: 'italy'
  });
  const qSign = isoToScreen(-6.95, 12.15);
  ctx.save();
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(qSign.x - 1.8, qSign.y - 22, 3.6, 22);
  ctx.restore();
  drawArchitecturalSignboard(ctx, qSign.x, qSign.y - 28, 'LỐI XẾP HÀNG', {
    bg: '#1E293B',
    border: '#FACC15',
    textColor: '#FFF8EE',
    fontSize: 7.8,
    padX: 6,
    height: 14
  });

  // CỬA SỔ PIZZA MANG ĐI KHỚP CHẶT TRỤC TƯỜNG MẶT TIỀN (gy: 10.95..11.26 — KHÔNG trồi vào sàn ăn hay vỉa hè!)
  const tw = TAKEAWAY_AREA;
  if (state?.takeaway?.unlocked) {
    drawIsoBox(ctx, tw.x0, 10.95, tw.x1, 11.26, 20, '#FEF3C7', '#E5C69B', '#D6B080', INK, 1.5);
    drawStripedAwning(ctx, tw.x0 - 0.05, 11.02, tw.x1 + 0.05, 11.68, 26, '#15803D', '#FFFDF9', 6);
    const boxP = isoToScreen(tw.gx, 11.15);
    for (let b = 0; b < 3; b++) {
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 1.2;
      ctx.fillRect(boxP.x - 9, boxP.y - 22 - b * 3.2, 18, 3.2);
      ctx.strokeRect(boxP.x - 9, boxP.y - 22 - b * 3.2, 18, 3.2);
    }
    // Bến đội 8 xe Vespa có mái che sọc xanh-trắng & 8 ô đỗ chuẩn
    drawStonePath(ctx, isoToScreen, DELIVERY_DOCK.x0, DELIVERY_DOCK.y0, DELIVERY_DOCK.x1, DELIVERY_DOCK.y1, '#E7E5E4');
    drawIsoQuad(ctx, DELIVERY_DOCK.x0, DELIVERY_DOCK.y0, DELIVERY_DOCK.x1, DELIVERY_DOCK.y1, null, INK, 1.5);
    DELIVERY_DOCK.slots.forEach((sl) => {
      drawIsoQuad(ctx, sl.gx - 0.52, sl.gy - 0.6, sl.gx + 0.52, sl.gy + 0.6, null, 'rgba(220,38,38,0.45)', 1.1);
    });
    drawStripedAwning(ctx, DELIVERY_DOCK.x0 + 0.2, DELIVERY_DOCK.y0 - 0.15, DELIVERY_DOCK.x1 - 0.2, DELIVERY_DOCK.y0 + 0.7, 26, '#0284C7', '#FFFDF9', 8);
  } else {
    const tp = isoToScreen(tw.gx, 11.4);
    drawPastelSign(ctx, tp.x, tp.y, 'Pizza Mang Đi', `Mở ${formatCurrency(tw.unlockCost, 1)}`, '#DC2626');
  }

  if (expLv < 4) {
    const nextCost = getNextExpansionCost(expLv, 1);
    const ep = isoToScreen(hallMaxX + 0.8, 5.5);
    drawPastelSign(ctx, ep.x, ep.y, `Mở Rộng Cấp ${expLv + 1}`, formatCurrency(nextCost, 1), '#15803D');
  }
}

// =========================================================================
// 5. BAR ANTIPASTI, BẾP NÓNG PASTA & 5 PHÂN KHU MỞ RỘNG CẮT LỚP CHI TIẾT CAO
// =========================================================================
function drawItalyExpansionsAndZones(ctx, state) {
  // A) QUẦY BAR ĐÁ CẨM THẠCH OSTERIA & ANTIPASTI CHUẨN Ý (XÓA 100% BĂNG CHUYỀN KIM LOẠI! Hình chữ U đá cẩm thạch viền gốm xanh Majolica!)
  const k = KAITEN_AREA;
  if (state?.kaiten?.unlocked) {
    // Sàn gạch đất nung Terracotta + gờ tường cắt lớp nới rộng (+1.1 ô Đông & Nam -> 14 ghế bar nằm lọt trong sàn cách tường >= 0.68 ô!)
    drawIsoQuad(ctx, k.x0, k.y0, k.x1, k.y1, '#F3DEC0', INK, 1.8);
    drawIsoBox(ctx, k.x0, 11.0, k.x0 + 0.2, k.y1, 16, '#A8A29E', '#FDE6C4', '#E5C69B', INK, 1.4);
    drawIsoBox(ctx, k.x0, k.y1 - 0.2, k.x1, k.y1, 16, '#A8A29E', '#FDE6C4', '#E5C69B', INK, 1.4);
    drawIsoBox(ctx, k.x1 - 0.2, k.y0, k.x1, k.y1, 16, '#A8A29E', '#FDE6C4', '#E5C69B', INK, 1.4);

    // Quầy Bar hình chữ U bằng đá cẩm thạch trắng kem viền gạch gốm xanh Địa Trung Hải (Majolica)
    const bx0 = k.trackX0 - 0.15;
    const by0 = k.trackY0 - 0.15;
    const bx1 = k.trackX1 + 0.15;
    const by1 = k.trackY1 + 0.15;
    // Cánh trái, cánh phải và cạnh dưới chữ U (chừa hở phía Bắc cho Đầu bếp Pizzaiolo đứng bên trong phục vụ 14 ghế bar!)
    drawIsoBox(ctx, bx0, by0, bx0 + 0.62, by1, 17, '#FFFDF9', '#0284C7', '#0369A1', INK, 1.4);
    drawIsoBox(ctx, bx1 - 0.62, by0, bx1, by1, 17, '#FFFDF9', '#0284C7', '#0369A1', INK, 1.4);
    drawIsoBox(ctx, bx0, by1 - 0.62, bx1, by1, 17, '#FFFDF9', '#0284C7', '#0369A1', INK, 1.4);

    // Bày cố định trang nhã trên mặt đá cẩm thạch: thớt phô mai, bát ô-liu, bình dầu ô-liu, ly rượu vang & chồng đĩa gốm Ý
    const boardP = isoToScreen(bx0 + 0.3, by0 + 1.2);
    ctx.save();
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.fillRect(boardP.x - 6, boardP.y - 21, 12, 6);
    ctx.strokeRect(boardP.x - 6, boardP.y - 21, 12, 6);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(boardP.x - 1, boardP.y - 19, 2.8, 0, Math.PI * 2);
    ctx.fill();
    // Bát ô-liu xanh & chai dầu ô-liu ở góc dưới chữ U
    const olP = isoToScreen((bx0 + bx1) * 0.5, by1 - 0.3);
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.ellipse(olP.x - 10, olP.y - 19, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#047857';
    ctx.fillRect(olP.x + 4, olP.y - 25, 3.5, 7);
    // Ly rượu vang đỏ & chồng đĩa gốm Ý trên cánh phải chữ U
    const wP = isoToScreen(bx1 - 0.3, by0 + 1.8);
    ctx.fillStyle = '#9F1239';
    ctx.beginPath();
    ctx.arc(wP.x, wP.y - 22, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = '#0284C7';
    ctx.beginPath();
    ctx.ellipse(wP.x + 8, wP.y - 19, 5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const seats = state.kaiten.seats || 4;
    KAITEN_SEATS.forEach((s, idx) => {
      const sp = isoToScreen(s.gx, s.gy);
      const isOpen = idx < seats;
      ctx.save();
      ctx.strokeStyle = isOpen ? '#B45309' : 'rgba(180,83,9,0.3)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y + 1);
      ctx.lineTo(sp.x, sp.y - 6);
      ctx.stroke();
      ctx.fillStyle = isOpen ? '#9F1239' : 'rgba(159,18,57,0.22)';
      ctx.strokeStyle = isOpen ? INK : 'rgba(74,53,37,0.28)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y - 7, 7.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  } else {
    drawIsoQuad(ctx, k.x0, k.y0, k.x1, k.y1, 'rgba(229,221,210,0.55)', '#78716C', 1.4);
    const kp = isoToScreen(k.gx, k.gy);
    drawPastelSign(ctx, kp.x, kp.y, 'Quầy Bar Osteria', `Mở ${formatCurrency(k.unlockCost, 1)}`, '#0369A1');
  }

  // B) GIAN BẾP NÓNG PASTA & ESPRESSO (Khép kín có tường, bếp đồng thau, 2 nồi đồng, giá treo chảo & máy Espresso bạc-đỏ!)
  const hk = HOT_KITCHEN_AREA;
  if (state?.hotKitchen?.unlocked) {
    drawIsoQuad(ctx, hk.x0, hk.y0, hk.x1, hk.y1, '#FEF3C7', INK, 1.8);
    drawIsoBox(ctx, hk.x0, hk.y0 - 0.35, hk.x1, hk.y0 + 0.05, 42, '#FEF3C7', '#FDE6C4', '#E5C69B', INK, 1.6);
    drawIsoBox(ctx, hk.x0 + 0.4, hk.y0 + 0.4, hk.x1 - 0.4, hk.y0 + 1.45, 18, '#F59E0B', '#B45309', '#92400E', INK, 1.5);
    // 2 nồi đồng lớn luộc mì + chảo sốt cà chua đỏ
    [hk.x0 + 1.1, hk.x0 + 2.3].forEach((px) => {
      const pp = isoToScreen(px, hk.y0 + 0.9);
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(pp.x, pp.y - 21, 7.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    const panP = isoToScreen(hk.x0 + 3.5, hk.y0 + 0.9);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.ellipse(panP.x, panP.y - 20, 6.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Máy pha Espresso Ý bạc-đỏ bóng loáng
    const ep = isoToScreen(hk.x1 - 0.95, hk.y0 + 0.9);
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(ep.x - 8, ep.y - 31, 16, 14);
    ctx.strokeRect(ep.x - 8, ep.y - 31, 16, 14);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(ep.x - 6, ep.y - 24, 12, 7);
  } else {
    drawIsoQuad(ctx, hk.x0, hk.y0, hk.x1, hk.y1, 'rgba(254,215,170,0.45)', '#C2410C', 1.4);
    const hp = isoToScreen(hk.gx, hk.gy);
    drawPastelSign(ctx, hp.x, hp.y, 'Bếp Pasta & Espresso', `Mở ${formatCurrency(hk.unlockCost, 1)}`, '#C2410C');
  }

  const ot = state?.oldTownZones || {};

  // C) CHỢ NÔNG SẢN MERCATO (Cánh Tây — 4 sạp gỗ mở có mái bạt sọc uốn lượn + sọt hàng + xe đẩy Gelato + dây cờ!)
  const mk = OLD_TOWN_AREAS.souvenirMarket;
  const mkLv = ot.souvenirMarket?.level || 0;
  drawStonePath(ctx, isoToScreen, mk.x0, mk.y0, mk.x1, mk.y1, mkLv > 0 ? '#EFE0C9' : '#D6D3D1');
  drawIsoQuad(ctx, mk.x0, mk.y0, mk.x1, mk.y1, null, INK, 1.5);
  if (mkLv > 0) {
    const stalls = [
      { x0: -8.0, y0: 2.9, c1: '#DC2626', c2: '#FFFDF9', goods: '#EF4444' }, // Sọt cà chua & chanh vàng
      { x0: -5.1, y0: 2.9, c1: '#0284C7', c2: '#FFFDF9', goods: '#38BDF8' }, // Bình gốm vẽ tay & dầu ô-liu
      { x0: -8.0, y0: 5.8, c1: '#EA580C', c2: '#FEF3C7', goods: '#FACC15' }, // Bánh mì Ciabatta & phô mai tròn
      { x0: -5.1, y0: 5.8, c1: '#15803D', c2: '#FFFDF9', goods: '#4ADE80' }  // Rau củ & gia vị Tuscany
    ];
    stalls.forEach((st) => {
      // Quầy gỗ mở + trụ gỗ 4 góc
      drawIsoBox(ctx, st.x0, st.y0, st.x0 + 2.1, st.y0 + 1.5, 11, '#D97706', '#B45309', '#78350F', INK, 1.3);
      // Bày sọt hàng màu sắc trên mặt quầy
      const gp = isoToScreen(st.x0 + 1.05, st.y0 + 0.75);
      ctx.fillStyle = st.goods;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(gp.x - 8, gp.y - 12, 4.2, 0, Math.PI * 2);
      ctx.arc(gp.x, gp.y - 13, 4.5, 0, Math.PI * 2);
      ctx.arc(gp.x + 8, gp.y - 12, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Mái bạt vải sọc uốn lượn
      drawStripedAwning(ctx, st.x0 - 0.1, st.y0 - 0.1, st.x0 + 2.2, st.y0 + 1.6, 26, st.c1, st.c2, 6);
    });
    // Xe đẩy Kem Gelato mái vòm sọc pastel ở giữa chợ
    const gelP = isoToScreen(-4.6, 5.3);
    ctx.fillStyle = '#FBCFE8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(gelP.x - 11, gelP.y - 13, 22, 11);
    ctx.strokeRect(gelP.x - 11, gelP.y - 13, 22, 11);
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(gelP.x, gelP.y - 22, 11, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dây cờ tam giác nhỏ giăng giữa 2 sạp trên
    const fA = isoToScreen(-5.2, 3.6);
    const fB = isoToScreen(-4.1, 3.6);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fA.x, fA.y - 28);
    ctx.quadraticCurveTo((fA.x + fB.x) * 0.5, (fA.y + fB.y) * 0.5 - 20, fB.x, fB.y - 28);
    ctx.stroke();
  } else {
    const mp = isoToScreen(mk.gx, mk.gy);
    drawPastelSign(ctx, mp.x, mp.y, 'Chợ Nông Sản Mercato', `Mở ${formatCurrency(mk.unlockCost, 1)}`, '#EA580C');
  }

  // D) XƯỞNG BỘT MÌ & HẦM Ủ LỚN (Đông-Bắc — 2 xưởng đá vôi + cửa vòm lộ bao bột/thùng vang + sân vạch an toàn vàng-đen!)
  const pl = OLD_TOWN_AREAS.processingPlant;
  const plLv = ot.processingPlant?.level || 0;
  drawStonePath(ctx, isoToScreen, pl.x0, pl.y0, pl.x1, pl.y1, plLv > 0 ? '#E7E5E4' : '#D6D3D1');
  drawIsoQuad(ctx, pl.x0, pl.y0, pl.x1, pl.y1, null, INK, 1.5);
  if (plLv > 0) {
    // Vạch an toàn vàng-đen trước sân xuất hàng
    for (let s = 0; s < 6; s++) {
      drawIsoQuad(ctx, 14.0 + s * 1.15, -4.1, 14.6 + s * 1.15, -3.5, s % 2 === 0 ? '#FACC15' : '#1E293B');
    }
    // Nhà xưởng cối xay đá vôi 1
    drawIsoBox(ctx, 14.2, -10.0, 17.6, -6.2, 48, '#F5EFE6', '#E7DDD0', '#D6C7B2', INK, 1.6);
    drawTerracottaRoof(ctx, 14.0, -10.2, 17.8, -6.0, 48, 22, '#B45309', '#78350F');
    // Cửa xưởng cối xay chiếu đúng mặt phẳng tường Isometric (gy = -6.2, z: 1.5..22 — 0% thò xuống sân!)
    drawIsoWallQuad(ctx, isoToScreen, 15.1, -6.2, 16.7, -6.2, 1.5, 22, '#292524', INK, 1.5);
    drawIsoWallQuad(ctx, isoToScreen, 15.25, -6.2, 15.8, -6.2, 2.2, 11, '#FFFDF9', '#78716C', 0.9);
    drawIsoWallQuad(ctx, isoToScreen, 15.95, -6.2, 16.5, -6.2, 2.2, 11, '#FEF3C7', '#78716C', 0.9);

    // Nhà xưởng hầm ủ rượu 2
    drawIsoBox(ctx, 18.2, -9.4, 21.1, -5.8, 36, '#EFE5D6', '#DECDB6', '#C2B097', INK, 1.5);
    drawTerracottaRoof(ctx, 18.0, -9.6, 21.3, -5.6, 36, 16, '#C2410C', '#9A3412');
    drawIsoWallQuad(ctx, isoToScreen, 18.95, -5.8, 20.35, -5.8, 1.5, 19, '#292524', INK, 1.5);
    drawIsoWallQuad(ctx, isoToScreen, 19.1, -5.8, 19.6, -5.8, 2.2, 10, '#92400E', '#451A03', 0.9);
    drawIsoWallQuad(ctx, isoToScreen, 19.72, -5.8, 20.22, -5.8, 2.2, 10, '#B45309', '#451A03', 0.9);
  } else {
    const pp = isoToScreen(pl.gx, pl.gy);
    drawPastelSign(ctx, pp.x, pp.y, 'Xưởng Bột Mì & Cối Xay', `Mở ${formatCurrency(pl.unlockCost, 1)}`, '#B45309');
  }

  // E) SÂN VƯỜN VIP PERGOLA VƯỜN NHO (Cánh Đông — 3 giàn gỗ Pergola phủ nho tím & hoa giấy + đài phun nước đá 2 tầng + cây cắt tỉa!)
  const gv = OLD_TOWN_AREAS.gardenVip;
  const vipOpen = Boolean(state?.vipRoom?.unlocked);
  if (vipOpen) {
    drawStonePath(ctx, isoToScreen, gv.bridge.x0, gv.bridge.y0, gv.bridge.x1, gv.bridge.y1, '#EFE0C9');
  }
  drawIsoQuad(ctx, gv.x0, gv.y0, gv.x1, gv.y1, vipOpen ? '#C7DF9B' : 'rgba(232,216,188,0.58)', vipOpen ? INK : '#92400E', 1.6);
  if (vipOpen) {
    // Lối đá vườn Ý chữ thập nối 3 giàn Pergola quanh đài phun nước (dịch đồng bộ +1.0 sang Đông!)
    drawStonePath(ctx, isoToScreen, 24.0, 1.0, 25.2, 9.8, '#EFE0C9');
    drawStonePath(ctx, isoToScreen, 21.2, 4.8, 28.0, 6.0, '#EFE0C9');

    // Đài phun nước đá 2 tầng chạm khắc ở trung tâm
    const dfp = isoToScreen(24.6, 5.4);
    drawContactShadow(ctx, dfp.x, dfp.y + 3, 28, 12);
    ctx.fillStyle = '#F5F5F4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(dfp.x, dfp.y, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(dfp.x, dfp.y - 1.5, 20, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E7E5E4';
    ctx.beginPath();
    ctx.ellipse(dfp.x, dfp.y - 11, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3 Giàn gỗ Pergola (Chòi đã mở: giàn nho + hoa giấy; Chòi chưa mở: bồn vườn Ý sỏi kem + hàng rào cây cắt tỉa, 0 ô xám trống!)
    const vipCount = state.vipRoom.tablesUnlocked || 2;
    gv.pavilions.forEach((pav, pIdx) => {
      const openPav = pIdx === 0 || (pIdx === 1 && vipCount >= 3) || (pIdx === 2 && vipCount >= 5);
      drawStonePath(ctx, isoToScreen, pav.x0, pav.y0, pav.x1, pav.y1, openPav ? '#F5EFE6' : '#EFE0C9');
      drawIsoQuad(ctx, pav.x0, pav.y0, pav.x1, pav.y1, null, openPav ? INK : '#15803D', openPav ? 1.4 : 2.2);
      if (!openPav) {
        // Bồn vườn Ý lát đá sỏi kem có hàng rào cây cắt tỉa thấp & biển gỗ nhỏ thanh lịch (KHÔNG để ô xám!)
        const pc = isoToScreen(pav.gx, pav.gy);
        drawIsoQuad(ctx, pav.x0 + 0.25, pav.y0 + 0.25, pav.x1 - 0.25, pav.y1 - 0.25, 'rgba(134,239,172,0.28)', '#16A34A', 1.2);
        drawPastelSign(ctx, pc.x, pc.y, `Giàn Pergola ${pIdx + 1}`, 'Mở trong tab VIP', '#7C3AED');
        return;
      }
      if (openPav) {
        // 4 cột gỗ trắng Pergola ở 4 góc
        [
          [pav.x0 + 0.15, pav.y0 + 0.15],
          [pav.x1 - 0.15, pav.y0 + 0.15],
          [pav.x1 - 0.15, pav.y1 - 0.15],
          [pav.x0 + 0.15, pav.y1 - 0.15]
        ].forEach(([cx, cy]) => {
          const cp = isoToScreen(cx, cy);
          ctx.fillStyle = '#FFFDF9';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.3;
          ctx.fillRect(cp.x - 2.5, cp.y - 34, 5, 34);
          ctx.strokeRect(cp.x - 2.5, cp.y - 34, 5, 34);
        });
        // Mái giàn gỗ phủ dây leo nho tím & hoa giấy rực rỡ trên đỉnh cột
        const p0 = isoToScreen(pav.x0, pav.y0);
        const p1 = isoToScreen(pav.x1, pav.y0);
        const p2 = isoToScreen(pav.x1, pav.y1);
        const p3 = isoToScreen(pav.x0, pav.y1);
        ctx.fillStyle = 'rgba(21, 128, 61, 0.72)';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y - 34);
        ctx.lineTo(p1.x, p1.y - 34);
        ctx.lineTo(p2.x, p2.y - 34);
        ctx.lineTo(p3.x, p3.y - 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Chùm nho tím & cụm hoa giấy hồng
        const pc = isoToScreen(pav.gx, pav.gy);
        ctx.fillStyle = '#7C3AED';
        [[-18, -32], [16, -30], [-4, -36]].forEach(([ox, oy]) => {
          ctx.beginPath();
          ctx.arc(pc.x + ox, pc.y + oy, 4.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#EC4899';
        [[6, -34], [-12, -28], [20, -34]].forEach(([ox, oy]) => {
          ctx.beginPath();
          ctx.arc(pc.x + ox, pc.y + oy, 4.0, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    });

    // Bàn tròn mặt đá cẩm thạch trắng có bình rượu vang & ly thủy tinh
    GARDEN_VIP_TABLES.slice(0, vipCount).forEach((vt) => {
      const vp = isoToScreen(vt.gx, vt.gy);
      drawContactShadow(ctx, vp.x, vp.y + 1, 14, 7);
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = '#CA8A04';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(vp.x, vp.y - 10, 12, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Bình rượu vang đỏ
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(vp.x - 2, vp.y - 17, 3.5, 7);
    });
    // Cây cắt tỉa Topiary & hoa Oải Hương trang trí vườn VIP
    drawTerracottaPlanter(ctx, 20.2, 0.8, true);
    drawTerracottaPlanter(ctx, 26.8, 0.8, false);
    drawLavenderCluster(ctx, 25.8, 9.6, false);
  } else {
    const vp = isoToScreen(gv.gx, gv.gy);
    drawPastelSign(ctx, vp.x, vp.y, 'VIP Pergola Vườn Nho', `Mở ${formatCurrency(gv.unlockCost, 1)}`, '#7C3AED');
  }

  // F) SÂN KHẤU VIOLIN & QUẦY BAR VANG Ý (Lùi trọn về phía sau vỉa hè — 100% 4 bàn Bistro nằm trong nền đá!)
  const sk = OLD_TOWN_AREAS.sakeStage;
  const skLv = ot.sakeStage?.level || 0;
  drawStonePath(ctx, isoToScreen, sk.x0, sk.y0, sk.x1, sk.y1, skLv > 0 ? '#F2DFC4' : '#D6D3D1');
  drawIsoQuad(ctx, sk.x0, sk.y0, sk.x1, sk.y1, null, INK, 1.5);
  if (skLv > 0) {
    // Sân khấu gạch vòm cổ điển (tọa độ tương đối theo sk!)
    drawIsoBox(ctx, sk.x0 + 0.7, sk.y0 + 0.6, sk.x1 - 0.7, sk.y0 + 2.8, 11, '#B45309', '#92400E', '#78350F', INK, 1.5);
    const stP = isoToScreen(sk.gx, sk.y0 + 0.7);
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(stP.x, stP.y - 12, 34, Math.PI, 0);
    ctx.stroke();
    // Dây đèn bóng tròn vàng ấm giăng ngang vòm sân khấu
    for (let b = 0; b <= 6; b++) {
      const ang = Math.PI + (b / 6) * Math.PI;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(stP.x + Math.cos(ang) * 32, stP.y - 12 + Math.sin(ang) * 32, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Quầy Bar Gỗ Sồi + 3 thùng rượu vang gỗ sồi đai sắt đặt ngang
    const barY0 = sk.y0 + 3.8;
    const barY1 = sk.y0 + 4.8;
    drawIsoBox(ctx, sk.x0 + 0.5, barY0, sk.x1 - 0.5, barY1, 17, '#92400E', '#78350F', '#451A03', INK, 1.5);
    [sk.x0 + 1.2, sk.gx, sk.x1 - 1.2].forEach((bx) => {
      const bp = isoToScreen(bx, barY0 + 0.5);
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(bp.x, bp.y - 21, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    // 4 bộ bàn Bistro tròn nhỏ nằm TRỌN BÊN TRONG nền đá sk (gy = sk.y1 - 1.1 < sk.y1!)
    const bistroY = sk.y1 - 1.1;
    [sk.x0 + 0.9, sk.x0 + 2.1, sk.x0 + 3.3, sk.x0 + 4.5].forEach((tx) => {
      const tp = isoToScreen(tx, bistroY);
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(tp.x, tp.y - 8, 8, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9F1239';
      ctx.beginPath();
      ctx.arc(tp.x, tp.y - 10, 2.0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    const sp = isoToScreen(sk.gx, sk.gy);
    drawPastelSign(ctx, sp.x, sp.y, 'Violin & Quầy Vang Ý', `Mở ${formatCurrency(sk.unlockCost, 1)}`, '#9F1239');
  }

  // G) HỌC VIỆN ĐẦU BẾP Ý & PHÒNG NGHỈ NV (Bọc tường vữa kem viền mái đất nung dày rõ nét + nội thất tương phản cao!)
  const lg = OLD_TOWN_AREAS.staffLounge;
  const lgLv = ot.staffLounge?.level || 0;
  drawIsoQuad(ctx, lg.x0, lg.y0, lg.x1, lg.y1, lgLv > 0 ? '#F6DFBE' : 'rgba(229,221,210,0.65)', INK, 1.8);
  if (lgLv > 0) {
    // Tường vữa kem cắt lớp chuẩn với mái đất nung Terracotta khít góc + gờ tường thấp bọc kín mặt sàn!
    drawIsoCutawayEnclosure(ctx, isoToScreen, {
      x0: lg.x0,
      y0: lg.y0,
      x1: lg.x1,
      y1: lg.y1,
      wallH: 36,
      lowWallH: 13,
      wallThick: 0.24,
      eaveOverhang: 0.18,
      roofColor: '#C2410C',
      roofTrim: '#9A3412',
      wallLight: '#FEF3C7',
      wallMid: '#FDE6C4',
      wallDark: '#E5C69B',
      plinthColor: '#A8A29E',
      postColor: '#78350F',
      backNorth: true,
      backWest: true,
      frontSouth: true,
      frontEast: true,
      door: { side: 'south', start: lg.gx - 0.75, end: lg.gx + 0.75 },
      style: 'italy'
    });
    // Bảng phấn xanh công thức Pizza & Pasta chiếu đúng mặt tường Bắc Isometric (gy = lg.y0 + 0.26)
    drawIsoWallQuad(ctx, isoToScreen, lg.gx - 0.95, lg.y0 + 0.26, lg.gx + 0.95, lg.y0 + 0.26, 12, 29, '#064E3B', '#78350F', 2.0);
    // Bàn đá cẩm thạch cán bột & tung đế Pizza
    drawIsoBox(ctx, lg.x0 + 0.65, lg.y0 + 1.35, lg.x1 - 0.65, lg.y0 + 2.25, 14, '#FFFDF9', '#D6D3D1', '#A8A29E', INK, 1.5);
    // Ghế sofa đỏ nghỉ nhân viên
    drawIsoBox(ctx, lg.x0 + 0.75, lg.y1 - 1.1, lg.x1 - 0.9, lg.y1 - 0.35, 11, '#DC2626', '#991B1B', '#7F1D1D', INK, 1.4);
  } else {
    const lp = isoToScreen(lg.gx, lg.gy);
    drawPastelSign(ctx, lp.x, lp.y, 'Học Viện Đầu Bếp Ý', `Mở ${formatCurrency(lg.unlockCost, 1)}`, '#4F46E5');
  }
}

// =========================================================================
// HÀM VẼ TOÀN BỘ MÔI TRƯỜNG TĨNH MÀN 2 (QUẢNG TRƯỜNG TUSCANY — TRATTORIA Ý)
// =========================================================================
export function drawItalyTuscanyEnvironment(ctx, state, th, skipSmallLabels = false) {
  // 1) Nền đồi cỏ nắng ấm vùng quê Tuscany
  const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  bgGrad.addColorStop(0, th.grassTop || '#D9E5A3');
  bgGrad.addColorStop(0.55, th.grassMid || '#C5D68A');
  bgGrad.addColorStop(1, th.grassBot || '#B1C472');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Hoa dại & lối mòn đất nắng ở rìa vùng quê Tuscany
  for (let i = 0; i < 85; i++) {
    const fx = (i * 197 + 43) % WORLD_W;
    const fy = (i * 131 + 29) % WORLD_H;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(250,204,21,0.48)' : i % 3 === 1 ? 'rgba(167,139,250,0.42)' : 'rgba(255,253,249,0.45)';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // 1B) Thị trấn Tuscany 4 hướng: Đồi quê Val d'Orcia, Tháp Chuông Campanile, Vườn Nho bậc thang & Kênh Đá Cổ + Cầu Vòm!
  drawTuscanyTownBackdrop(ctx);

  // Bờ tường đá thấp vùng quê Tuscany & cuộn rơm tròn vàng lấp đầy các vùng cỏ rìa
  drawRusticStoneWall(ctx, -14.2, -13.6, -3.5, -13.1);
  drawRusticStoneWall(ctx, 13.5, -13.6, 25.5, -13.1);
  drawHayBale(ctx, -12.6, -9.8);
  drawHayBale(ctx, -11.4, -8.5);
  drawHayBale(ctx, 24.4, -7.8);
  drawHayBale(ctx, 25.8, -6.2);

  // 2) Quảng trường lát đá cuội, Đại lộ xuyên suốt, Dãy phố Ý đối diện & Bãi đỗ xe Fiat 500
  drawPiazzaAndParking(ctx, state?.parking?.slots || 3);

  // 2B) Lối đá cuội & 4 Lô Quy Hoạch Cánh Mở Rộng Tuscany (Pasta Fresca + Gelateria + Pasticceria + Enoteca)
  drawItalyWingsGround(ctx, state);

  // 3) 4 Khu Nông Trại Tuscany & Hầm Kho Lạnh Ý Độc Lập
  drawItalyFarmAndCellar(ctx, state);

  // 4) Trung Tâm Trattoria Mochi (4 Cấp Mở Rộng + Cửa Sổ Pizza Mang Đi đúng mặt tiền)
  drawTrattoriaMain(ctx, state, skipSmallLabels);

  // 5) Quầy Bar Osteria, Bếp Pasta/Espresso & 5 Phân Khu Mở Rộng Cắt Lớp
  drawItalyExpansionsAndZones(ctx, state);

  // 6) Hàng cây Bách Ý (Cypress), Cây Ô-liu, Oải Hương, Chậu Chanh & Đèn đường (LỌC 100% QUA isItalyTreeClear margin=1.8!)
  [
    { gx: -11.8, gy: -12.8, kind: 'cypress', sc: 1.08 },
    { gx: -10.3, gy: -13.6, kind: 'cypress', sc: 0.94 },
    { gx: 13.8, gy: -12.8, kind: 'cypress', sc: 1.08 },
    { gx: 23.8, gy: -11.8, kind: 'cypress', sc: 1.04 },
    { gx: 28.0, gy: 15.2, kind: 'cypress', sc: 1.08 },
    { gx: -13.2, gy: 9.6, kind: 'olive', sc: 1.04 },
    { gx: -1.6, gy: -14.0, kind: 'olive', sc: 0.98 },
    { gx: 14.5, gy: -13.8, kind: 'olive', sc: 1.0 },
    { gx: 24.5, gy: -10.2, kind: 'olive', sc: 0.92 }
  ].forEach((tr) => {
    if (!isItalyTreeClear(tr.gx, tr.gy, 1.8)) return;
    if (tr.kind === 'cypress') drawCypressTree(ctx, tr.gx, tr.gy, tr.sc);
    else drawOliveTree(ctx, tr.gx, tr.gy, tr.sc);
  });

  drawLavenderCluster(ctx, -9.2, 1.2, false);
  drawLavenderCluster(ctx, -9.2, 9.2, true);
  drawLavenderCluster(ctx, 0.9, -5.2, false);
  drawLavenderCluster(ctx, 7.6, -5.2, true);
  drawLavenderCluster(ctx, -12.4, -6.4, true);

  // Chậu đất nung trồng cây chanh vàng & hoa phong lữ đỏ dọc vỉa hè Piazza
  drawTerracottaPlanter(ctx, -7.0, 11.4, true);
  drawTerracottaPlanter(ctx, -2.0, 11.4, false);
  drawTerracottaPlanter(ctx, 6.4, 11.4, true);

  // 6B) Tầng 5B: Sảnh Mì Tươi Pasta Fresca + Biệt thự & cây rìa Tuscany (Y-Sorted sạch 0% đè lô quy hoạch!)
  const townItems = [];
  const pushTown = (col, row, draw) => townItems.push({ depth: col + row, draw });
  pushTown(PASTA_WING_CONFIG.gx, PASTA_WING_CONFIG.gy, () => drawPastaWingBuilding(ctx, state, skipSmallLabels));
  pushTown(-15.0, 25.5, () => drawTuscanyVilla(ctx, -17.0, 23.6, -13.0, 27.4, '#FDE68A'));
  pushTown(-10.0, 25.5, () => drawTuscanyVilla(ctx, -12.0, 23.6, -8.0, 27.4, '#FECDD3'));
  [
    { gx: 36.8, gy: -3.5, kind: 'cypress', sc: 1.02 },
    { gx: 37.2, gy: 15.6, kind: 'olive', sc: 0.96 },
    { gx: 38.2, gy: 24.4, kind: 'cypress', sc: 1.02 },
    { gx: 22.5, gy: 25.5, kind: 'olive', sc: 1.0 },
    { gx: -24.2, gy: -3.5, kind: 'cypress', sc: 1.06 },
    { gx: -23.5, gy: 5.5, kind: 'olive', sc: 1.02 },
    { gx: -22.2, gy: 12.2, kind: 'cypress', sc: 1.04 }
  ].forEach((tr) => {
    if (!isItalyTreeClear(tr.gx, tr.gy, 1.8)) return;
    pushTown(tr.gx, tr.gy, () =>
      tr.kind === 'cypress' ? drawCypressTree(ctx, tr.gx, tr.gy, tr.sc) : drawOliveTree(ctx, tr.gx, tr.gy, tr.sc)
    );
  });

  townItems.sort((a, b) => a.depth - b.depth);
  townItems.forEach((it) => it.draw());

  // Cột đèn sắt rèn 2 bóng cổ điển Châu Âu dọc Piazza — lọc BẮT BUỘC qua isItalyTreeClear(lx, ly, 1.8) & XÓA đèn sát góc Bar Antipasti!
  [
    { gx: -8.4, gy: 13.35 },
    { gx: 0.7, gy: 13.35 },
    { gx: 8.2, gy: 13.35 },
    { gx: 24.4, gy: 13.35 }
  ].forEach((lm) => {
    if (isItalyTreeClear(lm.gx, lm.gy, 1.8)) {
      drawDoubleStreetLamp(ctx, lm.gx, lm.gy);
    }
  });
}
