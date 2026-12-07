// Cấu hình Đế Chế Ẩm Thực 5 Quốc Gia (Sẵn sàng mở rộng đa quốc gia: Nhật Bản đang mở, Ý/Hàn/Pháp/Việt Nam sắp ra mắt!)
// Mỗi quốc gia có schema riêng: countryId, cuisineType, architectureTheme, plannedDishes[], plannedIngredients[], palette & theme.

export const SUSHI_LOCATIONS = [
  {
    id: 'loc_0',
    index: 0,
    countryId: 'japan',
    countryName: 'Nhật Bản',
    comingSoon: false,
    shortName: 'Nhật Bản',
    name: 'Phố Cổ Kyoto — Tiệm Sushi Nhật',
    subtitle: 'Phố Cổ Mùa Xuân • 8 Phân Khu & 12 Món Nhật Bản',
    cuisineType: 'japanese_sushi',
    architectureTheme: 'Kiến trúc gỗ Hinoki, mái ngói Kawara, rèm Noren, ao cá Koi & 3 chòi VIP Tatami',
    plannedDishes: ['Nigiri Cá Hồi', 'Sashimi Tôm', 'Nigiri Otoro', 'Mì Ramen', 'Tempura', 'Unagi Don', 'Sake'],
    plannedIngredients: ['Gạo Sushi', 'Hải Sản Tươi', 'Wasabi & Rau', 'Rong & Trà Xanh'],
    reqStars: 0,
    reqExpansionLv0: 1,
    licenseCost: 0,
    currencySymbol: '$',
    startingCash: 120,
    costFloorMult: 1,
    incomeMult: 1,
    specialtyTag: 'Đang Mở • 8 Phân Khu Phố Cổ',
    specialtyKind: 'balanced',
    palette: { primary: '#E11D48', secondary: '#1E3A8A', bg: '#C7DFB2' },
    theme: {
      grassTop: '#C7DFB2',
      grassMid: '#BBD6A3',
      grassBot: '#A9C892',
      floorFill: '#F2DEC1',
      tatamiFill: '#DCE8C6',
      tatamiBorder: '#2F5233',
      roofFill: '#334155',
      roofTrim: '#1E293B',
      norenFill: '#1E3A8A',
      roadFill: '#525B66',
      sidewalkA: '#EFE5D6',
      sidewalkB: '#DFD1BC',
      pondOuter: '#38BDF8',
      pondInner: '#0284C7',
      ambientType: 'sakura'
    }
  },
  {
    id: 'loc_1',
    index: 1,
    countryId: 'italy',
    countryName: 'Ý',
    comingSoon: false,
    shortName: 'Ý',
    name: 'Quảng Trường Tuscany — Trattoria Ý',
    subtitle: 'Gạch nung Địa Trung Hải • Lò Pizza củi đá & 8 Phân Khu Tuscany',
    cuisineType: 'italian_trattoria',
    architectureTheme: 'Kiến trúc gạch nung Địa Trung Hải, lò nướng Pizza củi đá, vườn nho Pergola & hàng cây Ô-liu',
    plannedDishes: ['Pizza Margherita lò củi', 'Mì Ý Carbonara', 'Lasagna', 'Risotto Nấm Truffle', 'Kem Gelato', 'Tiramisu'],
    plannedIngredients: ['Lúa mì Ý', 'Cà chua San Marzano', 'Phô mai Mozzarella', 'Nấm Truffle & Nho'],
    reqStars: 20,
    reqExpansionLv0: 2,
    licenseCost: 0,
    currencySymbol: '€',
    startingCash: 250,
    costFloorMult: 1,
    incomeMult: 1,
    specialtyTag: 'Tiền Tệ € Độc Lập • 8 Phân Khu Tuscany',
    specialtyKind: 'balanced',
    palette: { primary: '#DC2626', secondary: '#15803D', bg: '#FDE68A' },
    theme: {
      grassTop: '#D9E5A3',
      grassMid: '#C5D68A',
      grassBot: '#B1C472',
      floorFill: '#F3D9B5',
      tatamiFill: '#EED6B3',
      tatamiBorder: '#B45309',
      roofFill: '#C2410C',
      roofTrim: '#9A3412',
      norenFill: '#15803D',
      roadFill: '#78716C',
      sidewalkA: '#F5E6D3',
      sidewalkB: '#E7D5BE',
      pondOuter: '#38BDF8',
      pondInner: '#0284C7',
      ambientType: 'italy'
    }
  },
  {
    id: 'loc_2',
    index: 2,
    countryId: 'korea',
    countryName: 'Hàn Quốc',
    comingSoon: true,
    shortName: 'Hàn Quốc',
    name: 'Làng Cổ Bukchon — Quán Nướng Hanok',
    subtitle: 'Nhà gỗ mái ngói Hanok • Bàn nướng BBQ than hồng & Chợ đêm',
    cuisineType: 'korean_hanok_bbq',
    architectureTheme: 'Nhà gỗ mái ngói Hanok, bàn nướng BBQ than hồng, phố đèn lồng chợ đêm & vườn cải thảo',
    plannedDishes: ['Thịt nướng Galbi', 'Tteokbokki phô mai', 'Cơm trộn Bibimbap', 'Gà rán sốt cay', 'Canh Kimchi', 'Bingsu'],
    plannedIngredients: ['Thịt bò Hanwoo', 'Cải thảo Kimchi', 'Ớt Gochujang', 'Nhân sâm & Gạo nếp'],
    reqStars: 95,
    licenseCost: 120000000,
    costFloorMult: 300,
    incomeMult: 45,
    specialtyTag: 'BBQ Than Hồng • Ẩm Thực Hanok',
    specialtyKind: 'farm_sushi',
    palette: { primary: '#2563EB', secondary: '#E11D48', bg: '#BAE6FD' },
    theme: {
      grassTop: '#B8D4B8',
      grassMid: '#A3C4A3',
      grassBot: '#8FB28F',
      floorFill: '#E7D2B3',
      tatamiFill: '#DFCFAF',
      tatamiBorder: '#1E3A8A',
      roofFill: '#334155',
      roofTrim: '#64748B',
      norenFill: '#DC2626',
      roadFill: '#57534E',
      sidewalkA: '#E7E5E4',
      sidewalkB: '#D6D3D1',
      pondOuter: '#0EA5E9',
      pondInner: '#0369A1',
      ambientType: 'maple'
    }
  },
  {
    id: 'loc_3',
    index: 3,
    countryId: 'france',
    countryName: 'Pháp',
    comingSoon: true,
    shortName: 'Pháp',
    name: 'Đại Lộ Montmartre — Bistro Paris',
    subtitle: 'Bistro mái vòm sắt rèn • Tiệm bánh kính & Cánh đồng Oải Hương',
    cuisineType: 'french_bistro',
    architectureTheme: 'Kiến trúc Bistro mái vòm sắt rèn, phố lát đá cổ điển, tiệm bánh kính & cánh đồng hoa Oải Hương',
    plannedDishes: ['Bánh sừng bò Croissant', 'Bò hầm Bourguignon', 'Gan ngỗng Foie Gras', 'Súp hành Pháp', 'Macaron', 'Rượu Vang'],
    plannedIngredients: ['Bột lúa mạch', 'Bơ sữa Normandy', 'Nho làm vang', 'Nấm rừng Pháp'],
    reqStars: 160,
    licenseCost: 950000000,
    costFloorMult: 3500,
    incomeMult: 260,
    specialtyTag: 'Bistro Paris • Bánh Ngọt & Vang',
    specialtyKind: 'kaiten_delivery',
    palette: { primary: '#7C3AED', secondary: '#1D4ED8', bg: '#DDD6FE' },
    theme: {
      grassTop: '#C4B5FD',
      grassMid: '#A78BFA',
      grassBot: '#8B5CF6',
      floorFill: '#F5EFE6',
      tatamiFill: '#EDE9FE',
      tatamiBorder: '#5B21B6',
      roofFill: '#1E293B',
      roofTrim: '#94A3B8',
      norenFill: '#7C3AED',
      roadFill: '#475569',
      sidewalkA: '#E2E8F0',
      sidewalkB: '#CBD5E1',
      pondOuter: '#6366F1',
      pondInner: '#4338CA',
      ambientType: 'sakura'
    }
  },
  {
    id: 'loc_4',
    index: 4,
    countryId: 'vietnam',
    countryName: 'Việt Nam',
    comingSoon: true,
    shortName: 'Việt Nam',
    name: 'Phố Cổ Hội An — Ẩm Thực Việt Nam',
    subtitle: 'Tường vàng mái ngói rêu • Đèn lồng lụa, Sông Hoài & Đầm Sen',
    cuisineType: 'vietnamese_hoian',
    architectureTheme: 'Nhà tường vàng mái ngói rêu, đèn lồng lụa rực rỡ, bến sông Hoài, đầm sen & vườn rau thơm',
    plannedDishes: ['Phở Bò gia truyền', 'Bánh Mì giòn', 'Bún Chả than hoa', 'Nem Rán', 'Cà Phê Trứng', 'Chè Hạt Sen'],
    plannedIngredients: ['Gạo thơm ST', 'Thảo mộc & Quế Hồi', 'Thịt & Hải sản tươi', 'Hạt Cà Phê Tây Nguyên'],
    reqStars: 240,
    licenseCost: 8500000000,
    costFloorMult: 42000,
    incomeMult: 1600,
    specialtyTag: 'Phố Cổ Hội An • Tinh Hoa Ẩm Thực Việt',
    specialtyKind: 'vip_all',
    palette: { primary: '#CA8A04', secondary: '#DC2626', bg: '#FEF08A' },
    theme: {
      grassTop: '#FDE68A',
      grassMid: '#FCD34D',
      grassBot: '#D97706',
      floorFill: '#F5E1B9',
      tatamiFill: '#FEF3C7',
      tatamiBorder: '#B91C1C',
      roofFill: '#78350F',
      roofTrim: '#D97706',
      norenFill: '#DC2626',
      roadFill: '#57534E',
      sidewalkA: '#F5E6D3',
      sidewalkB: '#E7D5BE',
      pondOuter: '#0D9488',
      pondInner: '#115E59',
      ambientType: 'fireflies'
    }
  }
];

export function getLocationByIndex(idx = 0) {
  return SUSHI_LOCATIONS[Math.max(0, Math.min(SUSHI_LOCATIONS.length - 1, Number(idx) || 0))] || SUSHI_LOCATIONS[0];
}

export function getCurrencySymbol(locIdx = 0) {
  return getLocationByIndex(locIdx)?.currencySymbol || '$';
}

export function formatCurrency(val, locIdx = 0) {
  const sym = getCurrencySymbol(locIdx);
  const n = Math.floor(Number(val) || 0);
  if (n >= 1000000000) return `${sym}${(n / 1000000000).toFixed(2)}B`;
  if (n >= 1000000) return `${sym}${(n / 1000000).toFixed(2)}M`;
  if (n >= 10000) return `${sym}${(n / 1000).toFixed(1)}K`;
  return `${sym}${n.toLocaleString()}`;
}
