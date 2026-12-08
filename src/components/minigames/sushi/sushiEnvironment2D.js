// Vẽ tĩnh lên OffscreenCanvas: Phố Cổ Nhật Bản (Machiya, Ishidatami, Zebra Crosswalk, Máy bán nước),
// Khu Vườn Nhật (Ao cá Koi, Cầu gỗ đỏ Taiko-bashi, Hoa Anh Đào 4 tầng tán, Tre, Đèn đá Toro)
// & Kiến Trúc Nhà Hàng Sushi Cắt Lớp Isometric (Mái ngói Kawara, Rèm Noren, Sàn Hinoki, Chiếu Tatami, Bếp tủ kính hải sản, 8 Bàn Zabuton)
import {
  WORLD_W,
  WORLD_H,
  SUSHI_TABLES,
  SUSHI_SPOTS,
  getExpansionConfig,
  getNextExpansionCost,
  isoToScreen,
  formatCash
} from './sushiConfig';
import { FARM_AREA, FARM_PLOTS, COLD_STORAGE_SPOT } from './sushiFarmConfig';
import {
  KAITEN_AREA,
  KAITEN_SEATS,
  HOT_KITCHEN_AREA,
  VIP_BRIDGE_AREA,
  VIP_ROOM_AREA,
  VIP_TABLES
} from './sushiPhase3Config';
import { TAKEAWAY_AREA, DELIVERY_DOCK } from './sushiBusinessConfig';
import { getLocationByIndex } from './sushiLocationsConfig';
import { getPerfProfile } from '../../../utils/perfConfig';
import {
  drawKyotoWingsGround,
  drawTeppanWingBuilding,
  drawRamenWingBuilding,
  drawTeahouseWingBuilding,
  drawKaisekiWingBuilding,
  drawKyotoWingsSigns
} from './sushiWingsArt2D';
import { OLD_TOWN_AREAS } from './sushiOldTownConfig';
import { drawItalyTuscanyEnvironment } from './sushiItalyArt2D';
import {
  ART_INK,
  HIGHLIGHT_CREAM,
  shadeHex,
  drawContactShadow,
  drawWallAO,
  drawIsoBoxShaded,
  drawWoodPlanks,
  drawTatamiMats,
  drawKawaraRoof,
  drawStonePath,
  drawWarmGlow
} from './sushiArtUtils';

const INK = ART_INK;
const WARM_INK = ART_INK;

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

// Vẽ khối hộp Isometric 3D chuẩn ánh sáng Tây-Bắc (NW) + bóng tiếp đất 2 tầng + highlight sống cạnh
function drawIsoBox(ctx, gx0, gy0, gx1, gy1, h, topFill, leftFill, rightFill, stroke = INK, lw = 1.5) {
  drawIsoBoxShaded(ctx, isoToScreen, gx0, gy0, gx1, gy1, h, topFill, leftFill, rightFill, stroke, lw);
}

// Vẽ cây 4 tầng tán có chiều sâu sáng-tối theo từng bối cảnh (Anh Đào / Thông đêm / Thông biển / Neon / Lá Đỏ Momiji)
function drawSakuraTree(ctx, gx, gy, scale = 1.0, ambientType = 'sakura') {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(scale, scale);

  // Bóng đổ 2 tầng mềm rộng dưới tán cây
  drawContactShadow(ctx, 2, 4, 42, 19);

  // Thân gỗ nâu sần uốn lượn + highlight vỏ cây phía Tây-Bắc
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-6, -24, 2, -48);
  ctx.stroke();

  const barkBase = ambientType === 'neon' ? '#475569' : '#7C5138';
  ctx.strokeStyle = barkBase;
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.strokeStyle = shadeHex(barkBase, 0.25);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-2, -2);
  ctx.quadraticCurveTo(-7, -24, 0, -44);
  ctx.stroke();

  // Cành chia tán tự nhiên
  ctx.strokeStyle = barkBase;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-2, -32);
  ctx.quadraticCurveTo(-14, -40, -24, -48);
  ctx.moveTo(1, -36);
  ctx.quadraticCurveTo(12, -44, 22, -50);
  ctx.stroke();

  // 4 tầng sắc độ: Đáy bóng trầm -> Giữa chủ đạo -> Đỉnh đón sáng -> Điểm hoa/lá lấp lánh
  const palette =
    ambientType === 'maple'
      ? ['#7F1D1D', '#B91C1C', '#DC2626', '#EF4444', '#F97316', '#FDE047']
      : ambientType === 'fireflies'
      ? ['#052E16', '#14532D', '#166534', '#15803D', '#22C55E', '#86EFAC']
      : ambientType === 'ocean'
      ? ['#134E4A', '#115E59', '#0F766E', '#14B8A6', '#2DD4BF', '#CCFBF1']
      : ambientType === 'neon'
      ? ['#1E1B4B', '#312E81', '#4F46E5', '#A855F7', '#EC4899', '#FBCFE8']
      : ['#DB2777', '#EC4899', '#F472B6', '#F9A8D4', '#FBCFE8', '#FFF1F2'];

  // Tầng 1 (đáy bóng đổ)
  const shadowBlobs = [
    { x: -22, y: -46, r: 21, c: palette[0] },
    { x: 22, y: -48, r: 20, c: palette[0] },
    { x: 0, y: -50, r: 24, c: palette[1] }
  ];
  shadowBlobs.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.c;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });

  // Tầng 2 & 3 (tán giữa & tán sáng Tây-Bắc)
  const midBlobs = [
    { x: -18, y: -54, r: 21, c: palette[2] },
    { x: 18, y: -56, r: 20, c: palette[2] },
    { x: 0, y: -64, r: 25, c: palette[3] },
    { x: -10, y: -62, r: 17, c: palette[4] },
    { x: 10, y: -66, r: 15, c: palette[4] },
    { x: -4, y: -73, r: 14, c: palette[5] }
  ];
  midBlobs.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.c;
    ctx.fill();
    ctx.strokeStyle = 'rgba(74, 53, 37, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  });

  // Tầng 4: chấm hoa/lá điểm xuyết viền tán đón sáng
  ctx.fillStyle = palette[5];
  [
    [-26, -58, 3.2], [-12, -76, 3.5], [6, -78, 3.0], [22, -62, 2.8], [-2, -56, 2.6]
  ].forEach(([fx, fy, fr]) => {
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fill();
  });

  // Izakaya đêm: treo 2 đèn lồng vàng nhỏ dưới tán cây
  if (ambientType === 'fireflies') {
    [-16, 15].forEach((lx) => {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.beginPath();
      ctx.arc(lx, -34, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(lx, -34, 4, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }
  ctx.restore();
}

// Bụi tre xanh Nhật Bản
function drawBambooCluster(ctx, gx, gy) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(42,30,22,0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const stalks = [-9, -3, 4, 10];
  stalks.forEach((sx, i) => {
    const h = 44 + (i % 2) * 14;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + (i - 1.5) * 2, -h);
    ctx.stroke();
    ctx.strokeStyle = i % 2 === 0 ? '#4ADE80' : '#22C55E';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Lá tre mảnh
    ctx.fillStyle = '#86EFAC';
    ctx.beginPath();
    ctx.ellipse(sx - 6, -h + 8, 8, 3, -0.4, 0, Math.PI * 2);
    ctx.ellipse(sx + 7, -h + 4, 8, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// Đèn lồng đá Nhật (Toro)
function drawStoneLantern(ctx, gx, gy) {
  const p = isoToScreen(gx, gy);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(42,30,22,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Trụ đá
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(-5, -18, 10, 18);
  ctx.strokeRect(-5, -18, 10, 18);
  // Lồng đèn phát sáng ấm
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-7, -28, 14, 10);
  ctx.strokeRect(-7, -28, 14, 10);
  // Mái đá tam giác cong
  ctx.beginPath();
  ctx.moveTo(-13, -27);
  ctx.lineTo(0, -37);
  ctx.lineTo(13, -27);
  ctx.closePath();
  ctx.fillStyle = '#94A3B8';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Ao Cá Koi Cảnh Quan + Cầu Gỗ Đỏ Taiko-bashi (Tách biệt hoàn toàn sang cánh Tây gx: -10.2, gy: 5.0 — không bao giờ chạm Phòng VIP!)
function drawKoiPondAndGarden(ctx, th) {
  // Đá bước dạo Tobi-ishi dọc hành lang ngắm Ao Koi bên ngoài Phòng VIP
  const stones = [
    [-7.1, 2.6], [-7.1, 3.8], [-7.1, 5.0], [-7.1, 6.2], [-7.1, 7.4], [-6.6, 8.8], [-5.2, 10.0], [-3.4, 10.6]
  ];
  stones.forEach(([sx, sy]) => {
    const p = isoToScreen(sx, sy);
    ctx.save();
    ctx.fillStyle = '#D6D3D1';
    ctx.strokeStyle = WARM_INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 12, 6, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Ao Cá Koi nước xanh ngọc nhiều lớp ở gx: -10.2, gy: 5.0 (tách hẳn khỏi Phòng VIP gx >= -6.4!)
  const pc = isoToScreen(-10.2, 5.0);
  ctx.save();
  ctx.translate(pc.x, pc.y);

  // Viền đá cuội xếp chồng tự nhiên quanh ao + bóng đổ mặt nước
  const rimGrad = ctx.createRadialGradient(-18, -14, 16, 0, 0, 120);
  rimGrad.addColorStop(0, '#CBD5E1');
  rimGrad.addColorStop(1, '#64748B');
  ctx.fillStyle = rimGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 118, 60, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Đá cuội nổi quanh bờ ao kèm rêu xanh
  [
    [-108, -8, 13, 8], [-82, -42, 14, 7], [-24, -55, 16, 8], [46, -50, 15, 7],
    [104, -18, 13, 8], [86, 36, 15, 8], [16, 54, 16, 8], [-64, 42, 14, 7]
  ].forEach(([rx, ry, rw, rh], idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#94A3B8' : '#A8A29E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, rh, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (idx % 3 === 0) {
      ctx.fillStyle = 'rgba(74, 222, 128, 0.55)';
      ctx.beginPath();
      ctx.ellipse(rx - 2, ry - 2, rw * 0.45, rh * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Nước 3 tầng độ sâu (bờ cạn xanh ngọc -> giữa xanh biển -> lòng hồ xanh lam trầm)
  const waterGrad = ctx.createRadialGradient(-12, -8, 14, 4, 6, 108);
  waterGrad.addColorStop(0, shadeHex(th?.pondOuter || '#38BDF8', 0.18));
  waterGrad.addColorStop(0.55, th?.pondOuter || '#38BDF8');
  waterGrad.addColorStop(1, th?.pondInner || '#0369A1');
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, 106, 51, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Vệt phản quang mặt nước mềm & lòng hồ sâu
  ctx.fillStyle = 'rgba(2, 132, 199, 0.35)';
  ctx.beginPath();
  ctx.ellipse(6, 7, 74, 32, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-28, -14, 34, 9, -0.15, 0.2, 2.2);
  ctx.stroke();

  // Lá súng xanh & hoa sen hồng nhỏ
  const pads = [
    { x: -58, y: -10, r: 12, lotus: true },
    { x: -42, y: 12, r: 9, lotus: false },
    { x: 56, y: 8, r: 13, lotus: true },
    { x: 42, y: -14, r: 10, lotus: false }
  ];
  pads.forEach((pd) => {
    ctx.fillStyle = '#22C55E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(pd.x, pd.y, pd.r, 0.3, Math.PI * 1.9);
    ctx.lineTo(pd.x, pd.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (pd.lotus) {
      ctx.fillStyle = '#FBCFE8';
      ctx.beginPath();
      ctx.arc(pd.x, pd.y - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(pd.x, pd.y - 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Cầu gỗ đỏ uốn cong Taiko-bashi bắc ngang ao
  ctx.strokeStyle = INK;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-32, 22);
  ctx.quadraticCurveTo(0, -18, 34, -18);
  ctx.stroke();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 14;
  ctx.stroke();
  // Mặt gỗ ván cầu
  ctx.strokeStyle = '#FCA5A5';
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(-28, 19);
  ctx.quadraticCurveTo(0, -16, 30, -16);
  ctx.stroke();
  ctx.setLineDash([]);
  // Lan can đỏ 2 bên cầu
  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-32, 10);
  ctx.quadraticCurveTo(0, -30, 34, -30);
  ctx.stroke();

  ctx.restore();
}

// =========================================================================
// PHÂN KHU D (KHU VƯỜN TÁCH BIỆT HOÀN TOÀN) & PHÂN KHU C (TÒA NHÀ KHO LẠNH ĐỘC LẬP)
// =========================================================================
function drawFarmAndColdStorage(ctx, state, th) {
  const plotsState = state?.farm?.plots || {};
  const fa = FARM_AREA;

  // 1) PHÂN KHU D: Nền Khu Vườn Nguyên Liệu tách biệt hoàn toàn (gy: -12.4 .. -6.4)
  drawIsoQuad(ctx, fa.x0, fa.y0, fa.x1, fa.y1, 'rgba(229, 217, 194, 0.58)', WARM_INK, 2);

  // Lối đi đá nội bộ chữ thập sạch sẽ trong Khu Vườn & lối đá Tobi-ishi dọc trục gx=1.45 dẫn thẳng vào Cửa Trệt bên trái Kho Lạnh!
  drawIsoQuad(ctx, -3.1, -7.25, 11.4, -6.65, '#E5DDD0', 'rgba(74,53,37,0.22)', 1);
  drawIsoQuad(ctx, 0.95, -6.65, 1.95, -2.5, '#E5DDD0', 'rgba(74,53,37,0.25)', 1);

  // Hàng rào gỗ thấp bao quanh Khu Vườn (chừa Cổng Vào rộng tại gx: 0.7..2.2, gy = -6.4)
  const fenceSegs = [
    [fa.x0, fa.y0, fa.x1, fa.y0],
    [fa.x1, fa.y0, fa.x1, fa.y1],
    [fa.x0, fa.y0, fa.x0, fa.y1],
    [fa.x0, fa.y1, 0.7, fa.y1],
    [2.2, fa.y1, fa.x1, fa.y1]
  ];
  ctx.save();
  fenceSegs.forEach(([x0, y0, x1, y1]) => {
    const a = isoToScreen(x0, y0);
    const b = isoToScreen(x1, y1);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 7);
    ctx.lineTo(b.x, b.y - 7);
    ctx.stroke();
    ctx.strokeStyle = '#A46A3D';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  });
  [0.7, 2.2].forEach((gx) => {
    const gp = isoToScreen(gx, fa.y1);
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillRect(gp.x - 4, gp.y - 24, 8, 24);
    ctx.strokeRect(gp.x - 4, gp.y - 24, 8, 24);
  });
  ctx.restore();

  // 2) Khu 1: RUỘNG LÚA BẬC NƯỚC (3 thửa ruộng rõ nét + ống tre Shishi-odoshi)
  const ricePlot = FARM_PLOTS[0];
  drawIsoQuad(ctx, ricePlot.x0, ricePlot.y0, ricePlot.x1, ricePlot.y1, '#8B6B4A', WARM_INK, 2);
  const stepH = (ricePlot.y1 - ricePlot.y0 - 0.5) / 3;
  for (let r = 0; r < 3; r++) {
    const ry0 = ricePlot.y0 + 0.16 + r * (stepH + 0.09);
    const col = r === 0 ? '#7DD3FC' : r === 1 ? '#5CC2F2' : '#38BDF8';
    drawIsoQuad(ctx, ricePlot.x0 + 0.18, ry0, ricePlot.x1 - 0.18, ry0 + stepH, col, '#6B4E35', 1.3);
  }
  const spoutP = isoToScreen(ricePlot.x0 + 0.45, ricePlot.y0 + 0.35);
  ctx.save();
  ctx.strokeStyle = '#15803D';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(spoutP.x - 10, spoutP.y - 12);
  ctx.lineTo(spoutP.x + 8, spoutP.y - 4);
  ctx.stroke();
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.arc(spoutP.x + 10, spoutP.y, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3) Khu 2: VƯỜN WASABI & RAU CỦ (4 luống gỗ thẳng hàng + mương nước tưới)
  const vegPlot = FARM_PLOTS[2];
  const vegOpen = Boolean(plotsState[vegPlot.id]?.unlocked);
  drawIsoQuad(
    ctx,
    vegPlot.x0,
    vegPlot.y0,
    vegPlot.x1,
    vegPlot.y1,
    vegOpen ? '#C7AE8B' : 'rgba(217, 197, 163, 0.72)',
    WARM_INK,
    1.9
  );
  if (vegOpen) {
    for (let r = 0; r < 4; r++) {
      const ly0 = vegPlot.y0 + 0.24 + r * 1.0;
      drawIsoQuad(ctx, vegPlot.x0 + 0.25, ly0, vegPlot.x1 - 0.45, ly0 + 0.72, '#785136', '#5C3A21', 1.3);
    }
    drawIsoQuad(ctx, vegPlot.x1 - 0.32, vegPlot.y0 + 0.18, vegPlot.x1 - 0.12, vegPlot.y1 - 0.18, '#38BDF8', null, 0);
  } else {
    const bp = isoToScreen(vegPlot.gx, vegPlot.gy);
    ctx.save();
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = WARM_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bp.x - 46, bp.y - 13, 92, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = WARM_INK;
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Rau ${formatCash(vegPlot.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 4) Khu 3: GIÀN PHƠI RONG BIỂN & LUỐNG TRÀ XANH (nori_rack)
  const noriPlot = FARM_PLOTS[3];
  const noriOpen = Boolean(plotsState[noriPlot.id]?.unlocked);
  drawIsoQuad(
    ctx,
    noriPlot.x0,
    noriPlot.y0,
    noriPlot.x1,
    noriPlot.y1,
    noriOpen ? '#C9D8B6' : 'rgba(217, 197, 163, 0.72)',
    WARM_INK,
    1.9
  );
  if (noriOpen) {
    for (let k = 0; k < 2; k++) {
      const a = isoToScreen(noriPlot.x0 + 0.35, noriPlot.y0 + 0.8 + k * 1.25);
      const b = isoToScreen(noriPlot.x1 - 0.35, noriPlot.y0 + 0.8 + k * 1.25);
      ctx.save();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x, a.y - 24);
      ctx.lineTo(b.x, b.y - 24);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }
    for (let t = 0; t < 3; t++) {
      const tp = isoToScreen(noriPlot.x0 + 0.7 + t * 1.0, noriPlot.y1 - 0.65);
      ctx.save();
      ctx.fillStyle = '#22C55E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(tp.x, tp.y - 4, 11, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    const bp = isoToScreen(noriPlot.gx, noriPlot.gy);
    ctx.save();
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = WARM_INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bp.x - 48, bp.y - 13, 96, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = WARM_INK;
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Rong ${formatCash(noriPlot.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 5) Khu 4: HỒ CÁ LỚN & BẾN THUYỀN ĐÁNH CÁ ĐỘC LẬP (fish_dock — cánh Tây-Bắc Khu Vườn!)
  const dock = FARM_PLOTS[1];
  const lakeC = isoToScreen(dock.gx - 0.4, dock.gy);
  ctx.save();
  ctx.fillStyle = '#94A3B8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(lakeC.x, lakeC.y, 128, 64, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = th?.pondOuter || '#38BDF8';
  ctx.beginPath();
  ctx.ellipse(lakeC.x, lakeC.y + 2, 116, 55, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = th?.pondInner || '#0284C7';
  ctx.beginPath();
  ctx.ellipse(lakeC.x + 3, lakeC.y + 6, 86, 38, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawIsoBox(ctx, dock.x1 - 1.7, dock.gy - 0.85, dock.x1 - 0.05, dock.gy + 0.85, 8, '#C89B6E', '#9C6B3F', '#83562F', INK, 1.6);
  const iceP = isoToScreen(dock.x1 - 0.55, dock.gy - 0.3);
  ctx.save();
  ctx.fillStyle = '#E0F2FE';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(iceP.x - 10, iceP.y - 17, 20, 11);
  ctx.strokeRect(iceP.x - 10, iceP.y - 17, 20, 11);
  const boatP = isoToScreen(dock.gx - 0.8, dock.gy + 0.9);
  ctx.fillStyle = '#92400E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(boatP.x, boatP.y, 24, 9.5, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.ellipse(boatP.x, boatP.y - 1.5, 17, 6, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 6) PHÂN KHU C: TÒA NHÀ KHO LẠNH ĐỘC LẬP (Nằm riêng trên sân lát đá đệm giữa Nhà Hàng & Khu Vườn!)
  const cs = COLD_STORAGE_SPOT;
  drawIsoQuad(ctx, cs.x0 - 0.9, cs.y0 - 0.7, cs.x1 + 0.9, cs.y1 + 0.75, '#E2DDD5', WARM_INK, 1.6);
  drawIsoQuad(ctx, 3.7, cs.y1 + 0.75, 4.7, 0.1, '#D6CFC4', 'rgba(74,53,37,0.28)', 1.2);

  // Thân Tòa Nhà Kho Lạnh: tấm cách nhiệt trắng kem - xanh băng sắc nét
  drawIsoBox(ctx, cs.x0, cs.y0, cs.x1, cs.y1, 56, '#E0F2FE', '#F8FAFC', '#BAE6FD', INK, 2.0);

  // Mái ngói xanh than nhô rộng che mát Kho Lạnh
  const cm0 = isoToScreen(cs.x0 - 0.2, cs.y0 - 0.2);
  const cm1 = isoToScreen(cs.x1 + 0.2, cs.y0 - 0.2);
  const cm2 = isoToScreen(cs.x1 + 0.2, cs.y1 + 0.2);
  const cm3 = isoToScreen(cs.x0 - 0.2, cs.y1 + 0.2);
  const cmTopA = isoToScreen(cs.x0 + 0.6, cs.gy);
  const cmTopB = isoToScreen(cs.x1 - 0.6, cs.gy);
  ctx.save();
  ctx.fillStyle = '#1E3A8A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cm0.x, cm0.y - 55);
  ctx.lineTo(cmTopA.x, cmTopA.y - 76);
  ctx.lineTo(cmTopB.x, cmTopB.y - 76);
  ctx.lineTo(cm2.x, cm2.y - 55);
  ctx.lineTo(cm3.x, cm3.y - 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.moveTo(cm0.x, cm0.y - 55);
  ctx.lineTo(cm1.x, cm1.y - 55);
  ctx.lineTo(cm2.x, cm2.y - 55);
  ctx.lineTo(cmTopB.x, cmTopB.y - 76);
  ctx.lineTo(cmTopA.x, cmTopA.y - 76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Biển hiệu Bông Tuyết 2D Vector nổi bật gắn chính diện mái Kho Lạnh
  const badgeP = isoToScreen(cs.gx, cs.y1);
  ctx.fillStyle = '#0284C7';
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(badgeP.x, badgeP.y - 46, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 1.8;
  for (let a = 0; a < 3; a++) {
    const ang = (a * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(badgeP.x - Math.cos(ang) * 7, badgeP.y - 46 - Math.sin(ang) * 7);
    ctx.lineTo(badgeP.x + Math.cos(ang) * 7, badgeP.y - 46 + Math.sin(ang) * 7);
    ctx.stroke();
  }

  // Khung Cửa Kho Trượt Rộng Mở Hé (4 dãy kệ thùng hàng vẽ động theo % tồn kho trên Live Canvas!)
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(badgeP.x - 24, badgeP.y - 28, 48, 26);
  ctx.strokeRect(badgeP.x - 24, badgeP.y - 28, 48, 26);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(badgeP.x - 28, badgeP.y - 28, 8, 26);
  ctx.strokeRect(badgeP.x - 28, badgeP.y - 28, 8, 26);
  ctx.fillRect(badgeP.x + 20, badgeP.y - 28, 8, 26);
  ctx.strokeRect(badgeP.x + 20, badgeP.y - 28, 8, 26);

  // 2 khung vỏ Cục Nóng Điều Hòa bên hông phải Kho Lạnh
  (cs.acUnits || []).forEach((ac) => {
    const ap = isoToScreen(ac.gx, ac.gy);
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(ap.x - 4, ap.y - 24, 15, 14);
    ctx.strokeRect(ap.x - 4, ap.y - 24, 15, 14);
  });

  // Nhãn gọn nổi bật trên mái Tòa Nhà Kho Lạnh ("Kho Lạnh Lv.X" — không bao giờ bị tường hậu che!)
  const lblP = isoToScreen(cs.gx, cs.gy);
  ctx.fillStyle = '#E0F2FE';
  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(lblP.x - 42, lblP.y - 104, 84, 18, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0369A1';
  ctx.font = '900 10px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Kho Lạnh Lv.${state?.coldStorage?.storageLv || 1}`, lblP.x, lblP.y - 95);
  ctx.restore();
}

// Vẽ Nhà Phố Cổ Machiya lân cận ở rìa bản đồ (tạo chiều sâu thị trấn thật!)
function drawNeighborMachiya(ctx, gx0, gy0, gx1, gy1, wallColor = '#F5E6D3', th = null) {
  drawIsoBox(ctx, gx0, gy0, gx1, gy1, 68, '#E2D4C0', wallColor, '#DFCBB3', INK, 2);

  // Mái ngói âm dương Kawara có sóng ngói
  const m0 = isoToScreen(gx0 - 0.2, gy0 - 0.2);
  const m1 = isoToScreen(gx1 + 0.2, gy0 - 0.2);
  const m2 = isoToScreen(gx1 + 0.2, gy1 + 0.2);
  const m3 = isoToScreen(gx0 - 0.2, gy1 + 0.2);
  const ridgeA = isoToScreen((gx0 + gx1) * 0.5, gy0 - 0.1);
  const ridgeB = isoToScreen((gx0 + gx1) * 0.5, gy1 + 0.1);

  ctx.save();
  ctx.lineJoin = 'round';
  // Mái trái
  ctx.fillStyle = th?.roofFill || '#334155';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(m0.x, m0.y - 66);
  ctx.lineTo(ridgeA.x, ridgeA.y - 98);
  ctx.lineTo(ridgeB.x, ridgeB.y - 98);
  ctx.lineTo(m3.x, m3.y - 66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mái phải
  ctx.fillStyle = th?.roofTrim || '#475569';
  ctx.beginPath();
  ctx.moveTo(ridgeA.x, ridgeA.y - 98);
  ctx.lineTo(m1.x, m1.y - 66);
  ctx.lineTo(m2.x, m2.y - 66);
  ctx.lineTo(ridgeB.x, ridgeB.y - 98);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Đường sóng ngói trên mái phải
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i <= 5; i++) {
    const f = i / 6;
    const tx = ridgeA.x + (ridgeB.x - ridgeA.x) * f;
    const ty = ridgeA.y - 98 + (ridgeB.y - ridgeA.y) * f;
    const bx = m1.x + (m2.x - m1.x) * f;
    const by = m1.y - 66 + (m2.y - m1.y) * f;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }

  // Cửa gỗ song thưa Koshi mặt tiền
  const winC = isoToScreen((gx0 + gx1) * 0.5, gy1);
  ctx.fillStyle = '#7C5138';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(winC.x - 16, winC.y - 44, 32, 26);
  ctx.strokeRect(winC.x - 16, winC.y - 44, 32, 26);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(winC.x - 12, winC.y - 40, 24, 18);
  ctx.restore();
}

// Vẽ Đường Nhựa Phố Cổ 2 Làn, Vỉa Hè Lát Đá Ishidatami, Bãi Đỗ Xe 16 Ô & Máy Bán Nước Nhật
function drawStreetAndParking(ctx, unlockedParkingSlots, th) {
  // 1) Vỉa hè lát phiến đá Ishidatami bo góc + khe mạch + đốm rêu xanh tự nhiên
  drawStonePath(ctx, isoToScreen, -12.0, 11.2, 21.0, 13.4, th?.sidewalkA || '#E6D9C7');
  drawIsoQuad(ctx, -12.0, 11.2, 21.0, 13.4, null, WARM_INK, 1.5);

  // 2) Bãi Đỗ Xe Lớn Cánh Tây-Nam (16 ô song song 2 hàng: gx: -10.8..2.6, gy: 13.4..17.4)
  drawIsoQuad(ctx, -10.8, 13.4, 2.6, 17.4, '#CBD5E1', WARM_INK, 2);
  // Hàng rào cây bụi cắt tỉa dọc viền trái bãi xe
  for (let i = 0; i < 4; i++) {
    const bp = isoToScreen(-11.0, 13.9 + i * 0.95);
    ctx.save();
    ctx.fillStyle = '#4ADE80';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(bp.x, bp.y - 4, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 16 ô đỗ xe (ô đã mở kẻ vạch trắng + cục chặn bánh; ô chưa mở kẻ mờ)
  SUSHI_SPOTS.parkingSlots.forEach((slot, idx) => {
    const open = idx < unlockedParkingSlots;
    drawIsoQuad(
      ctx,
      slot.gx - 0.62,
      slot.gy - 0.72,
      slot.gx + 0.62,
      slot.gy + 0.72,
      open ? '#94A3B8' : 'rgba(148,163,184,0.32)',
      open ? '#FFFDF9' : 'rgba(255,253,249,0.4)',
      open ? 1.8 : 1.1
    );
    if (open) {
      drawIsoQuad(ctx, slot.gx - 0.36, slot.gy - 0.56, slot.gx + 0.36, slot.gy - 0.44, '#FACC15', INK, 1);
    }
  });

  // Biển chữ P xanh 2D
  const pSign = isoToScreen(-10.5, 17.2);
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pSign.x, pSign.y);
  ctx.lineTo(pSign.x, pSign.y - 34);
  ctx.stroke();
  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.roundRect(pSign.x - 11, pSign.y - 48, 22, 22, 5);
  ctx.fill();
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#FFFDF9';
  ctx.font = '900 13px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', pSign.x, pSign.y - 37);
  ctx.restore();

  // 3) Mặt đường nhựa 2 làn phía trước phố (gy: 17.6..21.0, gx: -14..24)
  drawIsoQuad(ctx, -14.0, 17.6, 24.0, 21.0, th?.roadFill || '#525B66', INK, 2);
  drawIsoQuad(ctx, -14.0, 17.45, 24.0, 17.75, '#CBD5E1', INK, 1.2);

  // Vạch phân làn đường đứt đoạn màu trắng kem
  for (let x = -13; x < 23; x += 1.8) {
    drawIsoQuad(ctx, x, 19.2, x + 0.95, 19.35, '#FEF3C7', null, 0);
  }

  // Vạch qua đường trắng (Zebra Crosswalk) thẳng trước Cổng Noren (gx: 3.1..5.3)
  for (let z = 0; z < 5; z++) {
    drawIsoQuad(ctx, 3.1, 17.95 + z * 0.56, 5.2, 18.26 + z * 0.56, '#FFFDF9', null, 0);
  }

  // 4) Máy bán nước tự động đỏ Nhật Bản (Jidouhanbaiki) trên vỉa hè (gx: 15.6, gy: 12.1)
  drawIsoBox(ctx, 15.3, 11.7, 16.05, 12.4, 36, '#EF4444', '#DC2626', '#B91C1C', INK, 1.8);
  const vm = isoToScreen(15.7, 12.4);
  ctx.save();
  ctx.fillStyle = '#E0F2FE';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(vm.x - 12, vm.y - 31, 16, 15);
  ctx.strokeRect(vm.x - 12, vm.y - 31, 16, 15);
  ['#22C55E', '#38BDF8', '#FACC15', '#FB7185'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(vm.x - 10 + i * 3.5, vm.y - 28, 2.5, 5);
    ctx.fillRect(vm.x - 10 + i * 3.5, vm.y - 21, 2.5, 4);
  });
  ctx.restore();

  // Cột đèn đường Nhật cổ dọc vỉa hè
  [7.2, 17.8].forEach((lx) => {
    const lp = isoToScreen(lx, 12.9);
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lp.x, lp.y);
    ctx.lineTo(lp.x, lp.y - 48);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(lp.x - 7, lp.y - 60, 14, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
}

// =========================================================================
// PHÂN KHU B: KIẾN TRÚC & NỘI THẤT ĐẠI NHÀ HÀNG SUSHI (MỞ RỘNG THẬT 4 CẤP!)
// =========================================================================
function drawRestaurantInterior(ctx, state, th) {
  const expLv = state?.expansionLv || 1;
  const expCfg = getExpansionConfig(expLv);
  const maxX = expCfg.hallMaxX; // 8.8 ở Cấp 1 -> 12.2 ở Cấp 2..4!
  const maxY = 11.2;
  const isGoldRoof = expLv >= 4;

  // Nếu đang ở Cấp 1: vẽ khung cọc gỗ quy hoạch + biển Mở Rộng Cấp 2 ở phần đất chờ (gx: 8.8..12.2)
  if (expLv === 1) {
    drawIsoQuad(ctx, 8.8, 0.0, 12.2, maxY, 'rgba(255, 248, 238, 0.35)', '#B45309', 2);
    const nextCost = getNextExpansionCost(1, state?.currentLocation || 0);
    const ep = isoToScreen(10.5, 5.6);
    ctx.save();
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ep.x - 72, ep.y - 16, 144, 30, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.font = '900 10.5px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Rộng Cấp 2 • ${formatCash(nextCost)}`, ep.x, ep.y - 1);
    ctx.restore();
  }

  // 1) Nền nhà hàng sàn gỗ Hinoki chia thanh so le 3 sắc độ + vân gỗ & đinh chốt mờ
  drawWoodPlanks(ctx, isoToScreen, 0, 0, maxX, maxY, th?.floorFill || '#F2DEC1', 0.58);
  drawIsoQuad(ctx, 0, 0, maxX, maxY, null, WARM_INK, 2.0);

  // Khu thảm chiếu Tatami dệt sọc li ti + viền vải gấm Heri sắc nét (gx: 0.7..maxX-0.7, gy: 2.8..9.0)
  drawTatamiMats(ctx, isoToScreen, 0.7, 2.8, maxX - 0.7, 9.0, th?.tatamiFill || '#DCE8C6', th?.tatamiBorder || '#2F5233');
  drawIsoQuad(ctx, 0.7, 2.8, maxX - 0.7, 9.0, null, th?.tatamiBorder || '#2F5233', 2.2);

  // 2) Tường hậu cắt lớp (gy = 0 & gx = 0) + Dải bóng tụ chân tường (Wall AO) tạo chiều sâu Diorama
  const wallH = 66;
  const c00 = isoToScreen(0, 0);
  const c10 = isoToScreen(maxX, 0);
  const c01 = isoToScreen(0, maxY);

  drawWallAO(ctx, c00.x, c00.y, c10.x, c10.y, -0.5, 0.86, 10, 0.24);
  drawWallAO(ctx, c00.x, c00.y, c01.x, c01.y, 0.5, 0.86, 10, 0.22);

  // Tường hậu phải (gy = 0, từ gx=0 -> maxX)
  ctx.beginPath();
  ctx.moveTo(c00.x, c00.y);
  ctx.lineTo(c10.x, c10.y);
  ctx.lineTo(c10.x, c10.y - wallH);
  ctx.lineTo(c00.x, c00.y - wallH);
  ctx.closePath();
  ctx.fillStyle = '#FFF7EB';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Ốp chân tường gỗ ấm (gy = 0)
  ctx.beginPath();
  ctx.moveTo(c00.x, c00.y);
  ctx.lineTo(c10.x, c10.y);
  ctx.lineTo(c10.x, c10.y - 20);
  ctx.lineTo(c00.x, c00.y - 20);
  ctx.closePath();
  ctx.fillStyle = '#C99E70';
  ctx.fill();
  ctx.stroke();

  // Cửa Hậu Bếp thông ra sân Tòa Nhà Kho Lạnh tại gx = 4.2, gy = 0
  const bDoor = isoToScreen(4.2, 0);
  ctx.save();
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(bDoor.x - 11, bDoor.y - 36, 22, 34);
  ctx.strokeRect(bDoor.x - 11, bDoor.y - 36, 22, 34);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(bDoor.x - 7, bDoor.y - 32, 14, 10);
  ctx.restore();

  // Tường hậu trái (gx = 0, từ gy=0 -> maxY)
  ctx.beginPath();
  ctx.moveTo(c00.x, c00.y);
  ctx.lineTo(c01.x, c01.y);
  ctx.lineTo(c01.x, c01.y - wallH);
  ctx.lineTo(c00.x, c00.y - wallH);
  ctx.closePath();
  ctx.fillStyle = '#F5E8D7';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Ốp chân tường gỗ trái
  ctx.beginPath();
  ctx.moveTo(c00.x, c00.y);
  ctx.lineTo(c01.x, c01.y);
  ctx.lineTo(c01.x, c01.y - 20);
  ctx.lineTo(c00.x, c00.y - 20);
  ctx.closePath();
  ctx.fillStyle = '#B7895A';
  ctx.fill();
  ctx.stroke();

  // Mái ngói Kawara chạy dọc mép trên 2 bức tường hậu (Cấp 4 lên viền vàng kim sang trọng!)
  ctx.strokeStyle = isGoldRoof ? '#FACC15' : (th?.roofTrim || INK);
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(c01.x - 4, c01.y - wallH - 3);
  ctx.lineTo(c00.x, c00.y - wallH - 5);
  ctx.lineTo(c10.x + 4, c10.y - wallH - 3);
  ctx.stroke();
  ctx.strokeStyle = th?.roofFill || '#334155';
  ctx.lineWidth = 10;
  ctx.stroke();

  // Trang trí tường: Tranh sóng biển / Núi Phú Sĩ 2D treo tường trái (gx=0, gy=2.2)
  const artP = isoToScreen(0, 2.6);
  ctx.save();
  ctx.translate(artP.x + 2, artP.y - 44);
  ctx.fillStyle = '#E0F2FE';
  ctx.strokeStyle = WARM_INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, 11);
  ctx.lineTo(22, -11);
  ctx.lineTo(22, -33);
  ctx.lineTo(-22, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Núi Phú Sĩ nhỏ trong khung tranh
  ctx.fillStyle = '#60A5FA';
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(0, -18);
  ctx.lineTo(12, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.moveTo(-4, -12);
  ctx.lineTo(0, -18);
  ctx.lineTo(4, -14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Kệ bình rượu Sake mini & Chậu Bonsai góc phòng (gx=1.4, gy=0.4)
  const bonP = isoToScreen(1.0, 0.7);
  ctx.save();
  ctx.translate(bonP.x, bonP.y);
  ctx.fillStyle = '#92400E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-10, -10, 20, 10);
  ctx.strokeRect(-10, -10, 20, 10);
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(-6, -20, 4, -26);
  ctx.stroke();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.arc(-6, -24, 9, 0, Math.PI * 2);
  ctx.arc(6, -28, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();

  // 3) BẾP CHÍNH SUSHI RỘNG RÃI (mở rộng thật theo maxX: gx: 3.1..maxX-0.3, gy: 0.1..2.45)
  drawIsoQuad(ctx, 3.1, 0.1, maxX - 0.25, 2.45, '#EFECE6', 'rgba(74,53,37,0.2)', 1);
  drawIsoBox(ctx, 3.3, 1.65, maxX - 0.45, 2.32, 22, '#F7E3C3', '#DFBA88', '#CCA16A', INK, 1.8);

  // Tủ kính trưng bày hải sản tươi sống trên quầy bếp
  drawIsoBox(ctx, 6.2, 1.7, Math.min(maxX - 0.6, 10.6), 2.26, 11, 'rgba(224,242,254,0.72)', 'rgba(186,230,253,0.78)', 'rgba(125,211,252,0.72)', '#0284C7', 1.3);
  const fishColors = ['#FB7185', '#EF4444', '#F97316', '#FACC15'];
  fishColors.forEach((fc, i) => {
    const fp = isoToScreen(6.6 + i * 0.55, 1.98);
    ctx.save();
    ctx.fillStyle = fc;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(fp.x, fp.y - 25, 8, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Bồn rửa đĩa bẩn inox bên trái bếp (gx: 3.6, gy: 1.95)
  drawIsoQuad(ctx, 3.45, 1.72, 4.15, 2.2, '#94A3B8', INK, 1.3);

  // Thau gỗ trộn cơm Hangiri & Nồi nước dùng Dashi phía sau bếp
  const tubP = isoToScreen(7.2, 0.65);
  ctx.save();
  ctx.fillStyle = '#D97706';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(tubP.x, tubP.y - 12, 14, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.ellipse(tubP.x, tubP.y - 14, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2 bóng đèn thả ấm áp trên Cửa Ra Đồ (Kitchen Pass)
  [5.4, 6.2].forEach((lx) => {
    const lp = isoToScreen(lx, 1.98);
    ctx.save();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
    ctx.beginPath();
    ctx.arc(lp.x, lp.y - 26, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 4) 16 BÀN ĂN PHÒNG CHÍNH (Chỉ vẽ bàn thuộc phạm vi Cấp Mở Rộng hiện tại — TỐI ĐA 1 NHÃN "Mở $XX" RẺ NHẤT KẾ TIẾP!)
  const nextUnlockIds = new Set(
    SUSHI_TABLES.filter((t) => (t.reqExp || 1) <= expLv && !state?.tables?.[t.id]?.unlocked)
      .sort((a, b) => (a.unlockCost || 0) - (b.unlockCost || 0))
      .slice(0, 1)
      .map((t) => t.id)
  );
  SUSHI_TABLES.forEach((tbl) => {
    if ((tbl.reqExp || 1) > expLv) return;
    const tState = state?.tables?.[tbl.id] || { unlocked: false, level: 1 };
    if (tState.unlocked) {
      const cTop = isoToScreen(tbl.gx, tbl.gy - 0.65);
      const cBot = isoToScreen(tbl.gx, tbl.gy + 0.65);
      [cTop, cBot].forEach((cp, idx) => {
        ctx.save();
        ctx.fillStyle = idx === 0 ? '#B91C1C' : '#1D4ED8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cp.x, cp.y, 13, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      const isGoldTrim = tState.level >= 30;
      drawIsoBox(
        ctx,
        tbl.gx - 0.62,
        tbl.gy - 0.42,
        tbl.gx + 0.62,
        tbl.gy + 0.42,
        14,
        isGoldTrim ? '#F59E0B' : '#D99B66',
        '#A46A3D',
        '#8E5830',
        INK,
        1.7
      );

      const tp = isoToScreen(tbl.gx, tbl.gy);
      ctx.save();
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(tp.x - 10, tp.y - 21, 4, 7);
      ctx.fillStyle = '#84CC16';
      ctx.beginPath();
      ctx.arc(tp.x + 8, tp.y - 18, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (tState.level >= 15) {
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.arc(tp.x, tp.y - 23, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      // Bàn chưa mở: chỉ vẽ ô viền mờ gọn trên sàn; tối đa 2 bàn kế tiếp mới hiện nhãn "Mở $XX" nhỏ gọn!
      drawIsoQuad(
        ctx,
        tbl.gx - 0.56,
        tbl.gy - 0.38,
        tbl.gx + 0.56,
        tbl.gy + 0.38,
        'rgba(255, 248, 238, 0.36)',
        'rgba(74, 53, 37, 0.32)',
        1.3
      );
      if (nextUnlockIds.has(tbl.id)) {
        const bp = isoToScreen(tbl.gx, tbl.gy);
        ctx.save();
        ctx.fillStyle = 'rgba(254, 243, 199, 0.94)';
        ctx.strokeStyle = WARM_INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(bp.x - 32, bp.y - 9, 64, 18, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = WARM_INK;
        ctx.font = '900 9.5px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Mở ${formatCash(tbl.unlockCost)}`, bp.x, bp.y);
        ctx.restore();
      }
    }
  });

  // 5) QUẦY LỄ TÂN (Thẳng trục với Cổng Noren & Thảm Chào: gx: 1.6..3.0, gy: 9.75..10.5) + Mèo Thần Tài
  drawIsoBox(ctx, 1.65, 9.75, 2.95, 10.5, 22, '#F7E3C3', '#C98A55', '#B07442', INK, 1.8);
  const neko = isoToScreen(2.15, 10.12);
  ctx.save();
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(neko.x, neko.y - 28, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(neko.x - 4, neko.y - 24, 8, 3);
  ctx.restore();

  // 6) MẶT TIỀN CỔNG VÀO (gy = 11.2, tâm gx = 3.9) + THẢM CHÀO XÁM + RÈM NOREN + LINE XẾP HÀNG CHUYÊN BIỆT!
  // Thảm chào xám căn chuẩn trục giữa Cổng Noren (gx: 2.95..4.85)
  drawIsoQuad(ctx, 2.95, 11.15, 4.85, 11.82, '#D6D3D1', INK, 1.6);

  // Tường lửng mặt tiền bên trái & phải cổng (mở rộng thật theo maxX!)
  drawIsoBox(ctx, 0.0, 10.95, 2.85, 11.2, 34, th?.roofFill || '#334155', '#F5E6D3', '#DFCBB3', INK, 1.8);
  drawIsoBox(ctx, 4.95, 10.95, maxX, 11.2, 34, th?.roofFill || '#334155', '#F5E6D3', '#DFCBB3', INK, 1.8);

  // Rèm vải Noren 3 tấm treo ngang cổng vào (gx: 2.9..4.85, gy: 11.1)
  for (let p = 0; p < 3; p++) {
    const n0 = isoToScreen(2.95 + p * 0.64, 11.1);
    const n1 = isoToScreen(3.52 + p * 0.64, 11.1);
    ctx.save();
    ctx.fillStyle = th?.norenFill || '#1E3A8A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(n0.x, n0.y - 42);
    ctx.lineTo(n1.x, n1.y - 42);
    ctx.lineTo(n1.x, n1.y - 24);
    ctx.lineTo(n0.x, n0.y - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.arc((n0.x + n1.x) * 0.5, (n0.y + n1.y) * 0.5 - 32, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7) HÀNH LANG XẾP HÀNG RIÊNG DỌC VỈA HÈ TRÁI (Khớp 100% 12 slot ENTRANCE_QUEUE_SLOTS, chừa nửa phải cửa Noren gx = 4.45 làm Luồng Đi Ra!)
  drawIsoQuad(ctx, -6.5, 11.65, 3.45, 12.65, '#FEF3C7', '#D97706', 1.6);
  const postXs = [-6.3, -4.3, -2.3, -0.3, 1.6, 3.4];
  ctx.save();
  // Dây thừng đỏ hàng ngoài (gy = 12.65)
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  postXs.forEach((px, idx) => {
    const pp = isoToScreen(px, 12.68);
    if (idx === 0) ctx.moveTo(pp.x, pp.y - 10);
    else ctx.lineTo(pp.x, pp.y - 10);
  });
  ctx.stroke();
  // Cọc gỗ Nhật chụp vàng dọc mép ngoài line
  postXs.forEach((px) => {
    const pp = isoToScreen(px, 12.68);
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.fillRect(pp.x - 2.5, pp.y - 14, 5, 14);
    ctx.strokeRect(pp.x - 2.5, pp.y - 14, 5, 14);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(pp.x, pp.y - 15, 2.8, 0, Math.PI * 2);
    ctx.fill();
  });
  // Biển gỗ gọn "LỐI XẾP HÀNG" gắn ở đầu mở bên trái (phía Bãi Đỗ Xe)
  const qSign = isoToScreen(-5.4, 11.55);
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(qSign.x - 2, qSign.y - 22, 4, 22);
  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.roundRect(qSign.x - 36, qSign.y - 34, 72, 16, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#92400E';
  ctx.font = '900 8.5px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LỐI XẾP HÀNG', qSign.x, qSign.y - 26);
  ctx.restore();
}

// =========================================================================
// CÁNH MỞ RỘNG (GIAN BĂNG CHUYỀN CẤP 2+, GIAN BẾP NÓNG & TAKEAWAY CẤP 3+, GIAN VIP TATAMI CẤP 4)
// TẤT CẢ NẰM GỌN TRONG KHUÔN VIÊN TƯỜNG/SÀN HỢP LỆ — ZERO OVERLAP!
// =========================================================================
function drawPhase3Expansions(ctx, state, th) {
  const expLv = state?.expansionLv || 1;
  const locIdx = state?.currentLocation || 0;

  // 1) CÁNH TÂY: GIAN PHÒNG ĂN VIP TATAMI (Dùng cho loc_1..loc_4; riêng loc_0 Phố Cổ dời VIP sang Cánh Đông Sân Vườn!)
  const v = VIP_ROOM_AREA;
  const br = VIP_BRIDGE_AREA;
  const isOldTown = locIdx === 0;
  const vipOpen = !isOldTown && expLv >= 4 && Boolean(state?.vipRoom?.unlocked);
  if (!isOldTown && expLv >= 4) {
    // Khối bệ móng gỗ-đá cao 16px + bóng tiếp đất cho Hành Lang Engawa (xóa hoàn toàn cảm giác bay lơ lửng!)
    drawIsoBox(ctx, br.x0, br.y0, br.x1, br.y1, 14, '#D9B382', '#6B4E35', '#4A3525', INK, 1.8);
    drawIsoBox(ctx, br.x0, br.y0, br.x1, br.y0 + 0.14, 34, '#4A3525', '#FFF8EE', '#F3E5D8', INK, 1.5);
  }
  if (vipOpen) {
    // Vách chân móng đá/gỗ tối màu (foundation skirt) cao 18px + bóng đổ mềm đỡ toàn bộ khối Phòng VIP Tatami!
    drawIsoBox(ctx, v.x0, v.y0, v.x1, v.y1, 16, '#E2E9B8', '#5C3A21', '#3E2716', INK, 2.2);
    // Nền chiếu Tatami viền đỏ thẫm nằm gọn trên đỉnh bệ móng
    drawIsoQuad(ctx, v.x0 + 0.1, v.y0 + 0.1, v.x1 - 0.1, v.y1 - 0.1, '#E2E9B8', '#991B1B', 2.4);
    for (let ty = v.y0 + 1.4; ty < v.y1 - 0.4; ty += 1.4) {
      drawIsoQuad(ctx, v.x0 + 0.16, ty, v.x1 - 0.16, ty + 0.02, null, 'rgba(153, 27, 27, 0.35)', 1.2);
    }
    // Tường lửng cửa trượt giấy Shoji hướng ra Ao Cá Koi (cách Ao Koi 1.5 ô!)
    drawIsoBox(ctx, v.x0, v.y0, v.x1, v.y0 + 0.18, 44, th?.roofFill || '#4A3525', '#FFF8EE', '#F3E5D8', INK, 1.8);
    drawIsoBox(ctx, v.x0, v.y0, v.x0 + 0.18, v.y1, 40, th?.roofFill || '#4A3525', '#FFF8EE', '#F3E5D8', INK, 1.8);

    const tokoP = isoToScreen(v.x0 + 0.8, v.y0 + 0.4);
    ctx.save();
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.6;
    ctx.fillRect(tokoP.x - 10, tokoP.y - 36, 14, 24);
    ctx.strokeRect(tokoP.x - 10, tokoP.y - 36, 14, 24);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(tokoP.x + 8, tokoP.y - 16, 9, 10);
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(tokoP.x + 12, tokoP.y - 20, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6 Bàn gỗ sơn mài đen Chabudai + đệm gấm thêu vàng
    const unlockedCount = state?.vipRoom?.tablesUnlocked || 2;
    VIP_TABLES.forEach((vt, idx) => {
      if (idx < unlockedCount) {
        const cTop = isoToScreen(vt.gx, vt.gy - 0.56);
        const cBot = isoToScreen(vt.gx, vt.gy + 0.56);
        [cTop, cBot].forEach((cp) => {
          ctx.save();
          ctx.fillStyle = '#991B1B';
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(cp.x, cp.y, 11, 5.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        drawIsoBox(ctx, vt.gx - 0.48, vt.gy - 0.36, vt.gx + 0.48, vt.gy + 0.36, 11, '#1E293B', '#0F172A', '#334155', '#FACC15', 1.4);
      } else {
        drawIsoQuad(ctx, vt.gx - 0.48, vt.gy - 0.36, vt.gx + 0.48, vt.gy + 0.36, 'rgba(254,243,199,0.55)', '#991B1B', 1.3);
      }
    });
  } else if (!isOldTown && expLv >= 3) {
    drawIsoQuad(ctx, v.x0, v.y0, v.x1, v.y1, 'rgba(255, 248, 238, 0.38)', 'rgba(153, 27, 27, 0.45)', 1.8);
    const bp = isoToScreen(v.gx, v.gy);
    ctx.save();
    ctx.fillStyle = '#FEE2E2';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bp.x - 70, bp.y - 14, 140, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#991B1B';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lbl = expLv < 4 ? `Mở Rộng Cấp 4 • ${formatCash(getNextExpansionCost(3, locIdx))}` : `Mở Phòng VIP ${formatCash(v.unlockCost)}`;
    ctx.fillText(lbl, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 2) CÁNH ĐÔNG-BẮC: GIAN BẾP NÓNG CÓ TƯỜNG HẬU BAO BỌC (Mở từ Cấp 3+)
  const hk = HOT_KITCHEN_AREA;
  const hotOpen = expLv >= 3 && Boolean(state?.hotKitchen?.unlocked);
  if (hotOpen) {
    drawIsoQuad(ctx, hk.x0, hk.y0, hk.x1, hk.y1, '#E5E7EB', WARM_INK, 2);
    // Tường hậu + mái ngói Kawara bọc kín phía sau gian Bếp Nóng!
    drawIsoBox(ctx, hk.x0, hk.y0, hk.x1, hk.y0 + 0.22, 54, th?.roofFill || '#334155', '#FFF7EB', '#E5D5C5', INK, 1.8);
    drawIsoBox(ctx, hk.x0 + 0.25, hk.y1 - 0.85, hk.x1 - 0.2, hk.y1 - 0.15, 21, '#E2E8F0', '#94A3B8', '#64748B', INK, 1.7);
    const potP = isoToScreen(hk.x0 + 1.1, hk.y0 + 0.9);
    ctx.save();
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(potP.x, potP.y - 10, 14, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.ellipse(potP.x, potP.y - 12, 10.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    const fryP = isoToScreen(hk.x0 + 2.7, hk.y0 + 0.9);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(fryP.x, fryP.y - 10, 12, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const grlP = isoToScreen(hk.x0 + 4.3, hk.y0 + 0.95);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(grlP.x - 12, grlP.y - 14, 24, 10);
    ctx.strokeRect(grlP.x - 12, grlP.y - 14, 24, 10);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(grlP.x - 9, grlP.y - 11, 18, 4);
    ctx.restore();
  } else if (expLv >= 2) {
    drawIsoQuad(ctx, hk.x0, hk.y0, hk.x1, hk.y1, 'rgba(255, 248, 238, 0.38)', 'rgba(234, 88, 12, 0.45)', 1.8);
    const bp = isoToScreen(hk.gx, hk.gy);
    ctx.save();
    ctx.fillStyle = '#FFEDD5';
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bp.x - 68, bp.y - 14, 136, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C2410C';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lbl = expLv < 3 ? `Mở Rộng Cấp 3 • ${formatCash(getNextExpansionCost(2, locIdx))}` : `Mở Bếp Nóng ${formatCash(hk.unlockCost)}`;
    ctx.fillText(lbl, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 3) CÁNH ĐÔNG-NAM: PHÒNG BĂNG CHUYỀN KAITEN-ZUSHI LỚN CÓ TƯỜNG & MÁI BAO BỌC (Mở từ Cấp 2+)
  const kt = KAITEN_AREA;
  const kaitenOpen = expLv >= 2 && Boolean(state?.kaiten?.unlocked);
  if (kaitenOpen) {
    drawIsoQuad(ctx, kt.x0, kt.y0, kt.x1, kt.y1, th?.floorFill || '#F2DEC1', WARM_INK, 2.2);
    // Tường lửng mặt tiền & tường hậu bọc kín phòng Băng Chuyền!
    drawIsoBox(ctx, kt.x0, kt.y1 - 0.22, kt.x1, kt.y1, 30, th?.roofFill || '#334155', '#F5E6D3', '#DFCBB3', INK, 1.7);
    drawIsoBox(ctx, kt.trackX0 - 0.2, kt.trackY0 - 0.2, kt.trackX1 + 0.2, kt.trackY1 + 0.2, 16, '#F7E3C3', '#DFBA88', '#CCA16A', INK, 1.8);
    const r0 = isoToScreen(kt.trackX0, kt.trackY0);
    const r1 = isoToScreen(kt.trackX1, kt.trackY0);
    const r2 = isoToScreen(kt.trackX1, kt.trackY1);
    const r3 = isoToScreen(kt.trackX0, kt.trackY1);
    ctx.save();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(r0.x, r0.y - 16);
    ctx.lineTo(r1.x, r1.y - 16);
    ctx.lineTo(r2.x, r2.y - 16);
    ctx.lineTo(r3.x, r3.y - 16);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    drawIsoQuad(ctx, kt.trackX0 + 0.3, kt.trackY0 + 0.3, kt.trackX1 - 0.3, kt.trackY1 - 0.3, '#EFECE6', WARM_INK, 1.3);

    const openSeats = state?.kaiten?.seats || 4;
    KAITEN_SEATS.forEach((seat, idx) => {
      const sp = isoToScreen(seat.gx, seat.gy);
      const isOpen = idx < openSeats;
      ctx.save();
      ctx.fillStyle = isOpen ? '#B45309' : 'rgba(180, 83, 9, 0.22)';
      ctx.strokeStyle = isOpen ? INK : 'rgba(59, 52, 48, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y - 4, 8.5, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  } else if (expLv >= 2) {
    drawIsoQuad(ctx, kt.x0, kt.y0, kt.x1, kt.y1, 'rgba(255, 248, 238, 0.42)', 'rgba(2, 132, 199, 0.45)', 1.8);
    const bp = isoToScreen(kt.gx, kt.gy);
    ctx.save();
    ctx.fillStyle = '#E0F2FE';
    ctx.strokeStyle = '#0369A1';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bp.x - 66, bp.y - 14, 132, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0369A1';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Băng Chuyền ${formatCash(kt.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 4) CỬA SỔ MANG ĐI (TAKEAWAY) & BẾN ĐỖ 4 XE TAY GA GIAO HÀNG (Mở từ Cấp 3+)
  const tw = TAKEAWAY_AREA;
  const twOpen = expLv >= 3 && Boolean(state?.takeaway?.unlocked);
  if (twOpen) {
    drawIsoBox(ctx, tw.x0, tw.y0, tw.x1, tw.y0 + 0.55, 22, '#F7E3C3', '#C98A55', '#A46A3D', INK, 1.8);
    const aw0 = isoToScreen(tw.x0 - 0.1, tw.y0 - 0.05);
    const aw1 = isoToScreen(tw.x1 + 0.1, tw.y0 - 0.05);
    const aw2 = isoToScreen(tw.x1 + 0.1, tw.y0 + 0.85);
    const aw3 = isoToScreen(tw.x0 - 0.1, tw.y0 + 0.85);
    ctx.save();
    for (let s = 0; s < 6; s++) {
      const f0 = s / 6;
      const f1 = (s + 1) / 6;
      const t0x = aw0.x + (aw1.x - aw0.x) * f0;
      const t0y = aw0.y - 44 + (aw1.y - aw0.y) * f0;
      const t1x = aw0.x + (aw1.x - aw0.x) * f1;
      const t1y = aw0.y - 44 + (aw1.y - aw0.y) * f1;
      const b1x = aw3.x + (aw2.x - aw3.x) * f1;
      const b1y = aw3.y - 34 + (aw2.y - aw3.y) * f1;
      const b0x = aw3.x + (aw2.x - aw3.x) * f0;
      const b0y = aw3.y - 34 + (aw2.y - aw3.y) * f0;
      ctx.fillStyle = s % 2 === 0 ? '#EF4444' : '#FFF8EE';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(t0x, t0y);
      ctx.lineTo(t1x, t1y);
      ctx.lineTo(b1x, b1y);
      ctx.lineTo(b0x, b0y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    const bagP = isoToScreen(tw.gx + 0.55, tw.y0 + 0.25);
    ctx.fillStyle = '#D99B66';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.fillRect(bagP.x - 5, bagP.y - 28, 9, 10);
    ctx.strokeRect(bagP.x - 5, bagP.y - 28, 9, 10);
    ctx.restore();

    const dd = DELIVERY_DOCK;
    drawIsoQuad(ctx, dd.x0, dd.y0, dd.x1, dd.y1, '#94A3B8', '#FACC15', 1.8);
    const openScooters = state?.delivery?.scooters || 1;
    dd.slots.forEach((sl, idx) => {
      drawIsoQuad(
        ctx,
        sl.gx - 0.45,
        sl.gy - 0.72,
        sl.gx + 0.45,
        sl.gy + 0.72,
        idx < openScooters ? '#64748B' : 'rgba(100,116,139,0.35)',
        idx < openScooters ? '#FEF08A' : 'rgba(255,255,255,0.4)',
        1.4
      );
    });
  } else if (!isOldTown && expLv >= 3) {
    drawIsoQuad(ctx, tw.x0, tw.y0, tw.x1, tw.y1, 'rgba(255, 248, 238, 0.45)', 'rgba(239, 68, 68, 0.45)', 1.6);
    const bp = isoToScreen(tw.gx, tw.gy);
    ctx.save();
    ctx.fillStyle = '#FEE2E2';
    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bp.x - 58, bp.y - 13, 116, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B91C1C';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Mang Đi ${formatCash(tw.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }
}

// =========================================================================
// ĐẠI MỞ RỘNG 8 PHÂN KHU PHỐ CỔ (loc_0 — BAN NGÀY MÙA XUÂN 100% 2D VECTOR ISOMETRIC)
// =========================================================================
function drawOldTownExpansionZones(ctx, state) {
  const ot = state?.oldTownZones || {};

  // 1) CÁNH TÂY: CHỢ PHỐ CỔ & ĐỒ LƯU NIỆM (souvenirMarket)
  const sm = OLD_TOWN_AREAS.souvenirMarket;
  const smOpen = (ot.souvenirMarket?.level || 0) > 0;
  if (smOpen) {
    drawStonePath(ctx, isoToScreen, sm.x0, sm.y0, sm.x1, sm.y1, '#EFE5D6');
    drawIsoQuad(ctx, sm.x0, sm.y0, sm.x1, sm.y1, null, WARM_INK, 1.8);
    // 4 gian hàng lễ hội gỗ Nhật (Yatai) mái ngói/vải + khay Takoyaki/Dango + cờ Nobori + đèn lồng
    const stalls = [
      { x0: -7.2, y0: 2.8, x1: -5.0, y1: 4.4, roof: '#DC2626', accent: '#FEF08A', item: 'takoyaki' },
      { x0: -4.2, y0: 2.8, x1: -2.0, y1: 4.4, roof: '#EA580C', accent: '#FFEDD5', item: 'dango' },
      { x0: -7.2, y0: 6.4, x1: -5.0, y1: 8.0, roof: '#0284C7', accent: '#E0F2FE', item: 'maneki' },
      { x0: -4.2, y0: 6.4, x1: -2.0, y1: 8.0, roof: '#DB2777', accent: '#FCE7F3', item: 'lanterns' }
    ];
    stalls.forEach((st) => {
      drawIsoBox(ctx, st.x0, st.y0, st.x1, st.y1, 18, '#F7E3C3', '#C98A55', '#A46A3D', INK, 1.5);
      // Bày vật phẩm mini trên quầy gỗ
      const mp = isoToScreen((st.x0 + st.x1) * 0.5, (st.y0 + st.y1) * 0.5);
      ctx.save();
      if (st.item === 'takoyaki') {
        ctx.fillStyle = '#78350F';
        ctx.fillRect(mp.x - 10, mp.y - 22, 20, 7);
        ctx.fillStyle = '#D97706';
        [-6, 0, 6].forEach((ox) => {
          ctx.beginPath();
          ctx.arc(mp.x + ox, mp.y - 19, 2.3, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (st.item === 'dango') {
        ['#F472B6', '#FFFDF9', '#4ADE80'].forEach((c, di) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(mp.x - 6 + di * 6, mp.y - 20, 2.4, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        ctx.fillStyle = '#FFFDF9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(mp.x, mp.y - 21, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(mp.x - 3, mp.y - 18, 6, 2);
      }
      ctx.restore();

      // Mái ngói Kawara/Yatai nổi khối
      drawKawaraRoof(ctx, isoToScreen, st.x0, st.y0, st.x1, st.y1, 28, 12, st.roof, shadeHex(st.roof, -0.2), st.accent);

      // Cờ vải dọc Nobori bên hông gian hàng + Đèn lồng Chochin tỏa sáng
      const lp = isoToScreen((st.x0 + st.x1) * 0.5, st.y1);
      drawWarmGlow(ctx, lp.x, lp.y - 24, 16, 'rgba(255, 224, 130, 0.38)');
      ctx.save();
      ctx.fillStyle = st.accent;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(lp.x, lp.y - 24, 4.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cờ Nobori góc trái
      const fp = isoToScreen(st.x0 - 0.1, st.y1);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fp.x, fp.y);
      ctx.lineTo(fp.x, fp.y - 34);
      ctx.stroke();
      ctx.fillStyle = st.roof;
      ctx.fillRect(fp.x + 1, fp.y - 33, 7, 16);
      ctx.strokeRect(fp.x + 1, fp.y - 33, 7, 16);
      ctx.restore();
    });
  } else {
    drawIsoQuad(ctx, sm.x0, sm.y0, sm.x1, sm.y1, 'rgba(255,248,238,0.42)', WARM_INK, 2);
    const bp = isoToScreen(sm.gx, sm.gy);
    ctx.save();
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bp.x - 68, bp.y - 14, 136, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Chợ Phố Cổ • ${formatCash(sm.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 2) BỂ HẢI SẢN VUÔNG BỔ SUNG CẠNH HỒ CÁ (Khu 3: Hồ Nuôi Cá & Hải Sản)
  if ((ot.premiumFishLv || 0) > 0) {
    drawIsoBox(ctx, -4.6, -6.1, -3.2, -4.9, 10, '#38BDF8', '#64748B', '#475569', INK, 1.5);
    drawIsoBox(ctx, -2.9, -6.1, -1.5, -4.9, 10, '#0EA5E9', '#64748B', '#475569', INK, 1.5);
  }

  // 3) CÁNH ĐÔNG-BẮC: XƯỞNG SƠ CHẾ & KHO LẠNH LỚN (processingPlant)
  const pp = OLD_TOWN_AREAS.processingPlant;
  const ppOpen = (ot.processingPlant?.level || 0) > 0;
  drawIsoQuad(ctx, pp.x0, pp.y0, pp.x1, pp.y1, ppOpen ? '#CBD5E1' : 'rgba(226,232,240,0.45)', WARM_INK, 2);
  if (ppOpen) {
    // Đường xe nâng bê tông + vạch an toàn vàng-đen nối từ Xưởng Sơ Chế sang Kho Lạnh
    drawIsoQuad(ctx, 6.2, -5.2, pp.x0, -3.4, '#CBD5E1', 'rgba(71,85,105,0.35)', 1.2);
    drawIsoQuad(ctx, 13.8, -5.0, 21.6, -4.6, '#FACC15', INK, 1);
    // 2 khối nhà xưởng công nghiệp Nhật song song có gân mái tôn & cửa cuốn xếp nếp
    [
      { x0: 14.0, y0: -10.2, x1: 17.5, y1: -5.4 },
      { x0: 18.0, y0: -10.2, x1: 21.4, y1: -5.4 }
    ].forEach((b) => {
      drawIsoBox(ctx, b.x0, b.y0, b.x1, b.y1, 52, '#94A3B8', '#F8FAFC', '#E2E8F0', INK, 1.6);
      // Gân sóng mái tôn công nghiệp
      for (let rx = b.x0 + 0.5; rx < b.x1; rx += 0.55) {
        const ra = isoToScreen(rx, b.y0);
        const rb = isoToScreen(rx, b.y1);
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ra.x, ra.y - 52);
        ctx.lineTo(rb.x, rb.y - 52);
        ctx.stroke();
      }
      const doorP = isoToScreen((b.x0 + b.x1) * 0.5, b.y1);
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.fillRect(doorP.x - 18, doorP.y - 26, 36, 24);
      ctx.strokeRect(doorP.x - 18, doorP.y - 26, 36, 24);
      // Nếp cửa cuốn xếp ngang phía trên + thùng cá ướp đá xanh-trắng bên trong
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1;
      for (let ly = -23; ly <= -17; ly += 3) {
        ctx.beginPath();
        ctx.moveTo(doorP.x - 16, doorP.y + ly);
        ctx.lineTo(doorP.x + 16, doorP.y + ly);
        ctx.stroke();
      }
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(doorP.x - 14, doorP.y - 15, 12, 11);
      ctx.fillStyle = '#BAE6FD';
      ctx.fillRect(doorP.x + 2, doorP.y - 15, 12, 11);
      ctx.restore();
    });
  } else {
    const bp = isoToScreen(pp.gx, pp.gy);
    ctx.save();
    ctx.fillStyle = '#E0F2FE';
    ctx.strokeStyle = '#0369A1';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bp.x - 74, bp.y - 14, 148, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0369A1';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Xưởng Sơ Chế • ${formatCash(pp.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 4) CÁNH ĐÔNG: PHÒNG VIP SÂN VƯỜN — 3 CHÒI TATAMI RIÊNG TƯ & VƯỜN SỎI TRẮNG KARESANSUI (gardenVip)
  const gv = OLD_TOWN_AREAS.gardenVip;
  const gvOpen = Boolean(state?.vipRoom?.unlocked);
  // Chỉ vẽ cầu gỗ Engawa nối sang Vườn VIP Đông khi phân khu VIP đã mở (xóa khối gỗ thừa khi chưa mở!)
  if (gvOpen) {
    drawIsoBox(ctx, gv.bridge.x0, gv.bridge.y0, gv.bridge.x1, gv.bridge.y1, 10, '#D9B382', '#8B5E3C', '#6B4E35', INK, 1.5);
  }
  drawIsoQuad(ctx, gv.x0, gv.y0, gv.x1, gv.y1, gvOpen ? '#F5F5F4' : 'rgba(232,216,188,0.58)', gvOpen ? '#78716C' : '#92400E', 2.0);
  if (gvOpen) {
    // Đường cào sóng sỏi trắng Karesansui tinh tế
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1;
    for (let gy = gv.y0 + 0.6; gy < gv.y1; gy += 0.7) {
      const a = isoToScreen(gv.x0 + 0.3, gy);
      const b = isoToScreen(gv.x1 - 0.3, gy);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();

    // Hồ nước xanh ngọc 3 tầng ở góc vườn VIP
    const gPond = isoToScreen(25.6, 8.6);
    ctx.save();
    const gpGrad = ctx.createRadialGradient(gPond.x - 6, gPond.y - 4, 4, gPond.x, gPond.y, 44);
    gpGrad.addColorStop(0, '#7DD3FC');
    gpGrad.addColorStop(0.6, '#38BDF8');
    gpGrad.addColorStop(1, '#0284C7');
    ctx.fillStyle = gpGrad;
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(gPond.x, gPond.y, 44, 22, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3 Chòi Gỗ Mái Ngói Kawara riêng tư (mở dần 1 -> 3 chòi theo số bàn VIP 2/4/6)
    const openPavs = Math.max(1, Math.ceil((state?.vipRoom?.tablesUnlocked || 2) / 2));
    gv.pavilions.forEach((pv, idx) => {
      if (idx < openPavs) {
        drawIsoBox(ctx, pv.x0, pv.y0, pv.x1, pv.y1, 14, '#E2E9B8', '#5C3A21', '#3E2716', INK, 1.6);
        drawTatamiMats(ctx, isoToScreen, pv.x0 + 0.15, pv.y0 + 0.15, pv.x1 - 0.15, pv.y1 - 0.15, '#E2E9B8', '#7F1D1D');
        // 2 bàn gỗ sơn mài đen bóng có ánh phản chiếu vàng
        drawIsoBox(ctx, pv.gx - 0.85, pv.gy - 0.35, pv.gx - 0.15, pv.gy + 0.35, 10, '#1E293B', '#0F172A', '#334155', '#FACC15', 1.2);
        drawIsoBox(ctx, pv.gx + 0.15, pv.gy - 0.35, pv.gx + 0.85, pv.gy + 0.35, 10, '#1E293B', '#0F172A', '#334155', '#FACC15', 1.2);
        // Cửa trượt Shoji hắt ánh đèn Andon vàng ấm + Mái ngói Kawara đỏ trầm viền vàng
        const shP = isoToScreen(pv.gx, pv.y0 + 0.2);
        drawWarmGlow(ctx, shP.x, shP.y - 26, 30, 'rgba(254, 240, 138, 0.35)');
        drawIsoBox(ctx, pv.x0, pv.y0, pv.x1, pv.y0 + 0.22, 34, '#7F1D1D', '#FFF8EE', '#F3E5D8', INK, 1.4);
        drawKawaraRoof(ctx, isoToScreen, pv.x0, pv.y0 - 0.1, pv.x1, pv.y0 + 0.45, 34, 12, '#7F1D1D', '#991B1B', '#FACC15');
      } else {
        drawIsoQuad(ctx, pv.x0, pv.y0, pv.x1, pv.y1, 'rgba(254,243,199,0.5)', '#991B1B', 1.4);
      }
    });
  } else {
    const bp = isoToScreen(gv.gx, gv.gy);
    ctx.save();
    ctx.fillStyle = '#FEE2E2';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bp.x - 74, bp.y - 14, 148, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#991B1B';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở VIP Sân Vườn • ${formatCash(gv.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 5) SÂN KHẤU & QUẦY BAR SAKE (sakeStage — nằm gọn phía sau vỉa hè, 100% 3 ghế nằm trọn trong sàn gỗ!)
  const sk = OLD_TOWN_AREAS.sakeStage;
  const skOpen = (ot.sakeStage?.level || 0) > 0;
  if (skOpen) {
    drawWoodPlanks(ctx, isoToScreen, sk.x0, sk.y0, sk.x1, sk.y1, '#E9D5B5', 0.65);
    drawIsoQuad(ctx, sk.x0, sk.y0, sk.x1, sk.y1, null, WARM_INK, 1.8);
    // Sân Khấu Gỗ Cổ Điển giật cấp có rèm đỏ xếp ly & quầng đèn sân khấu ấm áp (tọa độ tương đối theo sk!)
    drawIsoBox(ctx, sk.x0 + 0.45, sk.y0 + 0.6, sk.x1 - 0.45, sk.y0 + 2.8, 16, '#C89B6E', '#8B5E3C', '#6B4E35', INK, 1.6);
    drawIsoBox(ctx, sk.x0 + 0.45, sk.y0 + 0.6, sk.x1 - 0.45, sk.y0 + 0.85, 48, '#7F1D1D', '#991B1B', '#7F1D1D', '#FACC15', 1.5);
    const stgCenter = isoToScreen(sk.gx, sk.y0 + 1.8);
    drawWarmGlow(ctx, stgCenter.x, stgCenter.y - 26, 48, 'rgba(255, 224, 130, 0.34)');
    // Quầy Bar Sake gỗ ấm + dãy bình Sake gốm men bóng (gọn trong sàn gỗ!)
    const barY0 = sk.y0 + 4.0;
    const barY1 = sk.y0 + 4.9;
    drawIsoBox(ctx, sk.x0 + 0.65, barY0, sk.x1 - 0.65, barY1, 20, '#F7E3C3', '#B45309', '#92400E', INK, 1.6);
    for (let i = 0; i < 5; i++) {
      const bx = sk.x0 + 1.05 + i * 0.82;
      const bp = isoToScreen(bx, barY0 + 0.45);
      ctx.save();
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(bp.x, bp.y - 24, 2.8, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(bp.x - 1.5, bp.y - 29, 3, 2);
      ctx.restore();
    }
    // 3 bàn/ghế đẩu gỗ tròn thưởng thức Sake nằm TRỌN BÊN TRONG mép sàn gỗ (gy = sk.y1 - 1.15 < sk.y1!)
    const stoolY = sk.y1 - 1.15;
    [sk.x0 + 1.2, sk.gx, sk.x1 - 1.2].forEach((tx) => {
      const tp = isoToScreen(tx, stoolY);
      drawContactShadow(ctx, tp.x, tp.y + 1, 13, 6.5);
      ctx.save();
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(tp.x, tp.y - 8, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = HIGHLIGHT_CREAM;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(tp.x - 3, tp.y - 9, 4, Math.PI, Math.PI * 1.7);
      ctx.stroke();
      ctx.restore();
    });
  } else {
    drawIsoQuad(ctx, sk.x0, sk.y0, sk.x1, sk.y1, 'rgba(233,213,181,0.45)', WARM_INK, 2);
    const bp = isoToScreen(sk.gx, sk.gy);
    ctx.save();
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bp.x - 76, bp.y - 14, 152, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Sân Khấu Bar Sake • ${formatCash(sk.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }

  // 6) CÁNH NAM-ĐÔNG: PHÒNG NGHỈ & ĐÀO TẠO NV (staffLounge)
  const sl = OLD_TOWN_AREAS.staffLounge;
  const slOpen = (ot.staffLounge?.level || 0) > 0;
  if (slOpen) {
    drawWoodPlanks(ctx, isoToScreen, sl.x0, sl.y0, sl.x1, sl.y1, '#F7E8D0', 0.65);
    drawIsoQuad(ctx, sl.x0, sl.y0, sl.x1, sl.y1, null, WARM_INK, 1.8);
    // Tường hậu + mái ngói Kawara + bảng trắng vẽ sơ đồ miếng Sushi mini
    drawIsoBox(ctx, sl.x0, sl.y0, sl.x1, sl.y0 + 0.2, 46, '#334155', '#FFF7EB', '#E5D5C5', INK, 1.6);
    drawKawaraRoof(ctx, isoToScreen, sl.x0, sl.y0 - 0.1, sl.x1, sl.y0 + 0.4, 46, 12, '#334155', '#475569', '#FACC15');
    const wbP = isoToScreen(sl.gx, sl.y0 + 0.3);
    ctx.save();
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2;
    ctx.fillRect(wbP.x - 20, wbP.y - 37, 40, 22);
    ctx.strokeRect(wbP.x - 20, wbP.y - 37, 40, 22);
    // Miếng Nigiri mini + biểu đồ mũi tên trên bảng trắng đào tạo
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.ellipse(wbP.x - 9, wbP.y - 26, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wbP.x + 1, wbP.y - 22);
    ctx.lineTo(wbP.x + 7, wbP.y - 30);
    ctx.lineTo(wbP.x + 14, wbP.y - 33);
    ctx.stroke();
    ctx.restore();
    // Bàn trà ấm & tủ khóa nhân viên
    drawIsoBox(ctx, sl.gx - 0.6, sl.gy + 0.2, sl.gx + 0.6, sl.gy + 1.1, 12, '#D99B66', '#A46A3D', '#8E5830', INK, 1.5);
    drawIsoBox(ctx, sl.x1 - 1.2, sl.y0 + 0.4, sl.x1 - 0.2, sl.y0 + 1.3, 28, '#94A3B8', '#CBD5E1', '#64748B', INK, 1.4);
  } else {
    drawIsoQuad(ctx, sl.x0, sl.y0, sl.x1, sl.y1, 'rgba(247,232,208,0.45)', WARM_INK, 2);
    const bp = isoToScreen(sl.gx, sl.gy);
    ctx.save();
    ctx.fillStyle = '#DCFCE7';
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bp.x - 72, bp.y - 14, 144, 26, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#15803D';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Mở Phòng Đào Tạo • ${formatCash(sl.unlockCost)}`, bp.x, bp.y - 1);
    ctx.restore();
  }
}

// =========================================================================
// PHASE 5: CÔNG TRÌNH KIẾN TRÚC ĐẶC TRƯNG RIÊNG CHO TỪNG ĐỊA ĐIỂM (5 NHÀ HÀNG)
// =========================================================================
function drawLocationLandmarks(ctx, locIdx) {
  if (locIdx === 1) {
    // 1) IZAKAYA ĐÊM: Dây đèn lồng đỏ-hổ phách Chochin giăng ngang hẻm phố đêm
    const pA = isoToScreen(0.5, 12.6);
    const pB = isoToScreen(12.2, 12.6);
    ctx.save();
    ctx.strokeStyle = '#1E1B3A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y - 54);
    ctx.quadraticCurveTo((pA.x + pB.x) * 0.5, (pA.y + pB.y) * 0.5 - 32, pB.x, pB.y - 54);
    ctx.stroke();

    for (let i = 1; i <= 7; i++) {
      const t = i / 8;
      const lx = (1 - t) * (1 - t) * pA.x + 2 * (1 - t) * t * ((pA.x + pB.x) * 0.5) + t * t * pB.x;
      const ly = (1 - t) * (1 - t) * (pA.y - 54) + 2 * (1 - t) * t * ((pA.y + pB.y) * 0.5 - 32) + t * t * (pB.y - 54);
      ctx.fillStyle = 'rgba(251, 146, 60, 0.32)';
      ctx.beginPath();
      ctx.arc(lx, ly + 8, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#EF4444' : '#F59E0B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(lx, ly + 8, 6.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (locIdx === 2) {
    // 2) CẢNG CÁ TSUKIJI: Hải đăng mini sọc đỏ-trắng đặt ở vành đai Tây-Bắc ngoài Hồ Cá (0 đè công trình!)
    const lh = isoToScreen(-12.2, -5.5);
    ctx.save();
    ctx.translate(lh.x, lh.y);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tháp hải đăng 3 khoang sọc đỏ-trắng
    const bands = [
      { y: -18, h: 18, wTop: 11, wBot: 14, c: '#FFFDF9' },
      { y: -36, h: 18, wTop: 9, wBot: 11, c: '#EF4444' },
      { y: -52, h: 16, wTop: 7.5, wBot: 9, c: '#FFFDF9' }
    ];
    bands.forEach((b) => {
      ctx.fillStyle = b.c;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-b.wBot, b.y + b.h);
      ctx.lineTo(b.wBot, b.y + b.h);
      ctx.lineTo(b.wTop, b.y);
      ctx.lineTo(-b.wTop, b.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Buồng đèn vàng rực & chóp đỏ
    ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
    ctx.beginPath();
    ctx.arc(0, -58, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = INK;
    ctx.fillRect(-7, -63, 14, 11);
    ctx.strokeRect(-7, -63, 14, 11);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-10, -63);
    ctx.lineTo(0, -74);
    ctx.lineTo(10, -63);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (locIdx === 3) {
    // 3) TOKYO NEON: Biển hiệu Neon 2D phát sáng hồng & xanh ngọc trên mái nhà hàng và phố đêm
    const signP = isoToScreen(5.2, 0.0);
    ctx.save();
    ctx.translate(signP.x, signP.y - 82);
    ctx.fillStyle = 'rgba(236, 72, 153, 0.28)';
    ctx.beginPath();
    ctx.roundRect(-54, -22, 108, 34, 12);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-48, -17, 96, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22D3EE';
    ctx.font = '900 12px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NEON SUSHI', 0, -5);
    ctx.restore();

    // Biển dọc Neon cyan bên nhà phố Machiya rìa phải (gx = 20.8)
    const vSign = isoToScreen(20.6, 5.2);
    ctx.save();
    ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.fillRect(vSign.x - 16, vSign.y - 86, 28, 56);
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2.2;
    ctx.fillRect(vSign.x - 12, vSign.y - 82, 20, 48);
    ctx.strokeRect(vSign.x - 12, vSign.y - 82, 20, 48);
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(vSign.x - 2, vSign.y - 68, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22D3EE';
    ctx.fillRect(vSign.x - 7, vSign.y - 54, 10, 4);
    ctx.fillRect(vSign.x - 7, vSign.y - 45, 10, 4);
    ctx.restore();
  } else if (locIdx === 4) {
    // 4) HOÀNG CUNG KAISEKI KYOTO: Cổng Đỏ Torii Hoàng Gia bắc ngang lối vào trước mặt tiền!
    const leftP = isoToScreen(2.7, 13.0);
    const rightP = isoToScreen(5.2, 13.0);
    ctx.save();
    // 2 chân đế đá đen
    [leftP, rightP].forEach((cp) => {
      ctx.fillStyle = '#1C1917';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(cp.x - 7, cp.y - 10, 14, 12);
      ctx.strokeRect(cp.x - 7, cp.y - 10, 14, 12);
      // 2 trụ đỏ son cao vút
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(cp.x - 5, cp.y - 78, 10, 68);
      ctx.strokeRect(cp.x - 5, cp.y - 78, 10, 68);
    });
    // Thanh xà ngang dưới (Nuki)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftP.x - 14, leftP.y - 62);
    ctx.lineTo(rightP.x + 14, rightP.y - 62);
    ctx.stroke();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Thanh mái cong trên cùng (Kasagi) viền đen-đỏ-vàng hoàng gia
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(leftP.x - 24, leftP.y - 84);
    ctx.quadraticCurveTo((leftP.x + rightP.x) * 0.5, (leftP.y + rightP.y) * 0.5 - 74, rightP.x + 24, rightP.y - 84);
    ctx.stroke();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 9;
    ctx.stroke();

    // Tấm biển vàng hoàng gia chính giữa cổng Torii
    const midX = (leftP.x + rightP.x) * 0.5;
    const midY = (leftP.y + rightP.y) * 0.5 - 71;
    ctx.fillStyle = '#1C1917';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    ctx.fillRect(midX - 8, midY - 9, 16, 18);
    ctx.strokeRect(midX - 8, midY - 9, 16, 18);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(midX, midY, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// =========================================================================
// THỊ TRẤN PHỐ CỔ KYOTO 4 HƯỚNG — TÁCH CHUẨN 6 TẦNG LAYER & Y-SORTING (ZERO OVERLAP!)
// =========================================================================
function drawKyotoHillsAndWater(ctx, th) {
  // Tầng 1: Dãy núi xa pastel mờ dịu & Đồi Hoa Anh Đào phía Bắc
  ctx.save();
  ctx.fillStyle = '#B2D1A1';
  ctx.beginPath();
  ctx.moveTo(0, 310);
  ctx.quadraticCurveTo(640, 110, 1340, 240);
  ctx.quadraticCurveTo(2100, 350, 2760, 150);
  ctx.quadraticCurveTo(3120, 75, WORLD_W, 210);
  ctx.lineTo(WORLD_W, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#9EC28E';
  ctx.beginPath();
  ctx.moveTo(0, 200);
  ctx.quadraticCurveTo(860, 45, 1680, 175);
  ctx.quadraticCurveTo(2480, 260, WORLD_W, 110);
  ctx.lineTo(WORLD_W, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Tầng 2: Kênh Phố Cổ Kyoto (Shirakawa) chảy XUYÊN SUỐT hai mép bản đồ (-28 -> +44, KHÔNG BAO GIỜ cụt!)
  drawIsoQuad(ctx, 29.4, -28.0, 35.2, 44.0, '#E7E1D6', INK, 1.6);
  drawIsoQuad(ctx, 30.1, -28.0, 34.5, 44.0, '#0284C7', '#0369A1', 1.4);
  drawIsoQuad(ctx, 30.6, -28.0, 33.9, 44.0, '#38BDF8');

  // Tầng 3: Đại lộ nhựa 2 làn XUYÊN SUỐT hai mép bản đồ (gy: 17.6..21.0) + Mạng lưới đường đá nối 4 Cụm (15 khu)
  drawIsoQuad(ctx, -30.0, 17.6, 29.4, 21.0, th.roadFill || '#525B66', INK, 1.5);
  drawIsoQuad(ctx, 35.2, 17.6, 48.0, 21.0, th.roadFill || '#525B66', INK, 1.5);
  for (let gx = -28; gx <= 46; gx += 2.6) {
    if (gx > 28.4 && gx < 35.6) continue;
    drawIsoQuad(ctx, gx, 19.2, gx + 1.35, 19.45, '#FEF9C3');
  }
  // Vỉa hè Ishidatami phía Nam đường (mặt tiền Cụm 1 Phố Nam)
  drawStonePath(ctx, isoToScreen, -24.0, 21.0, 29.3, 23.2, th.sidewalkA || '#EFE5D6', 'rgba(74,53,37,0.22)');
  // Phố đi bộ Tây-Bắc nối từ Bãi Xe & Chợ Phố Cổ lên Cụm 2 (4 khu)
  drawStonePath(ctx, isoToScreen, -14.6, -11.4, -13.2, 13.4, '#EAE0D0', 'rgba(74,53,37,0.2)');
  drawStonePath(ctx, isoToScreen, -20.2, 6.5, -13.2, 7.9, '#EAE0D0', 'rgba(74,53,37,0.2)');
  // Đường đá nối Cụm 3 (Bắc & Đông-Bắc) từ Nông Trại & Xưởng Sơ Chế
  drawStonePath(ctx, isoToScreen, 4.8, -13.5, 25.6, -12.0, '#E7DDD0', 'rgba(74,53,37,0.2)');
  drawStonePath(ctx, isoToScreen, 21.6, -13.5, 23.0, -4.5, '#E7DDD0', 'rgba(74,53,37,0.2)');
  // Đường dạo ven bờ Đông kênh nối Cụm 4 (Suối Onsen, Bến Thuyền, Tháp Ngũ Trùng)
  drawStonePath(ctx, isoToScreen, 35.2, -2.0, 36.4, 29.5, '#EFE5D6', 'rgba(74,53,37,0.22)');

  // Cầu 1: Cầu Đường Bộ lan can đỏ bắc qua kênh (gy: 17.4..21.2)
  drawIsoBox(ctx, 29.0, 17.5, 35.6, 21.1, 10, '#D6C7B2', '#A89882', '#786B59', INK, 1.6);
  drawIsoQuad(ctx, 29.1, 17.7, 35.5, 20.9, th.roadFill || '#525B66');
  for (let gx = 29.8; gx <= 34.4; gx += 2.2) {
    drawIsoQuad(ctx, gx, 19.2, gx + 1.1, 19.45, '#FEF9C3');
  }
  drawIsoBox(ctx, 29.0, 17.3, 35.6, 17.65, 20, '#EF4444', '#B91C1C', '#7F1D1D', INK, 1.3);
  drawIsoBox(ctx, 29.0, 20.95, 35.6, 21.3, 20, '#EF4444', '#B91C1C', '#7F1D1D', INK, 1.3);

  // Cầu 2: Cầu Đi Bộ Vòm Cong Đỏ Son nối VIP Sân Vườn sang Cụm 4 Bờ Kênh (gy: 7.6..9.6)
  drawIsoBox(ctx, 28.8, 7.7, 35.8, 9.5, 11, '#E7DDD0', '#B91C1C', '#7F1D1D', INK, 1.5);
  drawIsoBox(ctx, 28.8, 7.5, 35.8, 7.8, 19, '#EF4444', '#B91C1C', '#7F1D1D', INK, 1.2);
  drawIsoBox(ctx, 28.8, 9.4, 35.8, 9.7, 19, '#EF4444', '#B91C1C', '#7F1D1D', INK, 1.2);
}

function drawKyotoNorthShrine(ctx, th) {
  // Đền Thần Đạo Nhỏ (Shinto Shrine) trên đồi Bắc + Bậc thang đá + Cổng Torii đỏ son (cây cách cổng >= 1.8 ô!)
  drawStonePath(ctx, isoToScreen, -6.2, -17.5, -3.4, -13.4, '#E7E1D6');
  drawIsoBox(ctx, -6.6, -20.2, -3.0, -17.4, 34, '#78350F', '#FFF7EB', '#E5D5C5', INK, 1.6);
  drawKawaraRoof(ctx, isoToScreen, -7.0, -20.6, -2.6, -17.0, 34, 24, '#334155', '#1E293B');
  const tl = isoToScreen(-5.8, -14.2);
  const tr = isoToScreen(-3.8, -14.2);
  ctx.save();
  [tl, tr].forEach((p) => {
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(p.x - 4, p.y - 46, 8, 46);
    ctx.strokeRect(p.x - 4, p.y - 46, 8, 46);
  });
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tl.x - 14, tl.y - 48);
  ctx.quadraticCurveTo((tl.x + tr.x) * 0.5, (tl.y + tr.y) * 0.5 - 42, tr.x + 14, tr.y - 48);
  ctx.stroke();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 5.5;
  ctx.stroke();
  ctx.restore();
  drawSakuraTree(ctx, -9.8, -17.2, 0.98, th.ambientType);
  drawSakuraTree(ctx, -0.4, -17.2, 0.94, th.ambientType);
  drawBambooCluster(ctx, -12.0, -15.6);
  drawBambooCluster(ctx, 2.2, -15.8);
}

function drawKyotoSouthAndEastTown(ctx, state, th, skipSmallLabels = false) {
  // Tầng 4: Lối đá & Ô đất quy hoạch 4 Cánh Mở Rộng
  drawKyotoWingsGround(ctx, state);

  // Tầng 5: Kiến trúc cắt lớp 4 Cánh Mở Rộng + Cây cối & Nhà phố phụ Y-Sorted!
  const items = [];
  const push = (col, row, draw) => items.push({ depth: col + row, draw });

  push(-16.6, 0.5, () => drawTeppanWingBuilding(ctx, state));
  push(0.1, 26.8, () => drawRamenWingBuilding(ctx, state));
  push(12.0, 27.1, () => drawTeahouseWingBuilding(ctx, state));
  push(40.5, 8.8, () => drawKaisekiWingBuilding(ctx, state));
  push(35.8, 3.2, () => drawStoneLantern(ctx, 35.8, 3.2));

  // Cây anh đào, bụi tre & đèn đá rìa 4 hướng (trả lại mảng xanh sạch đẹp phía Bắc Xưởng Sơ Chế!)
  push(-22.4, -3.5, () => drawSakuraTree(ctx, -22.4, -3.5, 1.05, th.ambientType));
  push(-22.2, 5.5, () => drawBambooCluster(ctx, -22.2, 5.5));
  push(-22.0, 12.2, () => drawSakuraTree(ctx, -22.0, 12.2, 1.0, th.ambientType));
  push(-16.5, -10.5, () => drawBambooCluster(ctx, -16.5, -10.5));
  push(21.4, -16.4, () => drawSakuraTree(ctx, 21.4, -16.4, 0.98, th.ambientType));
  push(27.2, -16.5, () => drawSakuraTree(ctx, 27.2, -16.5, 1.0, th.ambientType));
  push(36.8, -4.5, () => drawSakuraTree(ctx, 36.8, -4.5, 1.0, th.ambientType));
  push(36.8, 15.0, () => drawSakuraTree(ctx, 36.8, 15.0, 0.96, th.ambientType));
  push(-18.5, 25.5, () => drawSakuraTree(ctx, -18.5, 25.5, 1.04, th.ambientType));
  push(22.5, 25.5, () => drawSakuraTree(ctx, 22.5, 25.5, 1.04, th.ambientType));
  push(5.6, 22.3, () => drawStoneLantern(ctx, 5.6, 22.3));

  // Nhà Machiya cổ rìa Nam-Tây & Đông-Nam (đã dọn 2 căn nhà bên phải Quán Ramen nhường chỗ cho Vườn Trà Đạo!)
  push(-13.5, 25.8, () => drawNeighborMachiya(ctx, -15.6, 23.6, -11.4, 27.6, '#F5E6D3', th));
  push(38.4, 24.5, () => drawNeighborMachiya(ctx, 36.4, 22.4, 40.2, 26.6, '#EFE5D6', th));

  items.sort((a, b) => a.depth - b.depth);
  items.forEach((it) => it.draw());

  // Tầng 6: Biển tên gỗ (bỏ qua khi đang dùng Screen-Space Crisp Pass để tránh chữ mờ!)
  if (!skipSmallLabels) {
    drawKyotoWingsSigns(ctx, state);
  }
}

// =========================================================================
// HÀM VẼ THẾ GIỚI TĨNH CHUNG (Dùng cho cả Tiled High-Res Cache 2x–2.5x lẫn Fallback Bake!)
// =========================================================================
export function renderSushiEnvironmentWorld(ctx, state, opts = null) {
  const loc = getLocationByIndex(state?.currentLocation || 0);
  const th = loc.theme;
  const locIdx = loc.index;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Màn 2 (loc_1): Quảng Trường Tuscany — Trattoria Ý (100% 2D Vector Địa Trung Hải độc lập!)
  if (locIdx === 1) {
    drawItalyTuscanyEnvironment(ctx, state, th);
    return;
  }

  // 1) Nền đất / biển / phố đêm phủ kín toàn bộ bản đồ theo chủ đề địa điểm
  const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  bgGrad.addColorStop(0, th.grassTop);
  bgGrad.addColorStop(0.55, th.grassMid);
  bgGrad.addColorStop(1, th.grassBot);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Họa tiết nền riêng theo từng địa điểm (Hoa dại / Sóng biển / Đốm sáng Neon / Lá phong rơi tĩnh)
  for (let i = 0; i < 65; i++) {
    const fx = (i * 197 + 43) % WORLD_W;
    const fy = (i * 131 + 29) % WORLD_H;
    if (th.ambientType === 'ocean') {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx, fy, 12 + (i % 5) * 3, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else if (th.ambientType === 'maple') {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(220, 38, 38, 0.35)' : 'rgba(249, 115, 22, 0.35)';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 4, 2.2, i, 0, Math.PI * 2);
      ctx.fill();
    } else if (th.ambientType === 'neon' || th.ambientType === 'fireflies') {
      ctx.fillStyle =
        th.ambientType === 'neon'
          ? i % 2 === 0 ? 'rgba(236, 72, 153, 0.24)' : 'rgba(34, 211, 238, 0.24)'
          : 'rgba(254, 240, 138, 0.22)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,253,249,0.5)' : i % 3 === 1 ? 'rgba(253,224,71,0.45)' : 'rgba(134,239,172,0.5)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2) Tầng 1-3: Đồi nền, Kênh nước, Đại lộ 2 làn, Cầu bắc qua kênh, Vỉa hè Ishidatami & Bãi đỗ xe (TRƯỚC toàn bộ công trình & cây!)
  if (locIdx === 0) {
    drawKyotoHillsAndWater(ctx, th);
  }
  drawStreetAndParking(ctx, state?.parking?.slots || 3, th);

  // 3) Tầng 2B & 4-5A: Đền Thần Đạo phía Bắc, Ao Cá Koi, Nông Trại & Kho Lạnh Độc Lập
  if (locIdx === 0) {
    drawKyotoNorthShrine(ctx, th);
  }
  drawKoiPondAndGarden(ctx, th);
  drawFarmAndColdStorage(ctx, state, th);

  // 4) Nhà phố cổ Machiya lân cận (với loc_2..4 đặt rìa phải; riêng loc_0 nhường cánh Đông cho 8 Phân Khu Mở Rộng!)
  if (locIdx !== 0) {
    drawNeighborMachiya(ctx, 20.8, 1.0, 23.6, 5.2, locIdx === 3 ? '#334155' : '#F5E6D3', th);
    drawNeighborMachiya(ctx, 20.8, 6.4, 23.6, 10.6, locIdx === 3 ? '#1E293B' : '#FCE7D6', th);
  }

  // 5) Tầng 5: Đại Nhà Hàng Chính 4 Cấp & 8 Phân Khu Mở Rộng (100% phía Bắc đường nhựa!)
  drawRestaurantInterior(ctx, state, th);
  drawPhase3Expansions(ctx, state, th);
  if (locIdx === 0) {
    drawOldTownExpansionZones(ctx, state);
  }

  // 6) Tầng 5B: Cây cối, Bụi tre, Đèn lồng đá vành đai (cách mái nhà/đường/kênh >= 1.5 ô) + Dãy phố Machiya đối diện đường (Y-Sorted!)
  drawBambooCluster(ctx, -11.4, -12.6);
  drawBambooCluster(ctx, -1.5, -13.6);
  drawBambooCluster(ctx, 13.8, -12.4);
  if (locIdx === 0) {
    drawBambooCluster(ctx, 28.4, 2.0);
    drawBambooCluster(ctx, 28.4, 9.0);
    drawSakuraTree(ctx, 28.5, 13.6, 0.98, th.ambientType);
    drawSakuraTree(ctx, 23.4, -11.8, 1.0, th.ambientType);
    drawKyotoSouthAndEastTown(ctx, state, th, Boolean(opts?.skipSmallLabels));
  } else {
    drawBambooCluster(ctx, 19.2, -3.5);
    drawSakuraTree(ctx, 19.2, 3.6, 0.94, th.ambientType);
    drawSakuraTree(ctx, 19.2, 10.4, 0.92, th.ambientType);
  }
  drawStoneLantern(ctx, -8.5, 1.4);
  drawStoneLantern(ctx, -8.5, 9.2);
  drawStoneLantern(ctx, 1.2, -5.0);
  drawStoneLantern(ctx, 7.2, -5.0);
  drawSakuraTree(ctx, -13.6, 1.6, 1.06, th.ambientType);
  drawSakuraTree(ctx, -13.4, 9.4, 1.0, th.ambientType);
  drawSakuraTree(ctx, 11.4, -14.8, 1.0, th.ambientType);

  // 7) Tầng 6: Công trình biểu tượng đặc trưng riêng cho từng địa điểm
  drawLocationLandmarks(ctx, locIdx);
}

// =========================================================================
// HÀM BAKE TƯƠNG THÍCH NGƯỢC LÊN 1 CANVAS ĐƠN (Fallback & Test)
// =========================================================================
export function bakeSushiEnvironment(state, reuseCanvas = null) {
  const perf = getPerfProfile();
  const MAX_BAKE_DIM = perf.maxStaticTexSize || 2048;
  const bakeScale = Math.min(1, MAX_BAKE_DIM / Math.max(WORLD_W, WORLD_H));
  const bw = Math.round(WORLD_W * bakeScale);
  const bh = Math.round(WORLD_H * bakeScale);

  let canvas = reuseCanvas;
  if (!canvas || canvas.width !== bw || canvas.height !== bh) {
    canvas = document.createElement('canvas');
    canvas.width = bw;
    canvas.height = bh;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, bw, bh);
  ctx.setTransform(bakeScale, 0, 0, bakeScale, 0, 0);
  renderSushiEnvironmentWorld(ctx, state);
  return canvas;
}
