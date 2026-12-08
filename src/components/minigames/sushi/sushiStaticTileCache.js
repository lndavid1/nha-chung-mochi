// Lưới Ô Bản Đồ Tĩnh Độ Phân Giải Cao (Tiled High-Res Static Cache + Lazy On-Demand + LRU 16 Ô)
// Chia thế giới 3400x2200 thành lưới ô 512x512 world units, render ở tileWorldScale = 2.0x–2.5x (~1024–1280px/ô)!
// Đạt độ phân giải hiệu dụng ~6800x4400px (sắc nét ngang UI) mà mỗi frame chỉ vẽ 3-6 drawImage() siêu nhẹ!

import { WORLD_W, WORLD_H } from './sushiConfig';
import { renderSushiEnvironmentWorld } from './sushiEnvironment2D';

export const TILE_WORLD_SIZE = 512;
const MAX_LRU_TILES = 16;

export function createSushiStaticTileCache() {
  const tileMap = new Map(); // key: `${col}_${row}` -> { canvas, x, y, w, h, lastUsed }
  let currentSig = '';
  let currentScale = 2.0;
  let needsInitialFill = true;

  const evictIfNeeded = () => {
    while (tileMap.size > MAX_LRU_TILES) {
      let oldestKey = null;
      let oldestTime = Infinity;
      for (const [k, v] of tileMap.entries()) {
        if (v.lastUsed < oldestTime) {
          oldestTime = v.lastUsed;
          oldestKey = k;
        }
      }
      if (oldestKey !== null) {
        tileMap.delete(oldestKey);
      } else {
        break;
      }
    }
  };

  const bakeTile = (col, row, state, scale, now) => {
    const tx = col * TILE_WORLD_SIZE;
    const ty = row * TILE_WORLD_SIZE;
    const tw = Math.min(TILE_WORLD_SIZE, WORLD_W - tx);
    const th = Math.min(TILE_WORLD_SIZE, WORLD_H - ty);
    if (tw <= 0 || th <= 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(tw * scale));
    canvas.height = Math.max(1, Math.ceil(th * scale));
    const tctx = canvas.getContext('2d');
    tctx.imageSmoothingEnabled = true;
    tctx.lineJoin = 'round';
    tctx.lineCap = 'round';
    tctx.setTransform(scale, 0, 0, scale, -tx * scale, -ty * scale);
    renderSushiEnvironmentWorld(tctx, state, { skipSmallLabels: true });

    const entry = { canvas, x: tx, y: ty, w: tw, h: th, lastUsed: now };
    tileMap.set(`${col}_${row}`, entry);
    evictIfNeeded();
    return entry;
  };

  return {
    resetIfNeeded(signature, tileWorldScale) {
      const nextScale = Math.max(1.5, Math.min(2.5, Number(tileWorldScale) || 2.0));
      if (signature === currentSig && nextScale === currentScale) return false;
      currentSig = signature;
      currentScale = nextScale;
      tileMap.clear();
      needsInitialFill = true;
      return true;
    },

    drawVisibleTiles(ctx, state, viewBounds, now) {
      const maxCol = Math.ceil(WORLD_W / TILE_WORLD_SIZE) - 1;
      const maxRow = Math.ceil(WORLD_H / TILE_WORLD_SIZE) - 1;
      const col0 = Math.max(0, Math.floor((viewBounds.minX || 0) / TILE_WORLD_SIZE));
      const col1 = Math.min(maxCol, Math.floor((viewBounds.maxX || WORLD_W) / TILE_WORLD_SIZE));
      const row0 = Math.max(0, Math.floor((viewBounds.minY || 0) / TILE_WORLD_SIZE));
      const row1 = Math.min(maxRow, Math.floor((viewBounds.maxY || WORLD_H) / TILE_WORLD_SIZE));

      // Lần đầu sau khi reset/đổi map: bake trọn khung nhìn (tối đa 8 ô); khi đang lia camera: tối đa 2 ô/frame để 0 khựng!
      const bakeBudget = needsInitialFill ? 8 : 2;
      let bakedThisFrame = 0;

      for (let r = row0; r <= row1; r++) {
        for (let c = col0; c <= col1; c++) {
          const key = `${c}_${r}`;
          let entry = tileMap.get(key);
          if (!entry && bakedThisFrame < bakeBudget) {
            entry = bakeTile(c, r, state, currentScale, now);
            bakedThisFrame += 1;
          }
          if (entry) {
            entry.lastUsed = now;
            ctx.drawImage(entry.canvas, entry.x, entry.y, entry.w, entry.h);
          }
        }
      }
      if (needsInitialFill && bakedThisFrame > 0) {
        needsInitialFill = false;
      }
      return tileMap.size;
    },

    clear() {
      tileMap.clear();
      currentSig = '';
      needsInitialFill = true;
    }
  };
}
