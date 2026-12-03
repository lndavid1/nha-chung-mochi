import React, { useEffect, useRef } from 'react';
import availableAssets from '../../../data/availableAssets.json';
import {
  ZONES,
  DEPARTMENTS,
  BRANCHES,
  getDeptStarInfo,
  getDeptVisualTier,
  getDeptSingleLevelCost,
  getZoneLicenseCost,
  formatMoney
} from './tycoonConfig';
import {
  getParkingSlotCoord,
  getCheckoutLaneCoord,
  getSelfCheckoutCoord,
  stepSimulation
} from './tycoonEngine';

const TILE_W = 34;
const TILE_H = 17;
const INK = '#4A3525';

function iso(gx, gy, gz = 0) {
  return {
    x: (gx - gy) * TILE_W,
    y: (gx + gy) * TILE_H - gz
  };
}

function invIso(wx, wy) {
  const gx = (wx / TILE_W + wy / TILE_H) * 0.5;
  const gy = (wy / TILE_H - wx / TILE_W) * 0.5;
  return { gx, gy };
}

function drawAnchoredSprite(ctx, img, anchorX, anchorY, targetW) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const aspect = img.naturalHeight / img.naturalWidth;
  const drawW = targetW;
  const drawH = targetW * aspect;
  ctx.drawImage(img, anchorX - drawW / 2, anchorY - drawH, drawW, drawH);
  return true;
}

function drawIsoPoly(ctx, pts, fill, stroke = null, lineWidth = 1.5) {
  ctx.beginPath();
  pts.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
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

function drawIsoRect(ctx, gx, gy, gw, gh, fill, stroke = null, lw = 1.3) {
  const p1 = iso(gx, gy);
  const p2 = iso(gx + gw, gy);
  const p3 = iso(gx + gw, gy + gh);
  const p4 = iso(gx, gy + gh);
  drawIsoPoly(ctx, [p1, p2, p3, p4], fill, stroke, lw);
}

function drawIsoBox(ctx, gx, gy, gw, gh, height, topCol, leftCol, rightCol, stroke = INK) {
  const b1 = iso(gx, gy, 0);
  const b2 = iso(gx + gw, gy, 0);
  const b3 = iso(gx + gw, gy + gh, 0);
  const b4 = iso(gx, gy + gh, 0);
  const t1 = iso(gx, gy, height);
  const t2 = iso(gx + gw, gy, height);
  const t3 = iso(gx + gw, gy + gh, height);
  const t4 = iso(gx, gy + gh, height);

  drawIsoPoly(ctx, [b4, b3, t3, t4], leftCol, stroke, 1.4);
  drawIsoPoly(ctx, [b2, b3, t3, t2], rightCol, stroke, 1.4);
  drawIsoPoly(ctx, [t1, t2, t3, t4], topCol, stroke, 1.4);
}

function drawPillLabel(ctx, x, y, text, bg = '#FFFDF9', fg = INK, border = INK, fontSize = 9.5) {
  ctx.font = `900 ${fontSize}px Nunito, sans-serif`;
  const w = ctx.measureText(text).width + 13;
  const h = fontSize + 8;
  const rx = x - w / 2;
  const ry = y - h / 2;

  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
}

export default function IsometricCanvas({
  worldRef,
  stateRef,
  isCoopShift,
  isVipBoost,
  activeBuffs = {},
  zoom = 0.84,
  jumpTarget = null, // { gx, gy, token }
  selectedTarget = null,
  onSelectTarget,
  onCustomerServed,
  onPassiveCash,
  onVipArrive,
  onTapDeliveryVan,
  onTapVipCar,
  onTapTrash,
  onTapThief,
  onTapDrone,
  onThiefAppear,
  onThiefCaught,
  onDroneArrive,
  onInspectorStart,
  onInspectorPass,
  onInspectorFail,
  onCleanlinessChange
}) {
  const canvasRef = useRef(null);
  const spritesRef = useRef({});
  const camRef = useRef({
    x: 45,
    y: -145,
    targetX: null,
    targetY: null,
    vx: 0,
    vy: 0,
    zoom,
    dragging: false,
    movedDist: 0,
    lastX: 0,
    lastY: 0,
    pinchDist: 0
  });

  useEffect(() => {
    camRef.current.zoom = zoom;
  }, [zoom]);

  // Lướt mượt camera khi bấm Thanh Nhảy Nhanh (Quick Jump Bar)
  useEffect(() => {
    if (!jumpTarget) return;
    const p = iso(jumpTarget.gx, jumpTarget.gy);
    camRef.current.targetX = -p.x;
    camRef.current.targetY = -p.y;
    camRef.current.vx = 0;
    camRef.current.vy = 0;
  }, [jumpTarget?.token]);

  // Preload sprite Blender/3D Clay .webp trong public/assets/supermarket/
  useEffect(() => {
    const list = availableAssets?.supermarket || [];
    if (!Array.isArray(list) || list.length === 0) return;
    const base = import.meta.env.BASE_URL || './';
    const normBase = base.endsWith('/') ? base : `${base}/`;
    const cache = spritesRef.current;

    list.forEach((assetId) => {
      if (cache[assetId]) return;
      const img = new Image();
      img.src = `${normBase}assets/supermarket/${assetId}.webp`;
      cache[assetId] = img;
    });
  }, []);

  const propsRef = useRef({});
  propsRef.current = {
    isCoopShift,
    isVipBoost,
    activeBuffs,
    selectedTarget,
    onSelectTarget,
    onCustomerServed,
    onPassiveCash,
    onVipArrive,
    onTapDeliveryVan,
    onTapVipCar,
    onTapTrash,
    onTapThief,
    onTapDrone,
    onThiefAppear,
    onThiefCaught,
    onDroneArrive,
    onInspectorStart,
    onInspectorPass,
    onInspectorFail,
    onCleanlinessChange
  };

  // Hit-test chính xác mọi công trình & đối tượng tương tác (Drone, Trộm, Rác, VIP, 12 Gian hàng, 3 Khu, Thu ngân, Bãi xe)
  const handleTapAtScreen = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const cam = camRef.current;
    const wx = (sx - rect.width / 2) / cam.zoom - cam.x;
    const wy = (sy - rect.height / 2) / cam.zoom - cam.y;
    const { gx, gy } = invIso(wx, wy);

    const p = propsRef.current;
    const world = worldRef.current;
    const state = stateRef.current;

    // 1. Drone Giao Nhanh trên bầu trời (ưu tiên cao nhất)
    if (world.drone) {
      const dp = iso(world.drone.gx, world.drone.gy, 68);
      if (Math.hypot(wx - dp.x, wy - dp.y) <= 44) {
        if (p.onTapDrone) p.onTapDrone();
        return;
      }
    }

    // 2. Kẻ Trộm Vặt đang chạy (ưu tiên bắt quả tang)
    if (world.thief && Math.hypot(gx - world.thief.gx, gy - world.thief.gy) <= 1.25) {
      if (p.onTapThief) p.onTapThief();
      return;
    }

    // 3. Rác trên sàn (chạm dọn sạch nhận thưởng)
    for (const tr of world.trashes) {
      if (Math.hypot(gx - tr.gx, gy - tr.gy) <= 0.9) {
        if (p.onTapTrash) p.onTapTrash(tr.id);
        return;
      }
    }

    // 4. Xe Limousine VIP
    if (world.vipActive && Math.hypot(gx - 5.2, gy - 15.1) < 1.55) {
      if (p.onTapVipCar) p.onTapVipCar();
      return;
    }

    // 5. Khu Kho & Xe Tải Giao Hàng (góc trái mặt tiền)
    if (gx >= -4.8 && gx <= -0.8 && gy >= 10.0 && gy <= 14.2) {
      if (world.deliveryProgress >= 1 && p.onTapDeliveryVan) {
        p.onTapDeliveryVan();
      } else if (p.onSelectTarget) {
        p.onSelectTarget({ type: 'delivery' });
      }
      return;
    }

    // 6. Khu 2 chưa mở (Cánh Trái: gx -8.6..0, gy 0..6.6)
    if (!state.zones?.zone2 && gx >= -8.8 && gx < 0 && gy >= -0.2 && gy <= 6.8) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'zone', id: 'zone2' });
      return;
    }

    // 7. Khu 3 chưa mở (Cánh Phải: gx 10..18.6, gy 0..6.6)
    if (!state.zones?.zone3 && gx > 10 && gx <= 18.8 && gy >= -0.2 && gy <= 6.8) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'zone', id: 'zone3' });
      return;
    }

    // 8. 12 Gian hàng bên trong 3 Khu đã mở
    for (const dept of DEPARTMENTS) {
      if (!state.zones?.[dept.zone]) continue;
      if (Math.abs(gx - dept.gx) <= 1.65 && Math.abs(gy - dept.gy) <= 1.35) {
        if (p.onSelectTarget) p.onSelectTarget({ type: 'department', id: dept.id });
        return;
      }
    }

    // 9. Sảnh Thanh Toán (10 Làn Thu Ngân + 4 Trạm Tự Thanh Toán)
    if (gx >= -1.0 && gx <= 15.2 && gy >= 6.8 && gy <= 9.2) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'checkout' });
      return;
    }

    // 10. Bãi Đỗ Xe 40 ô (2 cánh trái/phải)
    if (gx >= -0.3 && gx <= 11.4 && gy >= 9.9 && gy <= 14.9) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'parking' });
      return;
    }

    if (p.onSelectTarget) p.onSelectTarget(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = stateRef.current;
      const world = worldRef.current;
      const cam = camRef.current;
      const p = propsRef.current;

      // Bước mô phỏng
      stepSimulation(world, state, dt, {
        isCoopShift: p.isCoopShift,
        isVipBoost: p.isVipBoost,
        activeBuffs: p.activeBuffs,
        onCustomerServed: p.onCustomerServed,
        onPassiveCash: p.onPassiveCash,
        onVipArrive: p.onVipArrive,
        onThiefAppear: p.onThiefAppear,
        onThiefCaught: p.onThiefCaught,
        onDroneArrive: p.onDroneArrive,
        onInspectorStart: p.onInspectorStart,
        onInspectorPass: p.onInspectorPass,
        onInspectorFail: p.onInspectorFail,
        onCleanlinessChange: p.onCleanlinessChange
      });

      // Chuyển động Camera (Quick Jump mượt hoặc quán tính kéo Pan)
      if (cam.targetX !== null && cam.targetY !== null && !cam.dragging) {
        const lerp = Math.min(1, dt * 8.5);
        cam.x += (cam.targetX - cam.x) * lerp;
        cam.y += (cam.targetY - cam.y) * lerp;
        if (Math.hypot(cam.targetX - cam.x, cam.targetY - cam.y) < 1.5) {
          cam.x = cam.targetX;
          cam.y = cam.targetY;
          cam.targetX = null;
          cam.targetY = null;
        }
      } else if (!cam.dragging) {
        cam.x += cam.vx * dt;
        cam.y += cam.vy * dt;
        cam.vx *= Math.pow(0.08, dt);
        cam.vy *= Math.pow(0.08, dt);
      }

      // Giới hạn khung bản đồ 3 khu vực rộng rãi
      cam.x = Math.max(-560, Math.min(580, cam.x));
      cam.y = Math.max(-460, Math.min(140, cam.y));

      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      ctx.clearRect(0, 0, W, H);

      const branch = BRANCHES[state.branchIndex || 0] || BRANCHES[0];

      // Nền trời / mặt đất theo 6 Chi Nhánh Thế Giới
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, branch.bgTop);
      skyGrad.addColorStop(1, branch.bgBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Hàm Viewport Culling — bỏ qua vẽ đối tượng nằm ngoài màn hình để khóa cứng 60fps iOS
      const isVisible = (wx, wy, margin = 120) => {
        const sx = (wx + cam.x) * cam.zoom + W / 2;
        const sy = (wy + cam.y) * cam.zoom + H / 2;
        return sx >= -margin && sx <= W + margin && sy >= -margin && sy <= H + margin;
      };

      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(cam.x, cam.y);

      const sel = p.selectedTarget;

      // =====================================================================
      // 1. ĐƯỜNG NHỰA CHÍNH, BÃI ĐỖ XE 40 Ô, KHU KHO & TRẠM XE BUS DU LỊCH
      // =====================================================================
      drawIsoRect(ctx, -8.5, 15.0, 29.0, 2.3, branch.roadColor, '#374151', 1.4);
      for (let rx = -7.5; rx < 19.5; rx += 1.8) {
        const mp = iso(rx, 16.15);
        if (isVisible(mp.x, mp.y, 80)) {
          drawIsoRect(ctx, rx, 16.08, 0.85, 0.14, '#FFFDF9');
        }
      }

      // Sân Bãi Đỗ Xe 2 Cánh Trái & Phải
      drawIsoRect(ctx, -0.2, 10.0, 11.4, 4.9, branch.apronColor, '#94A3B8', 1.8);
      if (sel?.type === 'parking') {
        drawIsoRect(ctx, -0.2, 10.0, 11.4, 4.9, 'rgba(255,224,130,0.28)', '#FF9B71', 3);
      }

      // Vẽ 40 ô đỗ xe (có Viewport Culling)
      const unlockedSlots = state.parking?.slots || 4;
      for (let i = 0; i < 40; i++) {
        const sp = getParkingSlotCoord(i);
        const sc = iso(sp.gx, sp.gy);
        if (!isVisible(sc.x, sc.y, 70)) continue;
        const isUnlocked = i < unlockedSlots;
        drawIsoRect(
          ctx,
          sp.gx - 0.36,
          sp.gy - 0.42,
          0.72,
          0.84,
          isUnlocked ? '#F1F5F9' : '#CBD5E1',
          isUnlocked ? '#FFFFFF' : '#94A3B8',
          isUnlocked ? 1.6 : 0.9
        );
      }

      // Mái che Năng Lượng Mặt Trời cho Bãi Đỗ Xe khi đạt >= 24 ô!
      if (unlockedSlots >= 24) {
        const roofCenter = iso(5.5, 12.2, 26);
        if (isVisible(roofCenter.x, roofCenter.y, 260)) {
          drawIsoPoly(
            ctx,
            [iso(0.2, 10.2, 22), iso(4.8, 10.2, 22), iso(4.8, 14.4, 22), iso(0.2, 14.4, 22)],
            'rgba(46, 134, 193, 0.35)',
            '#2E86C1',
            1.6
          );
          if (unlockedSlots >= 32) {
            drawIsoPoly(
              ctx,
              [iso(6.4, 10.2, 22), iso(11.0, 10.2, 22), iso(11.0, 14.4, 22), iso(6.4, 14.4, 22)],
              'rgba(46, 134, 193, 0.35)',
              '#2E86C1',
              1.6
            );
          }
        }
      }

      // Khu Kho, Bãi Xe Tải & Sân Đáp Drone (Góc trái mặt tiền)
      drawIsoRect(ctx, -4.6, 10.1, 3.8, 3.9, '#E2E8F0', '#94A3B8', 1.6);
      if (sel?.type === 'delivery') {
        drawIsoRect(ctx, -4.6, 10.1, 3.8, 3.9, 'rgba(255,224,130,0.32)', '#FF9B71', 3);
      }
      // Ký hiệu H sân đáp Drone
      const padPos = iso(-3.8, 13.0);
      if (isVisible(padPos.x, padPos.y, 90)) {
        drawIsoRect(ctx, -4.3, 12.5, 1.0, 1.0, '#FFF8F0', '#E87A4D', 1.6);
        drawPillLabel(ctx, padPos.x, padPos.y, 'DRONE', '#FFE082', INK, INK, 7.5);
      }

      // Trạm Xe Bus Du Lịch (Mở khóa từ Chi nhánh 2+)
      if ((state.branchIndex || 0) >= 1) {
        const bsPos = iso(13.2, 12.4);
        if (isVisible(bsPos.x, bsPos.y, 160)) {
          drawIsoRect(ctx, 11.8, 10.6, 3.2, 3.4, '#E0F2FE', '#38BDF8', 1.6);
          drawIsoBox(ctx, 12.2, 10.8, 2.2, 0.6, 20, '#38BDF8', '#E0F2FE', '#BAE6FD', INK);
          const lbl = iso(13.3, 11.1, 28);
          drawPillLabel(ctx, lbl.x, lbl.y, 'TRẠM XE BUS VIP', '#38BDF8', '#FFFDF9', INK, 8.5);
        }
      }

      // Đài Phun Nước Vàng cho Chi nhánh 6 (Đế Chế Toàn Cầu)
      if ((state.branchIndex || 0) >= 5) {
        const fp = iso(5.5, 12.2);
        if (isVisible(fp.x, fp.y, 100)) {
          ctx.beginPath();
          ctx.ellipse(fp.x, fp.y, 20, 10, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#7DD3FC';
          ctx.fill();
          ctx.strokeStyle = '#E5A93B';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      // =====================================================================
      // 2. MẶT BẰNG 3 KHU VỰC SIÊU THỊ & SẢNH THANH TOÁN
      // =====================================================================
      // Sảnh thanh toán chung (gy: 6.6..9.5)
      const hallMinX = state.zones?.zone2 ? -8.6 : -0.6;
      const hallMaxX = state.zones?.zone3 ? 18.6 : 15.2;
      drawIsoRect(ctx, hallMinX, 6.6, hallMaxX - hallMinX, 2.9, '#FFFDF9', INK, 2);

      // KHU 1 (Trung tâm: gx 0..10, gy 0..6.6)
      drawIsoRect(ctx, 0, 0, 10.0, 6.6, '#FFFDF9', INK, 2.1);
      drawIsoBox(ctx, 0, -0.28, 10.0, 0.28, 38, branch.roofColor, '#E2F1FA', '#C7E3F5', INK);
      if (!state.zones?.zone2) {
        drawIsoBox(ctx, -0.28, 0, 0.28, 6.6, 38, branch.roofColor, '#D4EAF7', '#B9DCF2', INK);
      }

      // KHU 2 (Cánh Trái: gx -8.6..0, gy 0..6.6)
      const z2Center = iso(-4.3, 3.3);
      if (isVisible(z2Center.x, z2Center.y, 320)) {
        if (state.zones?.zone2) {
          drawIsoRect(ctx, -8.6, 0, 8.6, 6.6, '#FFF7F9', INK, 2.1);
          drawIsoBox(ctx, -8.6, -0.28, 8.6, 0.28, 38, '#FFB7C5', '#FCE8F0', '#F7D4E2', INK);
          drawIsoBox(ctx, -8.88, 0, 0.28, 6.6, 38, '#FFB7C5', '#FCE8F0', '#F7D4E2', INK);
          const z2Sign = iso(-4.3, -0.1, 46);
          drawPillLabel(ctx, z2Sign.x, z2Sign.y, 'KHU 2 • ĐỜI SỐNG & GIẢI TRÍ', '#FFB7C5', INK, INK, 9);
        } else {
          drawIsoRect(ctx, -8.4, 0.2, 8.0, 6.2, 'rgba(255,247,249,0.55)', '#FF9B71', 2.2);
          const z2Def = ZONES[1];
          const z2Cost = getZoneLicenseCost(z2Def, state);
          drawPillLabel(ctx, z2Center.x, z2Center.y - 10, 'MỞ RỘNG KHU 2 (CÁNH TRÁI)', '#FFB7C5', INK, INK, 9.5);
          drawPillLabel(ctx, z2Center.x, z2Center.y + 10, `Giấy phép $${formatMoney(z2Cost)} • ★${z2Def.reqStars}`, '#FFE082', INK, INK, 9);
        }
      }

      // KHU 3 (Cánh Phải: gx 10..18.6, gy 0..6.6)
      const z3Center = iso(14.3, 3.3);
      if (isVisible(z3Center.x, z3Center.y, 320)) {
        if (state.zones?.zone3) {
          drawIsoRect(ctx, 10.0, 0, 8.6, 6.6, '#FBF7FF', INK, 2.1);
          drawIsoBox(ctx, 10.0, -0.28, 8.6, 0.28, 38, '#C792EA', '#F3E5FD', '#E4CCFA', INK);
          const z3Sign = iso(14.3, -0.1, 46);
          drawPillLabel(ctx, z3Sign.x, z3Sign.y, 'KHU 3 • THƯƠNG MẠI CAO CẤP', '#C792EA', '#FFFDF9', INK, 9);
        } else {
          drawIsoRect(ctx, 10.4, 0.2, 8.0, 6.2, 'rgba(251,247,255,0.55)', '#C792EA', 2.2);
          const z3Def = ZONES[2];
          const z3Cost = getZoneLicenseCost(z3Def, state);
          drawPillLabel(ctx, z3Center.x, z3Center.y - 10, 'MỞ RỘNG KHU 3 (CÁNH PHẢI)', '#C792EA', '#FFFDF9', INK, 9.5);
          drawPillLabel(ctx, z3Center.x, z3Center.y + 10, `Giấy phép $${formatMoney(z3Cost)} • ★${z3Def.reqStars}`, '#FFE082', INK, INK, 9);
        }
      }

      // Biển hiệu MOCHI MART trung tâm
      const signPos = iso(5.0, -0.1, 48);
      if (isVisible(signPos.x, signPos.y, 180)) {
        drawPillLabel(
          ctx,
          signPos.x,
          signPos.y,
          `MOCHI MART • ${branch.name.toUpperCase()}`,
          branch.roofColor,
          '#FFFDF9',
          INK,
          10
        );
      }

      // =====================================================================
      // 3. 12 GIAN HÀNG ISOMETRIC (HỖ TRỢ SPRITE .WEBP + 5 BẬC TIẾN HÓA)
      // =====================================================================
      DEPARTMENTS.forEach((dept) => {
        if (!state.zones?.[dept.zone]) return;
        const centerPt = iso(dept.gx, dept.gy);
        if (!isVisible(centerPt.x, centerPt.y, 160)) return;

        const ds = state.departments[dept.id] || { level: 0, staff: 1 };
        const isSelected = sel?.type === 'department' && sel.id === dept.id;
        const { stars } = getDeptStarInfo(ds.level);
        const tier = getDeptVisualTier(ds.level);
        const mgr = state.managers?.[dept.id];

        // Nền gian hàng (Bậc 5 Hoàng Kim có viền vàng rực rỡ!)
        const borderCol = isSelected
          ? '#FF9B71'
          : tier >= 5
          ? '#F5C451'
          : 'rgba(74,53,37,0.24)';
        drawIsoRect(
          ctx,
          dept.gx - 1.45,
          dept.gy - 1.05,
          2.9,
          2.1,
          ds.level > 0 ? (tier >= 5 ? '#FFF9DF' : dept.accent) : '#EFECE6',
          borderCol,
          isSelected || tier >= 5 ? 3 : 1.3
        );

        if (ds.level <= 0) {
          drawIsoBox(ctx, dept.gx - 0.95, dept.gy - 0.5, 1.9, 1.0, 12, '#FFE066', '#E8A838', '#C98A28', INK);
          const lbl = iso(dept.gx, dept.gy, 26);
          const cost = getDeptSingleLevelCost(dept, 0, state.branchIndex || 0, p.activeBuffs?.zone2DiscountActive);
          drawPillLabel(ctx, lbl.x, lbl.y - 8, dept.shortName, '#FFFDF9', INK, INK, 9);
          drawPillLabel(ctx, lbl.x, lbl.y + 10, `Mở $${formatMoney(cost)}`, '#88C9A1', INK, INK, 9);
        } else {
          // Bậc 2+: Đèn treo / Đế ốp gạch
          if (tier >= 2) {
            drawIsoRect(ctx, dept.gx - 1.25, dept.gy - 0.85, 2.5, 1.7, 'rgba(255,255,255,0.45)', dept.color, 1.2);
          }

          const spriteImg = dept.spriteKey ? spritesRef.current[dept.spriteKey] : null;
          const anchor = iso(dept.gx, dept.gy + 0.45, 0);
          const drewSprite = drawAnchoredSprite(ctx, spriteImg, anchor.x, anchor.y, tier >= 3 ? 124 : 116);

          if (!drewSprite) {
            // Khối Isometric 2.5D sắc nét cho các quầy mới (cafe, petshop, bookstore, toystore, fashion, jewelry)
            const baseH = tier >= 3 ? 22 : 17;
            drawIsoBox(ctx, dept.gx - 1.0, dept.gy - 0.55, 2.0, 0.95, baseH, dept.color, '#E6BD8E', '#C9986B', INK);
            if (tier >= 2) {
              drawIsoBox(ctx, dept.gx - 0.9, dept.gy - 0.85, 1.8, 0.28, 30, '#FFFDF9', dept.color, dept.color, INK);
            }
            if (tier >= 3) {
              // Kệ đôi 2 tầng đầy hàng
              drawIsoBox(ctx, dept.gx - 0.55, dept.gy + 0.42, 1.1, 0.35, 14, '#FFE082', dept.color, dept.color, INK);
            }
          }

          // Bậc 4+: Biển hiệu phát sáng trên cao
          if (tier >= 4) {
            const glowPt = iso(dept.gx, dept.gy - 0.5, 44);
            ctx.beginPath();
            ctx.arc(glowPt.x, glowPt.y, 12, 0, Math.PI * 2);
            ctx.fillStyle = tier >= 5 ? 'rgba(245,196,81,0.38)' : 'rgba(255,224,130,0.32)';
            ctx.fill();
          }

          // Bậc 5 Hoàng Kim: lấp lánh ánh vàng
          if (tier >= 5) {
            const spk = iso(dept.gx + Math.sin(now / 380) * 0.6, dept.gy - 0.3, 36 + Math.cos(now / 300) * 4);
            ctx.fillStyle = '#F5C451';
            ctx.beginPath();
            ctx.arc(spk.x, spk.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Nhân viên (hiển thị tối đa 6 chấm đầu nhân viên gọn gàng)
          const staffVis = Math.min(6, ds.staff || 1);
          for (let st = 0; st < staffVis; st++) {
            const sx = dept.gx - 0.85 + st * 0.34;
            const sy = dept.gy - 0.8;
            const sp = iso(sx, sy, 10);
            ctx.beginPath();
            ctx.arc(sp.x, sp.y - 5, 3.8, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFDF9';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(sp.x, sp.y + 1, 4.6, Math.PI, 0);
            ctx.fillStyle = dept.color;
            ctx.fill();
            ctx.stroke();
          }

          // Nhãn tên + cấp độ + sao + huy hiệu Quản Lý (nếu đã tuyển)
          const lbl = iso(dept.gx, dept.gy - 0.65, tier >= 4 ? 46 : 36);
          const starStr = stars > 0 ? ` ★${stars}` : '';
          const mgrStr = mgr?.hired ? ' 👑' : '';
          drawPillLabel(
            ctx,
            lbl.x,
            lbl.y,
            `${dept.shortName} Lv.${ds.level}${starStr}${mgrStr}`,
            tier >= 5 ? '#FFE066' : '#FFFDF9',
            INK,
            tier >= 5 ? '#B7791F' : INK,
            8.5
          );
        }
      });

      // =====================================================================
      // 4. SẢNH THANH TOÁN: 10 LÀN THU NGÂN + 4 MÁY TỰ THANH TOÁN
      // =====================================================================
      if (sel?.type === 'checkout') {
        drawIsoRect(ctx, -0.7, 7.0, 15.8, 1.5, 'rgba(255,224,130,0.32)', '#FF9B71', 3);
      }

      const lanes = state.checkout?.lanes || 1;
      const checkoutImg = spritesRef.current.checkout_counter || null;
      for (let l = 0; l < 10; l++) {
        const lp = getCheckoutLaneCoord(l);
        const sc = iso(lp.gx, lp.gy);
        if (!isVisible(sc.x, sc.y, 90)) continue;
        if (l < lanes) {
          const cAnchor = iso(lp.gx, lp.gy + 0.32, 0);
          const drewCheckout = drawAnchoredSprite(ctx, checkoutImg, cAnchor.x, cAnchor.y, 56);
          if (!drewCheckout) {
            drawIsoBox(ctx, lp.gx - 0.34, lp.gy - 0.25, 0.68, 0.55, 13, '#88C9A1', '#E6BD8E', '#C9986B', INK);
          }
          const cp = iso(lp.gx + 0.16, lp.gy + 0.12, 12);
          ctx.beginPath();
          ctx.arc(cp.x, cp.y - 4.5, 3.8, 0, Math.PI * 2);
          ctx.fillStyle = '#FFE082';
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        } else {
          drawIsoRect(ctx, lp.gx - 0.3, lp.gy - 0.22, 0.6, 0.44, 'rgba(148,163,184,0.2)', '#94A3B8', 1.1);
        }
      }

      // 4 Trạm Tự Thanh Toán (Self-Checkout Kiosks)
      const kiosks = state.selfCheckout?.kiosks || 0;
      for (let k = 0; k < 4; k++) {
        const kp = getSelfCheckoutCoord(k);
        const sc = iso(kp.gx, kp.gy);
        if (!isVisible(sc.x, sc.y, 90)) continue;
        if (k < kiosks) {
          drawIsoBox(ctx, kp.gx - 0.26, kp.gy - 0.22, 0.52, 0.44, 17, '#38BDF8', '#E0F2FE', '#7DD3FC', INK);
          const screen = iso(kp.gx, kp.gy - 0.1, 20);
          ctx.fillStyle = '#FFFDF9';
          ctx.fillRect(screen.x - 4, screen.y - 3, 8, 5);
        } else {
          drawIsoRect(ctx, kp.gx - 0.26, kp.gy - 0.2, 0.52, 0.4, 'rgba(56,189,248,0.16)', '#38BDF8', 1.1);
        }
      }

      // Cửa kính trượt tự động mặt tiền
      const slide = world.doorOpenAmount * 0.55;
      drawIsoBox(ctx, 4.1 - slide, 9.35, 0.65, 0.12, 22, '#CFEAF7', '#9AD6F5', '#78C2E6', INK);
      drawIsoBox(ctx, 4.85 + slide, 9.35, 0.65, 0.12, 22, '#CFEAF7', '#9AD6F5', '#78C2E6', INK);

      // =====================================================================
      // 5. RÁC THẢI TRÊN SÀN (CHẠM TAY DỌN NGAY!)
      // =====================================================================
      world.trashes.forEach((tr) => {
        const tp = iso(tr.gx, tr.gy, 0);
        if (!isVisible(tp.x, tp.y, 50)) return;
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y, 7.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = tr.kind === 0 ? '#A37B5C' : tr.kind === 1 ? '#D97706' : '#94A3B8';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        // Chấm xanh nhỏ báo dọn được
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.arc(tp.x + 4, tp.y - 4, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // =====================================================================
      // 6. XE TẢI GIAO HÀNG, XE BUS DU LỊCH & XE LIMOUSINE VIP
      // =====================================================================
      const vanPos = iso(world.deliveryVanX, 11.4);
      if (isVisible(vanPos.x, vanPos.y, 140)) {
        const vanImg = spritesRef.current.delivery_van || null;
        const isContainer = (state.delivery?.capacityLv || 1) >= 5;
        const vanAnchor = iso(world.deliveryVanX + 0.1, 11.65, 0);
        const drewVan = drawAnchoredSprite(ctx, vanImg, vanAnchor.x, vanAnchor.y, isContainer ? 104 : 88);
        if (!drewVan) {
          drawIsoBox(ctx, world.deliveryVanX - 0.6, 11.0, isContainer ? 1.7 : 1.3, 0.8, 20, '#FFFDF9', '#FF9B71', '#E87A4D', INK);
        }
        const vanTop = iso(world.deliveryVanX + 0.1, 11.2, 28);
        if (world.deliveryProgress >= 1 && !world.deliveryDispatching) {
          const bounce = Math.sin(now / 180) * 4;
          drawPillLabel(ctx, vanTop.x, vanTop.y - 10 + bounce, 'GIAO HÀNG! +$$', '#FFE066', INK, INK, 9);
        } else {
          ctx.fillStyle = '#FFFDF9';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(vanTop.x - 20, vanTop.y - 4, 40, 7, 3.5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#88C9A1';
          ctx.beginPath();
          ctx.roundRect(vanTop.x - 19, vanTop.y - 3, 38 * world.deliveryProgress, 5, 2.5);
          ctx.fill();
        }
      }

      // Xe Bus Du Lịch (nếu đang chạy)
      if (world.bus && world.bus.state !== 'idle') {
        const bp = iso(world.bus.gx, world.bus.gy);
        if (isVisible(bp.x, bp.y, 140)) {
          drawIsoBox(ctx, world.bus.gx - 1.1, world.bus.gy - 0.45, 2.2, 0.9, 19, '#FFE066', '#38BDF8', '#0284C7', INK);
          const bt = iso(world.bus.gx, world.bus.gy, 28);
          drawPillLabel(ctx, bt.x, bt.y, 'BUS DU LỊCH', '#38BDF8', '#FFFDF9', INK, 8.5);
        }
      }

      // Xe Limousine VIP
      if (world.vipActive) {
        const vp = iso(5.2, 15.1);
        if (isVisible(vp.x, vp.y, 130)) {
          drawIsoBox(ctx, 4.1, 14.8, 2.2, 0.65, 14, '#FFE066', '#E5B437', '#C9961D', INK);
          const vlbl = iso(5.2, 15.1, 28 + Math.sin(now / 200) * 3);
          drawPillLabel(ctx, vlbl.x, vlbl.y, 'VIP LIMO! CHẠM', '#FFE066', INK, INK, 9);
        }
      }

      // =====================================================================
      // 7. TOÀN BỘ TÁC NHÂN ĐỘNG (XE, KHÁCH, LAO CÔNG, BẢO VỆ, TRỘM, ĐÁNH GIÁ VIÊN)
      //    Sắp xếp chuẩn độ sâu Isometric gx + gy & có Viewport Culling!
      // =====================================================================
      const actors = [
        ...world.cars.map((c) => ({ kind: 'car', depth: c.gx + c.gy, obj: c })),
        ...world.shoppers.map((s) => ({ kind: 'shopper', depth: s.gx + s.gy, obj: s })),
        ...world.janitors.map((j) => ({ kind: 'janitor', depth: j.gx + j.gy, obj: j })),
        ...world.guards.map((g) => ({ kind: 'guard', depth: g.gx + g.gy, obj: g }))
      ];
      if (world.thief) {
        actors.push({ kind: 'thief', depth: world.thief.gx + world.thief.gy, obj: world.thief });
      }
      if (world.inspector) {
        actors.push({ kind: 'inspector', depth: world.inspector.gx + world.inspector.gy, obj: world.inspector });
      }
      actors.sort((a, b) => a.depth - b.depth);

      actors.forEach(({ kind, obj }) => {
        const sp = iso(obj.gx, obj.gy, 0);
        if (!isVisible(sp.x, sp.y, 85)) return;

        if (kind === 'car') {
          drawIsoBox(ctx, obj.gx - 0.34, obj.gy - 0.38, 0.68, 0.76, 11, obj.color, obj.color, '#4A3525', INK);
          drawIsoBox(ctx, obj.gx - 0.22, obj.gy - 0.22, 0.44, 0.44, 16, '#DFF3FA', '#BBE3F5', '#95CCE6', INK);
          if (obj.bubble && obj.bubbleTimer > 0) {
            const bp = iso(obj.gx, obj.gy, 26);
            drawPillLabel(ctx, bp.x, bp.y, obj.bubble, '#FF5A5F', '#FFFDF9', INK, 8.5);
          }
        } else if (kind === 'janitor') {
          // Nhân viên Lao công áo xanh dương cầm cây lau
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y + 1, 5.5, 2.8, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.22)';
          ctx.fill();
          ctx.beginPath();
          ctx.roundRect(sp.x - 4.5, sp.y - 12, 9, 11, 4);
          ctx.fillStyle = '#38BDF8';
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.3;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 15.5, 4.3, 0, Math.PI * 2);
          ctx.fillStyle = '#FFE4C4';
          ctx.fill();
          ctx.stroke();
        } else if (kind === 'guard') {
          // Bảo vệ áo xanh đậm + mũ khiên
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y + 1, 6, 3, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.25)';
          ctx.fill();
          ctx.beginPath();
          ctx.roundRect(sp.x - 5, sp.y - 13, 10, 12, 4);
          ctx.fillStyle = '#1E3A8A';
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 16.5, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = '#FFE4C4';
          ctx.fill();
          ctx.stroke();
          // Mũ bảo vệ
          ctx.fillStyle = '#1E3A8A';
          ctx.fillRect(sp.x - 5, sp.y - 21.5, 10, 3);
        } else if (kind === 'thief') {
          // Kẻ Trộm Vặt Gấu Trúc đeo mặt nạ + dấu chấm than đỏ nổi bật
          ctx.beginPath();
          ctx.roundRect(sp.x - 5, sp.y - 13, 10, 12, 4);
          ctx.fillStyle = '#374151';
          ctx.fill();
          ctx.strokeStyle = '#FF5A5F';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 16.5, 4.8, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFDF9';
          ctx.fill();
          ctx.stroke();
          // Mặt nạ đen
          ctx.fillStyle = '#111827';
          ctx.fillRect(sp.x - 4, sp.y - 18, 8, 2.8);
          const bounce = Math.sin(now / 120) * 3;
          drawPillLabel(ctx, sp.x, sp.y - 31 + bounce, '! BẮT TRỘM', '#FF5A5F', '#FFFDF9', INK, 8.5);
        } else if (kind === 'inspector') {
          // Đánh Giá Viên VIP mặc vest vàng kim
          ctx.beginPath();
          ctx.roundRect(sp.x - 5, sp.y - 13, 10, 12, 4);
          ctx.fillStyle = '#FFE066';
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 16.5, 4.6, 0, Math.PI * 2);
          ctx.fillStyle = '#FFE4C4';
          ctx.fill();
          ctx.stroke();
          drawPillLabel(
            ctx,
            sp.x,
            sp.y - 30,
            `★ ĐÁNH GIÁ ${Math.ceil(obj.timeLeft)}s`,
            '#FFE066',
            INK,
            INK,
            8.5
          );
        } else {
          // Khách hàng
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y + 1, 5.5, 2.8, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.22)';
          ctx.fill();
          ctx.beginPath();
          ctx.roundRect(sp.x - 4.3, sp.y - 11.5, 8.6, 10.5, 4);
          ctx.fillStyle = obj.color;
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.3;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 15, 4.3, 0, Math.PI * 2);
          ctx.fillStyle = '#FFE4C4';
          ctx.fill();
          ctx.stroke();
          if (obj.hasCart) {
            ctx.fillStyle = '#CBD5E1';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.rect(sp.x + 4, sp.y - 7.5, 6.5, 4.5);
            ctx.fill();
            ctx.stroke();
          }
          if (obj.state === 'shopping' || (obj.state === 'checkout' && obj.progress > 0)) {
            const pct = Math.min(1, obj.progress / Math.max(0.1, obj.maxProgress));
            ctx.beginPath();
            ctx.arc(sp.x, sp.y - 24, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFDF9';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.1;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(sp.x, sp.y - 24);
            ctx.arc(sp.x, sp.y - 24, 4.3, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
            ctx.closePath();
            ctx.fillStyle = obj.state === 'checkout' ? '#4F9A6D' : '#FF9B71';
            ctx.fill();
          }
        }
      });

      // =====================================================================
      // 8. TẦNG BẦU TRỜI: KHINH KHÍ CẦU MOCHI & DRONE GIAO NHANH
      // =====================================================================
      if ((state.marketing?.blimp || 0) > 0) {
        const blimpPos = iso(world.blimpX, -1.5, 85 + Math.sin(now / 600) * 6);
        if (isVisible(blimpPos.x, blimpPos.y, 120)) {
          ctx.beginPath();
          ctx.ellipse(blimpPos.x, blimpPos.y, 34, 17, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#FFB7C5';
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.stroke();
          drawPillLabel(ctx, blimpPos.x, blimpPos.y, 'MOCHI', '#FFFDF9', INK, INK, 8);
        }
      }

      if (world.drone) {
        const hoverZ = 68 + Math.sin(now / 150) * 5;
        const dp = iso(world.drone.gx, world.drone.gy, hoverZ);
        if (isVisible(dp.x, dp.y, 90)) {
          // Bóng mờ dưới đất
          const shadow = iso(world.drone.gx, world.drone.gy, 0);
          ctx.beginPath();
          ctx.ellipse(shadow.x, shadow.y, 11, 5, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.16)';
          ctx.fill();
          // Hộp quà treo dưới Drone
          ctx.fillStyle = '#FFE066';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(dp.x - 9, dp.y + 4, 18, 14, 4);
          ctx.fill();
          ctx.stroke();
          // Thân Drone & cánh quạt
          ctx.fillStyle = '#FFFDF9';
          ctx.beginPath();
          ctx.roundRect(dp.x - 14, dp.y - 6, 28, 9, 4);
          ctx.fill();
          ctx.stroke();
          drawPillLabel(ctx, dp.x, dp.y - 18, 'DRONE QUÀ! CHẠM', '#FF9B71', '#FFFDF9', INK, 8.5);
        }
      }

      // =====================================================================
      // 9. CẢNH BÁO NÚT THẮT CỔ CHAI, BỤI & CHỮ NỔI
      // =====================================================================
      if (world.parkingFullTimer > 0) {
        const pp = iso(5.4, 12.2, 32);
        if (isVisible(pp.x, pp.y, 120)) {
          drawPillLabel(ctx, pp.x, pp.y, 'Bãi đỗ đầy! Mở thêm ô', '#FF5A5F', '#FFFDF9', INK, 9);
        }
      }
      if (world.checkoutCongested) {
        const cp = iso(4.8, 7.6, 32);
        if (isVisible(cp.x, cp.y, 120)) {
          drawPillLabel(ctx, cp.x, cp.y, 'Ùn tắc thu ngân! Mở thêm làn', '#FFE066', INK, INK, 9);
        }
      }

      world.dustPuffs.forEach((d) => {
        const dp = iso(d.gx, d.gy, (1 - d.life / d.maxLife) * 20);
        if (!isVisible(dp.x, dp.y, 50)) return;
        ctx.globalAlpha = Math.max(0, d.life / d.maxLife);
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, 7 + (1 - d.life / d.maxLife) * 8, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF8F0';
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      world.floaters.forEach((f) => {
        const fp = iso(f.gx, f.gy, 24);
        if (!isVisible(fp.x, fp.y, 100)) return;
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        drawPillLabel(ctx, fp.x, fp.y, f.text, '#E6F7EC', f.color, '#4F9A6D', 9.5);
        ctx.globalAlpha = 1;
      });

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [worldRef, stateRef]);

  // Kéo Pan 1 ngón + Pinch-to-Zoom 2 ngón (0.55x -> 1.35x) + Tap chính xác
  const onPointerDown = (e) => {
    const cam = camRef.current;
    cam.dragging = true;
    cam.targetX = null;
    cam.targetY = null;
    cam.movedDist = 0;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.vx = 0;
    cam.vy = 0;
  };

  const onPointerMove = (e) => {
    const cam = camRef.current;
    if (!cam.dragging) return;
    const dx = e.clientX - cam.lastX;
    const dy = e.clientY - cam.lastY;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.movedDist += Math.hypot(dx, dy);
    cam.x += dx / cam.zoom;
    cam.y += dy / cam.zoom;
    cam.vx = (dx / cam.zoom) * 18;
    cam.vy = (dy / cam.zoom) * 18;
  };

  const onPointerUp = (e) => {
    const cam = camRef.current;
    const wasTap = cam.dragging && cam.movedDist < 10;
    cam.dragging = false;
    if (wasTap) {
      handleTapAtScreen(e.clientX, e.clientY);
    }
  };

  const onTouchMove = (e) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const cam = camRef.current;
      if (cam.pinchDist > 0) {
        const factor = dist / cam.pinchDist;
        cam.zoom = Math.max(0.55, Math.min(1.35, cam.zoom * factor));
      }
      cam.pinchDist = dist;
    }
  };

  const onTouchEnd = () => {
    camRef.current.pinchDist = 0;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        camRef.current.dragging = false;
      }}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      className="fixed inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing"
    />
  );
}
