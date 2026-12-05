// Đồ họa 2D Vector Inline SVG sắc nét cho Sảnh Chờ, Garage 6 Ván Trượt, 4 Nâng Cấp, Tia Sét Zoomies, Cá Vàng & Cúp Đề Thi Ngày
import React from 'react';

const INK = '#4A3525';

// 1. Cá Vàng Chạy Phố
export function GoldenFishSvg({ size, className = 'w-4 h-4' }) {
  const style = size ? { width: size, height: size } : undefined;
  return (
    <svg viewBox="0 0 28 22" style={style} className={size ? 'shrink-0' : className} aria-hidden="true">
      <polygon points="21,11 27,5 26,17" fill="#F59E0B" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="12" cy="11" rx="9.5" ry="7" fill="#FACC15" stroke={INK} strokeWidth="2" />
      <ellipse cx="10" cy="8.5" rx="4" ry="2" fill="#FEF9C3" opacity="0.85" />
      <circle cx="7.5" cy="10" r="1.5" fill={INK} />
      <path d="M12 7 Q15 11 12 15" fill="none" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// 2. Icon Tia Sét 2D cho thanh Tăng Động (Zoomies)
export function ZapIconSvg({ size = 14, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <polygon
        points="13,2 4,14 11,14 10,22 20,10 13,10"
        fill="#FACC15"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// 3. 6 Mẫu Ván Trượt 2D Vector Sắc Nét (Có dáng ván trượt, đầu cong kick-tail & bánh xe rõ ràng!)
export function BoardSvg({ boardId = 'board_wood', size, className = 'w-14 h-9' }) {
  const style = size ? { width: size, height: Math.round(size * 0.62) } : undefined;
  const cls = size ? 'shrink-0' : className;

  if (boardId === 'board_salmon') {
    return (
      <svg viewBox="0 0 64 40" style={style} className={cls} aria-hidden="true">
        <circle cx="17" cy="33" r="4.2" fill="#3B3430" stroke="#FFFDF9" strokeWidth="1.4" />
        <circle cx="47" cy="33" r="4.2" fill="#3B3430" stroke="#FFFDF9" strokeWidth="1.4" />
        <path d="M5 17 C9 10 22 9 43 10 C54 10.5 60 14 59 19 C57 24 49 27 39 27 L14 27 C7 27 3 22 5 17 Z" fill="#FB7185" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M16 12 Q24 18 16 25 M28 11 Q36 18 28 26 M40 11 Q47 18 40 26" fill="none" stroke="#FFE4E6" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="51" cy="17" r="2.2" fill={INK} />
      </svg>
    );
  }
  if (boardId === 'board_cloud') {
    return (
      <svg viewBox="0 0 64 40" style={style} className={cls} aria-hidden="true">
        <ellipse cx="32" cy="33" rx="20" ry="3.5" fill="#7DD3FC" opacity="0.55" />
        <path d="M12 27 C6 27 5 20 10 16 C12 9 20 6 27 10 C32 5 42 6 45 12 C53 11 59 17 57 23 C55 27 50 27 44 27 Z" fill="#E0F2FE" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M18 21 H45" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="24" cy="15" r="2" fill="#38BDF8" />
        <circle cx="40" cy="15" r="2" fill="#38BDF8" />
      </svg>
    );
  }
  if (boardId === 'board_neon') {
    return (
      <svg viewBox="0 0 64 40" style={style} className={cls} aria-hidden="true">
        <circle cx="17" cy="33" r="4.2" fill="#22D3EE" stroke={INK} strokeWidth="1.8" />
        <circle cx="47" cy="33" r="4.2" fill="#EC4899" stroke={INK} strokeWidth="1.8" />
        <path d="M4 15 L14 11 H50 L60 15 L53 26 H11 Z" fill="#1E1B4B" stroke="#22D3EE" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M14 16 H50 L47 22 H17 Z" fill="#EC4899" />
        <line x1="20" y1="19" x2="44" y2="19" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (boardId === 'board_scooter') {
    return (
      <svg viewBox="0 0 64 40" style={style} className={cls} aria-hidden="true">
        <circle cx="16" cy="32" r="5" fill="#3B3430" stroke="#FFFDF9" strokeWidth="1.5" />
        <circle cx="48" cy="32" r="5" fill="#3B3430" stroke="#FFFDF9" strokeWidth="1.5" />
        <rect x="12" y="23" width="38" height="7" rx="3.5" fill="#F97316" stroke={INK} strokeWidth="2.2" />
        <path d="M46 23 L50 8 H42" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="51" cy="12" r="3.2" fill="#FEF08A" stroke={INK} strokeWidth="1.6" />
      </svg>
    );
  }
  if (boardId === 'board_imperial') {
    return (
      <svg viewBox="0 0 64 40" style={style} className={cls} aria-hidden="true">
        <circle cx="17" cy="33" r="4.2" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
        <circle cx="47" cy="33" r="4.2" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
        <path d="M4 17 L14 9 H50 L60 17 L50 27 H14 Z" fill="#FACC15" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M16 13 H48 L52 18 L48 23 H16 L12 18 Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.4" />
        <polygon points="32,11 35,16 40,16 36,19 37,24 32,21 27,24 28,19 24,16 29,16" fill="#EF4444" stroke={INK} strokeWidth="1.2" />
      </svg>
    );
  }
  // board_wood (Ván Trượt Gỗ Mochi 2.5D có 2 mũi cong + 4 bánh xe rõ nét!)
  return (
    <svg viewBox="0 0 64 40" style={style} className={cls} aria-hidden="true">
      {/* Trục & bánh xe ván trượt */}
      <rect x="14" y="26" width="6" height="5" fill="#94A3B8" stroke={INK} strokeWidth="1.4" />
      <rect x="44" y="26" width="6" height="5" fill="#94A3B8" stroke={INK} strokeWidth="1.4" />
      <circle cx="17" cy="33" r="4.5" fill="#EF4444" stroke={INK} strokeWidth="2" />
      <circle cx="47" cy="33" r="4.5" fill="#EF4444" stroke={INK} strokeWidth="2" />
      <circle cx="17" cy="33" r="1.5" fill="#FFFDF9" />
      <circle cx="47" cy="33" r="1.5" fill="#FFFDF9" />
      {/* Thân ván cong 2 đầu (kicktail & nose) */}
      <path d="M4 14 Q9 19 16 19 H48 Q55 19 60 14 L57 23 Q53 27 46 27 H18 Q11 27 7 23 Z" fill="#D97706" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      {/* Sọc grip-tape & dấu chân Mochi */}
      <path d="M14 21 H50" stroke="#FEF08A" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="32" cy="21" r="2.6" fill="#FF9B71" stroke={INK} strokeWidth="1.2" />
    </svg>
  );
}

// 4. 4 Icon Nâng Cấp Kỹ Năng
export function RunnerUpgradeIconSvg({ upgradeId = 'magnet', size, className = 'w-7 h-7' }) {
  const style = size ? { width: size, height: size } : undefined;
  const cls = size ? 'shrink-0' : className;

  if (upgradeId === 'spring_shoes') {
    return (
      <svg viewBox="0 0 32 32" style={style} className={cls} aria-hidden="true">
        <path d="M7 18 H23 C25 18 26 20 26 22 H6 V12 L12 9 L16 14 H21" fill="#4ADE80" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M9 22 L23 25 M9 26 L23 29" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (upgradeId === 'jetpack') {
    return (
      <svg viewBox="0 0 32 32" style={style} className={cls} aria-hidden="true">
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
      <svg viewBox="0 0 32 32" style={style} className={cls} aria-hidden="true">
        <polygon points="16,3 20,10 28,11 22,17 24,25 16,21 8,25 10,17 4,11 12,10" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <text x="16" y="19" textAnchor="middle" fill={INK} fontSize="10.5" fontWeight="900">x2</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" style={style} className={cls} aria-hidden="true">
      <path d="M7 8 V17 C7 22 11 26 16 26 C21 26 25 22 25 17 V8 H20 V17 C20 19.3 18.2 21 16 21 C13.8 21 12 19.3 12 17 V8 Z" fill="#EF4444" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
      <rect x="7" y="6" width="5" height="4.5" fill="#E5E7EB" stroke={INK} strokeWidth="1.6" />
      <rect x="20" y="6" width="5" height="4.5" fill="#E5E7EB" stroke={INK} strokeWidth="1.6" />
    </svg>
  );
}

// 5. Cúp Đề Thi Ngày 2D
export function DailyTrophySvg({ size, className = 'w-6 h-6' }) {
  const style = size ? { width: size, height: size } : undefined;
  return (
    <svg viewBox="0 0 32 32" style={style} className={size ? 'shrink-0' : className} aria-hidden="true">
      <path d="M9 6 H23 V14 C23 18.5 19.8 21.5 16 21.5 C12.2 21.5 9 18.5 9 14 Z" fill="#FACC15" stroke={INK} strokeWidth="2.2" />
      <path d="M9 9 H5 C5 14 7 15.5 9 15.5 M23 9 H27 C27 14 25 15.5 23 15.5" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <rect x="13.5" y="21.5" width="5" height="4.5" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
      <rect x="9.5" y="26" width="13" height="3.5" rx="1.5" fill="#D97706" stroke={INK} strokeWidth="1.8" />
    </svg>
  );
}
