// Đồ họa 2D Vector Inline SVG cho Hệ Thống Chợ Đầu Mối, 4 Đại Lý, Biểu Đồ Sparkline & Kho Hàng
import React from 'react';

const INK = '#4A3525';

// 1. Logo 4 Đại Lý Cung Cấp (100% 2D Vector Cozy Pastel)
export function SupplierLogoSvg({ supplierId = 'mochi_depot', className = 'w-7 h-7' }) {
  if (supplierId === 'budget_market') {
    // Chợ Đầu Mối Bình Dân: Sạp mái bạt xanh-kem + sọt gỗ đầy ắp
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <rect x="6" y="15" width="24" height="15" rx="3.5" fill="#FDE68A" stroke={INK} strokeWidth="2.2" />
        <path d="M4 15 L8 7 H28 L32 15 Z" fill="#4ADE80" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M12 7 L11 15 M18 7 V15 M24 7 L25 15" stroke="#FFFDF9" strokeWidth="2" />
        <rect x="11" y="20" width="14" height="7" rx="2" fill="#D97706" stroke={INK} strokeWidth="1.8" />
        <line x1="11" y1="23.5" x2="25" y2="23.5" stroke={INK} strokeWidth="1.4" />
      </svg>
    );
  }
  if (supplierId === 'organic_farm') {
    // Nông Trại & Xưởng Hữu Cơ: Chiếc lá xanh 2 tông + vầng nắng ấm
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="26" cy="10" r="4.5" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
        <path
          d="M8 27 C7 14 16 7 28 9 C27 21 20 29 8 27 Z"
          fill="#34D399"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M9 26 C14 21 19 16 24 12" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <path d="M15 20 L14 15 M19 16 L23 17" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (supplierId === 'flash_broker') {
    // Lái Buôn Xả Kho Chớp Nhoáng: Thùng hàng cam + tia sét vàng 2s
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <rect x="6" y="10" width="22" height="20" rx="4" fill="#FB923C" stroke={INK} strokeWidth="2.2" />
        <line x1="6" y1="16" x2="28" y2="16" stroke={INK} strokeWidth="1.8" />
        <polygon
          points="22,4 13,18 19,18 15,31 28,15 21,15"
          fill="#FACC15"
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  // Tổng Kho Mochi Chuẩn (mochi_depot): Kho mái vòm xanh dương có tai mèo Mochi
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <polygon points="8,13 11,5 15,11" fill="#60A5FA" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <polygon points="28,13 25,5 21,11" fill="#60A5FA" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="6" y="11" width="24" height="19" rx="4" fill="#93C5FD" stroke={INK} strokeWidth="2.2" />
      <rect x="11" y="18" width="14" height="12" rx="2" fill="#FFFDF9" stroke={INK} strokeWidth="2" />
      <line x1="11" y1="22" x2="25" y2="22" stroke={INK} strokeWidth="1.5" />
      <line x1="11" y1="26" x2="25" y2="26" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

// 2. Biểu Đồ Giá Sparkline 6 Chu Kỳ 2D Vector
export function PriceSparklineSvg({
  history = [1, 1, 1, 1, 1, 1],
  status = 'normal',
  className = 'w-16 h-6'
}) {
  const pts = Array.isArray(history) && history.length > 0 ? history : [1, 1, 1, 1, 1, 1];
  const minVal = 0.6;
  const maxVal = 1.5;
  const w = 68;
  const h = 24;
  const padX = 4;
  const padY = 4;

  const coords = pts.map((v, idx) => {
    const x = padX + (idx / Math.max(1, pts.length - 1)) * (w - padX * 2);
    const norm = Math.max(0, Math.min(1, (v - minVal) / (maxVal - minVal)));
    const y = h - padY - norm * (h - padY * 2);
    return { x, y };
  });

  const linePath = coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${h - 2} L${coords[0].x.toFixed(1)},${h - 2} Z`;
  const baselineY = h - padY - ((1.0 - minVal) / (maxVal - minVal)) * (h - padY * 2);

  const strokeColor =
    status === 'bottom' ? '#16A34A' : status === 'surge' ? '#DC2626' : '#D97706';
  const fillColor =
    status === 'bottom' ? '#86EFAC' : status === 'surge' ? '#FCA5A5' : '#FDE68A';
  const last = coords[coords.length - 1];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true">
      <line
        x1={padX}
        y1={baselineY}
        x2={w - padX}
        y2={baselineY}
        stroke="#9CA3AF"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <path d={areaPath} fill={fillColor} fillOpacity="0.4" />
      <path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="2.7" fill={strokeColor} stroke="#FFFDF9" strokeWidth="1.1" />
    </svg>
  );
}

// 3. Chấm Lá Xanh Hữu Cơ 2D
export function OrganicLeafSvg({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path
        d="M4 16 C3 8 9 3 16 4 C16 11 11 17 4 16 Z"
        fill="#22C55E"
        stroke={INK}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M5 15 L12 8" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// 4. Icon Kho Hàng / Thùng Giao Nhận 2D
export function WarehouseCrateSvg({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <rect x="4" y="6" width="20" height="17" rx="3" fill="#FBBF24" stroke={INK} strokeWidth="2.1" />
      <path d="M4 11 H24 M14 6 V23" stroke={INK} strokeWidth="1.8" />
      <rect x="11" y="13" width="6" height="4" rx="1" fill="#FFFDF9" stroke={INK} strokeWidth="1.3" />
    </svg>
  );
}

// 5. Icon Xe Tải Nhập Hàng Mini 2D
export function DeliveryTruckMiniSvg({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 28 22" className={className} aria-hidden="true">
      <rect x="2" y="4" width="15" height="11" rx="2.5" fill="#93C5FD" stroke={INK} strokeWidth="2" />
      <path d="M17 7 H22 L26 11 V15 H17 Z" fill="#FFE082" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="8" cy="17" r="3" fill="#4A3525" />
      <circle cx="21" cy="17" r="3" fill="#4A3525" />
    </svg>
  );
}
