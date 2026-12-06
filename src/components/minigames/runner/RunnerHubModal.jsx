import React, { useState } from 'react';
import {
  RUNNER_BOARDS,
  RUNNER_UPGRADES,
  WEEKLY_RELAY_MILESTONES,
  MOCHI_LETTERS,
  MAX_UPGRADE_LEVEL,
  MAX_SCORE_MULTIPLIER,
  getUpgradeDuration,
  getUpgradeCost,
  getActiveMissionsForSet,
  getVnDateKey,
  getVnWeekKey
} from './runnerConfig';
import {
  GoldenFishSvg,
  BoardSvg,
  RunnerUpgradeIconSvg,
  DailyTrophySvg
} from './runnerAssets2D';

export default function RunnerHubModal({
  progress,
  playerRole = 'player1',
  myName = 'Chủ 1',
  partnerName = 'Chủ 2',
  onStartRun,
  onBuyBoard,
  onEquipBoard,
  onBuyUpgrade,
  onClaimMochiDaily,
  onClaimWeeklyMilestone,
  onExit
}) {
  const [tab, setTab] = useState('boards');

  const todayKey = getVnDateKey();
  const weekKey = getVnWeekKey();
  const dailyData = progress?.daily?.[todayKey] || {
    p1: { score: 0, distance: 0 },
    p2: { score: 0, distance: 0 },
    lettersCollected: [],
    mochiClaimed: false
  };
  const weeklyData = progress?.weekly?.[weekKey] || {
    p1Meters: 0,
    p2Meters: 0,
    claimedMilestones: []
  };

  const letters = Array.isArray(dailyData.lettersCollected) ? dailyData.lettersCollected : [];
  const allLettersDone = MOCHI_LETTERS.every((ch) => letters.includes(ch));
  const dailyHasRedDot = !dailyData.mochiClaimed && letters.length < 5;

  const activeMissions = getActiveMissionsForSet(progress?.missionSetIdx || 0);
  const myMeters = playerRole === 'player1' ? weeklyData.p1Meters : weeklyData.p2Meters;
  const partnerMeters = playerRole === 'player1' ? weeklyData.p2Meters : weeklyData.p1Meters;
  const totalWeeklyMeters = myMeters + partnerMeters;

  const p1Best = progress?.records?.player1 || { bestScore: 0, bestDistance: 0 };
  const p2Best = progress?.records?.player2 || { bestScore: 0, bestDistance: 0 };
  const myBest = playerRole === 'player1' ? p1Best : p2Best;
  const partnerBest = playerRole === 'player1' ? p2Best : p1Best;

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#FFF9F2] text-[#4A3525] overflow-hidden">
      {/* Header gọn cho 375x667 & chuẩn Safe Area iPhone */}
      <div
        className="shrink-0 px-3 pb-2.5 flex items-center justify-between border-b-2 border-[#4A3525]/15 bg-[#FFEEDB]"
        style={{ paddingTop: 'max(env(safe-area-inset-top), 14px)' }}
      >
        <button
          type="button"
          onClick={onExit}
          className="px-2.5 py-1.5 rounded-xl bg-white border-2 border-[#4A3525] text-xs font-black shadow-[0_2px_0_#4A3525] active:translate-y-0.5"
        >
          ← Nhà
        </button>

        <div className="flex flex-col items-center">
          <div className="text-sm font-black tracking-tight text-[#4A3525] leading-tight">
            Tôm Chạy Phố
          </div>
          <div className="text-[10px] font-bold text-[#8B6B52]">
            Hệ số điểm <span className="text-[#D97706] font-black">x{progress?.scoreMultiplier || 1}</span>
            {' • '}Kỷ lục {Math.floor(myBest.bestDistance || 0)}m
          </div>
        </div>

        <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FEF3C7] border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525]">
          <GoldenFishSvg size={18} />
          <span className="text-xs font-black tabular-nums">
            {(progress?.fishCoins || 0).toLocaleString()}
          </span>
        </div>
      </div>

      {/* 2 Nút chế độ chơi chính */}
      <div className="shrink-0 px-3 pt-2.5 pb-2 grid grid-cols-2 gap-2 bg-[#FFF9F2]">
        <button
          type="button"
          onClick={() => onStartRun('free')}
          className="relative py-2.5 px-2 rounded-2xl bg-[#FF8A5B] text-white border-2 border-[#4A3525] shadow-[0_3px_0_#4A3525] active:translate-y-0.5 flex flex-col items-center justify-center"
        >
          <span className="text-xs font-black tracking-wide">▶ CHẠY TỰ DO</span>
          <span className="text-[10px] font-bold opacity-90">5 Cung Đường • Boss</span>
        </button>

        <button
          type="button"
          onClick={() => onStartRun('daily')}
          className="relative py-2.5 px-2 rounded-2xl bg-[#6366F1] text-white border-2 border-[#4A3525] shadow-[0_3px_0_#4A3525] active:translate-y-0.5 flex flex-col items-center justify-center"
        >
          {dailyHasRedDot && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#EF4444] border-2 border-white text-[9px] font-black flex items-center justify-center">
              !
            </span>
          )}
          <span className="text-xs font-black tracking-wide flex items-center gap-1">
            <DailyTrophySvg size={14} /> ĐỀ THI NGÀY
          </span>
          <span className="text-[10px] font-bold opacity-90">
            M-O-C-H-I ({letters.length}/5)
          </span>
        </button>
      </div>

      {/* 4 Tab Garage */}
      <div className="shrink-0 px-3 pb-2">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#F3E5D8] border-2 border-[#4A3525]/20">
          {[
            { id: 'boards', label: 'Ván (6)' },
            { id: 'upgrades', label: 'Nâng Cấp' },
            { id: 'missions', label: `Mục x${progress?.scoreMultiplier || 1}` },
            { id: 'coop', label: 'Co-op' }
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-1.5 rounded-xl text-[11px] font-black transition-all ${
                  active
                    ? 'bg-[#4A3525] text-[#FFF9F2] shadow-sm'
                    : 'text-[#6B4F3B] hover:bg-white/60'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nội dung Tab (cuộn mượt bên trong, tôn trọng Safe Area đáy) */}
      <div
        className="flex-1 overflow-y-auto px-3 space-y-2.5"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 18px)' }}
      >
        {tab === 'boards' && (
          <div className="space-y-2">
            {RUNNER_BOARDS.map((board) => {
              const owned = (progress?.ownedBoards || []).includes(board.id);
              const equipped = progress?.equippedBoard === board.id;
              const canAfford = (progress?.fishCoins || 0) >= board.price;

              return (
                <div
                  key={board.id}
                  className={`p-2.5 rounded-2xl border-2 flex items-center gap-2.5 ${
                    equipped
                      ? 'bg-[#FEF3C7] border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                      : 'bg-white border-[#4A3525]/25'
                  }`}
                >
                  <div className="shrink-0 w-14 h-11 rounded-xl bg-[#FFF7ED] border border-[#4A3525]/20 flex items-center justify-center">
                    <BoardSvg boardId={board.id} size={50} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black truncate">{board.name}</span>
                      {equipped && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#16A34A] text-white text-[9px] font-black">
                          ĐANG DÙNG
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#7A5C43] leading-snug mt-0.5">
                      {board.perk}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {owned ? (
                      <button
                        type="button"
                        disabled={equipped}
                        onClick={() => onEquipBoard(board.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 border-[#4A3525] ${
                          equipped
                            ? 'bg-[#E5E7EB] text-[#6B7280] border-[#9CA3AF]'
                            : 'bg-[#FFF3E0] text-[#4A3525] shadow-[0_2px_0_#4A3525] active:translate-y-0.5'
                        }`}
                      >
                        {equipped ? 'Đã Chọn' : 'Trang Bị'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyBoard(board.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 flex items-center gap-1 ${
                          canAfford
                            ? 'bg-[#F59E0B] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525] active:translate-y-0.5'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        <GoldenFishSvg size={13} />
                        <span>{board.price}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'upgrades' && (
          <div className="space-y-2">
            {RUNNER_UPGRADES.map((upg) => {
              const lv = progress?.upgrades?.[upg.id] || 1;
              const isMax = lv >= MAX_UPGRADE_LEVEL;
              const dur = getUpgradeDuration(upg.id, lv);
              const nextDur = isMax ? dur : getUpgradeDuration(upg.id, lv + 1);
              const cost = getUpgradeCost(upg.id, lv);
              const canAfford = !isMax && (progress?.fishCoins || 0) >= cost;

              return (
                <div
                  key={upg.id}
                  className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center gap-2.5"
                >
                  <div className="shrink-0 w-12 h-12 rounded-xl bg-[#FFF7ED] border border-[#4A3525]/20 flex items-center justify-center">
                    <RunnerUpgradeIconSvg upgradeId={upg.id} size={34} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black truncate">{upg.name}</span>
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-[#FEF3C7] text-[#92400E]">
                        Lv.{lv}/{MAX_UPGRADE_LEVEL}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#7A5C43] mt-0.5">{upg.desc}</p>
                    <div className="mt-1.5 flex items-center gap-1">
                      {Array.from({ length: MAX_UPGRADE_LEVEL }).map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 flex-1 rounded-full ${
                            idx < lv ? 'bg-[#F59E0B]' : 'bg-[#E5D5C5]'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[10px] font-bold text-[#6B4F3B] mt-1">
                      Thời lượng: <span className="text-[#4A3525] font-black">{dur}s</span>
                      {!isMax && <span className="text-[#16A34A]"> → {nextDur}s</span>}
                    </div>
                  </div>
                  <div className="shrink-0">
                    {isMax ? (
                      <span className="px-2 py-1.5 rounded-xl bg-[#DCFCE7] text-[#15803D] text-[10px] font-black border border-[#86EFAC]">
                        MAX
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyUpgrade(upg.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black border-2 flex items-center gap-1 ${
                          canAfford
                            ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525] active:translate-y-0.5'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        <GoldenFishSvg size={13} />
                        <span>{cost}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'missions' && (
          <div className="space-y-2.5">
            <div className="p-3 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525] flex items-center justify-between">
              <div>
                <div className="text-xs font-black text-[#4A3525]">
                  Hệ Số Điểm Vĩnh Viễn
                </div>
                <div className="text-[11px] text-[#7A5C43]">
                  Xong 3 nhiệm vụ dưới đây → +1x & +120 Cá Vàng!
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#4A3525] text-[#FDE68A] text-base font-black">
                x{progress?.scoreMultiplier || 1}
                <span className="text-[10px] opacity-75">/{MAX_SCORE_MULTIPLIER}</span>
              </div>
            </div>

            {activeMissions.map((m) => {
              const cur = Math.min(m.target, Math.floor(progress?.missionProgress?.[m.key] || 0));
              const pct = Math.min(100, Math.round((cur / m.target) * 100));
              const done = cur >= m.target;
              return (
                <div
                  key={m.key}
                  className={`p-2.5 rounded-2xl border-2 ${
                    done ? 'bg-[#DCFCE7] border-[#16A34A]' : 'bg-white border-[#4A3525]/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>{m.title}</span>
                    <span className={done ? 'text-[#15803D]' : 'text-[#D97706]'}>
                      {cur}/{m.target}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-[#E5D5C5] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        done ? 'bg-[#16A34A]' : 'bg-[#F59E0B]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'coop' && (
          <div className="space-y-3">
            {/* Đề Thi Ngày M-O-C-H-I */}
            <div className="p-3 rounded-2xl bg-white border-2 border-[#4A3525]/25 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <DailyTrophySvg size={18} />
                  <span className="text-xs font-black">Đề Thi Ngày ({todayKey})</span>
                </div>
                <span className="text-[10px] font-bold text-[#6366F1]">Cùng 1 cung đường!</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded-xl bg-[#FFF7ED] border border-[#4A3525]/15">
                  <div className="font-bold text-[#7A5C43] truncate">{myName} (Bạn)</div>
                  <div className="font-black text-sm text-[#4A3525]">
                    {(playerRole === 'player1' ? dailyData.p1.score : dailyData.p2.score).toLocaleString()} đ
                  </div>
                  <div className="text-[10px] text-[#8B6B52]">
                    {Math.floor(playerRole === 'player1' ? dailyData.p1.distance : dailyData.p2.distance)}m • Kỷ lục {Math.floor(myBest.bestDistance || 0)}m
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-[#EEF2FF] border border-[#4A3525]/15">
                  <div className="font-bold text-[#4338CA] truncate">{partnerName}</div>
                  <div className="font-black text-sm text-[#312E81]">
                    {(playerRole === 'player1' ? dailyData.p2.score : dailyData.p1.score).toLocaleString()} đ
                  </div>
                  <div className="text-[10px] text-[#6366F1]">
                    {Math.floor(playerRole === 'player1' ? dailyData.p2.distance : dailyData.p1.distance)}m • Bóng Ma {Math.floor(partnerBest.bestDistance || 0)}m
                  </div>
                </div>
              </div>

              {/* 5 chữ cái M-O-C-H-I */}
              <div className="flex items-center justify-between gap-1 pt-1">
                <div className="flex items-center gap-1">
                  {MOCHI_LETTERS.map((ch) => {
                    const got = letters.includes(ch);
                    return (
                      <div
                        key={ch}
                        className={`w-7 h-7 rounded-lg border-2 font-black text-xs flex items-center justify-center ${
                          got
                            ? 'bg-[#F59E0B] text-white border-[#4A3525]'
                            : 'bg-[#F3E5D8] text-[#A88B73] border-[#4A3525]/25'
                        }`}
                      >
                        {ch}
                      </div>
                    );
                  })}
                </div>

                {dailyData.mochiClaimed ? (
                  <span className="px-2.5 py-1 rounded-xl bg-[#DCFCE7] text-[#15803D] text-[10px] font-black">
                    Đã Nhận Quà
                  </span>
                ) : allLettersDone ? (
                  <button
                    type="button"
                    onClick={onClaimMochiDaily}
                    className="px-2.5 py-1.5 rounded-xl bg-[#16A34A] text-white text-[11px] font-black border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] active:translate-y-0.5"
                  >
                    Nhận Quà Chéo!
                  </button>
                ) : (
                  <span className="text-[10px] font-bold text-[#7A5C43]">
                    Đủ 5 chữ nhận rương!
                  </span>
                )}
              </div>
              <div className="text-[10px] text-[#7A5C43] leading-snug">
                Thưởng đủ 5 chữ: +25 Xu Nhà • +2 Nguyên Liệu Bếp • +1 Rương Gỗ • +2 Vé Gắp • +250 Cá Vàng.
              </div>
            </div>

            {/* Tiếp Sức Tuần Co-op */}
            <div className="p-3 rounded-2xl bg-white border-2 border-[#4A3525]/25 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black">Tiếp Sức Tuần ({weekKey})</span>
                <span className="text-xs font-black text-[#D97706]">
                  {totalWeeklyMeters.toLocaleString()}m / 35.000m
                </span>
              </div>

              {/* Thanh 2 màu đóng góp */}
              <div className="h-3 rounded-full bg-[#E5D5C5] overflow-hidden flex border border-[#4A3525]/25">
                <div
                  className="h-full bg-[#FF8A5B]"
                  style={{ width: `${Math.min(100, (myMeters / 35000) * 100)}%` }}
                />
                <div
                  className="h-full bg-[#6366F1]"
                  style={{ width: `${Math.min(100, (partnerMeters / 35000) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-bold">
                <span className="text-[#EA580C]">● {myName}: {myMeters.toLocaleString()}m</span>
                <span className="text-[#4F46E5]">● {partnerName}: {partnerMeters.toLocaleString()}m</span>
              </div>

              <div className="space-y-1.5 pt-1">
                {WEEKLY_RELAY_MILESTONES.map((ms) => {
                  const claimed = (weeklyData.claimedMilestones || []).includes(ms.id);
                  const reached = totalWeeklyMeters >= ms.meters;
                  return (
                    <div
                      key={ms.id}
                      className={`p-2 rounded-xl border flex items-center justify-between gap-2 ${
                        claimed
                          ? 'bg-[#DCFCE7] border-[#86EFAC]'
                          : reached
                          ? 'bg-[#FEF3C7] border-[#4A3525]'
                          : 'bg-[#FFF9F2] border-[#4A3525]/15'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-black">{ms.title}</div>
                        <div className="text-[10px] text-[#7A5C43] leading-tight">
                          {ms.rewardDesc}
                        </div>
                      </div>
                      <div className="shrink-0">
                        {claimed ? (
                          <span className="text-[10px] font-black text-[#15803D]">Đã Nhận</span>
                        ) : reached ? (
                          <button
                            type="button"
                            onClick={() => onClaimWeeklyMilestone(ms.id)}
                            className="px-2.5 py-1 rounded-xl bg-[#F59E0B] text-white text-[10px] font-black border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525]"
                          >
                            Nhận
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-[#A88B73]">
                            {Math.min(99, Math.floor((totalWeeklyMeters / ms.meters) * 100))}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
