import React, { useEffect, useRef, useMemo } from 'react';
import {
  WORLD_W,
  WORLD_H,
  SUSHI_TABLES,
  isoToScreen,
  screenToIso,
  getSushiPreviewMode
} from './sushiConfig';
import { FARM_PLOTS, COLD_STORAGE_SPOT } from './sushiFarmConfig';
import { KAITEN_AREA, KAITEN_SEATS, HOT_KITCHEN_AREA, VIP_ROOM_AREA, VIP_TABLES } from './sushiPhase3Config';
import { TAKEAWAY_AREA, DELIVERY_DOCK, INVESTOR_SPOT, SUSHI_MANAGERS } from './sushiBusinessConfig';
import { getLocationByIndex } from './sushiLocationsConfig';
import { bakeSushiEnvironment } from './sushiEnvironment2D';
import { renderSushiLiveFrame } from './sushiSprites2D';
import { stepSushiSimulation, cleanTableManually, harvestPlotManually } from './sushiEngine';

export default function SushiCanvas({
  state,
  simRef,
  resetCameraTrigger,
  onEarnCash,
  onAddIngredient,
  onConsumeIngredients,
  onConsumeRawIngredients,
  onCompleteDelivery,
  onCriticFiveStar,
  onSpecialBanner,
  onTapInvestor,
  onTapManager,
  onSound,
  onTapArea
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const callbacksRef = useRef({
    onEarnCash,
    onAddIngredient,
    onConsumeIngredients,
    onConsumeRawIngredients,
    onCompleteDelivery,
    onCriticFiveStar,
    onSpecialBanner,
    onTapInvestor,
    onTapManager,
    onSound,
    onTapArea
  });
  callbacksRef.current = {
    onEarnCash,
    onAddIngredient,
    onConsumeIngredients,
    onConsumeRawIngredients,
    onCompleteDelivery,
    onCriticFiveStar,
    onSpecialBanner,
    onTapInvestor,
    onTapManager,
    onSound,
    onTapArea
  };

  // Chỉ re-bake OffscreenCanvas khi có thay đổi tĩnh (mở bàn, mốc ngoại hình Lv.15/30, mở ô bãi xe, nông trại, Phase 3 & Phase 4)
  const bakeKey = useMemo(() => {
    const tSig = SUSHI_TABLES.map((t) => {
      const st = state?.tables?.[t.id];
      const tier = !st?.unlocked ? 0 : st.level >= 30 ? 3 : st.level >= 15 ? 2 : 1;
      return `${t.id}:${tier}`;
    }).join('|');
    const fSig = FARM_PLOTS.map((p) => (state?.farm?.plots?.[p.id]?.unlocked ? '1' : '0')).join('');
    const p3Sig = `${state?.kaiten?.unlocked ? state.kaiten.seats : 0}|${state?.hotKitchen?.unlocked ? 1 : 0}|${state?.vipRoom?.unlocked ? state.vipRoom.tablesUnlocked : 0}`;
    const p4Sig = `${state?.takeaway?.unlocked ? state.delivery?.scooters || 1 : 0}`;
    const locSig = `loc:${state?.currentLocation || 0}`;
    return `${locSig}|${tSig}|p:${state?.parking?.slots || 3}|f:${fSig}|p3:${p3Sig}|p4:${p4Sig}`;
  }, [state]);

  const staticLayerRef = useRef(null);
  useEffect(() => {
    staticLayerRef.current = bakeSushiEnvironment(stateRef.current, staticLayerRef.current);
  }, [bakeKey]);

  // Camera Pan & Pinch-Zoom (mặc định căn đẹp Nhà Hàng + Cổng Noren + 1 phần Ao Cá Koi trên màn dọc iPhone)
  const camRef = useRef({ x: 740, y: 465, zoom: 0.72 });
  const pointersRef = useRef(new Map());
  const gestureRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    camStartX: 740,
    camStartY: 465,
    pinchDist: 0,
    pinchZoom: 0.72
  });

  const clampCam = (cam, vw, vh) => {
    const minZoom = Math.max(0.45, Math.min(vw / WORLD_W, vh / WORLD_H) * 0.95);
    const maxZoom = 1.65;
    const z = Math.max(minZoom, Math.min(maxZoom, cam.zoom));
    const halfW = (vw / z) * 0.5;
    const halfH = (vh / z) * 0.5;
    const padX = 110;
    const padY = 110;
    const minX = Math.min(WORLD_W * 0.5, halfW - padX);
    const maxX = Math.max(WORLD_W * 0.5, WORLD_W - halfW + padX);
    const minY = Math.min(WORLD_H * 0.5, halfH - padY);
    const maxY = Math.max(WORLD_H * 0.5, WORLD_H - halfH + padY);
    cam.zoom = z;
    cam.x = Math.max(minX, Math.min(maxX, cam.x));
    cam.y = Math.max(minY, Math.min(maxY, cam.y));
  };

  // Căn giữa camera khi mount hoặc bấm nút Reset Camera
  useEffect(() => {
    const canvas = canvasRef.current;
    const vw = canvas?.clientWidth || window.innerWidth;
    const vh = canvas?.clientHeight || window.innerHeight;
    const pMode = getSushiPreviewMode();
    const isFarmView = pMode === 'farm';
    const isPhase3View = pMode === 'phase3';
    const isPhase4View = pMode === 'phase4';
    const isPhase5View = pMode === 'phase5' || pMode === 'palace';
    const center = isFarmView
      ? isoToScreen(1.2, -0.4)
      : isPhase5View
      ? isoToScreen(4.2, 6.2)
      : isPhase4View
      ? isoToScreen(5.8, 7.2)
      : isPhase3View
      ? isoToScreen(6.5, 4.6)
      : isoToScreen(4.6, 5.2);
    const fitZoom = isPhase5View
      ? vw < 480 ? 0.62 : 0.78
      : isPhase4View
      ? vw < 480 ? 0.58 : 0.75
      : isPhase3View
      ? vw < 480 ? 0.56 : 0.72
      : isFarmView
      ? vw < 480 ? 0.62 : 0.8
      : vw < 480 ? 0.68 : 0.85;
    camRef.current = { x: center.x, y: center.y, zoom: fitZoom };
    clampCam(camRef.current, vw, vh);
  }, [resetCameraTrigger]);

  // Vòng lặp 60fps Zero-GC: Static OffscreenCanvas + Live Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    let rafId = 0;
    let lastTs = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = canvas.clientWidth || window.innerWidth;
      const vh = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.floor(vw * dpr) || canvas.height !== Math.floor(vh * dpr)) {
        canvas.width = Math.floor(vw * dpr);
        canvas.height = Math.floor(vh * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      clampCam(camRef.current, vw, vh);
    };
    resize();
    window.addEventListener('resize', resize);

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const vw = canvas.clientWidth || window.innerWidth;
      const vh = canvas.clientHeight || window.innerHeight;

      if (simRef.current) {
        stepSushiSimulation(simRef.current, stateRef.current, dt, callbacksRef.current);
      }

      // Xóa nền khớp màu bối cảnh địa điểm hiện tại
      const curLoc = getLocationByIndex(stateRef.current?.currentLocation || 0);
      ctx.fillStyle = curLoc.theme.grassMid;
      ctx.fillRect(0, 0, vw, vh);

      const cam = camRef.current;
      ctx.save();
      ctx.translate(vw * 0.5, vh * 0.5);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);

      if (staticLayerRef.current) {
        ctx.drawImage(staticLayerRef.current, 0, 0);
      }
      if (simRef.current) {
        renderSushiLiveFrame(ctx, simRef.current, now);
      }
      ctx.restore();

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [simRef]);

  // Pointer Pan 1 ngón + Pinch-Zoom 2 ngón + Hit-test 1 chạm
  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      gestureRef.current = {
        dragging: true,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        camStartX: camRef.current.x,
        camStartY: camRef.current.y,
        pinchDist: 0,
        pinchZoom: camRef.current.zoom
      };
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      gestureRef.current.pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      gestureRef.current.pinchZoom = camRef.current.zoom;
      gestureRef.current.moved = true;
    }
  };

  const handlePointerMove = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const canvas = canvasRef.current;
    const vw = canvas?.clientWidth || window.innerWidth;
    const vh = canvas?.clientHeight || window.innerHeight;

    if (pointersRef.current.size === 2 && gestureRef.current.pinchDist > 10) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      camRef.current.zoom = gestureRef.current.pinchZoom * (dist / gestureRef.current.pinchDist);
      clampCam(camRef.current, vw, vh);
      gestureRef.current.moved = true;
    } else if (pointersRef.current.size === 1 && gestureRef.current.dragging) {
      const dx = e.clientX - gestureRef.current.startX;
      const dy = e.clientY - gestureRef.current.startY;
      if (Math.hypot(dx, dy) > 8) gestureRef.current.moved = true;
      camRef.current.x = gestureRef.current.camStartX - dx / camRef.current.zoom;
      camRef.current.y = gestureRef.current.camStartY - dy / camRef.current.zoom;
      clampCam(camRef.current, vw, vh);
    }
  };

  const handlePointerUp = (e) => {
    const wasTap = pointersRef.current.size === 1 && !gestureRef.current.moved;
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) gestureRef.current.dragging = false;

    if (wasTap && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const cam = camRef.current;
      const sx = (e.clientX - rect.left - rect.width * 0.5) / cam.zoom + cam.x;
      const sy = (e.clientY - rect.top - rect.height * 0.5) / cam.zoom + cam.y;
      const { gx, gy } = screenToIso(sx, sy);

      // 0A) PHASE 4: Chạm Nhà Đầu Tư / 3 Quản Lý / Cửa Sổ Takeaway & Bến Xe Giao Hàng!
      if (simRef.current?.investor?.active && Math.hypot(gx - INVESTOR_SPOT.gx, gy - INVESTOR_SPOT.gy) < 1.15) {
        callbacksRef.current.onTapInvestor?.();
        return;
      }
      for (let i = 0; i < SUSHI_MANAGERS.length; i++) {
        const m = SUSHI_MANAGERS[i];
        if ((stateRef.current?.managers?.[m.id]?.level || 0) > 0 && Math.hypot(gx - m.spot.gx, gy - m.spot.gy) < 0.85) {
          callbacksRef.current.onTapManager?.(m.id);
          return;
        }
      }
      if (
        (gx >= TAKEAWAY_AREA.x0 && gx <= TAKEAWAY_AREA.x1 && gy >= TAKEAWAY_AREA.y0 && gy <= TAKEAWAY_AREA.y1) ||
        (gx >= DELIVERY_DOCK.x0 && gx <= DELIVERY_DOCK.x1 && gy >= DELIVERY_DOCK.y0 && gy <= DELIVERY_DOCK.y1)
      ) {
        callbacksRef.current.onTapArea?.('business', 'delivery');
        return;
      }

      // 0) PHASE 2: Chạm vào 4 Khu Nông Trại (nếu đang chín -> Thu hoạch tay ngay! Nếu đang mọc/khóa -> mở bảng Nông Trại)
      for (let i = 0; i < FARM_PLOTS.length; i++) {
        const fp = FARM_PLOTS[i];
        if (gx >= fp.x0 - 0.3 && gx <= fp.x1 + 0.3 && gy >= fp.y0 - 0.3 && gy <= fp.y1 + 0.3) {
          if (simRef.current && harvestPlotManually(simRef.current, fp.id, stateRef.current, callbacksRef.current)) {
            return;
          }
          callbacksRef.current.onTapArea?.('farm');
          return;
        }
      }
      // Chạm vào Nhà Kho Lạnh -> mở bảng Nông Trại & Kho Lạnh
      if (
        gx >= COLD_STORAGE_SPOT.x0 - 0.3 &&
        gx <= COLD_STORAGE_SPOT.x1 + 0.3 &&
        gy >= COLD_STORAGE_SPOT.y0 - 0.3 &&
        gy <= COLD_STORAGE_SPOT.y1 + 0.3
      ) {
        callbacksRef.current.onTapArea?.('farm');
        return;
      }

      // 0B) PHASE 3: Chạm Phòng VIP Tatami / Quầy Băng Chuyền / Bếp Nóng (dọn đĩa bẩn 1 chạm hoặc mở đúng tab!)
      if (gx >= VIP_ROOM_AREA.x0 && gx <= VIP_ROOM_AREA.x1 && gy >= VIP_ROOM_AREA.y0 && gy <= VIP_ROOM_AREA.y1) {
        for (let i = 0; i < VIP_TABLES.length; i++) {
          if (Math.hypot(gx - VIP_TABLES[i].gx, gy - VIP_TABLES[i].gy) < 0.9) {
            if (simRef.current && cleanTableManually(simRef.current, VIP_TABLES[i].id, callbacksRef.current)) return;
          }
        }
        callbacksRef.current.onTapArea?.('dining', 'vip');
        return;
      }
      if (gx >= KAITEN_AREA.x0 && gx <= KAITEN_AREA.x1 && gy >= KAITEN_AREA.y0 && gy <= KAITEN_AREA.y1) {
        for (let i = 0; i < KAITEN_SEATS.length; i++) {
          if (Math.hypot(gx - KAITEN_SEATS[i].gx, gy - KAITEN_SEATS[i].gy) < 0.75) {
            if (simRef.current && cleanTableManually(simRef.current, KAITEN_SEATS[i].id, callbacksRef.current)) return;
          }
        }
        callbacksRef.current.onTapArea?.('dining', 'kaiten');
        return;
      }
      if (gx >= HOT_KITCHEN_AREA.x0 && gx <= HOT_KITCHEN_AREA.x1 && gy >= HOT_KITCHEN_AREA.y0 && gy <= HOT_KITCHEN_AREA.y1) {
        callbacksRef.current.onTapArea?.('kitchen', 'stations');
        return;
      }

      // 1) Kiểm tra chạm vào 1 trong 8 Bàn Ăn (nếu có đĩa bẩn -> dọn giúp 1 chạm tức thì!)
      for (let i = 0; i < SUSHI_TABLES.length; i++) {
        const t = SUSHI_TABLES[i];
        if (Math.hypot(gx - t.gx, gy - t.gy) < 1.05) {
          if (simRef.current && cleanTableManually(simRef.current, t.id, callbacksRef.current)) {
            return;
          }
          callbacksRef.current.onTapArea?.('dining', t.id);
          return;
        }
      }
      // 2) Chạm Bếp Chính
      if (gx >= 4.2 && gx <= 10.2 && gy >= 0 && gy <= 2.6) {
        callbacksRef.current.onTapArea?.('kitchen');
        return;
      }
      // 3) Chạm Lễ Tân
      if (gx >= 0.8 && gx <= 3.6 && gy >= 6.1 && gy <= 8.0) {
        callbacksRef.current.onTapArea?.('dining');
        return;
      }
      // 4) Chạm Bãi Đỗ Xe
      if (gx >= -5.5 && gx <= 2.6 && gy >= 8.5 && gy <= 12.8) {
        callbacksRef.current.onTapArea?.('staff');
      }
    }
  };

  const handleWheel = (e) => {
    const canvas = canvasRef.current;
    const vw = canvas?.clientWidth || window.innerWidth;
    const vh = canvas?.clientHeight || window.innerHeight;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    camRef.current.zoom *= factor;
    clampCam(camRef.current, vw, vh);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className="absolute inset-0 w-full h-full block touch-none"
      style={{ touchAction: 'none' }}
    />
  );
}
