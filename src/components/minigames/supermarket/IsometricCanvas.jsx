import React, { useEffect, useRef } from 'react';
import { getSmartCanvasDpr, subscribePerfMode, getPerfProfile } from '../../../utils/tabletPerfUtils';
import availableAssets from '../../../data/availableAssets.json';
import {
  ISO_LAYOUT,
  PARKING_SLOTS,
  ZONES,
  DEPARTMENTS,
  BRANCHES,
  getParkingSlotCoord,
  getCheckoutLaneCoord,
  getSelfCheckoutCoord,
  getDeptStarInfo,
  getDeptVisualTier,
  getDeptSingleLevelCost,
  getZoneLicenseCost,
  formatMoney,
  getTodayStr
} from './tycoonConfig';
import {
  FLOATER_POOL_SIZE,
  PARTICLE_POOL_SIZE,
  stepSimulation,
  triggerBuildingBounce
} from './tycoonEngine';
import { getDeptStockBreakdown, getWarehouseCapacity } from './supplyMarketSystem';
import {
  getCityTheme,
  drawStaticCityAndSupermarket,
  drawArchGate2D,
  drawFountain2D,
  drawBusStop2D,
  drawIsoTree2D,
  drawStreetLamp2D,
  drawTrafficLight2D,
  TRAFFIC_LIGHT_POSITIONS,
  createAmbientCityState,
  stepAmbientCity,
  drawAmbientCar2D,
  drawAmbientStroller2D,
  drawBeachWavesDynamic
} from './cityEnvironment';
import { drawBossMochi2D } from './bossMochi2D';
import { WEATHER_META, getDeptWeatherMultiplier } from './weatherSystem';
import {
  stepWeatherPool,
  drawWeatherWorldRipples,
  drawWeatherScreenAtmosphere,
  drawUmbrella2D,
  isOutdoorsInRain
} from './weatherOverlay2D';
import {
  drawPateStand2D,
  drawPateThoughtBubble2D,
  drawPartnerDropBox2D
} from './coopSupply2D';
import { drawClawMachine2D, drawVipCustomer2D } from './vipCodex2D';
import { drawFairPavilion2D, drawFairGateGarland2D } from './weekendFair2D';
import { FAIR_MAX_POINTS, getUnclaimedFairMilestones } from './weekendFairSystem';

const TILE_W = ISO_LAYOUT.tileW;
const TILE_H = ISO_LAYOUT.tileH;
const INK = '#4A3525';

// Bỏ qua hoàn toàn ảnh .webp Flow cho các vật thể môi trường (vẽ 100% bằng Vector 2D trong cityEnvironment.js!)
const SKIPPED_ENV_FLOW_SPRITES = new Set([
  'prop_tree_round',
  'prop_street_lamp',
  'prop_fountain',
  'prop_bus_stop',
  'prop_arch_gate'
]);

// Khung Offscreen Canvas Cache mở rộng bao kín 4 góc thành phố cả ở zoom 0.55x (an toàn giới hạn <16MP Safari iOS)
const BG_ORIGIN_X = -1760;
const BG_ORIGIN_Y = -580;
const BG_WORLD_W = 3520;
const BG_WORLD_H = 1920;
const MAX_CACHE_AREA = 15200000;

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

// =========================================================================
// VẼ SPRITE 3D CLAY NEO CHUẨN TÂM ĐÁY (anchorX = 0.5, anchorY ∈ [0.80, 0.88])
// Điểm (0.5 * drawW, anchorY * drawH) trên ảnh khớp 100% lên tọa độ (screenX, screenY)!
// =========================================================================
function drawIsoSprite(
  ctx,
  img,
  screenX,
  screenY,
  drawWidth,
  anchorY = 0.84,
  flipX = 1,
  scaleX = 1,
  scaleY = 1
) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const aspect = img.naturalHeight / img.naturalWidth;
  const drawW = drawWidth * scaleX;
  const drawH = drawWidth * aspect * scaleY;
  const dx = -drawW * 0.5;
  const dy = -drawH * anchorY;

  if (flipX === 1) {
    ctx.drawImage(img, screenX + dx, screenY + dy, drawW, drawH);
  } else {
    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.scale(flipX, 1);
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  }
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

  drawIsoPoly(ctx, [b4, b3, t3, t4], leftCol, stroke, 1.35);
  drawIsoPoly(ctx, [b2, b3, t3, t2], rightCol, stroke, 1.35);
  drawIsoPoly(ctx, [t1, t2, t3, t4], topCol, stroke, 1.35);
}

function drawPillLabel(ctx, x, y, text, bg = '#FFFDF9', fg = INK, border = INK, fontSize = 9.2) {
  ctx.font = `900 ${fontSize}px Nunito, sans-serif`;
  const w = ctx.measureText(text).width + 12;
  const h = fontSize + 7.5;
  const rx = x - w / 2;
  const ry = y - h / 2;

  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
}

function createStaticLayerCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') {
    try {
      return new OffscreenCanvas(w, h);
    } catch {
      // fallback
    }
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// =========================================================================
// VẼ TOÀN BỘ NỀN TĨNH THÀNH PHỐ 2D VECTOR & SIÊU THỊ VÀO 1 OFFSCREEN CANVAS (0 TỐN FPS!)
// =========================================================================
function buildStaticBackgroundCache(state, cacheDpr, overrideBranchIdx = null) {
  const pw = Math.round(BG_WORLD_W * cacheDpr);
  const ph = Math.round(BG_WORLD_H * cacheDpr);
  const canvas = createStaticLayerCanvas(pw, ph);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(cacheDpr, 0, 0, cacheDpr, -BG_ORIGIN_X * cacheDpr, -BG_ORIGIN_Y * cacheDpr);
  const renderState =
    overrideBranchIdx !== null ? { ...state, branchIndex: overrideBranchIdx } : state;
  drawStaticCityAndSupermarket(ctx, renderState, drawPillLabel);
  return canvas;
}

export default function IsometricCanvas({
  worldRef,
  stateRef,
  isCoopShift,
  isVipBoost,
  activeBuffs = {},
  zoom = 0.82,
  jumpTarget = null,
  selectedTarget = null,
  onSelectTarget,
  onActiveZoneChange,
  onVipArrive,
  onTapDeliveryVan,
  onTapVipCar,
  onTapTrash,
  onTapThief,
  onTapDrone,
  onTapBoss,
  onTapPartnerDrop,
  onTapClawMachine,
  onTapFairPavilion,
  playerRole = 'player1',
  onThiefAppear,
  onThiefCaught,
  onDroneArrive,
  onInspectorStart,
  onInspectorPass,
  onInspectorFail
}) {
  const canvasRef = useRef(null);
  const spritesRef = useRef({});
  const bgCacheRef = useRef({ key: '', canvas: null });
  const activeZoneRef = useRef('zone1');
  const ambientRef = useRef(null);
  if (!ambientRef.current) ambientRef.current = createAmbientCityState();
  const isoDebugRef = useRef(
    typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('isoDebug') === '1'
  );
  const branchPreviewRef = useRef(
    (() => {
      if (typeof window === 'undefined') return null;
      const raw = new URLSearchParams(window.location.search).get('branchPreview');
      if (raw === null) return null;
      const n = Number(raw);
      return Number.isInteger(n) && n >= 0 && n <= 5 ? n : null;
    })()
  );

  // Camera khởi tạo căn giữa đẹp từ Cổng Chào + Thu Ngân + Khu 1
  const initFocus = iso(5.0, 9.2);
  const camRef = useRef({
    x: -initFocus.x,
    y: -initFocus.y + 30,
    vx: 0,
    vy: 0,
    zoom,
    dragging: false,
    movedDist: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    velSamples: [],
    pinchDist: 0,
    jumpAnim: null
  });

  useEffect(() => {
    const cam = camRef.current;
    if (!cam.jumpAnim && cam.pinchDist === 0) {
      cam.zoom = zoom;
    }
  }, [zoom]);

  useEffect(() => {
    if (!jumpTarget) return;
    const cam = camRef.current;
    const p = iso(jumpTarget.gx, jumpTarget.gy);
    cam.vx = 0;
    cam.vy = 0;
    cam.jumpAnim = {
      startX: cam.x,
      startY: cam.y,
      startZoom: cam.zoom,
      endX: -p.x,
      endY: -p.y,
      endZoom: jumpTarget.zoom || cam.zoom,
      startMs: performance.now(),
      durMs: 380
    };
  }, [jumpTarget?.token]);

  // Preload sprite .webp cho 12 gian hàng, NPC & xe khách (BỎ QUA toàn bộ ảnh Flow môi trường — vẽ bằng Vector 2D!)
  useEffect(() => {
    const list = availableAssets?.supermarket || [];
    if (!Array.isArray(list) || list.length === 0) return;
    const base = import.meta.env.BASE_URL || './';
    const normBase = base.endsWith('/') ? base : `${base}/`;
    const cache = spritesRef.current;
    list.forEach((assetId) => {
      if (SKIPPED_ENV_FLOW_SPRITES.has(assetId)) return;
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
    onActiveZoneChange,
    onVipArrive,
    onTapDeliveryVan,
    onTapVipCar,
    onTapTrash,
    onTapThief,
    onTapDrone,
    onTapBoss,
    onTapPartnerDrop,
    onTapClawMachine,
    onTapFairPavilion,
    playerRole,
    onThiefAppear,
    onThiefCaught,
    onDroneArrive,
    onInspectorStart,
    onInspectorPass,
    onInspectorFail
  };

  // Hit-test chính xác dựa 100% theo ISO_LAYOUT (vùng chạm tối thiểu >= 32px cho Trộm & Drone!)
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
    const L = ISO_LAYOUT;

    // 1. Drone Giao Nhanh trên bầu trời
    if (world.drone) {
      const hoverZ = 68 + Math.sin(world.drone.phase || 0) * 6;
      const dp = iso(world.drone.gx, world.drone.gy, hoverZ);
      if (Math.hypot(wx - dp.x, wy - dp.y) <= 46) {
        if (p.onTapDrone) p.onTapDrone();
        return;
      }
    }

    // 2. Kẻ Trộm Vặt (vùng chạm rộng >= 34px màn hình!)
    if (world.thief) {
      const tp = iso(world.thief.gx, world.thief.gy, 12);
      const screenHitDist = Math.hypot((wx - tp.x) * cam.zoom, (wy - tp.y) * cam.zoom);
      if (screenHitDist <= 34 || Math.hypot(gx - world.thief.gx, gy - world.thief.gy) <= 1.3) {
        if (p.onTapThief) p.onTapThief();
        return;
      }
    }

    // 2b. Sếp Mochi Tuần Tra (chạm >= 28px -> kích hoạt Chạy Nước Rút x2 tốc độ 10s!)
    if (world.bossMochi) {
      const bp = iso(world.bossMochi.gx, world.bossMochi.gy, 14);
      const screenHitDist = Math.hypot((wx - bp.x) * cam.zoom, (wy - bp.y) * cam.zoom);
      if (screenHitDist <= 30 || Math.hypot(gx - world.bossMochi.gx, gy - world.bossMochi.gy) <= 0.95) {
        if (p.onTapBoss) p.onTapBoss();
        return;
      }
    }

    // 2c. Hộp Quà Tiếp Tế Cặp Đôi (Partner Drop trên quảng trường trước cổng — vùng chạm >= 36px!)
    const activeDrop = state.coopSupply?.partnerDrop;
    const dropVisible =
      activeDrop &&
      !activeDrop.claimed &&
      (activeDrop.fromRole !== p.playerRole || activeDrop.fromRole === 'preview');
    if (dropVisible) {
      const dp = iso(L.partnerDropSpot.gx, L.partnerDropSpot.gy, 14);
      const screenHitDist = Math.hypot((wx - dp.x) * cam.zoom, (wy - dp.y) * cam.zoom);
      if (
        screenHitDist <= 36 ||
        Math.hypot(gx - L.partnerDropSpot.gx, gy - L.partnerDropSpot.gy) <= 1.15
      ) {
        triggerBuildingBounce(world, 'partner_drop');
        if (p.onTapPartnerDrop) p.onTapPartnerDrop();
        return;
      }
    }

    // 2d. Quầy Ký Gửi Pate Nhà Làm Độc Quyền (góc trái sảnh — vùng chạm >= 34px!)
    {
      const pp = iso(L.pateStand.gx, L.pateStand.gy, 12);
      const screenHitDist = Math.hypot((wx - pp.x) * cam.zoom, (wy - pp.y) * cam.zoom);
      if (
        screenHitDist <= 34 ||
        Math.hypot(gx - L.pateStand.gx, gy - L.pateStand.gy) <= 1.05
      ) {
        triggerBuildingBounce(world, 'pate_stand');
        if (p.onSelectTarget) p.onSelectTarget({ type: 'pateStand' });
        return;
      }
    }

    // 2e. Máy Gắp Thú Mochi 2D (góc phải sảnh — vùng chạm >= 32px!)
    {
      const cp = iso(L.clawMachineSpot.gx, L.clawMachineSpot.gy, 16);
      const screenHitDist = Math.hypot((wx - cp.x) * cam.zoom, (wy - cp.y) * cam.zoom);
      if (
        screenHitDist <= 34 ||
        Math.hypot(gx - L.clawMachineSpot.gx, gy - L.clawMachineSpot.gy) <= 1.0
      ) {
        triggerBuildingBounce(world, 'claw_machine');
        if (p.onTapClawMachine) p.onTapClawMachine();
        return;
      }
    }

    // 2f. Gian Hàng Hội Chợ Cuối Tuần 48h (chỉ hiện khi Hội Chợ đang mở — vùng chạm >= 36px!)
    if (p.activeBuffs?.fairSchedule?.isActive) {
      const fp = iso(L.fairPavilionSpot.gx, L.fairPavilionSpot.gy, 16);
      const screenHitDist = Math.hypot((wx - fp.x) * cam.zoom, (wy - fp.y) * cam.zoom);
      if (
        screenHitDist <= 38 ||
        Math.hypot(gx - L.fairPavilionSpot.gx, gy - L.fairPavilionSpot.gy) <= 1.25
      ) {
        triggerBuildingBounce(world, 'fair_pavilion');
        if (p.onTapFairPavilion) p.onTapFairPavilion();
        return;
      }
    }

    // 3. Rác trên sàn
    for (const tr of world.trashes) {
      if (Math.hypot(gx - tr.gx, gy - tr.gy) <= 0.95) {
        if (p.onTapTrash) p.onTapTrash(tr.id);
        return;
      }
    }

    // 4. Xe Limousine VIP
    if (world.vipActive && Math.hypot(gx - L.road.vipStopGx, gy - L.road.vipStopGy) < 1.6) {
      if (p.onTapVipCar) p.onTapVipCar();
      return;
    }

    // 5. Khu Kho & Vịnh Xe Tải Giao Hàng
    const db = L.deliveryBay;
    if (gx >= db.minX && gx <= db.maxX && gy >= db.minY && gy <= db.maxY) {
      triggerBuildingBounce(world, 'delivery');
      if (world.deliveryProgress >= 1 && p.onTapDeliveryVan) {
        p.onTapDeliveryVan();
      } else if (p.onSelectTarget) {
        p.onSelectTarget({ type: 'delivery' });
      }
      return;
    }

    // 6. Khu 2 / Khu 3 chưa mở
    if (!state.zones?.zone2 && gx >= L.zones.zone2.minX && gx < 0 && gy >= 0 && gy <= L.zones.zone2.maxY) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'zone', id: 'zone2' });
      return;
    }
    if (!state.zones?.zone3 && gx > 10 && gx <= L.zones.zone3.maxX && gy >= 0 && gy <= L.zones.zone3.maxY) {
      if (p.onSelectTarget) p.onSelectTarget({ type: 'zone', id: 'zone3' });
      return;
    }

    // 7. 12 Gian hàng (cùng tâm (dept.gx, dept.gy) với bệ vàng và sprite .webp!)
    for (const dept of DEPARTMENTS) {
      if (!state.zones?.[dept.zone]) continue;
      if (Math.abs(gx - dept.gx) <= 1.35 && Math.abs(gy - dept.gy) <= 1.1) {
        triggerBuildingBounce(world, `dept_${dept.id}`);
        if (p.onSelectTarget) p.onSelectTarget({ type: 'department', id: dept.id });
        return;
      }
    }

    // 8. Sảnh Thanh Toán (bên trong tường mặt tiền gy: 7.2..10.6)
    const hallMinX = state.zones?.zone2 ? L.zones.zone2.minX : L.zones.zone1.minX;
    const hallMaxX = state.zones?.zone3 ? L.zones.zone3.maxX : L.zones.zone1.maxX;
    if (gx >= hallMinX && gx <= hallMaxX && gy >= L.hall.minY && gy <= L.hall.maxY) {
      triggerBuildingBounce(world, 'checkout');
      if (p.onSelectTarget) p.onSelectTarget({ type: 'checkout' });
      return;
    }

    // 9. Bãi Đỗ Xe 2 cánh (40 ô)
    const lw = L.parking.leftWing;
    const rw = L.parking.rightWing;
    if (
      (gx >= lw.minX && gx <= lw.maxX && gy >= lw.minY && gy <= lw.maxY) ||
      (gx >= rw.minX && gx <= rw.maxX && gy >= rw.minY && gy <= rw.maxY)
    ) {
      triggerBuildingBounce(world, 'parking');
      if (p.onSelectTarget) p.onSelectTarget({ type: 'parking' });
      return;
    }

    if (p.onSelectTarget) p.onSelectTarget(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    let rafId = 0;
    let lastTime = performance.now();
    let zoneCheckAccum = 0;
    let logicalW = window.innerWidth;
    let logicalH = Math.max(window.innerHeight, document.documentElement.clientHeight);

    const resize = () => {
      const dpr = getSmartCanvasDpr();
      const vvH = window.visualViewport ? window.visualViewport.height : 0;
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, document.documentElement.clientHeight, vvH);
      logicalW = w;
      logicalH = h;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = getPerfProfile().smoothingQuality || 'medium';
    };
    resize();
    window.addEventListener('resize', resize);
    const unsubPerf = subscribePerfMode(() => resize());
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resize);
    }

    const getBounceScale = (world, key, now) => {
      const start = world.bounceMap[key];
      if (!start) return { sx: 1, sy: 1 };
      const elapsed = now - start;
      if (elapsed >= 220) {
        delete world.bounceMap[key];
        return { sx: 1, sy: 1 };
      }
      const wave = Math.sin((elapsed / 220) * Math.PI);
      return { sx: 1 + wave * 0.06, sy: 1 + wave * 0.06 };
    };

    const render = (now) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(render);
        return;
      }
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(Math.max(0, rawDt), 0.05);
      lastTime = now;

      const state = stateRef.current;
      const world = worldRef.current;
      const cam = camRef.current;
      const p = propsRef.current;
      const spCache = spritesRef.current;
      const L = ISO_LAYOUT;

      // 1. Bước mô phỏng 60fps
      stepSimulation(world, state, dt, {
        isCoopShift: p.isCoopShift,
        isVipBoost: p.isVipBoost,
        activeBuffs: p.activeBuffs,
        onVipArrive: p.onVipArrive,
        onThiefAppear: p.onThiefAppear,
        onThiefCaught: p.onThiefCaught,
        onDroneArrive: p.onDroneArrive,
        onInspectorStart: p.onInspectorStart,
        onInspectorPass: p.onInspectorPass,
        onInspectorFail: p.onInspectorFail
      });
      stepAmbientCity(ambientRef.current, dt);
      const currentWeatherType = p.activeBuffs?.weatherType || 'sunny';
      stepWeatherPool(world.weatherPool, currentWeatherType, dt);

      const W = logicalW;
      const H = logicalH;

      // 2. Camera Momentum Pan & easeOutCubic Quick Jump (giữ chặt khung nhìn 100% trong ô phố cả ở zoom 0.55x!)
      const halfViewW = (W * 0.5) / Math.max(0.55, cam.zoom);
      const halfViewH = (H * 0.5) / Math.max(0.55, cam.zoom);
      const minCamX = Math.max(-780, -(BG_ORIGIN_X + BG_WORLD_W) + halfViewW + 24);
      const maxCamX = Math.min(780, -BG_ORIGIN_X - halfViewW - 24);
      const minCamY = Math.max(-560, -(BG_ORIGIN_Y + BG_WORLD_H) + halfViewH + 24);
      const maxCamY = Math.min(180, -BG_ORIGIN_Y - halfViewH - 24);

      if (cam.jumpAnim && !cam.dragging) {
        const anim = cam.jumpAnim;
        const t = Math.min(1, (now - anim.startMs) / anim.durMs);
        const ease = 1 - Math.pow(1 - t, 3);
        cam.x = anim.startX + (anim.endX - anim.startX) * ease;
        cam.y = anim.startY + (anim.endY - anim.startY) * ease;
        cam.zoom = anim.startZoom + (anim.endZoom - anim.startZoom) * ease;
        if (t >= 1) cam.jumpAnim = null;
      } else if (!cam.dragging) {
        cam.x += cam.vx * dt;
        cam.y += cam.vy * dt;
        const friction = Math.pow(0.92, dt * 60);
        cam.vx *= friction;
        cam.vy *= friction;
        if (Math.abs(cam.vx) < 1) cam.vx = 0;
        if (Math.abs(cam.vy) < 1) cam.vy = 0;

        if (minCamX <= maxCamX) {
          if (cam.x < minCamX) {
            cam.x += (minCamX - cam.x) * Math.min(1, dt * 12);
            cam.vx *= 0.6;
          } else if (cam.x > maxCamX) {
            cam.x += (maxCamX - cam.x) * Math.min(1, dt * 12);
            cam.vx *= 0.6;
          }
        }
        if (minCamY <= maxCamY) {
          if (cam.y < minCamY) {
            cam.y += (minCamY - cam.y) * Math.min(1, dt * 12);
            cam.vy *= 0.6;
          } else if (cam.y > maxCamY) {
            cam.y += (maxCamY - cam.y) * Math.min(1, dt * 12);
            cam.vy *= 0.6;
          }
        }
      }

      // Auto-highlight thanh Quick Jump
      zoneCheckAccum += dt;
      if (zoneCheckAccum >= 0.22) {
        zoneCheckAccum = 0;
        const centerGrid = invIso(-cam.x, -cam.y);
        let bestId = 'zone1';
        let bestD = Infinity;
        for (const zc of L.zoneCenters) {
          const d = Math.hypot(centerGrid.gx - zc.gx, centerGrid.gy - zc.gy);
          if (d < bestD) {
            bestD = d;
            bestId = zc.id;
          }
        }
        if (bestId !== activeZoneRef.current) {
          activeZoneRef.current = bestId;
          if (p.onActiveZoneChange) p.onActiveZoneChange(bestId);
        }
      }

      const bIdx = branchPreviewRef.current !== null ? branchPreviewRef.current : state.branchIndex || 0;
      const branch = BRANCHES[bIdx] || BRANCHES[0];
      const cityTheme = getCityTheme(bIdx);
      const isTokyoNight = cityTheme.isNight;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, branch.bgTop);
      skyGrad.addColorStop(1, branch.bgBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Nâng độ nét Retina (dpr <= 2) nhưng tự động kẹp an toàn < 15.2MP cho Safari iOS!
      const desiredDpr = getSmartCanvasDpr();
      const cacheDpr = Number(
        Math.min(desiredDpr, Math.sqrt(MAX_CACHE_AREA / (BG_WORLD_W * BG_WORLD_H))).toFixed(2)
      );
      const cacheKey = `city2d_${bIdx}_${Boolean(state.zones?.zone2)}_${Boolean(
        state.zones?.zone3
      )}_${state.parking?.slots || 4}_${cacheDpr}`;
      if (bgCacheRef.current.key !== cacheKey) {
        bgCacheRef.current = {
          key: cacheKey,
          canvas: buildStaticBackgroundCache(state, cacheDpr, branchPreviewRef.current)
        };
      }

      const isVisible = (wx, wy, margin = 130) => {
        const sx = (wx + cam.x) * cam.zoom + W / 2;
        const sy = (wy + cam.y) * cam.zoom + H / 2;
        return sx >= -margin && sx <= W + margin && sy >= -margin && sy <= H + margin;
      };

      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(cam.x, cam.y);

      // 3. VẼ NỀN TĨNH THÀNH PHỐ 2D VECTOR CHỈ BẰNG 1 DRAW CALL!
      if (bgCacheRef.current.canvas) {
        ctx.drawImage(
          bgCacheRef.current.canvas,
          BG_ORIGIN_X,
          BG_ORIGIN_Y,
          BG_WORLD_W,
          BG_WORLD_H
        );
      }

      // Sóng nước biển vỗ nhẹ ở Chi nhánh 4 (Đại Lộ Biển Đảo)
      if (cityTheme.isBeach) {
        drawBeachWavesDynamic(ctx, now);
      }
      // Gợn nước mưa Isometric trên mặt đường nhựa & bãi đỗ xe
      drawWeatherWorldRipples(ctx, world.weatherPool, isVisible, isTokyoNight);

      const sel = p.selectedTarget;
      const pulseAlpha = 0.22 + Math.sin(now / 260) * 0.1;
      const hallMinX = state.zones?.zone2 ? L.zones.zone2.minX : L.zones.zone1.minX;
      const hallMaxX = state.zones?.zone3 ? L.zones.zone3.maxX : L.zones.zone1.maxX;

      if (sel?.type === 'parking') {
        const lw = L.parking.leftWing;
        const rw = L.parking.rightWing;
        drawIsoRect(ctx, lw.minX, lw.minY, lw.maxX - lw.minX, lw.maxY - lw.minY, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.8);
        drawIsoRect(ctx, rw.minX, rw.minY, rw.maxX - rw.minX, rw.maxY - rw.minY, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.8);
      }
      if (sel?.type === 'delivery') {
        const db = L.deliveryBay;
        drawIsoRect(ctx, db.minX, db.minY, db.maxX - db.minX, db.maxY - db.minY, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.8);
      }
      if (sel?.type === 'checkout') {
        drawIsoRect(ctx, 0.2, L.hall.minY + 0.15, 9.6, L.hall.maxY - L.hall.minY - 0.3, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.8);
      }

      // Viền sáng mái siêu thị khi bật Flash Sale / Kỹ năng Quản lý
      const anyBoostActive =
        p.activeBuffs?.rushHourActive ||
        p.activeBuffs?.zone1SpeedActive ||
        p.activeBuffs?.zone2DiscountActive ||
        p.activeBuffs?.zone3TipActive;
      if (anyBoostActive) {
        const glowAlpha = 0.32 + Math.sin(now / 220) * 0.16;
        const rA = iso(hallMinX, -0.15, 37);
        const rB = iso(hallMaxX, -0.15, 37);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 102, ${glowAlpha})`;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rA.x, rA.y);
        ctx.lineTo(rB.x, rB.y);
        ctx.stroke();
        ctx.restore();
      }

      // Nhãn mở rộng Khu 2 / Khu 3
      if (!state.zones?.zone2) {
        const z2c = iso(-4.5, 3.6);
        if (isVisible(z2c.x, z2c.y, 180)) {
          const z2Def = ZONES[1];
          const z2Cost = getZoneLicenseCost(z2Def, state);
          drawPillLabel(ctx, z2c.x, z2c.y - 10, 'MỞ RỘNG KHU 2 (CÁNH TRÁI)', '#FFB7C5', INK, INK, 9);
          drawPillLabel(ctx, z2c.x, z2c.y + 10, `Giấy phép $${formatMoney(z2Cost)} • ★${z2Def.reqStars}`, '#FFE082', INK, INK, 8.8);
        }
      }
      if (!state.zones?.zone3) {
        const z3c = iso(14.5, 3.6);
        if (isVisible(z3c.x, z3c.y, 180)) {
          const z3Def = ZONES[2];
          const z3Cost = getZoneLicenseCost(z3Def, state);
          drawPillLabel(ctx, z3c.x, z3c.y - 10, 'MỞ RỘNG KHU 3 (CÁNH PHẢI)', '#C792EA', '#FFFDF9', INK, 9);
          drawPillLabel(ctx, z3c.x, z3c.y + 10, `Giấy phép $${formatMoney(z3Cost)} • ★${z3Def.reqStars}`, '#FFE082', INK, INK, 8.8);
        }
      }

      // Ô sàn mờ rất nhẹ đánh dấu vị trí làn thu ngân / tự thanh toán chưa mở (bên trong sảnh, KHÔNG giống vạch sang đường!)
      const lanes = state.checkout?.lanes || 1;
      for (let l = lanes; l < 10; l++) {
        const lp = getCheckoutLaneCoord(l);
        const sc = iso(lp.gx, lp.gy);
        if (!isVisible(sc.x, sc.y, 80)) continue;
        drawIsoRect(ctx, lp.gx - 0.25, lp.gy - 0.25, 0.5, 0.5, 'rgba(203,213,225,0.22)', 'rgba(148,163,184,0.35)', 0.9);
      }
      const kiosks = state.selfCheckout?.kiosks || 0;
      for (let k = kiosks; k < 4; k++) {
        const kp = getSelfCheckoutCoord(k);
        const sc = iso(kp.gx, kp.gy);
        if (!isVisible(sc.x, sc.y, 80)) continue;
        drawIsoRect(ctx, kp.gx - 0.22, kp.gy - 0.2, 0.44, 0.4, 'rgba(56,189,248,0.12)', 'rgba(56,189,248,0.32)', 0.9);
      }

      // 4. RÁC THẢI TRÊN SÀN
      world.trashes.forEach((tr) => {
        const tp = iso(tr.gx, tr.gy, 0);
        if (!isVisible(tp.x, tp.y, 50)) return;
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y, 6.5, 3.8, 0, 0, Math.PI * 2);
        ctx.fillStyle = tr.kind === 0 ? '#A37B5C' : tr.kind === 1 ? '#D97706' : '#94A3B8';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.arc(tp.x + 3.5, tp.y - 3.5 + Math.sin(now / 260) * 1.1, 2.0, 0, Math.PI * 2);
        ctx.fill();
      });

      // 5. DANH SÁCH VẼ THỐNG NHẤT CHUẨN Y-SORTING THEO DEPTH = gx + gy (ĐIỂM NEO ĐÁY)!
      // Gồm: Tường Mặt Tiền, Cổng Chào, 12 Quầy, Thu Ngân + Nhân viên, Tự Thanh Toán, Đài Phun, Trạm Bus, Cây, Đèn, Xe & Toàn bộ NPC!
      const drawables = [];
      const pushDrawable = (kind, gx, gy, obj, depthBias = 0) => {
        drawables.push({ kind, depth: gx + gy + depthBias, obj });
      };

      // 5a. Bức tường mặt tiền tại gy = 10.6 (chừa cửa ra vào gx: 3.8..6.2 — chia nhỏ đoạn để Y-sort chính xác!)
      const pushWallStrip = (startGx, endGx, topCol) => {
        const step = 1.9;
        for (let x = startGx; x < endGx - 0.01; x += step) {
          const w = Math.min(step, endGx - x);
          const midX = x + w * 0.5;
          const pt = iso(midX, L.hall.frontWallY);
          if (isVisible(pt.x, pt.y, 120)) {
            pushDrawable('front_wall', midX, L.hall.frontWallY, { gx: x, gw: w, topCol });
          }
        }
      };
      if (state.zones?.zone2) pushWallStrip(L.zones.zone2.minX, 0, '#FFB7C5');
      pushWallStrip(0, L.hall.doorMinX, branch.roofColor);
      pushWallStrip(L.hall.doorMaxX, 10.0, branch.roofColor);
      if (state.zones?.zone3) pushWallStrip(10.0, L.zones.zone3.maxX, '#C792EA');

      // 5b. Cổng Chào Siêu Thị (prop_arch_gate) lồng khít ngay giữa khoảng hở tường mặt tiền (5.0, 10.6)!
      const gatePt = iso(L.gate.gx, L.gate.gy);
      if (isVisible(gatePt.x, gatePt.y, 150)) {
        pushDrawable('prop_gate', L.gate.gx, L.gate.gy, L.gate, 0.08);
      }

      // 5c. 10 Làn Thu Ngân & 4 Máy Tự Thanh Toán (HOÀN TOÀN BÊN TRONG SIÊU THỊ!)
      for (let l = 0; l < lanes; l++) {
        const lp = getCheckoutLaneCoord(l);
        const sc = iso(lp.gx, lp.gy);
        if (!isVisible(sc.x, sc.y, 90)) continue;
        pushDrawable('checkout_lane', lp.gx, lp.gy, lp);
      }
      for (let k = 0; k < kiosks; k++) {
        const kp = getSelfCheckoutCoord(k);
        const sc = iso(kp.gx, kp.gy);
        if (!isVisible(sc.x, sc.y, 90)) continue;
        pushDrawable('self_checkout', kp.gx, kp.gy, kp);
      }

      // 5d. 12 Gian hàng
      DEPARTMENTS.forEach((dept) => {
        if (!state.zones?.[dept.zone]) return;
        const centerPt = iso(dept.gx, dept.gy);
        if (!isVisible(centerPt.x, centerPt.y, 160)) return;
        pushDrawable('dept', dept.gx, dept.gy, dept);
      });

      // 5e. Đài Phun Nước 2D ở Quảng trường tròn góc phải (CN6 Hoàng Kim có đài phun đôi!)
      const fountPt = iso(L.fountain.gx, L.fountain.gy);
      if (isVisible(fountPt.x, fountPt.y, 120)) {
        pushDrawable('prop_fountain', L.fountain.gx, L.fountain.gy, L.fountain);
      }
      if (cityTheme.isGold) {
        const fountL = iso(-2.4, L.fountain.gy);
        if (isVisible(fountL.x, fountL.y, 120)) {
          pushDrawable('prop_fountain', -2.4, L.fountain.gy, { gx: -2.4, gy: L.fountain.gy });
        }
      }

      // 5f. Trạm Xe Bus Du Lịch 2D (Chi nhánh 2+)
      if (bIdx >= 1) {
        const bs = L.busStop;
        const bsPt = iso(bs.shelterGx, bs.shelterGy);
        if (isVisible(bsPt.x, bsPt.y, 130)) {
          pushDrawable('prop_bus_stop', bs.shelterGx, bs.shelterGy, { gx: bs.shelterGx, gy: bs.shelterGy });
        }
      }

      // 5g. Cây Xanh 2D, Đèn Đường 2D & Đèn Giao Thông 4 góc ngã tư
      const treeStyles = ['round', 'pine', 'round', 'shrub', 'pine', 'round', 'round', 'pine'];
      L.trees.forEach((tp, idx) => {
        const pt = iso(tp.gx, tp.gy);
        if (isVisible(pt.x, pt.y, 110)) {
          pushDrawable('prop_tree', tp.gx, tp.gy, { ...tp, style: treeStyles[idx % treeStyles.length], idx });
        }
      });
      L.lamps.forEach((lp) => {
        const pt = iso(lp.gx, lp.gy);
        if (isVisible(pt.x, pt.y, 110)) pushDrawable('prop_lamp', lp.gx, lp.gy, lp);
      });
      TRAFFIC_LIGHT_POSITIONS.forEach((tl) => {
        const pt = iso(tl.gx, tl.gy);
        if (isVisible(pt.x, pt.y, 100)) pushDrawable('traffic_light', tl.gx, tl.gy, tl);
      });

      // 5g-b. Quầy Ký Gửi "Pate Nhà Làm Độc Quyền" (góc trái sảnh nội bộ) & Hộp Quà Tiếp Tế (quảng trường trước cổng)
      {
        const psPt = iso(L.pateStand.gx, L.pateStand.gy);
        if (isVisible(psPt.x, psPt.y, 120)) {
          pushDrawable('pate_stand', L.pateStand.gx, L.pateStand.gy, state.coopSupply?.pateStand || {});
        }
        const cmPt = iso(L.clawMachineSpot.gx, L.clawMachineSpot.gy);
        if (isVisible(cmPt.x, cmPt.y, 120)) {
          pushDrawable('claw_machine', L.clawMachineSpot.gx, L.clawMachineSpot.gy, state.vipCodex || {});
        }
        const activeDrop = state.coopSupply?.partnerDrop;
        const dropVisible =
          activeDrop &&
          !activeDrop.claimed &&
          (activeDrop.fromRole !== p.playerRole || activeDrop.fromRole === 'preview');
        if (dropVisible) {
          const pdPt = iso(L.partnerDropSpot.gx, L.partnerDropSpot.gy);
          if (isVisible(pdPt.x, pdPt.y, 120)) {
            pushDrawable('partner_drop', L.partnerDropSpot.gx, L.partnerDropSpot.gy, activeDrop, 0.15);
          }
        }
        if (p.activeBuffs?.fairSchedule?.isActive) {
          const fvPt = iso(L.fairPavilionSpot.gx, L.fairPavilionSpot.gy);
          if (isVisible(fvPt.x, fvPt.y, 140)) {
            pushDrawable('fair_pavilion', L.fairPavilionSpot.gx, L.fairPavilionSpot.gy, {
              themeId: p.activeBuffs.fairSchedule.theme?.id || 'night_market',
              fairState: state.weekendFair
            });
          }
        }
      }

      // 5h. Xe tải giao hàng (nằm gọn trong vịnh xi-măng cánh trái)
      const vanY = world.deliveryVanY ?? L.deliveryBay.vanGy;
      const vanScreen = iso(world.deliveryVanX, vanY);
      if (isVisible(vanScreen.x, vanScreen.y, 140)) {
        pushDrawable('van', world.deliveryVanX, vanY, { gx: world.deliveryVanX, gy: vanY });
      }

      // 5i. Xe Bus Du Lịch & Xe Limousine VIP
      if (world.bus && world.bus.state !== 'idle') {
        const bp = iso(world.bus.gx, world.bus.gy);
        if (isVisible(bp.x, bp.y, 150)) pushDrawable('bus', world.bus.gx, world.bus.gy, world.bus);
      }
      if (world.vipActive) {
        const vp = iso(L.road.vipStopGx, L.road.vipStopGy);
        if (isVisible(vp.x, vp.y, 140)) {
          pushDrawable('vip', L.road.vipStopGx, L.road.vipStopGy, {
            gx: L.road.vipStopGx,
            gy: L.road.vipStopGy
          });
        }
      }

      // 5j. Xe hơi, Nhịp sống đại lộ (xe ngoài làn & cư dân đi dạo vỉa hè đối diện), Khách & NPC
      world.cars.forEach((c) => {
        const sp = iso(c.gx, c.gy);
        if (isVisible(sp.x, sp.y, 90)) pushDrawable('car', c.gx, c.gy, c);
      });
      if (ambientRef.current) {
        ambientRef.current.cars.forEach((ac) => {
          const sp = iso(ac.gx, ac.gy);
          if (isVisible(sp.x, sp.y, 85)) pushDrawable('ambient_car', ac.gx, ac.gy, ac);
        });
        ambientRef.current.strollers.forEach((st) => {
          const sp = iso(st.gx, st.gy);
          if (isVisible(sp.x, sp.y, 70)) pushDrawable('ambient_stroller', st.gx, st.gy, st);
        });
      }
      world.shoppers.forEach((s) => {
        const sp = iso(s.gx, s.gy);
        if (isVisible(sp.x, sp.y, 80)) pushDrawable('shopper', s.gx, s.gy, s);
      });
      world.janitors.forEach((j) => {
        const sp = iso(j.gx, j.gy);
        if (isVisible(sp.x, sp.y, 80)) pushDrawable('janitor', j.gx, j.gy, j);
      });
      world.guards.forEach((g) => {
        const sp = iso(g.gx, g.gy);
        if (isVisible(sp.x, sp.y, 80)) pushDrawable('guard', g.gx, g.gy, g);
      });
      if (world.thief) {
        const sp = iso(world.thief.gx, world.thief.gy);
        if (isVisible(sp.x, sp.y, 90)) pushDrawable('thief', world.thief.gx, world.thief.gy, world.thief);
      }
      if (world.inspector) {
        const sp = iso(world.inspector.gx, world.inspector.gy);
        if (isVisible(sp.x, sp.y, 90)) pushDrawable('inspector', world.inspector.gx, world.inspector.gy, world.inspector);
      }
      if (world.bossMochi) {
        const sp = iso(world.bossMochi.gx, world.bossMochi.gy);
        if (isVisible(sp.x, sp.y, 100)) {
          pushDrawable('boss_mochi', world.bossMochi.gx, world.bossMochi.gy, world.bossMochi, 0.05);
        }
      }

      drawables.sort((a, b) => a.depth - b.depth);

      const checkoutImg = spCache.checkout_counter || null;
      const staffImg = spCache.npc_staff || null;
      const selfKioskImg = spCache.prop_self_checkout || null;
      const checkoutBounce = getBounceScale(world, 'checkout', now);

      // Helper vẽ NPC (đã thu nhỏ ~22–25%, neo chuẩn đáy anchorY = 0.86!)
      const drawNpcSpriteOrFallback = (sp, spriteKey, fallbackColor, phase, flipX = 1, spriteW = 22, isTall = false) => {
        const hop = Math.abs(Math.sin(phase || 0)) * 2.1;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y + 1, 5.8, 2.6, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(74,53,37,0.20)';
        ctx.fill();

        const img = spCache[spriteKey];
        if (drawIsoSprite(ctx, img, sp.x, sp.y - hop, spriteW, 0.86, flipX || 1)) {
          return true;
        }

        const sway = Math.sin(phase || 0) * 0.05;
        ctx.save();
        ctx.translate(sp.x, sp.y - hop);
        ctx.rotate(sway);
        const bh = isTall ? 10 : 8.5;
        const bw = isTall ? 8 : 7;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -bh - 1, bw, bh, 3.5);
        ctx.fillStyle = fallbackColor;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -bh - 3.8, isTall ? 3.8 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFE4C4';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return false;
      };

      drawables.forEach(({ kind, obj }) => {
        if (kind === 'front_wall') {
          // Bức tường mặt tiền trắng-xanh có viền mái & cửa kính showroom
          drawIsoBox(ctx, obj.gx, L.hall.frontWallY - 0.24, obj.gw, 0.24, 18, obj.topCol, '#E8F4FA', '#CDE6F5', INK);
        } else if (kind === 'prop_gate') {
          // Cổng Chào 2D Vector hiện đại: cửa kính trượt tự động + mái vòm + hộp đèn tai mèo Mochi + viền LED!
          drawArchGate2D(ctx, obj.gx, obj.gy, cityTheme, world.doorOpenAmount, anyBoostActive, now);
          if (p.activeBuffs?.fairSchedule?.isActive) {
            drawFairGateGarland2D(
              ctx,
              obj.gx,
              obj.gy,
              p.activeBuffs.fairSchedule.theme?.id || 'night_market',
              now
            );
          }
        } else if (kind === 'checkout_lane') {
          const cp = iso(obj.gx, obj.gy);
          const sp = iso(obj.gx - 0.26, obj.gy - 0.12);
          if (!drawIsoSprite(ctx, staffImg, sp.x, sp.y, 18, 0.86, 1)) {
            ctx.beginPath();
            ctx.arc(sp.x, sp.y - 11, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = '#FFE082';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
          if (!drawIsoSprite(ctx, checkoutImg, cp.x, cp.y, 40, 0.8, 1, checkoutBounce.sx, checkoutBounce.sy)) {
            drawIsoBox(ctx, obj.gx - 0.3, obj.gy - 0.22, 0.6, 0.44, 11, '#88C9A1', '#E6BD8E', '#C9986B', INK);
          }
        } else if (kind === 'self_checkout') {
          const kp = iso(obj.gx, obj.gy);
          if (!drawIsoSprite(ctx, selfKioskImg, kp.x, kp.y, 32, 0.84, 1, checkoutBounce.sx, checkoutBounce.sy)) {
            drawIsoBox(ctx, obj.gx - 0.22, obj.gy - 0.18, 0.44, 0.36, 14, '#38BDF8', '#E0F2FE', '#7DD3FC', INK);
          }
        } else if (kind === 'pate_stand') {
          drawPateStand2D(
            ctx,
            L.pateStand.gx,
            L.pateStand.gy,
            obj,
            now,
            sel?.type === 'pateStand',
            drawPillLabel
          );
        } else if (kind === 'claw_machine') {
          const todayKey = getTodayStr();
          const hasClawBadge =
            (obj?.tokens || 0) > 0 || (obj?.dailyFreeDate || '') !== todayKey;
          drawClawMachine2D(
            ctx,
            L.clawMachineSpot.gx,
            L.clawMachineSpot.gy,
            hasClawBadge,
            now,
            false,
            drawPillLabel
          );
        } else if (kind === 'partner_drop') {
          drawPartnerDropBox2D(
            ctx,
            L.partnerDropSpot.gx,
            L.partnerDropSpot.gy,
            obj,
            now,
            drawPillLabel
          );
        } else if (kind === 'fair_pavilion') {
          const fPts = obj.fairState?.points || 0;
          const fPct = Math.min(100, (fPts / FAIR_MAX_POINTS) * 100);
          const hasUnclaimed = getUnclaimedFairMilestones(obj.fairState).length > 0;
          drawFairPavilion2D(
            ctx,
            L.fairPavilionSpot.gx,
            L.fairPavilionSpot.gy,
            obj.themeId,
            fPct,
            hasUnclaimed,
            now,
            drawPillLabel
          );
        } else if (kind === 'prop_fountain') {
          // Đài Phun Nước 2D Vector có sóng gợn & tia nước động!
          drawFountain2D(ctx, obj.gx, obj.gy, cityTheme, now);
        } else if (kind === 'prop_bus_stop') {
          // Trạm Xe Bus 2D Vector mái kính xanh nghiêng + ghế gỗ + cột biển báo!
          drawBusStop2D(ctx, obj.gx, obj.gy, cityTheme);
          const lbl = iso(obj.gx, obj.gy, 34);
          drawPillLabel(ctx, lbl.x, lbl.y, 'TRẠM XE BUS VIP', '#38BDF8', '#FFFDF9', INK, 7.6);
        } else if (kind === 'prop_tree') {
          drawIsoTree2D(ctx, obj.gx, obj.gy, obj.style, cityTheme, obj.idx, true);
        } else if (kind === 'prop_lamp') {
          drawStreetLamp2D(ctx, obj.gx, obj.gy, cityTheme, true);
        } else if (kind === 'traffic_light') {
          drawTrafficLight2D(ctx, obj.gx, obj.gy, now, obj.phaseOffset);
        } else if (kind === 'ambient_car') {
          drawAmbientCar2D(ctx, obj, cityTheme);
        } else if (kind === 'ambient_stroller') {
          drawAmbientStroller2D(ctx, obj);
          if (currentWeatherType === 'rain') {
            const stp = iso(obj.gx, obj.gy, 0);
            drawUmbrella2D(ctx, stp.x, stp.y + 4, Math.round(obj.phase * 10), false);
          }
        } else if (kind === 'dept') {
          const dept = obj;
          const ds = state.departments[dept.id] || { level: 0, staff: 1 };
          const isSelected = sel?.type === 'department' && sel.id === dept.id;
          const { stars } = getDeptStarInfo(ds.level);
          const tier = getDeptVisualTier(ds.level);
          const mgr = state.managers?.[dept.id];
          const bScale = getBounceScale(world, `dept_${dept.id}`, now);

          const isBuffed =
            p.activeBuffs?.rushHourActive ||
            (dept.zone === 'zone1' && p.activeBuffs?.zone1SpeedActive) ||
            p.activeBuffs?.zone3TipActive;

          // Thảm bệ gian hàng căn tâm 100% tại (dept.gx, dept.gy)
          if (isSelected) {
            drawIsoRect(ctx, dept.gx - 1.32, dept.gy - 1.0, 2.64, 2.0, `rgba(255,224,130,${pulseAlpha})`, '#FF9B71', 2.6);
          }
          const borderCol = isSelected ? '#FF9B71' : tier >= 5 ? '#F5C451' : 'rgba(74,53,37,0.22)';
          drawIsoRect(
            ctx,
            dept.gx - 1.2,
            dept.gy - 0.9,
            2.4,
            1.8,
            ds.level > 0 ? (tier >= 5 ? '#FFF9DF' : dept.accent) : '#EFECE6',
            borderCol,
            isSelected || tier >= 5 ? 2.6 : 1.2
          );

          if (ds.level <= 0) {
            // Bệ khóa màu vàng căn tâm chính xác (dept.gx, dept.gy)
            drawIsoBox(ctx, dept.gx - 0.8, dept.gy - 0.45, 1.6, 0.9, 10, '#FFE066', '#E8A838', '#C98A28', INK);
            const lbl = iso(dept.gx, dept.gy, 22);
            const cost = getDeptSingleLevelCost(dept, 0, bIdx, p.activeBuffs?.zone2DiscountActive);
            drawPillLabel(ctx, lbl.x, lbl.y - 8, dept.shortName, '#FFFDF9', INK, INK, 8.5);
            drawPillLabel(ctx, lbl.x, lbl.y + 9, `Mở $${formatMoney(cost)}`, '#88C9A1', INK, INK, 8.5);
          } else {
            if (tier >= 2) {
              drawIsoRect(ctx, dept.gx - 1.04, dept.gy - 0.74, 2.08, 1.48, 'rgba(255,255,255,0.45)', dept.color, 1.1);
            }

            // Nhân viên đứng phía sau quầy (npc_staff thu gọn 18px)
            const staffVis = Math.min(4, ds.staff || 1);
            for (let st = 0; st < staffVis; st++) {
              const sx = dept.gx - 0.52 + st * 0.36;
              const sy = dept.gy - 0.62;
              const sp = iso(sx, sy, Math.sin(now / 420 + st) * 0.9);
              if (!drawIsoSprite(ctx, staffImg, sp.x, sp.y, 18, 0.86, 1)) {
                ctx.beginPath();
                ctx.arc(sp.x, sp.y - 10, 3.2, 0, Math.PI * 2);
                ctx.fillStyle = '#FFFDF9';
                ctx.fill();
                ctx.strokeStyle = INK;
                ctx.lineWidth = 1.1;
                ctx.stroke();
              }
            }

            // Sprite gian hàng thu gọn ~28% (84px / 90px tier 3+) neo chuẩn đáy trên tâm (dept.gx, dept.gy)!
            const spriteImg = dept.spriteKey ? spCache[dept.spriteKey] : null;
            const anchor = iso(dept.gx, dept.gy, 0);
            const stallW = tier >= 3 ? 90 : 84;
            const drewSprite = drawIsoSprite(ctx, spriteImg, anchor.x, anchor.y, stallW, 0.83, 1, bScale.sx, bScale.sy);

            if (!drewSprite) {
              ctx.save();
              ctx.translate(anchor.x, anchor.y);
              ctx.scale(bScale.sx, bScale.sy);
              ctx.translate(-anchor.x, -anchor.y);
              const baseH = tier >= 3 ? 20 : 15;
              drawIsoBox(ctx, dept.gx - 0.85, dept.gy - 0.45, 1.7, 0.9, baseH, dept.color, '#E6BD8E', '#C9986B', INK);
              ctx.restore();
            }

            if (tier >= 5 || isBuffed) {
              const spk = iso(dept.gx + Math.sin(now / 360) * 0.6, dept.gy - 0.15, 32 + Math.cos(now / 280) * 4);
              ctx.fillStyle = tier >= 5 ? '#F5C451' : '#FFE066';
              ctx.beginPath();
              ctx.arc(spk.x, spk.y, 2.8, 0, Math.PI * 2);
              ctx.fill();
            }

            // Ánh sáng nền dịu + nhãn sóng nhu cầu thời tiết (HOT x2.5 / ★ x2) cho gian hàng đang hốt bạc!
            const weatherMult = getDeptWeatherMultiplier(dept.id, currentWeatherType);
            if (weatherMult > 1) {
              const hotGlow = 0.14 + Math.sin(now / 320) * 0.06;
              drawIsoRect(
                ctx,
                dept.gx - 1.26,
                dept.gy - 0.96,
                2.52,
                1.92,
                currentWeatherType === 'rainbow'
                  ? `rgba(244, 114, 182, ${hotGlow})`
                  : `rgba(251, 146, 60, ${hotGlow})`,
                currentWeatherType === 'rainbow' ? '#EC4899' : '#F97316',
                1.8
              );
            }

            // Nhãn tên + Level đặt gọn trên mái (không che sản phẩm bên trong quầy!)
            const lbl = iso(dept.gx, dept.gy, tier >= 3 ? 64 : 58);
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
              8.0
            );
            if (weatherMult > 1) {
              const wMeta = WEATHER_META[currentWeatherType];
              drawPillLabel(
                ctx,
                lbl.x,
                lbl.y - 16,
                wMeta?.badgeLabel || `HOT x${weatherMult}`,
                currentWeatherType === 'rainbow' ? '#FDF2F8' : '#FFEDD5',
                currentWeatherType === 'rainbow' ? '#9D174D' : '#C2410C',
                currentWeatherType === 'rainbow' ? '#EC4899' : '#EA580C',
                7.6
              );
            }

            // THANH TỒN KHO 2D (36x4px) + CHẤM LÁ HỮU CƠ + BIỂN ĐỎ "HẾT HÀNG!"
            if (state.inventory) {
              const stBd = getDeptStockBreakdown(state.inventory, dept.id);
              const whCap = getWarehouseCapacity(state.warehouseLv || 1);
              const stockRatio = Math.max(0, Math.min(1, stBd.total / Math.max(1, whCap)));
              const barX = lbl.x - 18;
              const barY = lbl.y + 9;

              if (stBd.total <= 0) {
                // Phủ lớp mờ nhẹ lên quầy trống + biển báo 2D "HẾT HÀNG!" nhún nhẹ
                drawIsoRect(
                  ctx,
                  dept.gx - 1.18,
                  dept.gy - 0.88,
                  2.36,
                  1.76,
                  'rgba(30, 41, 59, 0.28)',
                  '#EF4444',
                  1.6
                );
                const oosBounce = Math.sin(now / 210) * 2.5;
                drawPillLabel(
                  ctx,
                  lbl.x,
                  lbl.y + 16 + oosBounce,
                  'HẾT HÀNG!',
                  '#EF4444',
                  '#FFFDF9',
                  '#FFFDF9',
                  8.0
                );
              } else {
                ctx.save();
                ctx.fillStyle = 'rgba(255, 253, 249, 0.92)';
                ctx.strokeStyle = INK;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.roundRect(barX, barY, 36, 4.6, 2.3);
                ctx.fill();
                ctx.stroke();

                const lowPulse = stockRatio < 0.15 && Math.sin(now / 180) > 0;
                ctx.fillStyle =
                  stockRatio > 0.4
                    ? '#22C55E'
                    : stockRatio >= 0.15
                    ? '#F59E0B'
                    : lowPulse
                    ? '#FCA5A5'
                    : '#EF4444';
                ctx.beginPath();
                ctx.roundRect(barX + 0.8, barY + 0.8, Math.max(2.5, 34.4 * stockRatio), 3, 1.5);
                ctx.fill();

                // Chấm lá xanh 2D nếu quầy đang bán hàng Hữu Cơ Thượng Hạng (+35%)
                if (stBd.premiumStock > 0) {
                  ctx.translate(barX + 40, barY + 2.3);
                  ctx.fillStyle = '#22C55E';
                  ctx.strokeStyle = INK;
                  ctx.lineWidth = 1;
                  ctx.beginPath();
                  ctx.ellipse(0, 0, 3.2, 2.1, -0.55, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                }
                ctx.restore();
              }
            }
          }
        } else if (kind === 'van') {
          const vanImg = spCache.delivery_van || null;
          const isContainer = (state.delivery?.capacityLv || 1) >= 5;
          const vanAnchor = iso(obj.gx, obj.gy, 0);
          const vb = getBounceScale(world, 'delivery', now);
          const drewVan = drawIsoSprite(
            ctx,
            vanImg,
            vanAnchor.x,
            vanAnchor.y,
            isContainer ? 72 : 62,
            0.82,
            1,
            vb.sx,
            vb.sy
          );
          if (!drewVan) {
            drawIsoBox(ctx, obj.gx - 0.55, obj.gy - 0.4, isContainer ? 1.4 : 1.1, 0.75, 16, '#FFFDF9', '#FF9B71', '#E87A4D', INK);
          }
          const vanTop = iso(obj.gx, obj.gy, 34);
          // Nhãn tiến độ Chuyến Hàng Nhập Kho đang trên đường tới chi nhánh này
          const pendingShips = Array.isArray(state.pendingShipments) ? state.pendingShipments : [];
          if (pendingShips.length > 0) {
            const soonest = pendingShips.reduce(
              (min, sh) => (sh.arrivesAt < min.arrivesAt ? sh : min),
              pendingShips[0]
            );
            const etaSec = Math.max(1, Math.ceil((soonest.arrivesAt - now) / 1000));
            drawPillLabel(
              ctx,
              vanTop.x,
              vanTop.y - 22,
              `Đang giao • ${etaSec}s`,
              '#DBEAFE',
              '#1D4ED8',
              '#3B82F6',
              7.8
            );
          }
          if (world.deliveryProgress >= 1 && !world.deliveryDispatching) {
            const bounce = Math.sin(now / 180) * 3.5;
            drawPillLabel(ctx, vanTop.x, vanTop.y - 8 + bounce, 'GIAO HÀNG! +$$', '#FFE066', INK, INK, 8.2);
          } else {
            ctx.fillStyle = '#FFFDF9';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.roundRect(vanTop.x - 18, vanTop.y - 3.5, 36, 6.5, 3.2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#88C9A1';
            ctx.beginPath();
            ctx.roundRect(vanTop.x - 17, vanTop.y - 2.5, 34 * world.deliveryProgress, 4.5, 2.2);
            ctx.fill();
          }
        } else if (kind === 'bus') {
          const isBusMoving = obj.state === 'arriving' || obj.state === 'leaving';
          const vib = isBusMoving ? Math.sin(obj.phase || 0) * 0.6 : 0;
          const bp = iso(obj.gx, obj.gy, vib);
          if (!drawIsoSprite(ctx, spCache.bus_tour, bp.x, bp.y, 76, 0.82, obj.flipX || 1)) {
            drawIsoBox(ctx, obj.gx - 0.9, obj.gy - 0.4, 1.8, 0.8, 16 + vib, '#FFE066', '#38BDF8', '#0284C7', INK);
          }
          const bt = iso(obj.gx, obj.gy, 38);
          drawPillLabel(ctx, bt.x, bt.y, 'BUS DU LỊCH', '#38BDF8', '#FFFDF9', INK, 8.0);
        } else if (kind === 'vip') {
          const vp = iso(obj.gx, obj.gy);
          if (!drawIsoSprite(ctx, spCache.car_vip_limo, vp.x, vp.y, 70, 0.8, -1)) {
            drawIsoBox(ctx, obj.gx - 0.9, obj.gy - 0.3, 1.8, 0.55, 12, '#FFE066', '#E5B437', '#C9961D', INK);
          }
          const vlbl = iso(obj.gx, obj.gy, 32 + Math.sin(now / 200) * 3);
          drawPillLabel(ctx, vlbl.x, vlbl.y, 'VIP LIMO! CHẠM', '#FFE066', INK, INK, 8.4);
        } else if (kind === 'car') {
          const isMoving = obj.state !== 'parked';
          const carVib = isMoving ? Math.sin(obj.bouncePhase || 0) * 0.6 : 0;

          if (isTokyoNight && isMoving) {
            const headPos = iso(obj.gx + Math.cos(obj.angle || 0) * 0.45, obj.gy + Math.sin(obj.angle || 0) * 0.45, 4);
            ctx.beginPath();
            ctx.arc(headPos.x, headPos.y, 10, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 232, 140, 0.34)';
            ctx.fill();
            const tailPos = iso(obj.gx - Math.cos(obj.angle || 0) * 0.4, obj.gy - Math.sin(obj.angle || 0) * 0.4, 4);
            ctx.beginPath();
            ctx.arc(tailPos.x, tailPos.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 90, 95, 0.32)';
            ctx.fill();
          }

          // Xe hơi giảm 36% (36px) neo đúng tâm ô đỗ (obj.gx, obj.gy) -> lọt gọn ~78% khung vạch trắng!
          const carAnchor = iso(obj.gx, obj.gy, carVib);
          const carImg = spCache[obj.spriteKey || 'car_red'];
          if (!drawIsoSprite(ctx, carImg, carAnchor.x, carAnchor.y, 36, 0.8, obj.flipX || 1)) {
            drawIsoBox(ctx, obj.gx - 0.28, obj.gy - 0.32, 0.56, 0.64, 9 + carVib, obj.color, obj.color, '#4A3525', INK);
          }

          if (obj.bubble && obj.bubbleTimer > 0) {
            const bp = iso(obj.gx, obj.gy, 26);
            drawPillLabel(ctx, bp.x, bp.y, obj.bubble, '#FF5A5F', '#FFFDF9', INK, 8.0);
          }
        } else if (kind === 'janitor') {
          drawNpcSpriteOrFallback(iso(obj.gx, obj.gy), 'npc_janitor', '#38BDF8', obj.phase, obj.flipX, 23, false);
        } else if (kind === 'guard') {
          drawNpcSpriteOrFallback(iso(obj.gx, obj.gy), 'npc_security', '#1E3A8A', obj.phase, obj.flipX, 22, true);
        } else if (kind === 'thief') {
          const sp = iso(obj.gx, obj.gy);
          drawNpcSpriteOrFallback(sp, 'npc_thief', '#374151', obj.phase, obj.flipX, 26, true);
          const bounce = Math.sin(now / 120) * 2.5;
          drawPillLabel(ctx, sp.x, sp.y - 34 + bounce, '! BẮT TRỘM', '#FF5A5F', '#FFFDF9', INK, 8.0);
        } else if (kind === 'inspector') {
          const sp = iso(obj.gx, obj.gy);
          drawNpcSpriteOrFallback(sp, 'npc_inspector', '#FFE066', obj.phase, obj.flipX, 24, true);
          drawPillLabel(ctx, sp.x, sp.y - 32, `★ ĐÁNH GIÁ ${Math.ceil(obj.timeLeft)}s`, '#FFE066', INK, INK, 8.0);
        } else if (kind === 'boss_mochi') {
          const sp = iso(obj.gx, obj.gy);
          drawBossMochi2D(ctx, sp, obj, state.bossGear, now);
          if (currentWeatherType === 'rain' && isOutdoorsInRain(obj.gx, obj.gy)) {
            drawUmbrella2D(ctx, sp.x, sp.y, 0, true);
          }
        } else if (kind === 'shopper') {
          const sp = iso(obj.gx, obj.gy);
          const isWalking = obj.state !== 'shopping' && obj.state !== 'checkout';
          if (obj.vipId) {
            drawVipCustomer2D(ctx, sp, obj, now);
          } else {
            const npcKey = obj.hasCart ? 'npc_customer_cart' : 'npc_customer_bag';
            drawNpcSpriteOrFallback(sp, npcKey, obj.color, isWalking ? obj.phase : 0, obj.flipX, 22, false);
          }
          // Tự động bung ô 2D pastel khi trời mưa và khách đang ở ngoài trời (vào cổng tự gập ô!)
          if (currentWeatherType === 'rain' && isOutdoorsInRain(obj.gx, obj.gy)) {
            drawUmbrella2D(ctx, sp.x, sp.y, obj.id || 0, false);
          }
          // Bong bóng suy nghĩ Pate 2D khi khách đang đi mua hũ Pate Độc Quyền
          if (obj.wantPate && (obj.state === 'to_pate' || obj.state === 'buying_pate')) {
            drawPateThoughtBubble2D(ctx, sp.x, sp.y);
          }
          // Bong bóng thất vọng 2D "Hết hàng!" khi khách gặp kệ trống
          if (obj.oosBubble) {
            drawPillLabel(ctx, sp.x, sp.y - 34, 'Hết hàng!', '#FEE2E2', '#B91C1C', '#DC2626', 7.4);
          }
          // Bong bóng mặt nhăn đỏ 2D khi khách chờ lâu tức giận bỏ về!
          if (obj.angryWalkout) {
            ctx.save();
            ctx.translate(sp.x, sp.y - 33);
            ctx.beginPath();
            ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
            ctx.fillStyle = '#FEE2E2';
            ctx.fill();
            ctx.strokeStyle = '#DC2626';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.strokeStyle = '#991B1B';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-3.2, -2.5);
            ctx.lineTo(-1, -1.2);
            ctx.moveTo(3.2, -2.5);
            ctx.lineTo(1, -1.2);
            ctx.moveTo(-2.5, 3);
            ctx.quadraticCurveTo(0, 1.2, 2.5, 3);
            ctx.stroke();
            ctx.restore();
          }

          if (obj.state === 'shopping' || (obj.state === 'checkout' && obj.progress > 0)) {
            const pct = Math.min(1, obj.progress / Math.max(0.1, obj.maxProgress));
            const ringPop = pct > 0.9 ? 1 + (pct - 0.9) * 1.4 : 1;
            const ringR = 4.6 * ringPop;
            const cy = sp.y - 30;

            ctx.beginPath();
            ctx.arc(sp.x, cy, ringR, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFDF9';
            ctx.fill();
            ctx.strokeStyle = 'rgba(74,53,37,0.22)';
            ctx.lineWidth = 2.0;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(sp.x, cy, ringR - 0.25, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
            ctx.strokeStyle = pct > 0.68 ? '#2E9E5B' : '#38BDF8';
            ctx.lineWidth = 2.3;
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }
      });

      // 6. TẦNG BẦU TRỜI: KHINH KHÍ CẦU (prop_blimp) & DRONE (drone_delivery + 2 ĐÈN LED NHẤP NHÁY)
      if ((state.marketing?.blimp || 0) > 0) {
        const blimpZ = 88 + Math.sin(world.blimpPhase || 0) * 7;
        const blimpPos = iso(world.blimpX, -1.5, blimpZ);
        if (isVisible(blimpPos.x, blimpPos.y, 140)) {
          const bShadow = iso(world.blimpX + 1.2, -0.4, 0);
          ctx.beginPath();
          ctx.ellipse(bShadow.x, bShadow.y, 24, 10, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.12)';
          ctx.fill();

          if (!drawIsoSprite(ctx, spCache.prop_blimp, blimpPos.x, blimpPos.y, 74, 0.5, -1)) {
            ctx.beginPath();
            ctx.ellipse(blimpPos.x, blimpPos.y, 28, 14, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#FFB7C5';
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.8;
            ctx.stroke();
          }
        }
      }

      if (world.drone) {
        const dr = world.drone;
        const hoverZ = 68 + Math.sin(dr.phase || 0) * 6;
        const dp = iso(dr.gx, dr.gy, hoverZ);
        if (isVisible(dp.x, dp.y, 100)) {
          const shadow = iso(dr.gx + 0.8, dr.gy + 0.5, 0);
          ctx.beginPath();
          ctx.ellipse(shadow.x, shadow.y, 11, 5, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(74,53,37,0.17)';
          ctx.fill();

          if (!drawIsoSprite(ctx, spCache.drone_delivery, dp.x, dp.y, 40, 0.5, dr.flipX || -1)) {
            ctx.fillStyle = '#FFE066';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(dp.x - 8, dp.y - 6, 16, 12, 3.5);
            ctx.fill();
            ctx.stroke();
          }

          const ledOn = Math.floor(now / 220) % 2 === 0;
          ctx.fillStyle = ledOn ? '#34D399' : '#38BDF8';
          ctx.beginPath();
          ctx.arc(dp.x - 11, dp.y - 5, 2.2, 0, Math.PI * 2);
          ctx.arc(dp.x + 11, dp.y - 5, 2.2, 0, Math.PI * 2);
          ctx.fill();

          drawPillLabel(ctx, dp.x, dp.y - 24, 'DRONE QUÀ! CHẠM', '#FF9B71', '#FFFDF9', INK, 8.0);
        }
      }

      // 7. CẢNH BÁO NÚT THẮT CỔ CHAI + OBJECT POOL PARTICLES & FLOATERS
      if (world.parkingFullTimer > 0) {
        const pp = iso(L.centerX, 15.1, 30);
        if (isVisible(pp.x, pp.y, 120)) {
          drawPillLabel(ctx, pp.x, pp.y, 'Bãi đỗ đầy! Mở thêm ô', '#FF5A5F', '#FFFDF9', INK, 8.6);
        }
      }
      if (world.checkoutCongested) {
        const cp = iso(L.centerX, L.checkout.gy, 30);
        if (isVisible(cp.x, cp.y, 120)) {
          drawPillLabel(ctx, cp.x, cp.y, 'Ùn tắc thu ngân! Mở thêm làn', '#FFE066', INK, INK, 8.6);
        }
      }

      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const pt = world.particlePool[i];
        if (!pt.active) continue;
        const pos = iso(pt.gx, pt.gy, Math.max(0, pt.gz));
        if (!isVisible(pos.x, pos.y, 50)) continue;
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pt.size * (pt.kind === 'dust' ? 1.35 - alpha * 0.5 : alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (let i = 0; i < FLOATER_POOL_SIZE; i++) {
        const f = world.floaterPool[i];
        if (!f.active) continue;
        const fp = iso(f.gx, f.gy, f.gz);
        if (!isVisible(fp.x, fp.y, 110)) continue;
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        if (f.style === 'perfect') {
          drawPillLabel(ctx, fp.x, fp.y, f.text, '#FDE047', '#4A3525', '#4A3525', 10.2);
        } else if (f.style === 'instant') {
          drawPillLabel(ctx, fp.x, fp.y, f.text, '#E0F2FE', '#0369A1', '#0284C7', 9.2);
        } else {
          drawPillLabel(ctx, fp.x, fp.y, f.text, '#E6F7EC', f.color, '#4F9A6D', 9.0);
        }
      }
      ctx.globalAlpha = 1;

      // 8. CHẾ ĐỘ KIỂM TRA LƯỚI NHANH (?isoDebug=1): KHUNG LƯỚI MỜ + CHẤM ĐỎ NEO TÂM + WAYPOINTS!
      if (isoDebugRef.current) {
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.20)';
        ctx.lineWidth = 0.9;
        for (let gx = -9; gx <= 19; gx++) {
          const a = iso(gx, 0);
          const b = iso(gx, 21);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        for (let gy = 0; gy <= 21; gy++) {
          const a = iso(-9, gy);
          const b = iso(19, gy);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        const drawRedDot = (gx, gy, radius = 3.2) => {
          const pt = iso(gx, gy);
          if (!isVisible(pt.x, pt.y, 60)) return;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = '#FF2D55';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1;
          ctx.stroke();
        };

        // Chấm đỏ điểm neo mọi ô đỗ xe, gian hàng, thu ngân, cổng, đài phun, xe tải, trạm bus, cây, đèn
        PARKING_SLOTS.forEach((sp) => drawRedDot(sp.gx, sp.gy, 2.8));
        DEPARTMENTS.forEach((d) => drawRedDot(d.gx, d.gy, 4.0));
        for (let l = 0; l < 10; l++) {
          const lp = getCheckoutLaneCoord(l);
          drawRedDot(lp.gx, lp.gy, 2.8);
        }
        for (let k = 0; k < 4; k++) {
          const kp = getSelfCheckoutCoord(k);
          drawRedDot(kp.gx, kp.gy, 2.6);
        }
        drawRedDot(L.gate.gx, L.gate.gy, 4.5);
        drawRedDot(L.fountain.gx, L.fountain.gy, 4.0);
        drawRedDot(L.deliveryBay.vanGx, L.deliveryBay.vanGy, 4.0);
        drawRedDot(L.busStop.shelterGx, L.busStop.shelterGy, 3.8);
        L.trees.forEach((t) => drawRedDot(t.gx, t.gy, 3.0));
        L.lamps.forEach((lp) => drawRedDot(lp.gx, lp.gy, 3.0));

        // Đường Waypoint trực quan của toàn bộ khách hàng đang di chuyển
        world.shoppers.forEach((s) => {
          if (!s.waypoints || s.waypoints.length === 0) return;
          ctx.beginPath();
          const start = iso(s.gx, s.gy);
          ctx.moveTo(start.x, start.y);
          s.waypoints.forEach((wp) => {
            const pWp = iso(wp.gx, wp.gy);
            ctx.lineTo(pWp.x, pWp.y);
          });
          ctx.strokeStyle = '#06B6D4';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        });
        ctx.restore();
      }

      ctx.restore();

      // 9. LỚP KHÍ QUYỂN THỜI TIẾT 2D VECTOR (SCREEN SPACE • 60FPS ZERO-GC)
      drawWeatherScreenAtmosphere(ctx, world.weatherPool, W, H, bIdx, now);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (unsubPerf) unsubPerf();
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', resize);
      }
    };
  }, [worldRef, stateRef]);

  // Momentum Panning + Focal-Point Pinch-to-Zoom
  const onPointerDown = (e) => {
    const cam = camRef.current;
    cam.dragging = true;
    cam.jumpAnim = null;
    cam.movedDist = 0;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.lastTime = performance.now();
    cam.velSamples = [];
    cam.vx = 0;
    cam.vy = 0;
  };

  const onPointerMove = (e) => {
    const cam = camRef.current;
    if (!cam.dragging || cam.pinchDist > 0) return;
    const now = performance.now();
    const dx = e.clientX - cam.lastX;
    const dy = e.clientY - cam.lastY;
    const dtSec = Math.max(0.008, (now - cam.lastTime) / 1000);
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.lastTime = now;
    cam.movedDist += Math.hypot(dx, dy);

    const wdx = dx / cam.zoom;
    const wdy = dy / cam.zoom;
    cam.x += wdx;
    cam.y += wdy;

    cam.velSamples.push({ vx: wdx / dtSec, vy: wdy / dtSec });
    if (cam.velSamples.length > 3) cam.velSamples.shift();
  };

  const onPointerUp = (e) => {
    const cam = camRef.current;
    const wasTap = cam.dragging && cam.movedDist < 10 && cam.pinchDist === 0;
    cam.dragging = false;

    if (wasTap) {
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      cam.vx = 0;
      cam.vy = 0;
      handleTapAtScreen(e.clientX, e.clientY);
    } else if (cam.velSamples.length > 0) {
      let sumVx = 0;
      let sumVy = 0;
      cam.velSamples.forEach((s) => {
        sumVx += s.vx;
        sumVy += s.vy;
      });
      cam.vx = Math.max(-1400, Math.min(1400, sumVx / cam.velSamples.length));
      cam.vy = Math.max(-1400, Math.min(1400, sumVy / cam.velSamples.length));
    }
    cam.velSamples = [];
  };

  const onTouchMove = (e) => {
    if (e.touches.length === 2) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
      const midX = (t0.clientX + t1.clientX) / 2 - rect.left;
      const midY = (t0.clientY + t1.clientY) / 2 - rect.top;

      const cam = camRef.current;
      cam.jumpAnim = null;
      cam.dragging = false;

      if (cam.pinchDist > 0 && dist > 0) {
        const oldZoom = cam.zoom;
        const newZoom = Math.max(0.55, Math.min(1.35, oldZoom * (dist / cam.pinchDist)));
        const wx = (midX - rect.width / 2) / oldZoom - cam.x;
        const wy = (midY - rect.height / 2) / oldZoom - cam.y;
        cam.zoom = newZoom;
        cam.x = (midX - rect.width / 2) / newZoom - wx;
        cam.y = (midY - rect.height / 2) / newZoom - wy;
      }
      cam.pinchDist = dist;
    }
  };

  const onTouchEnd = (e) => {
    if (e.touches.length < 2) {
      camRef.current.pinchDist = 0;
    }
  };

  // Hỗ trợ cuộn chuột / Trackpad máy tính bảng để Zoom mượt tại đúng vị trí con trỏ
  const onWheel = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cam = camRef.current;
    cam.jumpAnim = null;
    const oldZoom = cam.zoom;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    const newZoom = Math.max(0.55, Math.min(1.35, oldZoom * factor));
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const wx = (mx - rect.width / 2) / oldZoom - cam.x;
    const wy = (my - rect.height / 2) / oldZoom - cam.y;
    cam.zoom = newZoom;
    cam.x = (mx - rect.width / 2) / newZoom - wx;
    cam.y = (my - rect.height / 2) / newZoom - wy;
  };

  return (
    <canvas
      ref={canvasRef}
      style={{ touchAction: 'none' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        camRef.current.dragging = false;
        camRef.current.velSamples = [];
      }}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onWheel={onWheel}
      className="fixed inset-0 w-full h-[100lvh] min-h-[100dvh] touch-none cursor-grab active:cursor-grabbing"
    />
  );
}
