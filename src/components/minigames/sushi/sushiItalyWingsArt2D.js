// Đồ Họa 2D Vector Isometric Cắt Lớp + Sprite Cache 2.5x-3x cho Cánh Mở Rộng Quảng Trường Tuscany (loc_1):
// - Phase 1 Ý: Sảnh Mì Tươi Pasta Fresca (pasta_wing)
// - 3 Lô Quy Hoạch Sẵn: Tiệm Kem Gelateria, Tiệm Bánh Pasticceria, Hầm Tiệc Vang Enoteca

import { isoToScreen, formatCurrency } from './sushiConfig';
import { PASTA_WING_CONFIG, ITALY_FUTURE_WING_PLOTS } from './sushiWingsConfig';
import {
  ART_INK,
  drawStonePath,
  drawIsoBoxShaded,
  drawIsoCutawayEnclosure,
  drawDoorPorchAndThreshold,
  drawCozyQueueLane,
  drawArchitecturalSignboard
} from './sushiArtUtils';
import { getPerfProfile, subscribePerfMode } from '../../../utils/perfConfig';

const INK = ART_INK;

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

function box(ctx, x0, y0, x1, y1, h, top, left, right, lw = 1.4) {
  drawIsoBoxShaded(ctx, isoToScreen, x0, y0, x1, y1, h, top, left, right, INK, lw);
}

// Lô đất quy hoạch rào trụ đá thấp Tuscany gọn đẹp
function drawItalyFencedPlot(ctx, x0, y0, x1, y1) {
  quad(ctx, x0, y0, x1, y1, '#EFE4D0', '#9A7B56', 1.7);
  const corners = [
    [x0 + 0.18, y0 + 0.18],
    [x1 - 0.18, y0 + 0.18],
    [x1 - 0.18, y1 - 0.18],
    [x0 + 0.18, y1 - 0.18]
  ];
  const pts = corners.map(([gx, gy]) => isoToScreen(gx, gy));
  ctx.save();
  ctx.strokeStyle = '#78716C';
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
    ctx.fillStyle = '#D6D3D1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(p.x - 3, p.y - 14, 6, 14);
    ctx.strokeRect(p.x - 3, p.y - 14, 6, 14);
  });
  ctx.restore();
}

// =========================================================================
// TẦNG 3-4: LỐI ĐÁ CUỘI TUSCANY NỐI SẢNH PASTA FRESCA & 3 LÔ QUY HOẠCH Ý
// =========================================================================
export function drawItalyWingsGround(ctx, state) {
  const pw = state?.wings?.pasta_wing;
  const cfg = PASTA_WING_CONFIG;

  // Lối đi lát đá cuội Tuscany từ vỉa hè Piazza lên cửa Sảnh Pasta Fresca
  drawStonePath(ctx, isoToScreen, -16.4, 3.4, -14.4, 11.4, '#EFE0C9', 'rgba(74,53,37,0.22)');

  // Nếu Sảnh Pasta chưa mở -> lô đất quy hoạch rào trụ đá + nét mờ hình bát mì Pasta ở giữa
  if (!pw?.unlocked) {
    drawItalyFencedPlot(ctx, cfg.x0, cfg.y0, cfg.x1, cfg.y1);
    const cp = isoToScreen(cfg.gx, cfg.gy + 0.5);
    ctx.save();
    ctx.strokeStyle = 'rgba(154, 52, 18, 0.28)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(cp.x, cp.y, 26, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cp.x - 14, cp.y - 2);
    ctx.quadraticCurveTo(cp.x, cp.y + 6, cp.x + 14, cp.y - 2);
    ctx.stroke();
    ctx.restore();
  }

  // 3 Lô đất quy hoạch sẵn cho Phase 2 (Gelateria), Phase 3 (Pasticceria), Phase 4 (Enoteca)
  ITALY_FUTURE_WING_PLOTS.forEach((fp) => {
    drawItalyFencedPlot(ctx, fp.x0, fp.y0, fp.x1, fp.y1);
  });
}

// =========================================================================
// TẦNG 5: KIẾN TRÚC CẮT LỚP SẢNH MÌ TƯƠI PASTA FRESCA (KHI ĐÃ MỞ KHÓA!)
// =========================================================================
export function drawPastaWingBuilding(ctx, state, skipSmallLabels = false) {
  const pw = state?.wings?.pasta_wing;
  if (!pw?.unlocked) return;
  const cfg = PASTA_WING_CONFIG;
  const { x0, y0, x1, y1 } = cfg;

  // 1) Nền sàn gạch đất nung Terracotta ô vuông so le ấm nắng Tuscany
  quad(ctx, x0, y0, x1, y1, '#F3D9B5', INK, 2.0);
  for (let gx = x0; gx < x1; gx += 1.1) {
    for (let gy = y0 + 2.2; gy < y1; gy += 1.1) {
      quad(
        ctx,
        gx,
        gy,
        Math.min(x1, gx + 1.1),
        Math.min(y1, gy + 1.1),
        (Math.floor(gx * 2) + Math.floor(gy * 2)) % 2 === 0 ? '#E8C59A' : '#F4D8B4',
        'rgba(154, 52, 18, 0.14)',
        0.75
      );
    }
  }
  // Nền khu bếp cán mì đá cẩm thạch trắng kem
  quad(ctx, x0 + 0.25, y0 + 0.25, x1 - 0.25, y0 + 2.35, '#F5F5F4', 'rgba(120,113,108,0.28)', 1.0);

  // 2) Tường vữa vàng kem cắt lớp chuẩn + Mái ngói ống Terracotta khít góc + Gờ tường thấp bọc mặt tiền & hông Đông!
  drawIsoCutawayEnclosure(ctx, isoToScreen, {
    x0,
    y0,
    x1,
    y1,
    wallH: 46,
    lowWallH: 15,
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
    door: { side: 'south', start: -16.3, end: -14.5 },
    style: 'italy'
  });

  // Mảng gạch nung đỏ lộ thiên tinh tế ở góc tường Tây-Bắc
  const brickP = isoToScreen(x0 + 0.35, y0 + 0.3);
  ctx.save();
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(brickP.x - 5, brickP.y - 26, 7, 3.2);
  ctx.fillRect(brickP.x + 3, brickP.y - 21, 7, 3.2);
  ctx.fillRect(brickP.x - 3, brickP.y - 16, 7, 3.2);
  ctx.restore();

  // 3) KHU BẾP CÁN MÌ MỞ (Bàn gỗ rắc bột mì trắng + cây cán bột + giá phơi mì vàng óng + 2 nồi đồng + chảo sốt đỏ!)
  const ka = cfg.kitchenArea;
  box(ctx, ka.x0, ka.y0, ka.x1, ka.y1, 18, '#E7C89C', '#C49A6C', '#9E7447', 1.5);
  // Lớp bột mì trắng mịn + cây cán bột trên bàn gỗ bên trái
  const doughP = isoToScreen(ka.x0 + 1.35, ka.y0 + 0.85);
  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 249, 0.88)';
  ctx.beginPath();
  ctx.ellipse(doughP.x, doughP.y - 20, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(doughP.x - 10, doughP.y - 23);
  ctx.lineTo(doughP.x + 10, doughP.y - 17);
  ctx.stroke();
  ctx.restore();

  // Giá gỗ phơi những dải mì tươi vàng óng đặc trưng xưởng Pasta Ý!
  const rackP = isoToScreen(ka.x0 + 3.2, ka.y0 + 0.55);
  ctx.save();
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(rackP.x - 12, rackP.y - 18);
  ctx.lineTo(rackP.x - 12, rackP.y - 38);
  ctx.lineTo(rackP.x + 12, rackP.y - 38);
  ctx.lineTo(rackP.x + 12, rackP.y - 18);
  ctx.stroke();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 1.6;
  for (let s = -8; s <= 8; s += 4) {
    ctx.beginPath();
    ctx.moveTo(rackP.x + s, rackP.y - 37);
    ctx.lineTo(rackP.x + s, rackP.y - 23);
    ctx.stroke();
  }
  ctx.restore();

  // 2 nồi đồng lớn luộc mì + chảo sốt cà chua đỏ bên phải bếp
  [ka.x1 - 2.2, ka.x1 - 1.2].forEach((px) => {
    const pp = isoToScreen(px, ka.y0 + 0.85);
    ctx.save();
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(pp.x, pp.y - 20, 8.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.ellipse(pp.x, pp.y - 20.5, 5.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  const sauceP = isoToScreen(ka.x1 - 0.5, ka.y0 + 1.0);
  ctx.save();
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(sauceP.x, sauceP.y - 19, 6.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Mặt quầy đá cẩm thạch pickupCounter đặt đĩa Pasta đã nấu xong
  box(ctx, -18.7, -4.95, -16.9, -4.45, 16, '#FFFDF9', '#E7E5E4', '#D6D3D1', 1.3);

  // 4) 6 BÀN ĂN GIA ĐÌNH Ý KHĂN TRẢI BÀN CARO XANH DƯƠNG-TRẮNG (P1..P6)
  const nextLocked = cfg.tables
    .filter((t) => !pw.tables?.[t.id]?.unlocked)
    .sort((a, b) => a.unlockCost - b.unlockCost)[0];

  cfg.tables.forEach((tbl) => {
    const st = pw.tables?.[tbl.id];
    const p = isoToScreen(tbl.gx, tbl.gy);
    if (st?.unlocked) {
      // 2 ghế gỗ mộc 2 bên bàn
      box(ctx, tbl.gx - 0.78, tbl.gy - 0.22, tbl.gx - 0.5, tbl.gy + 0.22, 10, '#A16207', '#78350F', '#451A03', 1.1);
      box(ctx, tbl.gx + 0.5, tbl.gy - 0.22, tbl.gx + 0.78, tbl.gy + 0.22, 10, '#A16207', '#78350F', '#451A03', 1.1);
      // Bàn phủ khăn caro xanh dương-trắng (phân biệt rõ với caro đỏ-trắng của Trattoria Chính!)
      const isGold = (st.level || 1) >= 30;
      box(ctx, tbl.gx - 0.56, tbl.gy - 0.44, tbl.gx + 0.56, tbl.gy + 0.44, 15, isGold ? '#FEF08A' : '#FFFDF9', '#2563EB', '#1E40AF', 1.4);
      quad(ctx, tbl.gx - 0.46, tbl.gy - 0.36, tbl.gx, tbl.gy, '#3B82F6');
      quad(ctx, tbl.gx, tbl.gy, tbl.gx + 0.46, tbl.gy + 0.36, '#3B82F6');
      // Lọ phô mai bào vàng & chai dầu ô-liu xanh trên bàn
      ctx.save();
      ctx.fillStyle = '#15803D';
      ctx.fillRect(p.x - 9, p.y - 23, 3.2, 6.5);
      ctx.fillStyle = '#FDE047';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(p.x + 6.5, p.y - 20.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      quad(
        ctx,
        tbl.gx - 0.58,
        tbl.gy - 0.42,
        tbl.gx + 0.58,
        tbl.gy + 0.42,
        'rgba(255, 248, 238, 0.34)',
        'rgba(37, 99, 235, 0.38)',
        1.3
      );
      if (!skipSmallLabels && nextLocked && nextLocked.id === tbl.id) {
        ctx.save();
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(p.x - 34, p.y - 9, 68, 18, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = '800 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Mở ${formatCurrency(tbl.unlockCost, 1)}`, p.x, p.y);
        ctx.restore();
      }
    }
  });

  // 5) Thềm đá nối liền vỉa hè + Line xếp hàng Cozy kiểu Ý (cọc sắt rèn đen + dây nhung đỏ vang) + Cổng Vòm & Biển PASTA FRESCA!
  drawDoorPorchAndThreshold(ctx, isoToScreen, {
    x0: -16.3,
    y0: y1,
    x1: -14.5,
    y1: y1 + 1.15,
    matX0: -16.0,
    matY0: y1 + 0.08,
    matX1: -14.8,
    matY1: y1 + 0.62,
    stoneFill: '#EFE0C9',
    matFill: '#9A3412',
    matStroke: '#FEF3C7'
  });
  drawCozyQueueLane(ctx, isoToScreen, {
    x0: -19.5,
    y0: y1 + 0.48,
    x1: -16.25,
    y1: y1 + 1.32,
    ropeEdge: 'south',
    postCount: 4,
    style: 'italy'
  });

  // Khung cổng vòm gạch nung Ý + Biển gỗ nâu viền vàng PASTA FRESCA gắn chính giữa đỉnh vòm
  const doorP = isoToScreen(-15.4, y1);
  ctx.save();
  ctx.strokeStyle = '#9A3412';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(doorP.x - 21, doorP.y - 2);
  ctx.lineTo(doorP.x - 21, doorP.y - 28);
  ctx.quadraticCurveTo(doorP.x, doorP.y - 44, doorP.x + 21, doorP.y - 28);
  ctx.lineTo(doorP.x + 21, doorP.y - 2);
  ctx.stroke();
  ctx.restore();
  drawArchitecturalSignboard(ctx, doorP.x, doorP.y - 46, 'PASTA FRESCA', {
    bg: '#4A3322',
    border: '#FACC15',
    textColor: '#FFF8EE',
    fontSize: 8.5,
    padX: 8,
    height: 15
  });
}

// =========================================================================
// SPRITE CACHE SUPERSAMPLED 2.5x–3.0x CHO 3 ĐĨA MÌ TƯƠI PASTA FRESCA
// =========================================================================
const pastaSpriteCache = {};
let cachedPastaScale = 0;

if (typeof window !== 'undefined') {
  subscribePerfMode(() => {
    Object.keys(pastaSpriteCache).forEach((k) => delete pastaSpriteCache[k]);
    cachedPastaScale = 0;
  });
}

function ensurePastaScaleFresh() {
  const scale = getPerfProfile().spriteScale || 2.5;
  if (cachedPastaScale && cachedPastaScale !== scale) {
    Object.keys(pastaSpriteCache).forEach((k) => delete pastaSpriteCache[k]);
  }
  cachedPastaScale = scale;
  return scale;
}

function makeHiResPastaSprite(logicalW, logicalH, drawFn) {
  const scale = ensurePastaScaleFresh();
  const pad = 3;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil((logicalW + pad * 2) * scale));
  c.height = Math.max(1, Math.ceil((logicalH + pad * 2) * scale));
  c._lw = logicalW;
  c._lh = logicalH;
  c._pad = pad;
  const g = c.getContext('2d');
  g.scale(scale, scale);
  g.translate(pad, pad);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  drawFn(g);
  return c;
}

export function getPastaDishSprite(dishId) {
  ensurePastaScaleFresh();
  const key = `pasta_${dishId}`;
  if (pastaSpriteCache[key]) return pastaSpriteCache[key];
  const c = makeHiResPastaSprite(36, 26, (g) => {
    g.translate(18, 14);
    // Đĩa gốm sứ trắng viền xanh Địa Trung Hải Majolica
    g.fillStyle = '#FFFDF9';
    g.strokeStyle = '#1D4ED8';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(0, 2, 13.5, 6.8, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    if (dishId === 'wing_ravioli_ricotta') {
      // Bánh xếp Ravioli gối vuông vàng bơ + lá xô thơm xanh
      [
        [-5, 0],
        [4, 0],
        [0, 3.2]
      ].forEach(([rx, ry]) => {
        g.fillStyle = '#FDE047';
        g.strokeStyle = '#B45309';
        g.lineWidth = 1.1;
        g.beginPath();
        g.roundRect(rx - 4, ry - 3, 8, 5.5, 1.5);
        g.fill();
        g.stroke();
      });
      g.fillStyle = '#15803D';
      g.beginPath();
      g.ellipse(0, -1, 3.2, 1.6, -0.3, 0, Math.PI * 2);
      g.fill();
    } else if (dishId === 'wing_truffle_gnocchi') {
      // Gnocchi khoai tây sốt kem trắng + lát nấm Truffle đen quý tộc
      g.fillStyle = '#FEF9C3';
      g.beginPath();
      g.ellipse(0, 1.5, 9.5, 4.6, 0, 0, Math.PI * 2);
      g.fill();
      [
        [-4.5, 1],
        [0, 2.5],
        [4.5, 1],
        [-2, -0.5],
        [2.5, -0.5]
      ].forEach(([gx, gy]) => {
        g.fillStyle = '#FDE68A';
        g.strokeStyle = '#A16207';
        g.lineWidth = 0.9;
        g.beginPath();
        g.ellipse(gx, gy, 3.2, 2.0, 0.2, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      });
      // Lát nấm Truffle đen
      g.fillStyle = '#292524';
      g.beginPath();
      g.ellipse(-1.5, 0, 3.2, 1.6, -0.2, 0, Math.PI * 2);
      g.ellipse(3, 1.5, 2.6, 1.4, 0.3, 0, Math.PI * 2);
      g.fill();
    } else {
      // Mì dẹt Tagliatelle vàng cuộn tròn + sốt bò bằm Ragù đỏ đậm + lá húng quế
      g.fillStyle = '#FACC15';
      g.strokeStyle = '#B45309';
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(0, 1.5, 9.2, 4.6, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#B91C1C';
      g.beginPath();
      g.ellipse(0, 0.5, 6.2, 3.2, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#15803D';
      g.beginPath();
      g.ellipse(1.5, -1.2, 2.6, 1.3, 0.3, 0, Math.PI * 2);
      g.fill();
    }
  });
  pastaSpriteCache[key] = c;
  return c;
}
