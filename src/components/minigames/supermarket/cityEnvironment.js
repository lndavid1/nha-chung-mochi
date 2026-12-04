// Module đồ họa Thành Phố 2D Vector Isometric thuần (Cozy Architectural 2D)
// - Nướng 95% kiến trúc đô thị vào OffscreenCanvas Cache (0 tốn FPS!)
// - Đồng bộ 100% theo ISO_LAYOUT & 6 bảng màu Chi nhánh (BRANCH_CITY_THEMES)
// - Vẽ mới 100% môi trường (Cổng chào, Đài phun nước, Trạm Bus, Đèn đường, Cây xanh, Nhà phố, Ngã tư) bằng Vector 2D

import { ISO_LAYOUT, PARKING_SLOTS, BRANCHES } from './tycoonConfig';

export const TILE_W = ISO_LAYOUT.tileW;
export const TILE_H = ISO_LAYOUT.tileH;
export const ARCH_INK = 'rgba(59, 52, 48, 0.62)';
export const STRONG_INK = '#4A3525';

export function iso(gx, gy, gz = 0) {
  return {
    x: (gx - gy) * TILE_W,
    y: (gx + gy) * TILE_H - gz
  };
}

// =========================================================================
// 6 BẢNG MÀU THÀNH PHỐ ĐỒNG BỘ THEO 6 CHI NHÁNH (BRANCH_CITY_THEMES)
// =========================================================================
export const BRANCH_CITY_THEMES = [
  // CN1: Khu Phố Ấm Áp
  {
    id: 0,
    isNight: false,
    isBeach: false,
    isGold: false,
    isMetro: false,
    grass: '#BFE4B0',
    grassAlt: '#B1DC9F',
    parkPath: '#EFE7DA',
    road: '#5C6573',
    roadEdge: '#474F5B',
    curbTop: '#F3EEE6',
    curbLeft: '#DCD3C6',
    curbRight: '#C4B9A9',
    sidewalk: '#EFE8DC',
    sidewalkGrid: 'rgba(130, 118, 102, 0.14)',
    apron: '#DFE5EC',
    laneYellow: '#F6C94E',
    treePalettes: [
      { top: '#8AD684', mid: '#6CC070', dark: '#4E9E56' },
      { top: '#9CE08C', mid: '#78C876', dark: '#59A65C' },
      { top: '#74C488', mid: '#58AA70', dark: '#3F8A56' }
    ],
    buildingPalettes: [
      { wallL: '#FFF7EC', wallR: '#EAE0D2', roof: '#E68A5C', parapet: '#D47648', awning: '#FF9B71', awning2: '#FFFDF9' },
      { wallL: '#F7F3EA', wallR: '#E2DCCE', roof: '#7FA8C9', parapet: '#6A92B2', awning: '#67B7E8', awning2: '#FFFDF9' },
      { wallL: '#FFF3E6', wallR: '#E8D9C8', roof: '#D9A76A', parapet: '#C28F52', awning: '#7AC98E', awning2: '#FFFDF9' },
      { wallL: '#F2F5F0', wallR: '#DCE2D8', roof: '#98B4A0', parapet: '#7E9C87', awning: '#FFB7C5', awning2: '#FFFDF9' }
    ],
    windowLit: '#CBE8FA',
    windowDark: '#8BB3CC',
    waterTop: '#7DD3FC',
    waterDeep: '#38BDF8',
    gateAccent: '#4DA8DA',
    gateStripe: '#FF9B71'
  },
  // CN2: Ngoại Ô Mùa Thu
  {
    id: 1,
    isNight: false,
    isBeach: false,
    isGold: false,
    isMetro: false,
    grass: '#E9CFA3',
    grassAlt: '#DFC08E',
    parkPath: '#F3E7D4',
    road: '#625C57',
    roadEdge: '#4C4743',
    curbTop: '#F4EAE0',
    curbLeft: '#DECDBB',
    curbRight: '#C4B19D',
    sidewalk: '#EBDEC9',
    sidewalkGrid: 'rgba(138, 108, 78, 0.16)',
    apron: '#E8DFD4',
    laneYellow: '#F6C94E',
    treePalettes: [
      { top: '#F5C451', mid: '#E59F32', dark: '#C47B1B' },
      { top: '#F08A5D', mid: '#D9643A', dark: '#B34824' },
      { top: '#E86F68', mid: '#C94D47', dark: '#9E3430' }
    ],
    buildingPalettes: [
      { wallL: '#FBF2E6', wallR: '#E4D5C1', roof: '#B86248', parapet: '#9C4D36', awning: '#E87A4D', awning2: '#FFF8F0' },
      { wallL: '#F6EDE0', wallR: '#DFD1BE', roof: '#8A6F5A', parapet: '#705845', awning: '#F5C451', awning2: '#FFF8F0' },
      { wallL: '#F9F0E8', wallR: '#E0D2C5', roof: '#A67856', parapet: '#8B6042', awning: '#88B48C', awning2: '#FFF8F0' }
    ],
    windowLit: '#FDE8C4',
    windowDark: '#A89480',
    waterTop: '#7CC6DE',
    waterDeep: '#4EA3BF',
    gateAccent: '#FF9B71',
    gateStripe: '#F5C451'
  },
  // CN3: Trung Tâm Thành Phố
  {
    id: 2,
    isNight: false,
    isBeach: false,
    isGold: false,
    isMetro: true,
    grass: '#B9D6C3',
    grassAlt: '#A8C8B4',
    parkPath: '#E5ECF2',
    road: '#4B5563',
    roadEdge: '#374151',
    curbTop: '#F1F5F9',
    curbLeft: '#CBD5E1',
    curbRight: '#94A3B8',
    sidewalk: '#E3E9F0',
    sidewalkGrid: 'rgba(100, 116, 139, 0.16)',
    apron: '#D8E0EA',
    laneYellow: '#FBBF24',
    treePalettes: [
      { top: '#78C690', mid: '#58AA72', dark: '#3D8856' },
      { top: '#88CFA0', mid: '#64B280', dark: '#489062' }
    ],
    buildingPalettes: [
      { wallL: '#EBF2F8', wallR: '#CFDCE8', roof: '#64748B', parapet: '#475569', awning: '#38BDF8', awning2: '#F8FAFC' },
      { wallL: '#F1F5F9', wallR: '#D5DEE8', roof: '#4F7CAC', parapet: '#3B638E', awning: '#5EA87A', awning2: '#F8FAFC' },
      { wallL: '#E4EEF6', wallR: '#C5D6E6', roof: '#5C6F8C', parapet: '#44556E', awning: '#F59E0B', awning2: '#F8FAFC' }
    ],
    windowLit: '#BAE6FD',
    windowDark: '#6497B8',
    waterTop: '#7DD3FC',
    waterDeep: '#0284C7',
    gateAccent: '#5EA87A',
    gateStripe: '#38BDF8'
  },
  // CN4: Đại Lộ Biển Đảo
  {
    id: 3,
    isNight: false,
    isBeach: true,
    isGold: false,
    isMetro: false,
    grass: '#F4E3BC',
    grassAlt: '#EBD4A2',
    parkPath: '#FFF7E8',
    road: '#6A7582',
    roadEdge: '#525C68',
    curbTop: '#FFFBF2',
    curbLeft: '#EDE0C8',
    curbRight: '#D6C4A5',
    sidewalk: '#FAF2E1',
    sidewalkGrid: 'rgba(180, 154, 112, 0.16)',
    apron: '#EDE7DA',
    laneYellow: '#FBBF24',
    treePalettes: [
      { top: '#74CE78', mid: '#52B25A', dark: '#3B8E42' },
      { top: '#8CD97A', mid: '#64BC5A', dark: '#489642' }
    ],
    buildingPalettes: [
      { wallL: '#FFFFFF', wallR: '#E6EFF5', roof: '#38BDF8', parapet: '#0284C7', awning: '#38BDF8', awning2: '#FFFFFF' },
      { wallL: '#FFFDF8', wallR: '#E9E2D4', roof: '#4DA8DA', parapet: '#3489BA', awning: '#FF9B71', awning2: '#FFFFFF' },
      { wallL: '#F5FAFD', wallR: '#DAEAF4', roof: '#2E86C1', parapet: '#206B9E', awning: '#F5C451', awning2: '#FFFFFF' }
    ],
    windowLit: '#B2EBF2',
    windowDark: '#5BA4C4',
    waterTop: '#5EEAD4',
    waterDeep: '#06B6D4',
    gateAccent: '#38BDF8',
    gateStripe: '#FFE066'
  },
  // CN5: Phố Đêm Tokyo
  {
    id: 4,
    isNight: true,
    isBeach: false,
    isGold: false,
    isMetro: true,
    grass: '#251F42',
    grassAlt: '#2E2650',
    parkPath: '#3B3260',
    road: '#262338',
    roadEdge: '#1A1829',
    curbTop: '#5A4E82',
    curbLeft: '#433866',
    curbRight: '#31284D',
    sidewalk: '#3E355E',
    sidewalkGrid: 'rgba(244, 114, 182, 0.14)',
    apron: '#352F52',
    laneYellow: '#F472B6',
    treePalettes: [
      { top: '#4E7D78', mid: '#385F5C', dark: '#274444' },
      { top: '#C7789E', mid: '#9C5478', dark: '#733B59' } // Hoa anh đào đêm!
    ],
    buildingPalettes: [
      { wallL: '#3F3763', wallR: '#2E274B', roof: '#524780', parapet: '#F472B6', awning: '#EC4899', awning2: '#22D3EE' },
      { wallL: '#363259', wallR: '#262242', roof: '#463F70', parapet: '#38BDF8', awning: '#38BDF8', awning2: '#F472B6' },
      { wallL: '#473B6B', wallR: '#332952', roof: '#604D8C', parapet: '#FBBF24', awning: '#A855F7', awning2: '#FDE047' }
    ],
    windowLit: '#FDE68A',
    windowDark: '#231E3A',
    waterTop: '#38BDF8',
    waterDeep: '#1D4ED8',
    gateAccent: '#F472B6',
    gateStripe: '#38BDF8'
  },
  // CN6: Đại Đô Thị Hoàng Kim
  {
    id: 5,
    isNight: false,
    isBeach: false,
    isGold: true,
    isMetro: true,
    grass: '#E8DEC1',
    grassAlt: '#DFD2AE',
    parkPath: '#FFFDF7',
    road: '#555863',
    roadEdge: '#3F424C',
    curbTop: '#FFF9E8',
    curbLeft: '#EEDB9E',
    curbRight: '#D6B966',
    sidewalk: '#FAF2DF',
    sidewalkGrid: 'rgba(186, 152, 74, 0.18)',
    apron: '#EFE6D2',
    laneYellow: '#F5C451',
    treePalettes: [
      { top: '#84CC8E', mid: '#62AE6E', dark: '#468C52' },
      { top: '#E8C868', mid: '#CCA544', dark: '#A6822A' }
    ],
    buildingPalettes: [
      { wallL: '#FFFBF0', wallR: '#EAE0C8', roof: '#E5B437', parapet: '#C9961D', awning: '#F5C451', awning2: '#FFFDF9' },
      { wallL: '#F6F3EB', wallR: '#DFD8C4', roof: '#7DA2C4', parapet: '#E5B437', awning: '#4DA8DA', awning2: '#FFF9DF' },
      { wallL: '#FFFDF6', wallR: '#E6DDCB', roof: '#D9A84E', parapet: '#B8862E', awning: '#FFB7C5', awning2: '#FFFDF9' }
    ],
    windowLit: '#FFF3C4',
    windowDark: '#9EB6C9',
    waterTop: '#7DD3FC',
    waterDeep: '#38BDF8',
    gateAccent: '#E5B437',
    gateStripe: '#FFFDF9'
  }
];

export function getCityTheme(branchIndex = 0) {
  return BRANCH_CITY_THEMES[branchIndex] || BRANCH_CITY_THEMES[0];
}

// =========================================================================
// 1. HÀM VẼ NGUYÊN THỦY 2D VECTOR ISOMETRIC (COZY ARCHITECTURAL 2D)
// =========================================================================
export function drawIsoPoly(ctx, pts, fill, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
    else ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function drawIsoRect(ctx, gx, gy, gw, gh, fill, stroke = null, lw = 1) {
  drawIsoPoly(
    ctx,
    [iso(gx, gy), iso(gx + gw, gy), iso(gx + gw, gy + gh), iso(gx, gy + gh)],
    fill,
    stroke,
    lw
  );
}

// Vẽ bóng đổ mềm góc 30° bám mặt đất cho công trình
function drawIsoCastShadow(ctx, gx, gy, gw, gh, height, alpha = 0.14) {
  const shiftX = Math.min(2.6, height * 0.032);
  const shiftY = Math.min(1.5, height * 0.018);
  const p1 = iso(gx + gw, gy);
  const p2 = iso(gx + gw + shiftX, gy + shiftY);
  const p3 = iso(gx + gw + shiftX, gy + gh + shiftY);
  const p4 = iso(gx + shiftX, gy + gh + shiftY);
  const p5 = iso(gx, gy + gh);
  const p6 = iso(gx + gw, gy + gh);
  drawIsoPoly(ctx, [p1, p2, p3, p4, p5, p6], `rgba(38, 30, 26, ${alpha})`);
}

export function drawIsoBox(
  ctx,
  gx,
  gy,
  gw,
  gh,
  height,
  colors,
  { stroke = ARCH_INK, lw = 0.95, shadow = false, parapet = false } = {}
) {
  if (shadow && height > 4) {
    drawIsoCastShadow(ctx, gx, gy, gw, gh, height, 0.13);
  }
  const topCol = typeof colors === 'string' ? colors : colors.top;
  const leftCol = typeof colors === 'string' ? colors : colors.left;
  const rightCol = typeof colors === 'string' ? colors : colors.right;

  const b1 = iso(gx, gy, 0);
  const b2 = iso(gx + gw, gy, 0);
  const b3 = iso(gx + gw, gy + gh, 0);
  const b4 = iso(gx, gy + gh, 0);
  const t1 = iso(gx, gy, height);
  const t2 = iso(gx + gw, gy, height);
  const t3 = iso(gx + gw, gy + gh, height);
  const t4 = iso(gx, gy + gh, height);

  // Mặt trái (+gy, hướng xuống-trái) & Mặt phải (+gx, hướng xuống-phải tối hơn 15–20%)
  drawIsoPoly(ctx, [b4, b3, t3, t4], leftCol, stroke, lw);
  drawIsoPoly(ctx, [b2, b3, t3, t2], rightCol, stroke, lw);
  drawIsoPoly(ctx, [t1, t2, t3, t4], topCol, stroke, lw);

  if (parapet && gw > 0.7 && gh > 0.7) {
    const pad = 0.14;
    const p1 = iso(gx + pad, gy + pad, height);
    const p2 = iso(gx + gw - pad, gy + pad, height);
    const p3 = iso(gx + gw - pad, gy + gh - pad, height);
    const p4 = iso(gx + pad, gy + gh - pad, height);
    drawIsoPoly(ctx, [p1, p2, p3, p4], 'rgba(38, 30, 26, 0.08)', 'rgba(59, 52, 48, 0.25)', 0.75);
  }
}

// Hash giả ngẫu nhiên ổn định để cửa sổ sáng / chi tiết mái nhất quán giữa các frame
function stableHash(a, b, c = 1) {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

// =========================================================================
// 2. VẼ NHÀ PHỐ / CAO ỐC 2D CHI TIẾT (MÁI HIÊN SỌC, CỬA SỔ, AC UNIT, VƯỜN MÁI)
// =========================================================================
export function drawIsoBuilding(ctx, cfg, theme) {
  const { gx, gy, gw, gh, floors = 2, style = 'shophouse', paletteIdx = 0, roofDetail = 'ac' } = cfg;
  const pal = theme.buildingPalettes[paletteIdx % theme.buildingPalettes.length];
  const actualFloors = theme.isMetro && style === 'office' ? Math.min(5, floors + 1) : floors;
  const floorH = style === 'office' ? 14 : 13;
  const totalH = actualFloors * floorH + 4;

  // Khối nhà chính + bóng đổ mềm góc 30°
  drawIsoBox(
    ctx,
    gx,
    gy,
    gw,
    gh,
    totalH,
    { top: pal.roof, left: pal.wallL, right: pal.wallR },
    { stroke: ARCH_INK, lw: 0.9, shadow: true, parapet: true }
  );

  // Viền tường mái nổi mỏng trên đỉnh (parapet accent band)
  const r1 = iso(gx, gy, totalH);
  const r2 = iso(gx + gw, gy, totalH);
  const r3 = iso(gx + gw, gy + gh, totalH);
  const r4 = iso(gx, gy + gh, totalH);
  drawIsoPoly(
    ctx,
    [iso(gx, gy + gh, totalH - 2.4), iso(gx + gw, gy + gh, totalH - 2.4), r3, r4],
    pal.parapet,
    ARCH_INK,
    0.75
  );
  drawIsoPoly(
    ctx,
    [iso(gx + gw, gy, totalH - 2.4), iso(gx + gw, gy + gh, totalH - 2.4), r3, r2],
    pal.parapet,
    ARCH_INK,
    0.75
  );
  drawIsoPoly(ctx, [r1, r2, r3, r4], pal.roof, ARCH_INK, 0.85);
  const inset = 0.16;
  drawIsoPoly(
    ctx,
    [
      iso(gx + inset, gy + inset, totalH),
      iso(gx + gw - inset, gy + inset, totalH),
      iso(gx + gw - inset, gy + gh - inset, totalH),
      iso(gx + inset, gy + gh - inset, totalH)
    ],
    theme.isNight ? 'rgba(15, 12, 32, 0.35)' : 'rgba(59, 52, 48, 0.08)',
    'rgba(59, 52, 48, 0.25)',
    0.75
  );

  // TẦNG TRỆT: Kính cửa hàng phản chiếu + mái hiên sọc pastel (cho shophouse)
  const frontY = gy + gh;
  if (style === 'shophouse') {
    const winW = gw - 0.36;
    const g1 = iso(gx + 0.18, frontY, 1.5);
    const g2 = iso(gx + 0.18 + winW, frontY, 1.5);
    const g3 = iso(gx + 0.18 + winW, frontY, 9.5);
    const g4 = iso(gx + 0.18, frontY, 9.5);
    drawIsoPoly(
      ctx,
      [g1, g2, g3, g4],
      theme.isNight ? '#FDE68A' : '#BFE4FA',
      ARCH_INK,
      0.8
    );
    // Vệt phản chiếu chéo trắng mờ trên cửa kính tầng trệt
    if (!theme.isNight) {
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const sA = iso(gx + 0.45, frontY, 2.5);
      const sB = iso(gx + 0.72, frontY, 8.8);
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sB.x, sB.y);
      ctx.stroke();
    }
    // Mái hiên sọc (striped awning) nhô ra mặt tiền
    const stripes = Math.max(4, Math.round(gw * 2.4));
    const sw = (gw - 0.16) / stripes;
    for (let s = 0; s < stripes; s++) {
      const sx = gx + 0.08 + s * sw;
      const awCol = s % 2 === 0 ? pal.awning : pal.awning2;
      drawIsoPoly(
        ctx,
        [
          iso(sx, frontY, 11.5),
          iso(sx + sw, frontY, 11.5),
          iso(sx + sw, frontY + 0.32, 9.2),
          iso(sx, frontY + 0.32, 9.2)
        ],
        awCol,
        'rgba(59,52,48,0.35)',
        0.55
      );
    }
  }

  // LƯỚI CỬA SỔ CÁC TẦNG TRÊN (MẶT TRÁI +gy & MẶT PHẢI +gx)
  const startFloor = style === 'shophouse' ? 1 : 0;
  const colsFront = Math.max(2, Math.floor(gw * 1.45));
  const colsSide = Math.max(2, Math.floor(gh * 1.45));
  const stepF = (gw - 0.3) / colsFront;
  const stepS = (gh - 0.3) / colsSide;

  for (let f = startFloor; f < actualFloors; f++) {
    const zBot = f * floorH + 3.2;
    const zTop = zBot + (style === 'office' ? 8.2 : 6.6);
    // Mặt trước (+gy)
    for (let c = 0; c < colsFront; c++) {
      const wx = gx + 0.18 + c * stepF;
      const ww = stepF * 0.66;
      const isLit = theme.isNight ? stableHash(gx + c, gy + f, 1) > 0.36 : true;
      const col = isLit ? theme.windowLit : theme.windowDark;
      drawIsoPoly(
        ctx,
        [iso(wx, frontY, zBot), iso(wx + ww, frontY, zBot), iso(wx + ww, frontY, zTop), iso(wx, frontY, zTop)],
        col,
        'rgba(59,52,48,0.45)',
        0.6
      );
    }
    // Mặt phải (+gx)
    const rightX = gx + gw;
    for (let c = 0; c < colsSide; c++) {
      const wy = gy + 0.18 + c * stepS;
      const wh = stepS * 0.64;
      const isLit = theme.isNight ? stableHash(gx + f, gy + c, 2) > 0.42 : false;
      const col = theme.isNight
        ? isLit
          ? '#FCD34D'
          : theme.windowDark
        : style === 'office'
        ? '#89B8D8'
        : theme.windowDark;
      drawIsoPoly(
        ctx,
        [iso(rightX, wy, zBot), iso(rightX, wy + wh, zBot), iso(rightX, wy + wh, zTop), iso(rightX, wy, zTop)],
        col,
        'rgba(59,52,48,0.42)',
        0.6
      );
    }
  }

  // BIỂN HIỆU NEON HỒNG/CYAN DỌC MẶT TIỀN SHOPHOUSE Ở CHI NHÁNH 5 (ĐÊM TOKYO)!
  if (theme.isNight && style === 'shophouse') {
    const neonCol = paletteIdx % 2 === 0 ? '#F472B6' : '#22D3EE';
    const n1 = iso(gx + gw + 0.04, gy + gh * 0.5, 11);
    const n2 = iso(gx + gw + 0.04, gy + gh * 0.5, totalH - 4);
    ctx.save();
    ctx.strokeStyle = neonCol;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.moveTo(n1.x, n1.y);
    ctx.lineTo(n2.x, n2.y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  // CHI TIẾT MÁI NHÀ (Cục nóng AC, Bồn nước, hoặc Vườn sân thượng mini!)
  if (roofDetail === 'ac') {
    const ax = gx + 0.35;
    const ay = gy + 0.35;
    const tBase = totalH;
    // Vẽ cục nóng điều hòa nhỏ nằm ngay trên mặt mái
    const b1 = iso(ax, ay, tBase);
    const b2 = iso(ax + 0.45, ay, tBase);
    const b3 = iso(ax + 0.45, ay + 0.38, tBase);
    const b4 = iso(ax, ay + 0.38, tBase);
    const u1 = iso(ax, ay, tBase + 5);
    const u2 = iso(ax + 0.45, ay, tBase + 5);
    const u3 = iso(ax + 0.45, ay + 0.38, tBase + 5);
    const u4 = iso(ax, ay + 0.38, tBase + 5);
    drawIsoPoly(ctx, [b4, b3, u3, u4], '#E2E8F0', ARCH_INK, 0.7);
    drawIsoPoly(ctx, [b2, b3, u3, u2], '#CBD5E1', ARCH_INK, 0.7);
    drawIsoPoly(ctx, [u1, u2, u3, u4], '#F8FAFC', ARCH_INK, 0.7);
  } else if (roofDetail === 'garden') {
    drawIsoPoly(
      ctx,
      [
        iso(gx + 0.32, gy + 0.32, totalH + 0.5),
        iso(gx + gw - 0.32, gy + 0.32, totalH + 0.5),
        iso(gx + gw - 0.32, gy + gh - 0.32, totalH + 0.5),
        iso(gx + 0.32, gy + gh - 0.32, totalH + 0.5)
      ],
      theme.grass,
      'rgba(59,52,48,0.35)',
      0.7
    );
    const gp = iso(gx + gw * 0.5, gy + gh * 0.5, totalH + 5);
    const tp = theme.treePalettes[0];
    ctx.beginPath();
    ctx.arc(gp.x, gp.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = tp.mid;
    ctx.fill();
    ctx.strokeStyle = ARCH_INK;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  } else if (roofDetail === 'tank') {
    const tc = iso(gx + gw * 0.38, gy + gh * 0.4, totalH + 5);
    ctx.beginPath();
    ctx.ellipse(tc.x, tc.y + 3, 6.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#CBD5E1';
    ctx.fill();
    ctx.strokeStyle = ARCH_INK;
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(tc.x - 6.5, tc.y - 4, 13, 7);
    ctx.beginPath();
    ctx.ellipse(tc.x, tc.y - 4, 6.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F1F5F9';
    ctx.fill();
    ctx.stroke();
  }
}

// =========================================================================
// 3. VẼ CÂY XANH 2D VECTOR (TRÒN NHIỀU LỚP, CÂY THÔNG, BỤI HOA, CÂY DỪA BIỂN)
// =========================================================================
export function drawIsoTree2D(ctx, gx, gy, style = 'round', theme, paletteIdx = 0, hasPlanter = true) {
  const actualStyle = theme.isBeach && style !== 'shrub' ? 'palm' : style;
  const pal = theme.treePalettes[paletteIdx % theme.treePalettes.length];
  const base = iso(gx, gy, 0);

  // Bồn đá vuông vức trên vỉa hè
  if (hasPlanter) {
    drawIsoBox(
      ctx,
      gx - 0.38,
      gy - 0.38,
      0.76,
      0.76,
      3.5,
      { top: '#8C6E58', left: theme.curbLeft, right: theme.curbRight },
      { stroke: ARCH_INK, lw: 0.8 }
    );
  }

  // Bóng đổ mềm dưới tán cây
  ctx.beginPath();
  ctx.ellipse(base.x + 5, base.y + 1, 13, 6.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(38, 30, 26, 0.14)';
  ctx.fill();

  if (actualStyle === 'palm') {
    // Cây dừa 2D cho Đại Lộ Biển Đảo (CN4)
    ctx.save();
    ctx.strokeStyle = '#9C734B';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(base.x, base.y - 2);
    ctx.quadraticCurveTo(base.x - 4, base.y - 16, base.x + 2, base.y - 28);
    ctx.stroke();

    const crownX = base.x + 2;
    const crownY = base.y - 28;
    const fronds = [
      [-14, -4, -18, 4],
      [-10, -11, -15, -7],
      [2, -13, 9, -10],
      [13, -7, 18, 1],
      [11, 1, 13, 9]
    ];
    fronds.forEach(([cx, cy, ex, ey], idx) => {
      ctx.beginPath();
      ctx.moveTo(crownX, crownY);
      ctx.quadraticCurveTo(crownX + cx, crownY + cy, crownX + ex, crownY + ey);
      ctx.strokeStyle = idx % 2 === 0 ? pal.mid : pal.top;
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.strokeStyle = ARCH_INK;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    });
    ctx.restore();
    return;
  }

  if (actualStyle === 'shrub') {
    // Bồn bụi hoa tỉa gọn
    const blobs = [
      { dx: -5, dy: -5, r: 6.2, c: pal.dark },
      { dx: 5, dy: -5, r: 6.0, c: pal.mid },
      { dx: 0, dy: -8, r: 6.8, c: pal.top }
    ];
    blobs.forEach((b) => {
      ctx.beginPath();
      ctx.arc(base.x + b.dx, base.y + b.dy, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.c;
      ctx.fill();
      ctx.strokeStyle = ARCH_INK;
      ctx.lineWidth = 0.75;
      ctx.stroke();
    });
    // Hoa nhỏ pastel
    ['#FFB7C5', '#FFE066', '#FFFDF9'].forEach((fc, idx) => {
      ctx.fillStyle = fc;
      ctx.beginPath();
      ctx.arc(base.x - 4 + idx * 4, base.y - 7 - (idx % 2) * 3, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
    return;
  }

  if (actualStyle === 'pine') {
    // Cây thông đô thị 3 tầng nón
    ctx.fillStyle = '#7D5C43';
    ctx.fillRect(base.x - 2, base.y - 9, 4, 8);
    const tiers = [
      { y: -8, w: 12, h: 12, c: pal.dark },
      { y: -15, w: 9.5, h: 11, c: pal.mid },
      { y: -22, w: 6.8, h: 10, c: pal.top }
    ];
    tiers.forEach((t) => {
      drawIsoPoly(
        ctx,
        [
          { x: base.x, y: base.y + t.y - t.h },
          { x: base.x + t.w, y: base.y + t.y },
          { x: base.x - t.w, y: base.y + t.y }
        ],
        t.c,
        ARCH_INK,
        0.85
      );
    });
    return;
  }

  // Mặc định 'round': Cây tán tròn 2D nhiều lớp chồng bóng kiểu Mini Motorways / Cozy Vector
  ctx.fillStyle = '#856046';
  ctx.fillRect(base.x - 2.3, base.y - 12, 4.6, 10);
  ctx.strokeStyle = ARCH_INK;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(base.x - 2.3, base.y - 12, 4.6, 10);

  // Tán dưới (bóng tối)
  ctx.beginPath();
  ctx.arc(base.x + 1.5, base.y - 16, 11.2, 0, Math.PI * 2);
  ctx.fillStyle = pal.dark;
  ctx.fill();
  ctx.strokeStyle = ARCH_INK;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Tán giữa
  ctx.beginPath();
  ctx.arc(base.x - 1, base.y - 19, 10.2, 0, Math.PI * 2);
  ctx.fillStyle = pal.mid;
  ctx.fill();

  // Điểm sáng đỉnh tán
  ctx.beginPath();
  ctx.arc(base.x - 3.2, base.y - 22.5, 6.2, 0, Math.PI * 2);
  ctx.fillStyle = pal.top;
  ctx.fill();
}

// =========================================================================
// 4. NỘI THẤT ĐÔ THỊ 2D VECTOR (CỔNG CHÀO, ĐÀI PHUN, TRẠM BUS, ĐÈN ĐƯỜNG, ĐÈN GIAO THÔNG)
// =========================================================================

// Cổng Chào Siêu Thị 2D hiện đại: khung kính trượt trong suốt + mái vòm + biển tai mèo Mochi + LED Giờ Vàng!
export function drawArchGate2D(ctx, gx, gy, theme, doorOpenAmount = 0, boostActive = false, now = 0) {
  const pCenter = iso(gx, gy, 0);

  // Thảm chào mừng hình dấu chân mèo ngay ngưỡng cửa
  drawIsoRect(ctx, gx - 0.85, gy - 0.35, 1.7, 0.75, '#FAF0E2', '#D4A373', 1);
  ctx.fillStyle = '#E89B6C';
  ctx.beginPath();
  ctx.ellipse(pCenter.x, pCenter.y + 1, 5.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2 Trụ cột kiến trúc 2 bên khung cửa
  drawIsoBox(
    ctx,
    gx - 1.12,
    gy - 0.24,
    0.26,
    0.34,
    24,
    { top: '#FFFDF9', left: '#FFF8F0', right: '#E6DDD0' },
    { stroke: STRONG_INK, lw: 1.0 }
  );
  drawIsoBox(
    ctx,
    gx + 0.86,
    gy - 0.24,
    0.26,
    0.34,
    24,
    { top: '#FFFDF9', left: '#FFF8F0', right: '#E6DDD0' },
    { stroke: STRONG_INK, lw: 1.0 }
  );

  // 2 Cánh cửa kính trượt trong suốt (mở trượt sang 2 bên khi có khách đi qua!)
  const slide = Math.min(0.45, doorOpenAmount * 0.45);
  const drawGlassDoor = (x0, x1) => {
    const pts = [iso(x0, gy - 0.06, 0), iso(x1, gy - 0.06, 0), iso(x1, gy - 0.06, 20), iso(x0, gy - 0.06, 20)];
    drawIsoPoly(ctx, pts, 'rgba(186, 230, 253, 0.48)', '#38BDF8', 1.1);
    // Vệt sáng phản chiếu kính
    const s1 = iso(x0 + 0.14, gy - 0.06, 4);
    const s2 = iso(x0 + 0.34, gy - 0.06, 17);
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y);
    ctx.lineTo(s2.x, s2.y);
    ctx.stroke();
  };
  drawGlassDoor(gx - 0.82 - slide * 0.25, gx - 0.04 - slide);
  drawGlassDoor(gx + 0.04 + slide, gx + 0.82 + slide * 0.25);

  // Mái vòm sọc hiện đại phía trên
  const canopyY0 = gy - 0.42;
  const canopyY1 = gy + 0.52;
  const stripes = 6;
  const sw = 2.36 / stripes;
  for (let i = 0; i < stripes; i++) {
    const sx = gx - 1.18 + i * sw;
    const col = i % 2 === 0 ? theme.gateAccent : theme.gateStripe;
    drawIsoPoly(
      ctx,
      [
        iso(sx, canopyY0, 25),
        iso(sx + sw, canopyY0, 25),
        iso(sx + sw, canopyY1, 21.5),
        iso(sx, canopyY1, 21.5)
      ],
      col,
      STRONG_INK,
      0.9
    );
  }

  // Viền diềm mái phía trước
  drawIsoPoly(
    ctx,
    [
      iso(gx - 1.18, canopyY1, 21.5),
      iso(gx + 1.18, canopyY1, 21.5),
      iso(gx + 1.18, canopyY1, 18.8),
      iso(gx - 1.18, canopyY1, 18.8)
    ],
    '#FFFDF9',
    STRONG_INK,
    1.0
  );

  // Viền đèn LED chạy quanh mái khi bật Giờ Vàng / Kỹ năng Quản lý
  if (boostActive || theme.isNight) {
    const ledA = iso(gx - 1.16, canopyY1, 20.1);
    const ledB = iso(gx + 1.16, canopyY1, 20.1);
    ctx.save();
    ctx.strokeStyle = boostActive ? '#FFE066' : '#F472B6';
    ctx.lineWidth = boostActive ? 2.6 : 1.8;
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -(now / 45);
    ctx.beginPath();
    ctx.moveTo(ledA.x, ledA.y);
    ctx.lineTo(ledB.x, ledB.y);
    ctx.stroke();
    ctx.restore();
  }

  // Biển hộp đèn hình tai mèo Mochi phát sáng dịu trên đỉnh mái vòm!
  const logoPos = iso(gx, gy + 0.08, 30.5);
  ctx.save();
  ctx.translate(logoPos.x, logoPos.y);
  // Quầng sáng dịu
  if (theme.isNight || boostActive) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    glow.addColorStop(0, 'rgba(255, 224, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hình đầu mèo Mochi
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(-9, -11);
  ctx.lineTo(-3, -7);
  ctx.lineTo(3, -7);
  ctx.lineTo(9, -11);
  ctx.lineTo(8, -3);
  ctx.quadraticCurveTo(10, 6, 0, 6);
  ctx.quadraticCurveTo(-10, 6, -8, -3);
  ctx.closePath();
  ctx.fillStyle = '#FFF8E8';
  ctx.fill();
  ctx.strokeStyle = STRONG_INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Mắt & má hồng nhỏ
  ctx.fillStyle = STRONG_INK;
  ctx.beginPath();
  ctx.arc(-3.2, -0.5, 1.1, 0, Math.PI * 2);
  ctx.arc(3.2, -0.5, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FF9B71';
  ctx.beginPath();
  ctx.arc(-5.5, 1.5, 1.1, 0, Math.PI * 2);
  ctx.arc(5.5, 1.5, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Đài Phun Nước Quảng Trường 2D (hồ bát giác 2 tầng + sóng nước gợn & tia nước động!)
export function drawFountain2D(ctx, gx, gy, theme, now = 0) {
  const c = iso(gx, gy, 0);
  const rimCol = theme.isGold ? '#F5C451' : '#EDE6DC';
  const sideCol = theme.isGold ? '#D4A024' : '#C9BFAF';

  // Bóng đổ mềm
  ctx.beginPath();
  ctx.ellipse(c.x + 3, c.y + 3, 24, 12.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(38, 30, 26, 0.14)';
  ctx.fill();

  // Thành hồ tầng dưới
  ctx.beginPath();
  ctx.ellipse(c.x, c.y + 2, 22, 11.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = sideCol;
  ctx.fill();
  ctx.strokeStyle = ARCH_INK;
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // Miệng hồ tầng dưới
  ctx.beginPath();
  ctx.ellipse(c.x, c.y - 2.5, 22, 11.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = rimCol;
  ctx.fill();
  ctx.stroke();

  // Mặt nước xanh ngọc
  ctx.beginPath();
  ctx.ellipse(c.x, c.y - 2.5, 18.2, 9.0, 0, 0, Math.PI * 2);
  ctx.fillStyle = theme.waterTop;
  ctx.fill();

  // Vòng sóng gợn mở rộng liên tục
  const waveT = (now % 1800) / 1800;
  ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - waveT) * 0.72})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(c.x, c.y - 2.5, 5 + waveT * 12, 2.5 + waveT * 6, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Trụ trung tâm & đĩa tầng 2
  ctx.fillStyle = sideCol;
  ctx.fillRect(c.x - 3.5, c.y - 13, 7, 10);
  ctx.beginPath();
  ctx.ellipse(c.x, c.y - 13, 10, 5.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = rimCol;
  ctx.fill();
  ctx.strokeStyle = ARCH_INK;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(c.x, c.y - 13.5, 7.8, 3.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = theme.waterDeep;
  ctx.fill();

  // Tia nước nhảy động nhẹ 2 bên vòi phun!
  const jetH = 8.5 + Math.sin(now / 190) * 1.8;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.moveTo(c.x, c.y - 14);
    ctx.quadraticCurveTo(c.x + dir * 6, c.y - 14 - jetH, c.x + dir * 11, c.y - 3.5);
    ctx.stroke();
  });
  // Giọt bọt trắng trên đỉnh
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(c.x, c.y - 15 - jetH * 0.55, 2.0, 0, Math.PI * 2);
  ctx.fill();
}

// Trạm Xe Bus 2D: mái kính xanh nhạt nghiêng + ghế gỗ + bảng tuyến xe + cột biển báo tròn
export function drawBusStop2D(ctx, gx, gy, theme) {
  // Bóng nền nhẹ
  drawIsoRect(ctx, gx - 1.1, gy - 0.35, 2.2, 0.75, 'rgba(38,30,26,0.12)');

  // 2 Trụ khung sắt sau + tấm vách bảng tuyến xe
  drawIsoBox(ctx, gx - 0.95, gy - 0.32, 0.12, 0.12, 20, { top: '#64748B', left: '#475569', right: '#334155' });
  drawIsoBox(ctx, gx + 0.82, gy - 0.32, 0.12, 0.12, 20, { top: '#64748B', left: '#475569', right: '#334155' });
  // Tấm kính chắn gió phía sau có bản đồ tuyến xe
  drawIsoPoly(
    ctx,
    [iso(gx - 0.85, gy - 0.25, 3), iso(gx + 0.82, gy - 0.25, 3), iso(gx + 0.82, gy - 0.25, 18), iso(gx - 0.85, gy - 0.25, 18)],
    'rgba(186, 230, 253, 0.52)',
    ARCH_INK,
    0.85
  );
  // Bảng lộ trình xe buýt bên trong
  drawIsoPoly(
    ctx,
    [iso(gx - 0.55, gy - 0.23, 7), iso(gx + 0.15, gy - 0.23, 7), iso(gx + 0.15, gy - 0.23, 14.5), iso(gx - 0.55, gy - 0.23, 14.5)],
    '#FFFDF9',
    ARCH_INK,
    0.75
  );

  // Ghế chờ bằng gỗ
  drawIsoBox(
    ctx,
    gx - 0.7,
    gy - 0.12,
    1.35,
    0.26,
    5.5,
    { top: '#D4A373', left: '#B88454', right: '#9C6B40' },
    { stroke: ARCH_INK, lw: 0.75 }
  );

  // Mái kính xanh nhạt nghiêng hiện đại
  drawIsoPoly(
    ctx,
    [
      iso(gx - 1.1, gy - 0.42, 21.5),
      iso(gx + 1.08, gy - 0.42, 21.5),
      iso(gx + 1.08, gy + 0.35, 19.2),
      iso(gx - 1.1, gy + 0.35, 19.2)
    ],
    'rgba(125, 211, 252, 0.72)',
    '#0284C7',
    1.1
  );

  // Cột biển báo xe buýt tròn bên cạnh
  const poleBase = iso(gx + 1.25, gy + 0.12, 0);
  const poleTop = iso(gx + 1.25, gy + 0.12, 22);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(poleBase.x, poleBase.y);
  ctx.lineTo(poleTop.x, poleTop.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(poleTop.x, poleTop.y, 5.2, 0, Math.PI * 2);
  ctx.fillStyle = '#0284C7';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 6px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('B', poleTop.x, poleTop.y + 0.4);
}

// Đèn Đường Cổ Điển & Ghế Gỗ Công Viên 2D
export function drawStreetLamp2D(ctx, gx, gy, theme, withBench = true) {
  if (withBench) {
    drawIsoBox(
      ctx,
      gx - 0.42,
      gy - 0.12,
      0.84,
      0.28,
      5,
      { top: '#D4A373', left: '#B5835A', right: '#966640' },
      { stroke: ARCH_INK, lw: 0.75, shadow: true }
    );
    // Tựa lưng ghế gỗ
    drawIsoBox(
      ctx,
      gx - 0.42,
      gy - 0.14,
      0.84,
      0.08,
      9.5,
      { top: '#C49263', left: '#A8774E', right: '#8C5F3B' },
      { stroke: ARCH_INK, lw: 0.65 }
    );
  }

  const lx = gx + (withBench ? 0.56 : 0);
  const base = iso(lx, gy, 0);
  const top = iso(lx, gy, 24);

  // Quầng sáng vàng ấm tỏa ra ban đêm (Chi nhánh 5 Đêm Tokyo)
  if (theme.isNight) {
    const rad = ctx.createRadialGradient(top.x, top.y, 2, top.x, top.y + 8, 36);
    rad.addColorStop(0, 'rgba(255, 224, 120, 0.58)');
    rad.addColorStop(1, 'rgba(255, 224, 120, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(top.x, top.y + 8, 36, 0, Math.PI * 2);
    ctx.fill();
  }

  // Đế trụ đèn + thân cột mảnh
  ctx.beginPath();
  ctx.ellipse(base.x, base.y, 3.2, 1.7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3B3430';
  ctx.fill();
  ctx.strokeStyle = '#4A423D';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(top.x, top.y);
  ctx.stroke();

  // Chụp đèn cổ điển
  ctx.beginPath();
  ctx.arc(top.x, top.y - 1.5, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = theme.isNight ? '#FEF08A' : '#FFFDF2';
  ctx.fill();
  ctx.strokeStyle = '#3B3430';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(top.x - 4.5, top.y - 3.5);
  ctx.lineTo(top.x, top.y - 7);
  ctx.lineTo(top.x + 4.5, top.y - 3.5);
  ctx.closePath();
  ctx.fillStyle = '#3B3430';
  ctx.fill();
}

// Trụ Đèn Giao Thông 2D (đổi màu xanh/vàng/đỏ động ở vòng lặp rAF)
export function drawTrafficLight2D(ctx, gx, gy, now = 0, phaseOffset = 0) {
  const base = iso(gx, gy, 0);
  const top = iso(gx, gy, 24);
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(top.x, top.y);
  ctx.stroke();

  // Hộp đèn 3 bóng
  ctx.fillStyle = '#1F2937';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.roundRect(top.x - 3.4, top.y - 11, 6.8, 13.5, 2.2);
  ctx.fill();
  ctx.stroke();

  const cycle = ((now / 1000 + phaseOffset) % 12);
  const state = cycle < 5.5 ? 'green' : cycle < 7 ? 'yellow' : 'red';
  const lights = [
    { dy: -8.2, on: state === 'red', col: '#EF4444' },
    { dy: -4.2, on: state === 'yellow', col: '#FACC15' },
    { dy: -0.2, on: state === 'green', col: '#22C55E' }
  ];
  lights.forEach((l) => {
    ctx.beginPath();
    ctx.arc(top.x, top.y + l.dy, 1.55, 0, Math.PI * 2);
    ctx.fillStyle = l.on ? l.col : '#374151';
    ctx.fill();
  });
}

// Chi tiết nhỏ tạo hồn thành phố: Trụ cứu hỏa, Thùng rác phân loại, Giá để xe đạp, Bốt điện thoại
function drawUrbanMicroProps(ctx, theme) {
  const L = ISO_LAYOUT;

  // 1. Trụ cứu hỏa đỏ nhỏ ở góc đường
  const hydrants = [
    { gx: -9.85, gy: 17.35 },
    { gx: 19.65, gy: 17.35 }
  ];
  hydrants.forEach((h) => {
    const p = iso(h.gx, h.gy, 0);
    ctx.fillStyle = '#E11D48';
    ctx.strokeStyle = ARCH_INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.roundRect(p.x - 2.6, p.y - 7.5, 5.2, 7.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y - 8, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FB7185';
    ctx.fill();
    ctx.stroke();
  });

  // 2. Thùng rác phân loại 3 màu mini cạnh cổng mặt tiền
  const bins = [
    { gx: 2.35, gy: 11.05, col: '#22C55E' },
    { gx: 2.62, gy: 11.05, col: '#3B82F6' },
    { gx: 2.89, gy: 11.05, col: '#F59E0B' }
  ];
  bins.forEach((b) => {
    drawIsoBox(ctx, b.gx, b.gy, 0.22, 0.22, 5.5, { top: b.col, left: '#E2E8F0', right: '#CBD5E1' }, { stroke: ARCH_INK, lw: 0.65 });
  });

  // 3. Giá để xe đạp gọn gàng gần cổng siêu thị bên phải (gx: 7.4..8.6, gy: 11.1)
  drawIsoRect(ctx, 7.4, 10.95, 1.35, 0.45, '#E2E8F0', '#94A3B8', 0.8);
  for (let i = 0; i < 4; i++) {
    const bp = iso(7.58 + i * 0.32, 11.18, 0);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(bp.x, bp.y - 2.5, 3.2, Math.PI, 0);
    ctx.stroke();
  }

  // 4. Bảng quảng cáo đường phố nhỏ bên vỉa hè đối diện
  const kiosks = [
    { gx: 1.5, gy: 21.15 },
    { gx: 9.2, gy: 21.15 }
  ];
  kiosks.forEach((k) => {
    drawIsoBox(
      ctx,
      k.gx,
      k.gy,
      0.7,
      0.18,
      12,
      { top: '#475569', left: theme.isNight ? '#F472B6' : '#FFFDF9', right: '#334155' },
      { stroke: ARCH_INK, lw: 0.8, shadow: true }
    );
  });

  // 5. Miệng cống thoát nước sát lề đại lộ
  for (let gx = -9; gx <= 19; gx += 4.5) {
    drawIsoRect(ctx, gx, L.road.minY + 0.08, 0.42, 0.22, '#334155', '#1E293B', 0.6);
  }
}

// =========================================================================
// 5. DANH SÁCH QUY HOẠCH CÔNG TRÌNH THÀNH PHỐ (KHÔNG CHỒNG ĐÈ KHU 1/2/3!)
// =========================================================================
const CITY_BUILDINGS = [
  // A. PHÍA SAU LƯNG SIÊU THỊ (gy: -10.5..-4.8 — phía sau đường sau lưng gy: -4.2..-2.0)
  { gx: -9.4, gy: -9.6, gw: 3.4, gh: 3.0, floors: 3, style: 'apartment', paletteIdx: 0, roofDetail: 'ac' },
  { gx: -5.4, gy: -9.8, gw: 3.8, gh: 3.2, floors: 4, style: 'office', paletteIdx: 1, roofDetail: 'garden' },
  { gx: -0.9, gy: -9.4, gw: 3.2, gh: 2.8, floors: 3, style: 'apartment', paletteIdx: 2, roofDetail: 'tank' },
  { gx: 3.0, gy: -10.2, gw: 4.2, gh: 3.6, floors: 4, style: 'office', paletteIdx: 1, roofDetail: 'ac' },
  { gx: 8.0, gy: -9.6, gw: 3.5, gh: 3.0, floors: 3, style: 'apartment', paletteIdx: 3, roofDetail: 'garden' },
  { gx: 12.2, gy: -9.8, gw: 3.8, gh: 3.2, floors: 4, style: 'office', paletteIdx: 0, roofDetail: 'ac' },
  { gx: 16.6, gy: -9.4, gw: 3.2, gh: 2.8, floors: 3, style: 'apartment', paletteIdx: 2, roofDetail: 'tank' },

  // B. CỤM ĐÔ THỊ NGOÀI ĐƯỜNG NHÁNH TRÁI (gx: -20.5..-13.2)
  { gx: -18.2, gy: -8.6, gw: 3.6, gh: 3.0, floors: 3, style: 'apartment', paletteIdx: 1, roofDetail: 'ac' },
  { gx: -17.6, gy: -1.4, gw: 3.4, gh: 3.4, floors: 3, style: 'shophouse', paletteIdx: 0, roofDetail: 'garden' },
  { gx: -17.6, gy: 3.0, gw: 3.4, gh: 3.4, floors: 2, style: 'shophouse', paletteIdx: 2, roofDetail: 'ac' },
  { gx: -17.8, gy: 7.4, gw: 3.6, gh: 3.4, floors: 3, style: 'office', paletteIdx: 1, roofDetail: 'tank' },
  { gx: -17.6, gy: 12.2, gw: 3.4, gh: 3.6, floors: 2, style: 'shophouse', paletteIdx: 3, roofDetail: 'ac' },

  // C. CỤM ĐÔ THỊ NGOÀI ĐƯỜNG NHÁNH PHẢI (gx: 23.4..30.0)
  { gx: 23.6, gy: -8.6, gw: 3.6, gh: 3.2, floors: 4, style: 'office', paletteIdx: 1, roofDetail: 'ac' },
  { gx: 23.6, gy: -1.2, gw: 3.4, gh: 3.4, floors: 3, style: 'apartment', paletteIdx: 0, roofDetail: 'garden' },
  { gx: 23.6, gy: 3.2, gw: 3.6, gh: 3.4, floors: 4, style: 'office', paletteIdx: 2, roofDetail: 'ac' },
  { gx: 23.6, gy: 7.6, gw: 3.4, gh: 3.4, floors: 3, style: 'shophouse', paletteIdx: 3, roofDetail: 'tank' },
  { gx: 23.6, gy: 12.2, gw: 3.6, gh: 3.6, floors: 2, style: 'shophouse', paletteIdx: 0, roofDetail: 'garden' },

  // D. BÊN KIA ĐẠI LỘ MẶT TIỀN (gy: 22.6..26.0 — 2 tầng gọn để không che khuất xe trên đại lộ!)
  { gx: -17.6, gy: 22.8, gw: 3.6, gh: 3.0, floors: 2, style: 'shophouse', paletteIdx: 2, roofDetail: 'ac' },
  { gx: -9.4, gy: 22.8, gw: 3.4, gh: 2.8, floors: 2, style: 'shophouse', paletteIdx: 0, roofDetail: 'ac' },
  { gx: -5.4, gy: 22.8, gw: 3.2, gh: 2.8, floors: 2, style: 'shophouse', paletteIdx: 1, roofDetail: 'garden' },
  { gx: -1.6, gy: 22.8, gw: 3.2, gh: 2.8, floors: 2, style: 'shophouse', paletteIdx: 3, roofDetail: 'ac' },
  // (Giữa gx: 2.2..8.2 là Công Viên Bỏ Túi — Pocket Park có đường sỏi + ghế gỗ + cây xanh!)
  { gx: 8.8, gy: 22.8, gw: 3.2, gh: 2.8, floors: 2, style: 'shophouse', paletteIdx: 2, roofDetail: 'garden' },
  { gx: 12.6, gy: 22.8, gw: 3.4, gh: 2.8, floors: 2, style: 'shophouse', paletteIdx: 0, roofDetail: 'ac' },
  { gx: 16.5, gy: 22.8, gw: 3.1, gh: 2.8, floors: 2, style: 'shophouse', paletteIdx: 1, roofDetail: 'tank' },
  { gx: 23.6, gy: 22.8, gw: 3.6, gh: 3.0, floors: 2, style: 'shophouse', paletteIdx: 3, roofDetail: 'ac' }
];

// Cây xanh đô thị bao quanh công viên & vỉa hè ngoài (nướng sẵn vào OffscreenCanvas)
const CITY_OUTER_TREES = [
  // Công viên bỏ túi bên kia đại lộ (gx: 2.4..8.0, gy: 22.5..26.2)
  { gx: 3.0, gy: 23.2, style: 'round', idx: 0 },
  { gx: 7.4, gy: 23.2, style: 'pine', idx: 1 },
  { gx: 5.2, gy: 25.4, style: 'round', idx: 2 },
  { gx: 3.4, gy: 25.2, style: 'shrub', idx: 0 },
  { gx: 7.0, gy: 25.2, style: 'shrub', idx: 1 },
  // Hàng cây dọc vỉa hè đối diện đại lộ
  { gx: -10.0, gy: 21.3, style: 'round', idx: 0 },
  { gx: -3.2, gy: 21.3, style: 'pine', idx: 1 },
  { gx: 12.2, gy: 21.3, style: 'round', idx: 2 },
  { gx: 19.6, gy: 21.3, style: 'pine', idx: 0 },
  // Hàng cây dọc vỉa hè sau lưng & công viên phía sau
  { gx: -8.2, gy: -4.8, style: 'round', idx: 1 },
  { gx: -1.8, gy: -4.8, style: 'pine', idx: 0 },
  { gx: 5.0, gy: -4.8, style: 'round', idx: 2 },
  { gx: 11.4, gy: -4.8, style: 'pine', idx: 1 },
  { gx: 17.8, gy: -4.8, style: 'round', idx: 0 },
  // Hàng cây dọc 2 đường nhánh trái/phải
  { gx: -13.4, gy: 1.5, style: 'round', idx: 0 },
  { gx: -13.4, gy: 10.6, style: 'pine', idx: 1 },
  { gx: -13.4, gy: 16.4, style: 'round', idx: 2 },
  { gx: 23.0, gy: 1.5, style: 'pine', idx: 1 },
  { gx: 23.0, gy: 10.6, style: 'round', idx: 0 },
  { gx: 23.0, gy: 16.4, style: 'round', idx: 2 }
];

// Vị trí 4 trụ đèn giao thông tại 2 ngã tư góc khuôn viên
export const TRAFFIC_LIGHT_POSITIONS = [
  { gx: -10.0, gy: 17.45, phaseOffset: 0 },
  { gx: -12.9, gy: 20.85, phaseOffset: 6 },
  { gx: 20.0, gy: 17.45, phaseOffset: 2 },
  { gx: 22.9, gy: 20.85, phaseOffset: 8 }
];

// =========================================================================
// 6. DỰNG TOÀN BỘ NỀN TĨNH THÀNH PHỐ & SIÊU THỊ VÀO OFFSCREEN CANVAS (0 FPS!)
// =========================================================================
export function drawStaticCityAndSupermarket(ctx, state, drawPillLabel) {
  const bIdx = state.branchIndex || 0;
  const branch = BRANCHES[bIdx] || BRANCHES[0];
  const theme = getCityTheme(bIdx);
  const unlockedSlots = state.parking?.slots || 4;
  const L = ISO_LAYOUT;

  // 1. NỀN THẢM CỎ / ĐẤT ĐÔ THỊ PHỦ KÍN MỌI GÓC PAN/ZOOM 0.55x
  drawIsoRect(ctx, -26, -16, 66, 52, theme.grass);

  // Ô mảng cỏ công viên nhẹ quanh các khu đất lân cận
  for (let gx = -22; gx <= 34; gx += 4.5) {
    for (let gy = -14; gy <= 32; gy += 4.5) {
      if (gx > -11 && gx < 21 && gy > -2 && gy < 22) continue;
      drawIsoRect(ctx, gx, gy, 2.4, 2.4, theme.grassAlt);
    }
  }

  // 2. HỆ THỐNG ĐƯỜNG XÁ Ô PHỐ (ĐẠI LỘ MẶT TIỀN + 2 ĐƯỜNG NHÁNH GÓC + ĐƯỜNG SAU LƯNG)
  // 2a. Vỉa hè toàn ô phố lân cận
  drawIsoRect(ctx, -24, -14, 60, 44, theme.sidewalk);
  // Mảng cỏ công viên xen kẽ phía sau & 2 cánh ngoài
  drawIsoRect(ctx, -10.0, -13.0, 30.0, 8.6, theme.grass);
  drawIsoRect(ctx, -23.0, -13.0, 10.2, 41.0, theme.grass);
  drawIsoRect(ctx, 22.8, -13.0, 11.0, 41.0, theme.grass);
  drawIsoRect(ctx, -10.0, 22.0, 30.0, 9.0, theme.grass);

  // Vỉa hè bao quanh khối siêu thị (lô góc giữa 2 đường nhánh gx: -10.2..20.2, gy: -2.0..17.75)
  drawIsoRect(ctx, -10.2, -2.0, 30.4, 19.75, theme.sidewalk, theme.curbRight, 1.3);

  // Đường ron gạch nhẹ trên vỉa hè mặt tiền
  ctx.strokeStyle = theme.sidewalkGrid;
  ctx.lineWidth = 0.75;
  for (let gx = -10; gx <= 20; gx += 1) {
    const a = iso(gx, L.sidewalk.minY);
    const b = iso(gx, L.sidewalk.maxY);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // 2b. Đường nhánh sau lưng siêu thị (gy: -4.2..-2.0)
  drawIsoRect(ctx, -25, -4.2, 62, 2.2, theme.road, theme.roadEdge, 1.3);
  for (let rx = -22; rx < 34; rx += 2.2) {
    if ((rx > -13 && rx < -9.5) || (rx > 19.5 && rx < 23.2)) continue;
    drawIsoRect(ctx, rx, -3.15, 1.0, 0.12, '#FFFDF9');
  }

  // 2c. 2 Đường nhánh vuông góc Trái (gx: -12.6..-10.2) & Phải (gx: 20.2..22.6) -> Lô góc ngã tư!
  drawIsoRect(ctx, -12.6, -15, 2.4, 46, theme.road, theme.roadEdge, 1.3);
  drawIsoRect(ctx, 20.2, -15, 2.4, 46, theme.road, theme.roadEdge, 1.3);
  for (let ry = -13; ry < 29; ry += 2.1) {
    if ((ry > -4.8 && ry < -1.5) || (ry > 17.2 && ry < 21.2)) continue;
    drawIsoRect(ctx, -11.46, ry, 0.12, 0.95, '#FFFDF9');
    drawIsoRect(ctx, 21.34, ry, 0.12, 0.95, '#FFFDF9');
  }

  // 2d. Đại Lộ 2 Chiều Mặt Tiền (gy: 17.75..20.6)
  drawIsoRect(ctx, -25, L.road.minY, 62, L.road.maxY - L.road.minY, theme.road, theme.roadEdge, 1.6);
  // Vỉa hè đối diện bên kia đại lộ (gy: 20.6..22.2)
  drawIsoRect(ctx, -25, L.road.maxY, 62, 1.6, theme.sidewalk, theme.curbRight, 1.3);

  // Dải phân cách tim đường màu vàng kép/đứt khúc
  for (let rx = -23; rx < 34; rx += 2.0) {
    if ((rx > -13.2 && rx < -9.6) || (rx > 3.6 && rx < 6.2) || (rx > 19.6 && rx < 23.2)) continue;
    drawIsoRect(ctx, rx, L.road.centerLineY - 0.05, 1.05, 0.08, theme.laneYellow);
    drawIsoRect(ctx, rx, L.road.centerLineY + 0.09, 1.05, 0.08, theme.laneYellow);
  }

  // Vạch dừng chờ đèn đỏ & Vạch sang đường Zebra tại 2 ngã tư lớn (trái & phải)
  const drawIntersectionCrosswalks = (ixMin, ixMax) => {
    // Zebra dọc 2 bên ngã tư trên đại lộ
    for (let z = 0; z < 5; z++) {
      drawIsoRect(ctx, ixMin - 0.85, L.road.minY + 0.25 + z * 0.5, 0.65, 0.24, '#FFFFFF');
      drawIsoRect(ctx, ixMax + 0.2, L.road.minY + 0.25 + z * 0.5, 0.65, 0.24, '#FFFFFF');
    }
    // Zebra ngang 2 đầu đường nhánh
    for (let z = 0; z < 4; z++) {
      drawIsoRect(ctx, ixMin + 0.22 + z * 0.52, L.road.minY - 0.72, 0.24, 0.56, '#FFFFFF');
      drawIsoRect(ctx, ixMin + 0.22 + z * 0.52, L.road.maxY + 0.16, 0.24, 0.56, '#FFFFFF');
    }
    // Vạch dừng chờ đèn
    drawIsoRect(ctx, ixMin - 1.15, L.road.minY + 0.12, 0.14, 1.25, '#FFFFFF');
    drawIsoRect(ctx, ixMax + 1.02, L.road.centerLineY + 0.22, 0.14, 1.25, '#FFFFFF');
  };
  drawIntersectionCrosswalks(-12.6, -10.2);
  drawIntersectionCrosswalks(20.2, 22.6);

  // Mũi tên chỉ hướng làn đường trên Đại lộ
  const drawLaneArrow = (gx, gy, dir) => {
    const p1 = iso(gx - dir * 0.38, gy);
    const p2 = iso(gx + dir * 0.35, gy);
    const pL = iso(gx + dir * 0.12, gy - 0.18);
    const pR = iso(gx + dir * 0.12, gy + 0.18);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.moveTo(pL.x, pL.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(pR.x, pR.y);
    ctx.stroke();
  };
  [-6.5, 1.8, 12.2].forEach((ax) => drawLaneArrow(ax, L.road.laneRightY, 1));
  [-2.5, 8.8, 16.5].forEach((ax) => drawLaneArrow(ax, L.road.laneLeftY, -1));

  // Viền đá bó vỉa 2 tông màu đỏ-trắng tại góc ngã tư
  for (let i = 0; i < 4; i++) {
    const col = i % 2 === 0 ? '#EF4444' : '#FFFFFF';
    drawIsoRect(ctx, -10.2 + i * 0.32, L.road.minY - 0.14, 0.32, 0.14, col);
    drawIsoRect(ctx, 18.92 + i * 0.32, L.road.minY - 0.14, 0.32, 0.14, col);
  }

  // Làn rẽ tách biệt từ đường nhựa vào Bãi Xe Trái, Bãi Xe Phải & Vịnh Xe Tải
  drawIsoRect(ctx, 1.0, L.road.minY - 0.3, 1.6, 0.45, theme.apron);
  drawIsoRect(ctx, 7.4, L.road.minY - 0.3, 1.6, 0.45, theme.apron);
  drawIsoRect(ctx, -5.2, L.road.minY - 0.3, 1.8, 0.45, '#CBD5E1');

  // 3. QUẢNG TRƯỜNG TRÒN ĐÀI PHUN NƯỚC (Góc phải vỉa hè mặt tiền; CN6 Hoàng Kim có đài phun nước đôi!)
  const drawFountainPlazaPad = (fx, fy) => {
    const fCenter = iso(fx, fy);
    const fRadX = L.fountain.plazaRadius * TILE_W * 1.15;
    const fRadY = L.fountain.plazaRadius * TILE_H * 1.15;
    ctx.beginPath();
    ctx.ellipse(fCenter.x, fCenter.y, fRadX, fRadY, 0, 0, Math.PI * 2);
    ctx.fillStyle = theme.isNight ? '#4F4478' : theme.isGold ? '#FFF8DF' : '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = theme.isNight ? '#F472B6' : theme.isGold ? '#E5B437' : '#C9B9A6';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  };
  drawFountainPlazaPad(L.fountain.gx, L.fountain.gy);
  if (theme.isGold) {
    drawFountainPlazaPad(-2.4, L.fountain.gy);
  }

  // 4. BÃI ĐỖ XE 2 CÁNH TRÁI & PHẢI (40 Ô KHỚP 100% PARKING_SLOTS!)
  const lw = L.parking.leftWing;
  const rw = L.parking.rightWing;
  drawIsoRect(ctx, lw.minX, lw.minY, lw.maxX - lw.minX, lw.maxY - lw.minY, theme.apron, '#94A3B8', 1.4);
  drawIsoRect(ctx, rw.minX, rw.minY, rw.maxX - rw.minX, rw.maxY - rw.minY, theme.apron, '#94A3B8', 1.4);

  const halfW = L.parking.slotW * 0.5;
  const halfH = L.parking.slotH * 0.5;
  for (let i = 0; i < PARKING_SLOTS.length; i++) {
    const sp = PARKING_SLOTS[i];
    const isUnlocked = i < unlockedSlots;
    drawIsoRect(
      ctx,
      sp.gx - halfW,
      sp.gy - halfH,
      L.parking.slotW,
      L.parking.slotH,
      isUnlocked ? (theme.isNight ? '#433B66' : '#EFF4F8') : theme.isNight ? '#2E284A' : '#CBD5E1',
      isUnlocked ? '#FFFFFF' : '#94A3B8',
      isUnlocked ? 1.4 : 0.85
    );
  }

  // Lối đi bộ trung tâm + Vạch sang đường Zebra 100% NGOÀI TRỜI!
  const cw = L.centralWalkway;
  drawIsoRect(ctx, cw.minX, cw.minY, cw.maxX - cw.minX, cw.maxY - cw.minY, theme.parkPath, theme.curbRight, 1.2);
  for (let z = 0; z < 5; z++) {
    drawIsoRect(ctx, 4.18 + z * 0.35, 12.88, 0.19, 0.62, '#FFFFFF');
  }
  for (let z = 0; z < 6; z++) {
    drawIsoRect(ctx, 4.12 + z * 0.31, L.road.minY + 0.32, 0.17, 2.2, '#FFFFFF');
  }

  // Hàng cột chắn xe (Bollards) dọc mép đường nhựa bãi xe (chừa lối rẽ!)
  for (let bx = lw.minX + 0.25; bx <= lw.maxX - 0.25; bx += 0.95) {
    if (bx >= 0.85 && bx <= 2.75) continue;
    drawIsoBox(ctx, bx, L.road.minY - 0.2, 0.14, 0.14, 5.5, { top: '#FFE066', left: '#E87A4D', right: '#C96134' });
  }
  for (let bx = rw.minX + 0.25; bx <= rw.maxX - 0.25; bx += 0.95) {
    if (bx >= 7.25 && bx <= 9.15) continue;
    drawIsoBox(ctx, bx, L.road.minY - 0.2, 0.14, 0.14, 5.5, { top: '#FFE066', left: '#E87A4D', right: '#C96134' });
  }

  // Mái che Năng Lượng Mặt Trời từ 24 ô
  if (unlockedSlots >= 24) {
    drawIsoPoly(
      ctx,
      [iso(lw.minX + 0.2, lw.minY + 0.2, 22), iso(lw.maxX - 0.2, lw.minY + 0.2, 22), iso(lw.maxX - 0.2, lw.maxY - 0.2, 22), iso(lw.minX + 0.2, lw.maxY - 0.2, 22)],
      'rgba(46, 134, 193, 0.26)',
      '#2E86C1',
      1.4
    );
    if (unlockedSlots >= 32) {
      drawIsoPoly(
        ctx,
        [iso(rw.minX + 0.2, rw.minY + 0.2, 22), iso(rw.maxX - 0.2, rw.minY + 0.2, 22), iso(rw.maxX - 0.2, rw.maxY - 0.2, 22), iso(rw.minX + 0.2, rw.maxY - 0.2, 22)],
        'rgba(46, 134, 193, 0.26)',
        '#2E86C1',
        1.4
      );
    }
  }

  // 5. VỊNH ĐỖ XE TẢI GIAO HÀNG & SÂN ĐÁP DRONE (CÁNH TRÁI)
  const db = L.deliveryBay;
  drawIsoRect(ctx, db.minX, db.minY, db.maxX - db.minX, db.maxY - db.minY, '#D9E1EC', '#94A3B8', 1.4);
  drawIsoRect(ctx, db.vanGx - 0.9, db.vanGy - 1.1, 1.8, 2.2, '#E5ECF4', '#F59E0B', 1.5);
  drawIsoRect(ctx, db.dronePadGx - 0.55, db.dronePadGy - 0.55, 1.1, 1.1, '#FFF8F0', '#E87A4D', 1.5);
  const padPos = iso(db.dronePadGx, db.dronePadGy);
  drawPillLabel(ctx, padPos.x, padPos.y, 'DRONE', '#FFE082', STRONG_INK, STRONG_INK, 7.2);

  // 6. VỊNH ĐỖ XE BUS KẺ VẠCH VÀNG SÁT VỈA HÈ PHẢI (CHI NHÁNH 2+)
  if (bIdx >= 1) {
    const bs = L.busStop;
    drawIsoRect(
      ctx,
      bs.bayMinX,
      bs.bayMinY,
      bs.bayMaxX - bs.bayMinX,
      bs.bayMaxY - bs.bayMinY,
      theme.isNight ? '#343054' : '#DCE7F3',
      '#FBBF24',
      1.8
    );
    // Vạch zic-zac vàng đặc trưng trạm xe buýt
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const zx = bs.bayMinX + 0.25 + i * 0.65;
      const zy = i % 2 === 0 ? bs.bayMinY + 0.3 : bs.bayMaxY - 0.3;
      const zp = iso(zx, zy);
      if (i === 0) ctx.moveTo(zp.x, zp.y);
      else ctx.lineTo(zp.x, zp.y);
    }
    ctx.stroke();
    // Vạch sang đường ngoài trời nối trạm bus sang vỉa hè
    for (let z = 0; z < 4; z++) {
      drawIsoRect(ctx, bs.bayMinX - 0.6, bs.bayMinY + 0.25 + z * 0.34, 0.45, 0.18, '#FFFFFF');
    }
  }

  // 7. CÔNG VIÊN BỎ TÚI BÊN KIA ĐẠI LỘ (hoặc BÃI BIỂN ĐẠI DƯƠNG Ở CHI NHÁNH 4!)
  if (theme.isBeach) {
    // Bờ cát vàng mịn + lối gỗ boardwalk + biển xanh ngọc ở rìa dưới!
    drawIsoRect(ctx, -25, 22.0, 62, 3.0, '#F7E5B7', '#E8D090', 1.2);
    drawIsoRect(ctx, -25, 22.0, 62, 0.65, '#D4A373', '#B5835A', 1.0); // Cầu gỗ boardwalk
    drawIsoRect(ctx, -25, 25.0, 62, 11.0, '#38BDF8', '#7DD3FC', 2.0);
    drawIsoRect(ctx, -25, 24.85, 62, 0.45, 'rgba(255,255,255,0.72)');
    // Ô dù bãi biển nhỏ xinh trên cát
    [-4.5, 2.5, 11.5].forEach((ux, idx) => {
      const up = iso(ux, 23.6, 6);
      ctx.beginPath();
      ctx.arc(up.x, up.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = idx % 2 === 0 ? '#FF9B71' : '#FFE066';
      ctx.fill();
      ctx.strokeStyle = ARCH_INK;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    });
  } else {
    // Công viên bỏ túi đối diện cổng siêu thị (gx: 2.2..8.2, gy: 22.2..26.5)
    drawIsoRect(ctx, 2.2, 22.3, 6.0, 4.2, theme.grassAlt, 'rgba(59,52,48,0.18)', 1);
    drawIsoRect(ctx, 4.5, 22.2, 1.4, 4.3, theme.parkPath);
    drawIsoRect(ctx, 2.2, 24.0, 6.0, 1.0, theme.parkPath);
    // 2 ghế gỗ công viên
    drawIsoBox(ctx, 3.3, 23.65, 0.75, 0.25, 4.5, { top: '#D4A373', left: '#B5835A', right: '#966640' });
    drawIsoBox(ctx, 6.2, 23.65, 0.75, 0.25, 4.5, { top: '#D4A373', left: '#B5835A', right: '#966640' });
  }

  // 8. NỘI THẤT SIÊU THỊ (3 KHU + SẢNH THANH TOÁN BÊN TRONG TƯỜNG MẶT TIỀN gy <= 10.6)
  const hallMinX = state.zones?.zone2 ? L.zones.zone2.minX : L.zones.zone1.minX;
  const hallMaxX = state.zones?.zone3 ? L.zones.zone3.maxX : L.zones.zone1.maxX;

  drawIsoRect(ctx, hallMinX, L.hall.minY, hallMaxX - hallMinX, L.hall.maxY - L.hall.minY, '#FFFDF9', STRONG_INK, 1.8);
  const z1 = L.zones.zone1;
  drawIsoRect(ctx, z1.minX, z1.minY, z1.maxX - z1.minX, z1.maxY - z1.minY, '#FFFDF9', STRONG_INK, 1.8);

  // Lưới gạch lát sàn nhẹ bên trong siêu thị
  ctx.strokeStyle = 'rgba(74,53,37,0.045)';
  ctx.lineWidth = 0.9;
  for (let gx = 1; gx < 10; gx++) {
    const a = iso(gx, 0);
    const b = iso(gx, L.hall.maxY);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  drawIsoRect(ctx, 4.15, 0.4, 1.7, 10.1, 'rgba(255,224,130,0.16)');
  drawIsoRect(ctx, hallMinX + 0.4, L.aisles.concourseY - 0.45, hallMaxX - hallMinX - 0.8, 0.9, 'rgba(255,224,130,0.14)');

  // Tường hậu & tường bên Khu 1
  drawIsoBox(ctx, z1.minX, -0.28, z1.maxX - z1.minX, 0.28, 36, { top: branch.roofColor, left: '#E2F1FA', right: '#C7E3F5' }, { stroke: STRONG_INK, lw: 1.2 });
  if (!state.zones?.zone2) {
    drawIsoBox(ctx, z1.minX - 0.28, 0, 0.28, L.hall.maxY, 36, { top: branch.roofColor, left: '#D4EAF7', right: '#B9DCF2' }, { stroke: STRONG_INK, lw: 1.2 });
  }
  if (!state.zones?.zone3) {
    drawIsoBox(ctx, z1.maxX, 0, 0.28, L.hall.maxY, 24, { top: branch.roofColor, left: '#D4EAF7', right: '#B9DCF2' }, { stroke: STRONG_INK, lw: 1.2 });
  }

  // Khu 2 Cánh Trái
  const z2 = L.zones.zone2;
  if (state.zones?.zone2) {
    drawIsoRect(ctx, z2.minX, z2.minY, z2.maxX - z2.minX, z2.maxY - z2.minY, '#FFF7F9', STRONG_INK, 1.8);
    drawIsoBox(ctx, z2.minX, -0.28, z2.maxX - z2.minX, 0.28, 36, { top: '#FFB7C5', left: '#FCE8F0', right: '#F7D4E2' }, { stroke: STRONG_INK, lw: 1.2 });
    drawIsoBox(ctx, z2.minX - 0.28, 0, 0.28, L.hall.maxY, 36, { top: '#FFB7C5', left: '#FCE8F0', right: '#F7D4E2' }, { stroke: STRONG_INK, lw: 1.2 });
    const z2Sign = iso(-4.5, -0.1, 44);
    drawPillLabel(ctx, z2Sign.x, z2Sign.y, 'KHU 2 • ĐỜI SỐNG & GIẢI TRÍ', '#FFB7C5', STRONG_INK, STRONG_INK, 8.8);
  } else {
    drawIsoRect(ctx, z2.minX + 0.3, 0.2, z2.maxX - z2.minX - 0.7, 6.8, 'rgba(255,247,249,0.55)', '#FF9B71', 1.8);
  }

  // Khu 3 Cánh Phải
  const z3 = L.zones.zone3;
  if (state.zones?.zone3) {
    drawIsoRect(ctx, z3.minX, z3.minY, z3.maxX - z3.minX, z3.maxY - z3.minY, '#FBF7FF', STRONG_INK, 1.8);
    drawIsoBox(ctx, z3.minX, -0.28, z3.maxX - z3.minX, 0.28, 36, { top: '#C792EA', left: '#F3E5FD', right: '#E4CCFA' }, { stroke: STRONG_INK, lw: 1.2 });
    drawIsoBox(ctx, z3.maxX, 0, 0.28, L.hall.maxY, 24, { top: '#C792EA', left: '#F3E5FD', right: '#E4CCFA' }, { stroke: STRONG_INK, lw: 1.2 });
    const z3Sign = iso(14.5, -0.1, 44);
    drawPillLabel(ctx, z3Sign.x, z3Sign.y, 'KHU 3 • THƯƠNG MẠI CAO CẤP', '#C792EA', '#FFFDF9', STRONG_INK, 8.8);
  } else {
    drawIsoRect(ctx, z3.minX + 0.4, 0.2, z3.maxX - z3.minX - 0.7, 6.8, 'rgba(251,247,255,0.55)', '#C792EA', 1.8);
  }

  // Biển hiệu MOCHI MART trên mái sau
  const signPos = iso(L.centerX, -0.1, 46);
  drawPillLabel(
    ctx,
    signPos.x,
    signPos.y,
    `MOCHI MART • ${branch.name.toUpperCase()}`,
    branch.roofColor,
    '#FFFDF9',
    STRONG_INK,
    9.5
  );

  // 9. NỘI THẤT ĐÔ THỊ NHỎ (Trụ cứu hỏa, Thùng rác phân loại, Giá xe đạp, Bảng tin, Cống)
  drawUrbanMicroProps(ctx, theme);

  // 10. VẼ TOÀN BỘ NHÀ PHỐ & CÂY XANH NGOẠI VI ĐÃ Y-SORTING CHÍNH XÁC VÀO OFFSCREEN CANVAS!
  const staticCityItems = [];
  CITY_BUILDINGS.forEach((b) => {
    // Ở Chi nhánh 4 (Biển Đảo), bỏ dãy nhà bên kia đại lộ để lộ trọn bờ cát & biển xanh!
    if (theme.isBeach && b.gy >= 22) return;
    staticCityItems.push({ kind: 'building', depth: b.gx + b.gw * 0.5 + b.gy + b.gh * 0.5, obj: b });
  });
  CITY_OUTER_TREES.forEach((t) => {
    if (theme.isBeach && t.gy >= 22.5) return;
    staticCityItems.push({ kind: 'tree', depth: t.gx + t.gy, obj: t });
  });

  // Thêm hàng dừa ven bờ biển cho Chi nhánh 4
  if (theme.isBeach) {
    [-8, -2, 4, 10, 16, 22].forEach((px, idx) => {
      staticCityItems.push({ kind: 'tree', depth: px + 22.8, obj: { gx: px, gy: 22.8, style: 'palm', idx } });
    });
  }

  staticCityItems.sort((a, b) => a.depth - b.depth);
  staticCityItems.forEach((item) => {
    if (item.kind === 'building') {
      drawIsoBuilding(ctx, item.obj, theme);
    } else {
      drawIsoTree2D(ctx, item.obj.gx, item.obj.gy, item.obj.style, theme, item.obj.idx, item.obj.gy < 22);
    }
  });
}

// =========================================================================
// 7. NHỊP SỐNG THÀNH PHỐ ĐỘNG SIÊU NHẸ (AMBIENT TRAFFIC, STROLLERS, WAVES)
// =========================================================================
const AMBIENT_CAR_COLORS = [
  { top: '#F87171', left: '#EF4444', right: '#DC2626' },
  { top: '#60A5FA', left: '#3B82F6', right: '#2563EB' },
  { top: '#FBBF24', left: '#F59E0B', right: '#D97706' },
  { top: '#34D399', left: '#10B981', right: '#059669' },
  { top: '#C084FC', left: '#A855F7', right: '#9333EA' }
];

export function createAmbientCityState() {
  return {
    cars: [
      { gx: -18, gy: ISO_LAYOUT.road.laneRightY, vx: 3.1, vy: 0, colorIdx: 0 },
      { gx: 26, gy: ISO_LAYOUT.road.laneLeftY, vx: -3.4, vy: 0, colorIdx: 1 },
      { gx: 6, gy: ISO_LAYOUT.road.laneLeftY, vx: -2.8, vy: 0, colorIdx: 2 },
      { gx: -11.9, gy: -10, vx: 0, vy: 2.5, colorIdx: 3 },
      { gx: 21.9, gy: 24, vx: 0, vy: -2.7, colorIdx: 4 }
    ],
    strollers: [
      { gx: -6, gy: 21.35, vx: 0.65, color: '#FF9B71', phase: 0 },
      { gx: 8.5, gy: 21.2, vx: -0.58, color: '#67B7E8', phase: 2.1 },
      { gx: 15.0, gy: 21.4, vx: -0.62, color: '#FFB7C5', phase: 4.0 }
    ]
  };
}

export function stepAmbientCity(ambient, dt) {
  if (!ambient) return;
  ambient.cars.forEach((c) => {
    c.gx += c.vx * dt;
    c.gy += c.vy * dt;
    if (c.vx > 0 && c.gx > 30) c.gx = -22;
    if (c.vx < 0 && c.gx < -22) c.gx = 30;
    if (c.vy > 0 && c.gy > 28) c.gy = -13;
    if (c.vy < 0 && c.gy < -13) c.gy = 28;
  });
  ambient.strollers.forEach((s) => {
    s.gx += s.vx * dt;
    s.phase += dt * 5.2;
    if (s.vx > 0 && s.gx > 20) s.gx = -10;
    if (s.vx < 0 && s.gx < -10) s.gx = 20;
  });
}

// Vẽ xe mini 2D Vector Isometric chạy ngoài đại lộ
export function drawAmbientCar2D(ctx, car, theme) {
  const pal = AMBIENT_CAR_COLORS[car.colorIdx % AMBIENT_CAR_COLORS.length];
  const alongX = Math.abs(car.vx) >= Math.abs(car.vy);
  const w = alongX ? 0.96 : 0.56;
  const h = alongX ? 0.56 : 0.96;

  // Đèn pha dịu ở Chi nhánh 5 Đêm Tokyo
  if (theme.isNight) {
    const dirX = Math.sign(car.vx);
    const dirY = Math.sign(car.vy);
    const hl = iso(car.gx + dirX * 0.72, car.gy + dirY * 0.72, 3);
    ctx.beginPath();
    ctx.arc(hl.x, hl.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.36)';
    ctx.fill();
  }

  // Thân xe + cabin kính 2D gọn sắc nét
  drawIsoBox(ctx, car.gx - w * 0.5, car.gy - h * 0.5, w, h, 5.5, pal, { stroke: ARCH_INK, lw: 0.75, shadow: true });
  const cw = w * 0.56;
  const ch = h * 0.76;
  const b1 = iso(car.gx - cw * 0.5, car.gy - ch * 0.5, 5.5);
  const b2 = iso(car.gx + cw * 0.5, car.gy - ch * 0.5, 5.5);
  const b3 = iso(car.gx + cw * 0.5, car.gy + ch * 0.5, 5.5);
  const b4 = iso(car.gx - cw * 0.5, car.gy + ch * 0.5, 5.5);
  const t1 = iso(car.gx - cw * 0.45, car.gy - ch * 0.45, 9.5);
  const t2 = iso(car.gx + cw * 0.45, car.gy - ch * 0.45, 9.5);
  const t3 = iso(car.gx + cw * 0.45, car.gy + ch * 0.45, 9.5);
  const t4 = iso(car.gx - cw * 0.45, car.gy + ch * 0.45, 9.5);
  drawIsoPoly(ctx, [b4, b3, t3, t4], '#BAE6FD', ARCH_INK, 0.65);
  drawIsoPoly(ctx, [b2, b3, t3, t2], '#7DD3FC', ARCH_INK, 0.65);
  drawIsoPoly(ctx, [t1, t2, t3, t4], pal.top, ARCH_INK, 0.65);
}

// Vẽ cư dân chibi nhỏ đi dạo bên vỉa hè đối diện
export function drawAmbientStroller2D(ctx, s) {
  const p = iso(s.gx, s.gy, 0);
  const hop = Math.abs(Math.sin(s.phase || 0)) * 1.6;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 0.5, 3.6, 1.7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(38,30,26,0.18)';
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(p.x - 2.6, p.y - 7.5 - hop, 5.2, 6.8, 2.4);
  ctx.fillStyle = s.color;
  ctx.fill();
  ctx.strokeStyle = ARCH_INK;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(p.x, p.y - 10 - hop, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = '#FFE4C4';
  ctx.fill();
  ctx.stroke();
}

// Sóng nước biển vỗ nhẹ bờ cát ở Chi nhánh 4 (Đại Lộ Biển Đảo)
export function drawBeachWavesDynamic(ctx, now) {
  const offset = Math.sin(now / 900) * 0.25;
  drawIsoRect(ctx, -25, 24.9 + offset, 62, 0.3, 'rgba(255, 255, 255, 0.62)');
  drawIsoRect(ctx, -25, 26.2 - offset * 0.8, 62, 0.22, 'rgba(255, 255, 255, 0.35)');
}
