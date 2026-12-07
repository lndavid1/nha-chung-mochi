import React, { useState, useEffect, useRef } from 'react';
import { getSmartCanvasDpr } from '../../../utils/tabletPerfUtils';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, Sparkles, Gift, Ticket, Award, ArrowUpCircle, CheckCircle2 } from 'lucide-react';
import {
  VIP_CUSTOMERS,
  MOCHI_CHARMS,
  CHARM_RARITY_META,
  MAX_CHARM_LEVEL,
  MAX_DAILY_TOKEN_BUY,
  VIP_TIER_THRESHOLDS,
  getVipTier,
  getVipNextMilestone,
  getCharmCopiesNeeded,
  getClawTokenBuyCost,
  computeCodexPermanentStats
} from './vipCodexSystem';
import { VipPortraitSVG, CharmIconSVG, ClawVipIconSVG } from './vipCodex2D';
import { DEPARTMENTS, formatMoney, getTodayStr } from './tycoonConfig';
import { soundEngine } from '../../../services/soundEngine';

const INK = '#4A3525';
const CABINET_BALLS = [
  { x: 0.16, y: 0.85, col: '#88C9A1', r: 11.5 },
  { x: 0.28, y: 0.86, col: '#FF8FA3', r: 11.5 },
  { x: 0.41, y: 0.85, col: '#38BDF8', r: 11.5 },
  { x: 0.50, y: 0.85, col: '#FACC15', r: 12.5 },
  { x: 0.59, y: 0.85, col: '#F59E0B', r: 11.5 },
  { x: 0.72, y: 0.86, col: '#C084FC', r: 11.5 },
  { x: 0.84, y: 0.85, col: '#FB923C', r: 11.5 }
];

const TIER_STYLES = {
  0: { label: 'Chưa gặp', bg: '#F2ECE4', border: '#B8A694', badge: '#D6C7B5', text: '#7D6352' },
  1: { label: 'Đồng', bg: '#FFF7ED', border: '#C2783A', badge: '#FDBA74', text: '#9A3412' },
  2: { label: 'Bạc', bg: '#F8FAFC', border: '#64748B', badge: '#CBD5E1', text: '#334155' },
  3: { label: 'Vàng', bg: '#FEFCE8', border: '#CA8A04', badge: '#FACC15', text: '#854D0E' }
};

function drawGachaBall(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Nửa dưới kem trắng
  ctx.beginPath();
  ctx.arc(cx, cy, r - 0.6, 0, Math.PI);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();

  // Đường chia giữa & nút bấm cầu
  ctx.beginPath();
  ctx.moveTo(cx - r + 0.8, cy);
  ctx.lineTo(cx + r - 0.8, cy);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.stroke();

  // Điểm sáng bóng
  ctx.beginPath();
  ctx.arc(cx - r * 0.34, cy - r * 0.36, r * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fill();
  ctx.restore();
}

export default function VipClawModal({
  open,
  initialTab = 'claw',
  state,
  incomePerMin = 60,
  onClose,
  onPlayClaw,
  onUpgradeCharm,
  onClaimDailyToken,
  onBuyToken
}) {
  const [tab, setTab] = useState(initialTab); // 'claw' | 'codex'
  const [selectedVipId, setSelectedVipId] = useState(null);
  const [lastResults, setLastResults] = useState(null); // { items: [{ charm, isNew, isMaxBonus }], hitGold }
  const [isPlaying, setIsPlaying] = useState(false);

  const dragStartYRef = useRef(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  // State animation 60fps trên Canvas (Zero React re-render per frame!)
  const canvasRef = useRef(null);
  const animRef = useRef({
    phase: 'idle', // 'idle' | 'drop' | 'grab' | 'lift_mid' | 'shake' | 'fall' | 'lift_top'
    clawX: 0.5,
    dir: 1,
    speedMult: 1,
    ropeLen: 0.14,
    grabbedCol: '#FACC15',
    hasBall: false,
    ballFallY: 0,
    ballFallVy: 0,
    zone: 'normal',
    pendingRes: null,
    phaseTimer: 0
  });
  const onPlayClawRef = useRef(onPlayClaw);
  onPlayClawRef.current = onPlayClaw;

  useEffect(() => {
    if (open) {
      setTab(initialTab || 'claw');
      setSelectedVipId(null);
    }
  }, [open, initialTab]);

  // Vòng lặp 60fps vẽ Tủ Kính Máy Gắp Thú 2D
  useEffect(() => {
    if (!open || tab !== 'claw') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const a = animRef.current;

      // Cập nhật logic càng gắp 60fps (Hardcore 1.35x + rung lắc tuột bóng thật!)
      if (a.phase === 'idle') {
        a.clawX += a.dir * 0.65 * (a.speedMult || 1) * dt;
        if (a.clawX >= 0.88) {
          a.clawX = 0.88;
          a.dir = -1;
          a.speedMult = 0.9 + Math.random() * 0.32;
        } else if (a.clawX <= 0.12) {
          a.clawX = 0.12;
          a.dir = 1;
          a.speedMult = 0.9 + Math.random() * 0.32;
        }
        a.ropeLen = 0.14;
      } else if (a.phase === 'drop') {
        a.ropeLen += 1.55 * dt;
        if (a.ropeLen >= 0.72) {
          a.ropeLen = 0.72;
          a.phase = 'grab';
          a.phaseTimer = 0.2;
          a.hasBall = a.zone !== 'miss';
        }
      } else if (a.phase === 'grab') {
        a.phaseTimer -= dt;
        if (a.phaseTimer <= 0) {
          a.phase = a.hasBall ? 'lift_mid' : 'lift_top';
        }
      } else if (a.phase === 'lift_mid') {
        a.ropeLen -= 1.2 * dt;
        if (a.ropeLen <= 0.44) {
          a.ropeLen = 0.44;
          a.phase = 'shake';
          a.phaseTimer = 0.45; // Rung lắc kịch tính 450ms giữa đường!
        }
      } else if (a.phase === 'shake') {
        a.phaseTimer -= dt;
        if (a.phaseTimer <= 0) {
          const outcome = a.pendingRes?.outcome || 'slip';
          if (outcome === 'slip') {
            a.hasBall = false;
            a.ballFallY = 16 + a.ropeLen * (166 - 22) + 15;
            a.ballFallVy = 40;
            a.phase = 'fall';
            soundEngine.play('clawSlip');
          } else {
            a.phase = 'lift_top';
          }
        }
      } else if (a.phase === 'fall') {
        a.ballFallVy += 420 * dt;
        a.ballFallY += a.ballFallVy * dt;
        a.ropeLen = Math.max(0.16, a.ropeLen - 0.9 * dt);
        if (a.ballFallY >= 145 && a.ropeLen <= 0.18) {
          a.phase = 'idle';
          const res = a.pendingRes;
          a.pendingRes = null;
          setIsPlaying(false);
          if (res) setLastResults(res);
        }
      } else if (a.phase === 'lift_top') {
        a.ropeLen -= 1.35 * dt;
        if (a.ropeLen <= 0.16) {
          a.ropeLen = 0.16;
          a.phase = 'idle';
          const res = a.pendingRes;
          a.pendingRes = null;
          a.hasBall = false;
          setIsPlaying(false);
          if (res) {
            setLastResults(res);
            if (res.items?.length > 0) {
              soundEngine.play('clawWin');
              try {
                confetti({
                  particleCount: res.hitGold ? 55 : 30,
                  spread: 65,
                  origin: { y: 0.52 },
                  colors: ['#FACC15', '#FF8FA3', '#38BDF8', '#88C9A1']
                });
              } catch {
                // ignore
              }
            } else {
              soundEngine.play('clawSlip');
            }
          }
        }
      }

      // Vẽ Canvas Retina 2D sắc nét (Smart DPR cho Máy Tính Bảng)
      const dpr = getSmartCanvasDpr();
      const W = 320;
      const H = 166;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);

      // Nền tủ kính gradient xanh kem dịu
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#E0F2FE');
      bg.addColorStop(0.7, '#FFFDF9');
      bg.addColorStop(1, '#FFE4EC');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Thanh ray trên đỉnh tủ
      ctx.fillStyle = '#FF9EB5';
      ctx.fillRect(0, 0, W, 16);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.lineTo(W, 16);
      ctx.stroke();

      // Đèn LED chấm sáng trên thanh ray
      for (let i = 0; i < 8; i++) {
        const lx = 20 + i * 40;
        const on = Math.floor(now / 360 + i) % 2 === 0;
        ctx.beginPath();
        ctx.arc(lx, 8, 3, 0, Math.PI * 2);
        ctx.fillStyle = on ? '#FEF08A' : '#FFFDF9';
        ctx.fill();
      }

      // Vùng Tâm Vàng HẸP 14% ở giữa đáy tủ (0.43..0.57 — căn chuẩn 80% trúng!)
      const goldPulse = 0.25 + Math.sin(now / 260) * 0.12;
      const gx1 = W * 0.43;
      const gw = W * 0.14;
      ctx.fillStyle = `rgba(250, 204, 21, ${goldPulse})`;
      ctx.fillRect(gx1, 16, gw, H - 16);
      ctx.strokeStyle = 'rgba(202, 138, 4, 0.85)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(gx1, 18, gw, H - 20);
      ctx.setLineDash([]);

      // Nhãn vùng tâm vàng hẹp
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = '#CA8A04';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 56, 22, 112, 16, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = '900 8px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#854D0E';
      ctx.fillText('★ TÂM VÀNG 14% • 80% ★', W / 2, 30.5);

      // Vẽ các quả cầu gacha ở đáy tủ (chừa khoảng trống dễ trượt càng!)
      for (let i = 0; i < CABINET_BALLS.length; i++) {
        const b = CABINET_BALLS[i];
        drawGachaBall(ctx, b.x * W, b.y * H, b.r, b.col);
      }

      // Vẽ xe trượt + dây + càng gắp cơ học 2D
      const shakeDx = a.phase === 'shake' ? Math.sin(now / 24) * 4.5 : 0;
      const cx = a.clawX * W + shakeDx;
      const ropeBottom = 16 + a.ropeLen * (H - 22);
      const isClosed = a.phase === 'grab' || a.phase === 'lift_mid' || a.phase === 'shake' || (a.phase === 'lift_top' && a.hasBall);

      // Dây cáp
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(a.clawX * W, 16);
      ctx.lineTo(cx, ropeBottom);
      ctx.stroke();

      // Xe trượt trên ray
      ctx.fillStyle = '#FFE082';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(a.clawX * W - 13, 10, 26, 10, 4);
      ctx.fill();
      ctx.stroke();

      // Cụm càng 2 bên
      const spread = isClosed ? 8 : 14;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 4, ropeBottom);
      ctx.lineTo(cx - spread, ropeBottom + 11);
      ctx.lineTo(cx - (isClosed ? 5 : 9), ropeBottom + 20);
      ctx.moveTo(cx + 4, ropeBottom);
      ctx.lineTo(cx + spread, ropeBottom + 11);
      ctx.lineTo(cx + (isClosed ? 5 : 9), ropeBottom + 20);
      ctx.stroke();

      // Đầu khớp càng
      ctx.fillStyle = '#FF8FA3';
      ctx.beginPath();
      ctx.roundRect(cx - 8, ropeBottom - 5, 16, 8, 3);
      ctx.fill();
      ctx.stroke();

      // Quả cầu đang được kẹp hoặc đang rơi tuột xuống tủ
      if (a.hasBall && (a.phase === 'lift_mid' || a.phase === 'shake' || a.phase === 'lift_top')) {
        drawGachaBall(ctx, cx, ropeBottom + 15, 11.5, a.grabbedCol);
      } else if (a.phase === 'fall') {
        drawGachaBall(ctx, a.clawX * W, a.ballFallY, 11.5, a.grabbedCol);
      }

      // Vệt sáng chéo kính tủ
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(16, 18);
      ctx.lineTo(44, 18);
      ctx.lineTo(14, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [open, tab]);

  if (!open) return null;

  const today = getTodayStr();
  const codex = state.vipCodex || { vips: {}, charms: {}, tokens: 0, dailyFreeDate: '', dailyBuy: { date: today, count: 0 } };
  const stats = computeCodexPermanentStats(codex);
  const tokens = codex.tokens || 0;
  const canClaimFree = codex.dailyFreeDate !== today;
  const boughtToday = codex.dailyBuy?.date === today ? codex.dailyBuy.count || 0 : 0;
  const buyCost = getClawTokenBuyCost(boughtToday, incomePerMin);
  const canBuyToken = boughtToday < MAX_DAILY_TOKEN_BUY && state.cash >= buyCost;

  const handleDropClaw = () => {
    if (isPlaying || tokens < 1 || !onPlayClawRef.current) return;
    const a = animRef.current;
    const hitGold = Math.abs(a.clawX - 0.5) <= 0.07; // Vùng Tâm Vàng hẹp 14%
    const hitBall = CABINET_BALLS.find((b) => Math.abs(a.clawX - b.x) <= 0.046);
    const zone = hitGold ? 'gold' : hitBall ? 'normal' : 'miss';

    // Roll kết quả thật ngay (trừ 1 Vé dù thắng hay thua!) để animation rung/tuột đồng bộ 100%
    const res = onPlayClawRef.current(1, zone);
    if (!res) return;

    a.zone = zone;
    a.pendingRes = res;
    a.grabbedCol = hitGold ? '#FACC15' : hitBall?.col || '#FF8FA3';
    a.phase = 'drop';
    setIsPlaying(true);
    setLastResults(null);
    soundEngine.play('clawDrop');
  };

  const handleFastFive = () => {
    if (isPlaying || tokens < 5 || !onPlayClaw) return;
    const res = onPlayClaw(5, 'fast5');
    if (res) {
      setLastResults(res);
      if (res.items?.length > 0) {
        soundEngine.play('clawWin');
        try {
          confetti({ particleCount: 55, spread: 70, origin: { y: 0.55 } });
        } catch {
          // ignore
        }
      } else {
        soundEngine.play('clawSlip');
      }
    }
  };

  const selectedVip = selectedVipId ? VIP_CUSTOMERS.find((v) => v.id === selectedVipId) : null;

  return (
    <div
      className="fixed inset-0 z-[94] flex items-end sm:items-center justify-center bg-[#4A3525]/55 backdrop-blur-sm p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.96 }}
        animate={{ opacity: 1, y: dragOffsetY, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[392px] max-h-[88dvh] rounded-[28px] bg-[#FFF8F0] border-[2.6px] border-[#4A3525] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header kéo xuống để đóng */}
        <div
          onPointerDown={(e) => {
            dragStartYRef.current = e.clientY;
          }}
          onPointerMove={(e) => {
            if (dragStartYRef.current === null) return;
            setDragOffsetY(Math.max(0, e.clientY - dragStartYRef.current));
          }}
          onPointerUp={() => {
            if (dragOffsetY > 65) onClose();
            dragStartYRef.current = null;
            setDragOffsetY(0);
          }}
          onPointerCancel={() => {
            dragStartYRef.current = null;
            setDragOffsetY(0);
          }}
          className="px-3.5 py-2.5 bg-gradient-to-r from-[#FFD6E0] via-[#FFF3D6] to-[#DCFCE7] border-b-[2px] border-[#4A3525] flex items-center justify-between gap-2 touch-none cursor-grab shrink-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center shrink-0">
              <ClawVipIconSVG className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-black text-[#4A3525] truncate">
                Máy Gắp Thú & Sổ Tay VIP
              </div>
              <div className="text-[10px] font-bold text-[#7D6352] truncate">
                Buff vĩnh viễn xuyên suốt 6 Chi Nhánh!
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2 py-0.5 rounded-full bg-[#FFE066] border-[1.6px] border-[#4A3525] text-[10.5px] font-black text-[#4A3525] flex items-center gap-1 tabular-nums">
              <Ticket className="w-3 h-3" />
              {tokens} Vé
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng Máy Gắp Thú"
              className="w-8 h-8 rounded-full bg-[#FFFDF9] border-[1.8px] border-[#4A3525] flex items-center justify-center active:scale-95"
            >
              <X className="w-4 h-4 text-[#4A3525]" />
            </button>
          </div>
        </div>

        {/* 2 Tab chính */}
        <div className="px-3 pt-2.5 pb-1.5 grid grid-cols-2 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTab('claw')}
            className={`py-1.5 rounded-xl border-[1.8px] border-[#4A3525] text-[11.5px] font-black transition-colors relative ${
              tab === 'claw' ? 'bg-[#FFB7C5] text-[#4A3525]' : 'bg-[#FFFDF9] text-[#7D6352]'
            }`}
          >
            Máy Gắp Thú ({stats.unlockedCharmCount}/12)
            {(tokens > 0 || canClaimFree) && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#EF4444] border border-[#FFFDF9]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('codex')}
            className={`py-1.5 rounded-xl border-[1.8px] border-[#4A3525] text-[11.5px] font-black transition-colors ${
              tab === 'codex' ? 'bg-[#FFE082] text-[#4A3525]' : 'bg-[#FFFDF9] text-[#7D6352]'
            }`}
          >
            Sổ Tay VIP ({stats.unlockedVipCount}/20)
          </button>
        </div>

        {/* Nội dung cuộn độc lập */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-3.5 space-y-2.5">
          {tab === 'claw' ? (
            <>
              {/* Tủ kính Máy Gắp Thú 2D tương tác 60fps */}
              <div className="rounded-2xl border-[2.2px] border-[#4A3525] overflow-hidden bg-[#FFFDF9] shadow-md">
                <canvas
                  ref={canvasRef}
                  className="w-full h-[156px] block"
                  aria-label="Máy Gắp Thú Mochi 2D"
                />
                <div className="p-2.5 bg-[#FFF5EB] border-t-[2px] border-[#4A3525] space-y-2">
                  {/* Kết quả vừa gắp (Hỗ trợ cả Trúng Bùa, Hụt Càng, Tuột Bóng & Tổng kết x5!) */}
                  {lastResults && (
                    <div
                      className={`p-2 rounded-xl border-[1.6px] space-y-1 ${
                        lastResults.items?.length > 0
                          ? 'bg-[#FEF9C3] border-[#CA8A04]'
                          : 'bg-[#EFEAE2] border-[#6B5E54]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10.5px] font-black text-[#4A3525]">
                        <span className="flex items-center gap-1">
                          <Sparkles
                            className={`w-3.5 h-3.5 ${
                              lastResults.items?.length > 0 ? 'text-[#E87A4D]' : 'text-[#7D6352]'
                            }`}
                          />
                          {lastResults.summaryText ||
                            (lastResults.items?.length > 0
                              ? lastResults.hitGold
                                ? 'CHUẨN TÂM VÀNG! GIỮ CHẮC BÓNG!'
                                : `Gắp trúng ${lastResults.items.length} Bùa May Mắn!`
                              : lastResults.failMessage || 'Á! Tuột tay mất rồi! (0 Bùa)')}
                        </span>
                      </div>
                      {lastResults.items?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {lastResults.items.map((it, idx) => {
                            const rm = CHARM_RARITY_META[it.charm.rarity] || CHARM_RARITY_META.common;
                            return (
                              <div
                                key={`${it.charm.id}_${idx}`}
                                style={{ backgroundColor: rm.bg, borderColor: rm.border }}
                                className="px-2 py-1 rounded-xl border-[1.4px] flex items-center gap-1.5"
                              >
                                <CharmIconSVG charmId={it.charm.id} className="w-6 h-6 shrink-0" />
                                <div className="leading-tight">
                                  <div className="text-[10px] font-black text-[#4A3525]">
                                    {it.charm.name}
                                  </div>
                                  <div className="text-[8.5px] font-extrabold" style={{ color: rm.text }}>
                                    {it.isMaxBonus
                                      ? '+25 Bản Vẽ Sếp!'
                                      : it.isNew
                                      ? `MỚI! (${rm.label})`
                                      : `+1 mảnh (${rm.label})`}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Nút chính Thả Càng + Gắp x5 */}
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={isPlaying || tokens < 1}
                      onClick={handleDropClaw}
                      className={`tactile-btn flex-1 py-2.5 rounded-xl border-2 border-[#4A3525] text-xs font-black transition-all ${
                        !isPlaying && tokens >= 1
                          ? 'bg-gradient-to-r from-[#FF8FA3] to-[#FFB7C5] text-[#4A3525]'
                          : 'bg-[#E5DDD4] text-[#7D6352] opacity-70'
                      }`}
                    >
                      {isPlaying
                        ? 'Đang thả càng gắp...'
                        : tokens >= 1
                        ? 'THẢ CÀNG GẮP! (1 Vé)'
                        : 'Hết Vé — Nhận Free bên dưới!'}
                    </button>
                    {tokens >= 5 && (
                      <button
                        type="button"
                        disabled={isPlaying}
                        onClick={handleFastFive}
                        className="tactile-btn px-3 py-2.5 rounded-xl bg-[#FFE066] border-2 border-[#4A3525] text-[11px] font-black text-[#4A3525] shrink-0"
                      >
                        Gắp x5
                      </button>
                    )}
                  </div>

                  {/* 2 Nguồn nhận Vé ngay trong tủ */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={!canClaimFree}
                      onClick={onClaimDailyToken}
                      className={`tactile-btn py-1.5 px-2 rounded-xl border-[1.5px] border-[#4A3525] text-[10px] font-black flex items-center justify-center gap-1 ${
                        canClaimFree
                          ? 'bg-[#63C784] text-[#FFFDF9]'
                          : 'bg-[#EFECE6] text-[#7D6352] opacity-70'
                      }`}
                    >
                      {canClaimFree ? <Gift className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{canClaimFree ? 'Nhận 1 Vé Free!' : 'Đã nhận hôm nay'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!canBuyToken}
                      onClick={onBuyToken}
                      className={`tactile-btn py-1.5 px-2 rounded-xl border-[1.5px] border-[#4A3525] text-[10px] font-black tabular-nums ${
                        canBuyToken
                          ? 'bg-[#FFE082] text-[#4A3525]'
                          : 'bg-[#EFECE6] text-[#7D6352] opacity-65'
                      }`}
                    >
                      {boughtToday >= MAX_DAILY_TOKEN_BUY
                        ? 'Đã đổi 2/2 Vé ngày'
                        : `Đổi 1 Vé ($${formatMoney(buyCost)})`}
                    </button>
                  </div>
                </div>
              </div>

              {/* Khay 12 Bùa May Mắn (Lưới 3 cột) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-black text-[#4A3525] px-0.5">
                  <span>Bộ Sưu Tập 12 Bùa May Mắn</span>
                  <span className="text-[10px] text-[#2F7D4E]">
                    Tổng +{Math.round(stats.allProfit * 100)}% Doanh thu
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {MOCHI_CHARMS.map((charm) => {
                    const entry = codex.charms?.[charm.id];
                    const lv = entry?.level || 0;
                    const copies = entry?.copies || 0;
                    const needed = getCharmCopiesNeeded(lv);
                    const canUp = lv > 0 && lv < MAX_CHARM_LEVEL && copies >= needed;
                    const rm = CHARM_RARITY_META[charm.rarity] || CHARM_RARITY_META.common;
                    return (
                      <div
                        key={charm.id}
                        style={{
                          backgroundColor: lv > 0 ? rm.bg : '#F3EFEA',
                          borderColor: lv > 0 ? rm.border : '#C4B7AA'
                        }}
                        className={`p-1.5 rounded-2xl border-[1.6px] flex flex-col items-center text-center justify-between gap-1 ${
                          lv === 0 ? 'opacity-65' : ''
                        }`}
                      >
                        <span
                          style={{ backgroundColor: rm.badgeBg, color: '#4A3525' }}
                          className="px-1.5 py-0.2 rounded-full text-[8px] font-black border border-[#4A3525]/40"
                        >
                          {lv > 0 ? `Lv.${lv}/${MAX_CHARM_LEVEL}` : rm.label}
                        </span>
                        <CharmIconSVG charmId={charm.id} className="w-9 h-9" />
                        <div className="text-[9px] font-black text-[#4A3525] leading-tight line-clamp-2">
                          {charm.name}
                        </div>
                        <div className="text-[8px] font-bold text-[#6E5644] leading-tight line-clamp-2">
                          {charm.desc}
                        </div>
                        {lv > 0 && lv < MAX_CHARM_LEVEL ? (
                          <button
                            type="button"
                            disabled={!canUp}
                            onClick={() => onUpgradeCharm && onUpgradeCharm(charm.id)}
                            className={`w-full py-1 rounded-lg border border-[#4A3525] text-[8.5px] font-black flex items-center justify-center gap-0.5 tabular-nums ${
                              canUp
                                ? 'bg-[#63C784] text-[#FFFDF9] animate-pulse'
                                : 'bg-[#FFFDF9] text-[#7D6352]'
                            }`}
                          >
                            {canUp && <ArrowUpCircle className="w-2.5 h-2.5" />}
                            <span>{canUp ? 'Nâng Cấp!' : `${copies}/${needed}`}</span>
                          </button>
                        ) : lv >= MAX_CHARM_LEVEL ? (
                          <span className="w-full py-0.5 rounded-lg bg-[#FACC15] border border-[#4A3525] text-[8.5px] font-black text-[#4A3525]">
                            MAX
                          </span>
                        ) : (
                          <span className="text-[8px] font-extrabold text-[#9A8575]">Chưa mở</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Tổng hợp tiến độ Sổ Tay 20 Khách VIP */}
              <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#FFF3D6] to-[#E6F7EC] border-[1.8px] border-[#4A3525] space-y-1.5">
                <div className="flex items-center justify-between text-[11.5px] font-black text-[#4A3525]">
                  <span className="flex items-center gap-1">
                    <Award className="w-4 h-4 text-[#E87A4D]" />
                    Đã đón {stats.unlockedVipCount}/20 Vị Khách VIP
                  </span>
                  <span className="text-[10px] text-[#2F7D4E] tabular-nums">
                    +1 Vé mỗi mốc mới!
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#4A3525]/15 overflow-hidden">
                  <div
                    className="h-full bg-[#63C784] transition-all"
                    style={{ width: `${Math.round((stats.unlockedVipCount / 20) * 100)}%` }}
                  />
                </div>
                <div className="text-[9.5px] font-bold text-[#6E5644]">
                  Tổng buff Sổ Tay & Bùa: <strong>+{Math.round(stats.allProfit * 100)}%</strong> Doanh thu •{' '}
                  <strong>+{Math.round(stats.perfectChance * 100)}%</strong> Hoàn Hảo •{' '}
                  <strong>+{Math.round(stats.offlineBonus * 100)}%</strong> Ngoại tuyến
                </div>
              </div>

              {/* Thẻ chi tiết khi chạm 1 Khách VIP */}
              {selectedVip && (() => {
                const count = codex.vips?.[selectedVip.id]?.count || 0;
                const tier = getVipTier(count);
                const ts = TIER_STYLES[tier];
                const favDept = DEPARTMENTS.find((d) => d.id === selectedVip.favoriteStall);
                return (
                  <div
                    style={{ backgroundColor: ts.bg, borderColor: ts.border }}
                    className="p-2.5 rounded-2xl border-[2px] space-y-1.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <VipPortraitSVG vip={selectedVip} unlocked={tier > 0} className="w-12 h-12 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-black text-[#4A3525]">{selectedVip.name}</span>
                          <span
                            style={{ backgroundColor: ts.badge, color: ts.text }}
                            className="px-1.5 py-0.5 rounded-full text-[8.5px] font-black border border-[#4A3525]/40"
                          >
                            {ts.label} ({count} lần)
                          </span>
                        </div>
                        <p className="text-[10px] font-bold text-[#6E5644] mt-0.5 leading-snug">
                          {tier > 0 ? selectedVip.bio : selectedVip.unlockHint}
                        </p>
                      </div>
                    </div>
                    <div className="text-[9.5px] font-extrabold text-[#4A3525] flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded-lg bg-[#FFFDF9] border border-[#4A3525]/30">
                        Ưa thích: {selectedVip.favoriteStall === 'pateStand' ? 'Quầy Pate Nhà Làm' : favDept?.shortName || 'Tiệm Bánh'}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#E6F7EC] border border-[#4A3525]/30 text-[#2F7D4E]">
                        Mốc {VIP_TIER_THRESHOLDS.join('/')}: +
                        {selectedVip.buff.values.map((v) => `${Math.round(v * 100)}%`).join(' / ')} {selectedVip.buff.unit}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Lưới 20 Khách VIP */}
              <div className="grid grid-cols-2 gap-1.5">
                {VIP_CUSTOMERS.map((vip) => {
                  const count = codex.vips?.[vip.id]?.count || 0;
                  const tier = getVipTier(count);
                  const nextMs = getVipNextMilestone(count);
                  const ts = TIER_STYLES[tier];
                  const activeVal = tier > 0 ? Math.round((vip.buff.values[tier - 1] || 0) * 100) : 0;
                  const isSel = selectedVipId === vip.id;
                  return (
                    <button
                      key={vip.id}
                      type="button"
                      onClick={() => setSelectedVipId(isSel ? null : vip.id)}
                      style={{ backgroundColor: ts.bg, borderColor: isSel ? '#FF9B71' : ts.border }}
                      className={`p-2 rounded-2xl border-[1.8px] text-left flex items-center gap-2 transition-all ${
                        isSel ? 'ring-2 ring-[#FF9B71]' : ''
                      }`}
                    >
                      <VipPortraitSVG vip={vip} unlocked={tier > 0} className="w-11 h-11 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10.5px] font-black text-[#4A3525] truncate">
                          {tier > 0 ? vip.name : 'Khách Bí Ẩn'}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span
                            style={{ backgroundColor: ts.badge, color: ts.text }}
                            className="px-1.5 py-0.2 rounded-full text-[8px] font-black border border-[#4A3525]/30"
                          >
                            {ts.label}
                          </span>
                          <span className="text-[8.5px] font-extrabold text-[#7D6352] tabular-nums">
                            {count}/{nextMs}
                          </span>
                        </div>
                        <div className="text-[8.5px] font-bold text-[#6E5644] mt-0.5 line-clamp-2 leading-tight">
                          {tier > 0
                            ? `+${activeVal}% ${vip.buff.unit}`
                            : vip.unlockHint}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
