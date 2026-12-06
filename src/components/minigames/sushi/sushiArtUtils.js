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
