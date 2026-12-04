// Đồ họa Thời Tiết 2D Vector Động & Ô Che Mưa 2D (Zero-GC Object Pool • 60fps iOS Safari)
// - 4 trạng thái khí quyển: Nắng Đẹp (3 tia nắng + 18 hạt bụi), Mưa Rào (55 giọt mưa + 18 gợn nước),
//   Gió Thu (22 lá bay 2D đổi màu theo Chi nhánh), Cầu Vồng Sau Mưa (vòng 7 sắc pastel + mây + 16 sao 4 cánh)
// - Ô che mưa 2D tự động cho NPC ngoài trời & ô tai mèo vàng độc quyền cho Sếp Mochi!

import { iso } from './cityEnvironment';
import { ISO_LAYOUT } from './tycoonConfig';

const INK = '#3B3430';
const UMBRELLA_PALETTES = [
  { main: '#FF8FA3', alt: '#FFB7C5' }, // Hồng san hô
  { main: '#6EE7B7', alt: '#A7F3D0' }, // Xanh mint
  { main: '#FDE047', alt: '#FEF08A' }, // Vàng kem
  { main: '#60A5FA', alt: '#93C5FD' }  // Xanh trời
];

// =========================================================================
// 1. OBJECT POOL CỐ ĐỊNH TRONG WORLDREF (ZERO-GC ALLOCATION TRONG rAF!)
// =========================================================================
export function createWeatherPool() {
  return {
    activeType: 'sunny',
    prevType: 'sunny',
    blend: 1, // Nội suy 0 -> 1 trong ~1.5s khi chuyển thời tiết
    sunMotes: Array.from({ length: 18 }, (_, i) => ({
      x: (i * 0.057 + 0.03) % 1,
      y: (i * 0.13 + 0.05) % 1,
      r: 1.5 + (i % 3) * 0.7,
      speed: 0.012 + (i % 4) * 0.005,
      phase: i * 1.1
    })),
    raindrops: Array.from({ length: 55 }, (_, i) => ({
      x: (i * 0.0187 + (i % 7) * 0.11) % 1,
      y: (i * 0.073) % 1,
      len: 12 + (i % 4) * 3.5,
      speed: 1.25 + (i % 5) * 0.14
    })),
    ripples: Array.from({ length: 18 }, (_, i) => ({
      gx: -6 + ((i * 3.7) % 24),
      gy: 13.0 + ((i * 2.1) % 7.2),
      t: (i / 18) % 1,
      speed: 0.75 + (i % 3) * 0.18
    })),
    leaves: Array.from({ length: 22 }, (_, i) => ({
      x: (i * 0.047) % 1,
      y: (i * 0.091) % 1,
      rot: i * 0.9,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 3) * 0.5),
      vx: 0.09 + (i % 4) * 0.02,
      vy: 0.06 + (i % 3) * 0.018,
      swayPhase: i * 1.3,
      size: 4.2 + (i % 3) * 1.2,
      colorIdx: i % 3
    })),
    sparkles: Array.from({ length: 16 }, (_, i) => ({
      x: 0.06 + ((i * 0.19) % 0.88),
      y: 0.08 + ((i * 0.27) % 0.72),
      phase: i * 0.85,
      size: 4 + (i % 3) * 1.6
    }))
  };
}

export function stepWeatherPool(pool, targetType, dt) {
  if (!pool) return;
  const safeDt = Math.min(Math.max(0, dt), 0.05);

  if (targetType && targetType !== pool.activeType) {
    pool.prevType = pool.activeType;
    pool.activeType = targetType;
    pool.blend = 0;
  }
  if (pool.blend < 1) {
    pool.blend = Math.min(1, pool.blend + safeDt / 1.5);
  }

  const active = pool.activeType;
  const prev = pool.prevType;
  const need = (t) => active === t || (pool.blend < 1 && prev === t);

  if (need('sunny')) {
    for (let i = 0; i < pool.sunMotes.length; i++) {
      const m = pool.sunMotes[i];
      m.phase += safeDt * 1.6;
      m.y -= m.speed * safeDt;
      m.x += Math.sin(m.phase) * 0.008 * safeDt;
      if (m.y < -0.05) m.y = 1.05;
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }
  }

  if (need('rain')) {
    for (let i = 0; i < pool.raindrops.length; i++) {
      const d = pool.raindrops[i];
      d.y += d.speed * safeDt;
      d.x -= d.speed * 0.26 * safeDt;
      if (d.y > 1.05) {
        d.y = -0.05;
        d.x = (d.x + 1.37) % 1;
      }
      if (d.x < -0.05) d.x += 1.1;
    }
    for (let i = 0; i < pool.ripples.length; i++) {
      const rp = pool.ripples[i];
      rp.t += rp.speed * safeDt;
      if (rp.t >= 1) {
        rp.t = 0;
        rp.gx = -5.5 + ((rp.gx + 7.3 + i * 1.9) % 23);
        rp.gy = 12.9 + ((rp.gy + 2.7 + i * 0.8) % 7.4);
      }
    }
  }

  if (need('breeze')) {
    for (let i = 0; i < pool.leaves.length; i++) {
      const lf = pool.leaves[i];
      lf.swayPhase += safeDt * 2.4;
      lf.rot += lf.rotSpeed * safeDt;
      lf.x += (lf.vx + Math.sin(lf.swayPhase) * 0.03) * safeDt;
      lf.y += (lf.vy + Math.cos(lf.swayPhase * 0.8) * 0.015) * safeDt;
      if (lf.x > 1.08) lf.x = -0.08;
      if (lf.y > 1.08) {
        lf.y = -0.06;
        lf.x = (lf.x + 0.43) % 1;
      }
    }
  }

  if (need('rainbow')) {
    for (let i = 0; i < pool.sparkles.length; i++) {
      pool.sparkles[i].phase += safeDt * 2.8;
    }
  }
}

function getTypeAlpha(pool, type) {
  if (pool.activeType === type) return pool.blend;
  if (pool.prevType === type && pool.blend < 1) return 1 - pool.blend;
  return 0;
}

// =========================================================================
// 2. VẼ GỢN NƯỚC MƯA ELIP ISOMETRIC TRÊN ĐƯỜNG NHỰA & BÃI XE (WORLD SPACE)
// =========================================================================
export function drawWeatherWorldRipples(ctx, pool, isVisible, isTokyoNight = false) {
  if (!pool) return;
  const rainAlpha = getTypeAlpha(pool, 'rain');
  if (rainAlpha <= 0.02) return;

  ctx.save();
  ctx.lineWidth = 1.1;
  for (let i = 0; i < pool.ripples.length; i++) {
    const rp = pool.ripples[i];
    const p = iso(rp.gx, rp.gy, 0);
    if (!isVisible(p.x, p.y, 40)) continue;
    const a = (1 - rp.t) * 0.5 * rainAlpha;
    if (a <= 0.02) continue;
    ctx.strokeStyle = isTokyoNight
      ? `rgba(103, 232, 249, ${a})`
      : `rgba(224, 242, 254, ${a})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 2.5 + rp.t * 9.5, 1.2 + rp.t * 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// 3. VẼ Ô CHE MƯA 2D VECTOR TRÊN ĐẦU NPC & Ô TAI MÈO VÀNG CHO SẾP MOCHI!
// =========================================================================
export function isOutdoorsInRain(gx, gy) {
  return gy > ISO_LAYOUT.hall.frontWallY + 0.15;
}

export function drawUmbrella2D(ctx, sx, sy, idSeed = 0, isBoss = false) {
  ctx.save();
  ctx.translate(sx, sy);

  if (isBoss) {
    // Ô tai mèo vàng nắng trong mờ độc quyền cho Sếp Mochi!
    const cy = -34;
    // Tay cầm mảnh
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, cy);
    ctx.stroke();

    // 2 Tai mèo nhỏ xinh trên vòm ô
    ctx.fillStyle = 'rgba(253, 224, 71, 0.92)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8, cy + 2);
    ctx.lineTo(-10, cy - 6);
    ctx.lineTo(-3, cy - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(8, cy + 2);
    ctx.lineTo(10, cy - 6);
    ctx.lineTo(3, cy - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vòm ô vàng nắng trong mờ chia múi
    ctx.beginPath();
    ctx.arc(0, cy + 7, 14.5, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Múi giữa & điểm sáng highlight
    ctx.beginPath();
    ctx.moveTo(0, cy - 7.5);
    ctx.quadraticCurveTo(-5, cy + 1, -5.5, cy + 7);
    ctx.moveTo(0, cy - 7.5);
    ctx.quadraticCurveTo(5, cy + 1, 5.5, cy + 7);
    ctx.strokeStyle = 'rgba(146, 64, 14, 0.45)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Ô vòm 2D Vector pastel cho khách hàng & cư dân vỉa hè
  const pal = UMBRELLA_PALETTES[Math.abs(idSeed) % UMBRELLA_PALETTES.length];
  const cy = -24;

  // Tay cầm gọn
  ctx.strokeStyle = '#5C4735';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, cy);
  ctx.stroke();

  // Chóp ô
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(0, cy - 5.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Vòm ô chia múi cong
  ctx.beginPath();
  ctx.arc(0, cy + 5, 11.2, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = pal.main;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.15;
  ctx.stroke();

  // Múi sáng ở giữa
  ctx.beginPath();
  ctx.moveTo(0, cy - 6.2);
  ctx.quadraticCurveTo(-4.2, cy, -4.2, cy + 5);
  ctx.lineTo(4.2, cy + 5);
  ctx.quadraticCurveTo(4.2, cy, 0, cy - 6.2);
  ctx.closePath();
  ctx.fillStyle = pal.alt;
  ctx.fill();
  ctx.strokeStyle = 'rgba(59, 52, 48, 0.42)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.restore();
}

// =========================================================================
// 4. VẼ LỚP KHÍ QUYỂN THỜI TIẾT TOÀN MÀN HÌNH (SCREEN SPACE • ZERO GC)
// =========================================================================
export function drawWeatherScreenAtmosphere(ctx, pool, W, H, branchIndex = 0, now = 0) {
  if (!pool) return;
  const isTokyo = branchIndex === 4;
  const isBeach = branchIndex === 3;

  // --- A. NẮNG ĐẸP (3 dải tia nắng chéo mềm + 18 hạt bụi nắng lung linh) ---
  const sunA = getTypeAlpha(pool, 'sunny');
  if (sunA > 0.02) {
    ctx.save();
    const drift = Math.sin(now / 3600) * 28;
    for (let i = 0; i < 3; i++) {
      const rx = W * (0.58 + i * 0.22) + drift;
      const grad = ctx.createLinearGradient(rx, 0, rx - 140, H * 0.72);
      grad.addColorStop(0, `rgba(255, 245, 196, ${0.11 * sunA})`);
      grad.addColorStop(1, 'rgba(255, 245, 196, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 68, 0);
      ctx.lineTo(rx - 95, H * 0.78);
      ctx.lineTo(rx - 165, H * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < pool.sunMotes.length; i++) {
      const m = pool.sunMotes[i];
      const tw = 0.35 + Math.sin(m.phase) * 0.3;
      ctx.fillStyle = `rgba(255, 250, 215, ${tw * sunA})`;
      ctx.beginPath();
      ctx.arc(m.x * W, m.y * H, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- B. MƯA RÀO (Lớp phủ mát dịu + 55 giọt mưa chéo khử răng cưa) ---
  const rainA = getTypeAlpha(pool, 'rain');
  if (rainA > 0.02) {
    ctx.save();
    ctx.fillStyle = isTokyo
      ? `rgba(25, 42, 86, ${0.18 * rainA})`
      : `rgba(45, 72, 108, ${0.14 * rainA})`;
    ctx.fillRect(0, 0, W, H);

    ctx.lineCap = 'round';
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = isTokyo
      ? `rgba(103, 232, 249, ${0.58 * rainA})`
      : `rgba(224, 242, 254, ${0.55 * rainA})`;
    ctx.beginPath();
    for (let i = 0; i < pool.raindrops.length; i++) {
      const d = pool.raindrops[i];
      const x = d.x * W;
      const y = d.y * H;
      ctx.moveTo(x, y);
      ctx.lineTo(x - d.len * 0.26, y + d.len);
    }
    ctx.stroke();
    ctx.restore();
  }

  // --- C. GIÓ THU LÁ BAY (Lớp phủ hổ phách nhẹ + 22 lá 2D Vector xoay trục) ---
  const breezeA = getTypeAlpha(pool, 'breeze');
  if (breezeA > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(245, 190, 120, ${0.08 * breezeA})`;
    ctx.fillRect(0, 0, W, H);

    const leafPalette = isTokyo
      ? ['#F9A8D4', '#F472B6', '#FBCFE8'] // Cánh hoa anh đào Tokyo!
      : isBeach
      ? ['#FDE047', '#FB7185', '#4ADE80'] // Cánh hoa & lá nhiệt đới Biển Đảo!
      : ['#FB923C', '#FACC15', '#86EFAC']; // Cam đào, vàng nắng, lá xanh non!

    ctx.globalAlpha = 0.88 * breezeA;
    for (let i = 0; i < pool.leaves.length; i++) {
      const lf = pool.leaves[i];
      const x = lf.x * W;
      const y = lf.y * H;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lf.rot);
      ctx.fillStyle = leafPalette[lf.colorIdx];
      ctx.strokeStyle = 'rgba(59, 52, 48, 0.45)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.size, lf.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // --- D. CẦU VỒNG SAU MƯA (Vòng cung 7 sắc pastel + mây bông + 16 sao 4 cánh) ---
  const rbA = getTypeAlpha(pool, 'rainbow');
  if (rbA > 0.02) {
    ctx.save();
    // Ánh sáng bầu trời ấm áp nhẹ
    ctx.fillStyle = `rgba(255, 248, 220, ${0.07 * rbA})`;
    ctx.fillRect(0, 0, W, H);

    // Vòng cung cầu vồng 7 sắc pastel vắt ngang góc trời trên
    const cx = W * 0.52;
    const cy = H * 0.28;
    const baseR = Math.min(W * 0.62, 250);
    const rainbowCols = [
      '#FCA5A5',
      '#FDBA74',
      '#FDE047',
      '#86EFAC',
      '#7DD3FC',
      '#A5B4FC',
      '#D8B4FE'
    ];
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.38 * rbA;
    for (let i = 0; i < rainbowCols.length; i++) {
      ctx.strokeStyle = rainbowCols[i];
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR - i * 5.2, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }

    // 2 Cụm mây trắng bông 2D bo tròn ở 2 chân cầu vồng
    const drawMiniCloud = (mx, my, scale) => {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);
      ctx.fillStyle = 'rgba(255, 253, 249, 0.82)';
      ctx.beginPath();
      ctx.arc(-12, 2, 10, 0, Math.PI * 2);
      ctx.arc(0, -3, 13, 0, Math.PI * 2);
      ctx.arc(13, 2, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    ctx.globalAlpha = 0.72 * rbA;
    drawMiniCloud(cx - baseR * 0.82, cy - baseR * 0.28, 0.85);
    drawMiniCloud(cx + baseR * 0.82, cy - baseR * 0.28, 0.85);

    // 16 Ngôi sao lấp lánh 4 cánh
    for (let i = 0; i < pool.sparkles.length; i++) {
      const sp = pool.sparkles[i];
      const pulse = 0.3 + Math.max(0, Math.sin(sp.phase)) * 0.7;
      const sx = sp.x * W;
      const sy = sp.y * H;
      const r = sp.size * pulse;
      ctx.globalAlpha = pulse * 0.75 * rbA;
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx, sy, sx + r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + r);
      ctx.quadraticCurveTo(sx, sy, sx - r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - r);
      ctx.fill();
    }
    ctx.restore();
  }
}
