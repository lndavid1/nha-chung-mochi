// Vẽ thực thể động 2D Vector trên Live Canvas 60fps:
// Khách mèo đa dạng trang phục, Bồi bàn bưng khay sushi / chồng đĩa bẩn, Đầu bếp khăn Hachimaki,
// Xe Kei-car pastel, 4 Đĩa Sushi 2D chi tiết, Chồng đĩa bẩn, Cá Koi bơi, Hoa anh đào rơi, Đèn lồng Chochin & Khói bếp
import { WORLD_W, isoToScreen, SUSHI_TABLES, SUSHI_SPOTS } from './sushiConfig';
import { FARM_PLOTS, getFarmPlotsForLocation, COLD_STORAGE_SPOT } from './sushiFarmConfig';
import {
  KAITEN_AREA,
  KAITEN_SEATS,
  HOT_KITCHEN_AREA,
  VIP_TABLES,
  getKaitenBeltPoint
} from './sushiPhase3Config';
import {
  ART_INK,
  HIGHLIGHT_CREAM,
  shadeHex,
  drawContactShadow,
  drawWarmGlow
} from './sushiArtUtils';
import { isSmoothPerfMode } from '../../../utils/tabletPerfUtils';
import {
  getTeppanPlateSprite,
  getTeppanStaffSprite,
  getRamenDishSprite,
  getRamenDirtyStackSprite,
  getRamenStaffSprite,
  getTeahouseDishSprite,
  getTeahouseDirtyTraySprite,
  getTeahouseStaffSprite,
  getKaisekiDishSprite,
  getKaisekiDirtyTraySprite,
  getKaisekiStaffSprite
} from './sushiWingsArt2D';

const INK = ART_INK;

function inView(x, y, vb) {
  if (!vb) return true;
  return x >= vb.minX && x <= vb.maxX && y >= vb.minY && y <= vb.maxY;
}

// =========================================================================
// 1. VẼ 12 ĐĨA MÓN NHẬT 2D CHI TIẾT (HỖ TRỢ 3 MÀU VIỀN ĐĨA BĂNG CHUYỀN: XANH / ĐỎ / VÀNG KIM)
// =========================================================================
export function drawSushiDish2D(ctx, x, y, dishId, scale = 1, plateTier = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Đĩa gốm Nhật bầu dục (viền Xanh Lam / Đỏ Son / Vàng Kim x2.5 nếu có plateTier)
  const plateFill =
    plateTier === 'gold'
      ? '#FEF08A'
      : plateTier === 'red'
      ? '#FEE2E2'
      : plateTier === 'blue'
      ? '#E0F2FE'
      : '#FFFDF9';
  const plateStroke =
    plateTier === 'gold'
      ? '#CA8A04'
      : plateTier === 'red'
      ? '#DC2626'
      : plateTier === 'blue'
      ? '#0284C7'
      : INK;

  ctx.fillStyle = plateFill;
  ctx.strokeStyle = plateStroke;
  ctx.lineWidth = plateTier === 'gold' ? 2.0 : 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 1, 10.8, 6.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Viền lòng đĩa tạo độ lõm 3D nhẹ
  ctx.strokeStyle = 'rgba(74, 53, 37, 0.16)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, 1.2, 8.2, 4.1, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (dishId === 'maki_cucumber') {
    [-3.5, 3.5].forEach((ox) => {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(ox, -1, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(ox, -1, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(ox - 0.6, -1, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(ox + 0.8, -1, 0.9, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (dishId === 'sashimi_shrimp') {
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(-1, -1.5, 6.5, 2.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(-3, -3, 1.6, 3);
    ctx.fillRect(0.5, -3, 1.6, 3);
  } else if (dishId === 'nigiri_otoro') {
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-6.2, -2.5, 12.4, 4.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.ellipse(0, -2.8, 7.6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FECDD3';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, -4.2);
    ctx.lineTo(4, -1.5);
    ctx.stroke();
  } else if (dishId === 'temaki_ikura') {
    // Cuộn phễu rong biển đầy trứng cá hồi cam
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-5, 2);
    ctx.lineTo(-7, -5);
    ctx.lineTo(5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EA580C';
    [-3, 0, 3].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(ox, -5.2, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(ox - 0.5, -5.8, 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EA580C';
    });
  } else if (dishId === 'ramen_tonkotsu') {
    // Bát gốm đen Ramen + nước dùng kem + trứng lòng đào + Chashu + Narutomaki + hành lá
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -1.2, 7.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.arc(0, -1.6, 5.3, 0, Math.PI * 2);
    ctx.fill();
    // Trứng lòng đào
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(-2.2, -1.8, 2.0, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(-2.2, -1.8, 1.1, 0, Math.PI * 2);
    ctx.fill();
    // Thịt Chashu & chả cá Narutomaki hồng + hành lá xanh
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.arc(2.3, -1.0, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F9A8D4';
    ctx.beginPath();
    ctx.arc(0.4, -3.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(-0.5, -0.2, 1.4, 1.4);
    ctx.fillRect(1.0, -3.0, 1.2, 1.2);
  } else if (dishId === 'tempura_ebi') {
    ctx.fillStyle = '#EAB308';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(-2.5, -1.5, 5.5, 2.2, -0.35, 0, Math.PI * 2);
    ctx.ellipse(2.5, -1.2, 5.5, 2.2, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Đuôi tôm đỏ nổi bật
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(-6.8, -0.5, 1.4, 0, Math.PI * 2);
    ctx.arc(6.8, -0.2, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (dishId === 'gyoza_pan') {
    ctx.fillStyle = '#FDE68A';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1.1;
    [-4, 0, 4].forEach((ox) => {
      ctx.beginPath();
      ctx.ellipse(ox, -1.2, 2.6, 3.6, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (dishId === 'unagi_don') {
    // Hộp sơn mài đen đỏ + lươn nướng bóng sốt rắc mè trắng
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-7.5, -5.5, 15, 9);
    ctx.strokeRect(-7.5, -5.5, 15, 9);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(-5.5, -3.5, 11, 5);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(-3.5, -2.0, 1.2, 1.2);
    ctx.fillRect(0.2, -1.0, 1.2, 1.2);
    ctx.fillRect(3.0, -2.4, 1.2, 1.2);
  } else if (dishId === 'sakura_mochi') {
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(0, -0.5, 6.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F9A8D4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, -1.8, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (dishId === 'cold_sake') {
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-5, -7, 5.5, 8, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.arc(4, -1.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (dishId === 'matcha_tea') {
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -1, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#84CC16';
    ctx.beginPath();
    ctx.arc(0, -1.8, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ECFCCB';
    ctx.beginPath();
    ctx.arc(-1.2, -2.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (
    dishId === 'pizza_margherita' ||
    dishId === 'pizza_quattro' ||
    dishId === 'pizza_prosciutto' ||
    dishId === 'pizza_truffle'
  ) {
    // 4 loại Pizza lò củi Ý viền nướng vàng giòn
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -0.5, 8.2, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle =
      dishId === 'pizza_quattro'
        ? '#FEF08A'
        : dishId === 'pizza_truffle'
        ? '#FDE68A'
        : '#EF4444';
    ctx.beginPath();
    ctx.ellipse(0, -0.7, 6.4, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (dishId === 'pizza_margherita') {
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(-2.2, -1.0, 1.5, 0, Math.PI * 2);
      ctx.arc(2.4, -0.2, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.ellipse(0, -1.2, 2.2, 1.0, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (dishId === 'pizza_prosciutto') {
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(-2.0, -1.0, 2.4, 1.3, 0.2, 0, Math.PI * 2);
      ctx.ellipse(2.2, -0.4, 2.3, 1.2, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (dishId === 'pizza_truffle') {
      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.arc(-2.4, -1.2, 1.3, 0, Math.PI * 2);
      ctx.arc(0.4, -0.2, 1.4, 0, Math.PI * 2);
      ctx.arc(2.8, -1.2, 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(-2, -1, 1.6, 0, Math.PI * 2);
      ctx.arc(2.2, -0.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (dishId === 'bruschetta_fresh') {
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-6.5, -3, 13, 5.2, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(-2.5, -1.5, 1.8, 0, Math.PI * 2);
    ctx.arc(1.5, -1.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(3.5, -1.2, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (dishId === 'pasta_carbonara' || dishId === 'pasta_bolognese') {
    ctx.fillStyle = dishId === 'pasta_carbonara' ? '#FDE047' : '#F59E0B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, -1.5, 6.8, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = dishId === 'pasta_bolognese' ? '#DC2626' : '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(0, -2.2, 4.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (dishId === 'lasagna_baked') {
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-6, -4.5, 12, 6.5);
    ctx.strokeRect(-6, -4.5, 12, 6.5);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-5, -4, 10, 2.2);
  } else if (dishId === 'risotto_truffle') {
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, -1, 6.6, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#581C87';
    ctx.beginPath();
    ctx.arc(-1.8, -1.5, 1.4, 0, Math.PI * 2);
    ctx.arc(2.0, -1.0, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (dishId === 'espresso_italia') {
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -1.5, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(0, -2.2, 3.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (dishId === 'gelato_tuscany') {
    [
      { x: -3.2, y: -2.2, c: '#F9A8D4' },
      { x: 3.2, y: -2.2, c: '#86EFAC' },
      { x: 0, y: -4.8, c: '#FEF08A' }
    ].forEach((sc) => {
      ctx.fillStyle = sc.c;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (dishId === 'tiramisu_classic') {
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(-5.5, -5.5, 11, 7);
    ctx.strokeRect(-5.5, -5.5, 11, 7);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(-5.5, -5.5, 11, 2.2);
  } else {
    // Nigiri Cá Hồi (mặc định)
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-6, -2.5, 12, 4.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(0, -2.6, 7.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FFE4E6';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-3, -4);
    ctx.lineTo(-1, -1.2);
    ctx.moveTo(1, -4.2);
    ctx.lineTo(3, -1.4);
    ctx.stroke();
  }
  ctx.restore();
}

// Chồng đĩa bẩn 2D xếp lệch tự nhiên có vệt nước tương & đôi đũa gác chéo
export function drawDirtyDishes2D(ctx, x, y, now) {
  ctx.save();
  ctx.translate(x, y);
  const offsets = [0, -1.2, 1.0];
  for (let i = 0; i < 3; i++) {
    const oy = -i * 3.4;
    const ox = offsets[i];
    ctx.fillStyle = i % 2 === 0 ? '#E2E8F0' : '#CBD5E1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(ox, oy, 9.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Vệt nước tương nâu nhạt trên đĩa trên cùng
  ctx.fillStyle = 'rgba(120, 53, 15, 0.42)';
  ctx.beginPath();
  ctx.ellipse(1.5, -7.2, 3.4, 1.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Đôi đũa tre gác chéo
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -9.5);
  ctx.lineTo(9, -5.2);
  ctx.moveTo(-6, -10.8);
  ctx.lineTo(8, -4.0);
  ctx.stroke();
  // Nhấp nháy nhẹ nhắc dọn bàn 1 chạm
  const pulse = 0.45 + Math.sin(now * 0.008) * 0.35;
  ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -6, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Vòng tròn tiến độ 2D gọn nhẹ trên đầu nhân viên / khách
function drawProgressRing(ctx, x, y, pct, color = '#22C55E') {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 249, 0.92)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 5.5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.max(0, Math.min(1, pct)));
  ctx.stroke();
  ctx.restore();
}

// Vẽ 4 Icon Nguyên Liệu 2D Vector sắc nét trên Canvas (dùng cho Gùi Nông Dân & Cảnh Báo Thiếu Bếp)
export function drawIngredientIcon2D(ctx, x, y, ingId, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;

  if (ingId === 'fish') {
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(-1, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.lineTo(10, -4);
    ctx.lineTo(10, 4);
    ctx.closePath();
    ctx.fillStyle = '#F43F5E';
    ctx.fill();
    ctx.stroke();
  } else if (ingId === 'veggie') {
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(-2, 1, 5.5, 4, -0.3, 0, Math.PI * 2);
    ctx.ellipse(3, -1, 5, 3.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (ingId === 'seaweed') {
    ctx.fillStyle = '#14532D';
    ctx.beginPath();
    ctx.roundRect(-6.5, -5, 13, 10, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-3.5, -2);
    ctx.lineTo(3.5, -2);
    ctx.moveTo(-3.5, 2);
    ctx.lineTo(3.5, 2);
    ctx.stroke();
  } else if (ingId === 'tomato') {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0.5, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(0, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (ingId === 'cheese') {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-6.5, 4);
    ctx.lineTo(6.5, 4);
    ctx.lineTo(2, -5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#CA8A04';
    ctx.beginPath();
    ctx.arc(-1, 1, 1.4, 0, Math.PI * 2);
    ctx.arc(2.5, 2, 1.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (ingId === 'truffle') {
    ctx.fillStyle = '#6D28D9';
    ctx.beginPath();
    ctx.arc(-2.5, 0, 3.2, 0, Math.PI * 2);
    ctx.arc(2.5, 0, 3.2, 0, Math.PI * 2);
    ctx.arc(0, -3.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // rice / wheat — Bó lúa vàng óng
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(-2, -1, 4, 6.5, -0.25, 0, Math.PI * 2);
    ctx.ellipse(2.5, -1, 4, 6.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#B45309';
    ctx.beginPath();
    ctx.moveTo(-5, 2);
    ctx.lineTo(5, 2);
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// 2. VẼ NHÂN VẬT MÈO COZY PASTEL (KHÁCH • BỒI BÀN • ĐẦU BẾP • LỄ TÂN • NÔNG DÂN)
// =========================================================================
export function drawCatCharacter2D(ctx, entity, now, isItaly = false) {
  const p = isoToScreen(entity.gx, entity.gy);
  const bob = entity.moving ? Math.abs(Math.sin(now * 0.014 + entity.seed)) * 3.5 : Math.sin(now * 0.005 + entity.seed) * 1;
  const x = p.x;
  const y = p.y - (entity.sitting ? 6 : 0);

  ctx.save();
  ctx.translate(x, y);

  // Bóng đổ mềm dưới chân (+ vòng sáng vàng kim cho Khách VIP / Hào quang sao cho Quản Lý / Vòng tím cho Nhà Phê Bình!)
  if (entity.role === 'manager') {
    const auraR = entity.skillActive ? 17 + Math.sin(now * 0.015) * 3 : 13;
    ctx.strokeStyle = entity.skillActive ? '#FACC15' : entity.auraColor || '#F59E0B';
    ctx.lineWidth = entity.skillActive ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, auraR, auraR * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (entity.isCritic) {
    ctx.strokeStyle = '#A855F7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13.5, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (entity.isVip) {
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13.5, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Bóng tiếp đất 2 tầng co giãn tự nhiên theo bước nhảy
  const shScale = Math.max(0.84, 1 - bob * 0.032);
  drawContactShadow(ctx, 0, 2, 10.2 * shScale, 4.8 * shScale);

  ctx.translate(0, -bob);

  // Đuôi mèo nhỏ vẫy mềm phía sau
  const fur = entity.furColor || '#FFF8EE';
  const tailWag = Math.sin(now * 0.009 + (entity.seed || 0)) * 3.2;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -5);
  ctx.quadraticCurveTo(-13, -7 + tailWag, -11, -13 + tailWag * 0.6);
  ctx.stroke();
  ctx.strokeStyle = fur;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Hai bàn chân nhỏ bước luân phiên khi di chuyển
  const stepA = entity.moving ? Math.sin(now * 0.016 + (entity.seed || 0)) * 2.2 : 0;
  ctx.fillStyle = fur;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(-4, -1 + stepA * 0.5, 2.8, 2.0, 0, 0, Math.PI * 2);
  ctx.ellipse(4, -1 - stepA * 0.5, 2.8, 2.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Thân áo theo vai trò (Đầu bếp nóng, Quản Lý, Nhà Phê Bình, Nhà Đầu Tư, VIP Kimono)
  const shirtColor =
    entity.role === 'hot_chef'
      ? '#1E293B'
      : entity.role === 'manager'
      ? entity.auraColor || '#EF4444'
      : entity.role === 'investor'
      ? '#1E3A8A'
      : entity.isCritic
      ? '#6D28D9'
      : entity.role === 'takeaway_staff'
      ? '#EF4444'
      : entity.role === 'chef' || entity.role === 'kaiten_chef'
      ? '#FFFDF9'
      : entity.role === 'waiter'
      ? '#1E3A8A'
      : entity.role === 'farmer'
      ? '#2563EB'
      : entity.role === 'reception'
      ? '#F43F5E'
      : entity.isVip
      ? entity.vipOutfit || '#F472B6'
      : entity.outfitColor || '#FB923C';

  ctx.fillStyle = shirtColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-8.5, -18, 17, 17, 6);
  ctx.fill();
  ctx.stroke();

  // Tạp dề trắng của Bồi bàn, đai áo Đầu bếp hoặc khăn cổ trắng Nông dân
  if (entity.role === 'waiter') {
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(-5.5, -12, 11, 10);
    ctx.strokeRect(-5.5, -12, 11, 10);
  } else if (entity.role === 'chef' || entity.role === 'kaiten_chef' || entity.role === 'hot_chef') {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-8, -11, 16, 3.5);
  } else if (entity.role === 'farmer') {
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(-7.5, -17.5, 15, 3.5);
  } else if (entity.isVip) {
    // Đai Obi vàng kim trên Kimono VIP
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-8, -10, 16, 4);
  }

  // Đổ bóng mềm dưới cằm lên cổ áo
  ctx.fillStyle = 'rgba(35, 24, 18, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, -16, 6.2, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Đầu mèo tròn + 2 tai tam giác bo mượt kèm lòng tai hồng nhạt
  ctx.fillStyle = fur;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.lineJoin = 'round';
  // Tai trái & phải
  ctx.beginPath();
  ctx.moveTo(-8, -26);
  ctx.lineTo(-10, -35);
  ctx.lineTo(-2, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -26);
  ctx.lineTo(10, -35);
  ctx.lineTo(2, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lòng tai hồng nhạt
  ctx.fillStyle = '#FBCFE8';
  ctx.beginPath();
  ctx.moveTo(-7.2, -27.2);
  ctx.lineTo(-8.5, -32.6);
  ctx.lineTo(-3.6, -29.6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(7.2, -27.2);
  ctx.lineTo(8.5, -32.6);
  ctx.lineTo(3.6, -29.6);
  ctx.closePath();
  ctx.fill();

  // Mặt tròn có highlight sáng nhẹ
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(0, -24, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Mắt tròn long lanh có điểm sáng trắng (eye specular) & má ửng hồng pastel
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-3.2, -24.2, 1.55, 0, Math.PI * 2);
  ctx.arc(3.2, -24.2, 1.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.arc(-3.6, -24.7, 0.55, 0, Math.PI * 2);
  ctx.arc(2.8, -24.7, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(253, 164, 175, 0.85)';
  ctx.beginPath();
  ctx.ellipse(-5.6, -21.8, 2.0, 1.3, 0, 0, Math.PI * 2);
  ctx.ellipse(5.6, -21.8, 2.0, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Khăn buộc trán Hachimaki (Nhật) HOẶC Mũ Đầu Bếp Cao Toque (Ý)
  if (entity.role === 'chef' || entity.role === 'hot_chef' || entity.role === 'kaiten_chef') {
    if (isItaly) {
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.fillRect(-6.5, -37, 13, 6.5);
      ctx.strokeRect(-6.5, -37, 13, 6.5);
      ctx.beginPath();
      ctx.arc(-4.5, -38.5, 4.2, 0, Math.PI * 2);
      ctx.arc(0, -40.5, 4.8, 0, Math.PI * 2);
      ctx.arc(4.5, -38.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      const tailWave = Math.sin(now * 0.014 + (entity.seed || 0)) * 1.8;
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(8.5, -29);
      ctx.quadraticCurveTo(13, -30 + tailWave, 15, -26 + tailWave);
      ctx.stroke();

      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-9.5, -31, 19, 4.2, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(0, -29, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (entity.cooking) {
      // Con dao nhỏ thái nhịp nhàng
      const chop = Math.sin(now * 0.03) * 4;
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.fillRect(6, -15 + chop, 8, 3.5);
      ctx.strokeRect(6, -15 + chop, 8, 3.5);
    }

    // Bong bóng cảnh báo đỏ khi thiếu nguyên liệu trong Kho Lạnh!
    if (entity.missingIngredient) {
      ctx.fillStyle = '#FEF2F2';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-18, -58, 36, 20, 8);
      ctx.fill();
      ctx.stroke();
      drawIngredientIcon2D(ctx, -5, -48, entity.missingIngredient, 0.72);
      ctx.fillStyle = '#DC2626';
      ctx.font = '900 10px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('0!', 10, -48);
    }
  }

  // NÓN LÁ SUGEGASA & GÙI NGUYÊN LIỆU 2D CỦA NÔNG DÂN
  if (entity.role === 'farmer') {
    // Nón lá rộng vành Sugegasa
    ctx.fillStyle = '#EAB308';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, -29);
    ctx.quadraticCurveTo(0, -43, 16, -29);
    ctx.quadraticCurveTo(0, -26, -16, -29);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gùi tre đầy nguyên liệu 2D trên tay khi gánh về Kho Lạnh
    if (entity.carryingIng) {
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(5, -18, 12, 10, 3);
      ctx.fill();
      ctx.stroke();
      drawIngredientIcon2D(ctx, 11, -18, entity.carryingIng, 0.78);
    }
  }

  // BỒI BÀN BƯNG KHAY SUSHI HOẶC CHỒNG ĐĨA BẨN / KHÁCH CẦM TÚI KRAFT / NHÀ PHÊ BÌNH / NHÀ ĐẦU TƯ!
  if (entity.role === 'waiter' && entity.carryingDish) {
    // Khay gỗ nhật
    ctx.fillStyle = '#92400E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(10, -14, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawSushiDish2D(ctx, 10, -16, entity.carryingDish, 0.72);
  } else if (entity.role === 'waiter' && entity.carryingDirty) {
    drawDirtyDishes2D(ctx, 10, -13, now);
  } else if (entity.carryingKraft) {
    // Túi giấy Kraft Takeaway 2D
    ctx.fillStyle = '#D99B66';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(6, -16, 9, 11);
    ctx.strokeRect(6, -16, 9, 11);
  }

  // NHÀ PHÊ BÌNH ẨM THỰC: Mũ nồi nâu + Kính tròn đen + Sổ ghi điểm + Đồng hồ 30s!
  if (entity.isCritic) {
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -33, 10.5, 4.2, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Kính tròn đen
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-3.5, -24, 3, 0, Math.PI * 2);
    ctx.arc(3.5, -24, 3, 0, Math.PI * 2);
    ctx.stroke();
    // Sổ ghi điểm
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(7, -16, 7, 9);
    ctx.strokeRect(7, -16, 7, 9);
    if (entity.criticTimer > 0 && (entity.state === 'waiting_order' || entity.state === 'ordered')) {
      ctx.fillStyle = '#6D28D9';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-18, -72, 36, 14, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 9px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`★ ${Math.ceil(entity.criticTimer)}s`, 0, -65);
    }
  }

  // NHÀ ĐẦU TƯ PHỐ CỔ: Cặp da vàng + Bong bóng Cặp Tiền Vàng 2D nhún nhẹ!
  if (entity.role === 'investor') {
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(7, -12, 10, 8);
    ctx.strokeRect(7, -12, 10, 8);

    const bounce = Math.abs(Math.sin(now * 0.007)) * 6;
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-16, -58 - bounce, 32, 20, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.font = '900 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$$$', 0, -48 - bounce);
  }

  // Sao nhỏ trên đầu Quản Lý
  if (entity.role === 'manager') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -39, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Bong bóng gọi món trên đầu Khách đang chờ ghi đơn
  if (entity.role === 'customer' && entity.state === 'waiting_order' && entity.dishId) {
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-14, -56, 28, 20, 8);
    ctx.fill();
    ctx.stroke();
    drawSushiDish2D(ctx, 0, -46, entity.dishId, 0.85);
  }

  // Gợn tim nhỏ khi khách đang ăn ngon miệng
  if (entity.role === 'customer' && entity.state === 'eating') {
    const hy = -44 - ((now * 0.02 + entity.seed * 10) % 10);
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(-2, hy, 2.5, 0, Math.PI * 2);
    ctx.arc(2, hy, 2.5, 0, Math.PI * 2);
    ctx.moveTo(-4.5, hy + 0.5);
    ctx.lineTo(0, hy + 5.5);
    ctx.lineTo(4.5, hy + 0.5);
    ctx.fill();
  }

  // Vòng cung kiên nhẫn Tip Vàng (18s) trên đầu Khách VIP khi đang chờ món!
  if (entity.isVip && (entity.state === 'waiting_order' || entity.state === 'ordered') && entity.vipPatience > 0) {
    const pct = Math.max(0, Math.min(1, entity.vipPatience / 18));
    ctx.fillStyle = '#4A3525';
    ctx.fillRect(-16, -65, 32, 6);
    ctx.fillStyle = pct > 0.35 ? '#FACC15' : '#EF4444';
    ctx.fillRect(-15, -64, (30 * pct) | 0, 4);
  }

  // Vòng tròn tiến độ hành động (ghi đơn, nấu ăn, dọn bàn, xếp chỗ)
  if (entity.progressPct > 0 && entity.progressPct < 1) {
    drawProgressRing(ctx, 0, -45, entity.progressPct, entity.progressColor || '#22C55E');
  }

  ctx.restore();
}

// =========================================================================
// 3. XE KEI-CAR PASTEL NHẬT BẢN (CHẠY TRÊN ĐƯỜNG & ĐỖ VÀO BÃI XE)
// =========================================================================
export function drawKeiCar2D(ctx, car) {
  const p = isoToScreen(car.gx, car.gy);
  ctx.save();
  ctx.translate(p.x, p.y);

  // Bóng đổ gầm xe 2 tầng mềm
  drawContactShadow(ctx, 0, 4, 24, 10.5);

  // Thân xe Kei-car bo mềm kiểu Nhật có dải bóng sáng trên mui
  const bodyCol = car.color || '#A7F3D0';
  const bodyGrad = ctx.createLinearGradient(0, -18, 0, 0);
  bodyGrad.addColorStop(0, shadeHex(bodyCol, 0.12));
  bodyGrad.addColorStop(1, shadeHex(bodyCol, -0.1));
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.roundRect(-20, -18, 40, 18, 7);
  ctx.fill();
  ctx.stroke();

  // Mui kính trên + gương chiếu hậu nhỏ
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.roundRect(-14, -28, 28, 13, 5.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = bodyCol;
  ctx.fillRect(-16.5, -20, 3.2, 2.5);
  ctx.fillRect(13.3, -20, 3.2, 2.5);

  // Kính lái xanh nhạt + vệt bóng trắng phản quang chéo
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(-10, -25, 20, 7);
  ctx.strokeRect(-10, -25, 20, 7);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, -24.5);
  ctx.lineTo(-9, -18.5);
  ctx.moveTo(-2, -24.5);
  ctx.lineTo(-4.5, -18.5);
  ctx.stroke();

  // Quầng đèn pha tròn + đèn hậu đỏ nhỏ
  drawWarmGlow(ctx, -14, -8, 10, 'rgba(254, 240, 138, 0.4)');
  drawWarmGlow(ctx, 14, -8, 10, 'rgba(254, 240, 138, 0.4)');
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(-14, -8, 2.9, 0, Math.PI * 2);
  ctx.arc(14, -8, 2.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bánh xe đen có mâm bạc
  [-11, 11].forEach((wx) => {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(wx, 1, 4.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(wx, 1, 2.1, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// =========================================================================
// 3B. XE TAY GA GIAO HÀNG 2D (THÙNG GIỮ NHIỆT VIỀN NỔI + LOGO CÁ + MŨ BẢO HIỂM + KHÓI PÔ)
// =========================================================================
export function drawDeliveryScooter2D(ctx, sc, now, isItaly = false) {
  const p = isoToScreen(sc.gx, sc.gy);
  ctx.save();
  ctx.translate(p.x, p.y);

  // Vệt khói pô nhỏ 2D tan dần khi xe đang phóng giao hàng
  if (sc.state === 'out' || sc.state === 'returning') {
    const puff = (now * 0.01 + sc.slotIdx) % 1;
    ctx.fillStyle = `rgba(255, 253, 249, ${0.65 * (1 - puff)})`;
    ctx.beginPath();
    ctx.arc(-16 - puff * 14, -4 - puff * 6, 3.5 + puff * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bóng tiếp đất 2 tầng
  drawContactShadow(ctx, 0, 3, 16, 7.2);

  // 2 bánh xe có mâm bạc
  [-9, 9].forEach((wx) => {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(wx, 1, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(wx, 1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Thân xe tay ga màu đỏ gấc / xanh mint có highlight trên
  const scCol = sc.slotIdx % 2 === 0 ? '#EF4444' : '#10B981';
  ctx.fillStyle = scCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-13, -10, 26, 10, 4.5);
  ctx.fill();
  ctx.stroke();

  // Đèn pha vàng phát sáng phía trước
  drawWarmGlow(ctx, 13, -8, 10, 'rgba(254, 240, 138, 0.45)');
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(12, -8, 2.7, 0, Math.PI * 2);
  ctx.fill();

  // Thùng giữ nhiệt vuông sau yên (Nhật: logo cá | Ý: thùng đỏ-trắng in hình lát Pizza!)
  ctx.fillStyle = '#FFF8EE';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-15, -23, 13, 13);
  ctx.strokeRect(-15, -23, 13, 13);
  ctx.fillStyle = isItaly ? '#DC2626' : scCol;
  ctx.fillRect(-15.5, -24.5, 14, 3);
  ctx.strokeRect(-15.5, -24.5, 14, 3);
  if (isItaly) {
    // Yên da nâu cổ điển Vespa + Hình lát Pizza tam giác vàng-đỏ trên thùng giữ nhiệt
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.roundRect(-2, -13, 9, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-12.5, -13);
    ctx.lineTo(-4.5, -13);
    ctx.lineTo(-8.5, -19.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(-8.5, -15.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(-8.5, -16, 4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tài xế mèo đội mũ bảo hiểm có kính chắn gió khi xe đang chạy!
  if (sc.state === 'out' || sc.state === 'returning') {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(3, -19, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(4, -21, 5, 3.5);
    ctx.fillStyle = HIGHLIGHT_CREAM;
    ctx.fillRect(5, -20.5, 2.2, 1.2);
  }
  ctx.restore();
}

// =========================================================================
// 4. HIỆU ỨNG MÔI TRƯỜNG SỐNG 60FPS (CÁ KOI, HOA ANH ĐÀO, ĐÈN LỒNG CHOCHIN, KHÓI BẾP)
// =========================================================================
export function drawLiveAmbience(ctx, sim, now, viewBounds = null, perfProf = null) {
  const smooth = perfProf ? perfProf.id !== 'high' : isSmoothPerfMode();
  // 1) 4 chú Cá Koi cam-trắng bơi lượn trong Ao Cá Koi cánh Tây (chỉ ở Nhật Bản, không bơi trên phố Ý!)
  const pc = isoToScreen(-10.2, 5.0);
  if (!sim.isItaly && inView(pc.x, pc.y, viewBounds)) {
    for (let i = 0; i < sim.koiFish.length; i++) {
      if (smooth && i % 2 === 1) continue;
      const k = sim.koiFish[i];
      const ang = now * 0.00055 * k.speed + k.phase;
      const kx = pc.x + Math.cos(ang) * k.rx;
      const ky = pc.y + Math.sin(ang) * k.ry + 4;
      const heading = Math.atan2(Math.cos(ang) * k.ry, -Math.sin(ang) * k.rx);

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 253, 249, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 9 + Math.sin(now * 0.005 + i) * 2, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.translate(kx, ky);
      ctx.rotate(heading);
      ctx.fillStyle = k.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      const wag = Math.sin(now * 0.015 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(-10, -2.5 + wag);
      ctx.lineTo(-10, 2.5 + wag);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // 2) Đĩa Sushi nằm trên Cửa Ra Đồ (Kitchen Pass) & Đĩa/Chồng đĩa bẩn trên từng bàn
  for (let i = 0; i < sim.passPlates.length; i++) {
    const pl = sim.passPlates[i];
    const pp = isoToScreen(4.6 + (i % 5) * 0.48, 2.02);
    drawSushiDish2D(ctx, pp.x, pp.y - 22, pl.dishId, 0.92);
  }

  for (let i = 0; i < SUSHI_TABLES.length; i++) {
    const tbl = SUSHI_TABLES[i];
    const rt = sim.tables[tbl.id];
    if (!rt) continue;
    const tp = isoToScreen(tbl.gx, tbl.gy);
    if (rt.servedDish) {
      drawSushiDish2D(ctx, tp.x, tp.y - 16, rt.servedDish, 1.0);
    } else if (rt.dirty) {
      drawDirtyDishes2D(ctx, tp.x, tp.y - 15, now);
    }
  }

  // 3) Khói bếp bốc lên nhẹ nhàng từ nồi Dashi
  const steamBase = isoToScreen(7.2, 0.65);
  for (let s = 0; s < 3; s++) {
    const cycle = ((now * 0.0007 + s * 0.33) % 1);
    ctx.save();
    ctx.globalAlpha = (1 - cycle) * 0.42;
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.arc(steamBase.x + Math.sin(cycle * 6 + s) * 5, steamBase.y - 24 - cycle * 26, 4 + cycle * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4) 2 Đèn lồng giấy đỏ Chochin treo 2 bên cổng Noren (gy = 11.15) đung đưa tỏa ánh sáng ấm!
  [2.65, 5.15].forEach((lx, idx) => {
    const lp = isoToScreen(lx, 11.15);
    const sway = Math.sin(now * 0.003 + idx * 1.4) * 0.14;
    ctx.save();
    ctx.translate(lp.x, lp.y - 44);
    ctx.rotate(sway);
    // Quầng sáng ấm
    ctx.fillStyle = 'rgba(254, 215, 170, 0.34)';
    ctx.beginPath();
    ctx.arc(0, 10, 18, 0, Math.PI * 2);
    ctx.fill();
    // Thân đèn lồng đỏ
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 10, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-4, 0, 8, 2.5);
    ctx.fillRect(-4, 18.5, 8, 2.5);
    ctx.restore();
  });

  // 5) PHASE 5: Hạt không khí sống (tắt hoàn toàn ở chế độ Turbo/Eco30 để giảm tải Mali GPU!)
  if (perfProf ? perfProf.enableWeatherParticles : !smooth) {
    const amb = sim.ambientType || 'sakura';
    ctx.save();
    for (let i = 0; i < sim.petals.length; i++) {
      if (smooth && i % 2 === 1) continue;
      const pt = sim.petals[i];
      if (!inView(pt.x, pt.y, viewBounds)) continue;
      if (amb === 'fireflies') {
        const pulse = 0.4 + 0.6 * Math.abs(Math.sin(now * 0.004 + i));
        ctx.fillStyle = `rgba(254, 240, 138, ${pulse * 0.35})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (amb === 'ocean') {
        if (i % 3 === 0) {
          const wing = Math.sin(now * 0.009 + i) * 3.5;
          ctx.strokeStyle = 'rgba(255, 253, 249, 0.85)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(pt.x - 7, pt.y + wing);
          ctx.quadraticCurveTo(pt.x - 3, pt.y - 4, pt.x, pt.y);
          ctx.quadraticCurveTo(pt.x + 3, pt.y - 4, pt.x + 7, pt.y + wing);
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, pt.size * 1.3, pt.size * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (amb === 'neon') {
        const blink = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.006 + i * 1.3));
        ctx.fillStyle = i % 2 === 0 ? `rgba(236, 72, 153, ${blink})` : `rgba(34, 211, 238, ${blink})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else if (amb === 'maple') {
        ctx.fillStyle = i % 3 === 0 ? '#DC2626' : i % 3 === 1 ? '#EA580C' : '#F59E0B';
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.size * 1.15, pt.size * 0.65, pt.rot, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.size, pt.size * 0.55, pt.rot, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 6) PHASE 2: 3 GIAI ĐOẠN CÂY LỚN / CÁ TƯƠI TRÊN 4 KHU NÔNG TRẠI (HỖ TRỢ CẢ NHẬT & Ý!)
  if (sim.farmPlots) {
    const plotDefs = getFarmPlotsForLocation(sim.locIndex || 0);
    for (let i = 0; i < plotDefs.length; i++) {
      const def = plotDefs[i];
      const fp = sim.farmPlots[def.id];
      if (!fp || !fp.unlocked) continue;
      const prog = fp.progress || 0;
      const center = isoToScreen(def.gx, def.gy);
      const sway = Math.sin(now * 0.005 + i) * 2.5;

      ctx.save();
      if (def.id === 'rice_paddy' || def.id === 'wheat_field') {
        const stalkH = prog < 0.45 ? 7 : prog < 1 ? 13 : 17;
        const col = prog < 0.45 ? '#86EFAC' : prog < 1 ? '#EAB308' : '#FACC15';
        for (let r = 0; r < 6; r++) {
          const rx = def.x0 + 0.55 + (r % 3) * 0.95;
          const ry = def.y0 + 0.65 + Math.floor(r / 3) * 1.1;
          const rp = isoToScreen(rx, ry);
          ctx.strokeStyle = col;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rp.x - 4, rp.y);
          ctx.lineTo(rp.x - 5 + sway, rp.y - stalkH);
          ctx.moveTo(rp.x + 4, rp.y);
          ctx.lineTo(rp.x + 5 + sway, rp.y - stalkH);
          ctx.stroke();
        }
      } else if (def.id === 'wasabi_garden' || def.id === 'tomato_garden') {
        const leafR = prog < 0.45 ? 4 : prog < 1 ? 6.5 : 8.5;
        const col = def.id === 'tomato_garden' ? (prog < 0.6 ? '#22C55E' : '#EF4444') : prog < 0.45 ? '#86EFAC' : '#16A34A';
        for (let r = 0; r < 6; r++) {
          const rx = def.x0 + 0.6 + (r % 2) * 1.1;
          const ry = def.y0 + 0.48 + Math.floor(r / 2) * 0.72;
          const rp = isoToScreen(rx, ry);
          ctx.fillStyle = col;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y - 4, leafR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (def.id === 'nori_rack' || def.id === 'cheese_farm' || def.id === 'truffle_grove') {
        const sheetH = prog < 0.45 ? 6 : prog < 1 ? 11 : 15;
        const col = def.id === 'cheese_farm' ? '#FACC15' : def.id === 'truffle_grove' ? '#7C3AED' : prog < 1 ? '#166534' : '#14532D';
        for (let k = 0; k < 4; k++) {
          const rp = isoToScreen(def.x0 + 0.7 + (k % 2) * 1.4, def.y0 + 0.45 + Math.floor(k / 2) * 0.8);
          ctx.fillStyle = col;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.2;
          if (def.id === 'nori_rack') {
            ctx.fillRect(rp.x - 9, rp.y - 21, 18, sheetH);
            ctx.strokeRect(rp.x - 9, rp.y - 21, 18, sheetH);
          } else {
            ctx.beginPath();
            ctx.arc(rp.x, rp.y - 6, 4 + prog * 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      } else if (def.id === 'fish_dock') {
        // Cá nhảy quẫy bọt nước cạnh bến tàu!
        const jump = prog >= 1 ? Math.abs(Math.sin(now * 0.008)) * 12 : Math.sin(now * 0.006) * 2;
        const wp = isoToScreen(def.x0 - 0.1, def.gy);
        ctx.strokeStyle = 'rgba(255,253,249,0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(wp.x, wp.y + 2, 12 + (prog * 5), 5.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (prog >= 0.45) {
          drawIngredientIcon2D(ctx, wp.x, wp.y - 4 - jump, 'fish', prog >= 1 ? 1.0 : 0.75);
        }
      }

      // Vòng tròn tiến độ hoặc Huy hiệu giọt sáng 2D nhún nhẹ khi CHÍN RỘ 100% (Chạm tay thu hoạch!)
      if (fp.isReady) {
        const bounce = Math.abs(Math.sin(now * 0.007 + i)) * 6;
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(center.x, center.y - 28 - bounce, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawIngredientIcon2D(ctx, center.x, center.y - 28 - bounce, def.ingredientId, 0.82);
      } else {
        drawProgressRing(ctx, center.x + 18, center.y + 4, prog, '#22C55E');
      }
      ctx.restore();
    }
  }

  // 7) PHASE 3: ĐĨA CHẠY TRÊN RAY BĂNG CHUYỀN 60FPS, KHÓI NỒI RAMEN & BÀN VIP/BĂNG CHUYỀN BẨN!
  if (sim.kaitenPlates) {
    for (let i = 0; i < sim.kaitenPlates.length; i++) {
      const kp = sim.kaitenPlates[i];
      if (!kp.active) continue;
      const pt = getKaitenBeltPoint(kp.t);
      const sp = isoToScreen(pt.gx, pt.gy);
      drawSushiDish2D(ctx, sp.x, sp.y - 19, kp.dishId, 0.88, kp.plateTier);
    }
  }
  if (sim.kaitenSeats) {
    for (let i = 0; i < KAITEN_SEATS.length; i++) {
      const st = sim.kaitenSeats[KAITEN_SEATS[i].id];
      if (!st || !st.dirty) continue;
      const sp = isoToScreen(KAITEN_SEATS[i].gx, KAITEN_SEATS[i].gy);
      drawDirtyDishes2D(ctx, sp.x, sp.y - 14, now);
    }
  }
  if (sim.vipTables) {
    for (let i = 0; i < VIP_TABLES.length; i++) {
      const vt = VIP_TABLES[i];
      const rt = sim.vipTables[vt.id];
      if (!rt) continue;
      // Dùng rt.gx / rt.gy thực tế theo địa điểm (3 Chòi VIP Sân Vườn Đông ở loc_0 vs Phòng VIP Tây ở loc_1..4!)
      const vp = isoToScreen(rt.gx ?? vt.gx, rt.gy ?? vt.gy);
      if (!inView(vp.x, vp.y, viewBounds)) continue;
      if (rt.servedDish) {
        drawSushiDish2D(ctx, vp.x, vp.y - 14, rt.servedDish, 1.05, 'gold');
      } else if (rt.dirty) {
        drawDirtyDishes2D(ctx, vp.x, vp.y - 14, now);
      }
    }
  }
  // Đĩa nóng chờ tại Cửa Ra Đồ Bếp Nóng + Hơi khói trắng bốc lên từ nồi Ramen
  if (sim.hotPassPlates) {
    for (let i = 0; i < sim.hotPassPlates.length; i++) {
      const hp = isoToScreen(HOT_KITCHEN_AREA.passSpot.gx + (i % 3) * 0.45, HOT_KITCHEN_AREA.passSpot.gy - 0.25);
      if (!inView(hp.x, hp.y, viewBounds)) continue;
      drawSushiDish2D(ctx, hp.x, hp.y - 21, sim.hotPassPlates[i].dishId, 0.94, 'red');
    }
  }
  if (sim.hotKitchenUnlocked) {
    const ramenPot = isoToScreen(HOT_KITCHEN_AREA.x0 + 1.1, HOT_KITCHEN_AREA.y0 + 0.9);
    if (inView(ramenPot.x, ramenPot.y, viewBounds)) {
      const steamCount = smooth ? 1 : 3;
      for (let s = 0; s < steamCount; s++) {
        const cyc = ((now * 0.0009 + s * 0.33) % 1);
        ctx.save();
        ctx.globalAlpha = (1 - cyc) * 0.5;
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(ramenPot.x + Math.sin(cyc * 7 + s) * 5, ramenPot.y - 18 - cyc * 28, 4.5 + cyc * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // 8) TÒA NHÀ KHO LẠNH / HẦM KHO Ý 60FPS: 4 Dãy kệ thùng hàng theo % tồn kho + 2 Quạt cục nóng quay + Đèn báo!
  const cs = COLD_STORAGE_SPOT;
  const badgeP = isoToScreen(cs.gx, cs.y1);
  const ratios = sim.stockRatios || {};
  const shelfCols = sim.isItaly
    ? [
        { key: 'wheat', color: '#FEF9C3' },
        { key: 'tomato', color: '#EF4444' },
        { key: 'cheese', color: '#FACC15' },
        { key: 'truffle', color: '#7C3AED' }
      ]
    : [
        { key: 'rice', color: '#FACC15' },
        { key: 'fish', color: '#FB7185' },
        { key: 'veggie', color: '#22C55E' },
        { key: 'seaweed', color: '#15803D' }
      ];
  ctx.save();
  shelfCols.forEach((sc, idx) => {
    const r = Math.max(0, Math.min(1, ratios[sc.key] ?? 0));
    const bx = badgeP.x - 19 + idx * 10;
    const maxH = 20;
    const h = Math.round(r * maxH);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(bx, badgeP.y - 24, 8, maxH);
    if (h > 0) {
      ctx.fillStyle = sc.color;
      ctx.fillRect(bx, badgeP.y - 4 - h, 8, h);
    }
  });

  // 2 Cánh quạt Cục Nóng máy lạnh quay mượt 60fps bên hông phải Tòa Nhà Kho Lạnh!
  const fanAngle = now * 0.012;
  (cs.acUnits || []).forEach((ac, idx) => {
    const ap = isoToScreen(ac.gx, ac.gy);
    const fx = ap.x + 3.5;
    const fy = ap.y - 17;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(fx, fy, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.4;
    for (let b = 0; b < 3; b++) {
      const a = fanAngle + idx * 1.1 + (b * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(a) * 4.2, fy + Math.sin(a) * 4.2);
      ctx.stroke();
    }
  });

  // Đèn báo Kho Lạnh gắn nổi trên đỉnh mái (xanh ngọc = ổn định, đỏ nhấp nháy rực khi có nguyên liệu về 0!)
  const lampP = isoToScreen(cs.gx, cs.gy);
  const hasZero = Boolean(sim.hasZeroStock);
  if (hasZero) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.beginPath();
    ctx.arc(lampP.x, lampP.y - 82, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = hasZero ? (Math.floor(now / 240) % 2 === 0 ? '#EF4444' : '#FEF08A') : '#22C55E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(lampP.x, lampP.y - 82, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 9) HIỆU ỨNG SỐNG 60FPS CỦA 8 PHÂN KHU PHỐ CỔ (XE NÂNG FORKLIFT, NHẠC CÔNG SHAMISEN, KHÁCH CHỢ!)
  if (sim.isOldTown && sim.oldTownFlags) {
    const fl = sim.oldTownFlags;
    // A) 2 Xe Nâng Hàng (Forklift) 2D cam-đen tỉ lệ lớn sắc nét (khung cabin, càng thép, bánh xe & pallet!)
    if (fl.processingPlant) {
      [0, 1].forEach((idx) => {
        const phase = (now * 0.00055 + idx * 0.5) % 2;
        const t = phase <= 1 ? phase : 2 - phase;
        const fx = 7.2 + t * 7.8;
        const fy = -4.6 + idx * 0.95;
        const fp = isoToScreen(fx, fy);
        ctx.save();
        ctx.translate(fp.x, fp.y);
        drawContactShadow(ctx, 1, 3, 18, 8);
        // Bánh xe đen mâm vàng
        [-8, 6].forEach((wx) => {
          ctx.fillStyle = '#1E293B';
          ctx.beginPath();
          ctx.arc(wx, 1, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.arc(wx, 1, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });
        // Thân xe nâng màu cam + khung cabin thép đen
        ctx.fillStyle = '#F97316';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-13, -13, 20, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(-9, -24, 12, 11);
        // Cột nâng & càng thép
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(8, -24);
        ctx.lineTo(8, -2);
        ctx.lineTo(20, -2);
        ctx.stroke();
        // Pallet hàng (Ý: bao bột mì trắng & thùng gỗ sồi | Nhật: thùng cá ướp đá)
        ctx.fillStyle = sim.isItaly ? (idx === 0 ? '#FFFDF9' : '#B45309') : '#E0F2FE';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.fillRect(9, -15, 11, 11);
        ctx.strokeRect(9, -15, 11, 11);
        ctx.restore();
      });
    }

    // B) Sân Khấu & Quầy Bar (Nhật: Nhạc công Kimono gảy Shamisen | Ý: Nhạc công Vest đỏ rượu kéo Violin!)
    if (fl.sakeStage) {
      const mp = isoToScreen(23.6, 13.4);
      const strum = Math.sin(now * 0.012) * 3.5;
      ctx.save();
      ctx.translate(mp.x, mp.y - 16);
      ctx.fillStyle = sim.isItaly ? '#7F1D1D' : '#B91C1C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-8, -14, 16, 15, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF8EE';
      ctx.beginPath();
      ctx.arc(0, -21, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (sim.isItaly) {
        // Đàn Violin nâu bóng & cần kéo di chuyển nhịp nhàng
        ctx.fillStyle = '#B45309';
        ctx.beginPath();
        ctx.ellipse(-6, -15, 5.5, 3.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-12, -10 + strum);
        ctx.lineTo(8, -20 - strum * 0.4);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, -6);
        ctx.lineTo(12, -16 + strum * 0.4);
        ctx.stroke();
      }
      for (let n = 0; n < 3; n++) {
        const cyc = (now * 0.0008 + n * 0.33) % 1;
        ctx.globalAlpha = 1 - cyc;
        ctx.fillStyle = n % 2 === 0 ? '#FACC15' : '#FB7185';
        const nx = 8 + Math.sin(cyc * 6 + n) * 9;
        const ny = -26 - cyc * 28;
        ctx.beginPath();
        ctx.arc(nx, ny, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(nx + 2.5, ny);
        ctx.lineTo(nx + 2.5, ny - 8);
        ctx.stroke();
      }
      ctx.restore();
    }

    // C) Chợ Phố Cổ / Chợ Nông Sản Mercato: 3 khách mèo dạo quanh mua sắm
    if (fl.souvenirMarket) {
      [0, 1, 2].forEach((idx) => {
        const ang = now * 0.0009 + idx * 2.1;
        const mx = -4.6 + Math.cos(ang) * 1.9;
        const my = 5.4 + Math.sin(ang) * 1.6;
        const mp = isoToScreen(mx, my);
        ctx.save();
        ctx.translate(mp.x, mp.y);
        ctx.fillStyle = idx === 0 ? '#FB7185' : idx === 1 ? '#38BDF8' : '#A78BFA';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-5, -13, 10, 12, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF8EE';
        ctx.beginPath();
        ctx.arc(0, -18, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }
  }

  // 9B) HIỆU ỨNG SỐNG 60FPS RIÊNG CHO TUSCANY Ý (LÒ PIZZA NHẤP NHÁY, CỐI XAY CÁNH VẢI QUAY, ĐÀI PHUN NƯỚC VIP, TUNG ĐẾ PIZZA!)
  if (sim.isItaly) {
    const ovenP = isoToScreen(5.8, 0.65);
    const flicker = 0.65 + Math.sin(now * 0.018) * 0.25;
    ctx.save();
    ctx.globalAlpha = flicker * 0.45;
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.arc(ovenP.x, ovenP.y - 6, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cối xay gió cánh gỗ & vải kem quay mượt 60fps bên hông Xưởng Bột Mì
    if (sim.oldTownFlags?.processingPlant) {
      const millP = isoToScreen(15.9, -8.0);
      const ang = now * 0.0018;
      ctx.save();
      ctx.translate(millP.x, millP.y - 54);
      for (let b = 0; b < 4; b++) {
        ctx.save();
        ctx.rotate(ang + (b * Math.PI) / 2);
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.4;
        ctx.fillRect(4, -3.5, 22, 7);
        ctx.strokeRect(4, -3.5, 22, 7);
        ctx.restore();
      }
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Học Viện Đầu Bếp Ý: Đầu bếp học việc tung đế bánh Pizza tròn quay lên xuống 60fps!
    if (sim.oldTownFlags?.staffLounge) {
      const acP = isoToScreen(16.8, 14.4);
      const toss = Math.abs(Math.sin(now * 0.007)) * 18;
      ctx.save();
      ctx.translate(acP.x, acP.y - 12);
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-6, -12, 12, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -17, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Đế bánh Pizza tròn xoay bay lên không trung
      ctx.fillStyle = '#FDE68A';
      ctx.strokeStyle = '#B45309';
      ctx.beginPath();
      ctx.ellipse(0, -26 - toss, 9.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Đài phun nước đá 2 tầng VIP Pergola: tia nước trắng bạc & vòng sóng lấp lánh 60fps
    const dfp = isoToScreen(23.6, 5.4);
    ctx.save();
    const splash = (now * 0.004) % 1;
    ctx.strokeStyle = `rgba(224, 242, 254, ${0.85 - splash * 0.5})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(dfp.x, dfp.y - 1.5, 8 + splash * 11, 3.5 + splash * 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.9)';
    ctx.lineWidth = 1.8;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dfp.x, dfp.y - 14);
      ctx.quadraticCurveTo(dfp.x + dir * 11, dfp.y - 30 - splash * 4, dfp.x + dir * 16, dfp.y - 3);
      ctx.stroke();
    });
    ctx.restore();
  }

  // 10) NHỊP SỐNG THỊ TRẤN (chỉ vẽ khi maxTrafficDecor > 0 ở chế độ Sắc Nét — tắt hẳn ở Turbo/Eco30!)
  const maxTraffic = perfProf ? perfProf.maxTrafficDecor : (smooth ? 0 : 2);
  if (sim.isOldTown && maxTraffic > 0) {
    const passColors = ['#FECDD3', '#FEF08A', '#BAE6FD'];
    for (let ti = 0; ti < maxTraffic; ti++) {
      const dir = ti % 2 === 0 ? 1 : -1;
      const cyc = ((now * 0.000085 + ti * 0.37) % 1);
      const gx = dir > 0 ? -24 + cyc * 64 : 40 - cyc * 64;
      const gy = dir > 0 ? 19.35 : 17.95;
      const tp = isoToScreen(gx, gy);
      if (inView(tp.x, tp.y, viewBounds)) {
        drawKeiCar2D(ctx, { gx, gy, color: passColors[ti % passColors.length] });
      }
    }
    if (perfProf?.enableWaterRipples) {
      for (let bi = 0; bi < 2; bi++) {
        const bob = Math.sin(now * 0.003 + bi * 2.4) * 2.2;
        const bp = isoToScreen(32.2, bi === 0 ? 5.2 : 24.5);
        if (inView(bp.x, bp.y, viewBounds)) {
          ctx.fillStyle = bi === 0 ? '#92400E' : '#B45309';
          ctx.fillRect((bp.x - 10) | 0, (bp.y + bob - 3) | 0, 20, 6);
        }
      }
    }
  }
}

// =========================================================================
// 5. RENDER TOÀN BỘ LIVE CANVAS (Y-SORTING CHUẨN XÁC + VIEWPORT CULLING + BATCH FLOATERS)
// =========================================================================
export function renderSushiLiveFrame(ctx, sim, now, viewBounds = null, perfProf = null) {
  // Vẽ môi trường tĩnh động phía dưới (Ao cá Koi, đĩa trên bếp/bàn, khói bếp)
  drawLiveAmbience(ctx, sim, now, viewBounds, perfProf);

  // Tập hợp danh sách vẽ Y-Sorted (Xe + Đầu bếp + Lễ tân + Bồi bàn + Khách) — tái sử dụng mảng sim.renderList (Zero-GC!)
  const list = sim.renderList;
  list.length = 0;

  for (let i = 0; i < sim.cars.length; i++) {
    if (sim.cars[i].active) list.push(sim.cars[i]);
  }
  if (sim.scooters) {
    for (let i = 0; i < sim.scooters.length; i++) {
      if (sim.scooters[i].active) list.push(sim.scooters[i]);
    }
  }
  list.push(sim.receptionist);
  if (sim.takeawayStaff && sim.takeawayStaff.active) list.push(sim.takeawayStaff);
  if (sim.managers) {
    for (let i = 0; i < sim.managers.length; i++) {
      if (sim.managers[i].active) list.push(sim.managers[i]);
    }
  }
  if (sim.investor && sim.investor.active) list.push(sim.investor);
  for (let i = 0; i < sim.chefs.length; i++) list.push(sim.chefs[i]);
  if (sim.hotChefs) {
    for (let i = 0; i < sim.hotChefs.length; i++) list.push(sim.hotChefs[i]);
  }
  if (sim.kaitenChef && sim.kaitenChef.active) list.push(sim.kaitenChef);
  for (let i = 0; i < sim.waiters.length; i++) list.push(sim.waiters[i]);
  if (sim.farmers) {
    for (let i = 0; i < sim.farmers.length; i++) list.push(sim.farmers[i]);
  }
  for (let i = 0; i < sim.customers.length; i++) {
    if (sim.customers[i].active) list.push(sim.customers[i]);
  }

  list.sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy));

  let drawnObjs = 0;
  for (let i = 0; i < list.length; i++) {
    const ent = list[i];
    if (viewBounds) {
      const ep = isoToScreen(ent.gx, ent.gy);
      if (!inView(ep.x, ep.y, viewBounds)) continue;
    }
    drawnObjs += 1;
    const hasFade = typeof ent.fadeAlpha === 'number' && ent.fadeAlpha < 0.99;
    if (hasFade) {
      ctx.globalAlpha = Math.max(0, ent.fadeAlpha);
    }
    if (ent.isCar) drawKeiCar2D(ctx, ent);
    else if (ent.isScooter) drawDeliveryScooter2D(ctx, ent, now, Boolean(sim.isItaly));
    else drawCatCharacter2D(ctx, ent, now, Boolean(sim.isItaly));
    if (hasFade) {
      ctx.globalAlpha = 1;
    }
  }

  if (sim.teppan && sim.teppan.active) {
    drawnObjs += renderTeppanWingLive(ctx, sim.teppan, now, viewBounds);
  }
  if (sim.ramen && sim.ramen.active) {
    drawnObjs += renderRamenWingLive(ctx, sim.ramen, now, viewBounds);
  }
  if (sim.teahouse && sim.teahouse.active) {
    drawnObjs += renderTeahouseWingLive(ctx, sim.teahouse, now, viewBounds);
  }
  if (sim.kaiseki && sim.kaiseki.active) {
    drawnObjs += renderKaisekiWingLive(ctx, sim.kaiseki, now, viewBounds);
  }

  // Batch Draw Chữ nổi (set ctx.font 1 lần duy nhất, giới hạn maxFloatingTexts theo profile, tọa độ nguyên!)
  const maxFloaters = perfProf?.maxFloatingTexts ?? 6;
  let floatersDrawn = 0;
  let fontSet = false;
  for (let i = 0; i < sim.floaters.length && floatersDrawn < maxFloaters; i++) {
    const fl = sim.floaters[i];
    if (!fl.active) continue;
    const p = isoToScreen(fl.gx, fl.gy);
    if (!inView(p.x, p.y, viewBounds)) continue;
    if (!fontSet) {
      ctx.font = '900 13.5px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.0;
      ctx.strokeStyle = INK;
      fontSet = true;
    }
    const tx = p.x | 0;
    const ty = (p.y - 56 + fl.offsetY) | 0;
    ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
    ctx.strokeText(fl.text, tx, ty);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, tx, ty);
    floatersDrawn += 1;
  }
  if (fontSet) ctx.globalAlpha = 1;
  return drawnObjs + floatersDrawn;
}


// =========================================================================
// PHASE 1: RENDER LIVE SẢNH BẾP NƯỚNG TEPPANYAKI (SPRITE CACHE + 2 FILLRECT SIÊU NHẸ!)
// =========================================================================
function renderTeppanWingLive(ctx, tp, now, viewBounds) {
  let count = 0;
  const chefSp = getTeppanStaffSprite('chef');
  const waiterSp = getTeppanStaffSprite('waiter');

  // 1) Đĩa món đã nướng sẵn trên pickupCounter
  let readyIdx = 0;
  for (let i = 0; i < tp.orders.length; i++) {
    const o = tp.orders[i];
    if (o.status !== 'ready') continue;
    const p = isoToScreen(-17.1 + readyIdx * 0.55, -2.25);
    if (!viewBounds || inView(p.x, p.y, viewBounds)) {
      const pl = getTeppanPlateSprite(o.dishId);
      ctx.drawImage(pl, (p.x - 17) | 0, (p.y - 24) | 0);
      count += 1;
    }
    readyIdx += 1;
  }

  // 2) Đĩa món đang ăn & Chồng đĩa bẩn trên 6 Bàn Teppan
  for (let i = 0; i < tp.tables.length; i++) {
    const t = tp.tables[i];
    if (!t.plateDishId && !t.dirty) continue;
    const p = isoToScreen(t.gx, t.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    if (t.plateDishId) {
      const pl = getTeppanPlateSprite(t.plateDishId);
      ctx.drawImage(pl, (p.x - 17) | 0, (p.y - 24) | 0);
      count += 1;
    } else if (t.dirty) {
      const dx = p.x | 0;
      const dy = (p.y - 20) | 0;
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(dx - 8, dy, 16, 4);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(dx - 7, dy - 3, 14, 3);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(dx - 6, dy - 6, 12, 3);
      count += 1;
    }
  }

  // 3) Đầu Bếp Nướng Teppan (đứng trước vỉ gang + thanh tiến độ 2 fillRect!)
  for (let i = 0; i < tp.chefs.length; i++) {
    const ch = tp.chefs[i];
    const p = isoToScreen(ch.gx, ch.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    ctx.drawImage(chefSp, sx - 20, sy - 46);
    if (ch.busy && ch.progressPct > 0) {
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(sx - 14, sy - 54, 28, 5);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(sx - 13, sy - 53, (26 * ch.progressPct) | 0, 3);
    } else if (ch.waitingIngredient) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 6, sy - 56, 12, 10);
    }
    count += 1;
  }

  // 4) Bồi Bàn Teppan (tạp dề đỏ trầm + đĩa đang bưng + thanh tiến độ dọn!)
  for (let i = 0; i < tp.waiters.length; i++) {
    const w = tp.waiters[i];
    const p = isoToScreen(w.gx, w.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    ctx.drawImage(waiterSp, sx - 20, sy - 46);
    if (w.carryingDishId) {
      const pl = getTeppanPlateSprite(w.carryingDishId);
      ctx.drawImage(pl, sx - 17, sy - 38);
    }
    if (w.task === 'clean' && w.progressPct > 0) {
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(sx - 14, sy - 54, 28, 5);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(sx - 13, sy - 53, (26 * w.progressPct) | 0, 3);
    }
    count += 1;
  }

  // 5) Khách Sảnh Teppan (vẽ bằng nhân vật mèo Mochi + chấm màu món đang gọi!)
  for (let i = 0; i < tp.customers.length; i++) {
    const c = tp.customers[i];
    const p = isoToScreen(c.gx, c.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    const bob = c.state === 'walking_in' || c.state === 'leaving' ? Math.abs(Math.sin(now * 0.012 + c.bobPhase)) * 3 : 0;
    // Bóng & thân mèo gọn nhẹ
    ctx.fillStyle = 'rgba(30,20,14,0.2)';
    ctx.fillRect(sx - 8, sy - 2, 16, 4);
    ctx.fillStyle = c.shirt;
    ctx.fillRect(sx - 7, (sy - 18 - bob) | 0, 14, 15);
    ctx.fillStyle = c.fur;
    ctx.fillRect(sx - 8, (sy - 30 - bob) | 0, 16, 13);
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 4, (sy - 25 - bob) | 0, 2, 2);
    ctx.fillRect(sx + 2, (sy - 25 - bob) | 0, 2, 2);
    if (c.state === 'waiting_order' || c.state === 'waiting_food') {
      const pl = getTeppanPlateSprite(c.dishId);
      ctx.drawImage(pl, sx - 17, (sy - 54) | 0);
    }
    count += 1;
  }

  return count;
}

// =========================================================================
// PHASE 2: RENDER LIVE QUÁN MÌ RAMEN & GYOZA (SPRITE CACHE TRÁI/PHẢI + 2 FILLRECT SIÊU NHẸ!)
// =========================================================================
function renderRamenWingLive(ctx, rm, now, viewBounds) {
  let count = 0;
  const chefSp = getRamenStaffSprite('chef', 1);
  const dirtySp = getRamenDirtyStackSprite();

  // 1) Bát mì đã nấu sẵn trên pickupCounter Quầy Bar
  let readyIdx = 0;
  for (let i = 0; i < rm.orders.length; i++) {
    const o = rm.orders[i];
    if (o.status !== 'ready') continue;
    const p = isoToScreen(-1.65, 26.35 + readyIdx * 0.45);
    if (!viewBounds || inView(p.x, p.y, viewBounds)) {
      const pl = getRamenDishSprite(o.dishId);
      ctx.drawImage(pl, (p.x - 18) | 0, (p.y - 28) | 0);
      count += 1;
    }
    readyIdx += 1;
  }

  // 2) Bát mì đang ăn & Chồng bát sứ bẩn trên 6 chỗ ngồi (R1-R2 Bar | R3-R6 Bàn Nhóm)
  for (let i = 0; i < rm.tables.length; i++) {
    const t = rm.tables[i];
    if (!t.plateDishId && !t.dirty) continue;
    const dishGx = t.isBar ? t.gx - 0.85 : t.gx;
    const p = isoToScreen(dishGx, t.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    if (t.plateDishId) {
      const pl = getRamenDishSprite(t.plateDishId);
      ctx.drawImage(pl, (p.x - 18) | 0, (p.y - 26) | 0);
      count += 1;
    } else if (t.dirty) {
      ctx.drawImage(dirtySp, (p.x - 14) | 0, (p.y - 28) | 0);
      count += 1;
    }
  }

  // 3) Đầu Bếp Ramen áo chàm buộc khăn Tenugui + thanh tiến độ 2 fillRect!
  for (let i = 0; i < rm.chefs.length; i++) {
    const ch = rm.chefs[i];
    const p = isoToScreen(ch.gx, ch.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    ctx.drawImage(chefSp, sx - 21, sy - 48);
    if (ch.busy && ch.progressPct > 0) {
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(sx - 14, sy - 56, 28, 5);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(sx - 13, sy - 55, (26 * ch.progressPct) | 0, 3);
    } else if (ch.waitingIngredient) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 6, sy - 58, 12, 10);
    }
    count += 1;
  }

  // 4) Bồi Bàn Ramen tạp dề xanh chàm (sprite trái/phải cached!) + bát mì đang bưng + thanh dọn bàn
  for (let i = 0; i < rm.waiters.length; i++) {
    const w = rm.waiters[i];
    const p = isoToScreen(w.gx, w.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    const wSp = getRamenStaffSprite('waiter', w.dir || 1);
    ctx.drawImage(wSp, sx - 21, sy - 48);
    if (w.carryingDishId) {
      const pl = getRamenDishSprite(w.carryingDishId);
      ctx.drawImage(pl, sx - 18, sy - 38);
    }
    if (w.task === 'clean' && w.progressPct > 0) {
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(sx - 14, sy - 56, 28, 5);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(sx - 13, sy - 55, (26 * w.progressPct) | 0, 3);
    }
    count += 1;
  }

  // 5) Khách Quán Mì Ramen (qua Zebra Crosswalk -> xếp hàng -> ăn mì!)
  for (let i = 0; i < rm.customers.length; i++) {
    const c = rm.customers[i];
    const p = isoToScreen(c.gx, c.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    const moving = c.state === 'walking_in' || c.state === 'to_queue' || c.state === 'leaving';
    const bob = moving ? Math.abs(Math.sin(now * 0.012 + c.bobPhase)) * 3 : 0;
    ctx.fillStyle = 'rgba(30,20,14,0.2)';
    ctx.fillRect(sx - 8, sy - 2, 16, 4);
    ctx.fillStyle = c.shirt;
    ctx.fillRect(sx - 7, (sy - 18 - bob) | 0, 14, 15);
    ctx.fillStyle = c.fur;
    ctx.fillRect(sx - 8, (sy - 30 - bob) | 0, 16, 13);
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 4, (sy - 25 - bob) | 0, 2, 2);
    ctx.fillRect(sx + 2, (sy - 25 - bob) | 0, 2, 2);
    if (c.state === 'waiting_order' || c.state === 'waiting_food') {
      const pl = getRamenDishSprite(c.dishId);
      ctx.drawImage(pl, sx - 18, (sy - 56) | 0);
    }
    count += 1;
  }

  return count;
}

// =========================================================================
// PHASE 3: RENDER LIVE VƯỜN TRÀ ĐẠO & BÁNH MOCHI (SPRITE CACHE TRÁI/PHẢI + 2 FILLRECT!)
// =========================================================================
function renderTeahouseWingLive(ctx, th, now, viewBounds) {
  let count = 0;
  const chefSp = getTeahouseStaffSprite('chef', 1);
  const dirtySp = getTeahouseDirtyTraySprite();

  // 1) Khay trà/bánh đã pha sẵn trên pickupCounter
  let readyIdx = 0;
  for (let i = 0; i < th.orders.length; i++) {
    const o = th.orders[i];
    if (o.status !== 'ready') continue;
    const p = isoToScreen(17.9 + readyIdx * 0.55, -19.25);
    if (!viewBounds || inView(p.x, p.y, viewBounds)) {
      const pl = getTeahouseDishSprite(o.dishId);
      ctx.drawImage(pl, (p.x - 18) | 0, (p.y - 26) | 0);
      count += 1;
    }
    readyIdx += 1;
  }

  // 2) Khay trà đang thưởng thức & Khay ấm chén bẩn trên 6 chỗ ngồi (M1-M2 Dù Đỏ | M3-M6 Tatami)
  for (let i = 0; i < th.tables.length; i++) {
    const t = th.tables[i];
    if (!t.plateDishId && !t.dirty) continue;
    const p = isoToScreen(t.gx, t.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    if (t.plateDishId) {
      const pl = getTeahouseDishSprite(t.plateDishId);
      ctx.drawImage(pl, (p.x - 18) | 0, (p.y - 24) | 0);
      count += 1;
    } else if (t.dirty) {
      ctx.drawImage(dirtySp, (p.x - 15) | 0, (p.y - 24) | 0);
      count += 1;
    }
  }

  // 3) Thợ Pha Trà áo Samue xanh lục + thanh tiến độ 2 fillRect!
  for (let i = 0; i < th.chefs.length; i++) {
    const ch = th.chefs[i];
    const p = isoToScreen(ch.gx, ch.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    ctx.drawImage(chefSp, sx - 21, sy - 48);
    if (ch.busy && ch.progressPct > 0) {
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(sx - 14, sy - 56, 28, 5);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(sx - 13, sy - 55, (26 * ch.progressPct) | 0, 3);
    } else if (ch.waitingIngredient) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 6, sy - 58, 12, 10);
    }
    count += 1;
  }

  // 4) Phục Vụ Trà Đạo Kimono hồng phấn (trái/phải cached!) + khay đang bưng + thanh dọn bàn
  for (let i = 0; i < th.waiters.length; i++) {
    const w = th.waiters[i];
    const p = isoToScreen(w.gx, w.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    const wSp = getTeahouseStaffSprite('waiter', w.dir || 1);
    ctx.drawImage(wSp, sx - 21, sy - 48);
    if (w.carryingDishId) {
      const pl = getTeahouseDishSprite(w.carryingDishId);
      ctx.drawImage(pl, sx - 18, sy - 38);
    }
    if (w.task === 'clean' && w.progressPct > 0) {
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(sx - 14, sy - 56, 28, 5);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(sx - 13, sy - 55, (26 * w.progressPct) | 0, 3);
    }
    count += 1;
  }

  // 5) Khách Vườn Trà Đạo (đi theo lối đá Tobi-ishi -> thưởng trà!)
  for (let i = 0; i < th.customers.length; i++) {
    const c = th.customers[i];
    const p = isoToScreen(c.gx, c.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    const moving = c.state === 'walking_in' || c.state === 'to_queue' || c.state === 'leaving';
    const bob = moving ? Math.abs(Math.sin(now * 0.012 + c.bobPhase)) * 3 : 0;
    ctx.fillStyle = 'rgba(30,20,14,0.2)';
    ctx.fillRect(sx - 8, sy - 2, 16, 4);
    ctx.fillStyle = c.shirt;
    ctx.fillRect(sx - 7, (sy - 18 - bob) | 0, 14, 15);
    ctx.fillStyle = c.fur;
    ctx.fillRect(sx - 8, (sy - 30 - bob) | 0, 16, 13);
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 4, (sy - 25 - bob) | 0, 2, 2);
    ctx.fillRect(sx + 2, (sy - 25 - bob) | 0, 2, 2);
    if (c.state === 'waiting_order' || c.state === 'waiting_food') {
      const pl = getTeahouseDishSprite(c.dishId);
      ctx.drawImage(pl, sx - 18, (sy - 56) | 0);
    }
    count += 1;
  }

  return count;
}

// =========================================================================
// PHASE 4: RENDER LIVE SẢNH TIỆC KAISEKI VEN KÊNH (SPRITE CACHE TRÁI/PHẢI + 2 FILLRECT!)
// =========================================================================
function renderKaisekiWingLive(ctx, ks, now, viewBounds) {
  let count = 0;
  const chefSp = getKaisekiStaffSprite('chef', -1);
  const dirtySp = getKaisekiDirtyTraySprite();

  // 1) Khay đại tiệc đã chế biến xong trên pickupCounter
  let readyIdx = 0;
  for (let i = 0; i < ks.orders.length; i++) {
    const o = ks.orders[i];
    if (o.status !== 'ready') continue;
    const p = isoToScreen(42.7, 8.2 + readyIdx * 0.45);
    if (!viewBounds || inView(p.x, p.y, viewBounds)) {
      const pl = getKaisekiDishSprite(o.dishId);
      ctx.drawImage(pl, (p.x - 20) | 0, (p.y - 26) | 0);
      count += 1;
    }
    readyIdx += 1;
  }

  // 2) Khay đại tiệc đang ăn & Chồng khay sơn mài bẩn trên 6 bàn (K1-K2 Ven Kênh | K3-K6 Đại Sảnh)
  for (let i = 0; i < ks.tables.length; i++) {
    const t = ks.tables[i];
    if (!t.plateDishId && !t.dirty) continue;
    const p = isoToScreen(t.gx, t.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    if (t.plateDishId) {
      const pl = getKaisekiDishSprite(t.plateDishId);
      ctx.drawImage(pl, (p.x - 20) | 0, (p.y - 26) | 0);
      count += 1;
    } else if (t.dirty) {
      ctx.drawImage(dirtySp, (p.x - 16) | 0, (p.y - 24) | 0);
      count += 1;
    }
  }

  // 3) Nghệ Nhân Kaiseki áo Happi trắng-vàng + thanh tiến độ 2 fillRect!
  for (let i = 0; i < ks.chefs.length; i++) {
    const ch = ks.chefs[i];
    const p = isoToScreen(ch.gx, ch.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    ctx.drawImage(chefSp, sx - 21, sy - 48);
    if (ch.busy && ch.progressPct > 0) {
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(sx - 14, sy - 56, 28, 5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx - 13, sy - 55, (26 * ch.progressPct) | 0, 3);
    } else if (ch.waitingIngredient) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 6, sy - 58, 12, 10);
    }
    count += 1;
  }

  // 4) Phục Vụ Okami Kimono tím-vàng (trái/phải cached!) + khay đại tiệc đang bưng + thanh dọn bàn
  for (let i = 0; i < ks.waiters.length; i++) {
    const w = ks.waiters[i];
    const p = isoToScreen(w.gx, w.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    const wSp = getKaisekiStaffSprite('waiter', w.dir || -1);
    ctx.drawImage(wSp, sx - 21, sy - 48);
    if (w.carryingDishId) {
      const pl = getKaisekiDishSprite(w.carryingDishId);
      ctx.drawImage(pl, sx - 20, sy - 38);
    }
    if (w.task === 'clean' && w.progressPct > 0) {
      ctx.fillStyle = '#4A3525';
      ctx.fillRect(sx - 14, sy - 56, 28, 5);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(sx - 13, sy - 55, (26 * w.progressPct) | 0, 3);
    }
    count += 1;
  }

  // 5) Khách Dự Tiệc Kaiseki (60% VIP Kimono có viền sáng vàng!)
  for (let i = 0; i < ks.customers.length; i++) {
    const c = ks.customers[i];
    const p = isoToScreen(c.gx, c.gy);
    if (viewBounds && !inView(p.x, p.y, viewBounds)) continue;
    const sx = p.x | 0;
    const sy = p.y | 0;
    const moving = c.state === 'walking_in' || c.state === 'to_queue' || c.state === 'leaving';
    const bob = moving ? Math.abs(Math.sin(now * 0.012 + c.bobPhase)) * 3 : 0;
    ctx.fillStyle = c.isVip ? '#FACC15' : 'rgba(30,20,14,0.2)';
    ctx.fillRect(sx - 9, sy - 2, 18, 4);
    ctx.fillStyle = c.shirt;
    ctx.fillRect(sx - 7, (sy - 18 - bob) | 0, 14, 15);
    if (c.isVip) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx - 7, (sy - 11 - bob) | 0, 14, 3);
    }
    ctx.fillStyle = c.fur;
    ctx.fillRect(sx - 8, (sy - 30 - bob) | 0, 16, 13);
    ctx.fillStyle = INK;
    ctx.fillRect(sx - 4, (sy - 25 - bob) | 0, 2, 2);
    ctx.fillRect(sx + 2, (sy - 25 - bob) | 0, 2, 2);
    if (c.state === 'waiting_order' || c.state === 'waiting_food') {
      const pl = getKaisekiDishSprite(c.dishId);
      ctx.drawImage(pl, sx - 20, (sy - 56) | 0);
    }
    count += 1;
  }

  return count;
}
