// Đồ họa 2D Vector Inline SVG cho Sảnh Chờ, Garage 6 Ván Trượt, 4 Nâng Cấp, Cá Vàng & Cúp Đề Thi Ngày
import React from 'react';

const INK = '#4A3525';

// 1. Cá Vàng Chạy Phố (Đơn vị tiền tệ riêng của Tôm Chạy Phố)
export function GoldenFishSvg({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 28 22" className={className} aria-hidden="true">
      <polygon points="21,11 27,5 26,17" fill="#F59E0B" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="12" cy="11" rx="9.5" ry="7" fill="#FACC15" stroke={INK} strokeWidth="2" />
      <ellipse cx="10" cy="8.5" rx="4" ry="2" fill="#FEF9C3" opacity="0.85" />
      <circle cx="7.5" cy="10" r="1.5" fill={INK} />
      <path d="M12 7 Q15 11 12 15" fill="none" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// 2. 6 Mẫu Ván Trượt 2D Vector Cozy Pastel
export function BoardSvg({ boardId = 'board_wood', className = 'w-14 h-9' }) {
  if (boardId === 'board_salmon') {
    return (
      <svg viewBox="0 0 64 34" className={className} aria-hidden="true">
        <path d="M6 17 C6 8 22 6 42 7 C54 8 60 12 60 17 C60 22 54 26 42 27 C22 28 6 26 6 17 Z" fill="#FB7185" stroke={INK} strokeWidth="2.4" />
        <path d="M16 11 Q24 17 16 23 M28 9 Q36 17 28 25 M40 9 Q47 17 40 25" fill="none" stroke="#FFE4E6" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="51" cy="15" r="2.2" fill={INK} />
      </svg>
    );
  }
  if (boardId === 'board_cloud') {
    return (
      <svg viewBox="0 0 64 34" className={className} aria-hidden="true">
        <path d="M14 25 C8 25 6 19 10 15 C11 9 19 6 26 9 C31 5 41 6 44 11 C52 10 58 15 56 21 C55 25 50 26 44 26 Z" fill="#E0F2FE" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M18 19 H44" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="24" cy="14" r="2" fill="#7DD3FC" />
        <circle cx="40" cy="14" r="2" fill="#7DD3FC" />
      </svg>
    );
  }
  if (boardId === 'board_neon') {
    return (
      <svg viewBox="0 0 64 34" className={className} aria-hidden="true">
        <rect x="6" y="9" width="52" height="16" rx="8" fill="#1E1B4B" stroke="#22D3EE" strokeWidth="2.5" />
        <rect x="11" y="13" width="42" height="8" rx="4" fill="#EC4899" />
        <line x1="16" y1="17" x2="48" y2="17" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (boardId === 'board_scooter') {
    return (
      <svg viewBox="0 0 64 34" className={className} aria-hidden="true">
        <circle cx="16" cy="26" r="5" fill="#4A3525" stroke="#FFFDF9" strokeWidth="1.5" />
        <circle cx="48" cy="26" r="5" fill="#4A3525" stroke="#FFFDF9" strokeWidth="1.5" />
        <rect x="12" y="19" width="38" height="6" rx="3" fill="#F97316" stroke={INK} strokeWidth="2.2" />
        <path d="M46 19 L50 6 H42" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="51" cy="10" r="3" fill="#FEF08A" stroke={INK} strokeWidth="1.6" />
      </svg>
    );
  }
  if (boardId === 'board_imperial') {
    return (
      <svg viewBox="0 0 64 34" className={className} aria-hidden="true">
        <path d="M5 17 L14 8 H50 L59 17 L50 26 H14 Z" fill="#FACC15" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M16 12 H48 L52 17 L48 22 H16 L12 17 Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.4" />
        <polygon points="32,10 35,15 40,15 36,18 37,23 32,20 27,23 28,18 24,15 29,15" fill="#EF4444" stroke={INK} strokeWidth="1.2" />
      </svg>
    );
  }
  // board_wood (Ván Gỗ Mochi mặc định)
  return (
    <svg viewBox="0 0 64 34" className={className} aria-hidden="true">
      <rect x="6" y="9" width="52" height="16" rx="8" fill="#D97706" stroke={INK} strokeWidth="2.4" />
      <rect x="13" y="13" width="38" height="8" rx="4" fill="#FDE68A" stroke={INK} strokeWidth="1.4" />
      <circle cx="32" cy="17" r="3" fill="#FF9B71" stroke={INK} strokeWidth="1.3" />
    </svg>
  );
}

// 3. 4 Icon Nâng Cấp Kỹ Năng (Nam Châm, Giày Lò Xo, Balo Phản Lực, Huy Hiệu x2)
export function RunnerUpgradeIconSvg({ upgradeId = 'magnet', className = 'w-7 h-7' }) {
  if (upgradeId === 'spring_shoes') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path d="M7 18 H23 C25 18 26 20 26 22 H6 V12 L12 9 L16 14 H21" fill="#4ADE80" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M9 22 L23 25 M9 26 L23 29" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (upgradeId === 'jetpack') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <rect x="6" y="6" width="8" height="15" rx="4" fill="#60A5FA" stroke={INK} strokeWidth="2" />
        <rect x="18" y="6" width="8" height="15" rx="4" fill="#60A5FA" stroke={INK} strokeWidth="2" />
        <rect x="13" y="10" width="6" height="6" fill="#FFE082" stroke={INK} strokeWidth="1.6" />
        <polygon points="10,21 7,29 13,26" fill="#F97316" />
        <polygon points="22,21 19,26 25,29" fill="#F97316" />
      </svg>
    );
  }
  if (upgradeId === 'double_score') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <polygon points="16,3 20,10 28,11 22,17 24,25 16,21 8,25 10,17 4,11 12,10" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <text x="16" y="19" textAnchor="middle" fill={INK} fontSize="10.5" fontWeight="900">x2</text>
      </svg>
    );
  }
  // magnet
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M7 8 V17 C7 22 11 26 16 26 C21 26 25 22 25 17 V8 H20 V17 C20 19.3 18.2 21 16 21 C13.8 21 12 19.3 12 17 V8 Z" fill="#EF4444" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
      <rect x="7" y="6" width="5" height="4.5" fill="#E5E7EB" stroke={INK} strokeWidth="1.6" />
      <rect x="20" y="6" width="5" height="4.5" fill="#E5E7EB" stroke={INK} strokeWidth="1.6" />
    </svg>
  );
}

// 4. Cúp Đề Thi Ngày 2D
export function DailyTrophySvg({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M9 6 H23 V14 C23 18.5 19.8 21.5 16 21.5 C12.2 21.5 9 18.5 9 14 Z" fill="#FACC15" stroke={INK} strokeWidth="2.2" />
      <path d="M9 9 H5 C5 14 7 15.5 9 15.5 M23 9 H27 C27 14 25 15.5 23 15.5" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <rect x="13.5" y="21.5" width="5" height="4.5" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
      <rect x="9.5" y="26" width="13" height="3.5" rx="1.5" fill="#D97706" stroke={INK} strokeWidth="1.8" />
    </svg>
  );
}
