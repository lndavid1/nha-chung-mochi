import React, { useEffect, useRef, useState } from 'react';
import {
  WORLD_W,
  WORLD_H,
  SUSHI_TABLES,
  isoToScreen,
  screenToIso,
  formatCurrency,
  getSushiPreviewMode
} from './sushiConfig';
import { FARM_PLOTS, getFarmPlotsForLocation, COLD_STORAGE_SPOT } from './sushiFarmConfig';
import { KAITEN_AREA, KAITEN_SEATS, HOT_KITCHEN_AREA, VIP_ROOM_AREA, VIP_TABLES, getVipTablesForLocation } from './sushiPhase3Config';
import { TAKEAWAY_AREA, DELIVERY_DOCK, INVESTOR_SPOT, SUSHI_MANAGERS } from './sushiBusinessConfig';
import { getLocationByIndex } from './sushiLocationsConfig';
import { OLD_TOWN_AREAS } from './sushiOldTownConfig';
import {
  TEPPAN_WING_CONFIG,
  RAMEN_WING_CONFIG,
  TEAHOUSE_WING_CONFIG,
  KAISEKI_WING_CONFIG,
  PASTA_WING_CONFIG,
  ITALY_FUTURE_WING_PLOTS,
  getTeppanBakeSignature
} from './sushiWingsConfig';
import {
  getPerfMode,
  getPerfProfile,
  getEffectiveCanvasScale,
  subscribePerfMode,
  getPerfDebugEnabled,
  subscribePerfDebug
} from '../../../utils/perfConfig';
import { createSushiStaticTileCache } from './sushiStaticTileCache';
import { renderSushiLiveFrame } from './sushiSprites2D';
import { stepSushiSimulation, cleanTableManually, cleanTeppanTableManually, cleanRamenTableManually, cleanTeahouseTableManually, cleanKaisekiTableManually, cleanPastaTableManually, harvestPlotManually } from './sushiEngine';

const SushiCanvas = React.memo(function SushiCanvas({
  state,
  simRef,
  resetCameraTrigger,
  cameraTarget,
  isDrawerOpen = false,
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
  onTapArea,
  onTapDistrict,
  onKaisekiServeComplete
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
    onTapArea,
    onTapDistrict,
    onKaisekiServeComplete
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
    onTapArea,
    onTapDistrict,
    onKaisekiServeComplete
  };

  const [perfMode, setPerfModeState] = useState(() => getPerfMode());
  const [perfDebugOn, setPerfDebugOn] = useState(() => getPerfDebugEnabled());
  const perfBadgeRef = useRef(null);
  const bakeCountRef = useRef(0);
  const lastBakeSignatureRef = useRef('');

  useEffect(() => {
    const u1 = subscribePerfMode((m) => setPerfModeState(m));
    const u2 = subscribePerfDebug((on) => setPerfDebugOn(on));
    return () => {
      u1();
      u2();
    };
  }, []);

  // Khóa chặt điều kiện Re-Bake bằng chuỗi primitive duy nhất — TUYỆT ĐỐI không phụ thuộc cash/inventory/missions/camera!
  const curLoc = state?.currentLocation || 0;
  const expLv = state?.expansionLv || 1;
  const csLv = state?.coldStorage?.storageLv || 1;
  const parkingSlots = state?.parking?.slots || 3;
  const tSig = SUSHI_TABLES.map((t) => {
    const st = state?.tables?.[t.id];
    return !st?.unlocked ? '0' : st.level >= 30 ? '3' : st.level >= 15 ? '2' : '1';
  }).join('');
  const plotDefs = getFarmPlotsForLocation(curLoc);
  const fSig = plotDefs.map((p) => (state?.farm?.plots?.[p.id]?.unlocked ? '1' : '0')).join('');
  const p3Sig = `${state?.kaiten?.unlocked ? state.kaiten.seats : 0}|${state?.hotKitchen?.unlocked ? 1 : 0}|${state?.vipRoom?.unlocked ? state.vipRoom.tablesUnlocked : 0}`;
  const p4Sig = `${state?.takeaway?.unlocked ? state.delivery?.scooters || 1 : 0}`;
  const ot = state?.oldTownZones || {};
  const otSig = `${ot.souvenirMarket?.level ? 1 : 0}${ot.processingPlant?.level ? 1 : 0}${ot.sakeStage?.level ? 1 : 0}${ot.staffLounge?.level ? 1 : 0}${ot.premiumFishLv ? 1 : 0}`;
  const teppanSig = getTeppanBakeSignature(state?.wings);
  const bakeSignature = `${curLoc}|${expLv}|${csLv}|${parkingSlots}|${tSig}|${fSig}|${p3Sig}|${p4Sig}|${otSig}|${teppanSig}|${perfMode}`;

  const tileCacheRef = useRef(null);
  if (!tileCacheRef.current) {
    tileCacheRef.current = createSushiStaticTileCache();
  }
  const lastCanvasTapOpenRef = useRef(0);
  useEffect(() => {
    const prof = getPerfProfile(perfMode);
    const tilePx = prof.id === 'ultra' ? 768 : 512;
    if (tileCacheRef.current.resetIfNeeded(bakeSignature, curLoc, prof.tileWorldScale || 2.0, tilePx)) {
      lastBakeSignatureRef.current = bakeSignature;
      bakeCountRef.current += 1;
    }
  }, [bakeSignature, curLoc, perfMode]);

  // Camera Pan & Pinch-Zoom + Trượt mượt 350ms cho 3 nút lia nhanh Camera (Quán | Kho Lạnh | Khu Vườn)
  const camRef = useRef({ x: 1420, y: 690, zoom: 0.56 });
  const camAnimRef = useRef(null);
  const pointersRef = useRef(new Map());
  const gestureRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    camStartX: 1420,
    camStartY: 690,
    pinchDist: 0,
    pinchZoom: 0.56
  });

  const drawerOpenRef = useRef(isDrawerOpen);
  drawerOpenRef.current = isDrawerOpen;

  const clampCam = (cam, vw, vh) => {
    const isMobilePortrait = vw < 500 && vh > vw;
    // Cho phép zoom-out thoải mái tới 0.42 trên màn dọc iPhone để bao quát toàn bộ chiều ngang bản đồ!
    const dynamicMinZoom = vw < 500 ? 0.42 : Math.max(0.42, Math.min(0.48, (vw + 16) / (WORLD_W + 400)));
    const maxZoom = 1.6;
    const z = Math.max(dynamicMinZoom, Math.min(maxZoom, cam.zoom));

    // Bù khoảng đệm HUD trên/dưới + lề 2 bên (gồm Side Drawer Tablet nếu đang mở) theo mức zoom hiện tại
    const safeTopPx = isMobilePortrait ? 195 : 135;
    const safeBottomPx = 115;
    const safeSidePx = 64 + (drawerOpenRef.current ? 360 : 0);

    const padTopWorld = safeTopPx / z;
    const padBottomWorld = safeBottomPx / z;
    const padSideWorld = safeSidePx / z;

    // Biên thực tế của toàn bộ công trình 4 hướng (đã nới theo Sảnh Teppan Tây-Bắc & Phòng VIP Đông) + biên thở 140px
    const contentMinX = 260;
    const contentMaxX = 3020;
    const contentMinY = 40;
    const contentMaxY = 1660;

    const halfW = (vw / z) * 0.5;
    const halfH = (vh / z) * 0.5;

    const rawMinX = contentMinX - padSideWorld + halfW;
    const rawMaxX = contentMaxX + padSideWorld - halfW;
    const rawMinY = contentMinY - padTopWorld + halfH;
    const rawMaxY = contentMaxY + padBottomWorld - halfH;

    cam.zoom = z;
    if (rawMinX <= rawMaxX) {
      cam.x = Math.max(rawMinX, Math.min(rawMaxX, cam.x));
    } else {
      cam.x = (contentMinX + contentMaxX) * 0.5;
    }
    if (rawMinY <= rawMaxY) {
      cam.y = Math.max(rawMinY, Math.min(rawMaxY, cam.y));
    } else {
      cam.y = (contentMinY + contentMaxY) * 0.5 - (padTopWorld - padBottomWorld) * 0.5;
    }
  };

  // Trượt mượt easeOut 350ms khi người chơi bấm 1 trong 3 nút lia nhanh Camera!
  useEffect(() => {
    if (!cameraTarget) return;
    const canvas = canvasRef.current;
    const vw = canvas?.clientWidth || window.innerWidth;
    const vh = canvas?.clientHeight || window.innerHeight;
    const dest = isoToScreen(cameraTarget.gx, cameraTarget.gy);
    const targetCam = {
      x: dest.x,
      y: dest.y,
      zoom: cameraTarget.zoom ?? (vw < 480 ? 0.58 : 0.75)
    };
    clampCam(targetCam, vw, vh);
    camAnimRef.current = {
      startAt: performance.now(),
      duration: 350,
      fromX: camRef.current.x,
      fromY: camRef.current.y,
      fromZoom: camRef.current.zoom,
      toX: targetCam.x,
      toY: targetCam.y,
      toZoom: targetCam.zoom
    };
  }, [cameraTarget]);

  // Căn giữa camera khi mount hoặc bấm nút Reset Camera
  useEffect(() => {
    const canvas = canvasRef.current;
    const vw = canvas?.clientWidth || window.innerWidth;
    const vh = canvas?.clientHeight || window.innerHeight;
    const pMode = getSushiPreviewMode();
    const isFarmView = pMode === 'farm';
    const isOldTownView = pMode === 'oldtown';
    const isPhase5View = pMode === 'phase5' || pMode === 'palace';
    const center = isOldTownView
      ? isoToScreen(8.5, 4.5)
      : isFarmView
      ? isoToScreen(2.5, -7.8)
      : isPhase5View
      ? isoToScreen(4.8, 5.2)
      : isoToScreen(5.2, 5.6);
    const isLandscapeTablet = vw >= 768 && vw > vh;
    const isPortraitTablet = !isLandscapeTablet && (Math.min(vw, vh) >= 600 || vw >= 768);
    // Khi xoay ngang trên Tablet: mở rộng tầm nhìn ~15% để nhìn trọn quán + phố xá xung quanh cực đã mắt!
    const fitZoom = isOldTownView
      ? vw < 480 ? 0.52 : isLandscapeTablet ? 0.62 : 0.66
      : isPhase5View
      ? vw < 480 ? 0.58 : isLandscapeTablet ? 0.68 : 0.76
      : isFarmView
      ? vw < 480 ? 0.64 : isLandscapeTablet ? 0.72 : 0.80
      : vw < 480 ? 0.66 : isLandscapeTablet ? 0.68 : isPortraitTablet ? 0.82 : 0.86;
    camAnimRef.current = null;
    camRef.current = { x: center.x, y: center.y, zoom: fitZoom };
    clampCam(camRef.current, vw, vh);
  }, [resetCameraTrigger]);

  // Tự động tính lại kích thước & căn mượt camera khi xoay ngang/dọc máy tính bảng (debounce 100ms)
  useEffect(() => {
    let orientTimer = null;
    const onOrient = () => {
      if (orientTimer) clearTimeout(orientTimer);
      orientTimer = setTimeout(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const vw = canvas.clientWidth || window.innerWidth;
        const vh = canvas.clientHeight || window.innerHeight;
        clampCam(camRef.current, vw, vh);
      }, 100);
    };
    window.addEventListener('orientationchange', onOrient);
    return () => {
      if (orientTimer) clearTimeout(orientTimer);
      window.removeEventListener('orientationchange', onOrient);
    };
  }, []);

  // Vòng lặp 60fps / Eco30 chuẩn VSync Android + Zero-GC + Bộ đo chẩn đoán trực tiếp qua DOM ref
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Tuyệt đối không dùng desynchronized: true (gây giật trên driver Mali Android!)
    const ctx = canvas.getContext('2d', { alpha: false });
    let rafId = 0;
    let lastTs = performance.now();
    let lastRenderTs = lastTs;
    let perfProf = getPerfProfile();
    let effectiveScale = getEffectiveCanvasScale();

    // Bộ đo FPS | ms | Bake | Obj (cập nhật textContent mỗi 500ms — 0 React re-render!)
    let fpsFrames = 0;
    let frameCostAccum = 0;
    let lastBadgeTs = lastTs;
    let lastDrawnObjs = 0;

    const resize = () => {
      perfProf = getPerfProfile();
      effectiveScale = getEffectiveCanvasScale();
      const vw = canvas.clientWidth || window.innerWidth;
      const vh = canvas.clientHeight || window.innerHeight;
      const targetW = Math.max(1, Math.round(vw * effectiveScale));
      const targetH = Math.max(1, Math.round(vh * effectiveScale));
      if (Math.abs(canvas.width - targetW) >= 2 || Math.abs(canvas.height - targetH) >= 2) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(effectiveScale, 0, 0, effectiveScale, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = perfProf.smoothingQuality || 'medium';
      clampCam(camRef.current, vw, vh);
    };
    resize();
    window.addEventListener('resize', resize);
    const unsubPerf = subscribePerfMode(() => resize());

    // Tái sử dụng 1 object viewBounds duy nhất mỗi frame (Zero-GC Viewport Culling!)
    const viewBounds = { minX: 0, maxX: WORLD_W, minY: 0, maxY: WORLD_H };

    const frame = (now) => {
      if (document.hidden) {
        lastTs = now;
        lastRenderTs = now;
        rafId = requestAnimationFrame(frame);
        return;
      }

      // Chế độ Eco 30: bỏ đều 1/2 nhịp trên màn 60Hz (máy mát lạnh, không lệch nhịp!)
      if (perfProf.targetFps <= 30 && now - lastRenderTs < 31.5) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      lastRenderTs = now;

      const tStart = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const vw = canvas.clientWidth || window.innerWidth;
      const vh = canvas.clientHeight || window.innerHeight;

      if (simRef.current) {
        stepSushiSimulation(simRef.current, stateRef.current, dt, callbacksRef.current);
      }

      // Nội suy mượt Camera khi người chơi bấm nút lia nhanh (easeOutCubic 350ms)
      const anim = camAnimRef.current;
      if (anim) {
        const rawT = Math.min(1, (now - anim.startAt) / anim.duration);
        const ease = 1 - Math.pow(1 - rawT, 3);
        camRef.current.x = anim.fromX + (anim.toX - anim.fromX) * ease;
        camRef.current.y = anim.fromY + (anim.toY - anim.fromY) * ease;
        camRef.current.zoom = anim.fromZoom + (anim.toZoom - anim.fromZoom) * ease;
        if (rawT >= 1) camAnimRef.current = null;
      }

      ctx.setTransform(effectiveScale, 0, 0, effectiveScale, 0, 0);
      // TUYỆT ĐỐI BẬT imageSmoothingEnabled = true ở mọi chế độ (kể cả khi đang Pan/Zoom!)
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = perfProf.smoothingQuality || 'medium';

      // Xóa nền khớp màu bối cảnh địa điểm hiện tại
      const curLocObj = getLocationByIndex(stateRef.current?.currentLocation || 0);
      ctx.fillStyle = curLocObj.theme.grassMid;
      ctx.fillRect(0, 0, vw, vh);

      const cam = camRef.current;
      const halfW = (vw * 0.5 + 60) / cam.zoom;
      const halfH = (vh * 0.5 + 60) / cam.zoom;
      viewBounds.minX = cam.x - halfW;
      viewBounds.maxX = cam.x + halfW;
      viewBounds.minY = cam.y - halfH;
      viewBounds.maxY = cam.y + halfH;

      ctx.save();
      ctx.translate(Math.round(vw * 0.5), Math.round(vh * 0.5));
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);

      if (tileCacheRef.current) {
        tileCacheRef.current.drawVisibleTiles(ctx, stateRef.current, viewBounds);
      }
      if (simRef.current) {
        lastDrawnObjs =
          renderSushiLiveFrame(ctx, simRef.current, now, viewBounds, {
            ...perfProf,
            deferFloatersToScreenSpace: true
          }) || 0;
      }
      ctx.restore();

      // SCREEN-SPACE CRISP PASS (full effectiveDpr): Biển tên bản đồ & Chữ bay sắc nét 100% ngang UI!
      const stNow = stateRef.current;
      const cashNow = stNow?.cash || 0;
      const locNow = stNow?.currentLocation || 0;
      const worldToScreen = (gx, gy) => {
        const wp = isoToScreen(gx, gy);
        return {
          x: Math.round((wp.x - cam.x) * cam.zoom + vw * 0.5),
          y: Math.round((wp.y - cam.y) * cam.zoom + vh * 0.5)
        };
      };

      if (cam.zoom >= 0.42) {
        // Thuật toán chống đè nhãn 2D AABB cực nhẹ (Screen-Space Label De-overlap — 0% nhãn chồng chữ!)
        const placedBoxes = [];
        const overlapsAny = (x, y, w, h) => {
          for (let i = 0; i < placedBoxes.length; i++) {
            const b = placedBoxes[i];
            if (x < b.x + b.w + 3 && x + w + 3 > b.x && y < b.y + b.h + 3 && y + h + 3 > b.y) {
              return true;
            }
          }
          return false;
        };

        const drawCrispPill = (sx, sy, text, opts = {}) => {
          const {
            affordable = false,
            compact = false,
            priority = 1,
            bg = null,
            border = null,
            textColor = null
          } = opts;
          if (sx < -100 || sx > vw + 100 || sy < -32 || sy > vh + 32) return;
          ctx.font = compact
            ? "700 10.5px 'Nunito', 'Quicksand', system-ui, sans-serif"
            : "800 11px 'Nunito', 'Quicksand', system-ui, sans-serif";
          const tw = Math.ceil(ctx.measureText(text).width);
          const pw = tw + (compact ? 12 : 16);
          const ph = compact ? 18 : 22;

          let finalY = Math.round(sy);
          let bx = Math.round(sx - pw * 0.5);
          let by = Math.round(finalY - ph * 0.5);

          if (overlapsAny(bx, by, pw, ph)) {
            const step = ph + 4;
            const shifts = [-step, step, -step * 2, step * 2];
            let resolved = false;
            for (let s = 0; s < shifts.length; s++) {
              const tryY = Math.round(sy + shifts[s]);
              const tryBy = Math.round(tryY - ph * 0.5);
              if (!overlapsAny(bx, tryBy, pw, ph)) {
                finalY = tryY;
                by = tryBy;
                resolved = true;
                break;
              }
            }
            // Khi zoom xa & nhãn độ ưu tiên thấp vẫn va chạm -> ẩn gọn tránh rối mắt!
            if (!resolved && priority > 1 && cam.zoom < 0.56) return;
          }

          placedBoxes.push({ x: bx, y: by, w: pw, h: ph });
          ctx.fillStyle = bg || (affordable ? '#ECFDF5' : '#FFF9F0');
          ctx.strokeStyle = border || (affordable ? '#2E8B57' : '#6B4E37');
          ctx.lineWidth = compact ? 1.4 : 1.6;
          ctx.beginPath();
          ctx.roundRect(bx, by, pw, ph, compact ? 9 : 11);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = textColor || (affordable ? '#14532D' : '#4A3322');
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, sx, finalY + 0.5);
        };

        const worldPointToScreen = (gx, gy, worldOffY = 0) => {
          const wp = isoToScreen(gx, gy);
          return {
            x: Math.round((wp.x - cam.x) * cam.zoom + vw * 0.5),
            y: Math.round((wp.y + worldOffY - cam.y) * cam.zoom + vh * 0.5)
          };
        };

        // 1) Biển Kho Lạnh Lv.X neo chính xác vào tâm biển mặt tiền Kho Lạnh (dưới mái xanh, không trôi lên mái!)
        if (locNow === 0) {
          const csP = worldPointToScreen(COLD_STORAGE_SPOT.gx, COLD_STORAGE_SPOT.y1, -36);
          drawCrispPill(csP.x, csP.y, `Kho Lạnh Lv.${stNow?.coldStorage?.storageLv || 1}`, {
            compact: true,
            priority: 1,
            bg: '#E0F2FE',
            border: '#0369A1',
            textColor: '#0C4A6E'
          });
        }

        // 2) Nhãn khu khóa cho 4 Cánh Mở Rộng Phố Cổ (loc_0)
        const wings = stNow?.wings;
        if (locNow === 0) {
          const wingDefs = [
            { cfg: TEPPAN_WING_CONFIG, st: wings?.teppan_wing, name: 'Sảnh Teppanyaki' },
            { cfg: RAMEN_WING_CONFIG, st: wings?.ramen_wing, name: 'Quán Mì Ramen' },
            { cfg: TEAHOUSE_WING_CONFIG, st: wings?.teahouse_wing, name: 'Vườn Trà Đạo' },
            { cfg: KAISEKI_WING_CONFIG, st: wings?.kaiseki_wing, name: 'Sảnh Tiệc Kaiseki' }
          ];
          for (let i = 0; i < wingDefs.length; i++) {
            const wd = wingDefs[i];
            if (!wd.st?.unlocked) {
              const sp = worldToScreen(wd.cfg.gx, wd.cfg.gy);
              const canBuy = cashNow >= wd.cfg.unlockCost;
              drawCrispPill(sp.x, sp.y - 16, `${wd.name} • 🔒 ${formatCurrency(wd.cfg.unlockCost, 0)}`, {
                affordable: canBuy,
                priority: 1
              });
            }
          }
        }

        // 2B) Nhãn khu khóa & 3 lô quy hoạch cho Map 2 Quảng Trường Tuscany (loc_1)
        if (locNow === 1) {
          if (!wings?.pasta_wing?.unlocked) {
            const pp = worldToScreen(PASTA_WING_CONFIG.gx, PASTA_WING_CONFIG.gy);
            drawCrispPill(pp.x, pp.y - 16, `${PASTA_WING_CONFIG.name} • 🔒 ${formatCurrency(PASTA_WING_CONFIG.unlockCost, 1)}`, {
              affordable: cashNow >= PASTA_WING_CONFIG.unlockCost,
              priority: 1
            });
          }
          for (let i = 0; i < ITALY_FUTURE_WING_PLOTS.length; i++) {
            const fp = ITALY_FUTURE_WING_PLOTS[i];
            const sp = worldToScreen(fp.gx, fp.gy);
            drawCrispPill(sp.x, sp.y - 14, `${fp.name} (${fp.subtitle})`, {
              compact: true,
              priority: 2,
              bg: '#FFF8EE',
              border: fp.accent,
              textColor: '#4A3322'
            });
          }
        }

        // 3) Nhãn "Mở $XX" / "Mở €XX" gọn nhẹ căn chính giữa tâm ô bàn rẻ nhất kế tiếp (Quán Chính + 4 Cánh!)
        if (cam.zoom >= 0.48) {
          const expLvNow = stNow?.expansionLv || 1;
          let nextMainTbl = null;
          for (let i = 0; i < SUSHI_TABLES.length; i++) {
            const t = SUSHI_TABLES[i];
            if ((t.reqExp || 1) > expLvNow) continue;
            if (stNow?.tables?.[t.id]?.unlocked) continue;
            if (!nextMainTbl || (t.unlockCost || 0) < (nextMainTbl.unlockCost || 0)) {
              nextMainTbl = t;
            }
          }
          if (nextMainTbl) {
            const tp = worldToScreen(nextMainTbl.gx, nextMainTbl.gy);
            drawCrispPill(tp.x, tp.y, `Mở ${formatCurrency(nextMainTbl.unlockCost, locNow)}`, {
              affordable: cashNow >= (nextMainTbl.unlockCost || 0),
              compact: true,
              priority: 2
            });
          }

          if (locNow === 0 && wings) {
            const wingList = [
              { cfg: TEPPAN_WING_CONFIG, st: wings.teppan_wing },
              { cfg: RAMEN_WING_CONFIG, st: wings.ramen_wing },
              { cfg: TEAHOUSE_WING_CONFIG, st: wings.teahouse_wing },
              { cfg: KAISEKI_WING_CONFIG, st: wings.kaiseki_wing }
            ];
            for (let w = 0; w < wingList.length; w++) {
              const wl = wingList[w];
              if (!wl.st?.unlocked) continue;
              let nextWt = null;
              for (let j = 0; j < wl.cfg.tables.length; j++) {
                const tbl = wl.cfg.tables[j];
                if (wl.st.tables?.[tbl.id]?.unlocked) continue;
                if (!nextWt || tbl.unlockCost < nextWt.unlockCost) nextWt = tbl;
              }
              if (nextWt) {
                const wp = worldToScreen(nextWt.gx, nextWt.gy);
                drawCrispPill(wp.x, wp.y, `Mở ${formatCurrency(nextWt.unlockCost, 0)}`, {
                  affordable: cashNow >= nextWt.unlockCost,
                  compact: true,
                  priority: 2
                });
              }
            }
          }

          // Nhãn bàn kế tiếp cho Sảnh Mì Tươi Pasta Fresca (loc_1)
          if (locNow === 1 && wings?.pasta_wing?.unlocked) {
            let nextPt = null;
            for (let j = 0; j < PASTA_WING_CONFIG.tables.length; j++) {
              const tbl = PASTA_WING_CONFIG.tables[j];
              if (wings.pasta_wing.tables?.[tbl.id]?.unlocked) continue;
              if (!nextPt || tbl.unlockCost < nextPt.unlockCost) nextPt = tbl;
            }
            if (nextPt) {
              const pp = worldToScreen(nextPt.gx, nextPt.gy);
              drawCrispPill(pp.x, pp.y, `Mở ${formatCurrency(nextPt.unlockCost, 1)}`, {
                affordable: cashNow >= nextPt.unlockCost,
                compact: true,
                priority: 2
              });
            }
          }
        }
      }

      // Chữ bay (+$58, +€120, +1★) ở Screen-Space full DPR — nét căng, 0 răng cưa!
      const simNow = simRef.current;
      if (simNow?.floaters) {
        const maxFl = perfProf?.maxFloatingTexts ?? 6;
        let drawnFl = 0;
        ctx.font = "800 13px 'Nunito', 'Quicksand', system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#4A3322';
        for (let i = 0; i < simNow.floaters.length && drawnFl < maxFl; i++) {
          const fl = simNow.floaters[i];
          if (!fl.active) continue;
          const wp = isoToScreen(fl.gx, fl.gy);
          const sx = Math.round((wp.x - cam.x) * cam.zoom + vw * 0.5);
          const sy = Math.round((wp.y - 56 + fl.offsetY - cam.y) * cam.zoom + vh * 0.5);
          if (sx < -60 || sx > vw + 60 || sy < -30 || sy > vh + 30) continue;
          ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
          ctx.strokeText(fl.text, sx, sy);
          ctx.fillStyle = fl.color;
          ctx.fillText(fl.text, sx, sy);
          drawnFl += 1;
        }
        ctx.globalAlpha = 1;
        lastDrawnObjs += drawnFl;
      }

      const frameMs = performance.now() - tStart;
      fpsFrames += 1;
      frameCostAccum += frameMs;
      if (now - lastBadgeTs >= 500) {
        const badgeEl = perfBadgeRef.current;
        if (badgeEl) {
          const fps = Math.round((fpsFrames * 1000) / Math.max(1, now - lastBadgeTs));
          const avgMs = (frameCostAccum / Math.max(1, fpsFrames)).toFixed(1);
          badgeEl.textContent = `FPS: ${fps} | ${avgMs}ms | Bake: ${bakeCountRef.current} | Obj: ${lastDrawnObjs}`;
        }
        fpsFrames = 0;
        frameCostAccum = 0;
        lastBadgeTs = now;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (unsubPerf) unsubPerf();
    };
  }, [simRef]);

  // Pointer Pan 1 ngón + Pinch-Zoom 2 ngón + Hit-test 1 chạm
  const handlePointerDown = (e) => {
    camAnimRef.current = null;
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
      if (Math.hypot(dx, dy) >= 10) gestureRef.current.moved = true;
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
      const consumeTapEvent = () => {
        e.stopPropagation();
        if (e.cancelable) e.preventDefault();
        lastCanvasTapOpenRef.current = performance.now();
      };
      const rect = canvasRef.current.getBoundingClientRect();
      const cam = camRef.current;
      const sx = (e.clientX - rect.left - rect.width * 0.5) / cam.zoom + cam.x;
      const sy = (e.clientY - rect.top - rect.height * 0.5) / cam.zoom + cam.y;
      const { gx, gy } = screenToIso(sx, sy);

      // 0A) PHASE 4: Chạm Nhà Đầu Tư / 3 Quản Lý / Cửa Sổ Takeaway & Bến Xe Giao Hàng!
      if (simRef.current?.investor?.active && Math.hypot(gx - INVESTOR_SPOT.gx, gy - INVESTOR_SPOT.gy) < 1.15) {
        consumeTapEvent();
        callbacksRef.current.onTapInvestor?.();
        return;
      }
      for (let i = 0; i < SUSHI_MANAGERS.length; i++) {
        const m = SUSHI_MANAGERS[i];
        if ((stateRef.current?.managers?.[m.id]?.level || 0) > 0 && Math.hypot(gx - m.spot.gx, gy - m.spot.gy) < 0.85) {
          consumeTapEvent();
          callbacksRef.current.onTapManager?.(m.id);
          return;
        }
      }
      if (
        (gx >= TAKEAWAY_AREA.x0 && gx <= TAKEAWAY_AREA.x1 && gy >= TAKEAWAY_AREA.y0 && gy <= TAKEAWAY_AREA.y1) ||
        (gx >= DELIVERY_DOCK.x0 && gx <= DELIVERY_DOCK.x1 && gy >= DELIVERY_DOCK.y0 && gy <= DELIVERY_DOCK.y1)
      ) {
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('business', 'delivery');
        return;
      }

      // 0A2) ĐẠI MỞ RỘNG 8 PHÂN KHU (loc_0 Phố Cổ & loc_1 Tuscany Ý): Chạm trực tiếp Chợ / Xưởng / VIP Sân Vườn / Bar / Đào Tạo!
      const curLoc = stateRef.current?.currentLocation || 0;
      const hasEightZones = curLoc === 0 || curLoc === 1;
      if (hasEightZones) {
        const gv = OLD_TOWN_AREAS.gardenVip;
        if (gx >= gv.x0 && gx <= gv.x1 && gy >= gv.y0 && gy <= gv.y1) {
          const gTables = getVipTablesForLocation(curLoc);
          for (let i = 0; i < gTables.length; i++) {
            if (Math.hypot(gx - gTables[i].gx, gy - gTables[i].gy) < 0.85) {
              if (simRef.current && cleanTableManually(simRef.current, gTables[i].id, callbacksRef.current)) return;
            }
          }
          consumeTapEvent();
          callbacksRef.current.onTapArea?.('dining', 'vip');
          return;
        }
        const otAreas = Object.values(OLD_TOWN_AREAS);
        for (let i = 0; i < otAreas.length; i++) {
          const area = otAreas[i];
          if (area.id === 'gardenVip') continue;
          if (gx >= area.x0 && gx <= area.x1 && gy >= area.y0 && gy <= area.y1) {
            consumeTapEvent();
            callbacksRef.current.onTapArea?.(area.panel, area.sub);
            return;
          }
        }
      }

      // 0) PHASE 2: Chạm vào 4 Khu Nông Trại (theo đúng quốc gia đang đứng!)
      const activeFarmPlots = getFarmPlotsForLocation(curLoc);
      for (let i = 0; i < activeFarmPlots.length; i++) {
        const fp = activeFarmPlots[i];
        if (gx >= fp.x0 - 0.3 && gx <= fp.x1 + 0.3 && gy >= fp.y0 - 0.3 && gy <= fp.y1 + 0.3) {
          if (simRef.current && harvestPlotManually(simRef.current, fp.id, stateRef.current, callbacksRef.current)) {
            return;
          }
          consumeTapEvent();
          callbacksRef.current.onTapArea?.('farm');
          return;
        }
      }
      // Chạm vào Tòa Nhà Kho Lạnh Độc Lập -> mở thẳng tab Kho Lạnh & Nông Dân!
      if (
        gx >= COLD_STORAGE_SPOT.x0 - 0.5 &&
        gx <= COLD_STORAGE_SPOT.x1 + 0.5 &&
        gy >= COLD_STORAGE_SPOT.y0 - 0.5 &&
        gy <= COLD_STORAGE_SPOT.y1 + 0.7
      ) {
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('farm', 'storage');
        return;
      }

      // 0B) PHASE 3: Chạm Phòng VIP Tatami cánh Tây (chỉ dùng cho loc_2..4!) / Quầy Băng Chuyền / Bếp Nóng
      if (!hasEightZones && gx >= VIP_ROOM_AREA.x0 && gx <= VIP_ROOM_AREA.x1 && gy >= VIP_ROOM_AREA.y0 && gy <= VIP_ROOM_AREA.y1) {
        for (let i = 0; i < VIP_TABLES.length; i++) {
          if (Math.hypot(gx - VIP_TABLES[i].gx, gy - VIP_TABLES[i].gy) < 0.9) {
            if (simRef.current && cleanTableManually(simRef.current, VIP_TABLES[i].id, callbacksRef.current)) return;
          }
        }
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining', 'vip');
        return;
      }
      if (gx >= KAITEN_AREA.x0 && gx <= KAITEN_AREA.x1 && gy >= KAITEN_AREA.y0 && gy <= KAITEN_AREA.y1) {
        for (let i = 0; i < KAITEN_SEATS.length; i++) {
          if (Math.hypot(gx - KAITEN_SEATS[i].gx, gy - KAITEN_SEATS[i].gy) < 0.75) {
            if (simRef.current && cleanTableManually(simRef.current, KAITEN_SEATS[i].id, callbacksRef.current)) return;
          }
        }
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining', 'kaiten');
        return;
      }
      if (gx >= HOT_KITCHEN_AREA.x0 && gx <= HOT_KITCHEN_AREA.x1 && gy >= HOT_KITCHEN_AREA.y0 && gy <= HOT_KITCHEN_AREA.y1) {
        consumeTapEvent();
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
          consumeTapEvent();
          callbacksRef.current.onTapArea?.('dining', t.id);
          return;
        }
      }
      // 2) Chạm Bếp Chính
      if (gx >= 3.0 && gx <= 12.2 && gy >= 0 && gy <= 2.6) {
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('kitchen');
        return;
      }
      // 2B) Chạm khu đất quy hoạch Mở Rộng Cấp 2 (khi đang ở Cấp 1) -> mở tab Phòng Ăn để bấm Mở Rộng!
      if ((stateRef.current?.expansionLv || 1) === 1 && gx >= 8.8 && gx <= 12.2 && gy >= 0 && gy <= 11.2) {
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining', 'main');
        return;
      }
      // 3) Chạm Lễ Tân
      if (gx >= 0.8 && gx <= 3.6 && gy >= 9.0 && gy <= 11.0) {
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining');
        return;
      }
      // 4) Chạm Bãi Đỗ Xe Lớn (16 ô)
      if (gx >= -10.8 && gx <= 2.6 && gy >= 13.4 && gy <= 17.5) {
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('staff');
        return;
      }
      // 5) PHASE 1: Chạm Sảnh Bếp Nướng Teppanyaki (loc_0: dọn đĩa bẩn 1 chạm hoặc mở Phòng Ăn -> Sảnh Teppan!)
      if (curLoc === 0 && gx >= TEPPAN_WING_CONFIG.x0 && gx <= TEPPAN_WING_CONFIG.x1 && gy >= TEPPAN_WING_CONFIG.y0 && gy <= TEPPAN_WING_CONFIG.y1 + 0.8) {
        if (stateRef.current?.wings?.teppan_wing?.unlocked && simRef.current) {
          for (let i = 0; i < TEPPAN_WING_CONFIG.tables.length; i++) {
            const tt = TEPPAN_WING_CONFIG.tables[i];
            if (Math.hypot(gx - tt.gx, gy - tt.gy) < 1.0) {
              if (cleanTeppanTableManually(simRef.current, tt.id, callbacksRef.current)) {
                consumeTapEvent();
                return;
              }
            }
          }
        }
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining', 'teppan');
        return;
      }
      // 6) PHASE 2: Chạm Quán Mì Ramen & Gyoza (loc_0 bờ Nam đường nhựa: dọn bát bẩn 1 chạm hoặc mở Phòng Ăn -> Quán Ramen!)
      if (curLoc === 0 && gx >= RAMEN_WING_CONFIG.x0 && gx <= RAMEN_WING_CONFIG.x1 && gy >= RAMEN_WING_CONFIG.y0 - 0.8 && gy <= RAMEN_WING_CONFIG.y1) {
        if (stateRef.current?.wings?.ramen_wing?.unlocked && simRef.current) {
          for (let i = 0; i < RAMEN_WING_CONFIG.tables.length; i++) {
            const rt = RAMEN_WING_CONFIG.tables[i];
            if (Math.hypot(gx - rt.gx, gy - rt.gy) < 1.05) {
              if (cleanRamenTableManually(simRef.current, rt.id, callbacksRef.current)) {
                consumeTapEvent();
                return;
              }
            }
          }
        }
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining', 'ramen');
        return;
      }
      // 7) PHASE 3: Chạm Vườn Trà Đạo & Bánh Mochi (loc_0 Bờ Nam cạnh Quán Ramen: dọn khay bẩn 1 chạm hoặc mở Phòng Ăn -> Vườn Trà!)
      if (curLoc === 0 && gx >= TEAHOUSE_WING_CONFIG.x0 && gx <= TEAHOUSE_WING_CONFIG.x1 && gy >= TEAHOUSE_WING_CONFIG.y0 - 0.8 && gy <= TEAHOUSE_WING_CONFIG.y1) {
        if (stateRef.current?.wings?.teahouse_wing?.unlocked && simRef.current) {
          for (let i = 0; i < TEAHOUSE_WING_CONFIG.tables.length; i++) {
            const mt = TEAHOUSE_WING_CONFIG.tables[i];
            if (Math.hypot(gx - mt.gx, gy - mt.gy) < 1.05) {
              if (cleanTeahouseTableManually(simRef.current, mt.id, callbacksRef.current)) {
                consumeTapEvent();
                return;
              }
            }
          }
        }
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining', 'teahouse');
        return;
      }
      // 8) PHASE 4: Chạm Sảnh Tiệc Kaiseki Ven Kênh hoặc Cầu Gỗ Đỏ Taiko-bashi (loc_0 Bờ Kênh Đông-Nam!)
      const inKaisekiHall =
        gx >= KAISEKI_WING_CONFIG.x0 - 0.5 &&
        gx <= KAISEKI_WING_CONFIG.x1 &&
        gy >= KAISEKI_WING_CONFIG.y0 &&
        gy <= KAISEKI_WING_CONFIG.y1;
      const onRedBridge = gx >= 28.8 && gx <= 35.8 && gy >= 7.3 && gy <= 9.9;
      if (curLoc === 0 && (inKaisekiHall || onRedBridge)) {
        if (inKaisekiHall && stateRef.current?.wings?.kaiseki_wing?.unlocked && simRef.current) {
          for (let i = 0; i < KAISEKI_WING_CONFIG.tables.length; i++) {
            const kt = KAISEKI_WING_CONFIG.tables[i];
            if (Math.hypot(gx - kt.gx, gy - kt.gy) < 1.05) {
              if (cleanKaisekiTableManually(simRef.current, kt.id, callbacksRef.current)) {
                consumeTapEvent();
                return;
              }
            }
          }
        }
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining', 'kaiseki');
        return;
      }
      // 9) MAP 2 PHASE 1 (loc_1): Chạm Sảnh Mì Tươi Pasta Fresca (hoặc dọn đĩa bẩn 1 chạm!)
      if (
        curLoc === 1 &&
        gx >= PASTA_WING_CONFIG.x0 &&
        gx <= PASTA_WING_CONFIG.x1 &&
        gy >= PASTA_WING_CONFIG.y0 &&
        gy <= PASTA_WING_CONFIG.y1
      ) {
        if (stateRef.current?.wings?.pasta_wing?.unlocked && simRef.current) {
          for (let i = 0; i < PASTA_WING_CONFIG.tables.length; i++) {
            const pt = PASTA_WING_CONFIG.tables[i];
            if (Math.hypot(gx - pt.gx, gy - pt.gy) < 1.05) {
              if (cleanPastaTableManually(simRef.current, pt.id, callbacksRef.current)) {
                consumeTapEvent();
                return;
              }
            }
          }
        }
        consumeTapEvent();
        callbacksRef.current.onTapArea?.('dining', 'pasta');
        return;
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
    <>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className="fixed inset-0 w-full h-full block touch-none select-none"
        style={{
          touchAction: 'none',
          overscrollBehavior: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none'
        }}
      />
      {perfDebugOn && (
        <div
          ref={perfBadgeRef}
          className="fixed right-2.5 bottom-2 z-[260] pointer-events-none px-2 py-0.5 rounded-lg bg-[#1E140E]/80 text-[#FEF08A] text-[10px] font-mono font-bold tracking-tight border border-[#FEF08A]/40"
        >
          FPS: -- | --ms | Bake: 1 | Obj: 0
        </div>
      )}
    </>
  );
});

export default SushiCanvas;
