import React from 'react';
import availableAssets from '../../data/availableAssets.json';

export const SKEWER_TYPES = [
  { id: 'burger', name: 'Burger Mini', shortName: 'Burger', accent: '#FF9B71' },
  { id: 'veggie', name: 'Ớt Chuông Thịt', shortName: 'Ớt Chuông', accent: '#88C9A1' },
  { id: 'pineapple', name: 'Dứa Nướng Mật', shortName: 'Dứa', accent: '#FFE082' },
  { id: 'mochi', name: 'Mochi Hồng', shortName: 'Mochi', accent: '#FFB7C5' },
  { id: 'carrot', name: 'Tôm Cà Rốt', shortName: 'Tôm Rốt', accent: '#FFA366' },
  { id: 'pizza', name: 'Pizza Mini', shortName: 'Pizza', accent: '#FFD166' },
  { id: 'squid', name: 'Mực Nướng Cay', shortName: 'Mực Cay', accent: '#F27D72' },
  { id: 'donut', name: 'Donut Dâu', shortName: 'Donut', accent: '#F9A8D4' },
  { id: 'naruto', name: 'Chả Cá Naruto', shortName: 'Chả Cá', accent: '#FDBA74' },
  { id: 'corn', name: 'Bắp Nướng Bơ', shortName: 'Bắp Bơ', accent: '#FDE047' },
  { id: 'avocado', name: 'Bơ Trứng Ốp', shortName: 'Bơ Trứng', accent: '#A3D9A5' },
  { id: 'corndog', name: 'Xúc Xích Phô Mai', shortName: 'Corndog', accent: '#E69A5C' },
  // 8 mẫu xiên 2D Vector Cozy Pastel mới (Phase 1 — Mở rộng lên 20 loại xiên!)
  { id: 'octopus', name: 'Bạch Tuộc Sốt Đỏ', shortName: 'Bạch Tuộc', accent: '#D946EF' },
  { id: 'scallop', name: 'Sò Điệp Phô Mai', shortName: 'Sò Điệp', accent: '#FDE68A' },
  { id: 'corn_butter', name: 'Bắp Mỹ Mỡ Hành', shortName: 'Bắp Mỹ', accent: '#FACC15' },
  { id: 'drumstick', name: 'Đùi Gà Mật Ong', shortName: 'Đùi Gà', accent: '#B45309' },
  { id: 'snail', name: 'Ốc Hương Sốt Bơ', shortName: 'Ốc Hương', accent: '#A16207' },
  { id: 'mushroom', name: 'Nấm Đùi Gà Tỏi', shortName: 'Nấm Tỏi', accent: '#D6C7B5' },
  { id: 'wing', name: 'Cánh Gà Cay HQ', shortName: 'Cánh Gà', accent: '#EA580C' },
  { id: 'sausage', name: 'Xúc Xích Xoắn', shortName: 'Xúc Xích', accent: '#DC2626' }
];

export function getSkewerShortName(type) {
  const found = SKEWER_TYPES.find((t) => t.id === type);
  return found?.shortName || found?.name || type || '';
}

const INK = '#4A3525';

/**
 * PreviewSkewerSvg: Phóng to trực tiếp phần đồ ăn (Food-First Framing),
 * cắt gọn phần que gỗ thừa phía dưới giúp phân biệt rõ từng món trong Khay Xem Trước & nhãn Vỉ Chuyên Dụng!
 */
export function PreviewSkewerSvg({ type, mystery = false, className = 'w-full h-full' }) {
  if (mystery) {
    return (
      <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
        <rect x="3" y="3" width="22" height="22" rx="6" fill="#D9D6D0" stroke={INK} strokeWidth="2.2" />
        <path d="M5 10 L23 7 M5 20 L23 22" stroke="#FFFDF9" strokeWidth="1.6" opacity="0.7" />
        <text x="14" y="19.5" textAnchor="middle" fill={INK} fontSize="14" fontWeight="900">
          ?
        </text>
      </svg>
    );
  }

  return (
    <div className={`${className} overflow-hidden flex items-center justify-center`}>
      <div className="w-full h-full scale-[1.32] translate-y-[6%] flex items-center justify-center">
        <SkewerSvg type={type} className="w-full h-full" />
      </div>
    </div>
  );
}

/**
 * 12 Loại Xiên Nướng SVG sắc nét (không dùng emoji thô)
 * Tỉ lệ đứng gọn gàng (viewBox 0 0 44 64) dễ nhận diện kể cả ở kích thước mini 16px trong Khay Xem Trước
 */
export function SkewerSvg({ type, className = 'w-full h-full' }) {
  // Nếu đã có ảnh vẽ tay .webp của xiên nướng này -> hiển thị trực tiếp sắc nét!
  const skewerList = availableAssets?.skewers || [];
  if (type && skewerList.includes(type)) {
    const base = import.meta.env.BASE_URL || './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return (
      <img
        src={`${normalizedBase}assets/skewers/${type}.webp`}
        alt={type}
        draggable={false}
        className={`${className} object-contain select-none`}
      />
    );
  }

  // Que tre chung phía sau (fallback SVG)
  const stick = (
    <line
      x1="22"
      y1="4"
      x2="22"
      y2="61"
      stroke="#C9925B"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  );
  const stickOutline = (
    <line
      x1="22"
      y1="4"
      x2="22"
      y2="61"
      stroke={INK}
      strokeWidth="4.6"
      strokeLinecap="round"
    />
  );

  switch (type) {
    // 1. Xiên 2 chiếc Burger mini
    case 'burger':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {[18, 40].map((cy) => (
            <g key={cy}>
              <path
                d={`M10 ${cy} C10 ${cy - 9} 34 ${cy - 9} 34 ${cy} Z`}
                fill="#F4B36C"
                stroke={INK}
                strokeWidth="2.2"
              />
              <rect x="9" y={cy} width="26" height="4.5" rx="2" fill="#88C9A1" stroke={INK} strokeWidth="1.8" />
              <rect x="10" y={cy + 4} width="24" height="4.5" rx="2" fill="#9E5B3B" stroke={INK} strokeWidth="1.8" />
              <rect x="11" y={cy + 8} width="22" height="4" rx="2" fill="#F4B36C" stroke={INK} strokeWidth="1.8" />
            </g>
          ))}
        </svg>
      );

    // 2. Xiên ớt chuông xanh & thịt vuông
    case 'veggie':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <rect x="12" y="10" width="20" height="11" rx="4" fill="#88C9A1" stroke={INK} strokeWidth="2.2" />
          <rect x="11" y="23" width="22" height="12" rx="3" fill="#B56542" stroke={INK} strokeWidth="2.2" />
          <line x1="15" y1="27" x2="29" y2="27" stroke="#6E361E" strokeWidth="2" strokeLinecap="round" />
          <rect x="12" y="37" width="20" height="11" rx="4" fill="#6BB387" stroke={INK} strokeWidth="2.2" />
        </svg>
      );

    // 3. Xiên khoanh dứa vàng
    case 'pineapple':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {[19, 39].map((cy) => (
            <g key={cy}>
              <circle cx="22" cy={cy} r="11" fill="#FFE082" stroke={INK} strokeWidth="2.2" />
              <circle cx="22" cy={cy} r="4" fill="#FFF8F0" stroke={INK} strokeWidth="1.8" />
              <line x1="22" y1={cy - 10} x2="22" y2={cy - 5} stroke="#E8A735" strokeWidth="1.8" />
              <line x1="22" y1={cy + 5} x2="22" y2={cy + 10} stroke="#E8A735" strokeWidth="1.8" />
              <line x1="12" y1={cy} x2="17" y2={cy} stroke="#E8A735" strokeWidth="1.8" />
              <line x1="27" y1={cy} x2="32" y2={cy} stroke="#E8A735" strokeWidth="1.8" />
            </g>
          ))}
        </svg>
      );

    // 4. Xiên bánh Mochi hồng (Dango 3 viên)
    case 'mochi':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <circle cx="22" cy="15" r="8.5" fill="#FFB7C5" stroke={INK} strokeWidth="2.2" />
          <circle cx="22" cy="30" r="8.5" fill="#FFFDF9" stroke={INK} strokeWidth="2.2" />
          <circle cx="22" cy="45" r="8.5" fill="#A6E0BC" stroke={INK} strokeWidth="2.2" />
          <circle cx="19" cy="13" r="2" fill="#FFFDF9" opacity="0.8" />
          <circle cx="19" cy="43" r="2" fill="#FFFDF9" opacity="0.8" />
        </svg>
      );

    // 5. Xiên cà rốt / tôm cam
    case 'carrot':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {[19, 39].map((cy) => (
            <g key={cy}>
              <path
                d={`M12 ${cy + 5} C9 ${cy - 7} 26 ${cy - 11} 33 ${cy - 2} C36 ${cy + 4} 28 ${cy + 9} 22 ${cy + 5}`}
                fill="#FF9B71"
                stroke={INK}
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d={`M17 ${cy - 2} L21 ${cy + 1} M24 ${cy - 4} L27 ${cy}`} stroke="#FFFDF9" strokeWidth="2" strokeLinecap="round" />
            </g>
          ))}
        </svg>
      );

    // 6. Xiên 2 miếng Pizza tam giác
    case 'pizza':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {[10, 32].map((ty) => (
            <g key={ty}>
              <polygon
                points={`10,${ty} 34,${ty} 22,${ty + 20}`}
                fill="#FFE082"
                stroke={INK}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <rect x="9" y={ty - 2} width="26" height="5" rx="2.5" fill="#E69A5C" stroke={INK} strokeWidth="2" />
              <circle cx="19" cy={ty + 7} r="2.5" fill="#E85D75" />
              <circle cx="25" cy={ty + 10} r="2.2" fill="#E85D75" />
            </g>
          ))}
        </svg>
      );

    // 7. Mực nướng nguyên con đỏ cam
    case 'squid':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {/* Đầu mực hình chóp */}
          <path
            d="M22 8 L33 24 L29 44 L15 44 L11 24 Z"
            fill="#F27D72"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Khía nướng ngang */}
          <line x1="15" y1="26" x2="29" y2="26" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="33" x2="28" y2="33" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          {/* Râu mực */}
          <path d="M16 44 L13 53 M22 44 L22 54 M28 44 L31 53" stroke="#F27D72" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M16 44 L13 53 M22 44 L22 54 M28 44 L31 53" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    // 8. Xiên bánh Donut phủ kem hồng
    case 'donut':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {[19, 40].map((cy) => (
            <g key={cy}>
              <circle cx="22" cy={cy} r="10.5" fill="#E8B886" stroke={INK} strokeWidth="2.2" />
              <path
                d={`M12 ${cy} A10 10 0 0 1 32 ${cy} Q28 ${cy + 4} 22 ${cy + 2} Q16 ${cy + 4} 12 ${cy} Z`}
                fill="#FFB7C5"
                stroke={INK}
                strokeWidth="1.8"
              />
              <circle cx="22" cy={cy} r="3.4" fill="#FFF8F0" stroke={INK} strokeWidth="1.8" />
              <circle cx="17" cy={cy - 4} r="1.2" fill="#FFE082" />
              <circle cx="27" cy={cy - 4} r="1.2" fill="#88C9A1" />
            </g>
          ))}
        </svg>
      );

    // 9. Xiên chả cá Naruto xoắn cam
    case 'naruto':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {[19, 40].map((cy) => (
            <g key={cy}>
              <circle cx="22" cy={cy} r="10.5" fill="#FFFDF9" stroke={INK} strokeWidth="2.2" strokeDasharray="4 2" />
              <circle cx="22" cy={cy} r="9" fill="#FFFDF9" stroke={INK} strokeWidth="1.8" />
              <path
                d={`M22 ${cy} m-5 0 a5 5 0 1 0 10 0 a3.5 3.5 0 1 0 -7 0 a1.8 1.8 0 1 0 3.6 0`}
                fill="none"
                stroke="#FF8A65"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      );

    // 10. Xiên bắp nướng sốt bơ
    case 'corn':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <rect x="13" y="10" width="18" height="38" rx="9" fill="#FFE082" stroke={INK} strokeWidth="2.3" />
          <line x1="13" y1="20" x2="31" y2="20" stroke="#D9A026" strokeWidth="1.8" />
          <line x1="13" y1="29" x2="31" y2="29" stroke="#D9A026" strokeWidth="1.8" />
          <line x1="13" y1="38" x2="31" y2="38" stroke="#D9A026" strokeWidth="1.8" />
          <line x1="22" y1="11" x2="22" y2="47" stroke="#D9A026" strokeWidth="1.8" />
        </svg>
      );

    // 11. Xiên bơ trứng ốp la
    case 'avocado':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <ellipse cx="22" cy="29" rx="12" ry="18" fill="#88C9A1" stroke={INK} strokeWidth="2.3" />
          <ellipse cx="22" cy="29" rx="9" ry="14" fill="#D5F2B8" />
          <circle cx="22" cy="34" r="5.5" fill="#A66B43" stroke={INK} strokeWidth="2" />
          <circle cx="20.5" cy="32.5" r="1.5" fill="#FFFDF9" opacity="0.7" />
        </svg>
      );

    // 12. Xúc xích phô mai xịt sốt (Corndog)
    case 'corndog':
    default:
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <rect x="13" y="9" width="18" height="39" rx="9" fill="#E69A5C" stroke={INK} strokeWidth="2.3" />
          {/* Đường sốt cà chua & mù tạt zic-zac */}
          <path
            d="M15 16 L29 21 L15 27 L29 33 L15 39"
            fill="none"
            stroke="#FF6B6B"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M29 15 L15 21 L29 27 L15 33 L29 39"
            fill="none"
            stroke="#FFE082"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    // 13. Bạch Tuộc Nướng Sốt Đỏ (xúc tu tím san hô cuộn tròn bóng bẩy + mè trắng)
    case 'octopus':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <path
            d="M14 14 C10 10 34 10 30 20 C26 28 11 26 14 36 C17 44 33 42 29 50"
            fill="none"
            stroke={INK}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M14 14 C10 10 34 10 30 20 C26 28 11 26 14 36 C17 44 33 42 29 50"
            fill="none"
            stroke="#D9468F"
            strokeWidth="8.2"
            strokeLinecap="round"
          />
          <circle cx="17" cy="14" r="1.4" fill="#FFFDF9" />
          <circle cx="27" cy="21" r="1.4" fill="#FFFDF9" />
          <circle cx="16" cy="34" r="1.4" fill="#FFFDF9" />
          <circle cx="26" cy="46" r="1.4" fill="#FFFDF9" />
        </svg>
      );

    // 14. Sò Điệp Nướng Phô Mai (vỏ sò quạt kem + phô mai vàng + hành lá)
    case 'scallop':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {[19, 39].map((cy) => (
            <g key={cy}>
              <path
                d={`M9 ${cy + 4} C8 ${cy - 9} 36 ${cy - 9} 35 ${cy + 4} L27 ${cy + 9} H17 Z`}
                fill="#F5E6D3"
                stroke={INK}
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <ellipse cx="22" cy={cy + 1} rx="8.5" ry="5" fill="#FACC15" stroke={INK} strokeWidth="1.6" />
              <circle cx="19" cy={cy} r="1.6" fill="#22C55E" />
              <circle cx="25" cy={cy + 1.5} r="1.5" fill="#22C55E" />
            </g>
          ))}
        </svg>
      );

    // 15. Bắp Mỹ Mỡ Hành (khoanh bắp vàng tươi có hạt tròn + chấm hành lá xanh)
    case 'corn_butter':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <rect x="11" y="10" width="22" height="39" rx="9" fill="#FACC15" stroke={INK} strokeWidth="2.2" />
          {[16, 23, 30, 37, 43].map((ry) => (
            <g key={ry}>
              <circle cx="16.5" cy={ry} r="2.2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.9" />
              <circle cx="22" cy={ry} r="2.2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.9" />
              <circle cx="27.5" cy={ry} r="2.2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.9" />
            </g>
          ))}
          <circle cx="18" cy="20" r="2.2" fill="#16A34A" />
          <circle cx="26" cy="31" r="2.3" fill="#16A34A" />
          <circle cx="20" cy="40" r="2" fill="#16A34A" />
        </svg>
      );

    // 16. Đùi Gà Mật Ong (đùi gà nâu cánh gián bóng đẹp có đầu xương trắng)
    case 'drumstick':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <path
            d="M12 22 C11 10 33 10 32 22 C31 33 26 38 25 44 H19 C18 38 13 33 12 22 Z"
            fill="#B45309"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <ellipse cx="18" cy="18" rx="3" ry="5.5" fill="#F59E0B" opacity="0.65" />
          <rect x="19.5" y="43" width="5" height="8" rx="2" fill="#FFFDF9" stroke={INK} strokeWidth="1.9" />
          <circle cx="19" cy="52" r="3" fill="#FFFDF9" stroke={INK} strokeWidth="1.8" />
          <circle cx="25" cy="52" r="3" fill="#FFFDF9" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    // 17. Ốc Hương Sốt Bơ (3 con ốc xoắn sọc nâu kem đậm nét trên que tre)
    case 'snail':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          {[16, 30, 44].map((cy) => (
            <g key={cy}>
              <ellipse cx="22" cy={cy} rx="11" ry="6.5" fill="#FDE68A" stroke={INK} strokeWidth="2.1" />
              <path
                d={`M15 ${cy - 3} Q22 ${cy + 2} 29 ${cy - 2} M16 ${cy + 3} Q22 ${cy - 1} 28 ${cy + 3}`}
                fill="none"
                stroke="#92400E"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      );

    // 18. Nấm Đùi Gà Nướng Tỏi (mũ nấm nâu trầm + thân trắng kem có vết khứa nướng)
    case 'mushroom':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <path
            d="M9 24 C9 11 35 11 35 24 Z"
            fill="#8C5A3C"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <rect x="15" y="24" width="14" height="25" rx="5" fill="#FFF8EE" stroke={INK} strokeWidth="2.2" />
          <line x1="17" y1="30" x2="27" y2="33" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="17" y1="37" x2="27" y2="40" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="17" y1="44" x2="27" y2="46" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    // 19. Cánh Gà Cay Hàn Quốc (cánh gà đỏ cam óng ánh kèm hạt ớt nhỏ)
    case 'wing':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <path
            d="M12 16 C18 9 34 14 31 28 C29 36 22 46 15 47 C10 47 10 38 14 31 C11 26 9 20 12 16 Z"
            fill="#EA580C"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <ellipse cx="22" cy="21" rx="3.2" ry="5" fill="#FDBA74" opacity="0.6" />
          <circle cx="19" cy="30" r="1.4" fill="#FEF08A" />
          <circle cx="24" cy="26" r="1.3" fill="#991B1B" />
          <circle cx="18" cy="39" r="1.4" fill="#FEF08A" />
        </svg>
      );

    // 20. Xúc Xích Phô Mai Xoắn (xúc xích đỏ gạch khứa chéo lộ nhân phô mai vàng)
    case 'sausage':
      return (
        <svg viewBox="0 0 44 64" className={className}>
          {stickOutline}
          {stick}
          <rect x="12" y="10" width="20" height="40" rx="10" fill="#DC2626" stroke={INK} strokeWidth="2.3" />
          <path
            d="M13 19 L31 24 M13 28 L31 33 M13 37 L31 42"
            stroke="#FACC15"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M13 19 L31 24 M13 28 L31 33 M13 37 L31 42"
            stroke={INK}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

// Icon 2D Vector Đầu Lâu Boss (dùng cho Màn 10, 20, 30...)
export function BossSkullSvg({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path
        d="M5 13 C5 6.5 23 6.5 23 13 C23 16.5 20.5 18.5 19 19.5 V22.5 H9 V19.5 C7.5 18.5 5 16.5 5 13 Z"
        fill="#FFFDF9"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="10.5" cy="13.5" r="2.3" fill={INK} />
      <circle cx="17.5" cy="13.5" r="2.3" fill={INK} />
      <polygon points="14,15.5 12.6,18 15.4,18" fill={INK} />
      <line x1="12" y1="20" x2="12" y2="22.5" stroke={INK} strokeWidth="1.6" />
      <line x1="16" y1="20" x2="16" y2="22.5" stroke={INK} strokeWidth="1.6" />
    </svg>
  );
}

// Icon 2D Vector Điểm Bếp (Grill Coin)
export function GrillCoinSvg({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#FACC15" stroke={INK} strokeWidth="2" />
      <circle cx="12" cy="12" r="6.2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.2" />
      <path d="M12 7.5 C14.2 10 14.5 13 12 15.8 C9.5 13 9.8 10 12 7.5 Z" fill="#EA580C" />
    </svg>
  );
}

// Icon 2D Vector Rương Mốc 5 Màn
export function MilestoneChestSvg({ claimed = false, className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <rect x="4" y="10" width="20" height="13" rx="3" fill={claimed ? '#88C9A1' : '#F59E0B'} stroke={INK} strokeWidth="2" />
      <path d="M4 11 C4 6 24 6 24 11 Z" fill={claimed ? '#A7F3D0' : '#FACC15'} stroke={INK} strokeWidth="2" />
      <rect x="11.5" y="12.5" width="5" height="4.5" rx="1.2" fill="#FFFDF9" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

// Xiên Giấy Bạc Bí Ẩn (?)
export function MysteryFoilSvg({ className = 'w-full h-full' }) {
  return (
    <svg viewBox="0 0 44 64" className={className}>
      <line x1="22" y1="4" x2="22" y2="61" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <rect x="10" y="10" width="24" height="38" rx="8" fill="#D9D6D0" stroke={INK} strokeWidth="2.3" />
      <path d="M12 18 L32 14 M12 36 L32 40" stroke="#FFFDF9" strokeWidth="2" opacity="0.7" />
      <text x="22" y="36" textAnchor="middle" fill={INK} fontSize="18" fontWeight="900">
        ?
      </text>
    </svg>
  );
}

// 4 Icon Booster sắc nét (Xẻng Xúc, Đảo Xiên, Hộp Đóng Gói, Hoàn Tác)
export function BoosterIconSvg({ kind, className = 'w-6 h-6' }) {
  if (kind === 'spatula') {
    return (
      <svg viewBox="0 0 36 36" className={className}>
        <rect x="15" y="17" width="6" height="15" rx="3" fill="#C9925B" stroke={INK} strokeWidth="2.2" />
        <rect x="9" y="4" width="18" height="14" rx="4" fill="#E6E1DA" stroke={INK} strokeWidth="2.2" />
        <line x1="14" y1="8" x2="14" y2="14" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <line x1="22" y1="8" x2="22" y2="14" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'shuffle') {
    return (
      <svg viewBox="0 0 36 36" className={className}>
        <path d="M6 12 H14 L22 24 H29" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6 24 H14 L22 12 H29" fill="none" stroke="#E87A4D" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <polygon points="26,8 32,12 26,16" fill={INK} />
        <polygon points="26,20 32,24 26,28" fill={INK} />
      </svg>
    );
  }
  if (kind === 'pack') {
    return (
      <svg viewBox="0 0 36 36" className={className}>
        <rect x="6" y="12" width="24" height="18" rx="4" fill="#FFE082" stroke={INK} strokeWidth="2.2" />
        <path d="M4 12 L10 6 H26 L32 12 Z" fill="#FF9B71" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="18" y1="12" x2="18" y2="30" stroke={INK} strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className={className}>
      <path d="M12 14 H22 C26 14 29 17 29 21 C29 25 26 28 22 28 H14" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
      <polygon points="14,8 6,14 14,20" fill="#88C9A1" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

// =========================================================================
// PHASE 2: 2D VECTOR ICONS CHO 6 CHƯỚNG NGẠI VẬT MỚI, LỬA XANH & ĐƠN VIP
// =========================================================================

// 1. Sốt Keo Mật Ong dính chặt chân que xiên (sticky)
export function StickyHoneySvg({ className = 'w-full h-full' }) {
  return (
    <svg viewBox="0 0 44 26" className={className} aria-hidden="true">
      <path
        d="M8 10 C8 5 16 4 22 7 C28 4 36 5 36 10 C36 15 32 16 30 21 C29 24 25 24 24 20 C23 16 20 16 19 22 C18 25 13 24 13 20 C13 15 8 15 8 10 Z"
        fill="#F59E0B"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <ellipse cx="16" cy="9.5" rx="3.2" ry="1.6" fill="#FEF3C7" opacity="0.88" />
      <circle cx="28" cy="11" r="1.5" fill="#FEF3C7" opacity="0.85" />
    </svg>
  );
}

// 2. Ngòi Nổ Bom Than phát tia lửa 2D (bombMoves)
export function BombFuseSvg({ urgent = false, className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="10.5" cy="14" r="7" fill={urgent ? '#DC2626' : '#3B3430'} stroke={INK} strokeWidth="2" />
      <circle cx="8" cy="11.5" r="2" fill="#FFFDF9" opacity="0.4" />
      <path d="M13 8 C14.5 5 17 4.5 19 6" fill="none" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <polygon points="19,2.5 20.5,5.5 23.5,6 21,8 21.8,11 19,9.3 16.2,11 17,8 14.5,6 17.5,5.5" fill="#FACC15" stroke="#EA580C" strokeWidth="0.9" />
    </svg>
  );
}

// 3. Đường nứt 2D Vector trên Vỉ Dùng 1 Lần (fragile / burnedOut)
export function FragileCracksSvg({ burnedOut = false, className = 'w-full h-full' }) {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path
        d="M4 12 L18 22 L12 31 L26 40"
        fill="none"
        stroke={burnedOut ? '#4A3525' : '#D6D3D1'}
        strokeWidth={burnedOut ? '2.8' : '2.2'}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={burnedOut ? '0.78' : '0.68'}
      />
      <path
        d="M96 48 L80 37 L86 27 L71 19"
        fill="none"
        stroke={burnedOut ? '#4A3525' : '#D6D3D1'}
        strokeWidth={burnedOut ? '2.8' : '2.2'}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={burnedOut ? '0.78' : '0.68'}
      />
    </svg>
  );
}

// 4. Làn Khói Mù 2D che kín Khay Xem Trước (smokeFog)
export function SmokeFogSvg({ className = 'w-full h-full' }) {
  return (
    <svg viewBox="0 0 100 26" preserveAspectRatio="none" className={className} aria-hidden="true">
      <circle cx="16" cy="15" r="10" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.4" />
      <circle cx="34" cy="12" r="11.5" fill="#F3F4F6" stroke="#9CA3AF" strokeWidth="1.4" />
      <circle cx="54" cy="14" r="11" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.4" />
      <circle cx="72" cy="12" r="11" fill="#F3F4F6" stroke="#9CA3AF" strokeWidth="1.4" />
      <circle cx="88" cy="15" r="9.5" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.4" />
    </svg>
  );
}

// 5. Icon Ngọn Lửa Xanh 2D (Blaze Combo)
export function BlazeFlameSvg({ active = false, className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.5 C16.5 7 19.5 11.2 18.2 16 C17.2 19.6 14.8 21.5 12 21.5 C9.2 21.5 6.8 19.6 5.8 16 C4.5 11.2 7.5 7 12 2.5 Z"
        fill={active ? '#38BDF8' : '#FF9B71'}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 9.5 C14 12 15 14.5 14.2 17 C13.7 18.6 12.9 19.3 12 19.3 C11.1 19.3 10.3 18.6 9.8 17 C9 14.5 10 12 12 9.5 Z"
        fill={active ? '#E0F2FE' : '#FEF08A'}
      />
    </svg>
  );
}

// 6. Vương Miện Đơn Khách VIP 2D (Timed VIP Order)
export function VipCrownSvg({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 20" className={className} aria-hidden="true">
      <path
        d="M3 16 L2 5 L8 10 L12 3 L16 10 L22 5 L21 16 Z"
        fill="#FACC15"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12.5" r="1.7" fill="#EF4444" />
    </svg>
  );
}

// 7. Mũi tên đường ray Băng Chuyền 2D (conveyorRow)
export function ConveyorArrowSvg({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden="true">
      <path
        d="M9 2 L3 7 L9 12 M16 2 L10 7 L16 12"
        fill="none"
        stroke="#FFFDF9"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
