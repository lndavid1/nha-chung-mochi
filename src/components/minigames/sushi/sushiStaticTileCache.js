// Lưới Ô Bản Đồ Tĩnh HD Chống Nháy & Chống Hổng Ô (Zero-Blank-Frame, Mali-G57 Safe 512px/768px)
// - Không bao giờ tileMap.clear() khi đang cùng 1 quốc gia -> dùng cờ dirty và vẽ đè đồng bộ trực tiếp lên canvas cũ!
// - Không bao giờ evict ô đang nằm trong viewport (chỉ dọn ô đã ngoài màn hình >= 2 frame)!
// - Vẽ đầy đủ 100% ô nằm trong viewport trước khi xuất frame + overlap 0.5px khử đường nối seam!

import { WORLD_W, WORLD_H } from './sushiConfig';
import { renderSushiEnvironmentWorld } from './sushiEnvironment2D';

export function createSushiStaticTileCache() {
  const tileMap = new Map(); // key: `${col}_${row}` -> { canvas, x, y, w, h, dirty, lastUsedFrame }
  let currentSig = '';
  let currentLoc = -1;
  let currentScale = 2.0;
  let currentTilePx = 512;
  let currentTileWorld = 256;
  let frameId = 0;

  const evictOffscreenIfNeeded = (visibleCount) => {
    const maxTiles = Math.max(48, visibleCount + 16);
    if (tileMap.size <= maxTiles) return;
    const candidates = [];
    for (const [k, v] of tileMap.entries()) {
      // CẤM TUYỆT ĐỐI đẩy ô đang hiển thị hoặc vừa hiển thị trong 2 frame gần nhất!
      if (v.lastUsedFrame < frameId - 2) {
        candidates.push({ k, last: v.lastUsedFrame });
      }
    }
    candidates.sort((a, b) => a.last - b.last);
    let toRemove = tileMap.size - maxTiles;
    for (let i = 0; i < candidates.length && toRemove > 0; i++) {
      tileMap.delete(candidates[i].k);
      toRemove -= 1;
    }
  };

  const bakeTileIntoEntry = (col, row, state, existingEntry) => {
    const tx = col * currentTileWorld;
    const ty = row * currentTileWorld;
    const tw = Math.min(currentTileWorld, WORLD_W - tx);
    const th = Math.min(currentTileWorld, WORLD_H - ty);
    if (tw <= 0 || th <= 0) return null;

    const pw = Math.max(1, Math.ceil(tw * currentScale));
    const ph = Math.max(1, Math.ceil(th * currentScale));

    let canvas = existingEntry?.canvas;
    if (!canvas || canvas.width !== pw || canvas.height !== ph) {
      canvas = document.createElement('canvas');
      canvas.width = pw;
      canvas.height = ph;
    }
    const tctx = canvas.getContext('2d');
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, pw, ph);
    tctx.imageSmoothingEnabled = true;
    tctx.lineJoin = 'round';
    tctx.lineCap = 'round';
    tctx.setTransform(currentScale, 0, 0, currentScale, -tx * currentScale, -ty * currentScale);
    renderSushiEnvironmentWorld(tctx, state, { skipSmallLabels: true });

    const entry = existingEntry || { canvas, x: tx, y: ty, w: tw, h: th, dirty: false, lastUsedFrame: frameId };
    entry.canvas = canvas;
    entry.x = tx;
    entry.y = ty;
    entry.w = tw;
    entry.h = th;
    entry.dirty = false;
    entry.lastUsedFrame = frameId;
    tileMap.set(`${col}_${row}`, entry);
    return entry;
  };

  return {
    resetIfNeeded(signature, locIdx, tileWorldScale, tilePixelSize = 512) {
      const nextScale = Math.max(1.5, Math.min(2.5, Number(tileWorldScale) || 2.0));
      const nextPx = tilePixelSize >= 768 ? 768 : 512;
      const nextLoc = Number(locIdx) || 0;
      const geometryChanged =
        nextLoc !== currentLoc || nextScale !== currentScale || nextPx !== currentTilePx;

      if (!geometryChanged && signature === currentSig) return false;

      currentSig = signature;
      currentLoc = nextLoc;
      currentScale = nextScale;
      currentTilePx = nextPx;
      currentTileWorld = currentTilePx / currentScale;

      if (geometryChanged) {
        // Chỉ xóa sạch cache khi đổi quốc gia hoặc đổi chế độ đồ họa!
        tileMap.clear();
      } else {
        // Cùng quốc gia (mua bàn/cánh mới): đánh dấu dirty & giữ nguyên canvas cũ -> 0 khung hình trắng!
        for (const entry of tileMap.values()) {
          entry.dirty = true;
        }
      }
      return true;
    },

    drawVisibleTiles(ctx, state, viewBounds) {
      frameId += 1;
      const maxCol = Math.max(0, Math.ceil(WORLD_W / currentTileWorld) - 1);
      const maxRow = Math.max(0, Math.ceil(WORLD_H / currentTileWorld) - 1);
      const col0 = Math.max(0, Math.floor((viewBounds.minX || 0) / currentTileWorld));
      const col1 = Math.min(maxCol, Math.floor((viewBounds.maxX || WORLD_W) / currentTileWorld));
      const row0 = Math.max(0, Math.floor((viewBounds.minY || 0) / currentTileWorld));
      const row1 = Math.min(maxRow, Math.floor((viewBounds.maxY || WORLD_H) / currentTileWorld));

      const visibleCount = (col1 - col0 + 1) * (row1 - row0 + 1);

      // 1) Đánh dấu toàn bộ ô đang hiển thị thuộc frame hiện tại TRƯỚC khi bake/evict!
      for (let r = row0; r <= row1; r++) {
        for (let c = col0; c <= col1; c++) {
          const entry = tileMap.get(`${c}_${r}`);
          if (entry) entry.lastUsedFrame = frameId;
        }
      }

      // 2) Đồng bộ bake đầy đủ mọi ô còn thiếu hoặc dirty trong viewport & vẽ liền với 0.5px overlap khử seam!
      for (let r = row0; r <= row1; r++) {
        for (let c = col0; c <= col1; c++) {
          const key = `${c}_${r}`;
          let entry = tileMap.get(key);
          if (!entry || entry.dirty) {
            entry = bakeTileIntoEntry(c, r, state, entry);
          }
          if (entry) {
            entry.lastUsedFrame = frameId;
            ctx.drawImage(entry.canvas, entry.x - 0.5, entry.y - 0.5, entry.w + 1, entry.h + 1);
          }
        }
      }

      // 3) Chỉ dọn các ô đã nằm ngoài màn hình ít nhất 2 frame!
      evictOffscreenIfNeeded(visibleCount);
      return tileMap.size;
    },

    clear() {
      tileMap.clear();
      currentSig = '';
      currentLoc = -1;
    }
  };
}
