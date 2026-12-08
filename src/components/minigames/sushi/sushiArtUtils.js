// Hệ thống đổ bóng, ánh sáng định hướng Tây-Bắc (NW) & bộ vẽ chất liệu thủ tục 2D Vector Isometric
// Dùng chung cho OffscreenCanvas (Static Layer Baking) & Live Canvas 60fps
import { isSmoothPerfMode } from '../../../utils/tabletPerfUtils';

export const ART_INK = '#4A3525';
export const DETAIL_INK = 'rgba(74, 53, 37, 0.42)';
export const HIGHLIGHT_CREAM = 'rgba(255, 252, 240, 0.55)';

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

// Điều chỉnh sắc độ màu Hex (#RRGGBB) kèm tùy chọn pha sắc lạnh nhẹ cho mặt bóng đổ bên phải
export function shadeHex(hex, delta = 0, coolShift = 0) {
  if (!hex || typeof hex !== 'string' || hex[0] !== '#' || (hex.length !== 7 && hex.length !== 4)) {
    return hex || '#D9C3A3';
  }
  const full =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const r0 = parseInt(full.slice(1, 3), 16);
  const g0 = parseInt(full.slice(3, 5), 16);
  const b0 = parseInt(full.slice(5, 7), 16);
  const f = 1 + delta;
  const r = clampByte(r0 * f - coolShift * 14);
  const g = clampByte(g0 * f - coolShift * 8);
  const b = clampByte(b0 * f + coolShift * 12);
  return `rgb(${r},${g},${b})`;
}

// Bóng tiếp đất 2 tầng: (a) bóng đổ nghiêng Đông-Nam nhẹ + (b) bóng tiếp xúc đậm sát chân đế
export function drawContactShadow(ctx, x, y, rx, ry, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);

  // Tầng 1: bóng đổ nghiêng về hướng Đông-Nam
  ctx.fillStyle = 'rgba(35, 25, 20, 0.16)';
  ctx.beginPath();
  ctx.ellipse(rx * 0.16 + 2.5, ry * 0.18 + 2.2, rx * 1.12, ry * 1.06, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tầng 2: bóng tiếp xúc đậm sát chân đế
  ctx.fillStyle = 'rgba(35, 25, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0.6, rx * 0.78, ry * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Dải bóng tụ chân tường (Wall Ambient Occlusion) tạo chiều sâu mô hình Diorama thật
export function drawWallAO(ctx, x0, y0, x1, y1, nx, ny, width = 9, alpha = 0.22) {
  ctx.save();
  const mx = (x0 + x1) * 0.5;
  const my = (y0 + y1) * 0.5;
  const grad = ctx.createLinearGradient(mx, my, mx + nx * width, my + ny * width);
  grad.addColorStop(0, `rgba(35, 24, 18, ${alpha})`);
  grad.addColorStop(1, 'rgba(35, 24, 18, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1 + nx * width, y1 + ny * width);
  ctx.lineTo(x0 + nx * width, y0 + ny * width);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Khối hộp Isometric 3 mặt chuẩn ánh sáng Tây-Bắc (NW):
// - Mặt trên: LinearGradient sáng + highlight sống cạnh 1px kem sáng
// - Mặt trái: ấm áp (tông chính)
// - Mặt phải: tối hơn 18-25% pha sắc lạnh nhẹ tách khối sắc nét
export function drawIsoBoxShaded(
  ctx,
  isoToScreen,
  gx0,
  gy0,
  gx1,
  gy1,
  h,
  topFill,
  leftFill,
  rightFill,
  stroke = ART_INK,
  lw = 1.5
) {
  const b0 = isoToScreen(gx0, gy0);
  const b1 = isoToScreen(gx1, gy0);
  const b2 = isoToScreen(gx1, gy1);
  const b3 = isoToScreen(gx0, gy1);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Bóng đổ 2 tầng nghiêng Đông-Nam
  const shOffX = Math.min(14, Math.max(4, h * 0.16));
  const shOffY = Math.min(10, Math.max(3, h * 0.11));
  ctx.fillStyle = 'rgba(35, 25, 20, 0.15)';
  ctx.beginPath();
  ctx.moveTo(b3.x - 2, b3.y + 2);
  ctx.lineTo(b2.x + shOffX, b2.y + shOffY);
  ctx.lineTo(b1.x + shOffX + 2, b1.y + shOffY * 0.7);
  ctx.lineTo(b0.x + 2, b0.y + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(35, 25, 20, 0.24)';
  ctx.beginPath();
  ctx.moveTo(b3.x - 1, b3.y + 1.5);
  ctx.lineTo(b2.x + 3, b2.y + 2.5);
  ctx.lineTo(b1.x + 3, b1.y + 1.2);
  ctx.lineTo(b0.x, b0.y + 1);
  ctx.closePath();
  ctx.fill();

  // Mặt trái (gy1) - tông ấm có gradient nhẹ từ trên xuống
  const lGrad = ctx.createLinearGradient(b3.x, b3.y - h, b3.x, b3.y);
  lGrad.addColorStop(0, shadeHex(leftFill, 0.05));
  lGrad.addColorStop(1, shadeHex(leftFill, -0.07));
  ctx.beginPath();
  ctx.moveTo(b3.x, b3.y);
  ctx.lineTo(b2.x, b2.y);
  ctx.lineTo(b2.x, b2.y - h);
  ctx.lineTo(b3.x, b3.y - h);
  ctx.closePath();
  ctx.fillStyle = lGrad;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Mặt phải (gx1) - tối hơn & pha sắc lạnh nhẹ tách khối rõ
  const rGrad = ctx.createLinearGradient(b2.x, b2.y - h, b1.x, b1.y);
  rGrad.addColorStop(0, shadeHex(rightFill, -0.02, 0.45));
  rGrad.addColorStop(1, shadeHex(rightFill, -0.14, 0.75));
  ctx.beginPath();
  ctx.moveTo(b2.x, b2.y);
  ctx.lineTo(b1.x, b1.y);
  ctx.lineTo(b1.x, b1.y - h);
  ctx.lineTo(b2.x, b2.y - h);
  ctx.closePath();
  ctx.fillStyle = rGrad;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Mặt trên - sáng nhất theo hướng ánh sáng Tây-Bắc
  const tGrad = ctx.createLinearGradient(b0.x, b0.y - h, b2.x, b2.y - h);
  tGrad.addColorStop(0, shadeHex(topFill, 0.1));
  tGrad.addColorStop(0.65, topFill);
  tGrad.addColorStop(1, shadeHex(topFill, -0.06));
  ctx.beginPath();
  ctx.moveTo(b0.x, b0.y - h);
  ctx.lineTo(b1.x, b1.y - h);
  ctx.lineTo(b2.x, b2.y - h);
  ctx.lineTo(b3.x, b3.y - h);
  ctx.closePath();
  ctx.fillStyle = tGrad;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Highlight mảnh 1px màu kem sáng dọc sống cạnh đón sáng trên-trái
  ctx.strokeStyle = HIGHLIGHT_CREAM;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(b3.x + 1, b3.y - h);
  ctx.lineTo(b0.x, b0.y - h + 0.8);
  ctx.lineTo(b1.x - 1, b1.y - h);
  ctx.stroke();

  ctx.restore();
}

// Chất liệu ván sàn gỗ Hinoki chia thanh so le 3 sắc độ + vân gỗ mảnh & đinh chốt mờ
export function drawWoodPlanks(
  ctx,
  isoToScreen,
  gx0,
  gy0,
  gx1,
  gy1,
  baseHex = '#F3D6AE',
  plankStep = 0.55
) {
  const p0 = isoToScreen(gx0, gy0);
  const p1 = isoToScreen(gx1, gy0);
  const p2 = isoToScreen(gx1, gy1);
  const p3 = isoToScreen(gx0, gy1);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.clip();

  // Nền gradient ấm
  const g = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
  g.addColorStop(0, shadeHex(baseHex, 0.06));
  g.addColorStop(1, shadeHex(baseHex, -0.05));
  ctx.fillStyle = g;
  ctx.fillRect(
    Math.min(p0.x, p1.x, p2.x, p3.x) - 4,
    Math.min(p0.y, p1.y, p2.y, p3.y) - 4,
    Math.max(p0.x, p1.x, p2.x, p3.x) - Math.min(p0.x, p1.x, p2.x, p3.x) + 8,
    Math.max(p0.y, p1.y, p2.y, p3.y) - Math.min(p0.y, p1.y, p2.y, p3.y) + 8
  );

  const shades = [
    'rgba(255, 250, 238, 0.14)',
    'rgba(146, 98, 52, 0.06)',
    'rgba(120, 74, 34, 0.11)'
  ];

  // Các dải ván so le chạy theo trục X
  let row = 0;
  for (let y = gy0; y < gy1; y += plankStep) {
    const ny = Math.min(gy1, y + plankStep);
    const offset = (row % 2) * 1.1;
    let col = 0;
    for (let x = gx0 - offset; x < gx1; x += 2.2) {
      const sx0 = Math.max(gx0, x);
      const sx1 = Math.min(gx1, x + 2.2);
      if (sx1 <= sx0) continue;
      const a = isoToScreen(sx0, y);
      const b = isoToScreen(sx1, y);
      const c = isoToScreen(sx1, ny);
      const d = isoToScreen(sx0, ny);
      ctx.fillStyle = shades[(row + col) % shades.length];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.closePath();
      ctx.fill();

      // Đường vân gỗ mảnh giữa thanh
      const m0 = isoToScreen(sx0 + 0.12, (y + ny) * 0.5);
      const m1 = isoToScreen(sx1 - 0.12, (y + ny) * 0.5);
      ctx.strokeStyle = 'rgba(124, 81, 46, 0.13)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(m0.x, m0.y);
      ctx.lineTo(m1.x, m1.y);
      ctx.stroke();

      // Mạch ghép đầu ván + đinh chốt mờ
      if (sx0 > gx0 + 0.05) {
        ctx.strokeStyle = 'rgba(74, 53, 37, 0.24)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();

        const peg = isoToScreen(sx0 + 0.1, (y + ny) * 0.5);
        ctx.fillStyle = 'rgba(74, 53, 37, 0.22)';
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      col++;
    }

    // Mạch dọc thanh ván
    const l0 = isoToScreen(gx0, y);
    const l1 = isoToScreen(gx1, y);
    ctx.strokeStyle = 'rgba(74, 53, 37, 0.22)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(l0.x, l0.y);
    ctx.lineTo(l1.x, l1.y);
    ctx.stroke();
    row++;
  }

  ctx.restore();
}

// Chất liệu chiếu Tatami dệt sọc li ti + viền vải gấm Heri sắc nét
export function drawTatamiMats(
  ctx,
  isoToScreen,
  gx0,
  gy0,
  gx1,
  gy1,
  baseHex = '#D9E2AC',
  heriColor = '#1E3A5F'
) {
  const p0 = isoToScreen(gx0, gy0);
  const p1 = isoToScreen(gx1, gy0);
  const p2 = isoToScreen(gx1, gy1);
  const p3 = isoToScreen(gx0, gy1);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.clip();

  const g = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
  g.addColorStop(0, shadeHex(baseHex, 0.08));
  g.addColorStop(1, shadeHex(baseHex, -0.06));
  ctx.fillStyle = g;
  ctx.fill();

  // Sọc dệt chiếu Tatami li ti song song
  ctx.strokeStyle = 'rgba(92, 108, 48, 0.16)';
  ctx.lineWidth = 0.7;
  for (let y = gy0; y <= gy1; y += 0.18) {
    const a = isoToScreen(gx0, y);
    const b = isoToScreen(gx1, y);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Viền vải gấm Heri chia từng tấm chiếu Tatami
  ctx.strokeStyle = heriColor;
  ctx.lineWidth = 2.4;
  for (let x = gx0; x <= gx1 + 0.01; x += 2.0) {
    const a = isoToScreen(Math.min(gx1, x), gy0);
    const b = isoToScreen(Math.min(gx1, x), gy1);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (let y = gy0; y <= gy1 + 0.01; y += 1.6) {
    const a = isoToScreen(gx0, Math.min(gy1, y));
    const b = isoToScreen(gx1, Math.min(gy1, y));
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Chỉ vàng/kem mờ giữa viền Heri
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.28)';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  ctx.restore();
}

// Vẽ mái ngói Nhật Kawara nhiều lớp có sóng ngói chạy xuôi mái + sống nóc Mune nổi khối + 2 đầu đao Onigawara
export function drawKawaraRoof(
  ctx,
  isoToScreen,
  gx0,
  gy0,
  gx1,
  gy1,
  wallH,
  peakH = 26,
  roofColor = '#334155',
  ridgeColor = '#475569',
  accentGold = '#FACC15'
) {
  const ov = 0.22; // Mái hiên đua ra ngoài đổ bóng xuống tường
  const r0 = isoToScreen(gx0 - ov, gy0 - ov);
  const r1 = isoToScreen(gx1 + ov, gy0 - ov);
  const r2 = isoToScreen(gx1 + ov, gy1 + ov);
  const r3 = isoToScreen(gx0 - ov, gy1 + ov);
  const midStart = isoToScreen(gx0 - ov * 0.4, (gy0 + gy1) * 0.5);
  const midEnd = isoToScreen(gx1 + ov * 0.4, (gy0 + gy1) * 0.5);

  const e0 = { x: r0.x, y: r0.y - wallH };
  const e1 = { x: r1.x, y: r1.y - wallH };
  const e2 = { x: r2.x, y: r2.y - wallH };
  const e3 = { x: r3.x, y: r3.y - wallH };
  const m0 = { x: midStart.x, y: midStart.y - wallH - peakH };
  const m1 = { x: midEnd.x, y: midEnd.y - wallH - peakH };

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Bóng mái hiên hắt xuống tường (Eave shadow)
  ctx.fillStyle = 'rgba(28, 20, 16, 0.22)';
  ctx.beginPath();
  ctx.moveTo(e3.x, e3.y);
  ctx.lineTo(e2.x, e2.y);
  ctx.lineTo(e2.x, e2.y + 7);
  ctx.lineTo(e3.x, e3.y + 7);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(e2.x, e2.y);
  ctx.lineTo(e1.x, e1.y);
  ctx.lineTo(e1.x, e1.y + 7);
  ctx.lineTo(e2.x, e2.y + 7);
  ctx.closePath();
  ctx.fill();

  // Mái sau (đón sáng Tây-Bắc)
  const backGrad = ctx.createLinearGradient(e0.x, e0.y, m1.x, m1.y);
  backGrad.addColorStop(0, shadeHex(roofColor, 0.14));
  backGrad.addColorStop(1, shadeHex(roofColor, -0.04));
  ctx.fillStyle = backGrad;
  ctx.strokeStyle = ART_INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(e0.x, e0.y);
  ctx.lineTo(e1.x, e1.y);
  ctx.lineTo(m1.x, m1.y);
  ctx.lineTo(m0.x, m0.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mái trước (hướng sáng ấm hơn)
  const frontGrad = ctx.createLinearGradient(m0.x, m0.y, e2.x, e2.y);
  frontGrad.addColorStop(0, shadeHex(roofColor, 0.08));
  frontGrad.addColorStop(1, shadeHex(roofColor, -0.14, 0.4));
  ctx.fillStyle = frontGrad;
  ctx.beginPath();
  ctx.moveTo(e3.x, e3.y);
  ctx.lineTo(e2.x, e2.y);
  ctx.lineTo(m1.x, m1.y);
  ctx.lineTo(m0.x, m0.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tam giác đầu hồi bên phải (tối hơn tách khối)
  ctx.fillStyle = shadeHex(roofColor, -0.22, 0.6);
  ctx.beginPath();
  ctx.moveTo(e1.x, e1.y);
  ctx.lineTo(e2.x, e2.y);
  ctx.lineTo(m1.x, m1.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Đường gân sóng ngói Kawara chạy xuôi mái
  const ribs = Math.max(4, Math.min(12, Math.round((gx1 - gx0) * 2.2)));
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 0.9;
  for (let i = 1; i < ribs; i++) {
    const t = i / ribs;
    const rx = m0.x + (m1.x - m0.x) * t;
    const ry = m0.y + (m1.y - m0.y) * t;
    const fx = e3.x + (e2.x - e3.x) * t;
    const fy = e3.y + (e2.y - e3.y) * t;
    const bx = e0.x + (e1.x - e0.x) * t;
    const by = e0.y + (e1.y - e0.y) * t;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(fx, fy);
    ctx.moveTo(rx, ry);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }

  // Nóc sống mái Mune nổi khối
  ctx.strokeStyle = ART_INK;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(m0.x, m0.y);
  ctx.lineTo(m1.x, m1.y);
  ctx.stroke();

  ctx.strokeStyle = ridgeColor;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(m0.x, m0.y - 0.5);
  ctx.lineTo(m1.x, m1.y - 0.5);
  ctx.stroke();

  // Highlight kem mảnh dọc đỉnh sống nóc
  ctx.strokeStyle = HIGHLIGHT_CREAM;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(m0.x, m0.y - 1.4);
  ctx.lineTo(m1.x, m1.y - 1.4);
  ctx.stroke();

  // 2 đầu đao trang trí Onigawara
  [m0, m1].forEach((pt) => {
    ctx.fillStyle = ridgeColor;
    ctx.strokeStyle = ART_INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y - 1.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (accentGold) {
      ctx.fillStyle = accentGold;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y - 2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  ctx.restore();
}

// Lát đá Ishidatami bo góc nhẹ với khe mạch xám & đốm rêu xanh nhỏ tự nhiên
export function drawStonePath(
  ctx,
  isoToScreen,
  gx0,
  gy0,
  gx1,
  gy1,
  stoneFill = '#E7E1D6',
  groutColor = 'rgba(74, 53, 37, 0.24)'
) {
  const p0 = isoToScreen(gx0, gy0);
  const p1 = isoToScreen(gx1, gy0);
  const p2 = isoToScreen(gx1, gy1);
  const p3 = isoToScreen(gx0, gy1);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.clip();

  // Nền khe mạch
  ctx.fillStyle = shadeHex(stoneFill, -0.14);
  ctx.fill();

  const tones = [
    shadeHex(stoneFill, 0.05),
    stoneFill,
    shadeHex(stoneFill, -0.05),
    shadeHex(stoneFill, 0.02, 0.2)
  ];

  let rIdx = 0;
  for (let y = gy0; y < gy1; y += 0.9) {
    const off = (rIdx % 2) * 0.55;
    let cIdx = 0;
    for (let x = gx0 - off; x < gx1; x += 1.1) {
      const gap = 0.06;
      const sx0 = x + gap;
      const sy0 = y + gap;
      const sx1 = x + 1.1 - gap;
      const sy1 = y + 0.9 - gap;
      const a = isoToScreen(sx0, sy0);
      const b = isoToScreen(sx1, sy0);
      const c = isoToScreen(sx1, sy1);
      const d = isoToScreen(sx0, sy1);

      ctx.fillStyle = tones[(rIdx * 3 + cIdx) % tones.length];
      ctx.strokeStyle = groutColor;
      ctx.lineWidth = 0.85;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Highlight cạnh trên-trái viên đá
      ctx.strokeStyle = 'rgba(255, 252, 245, 0.35)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Đốm rêu xanh nhỏ tự nhiên xen kẽ
      if ((rIdx * 7 + cIdx * 11) % 9 === 0) {
        ctx.fillStyle = 'rgba(116, 168, 86, 0.38)';
        ctx.beginPath();
        ctx.ellipse(a.x + 2, a.y + 1, 3.2, 1.6, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      cIdx++;
    }
    rIdx++;
  }
  ctx.restore();
}

// Cache Sprite quầng sáng Offscreen (Zero-GC: tránh gọi createRadialGradient lặp lại mỗi frame 60fps!)
const glowSpriteCache = new Map();

function getCachedGlowSprite(innerRgba) {
  let sprite = glowSpriteCache.get(innerRgba);
  if (sprite) return sprite;
  const sz = 64;
  const c =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(sz, sz)
      : typeof document !== 'undefined'
      ? document.createElement('canvas')
      : null;
  if (!c) return null;
  c.width = sz;
  c.height = sz;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  const half = sz * 0.5;
  const grad = gctx.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.55, innerRgba.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * 0.35).toFixed(2)})`));
  grad.addColorStop(1, 'rgba(255, 214, 120, 0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, sz, sz);
  glowSpriteCache.set(innerRgba, c);
  return c;
}

// Quầng sáng khí quyển mềm (Zero-GC bằng cached sprite; tự tắt ở chế độ Tiết Kiệm Pin / Mượt 60fps)
export function drawWarmGlow(ctx, x, y, radius, innerRgba = 'rgba(255, 214, 120, 0.32)', forceDraw = false) {
  if (!forceDraw && isSmoothPerfMode()) return;
  const sprite = getCachedGlowSprite(innerRgba);
  if (sprite) {
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 1, x, y, radius);
  g.addColorStop(0, innerRgba);
  g.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// BỘ VẼ KIẾN TRÚC CHUẨN HÓA (v72): TƯỜNG CẮT LỚP, THỀM CỬA, LINE XẾP HÀNG & BIỂN HIỆU
// =========================================================================

// 1) Tường quán cắt lớp chuẩn (Cutaway Enclosure):
//    - Tường hậu cao (dày 0.24 ô, 3 mặt sáng-tối, ốp chân tường gỗ/đá + Wall AO mềm)
//    - Diềm mái Kawara / Terracotta nhô 0.18 ô khớp kín tuyệt đối góc nối tường (0px hở!)
//    - Gờ tường cắt lớp thấp (height ~ 14px ≈ 0.35 ô) bo kín chu vi mặt sàn mở, chừa khoảng cửa gọn + 2 trụ cột
export function drawIsoCutawayEnclosure(ctx, isoToScreen, opts) {
  const {
    x0,
    y0,
    x1,
    y1,
    wallH = 48,
    lowWallH = 14,
    wallThick = 0.24,
    eaveOverhang = 0.18,
    roofColor = '#334155',
    roofTrim = '#475569',
    wallLight = '#FFF7EB',
    wallMid = '#F5E8D7',
    wallDark = '#DFCBB3',
    plinthColor = '#A46A3D',
    postColor = '#5C3D28',
    accentGold = null,
    backNorth = true,
    backWest = true,
    frontSouth = false,
    frontEast = false,
    frontNorth = false,
    frontWest = false,
    door = null, // { side: 'south'|'north'|'west'|'east', start, end }
    style = 'japan'
  } = opts;

  const t = Math.max(0.18, wallThick);
  const plinthH = Math.min(18, Math.round(wallH * 0.3));

  // A) Wall Ambient Occlusion mềm dưới chân tường hậu
  if (backNorth) {
    const a0 = isoToScreen(x0 + (backWest ? t : 0), y0 + t);
    const a1 = isoToScreen(x1, y0 + t);
    drawWallAO(ctx, a0.x, a0.y, a1.x, a1.y, -0.5, 0.86, 10, 0.22);
  }
  if (backWest) {
    const b0 = isoToScreen(x0 + t, y0 + (backNorth ? t : 0));
    const b1 = isoToScreen(x0 + t, y1);
    drawWallAO(ctx, b0.x, b0.y, b1.x, b1.y, 0.5, 0.86, 10, 0.2);
  }

  // B) Tường hậu cao (Bắc: gy = y0..y0+t & Tây: gx = x0..x0+t) với khớp góc kín hoàn hảo tại (x0, y0)
  if (backNorth) {
    drawIsoBoxShaded(ctx, isoToScreen, x0, y0, x1, y0 + t, wallH, roofTrim, wallLight, wallDark, ART_INK, 1.7);
    drawIsoBoxShaded(
      ctx,
      isoToScreen,
      x0 + 0.02,
      y0 + 0.02,
      x1 - 0.02,
      y0 + t + 0.01,
      plinthH,
      shadeHex(plinthColor, 0.06),
      plinthColor,
      shadeHex(plinthColor, -0.14),
      ART_INK,
      1.1
    );
  }
  if (backWest) {
    drawIsoBoxShaded(ctx, isoToScreen, x0, y0, x0 + t, y1, wallH, roofTrim, wallMid, wallDark, ART_INK, 1.7);
    drawIsoBoxShaded(
      ctx,
      isoToScreen,
      x0 + 0.02,
      y0 + 0.02,
      x0 + t + 0.01,
      y1 - 0.02,
      plinthH,
      shadeHex(plinthColor, 0.04),
      shadeHex(plinthColor, -0.06),
      shadeHex(plinthColor, -0.18),
      ART_INK,
      1.1
    );
  }

  // C) Diềm mái ngói khít góc (nhô ra đúng eaveOverhang = 0.18 ô) + xà gỗ đỡ dưới mái
  if (backNorth || backWest) {
    const ov = eaveOverhang;
    const c00 = isoToScreen(x0 - ov, y0 - ov);
    const c10 = isoToScreen(x1 + ov, y0 - ov);
    const c01 = isoToScreen(x0 - ov, y1 + ov);
    const in00 = isoToScreen(x0 + t + 0.08, y0 + t + 0.08);
    const in10 = isoToScreen(x1 + ov, y0 + t + 0.08);
    const in01 = isoToScreen(x0 + t + 0.08, y1 + ov);

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Xà gỗ đỡ dưới mái (rafter trim)
    ctx.strokeStyle = postColor;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    if (backWest && backNorth) {
      ctx.moveTo(in01.x, in01.y - wallH + 2);
      ctx.lineTo(in00.x, in00.y - wallH + 2);
      ctx.lineTo(in10.x, in10.y - wallH + 2);
    } else if (backNorth) {
      ctx.moveTo(in00.x, in00.y - wallH + 2);
      ctx.lineTo(in10.x, in10.y - wallH + 2);
    } else {
      ctx.moveTo(in00.x, in00.y - wallH + 2);
      ctx.lineTo(in01.x, in01.y - wallH + 2);
    }
    ctx.stroke();

    // Tấm diềm mái khít góc (1 đường liền nét tại góc (x0, y0) -> 0px khe hở!)
    const eaveH = style === 'italy' ? 8 : 9;
    ctx.fillStyle = roofColor;
    ctx.strokeStyle = ART_INK;
    ctx.lineWidth = 1.6;
    if (backNorth) {
      ctx.beginPath();
      ctx.moveTo(c00.x, c00.y - wallH - eaveH);
      ctx.lineTo(c10.x, c10.y - wallH - eaveH);
      ctx.lineTo(in10.x, in10.y - wallH + 1);
      ctx.lineTo(in00.x, in00.y - wallH + 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (backWest) {
      ctx.beginPath();
      ctx.moveTo(c00.x, c00.y - wallH - eaveH);
      ctx.lineTo(in00.x, in00.y - wallH + 1);
      ctx.lineTo(in01.x, in01.y - wallH + 1);
      ctx.lineTo(c01.x, c01.y - wallH - eaveH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Sống nóc viền mái & chi tiết vàng kim (nếu có)
    ctx.strokeStyle = accentGold || roofTrim;
    ctx.lineWidth = accentGold ? 2.6 : 2.0;
    ctx.beginPath();
    if (backWest && backNorth) {
      ctx.moveTo(c01.x, c01.y - wallH - eaveH);
      ctx.lineTo(c00.x, c00.y - wallH - eaveH);
      ctx.lineTo(c10.x, c10.y - wallH - eaveH);
    } else if (backNorth) {
      ctx.moveTo(c00.x, c00.y - wallH - eaveH);
      ctx.lineTo(c10.x, c10.y - wallH - eaveH);
    } else {
      ctx.moveTo(c00.x, c00.y - wallH - eaveH);
      ctx.lineTo(c01.x, c01.y - wallH - eaveH);
    }
    ctx.stroke();
    ctx.restore();
  }

  // D) Gờ tường cắt lớp thấp (Cutaway Plinth) bọc mặt sàn mở + 2 trụ cột cửa
  const lowT = 0.2;
  const drawPost = (gx, gy, h = lowWallH + 6) => {
    drawIsoBoxShaded(
      ctx,
      isoToScreen,
      gx - 0.13,
      gy - 0.13,
      gx + 0.13,
      gy + 0.13,
      h,
      shadeHex(postColor, 0.12),
      postColor,
      shadeHex(postColor, -0.18),
      ART_INK,
      1.2
    );
  };

  const drawLowHorizontal = (side, gyStart, gyEnd) => {
    const segs =
      door && door.side === side
        ? [
            [x0, Math.max(x0, door.start)],
            [Math.min(x1, door.end), x1]
          ]
        : [[x0, x1]];
    segs.forEach(([sx0, sx1]) => {
      if (sx1 - sx0 < 0.22) return;
      drawIsoBoxShaded(ctx, isoToScreen, sx0, gyStart, sx1, gyEnd, lowWallH, plinthColor, wallMid, wallDark, ART_INK, 1.35);
    });
    if (door && door.side === side) {
      const midY = (gyStart + gyEnd) * 0.5;
      drawPost(door.start, midY, lowWallH + 8);
      drawPost(door.end, midY, lowWallH + 8);
    }
  };

  const drawLowVertical = (side, gxStart, gxEnd) => {
    const segs =
      door && door.side === side
        ? [
            [y0, Math.max(y0, door.start)],
            [Math.min(y1, door.end), y1]
          ]
        : [[y0, y1]];
    segs.forEach(([sy0, sy1]) => {
      if (sy1 - sy0 < 0.22) return;
      drawIsoBoxShaded(ctx, isoToScreen, gxStart, sy0, gxEnd, sy1, lowWallH, plinthColor, wallMid, wallDark, ART_INK, 1.35);
    });
    if (door && door.side === side) {
      const midX = (gxStart + gxEnd) * 0.5;
      drawPost(midX, door.start, lowWallH + 8);
      drawPost(midX, door.end, lowWallH + 8);
    }
  };

  if (frontNorth) drawLowHorizontal('north', y0, y0 + lowT);
  if (frontWest) drawLowVertical('west', x0, x0 + lowT);
  if (frontEast) drawLowVertical('east', x1 - lowT, x1);
  if (frontSouth) drawLowHorizontal('south', y1 - lowT, y1);

  // 4 trụ góc vững chắc khóa kín mép sàn
  if (frontSouth || frontEast) drawPost(x1 - 0.1, y1 - 0.1, lowWallH + 5);
  if (frontSouth && !backWest) drawPost(x0 + 0.1, y1 - 0.1, lowWallH + 5);
  if (frontEast && !backNorth) drawPost(x1 - 0.1, y0 + 0.1, lowWallH + 5);
}

// 2) Thềm đón khách liền mạch giữa ngưỡng cửa và vỉa hè lát đá + thảm chào nhỏ gọn
export function drawDoorPorchAndThreshold(ctx, isoToScreen, opts) {
  const {
    x0,
    y0,
    x1,
    y1,
    matX0 = null,
    matY0 = null,
    matX1 = null,
    matY1 = null,
    stoneFill = '#E7DDD0',
    matFill = '#C8B8A2',
    matStroke = ART_INK
  } = opts;

  drawStonePath(ctx, isoToScreen, x0, y0, x1, y1, stoneFill, 'rgba(74, 53, 37, 0.22)');
  const p0 = isoToScreen(x0, y0);
  const p1 = isoToScreen(x1, y0);
  const p2 = isoToScreen(x1, y1);
  const p3 = isoToScreen(x0, y1);
  ctx.save();
  ctx.strokeStyle = 'rgba(74, 53, 37, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.stroke();

  if (matX0 != null && matY0 != null && matX1 != null && matY1 != null) {
    const m0 = isoToScreen(matX0, matY0);
    const m1 = isoToScreen(matX1, matY0);
    const m2 = isoToScreen(matX1, matY1);
    const m3 = isoToScreen(matX0, matY1);
    ctx.fillStyle = matFill;
    ctx.strokeStyle = matStroke;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(m0.x, m0.y);
    ctx.lineTo(m1.x, m1.y);
    ctx.lineTo(m2.x, m2.y);
    ctx.lineTo(m3.x, m3.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// 3) Dải xếp hàng Cozy đồng nhất cho Quán Chính + 4 Cánh Mở Rộng + Trattoria Ý
//    Nền đá kem #EFE4D2 viền gỗ mảnh #C8B396 + cọc gỗ nâu dây đỏ trầm (Nhật) / cọc sắt rèn đen dây đỏ vang (Ý)
export function drawCozyQueueLane(ctx, isoToScreen, opts) {
  const {
    x0,
    y0,
    x1,
    y1,
    ropeEdge = 'south', // 'south' | 'north' | 'west' | 'east'
    postCount = 5,
    style = 'japan'
  } = opts;

  const p0 = isoToScreen(x0, y0);
  const p1 = isoToScreen(x1, y0);
  const p2 = isoToScreen(x1, y1);
  const p3 = isoToScreen(x0, y1);

  ctx.save();
  // Nền hành lang xếp hàng kem ấm tiệp vỉa hè
  ctx.fillStyle = '#EFE4D2';
  ctx.strokeStyle = '#C8B396';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tính danh sách cọc dọc mép ngoài của hàng chờ
  const posts = [];
  const count = Math.max(2, postCount);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    if (ropeEdge === 'south') {
      posts.push(isoToScreen(x0 + (x1 - x0) * t, y1));
    } else if (ropeEdge === 'north') {
      posts.push(isoToScreen(x0 + (x1 - x0) * t, y0));
    } else if (ropeEdge === 'west') {
      posts.push(isoToScreen(x0, y0 + (y1 - y0) * t));
    } else {
      posts.push(isoToScreen(x1, y0 + (y1 - y0) * t));
    }
  }

  const postCol = style === 'italy' ? '#1E293B' : '#78350F';
  const capCol = style === 'italy' ? '#EAB308' : '#D97706';
  const ropeCol = style === 'italy' ? '#881337' : '#991B1B';

  // Dây thừng võng nhẹ thanh lịch giữa các cọc
  ctx.strokeStyle = ropeCol;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < posts.length - 1; i++) {
    const a = posts[i];
    const b = posts[i + 1];
    ctx.moveTo(a.x, a.y - 10);
    ctx.quadraticCurveTo((a.x + b.x) * 0.5, (a.y + b.y) * 0.5 - 6.5, b.x, b.y - 10);
  }
  ctx.stroke();

  // Cọc gỗ nâu mảnh / cọc sắt rèn đen
  posts.forEach((pp) => {
    ctx.fillStyle = postCol;
    ctx.strokeStyle = ART_INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(pp.x - 2, pp.y - 14, 4, 14);
    ctx.strokeRect(pp.x - 2, pp.y - 14, 4, 14);
    ctx.fillStyle = capCol;
    ctx.beginPath();
    ctx.arc(pp.x, pp.y - 15, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// 4) Biển hiệu kiến trúc sắc nét gắn chính giữa đỉnh cổng / mặt tiền (tương phản cao, không bị NPC che!)
export function drawArchitecturalSignboard(ctx, x, y, text, opts = {}) {
  const {
    bg = '#4A3322',
    border = '#FDE68A',
    textColor = '#FFF8EE',
    fontSize = 9.5,
    padX = 10,
    height = 18,
    radius = 5
  } = opts;

  ctx.save();
  ctx.font = `900 ${fontSize}px 'Nunito', 'Quicksand', system-ui, sans-serif`;
  const tw = Math.ceil(ctx.measureText(text).width);
  const w = Math.max(46, tw + padX * 2);
  const h = height;
  const bx = Math.round(x - w * 0.5);
  const by = Math.round(y - h * 0.5);

  // Bóng đổ nhẹ sau biển hiệu
  ctx.fillStyle = 'rgba(30, 20, 14, 0.24)';
  ctx.beginPath();
  ctx.roundRect(bx + 1.5, by + 2, w, h, radius);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, radius);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

// 5) Hình bình hành chiếu đúng mặt phẳng tường Isometric (cửa cuốn, cửa kho, cửa sổ — cạnh đáy song song 100% chân tường!)
export function drawIsoWallQuad(
  ctx,
  isoToScreen,
  gx0,
  gy0,
  gx1,
  gy1,
  zBot,
  zTop,
  fill,
  stroke = ART_INK,
  lw = 1.4
) {
  const b0 = isoToScreen(gx0, gy0);
  const b1 = isoToScreen(gx1, gy1);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(b0.x, b0.y - zBot);
  ctx.lineTo(b1.x, b1.y - zBot);
  ctx.lineTo(b1.x, b1.y - zTop);
  ctx.lineTo(b0.x, b0.y - zTop);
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
  ctx.restore();
}
