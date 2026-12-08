import React, { useState, useEffect, useRef } from 'react';
import {
  SUSHI_TABLES,
  SUSHI_DISHES,
  SUSHI_DISH_GROUPS,
  EXPANSION_LEVELS,
  getExpansionConfig,
  getNextExpansionCost,
  formatCurrency,
  getDishPrice,
  getDishUpgradeCost,
  getDishStarCount,
  getDishNextMilestone,
  getTableUpgradeCost,
  getTableTipMultiplier,
  getHireWaiterCost,
  getHireChefCost,
  getWaiterSpeedCost,
  getWaiterCleanCost,
  getKitchenSpeedCost,
  getReceptionSpeedCost,
  getReceptionQueueCost,
  getParkingSlotCost,
  getParkingRateCost,
  getCookDurationSec,
  getReceptionDurationSec,
  getWaiterCleanDurationSec,
  estimateIncomePerMinute,
  estimateEmpireIncome,
  getReputationStars
} from './sushiConfig';
import {
  RESEARCH_BRANCHES,
  SUSHI_RESEARCH_ITEMS,
  getResearchUpgradeCost,
  getResearchBuffs
} from './sushiResearchConfig';
import {
  SUSHI_INGREDIENTS,
  FARM_PLOTS,
  getIngredientById,
  getPlotGrowDurationSec,
  getPlotYieldAmount,
  getPlotYieldCost,
  getPlotSpeedCost,
  getColdStorageCap,
  getColdStorageCost,
  getHireFarmerCost,
  getFarmerSpeedCost,
  getFarmerCarryCost,
  getFarmerCarryCap
} from './sushiFarmConfig';
import {
  KAITEN_AREA,
  HOT_KITCHEN_AREA,
  VIP_ROOM_AREA,
  VIP_TABLES,
  getVipTablesForLocation,
  getKaitenSeatCost,
  getKaitenBeltSpeedCost,
  getKaitenChefSpeedCost,
  getKaitenGoldPlateCost,
  getKaitenChefIntervalSec,
  getKaitenGoldPlateChance,
  getHotChefHireCost,
  getHotKitchenSpeedCost,
  getHotCookDurationSec,
  getVipLuxuryMultiplier,
  getVipLuxuryCost
} from './sushiPhase3Config';
import {
  TAKEAWAY_AREA,
  SUSHI_MANAGERS,
  MARKETING_CAMPAIGNS,
  getOfflineUnlockStatus,
  getTakeawaySpeedCost,
  getTakeawayPackSec,
  getTakeawayQueueCost,
  getScooterBuyCost,
  getDeliveryUpgradeCost,
  getDeliveryRewardMult,
  getManagerUpgradeCost,
  getManagerUpgradeGemCost,
  getMarketingUpgradeCost
} from './sushiBusinessConfig';
import {
  getOldTownZoneCost,
  getFarmQualityCost,
  getPremiumFishCost,
  getOldTownBuffs
} from './sushiOldTownConfig';
import { getCountryContent } from './sushiCountryContent';
import {
  TEPPAN_WING_CONFIG,
  RAMEN_WING_CONFIG,
  TEAHOUSE_WING_CONFIG,
  KAISEKI_WING_CONFIG,
  isKyotoAllWingsUnlocked,
  getTeppanTableUpgradeCost,
  getTeppanTableTipMult,
  getTeppanChefHireCost,
  getTeppanWaiterHireCost,
  getTeppanChefSpeedCost,
  getTeppanWaiterSpeedCost,
  getTeppanCookSec,
  getTeppanDishPrice,
  getTeppanDishUpgradeCost,
  getRamenTableUpgradeCost,
  getRamenTableTipMult,
  getRamenChefHireCost,
  getRamenWaiterHireCost,
  getRamenChefSpeedCost,
  getRamenWaiterSpeedCost,
  getRamenWaiterCapacity,
  getRamenCookSec,
  getRamenDishPrice,
  getRamenDishUpgradeCost,
  getTeahouseTableUpgradeCost,
  getTeahouseTableTipMult,
  getTeahouseChefHireCost,
  getTeahouseWaiterHireCost,
  getTeahouseChefSpeedCost,
  getTeahouseWaiterSpeedCost,
  getTeahouseWaiterCapacity,
  getTeahouseCookSec,
  getTeahouseDishPrice,
  getTeahouseDishUpgradeCost,
  getKaisekiTableUpgradeCost,
  getKaisekiTableTipMult,
  getKaisekiChefHireCost,
  getKaisekiWaiterHireCost,
  getKaisekiChefSpeedCost,
  getKaisekiWaiterSpeedCost,
  getKaisekiWaiterCapacity,
  getKaisekiCookSec,
  getKaisekiDishPrice,
  getKaisekiDishUpgradeCost,
  PASTA_WING_CONFIG,
  getPastaTableUpgradeCost,
  getPastaTableTipMult,
  getPastaChefHireCost,
  getPastaWaiterHireCost,
  getPastaChefSpeedCost,
  getPastaWaiterSpeedCost,
  getPastaWaiterCapacity,
  getPastaCookSec,
  getPastaDishPrice,
  getPastaDishUpgradeCost
} from './sushiWingsConfig';
import { useViewportMode } from '../../../hooks/useViewportMode';

const INK = '#4A3525';

// Icon 2D Inline SVG sắc nét có khối sáng-tối cho đủ 12 món Nhật (0 emoji thô!)
export function SushiDishSvg({ dishId = 'nigiri_salmon', size = 34 }) {
  return (
    <svg viewBox="0 0 40 32" width={size} height={Math.round(size * 0.8)} className="shrink-0" aria-hidden="true">
      {/* Bóng tiếp đất nhẹ dưới đĩa */}
      <ellipse cx="20.5" cy="24.2" rx="15.5" ry="6.2" fill="rgba(74,53,37,0.16)" />
      {/* Đĩa gốm Nhật bầu dục có viền lòng đĩa */}
      <ellipse cx="20" cy="22" rx="16" ry="7.5" fill="#FFFDF9" stroke={INK} strokeWidth="2.0" />
      <ellipse cx="20" cy="22.3" rx="12.5" ry="5.1" fill="none" stroke="rgba(74,53,37,0.16)" strokeWidth="1.1" />
      {dishId === 'maki_cucumber' ? (
        <>
          <circle cx="14" cy="17" r="6" fill="#1E293B" stroke={INK} strokeWidth="1.6" />
          <circle cx="14" cy="17" r="3.9" fill="#FFFDF9" />
          <circle cx="13" cy="17" r="1.9" fill="#22C55E" />
          <circle cx="15.2" cy="16.4" r="1.2" fill="#FACC15" />
          <circle cx="26" cy="17" r="6" fill="#1E293B" stroke={INK} strokeWidth="1.6" />
          <circle cx="26" cy="17" r="3.9" fill="#FFFDF9" />
          <circle cx="27" cy="17" r="1.9" fill="#FACC15" />
          <circle cx="24.8" cy="16.4" r="1.2" fill="#22C55E" />
        </>
      ) : dishId === 'sashimi_shrimp' ? (
        <>
          <ellipse cx="20" cy="18.5" rx="10.5" ry="4.5" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
          <path d="M9.5 17 Q20 8.5 30.5 17 Q20 22.5 9.5 17 Z" fill="#F97316" stroke={INK} strokeWidth="1.7" />
          <line x1="15.5" y1="12.8" x2="15.5" y2="19.2" stroke="#FFFDF9" strokeWidth="2.1" />
          <line x1="22.5" y1="12.8" x2="22.5" y2="19.2" stroke="#FFFDF9" strokeWidth="2.1" />
          <path d="M13 14 Q20 11 26 14" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : dishId === 'nigiri_otoro' ? (
        <>
          <rect x="11" y="15" width="18" height="7" rx="3" fill="#FFFDF9" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="20" cy="14" rx="12" ry="5.3" fill="#E11D48" stroke={INK} strokeWidth="1.8" />
          <line x1="13" y1="12" x2="27" y2="16" stroke="#FECDD3" strokeWidth="1.9" />
          <line x1="17" y1="10.5" x2="25" y2="13.5" stroke="#FFE4E6" strokeWidth="1.3" />
          <circle cx="20" cy="12" r="1.4" fill="#FACC15" />
        </>
      ) : dishId === 'temaki_ikura' ? (
        <>
          <polygon points="12,21.5 9,9 29,9" fill="#1E293B" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="14" cy="9" r="3.1" fill="#EA580C" />
          <circle cx="19.5" cy="8.5" r="3.2" fill="#F97316" />
          <circle cx="25" cy="9" r="3.1" fill="#EA580C" />
          <circle cx="13" cy="8" r="0.9" fill="#FEF08A" />
          <circle cx="18.5" cy="7.5" r="0.9" fill="#FEF08A" />
          <circle cx="24" cy="8" r="0.9" fill="#FEF08A" />
        </>
      ) : dishId === 'ramen_tonkotsu' ? (
        <>
          <circle cx="20" cy="16" r="10.8" fill="#1E293B" stroke={INK} strokeWidth="1.8" />
          <circle cx="20" cy="15.5" r="8.2" fill="#FEF3C7" />
          <ellipse cx="16.2" cy="15.2" rx="3.2" ry="2.6" fill="#FFFDF9" />
          <circle cx="16.2" cy="15.2" r="1.8" fill="#F59E0B" />
          <circle cx="23.8" cy="16" r="3" fill="#B45309" />
          <circle cx="20.5" cy="11.5" r="2.1" fill="#F9A8D4" />
          <rect x="17" y="8.5" width="5.5" height="3" rx="0.8" fill="#14532D" />
          <circle cx="20" cy="18.5" r="1.1" fill="#22C55E" />
        </>
      ) : dishId === 'tempura_ebi' ? (
        <>
          <ellipse cx="16" cy="16" rx="8.5" ry="3.6" transform="rotate(-18 16 16)" fill="#EAB308" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="24" cy="17" rx="8.5" ry="3.6" transform="rotate(18 24 17)" fill="#FACC15" stroke={INK} strokeWidth="1.6" />
          <circle cx="9.2" cy="18.5" r="2.1" fill="#EF4444" />
          <circle cx="30.8" cy="19.5" r="2.1" fill="#EF4444" />
        </>
      ) : dishId === 'gyoza_pan' ? (
        <>
          <ellipse cx="13" cy="16" rx="4" ry="5.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.6" />
          <ellipse cx="20" cy="15" rx="4" ry="5.5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" />
          <ellipse cx="27" cy="16" rx="4" ry="5.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.6" />
        </>
      ) : dishId === 'unagi_don' ? (
        <>
          <rect x="9" y="9" width="22" height="14" rx="2.5" fill="#1E293B" stroke="#EF4444" strokeWidth="2" />
          <rect x="12" y="12" width="16" height="8" rx="1.5" fill="#92400E" />
          <line x1="14" y1="15" x2="26" y2="15" stroke="#D97706" strokeWidth="1.8" />
          <circle cx="16" cy="14" r="0.9" fill="#FEF3C7" />
          <circle cx="20" cy="17" r="0.9" fill="#FEF3C7" />
          <circle cx="24" cy="14.5" r="0.9" fill="#FEF3C7" />
        </>
      ) : dishId === 'sakura_mochi' ? (
        <>
          <ellipse cx="20" cy="18" rx="10" ry="5.5" fill="#22C55E" stroke={INK} strokeWidth="1.5" />
          <circle cx="20" cy="15" r="6.6" fill="#F9A8D4" stroke={INK} strokeWidth="1.7" />
          <circle cx="17.8" cy="13" r="1.8" fill="rgba(255,255,255,0.55)" />
        </>
      ) : dishId === 'cold_sake' ? (
        <>
          <rect x="11" y="7" width="9" height="14" rx="3.5" fill="#38BDF8" stroke={INK} strokeWidth="1.8" />
          <line x1="13.5" y1="9.5" x2="13.5" y2="18" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="26" cy="17" r="4.2" fill="#FFFDF9" stroke={INK} strokeWidth="1.6" />
          <circle cx="26" cy="17" r="2.2" fill="#BAE6FD" />
        </>
      ) : dishId === 'matcha_tea' ? (
        <>
          <circle cx="20" cy="15" r="8.6" fill="#78350F" stroke={INK} strokeWidth="1.8" />
          <circle cx="20" cy="14" r="6.4" fill="#84CC16" />
          <circle cx="18" cy="12.5" r="2.2" fill="#ECFCCB" />
        </>
      ) : dishId === 'pizza_margherita' || dishId === 'pizza_quattro' || dishId === 'pizza_prosciutto' || dishId === 'pizza_truffle' ? (
        <>
          <ellipse cx="20" cy="16.5" rx="13.5" ry="7.2" fill="#D97706" stroke={INK} strokeWidth="1.8" />
          <ellipse
            cx="20"
            cy="16.2"
            rx="10.8"
            ry="5.4"
            fill={dishId === 'pizza_quattro' ? '#FEF08A' : dishId === 'pizza_truffle' ? '#FDE68A' : '#EF4444'}
          />
          {dishId === 'pizza_margherita' && (
            <>
              <circle cx="15" cy="15" r="2.2" fill="#FFFDF9" />
              <circle cx="24" cy="17" r="2.2" fill="#FFFDF9" />
              <ellipse cx="20" cy="15.5" rx="3.2" ry="1.5" fill="#15803D" />
            </>
          )}
          {dishId === 'pizza_prosciutto' && (
            <>
              <ellipse cx="16" cy="15" rx="3.5" ry="1.8" fill="#FB7185" />
              <ellipse cx="24" cy="17" rx="3.5" ry="1.8" fill="#FB7185" />
            </>
          )}
          {dishId === 'pizza_truffle' && (
            <>
              <circle cx="15" cy="15" r="1.9" fill="#451A03" />
              <circle cx="20" cy="17.2" r="2.0" fill="#451A03" />
              <circle cx="25" cy="15" r="1.8" fill="#451A03" />
            </>
          )}
          {dishId === 'pizza_quattro' && (
            <>
              <circle cx="16" cy="15.5" r="2.3" fill="#F59E0B" />
              <circle cx="24" cy="16.2" r="2.3" fill="#FACC15" />
            </>
          )}
        </>
      ) : dishId === 'bruschetta_fresh' ? (
        <>
          <rect x="9" y="12" width="22" height="9" rx="3" fill="#D97706" stroke={INK} strokeWidth="1.6" />
          <circle cx="15" cy="15.5" r="2.6" fill="#EF4444" />
          <circle cx="21" cy="15" r="2.6" fill="#DC2626" />
          <circle cx="26" cy="16" r="2.0" fill="#22C55E" />
        </>
      ) : dishId === 'pasta_carbonara' || dishId === 'pasta_bolognese' ? (
        <>
          <ellipse cx="20" cy="15.5" rx="11.5" ry="6.5" fill={dishId === 'pasta_carbonara' ? '#FDE047' : '#F59E0B'} stroke={INK} strokeWidth="1.7" />
          <ellipse cx="20" cy="14.5" rx="7" ry="3.6" fill={dishId === 'pasta_bolognese' ? '#DC2626' : '#FFFDF9'} />
          <circle cx="20" cy="14" r="1.6" fill="#15803D" />
        </>
      ) : dishId === 'lasagna_baked' ? (
        <>
          <rect x="10" y="10" width="20" height="11" rx="2" fill="#EA580C" stroke={INK} strokeWidth="1.7" />
          <rect x="12" y="11.5" width="16" height="3.5" rx="1" fill="#FEF08A" />
          <line x1="11" y1="17" x2="29" y2="17" stroke="#DC2626" strokeWidth="2" />
        </>
      ) : dishId === 'risotto_truffle' ? (
        <>
          <ellipse cx="20" cy="16" rx="11" ry="6.2" fill="#FEF3C7" stroke={INK} strokeWidth="1.7" />
          <circle cx="16.5" cy="15" r="2.1" fill="#581C87" />
          <circle cx="23" cy="16.5" r="2.1" fill="#6D28D9" />
        </>
      ) : dishId === 'espresso_italia' ? (
        <>
          <circle cx="20" cy="15" r="8" fill="#FFFDF9" stroke={INK} strokeWidth="1.8" />
          <circle cx="20" cy="14.2" r="5.6" fill="#451A03" />
          <circle cx="18.2" cy="13" r="1.8" fill="#B45309" />
        </>
      ) : dishId === 'gelato_tuscany' ? (
        <>
          <circle cx="15" cy="16" r="5" fill="#F9A8D4" stroke={INK} strokeWidth="1.5" />
          <circle cx="25" cy="16" r="5" fill="#86EFAC" stroke={INK} strokeWidth="1.5" />
          <circle cx="20" cy="11.5" r="5.2" fill="#FEF08A" stroke={INK} strokeWidth="1.5" />
        </>
      ) : dishId === 'tiramisu_classic' ? (
        <>
          <rect x="11" y="9" width="18" height="12" rx="2" fill="#FFFDF9" stroke={INK} strokeWidth="1.7" />
          <rect x="11" y="9" width="18" height="4" rx="1" fill="#78350F" />
          <line x1="12" y1="16" x2="28" y2="16" stroke="#D97706" strokeWidth="2" />
        </>
      ) : (
        <>
          <rect x="11" y="15" width="18" height="7" rx="3" fill="#FFFDF9" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="20" cy="14" rx="11.5" ry="5.2" fill="#FB7185" stroke={INK} strokeWidth="1.8" />
          <line x1="14.5" y1="11" x2="17.5" y2="16.5" stroke="#FFE4E6" strokeWidth="1.9" />
          <line x1="21.5" y1="11" x2="24.5" y2="16.5" stroke="#FFE4E6" strokeWidth="1.9" />
          <path d="M13 12 Q20 9.5 27 12" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

// Icon 2D Inline SVG cho 4 Nguyên Liệu Nông Trại (Gạo, Cá Tươi, Wasabi/Rau, Rong/Trà)
export function IngredientSvg({ ingredientId = 'rice', size = 18 }) {
  return (
    <svg viewBox="0 0 28 24" width={size} height={Math.round(size * 0.86)} className="shrink-0" aria-hidden="true">
      {ingredientId === 'fish' ? (
        <>
          <polygon points="20,12 26,6 26,18" fill="#F43F5E" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
          <ellipse cx="11.5" cy="12" rx="9" ry="6.2" fill="#FB7185" stroke={INK} strokeWidth="1.7" />
          <path d="M6.5 9.2 Q11.5 7.5 16 9.5" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="7.5" cy="11" r="1.5" fill={INK} />
          <circle cx="7.1" cy="10.6" r="0.5" fill="#FFFDF9" />
        </>
      ) : ingredientId === 'veggie' ? (
        <>
          <ellipse cx="11" cy="14" rx="7" ry="5.5" fill="#22C55E" stroke={INK} strokeWidth="1.7" />
          <ellipse cx="18" cy="11" rx="6.5" ry="5" fill="#4ADE80" stroke={INK} strokeWidth="1.7" />
          <path d="M10 14 L18 11" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="16.5" cy="9.2" r="1.4" fill="rgba(255,255,255,0.45)" />
        </>
      ) : ingredientId === 'seaweed' ? (
        <>
          <rect x="4" y="4" width="20" height="16" rx="3" fill="#14532D" stroke={INK} strokeWidth="1.7" />
          <line x1="8" y1="9" x2="20" y2="9" stroke="#4ADE80" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="8" y1="15" x2="20" y2="15" stroke="#4ADE80" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="6.5" y1="6.5" x2="10" y2="6.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : ingredientId === 'tomato' ? (
        <>
          <circle cx="14" cy="13" r="8.2" fill="#EF4444" stroke={INK} strokeWidth="1.7" />
          <circle cx="11" cy="10.5" r="2.2" fill="rgba(255,255,255,0.4)" />
          <path d="M10 6 L14 8 L18 6 L14 4 Z" fill="#15803D" stroke={INK} strokeWidth="1.1" />
        </>
      ) : ingredientId === 'cheese' ? (
        <>
          <polygon points="4,18 24,18 17,5" fill="#FACC15" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="12" cy="14.5" r="1.9" fill="#CA8A04" />
          <circle cx="17.5" cy="15.5" r="1.4" fill="#CA8A04" />
          <circle cx="15" cy="10.5" r="1.2" fill="#CA8A04" />
        </>
      ) : ingredientId === 'truffle' ? (
        <>
          <circle cx="10.5" cy="14" r="5" fill="#6D28D9" stroke={INK} strokeWidth="1.5" />
          <circle cx="17.5" cy="14" r="5" fill="#7C3AED" stroke={INK} strokeWidth="1.5" />
          <circle cx="14" cy="9" r="5" fill="#8B5CF6" stroke={INK} strokeWidth="1.5" />
        </>
      ) : (
        <>
          <ellipse cx="11" cy="11" rx="4.5" ry="8" transform="rotate(-16 11 11)" fill="#FACC15" stroke={INK} strokeWidth="1.7" />
          <ellipse cx="17" cy="11" rx="4.5" ry="8" transform="rotate(16 17 11)" fill="#FDE047" stroke={INK} strokeWidth="1.7" />
          <line x1="7" y1="16" x2="21" y2="16" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

// Icon Kim Cương (Gems) 2D Inline SVG có phản quang đa diện
export function GemSvg({ size = 15 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className="shrink-0" aria-hidden="true">
      <polygon points="12,2 21,9 12,22 3,9" fill="#0284C7" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <polygon points="12,2 17,9 12,22 7,9" fill="#38BDF8" />
      <polygon points="12,2 15,9 9,9" fill="#BAE6FD" />
      <line x1="3" y1="9" x2="21" y2="9" stroke={INK} strokeWidth="1.4" />
    </svg>
  );
}

// Avatar 2D Inline SVG cho 3 Quản Lý (Kuro / Hana / Taro) có mắt long lanh & lòng tai hồng
export function ManagerAvatarSvg({ mgrId = 'chef_manager', size = 28 }) {
  const bg = mgrId === 'chef_manager' ? '#FEE2E2' : mgrId === 'hall_manager' ? '#FCE7F3' : '#DCFCE7';
  const accent = mgrId === 'chef_manager' ? '#EF4444' : mgrId === 'hall_manager' ? '#EC4899' : '#16A34A';
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className="shrink-0" aria-hidden="true">
      <circle cx="16" cy="16" r="14.5" fill={bg} stroke={INK} strokeWidth="2" />
      <polygon points="8,14 7,6 13,10" fill="#FFF8EE" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="24,14 25,6 19,10" fill="#FFF8EE" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="8.8,12.5 8.2,8 11.8,10.5" fill="#FBCFE8" />
      <polygon points="23.2,12.5 23.8,8 20.2,10.5" fill="#FBCFE8" />
      <circle cx="16" cy="17.2" r="8.5" fill="#FFF8EE" stroke={INK} strokeWidth="1.7" />
      <circle cx="13" cy="17" r="1.5" fill={INK} />
      <circle cx="19" cy="17" r="1.5" fill={INK} />
      <circle cx="12.5" cy="16.5" r="0.55" fill="#FFFDF9" />
      <circle cx="18.5" cy="16.5" r="0.55" fill="#FFFDF9" />
      <ellipse cx="10.8" cy="19.2" rx="1.6" ry="1.0" fill="rgba(253,164,175,0.8)" />
      <ellipse cx="21.2" cy="19.2" rx="1.6" ry="1.0" fill="rgba(253,164,175,0.8)" />
      {mgrId === 'chef_manager' && <rect x="8.5" y="11" width="15" height="3.5" rx="1.5" fill={accent} stroke={INK} strokeWidth="1.2" />}
      {mgrId === 'hall_manager' && <circle cx="22" cy="11" r="3" fill={accent} stroke={INK} strokeWidth="1.2" />}
      {mgrId === 'farm_manager' && <path d="M5 12 Q16 4 27 12 Z" fill="#EAB308" stroke={INK} strokeWidth="1.4" />}
    </svg>
  );
}

export default function SushiPanels({
  activePanel,
  initialSubTab,
  state,
  simRef,
  onClose,
  onUnlockTable,
  onUpgradeTable,
  onUnlockDish,
  onUpgradeDish,
  onUpgradeKitchenSpeed,
  onHireWaiter,
  onUpgradeWaiterSpeed,
  onUpgradeWaiterClean,
  onHireChef,
  onUpgradeReceptionSpeed,
  onUpgradeReceptionQueue,
  onUnlockParkingSlot,
  onUpgradeParkingRate,
  onUnlockFarmPlot,
  onUpgradePlotYield,
  onUpgradePlotSpeed,
  onManualHarvestPlot,
  onUpgradeColdStorage,
  onHireFarmer,
  onUpgradeFarmerSpeed,
  onUpgradeFarmerCarry,
  onUnlockKaiten,
  onBuyKaitenSeat,
  onUpgradeKaitenBeltSpeed,
  onUpgradeKaitenChefSpeed,
  onUpgradeKaitenGoldPlate,
  onUnlockHotKitchen,
  onHireHotChef,
  onUpgradeHotKitchenSpeed,
  onUnlockVipRoom,
  onBuyVipTable,
  onUpgradeVipLuxury,
  onUnlockTakeaway,
  onUpgradeTakeawaySpeed,
  onUpgradeTakeawayQueue,
  onBuyScooter,
  onUpgradeDeliverySpeed,
  onDispatchOrder,
  onHireManager,
  onUpgradeManager,
  onActivateManagerSkill,
  onUpgradeMarketing,
  onBoostMarketing,
  onUpgradeResearch,
  onExpandRestaurant,
  onUnlockOffline,
  onRequestResetSushi,
  onUpgradeOldTownZone,
  onUpgradeFarmQuality,
  onUpgradePremiumFish,
  onUnlockTeppanWing,
  onUnlockTeppanTable,
  onUpgradeTeppanTable,
  onHireTeppanChef,
  onUpgradeTeppanChefSpeed,
  onHireTeppanWaiter,
  onUpgradeTeppanWaiterSpeed,
  onUnlockTeppanDish,
  onUpgradeTeppanDish,
  onUnlockRamenWing,
  onUnlockRamenTable,
  onUpgradeRamenTable,
  onHireRamenChef,
  onUpgradeRamenChefSpeed,
  onHireRamenWaiter,
  onUpgradeRamenWaiterSpeed,
  onUnlockRamenDish,
  onUpgradeRamenDish,
  onUnlockTeahouseWing,
  onUnlockTeahouseTable,
  onUpgradeTeahouseTable,
  onHireTeahouseChef,
  onUpgradeTeahouseChefSpeed,
  onHireTeahouseWaiter,
  onUpgradeTeahouseWaiterSpeed,
  onUnlockTeahouseDish,
  onUpgradeTeahouseDish,
  onUnlockKaisekiWing,
  onUnlockKaisekiTable,
  onUpgradeKaisekiTable,
  onHireKaisekiChef,
  onUpgradeKaisekiChefSpeed,
  onHireKaisekiWaiter,
  onUpgradeKaisekiWaiterSpeed,
  onUnlockKaisekiDish,
  onUpgradeKaisekiDish,
  onUnlockPastaWing,
  onUnlockPastaTable,
  onUpgradePastaTable,
  onHirePastaChef,
  onUpgradePastaChefSpeed,
  onHirePastaWaiter,
  onUpgradePastaWaiterSpeed,
  onUnlockPastaDish,
  onUpgradePastaDish
}) {
  const [diningTab, setDiningTab] = useState('main'); // 'main' | 'teppan' | 'ramen' | 'teahouse' | 'kaiseki' | 'kaiten' | 'vip' | 'sake'
  const [kitchenTab, setKitchenTab] = useState('menu'); // 'menu' | 'stations'
  const [farmTab, setFarmTab] = useState('plots');
  const [staffTab, setStaffTab] = useState('workers'); // 'workers' | 'training' | 'managers'
  const [bizTab, setBizTab] = useState('delivery'); // 'delivery' | 'marketing' | 'research' | 'stats'
  const { isTablet, isTabletLandscape } = useViewportMode();
  const panelOpenedAtRef = useRef(0);

  useEffect(() => {
    if (activePanel) {
      panelOpenedAtRef.current = performance.now();
    }
  }, [activePanel, initialSubTab]);

  const handleBackdropPointerDown = (e) => {
    if (isTabletLandscape) return;
    if (e.target !== e.currentTarget) return;
    if (performance.now() - panelOpenedAtRef.current < 350) return;
    onClose();
  };

  useEffect(() => {
    if (activePanel === 'dining' && (initialSubTab === 'teppan' || initialSubTab === 'ramen' || initialSubTab === 'teahouse' || initialSubTab === 'kaiseki' || initialSubTab === 'pasta' || initialSubTab === 'kaiten' || initialSubTab === 'vip' || initialSubTab === 'sake' || initialSubTab === 'main')) {
      setDiningTab(initialSubTab);
    } else if (activePanel === 'kitchen' && (initialSubTab === 'stations' || initialSubTab === 'menu')) {
      setKitchenTab(initialSubTab);
    } else if (activePanel === 'farm' && (initialSubTab === 'plots' || initialSubTab === 'storage')) {
      setFarmTab(initialSubTab);
    } else if (activePanel === 'staff' && (initialSubTab === 'managers' || initialSubTab === 'training' || initialSubTab === 'workers')) {
      setStaffTab(initialSubTab);
    } else if (
      activePanel === 'business' &&
      (initialSubTab === 'delivery' || initialSubTab === 'marketing' || initialSubTab === 'research' || initialSubTab === 'stats')
    ) {
      setBizTab(initialSubTab);
    }
  }, [activePanel, initialSubTab]);

  if (!activePanel) return null;

  const curLocIdx = state?.currentLocation || 0;
  const formatCash = (val) => formatCurrency(val, curLocIdx);
  const country = getCountryContent(curLocIdx);
  const L = country.labels;
  const isOldTown = country.hasEightZones;
  const otZones = state?.oldTownZones || {};
  const otBuffs = isOldTown ? getOldTownBuffs(otZones) : getOldTownBuffs(null);
  const effectiveDiningTab =
    (!isOldTown && diningTab === 'sake') ||
    (curLocIdx !== 0 && (diningTab === 'teppan' || diningTab === 'ramen' || diningTab === 'teahouse' || diningTab === 'kaiseki')) ||
    (curLocIdx !== 1 && diningTab === 'pasta')
      ? 'main'
      : diningTab;
  const effectiveStaffTab = !isOldTown && staffTab === 'training' ? 'workers' : staffTab;
  const activeVipTables = getVipTablesForLocation(curLocIdx);

  const titles = {
    dining: 'Phòng Ăn & Lễ Tân',
    kitchen: L.kitchenPanelTitle,
    farm: L.farmPanelTitle,
    staff: 'Nhân Sự & Quản Lý',
    business: 'Kinh Doanh • Giao Hàng & Nghiên Cứu'
  };

  const cash = state?.cash || 0;
  const gems = state?.gems || 0;

  return (
    <div
      className={`fixed inset-0 z-[210] flex ${
        isTabletLandscape
          ? 'items-stretch justify-end p-3 pointer-events-none'
          : 'flex-col justify-end bg-[#1E140E]/45'
      }`}
      onPointerDown={handleBackdropPointerDown}
    >
      <div
        className={`pointer-events-auto bg-[#FFF9F2] text-[#4A3525] border-[#4A3525] shadow-2xl flex flex-col overflow-hidden ${
          isTabletLandscape
            ? 'w-[400px] max-w-[44vw] h-full rounded-3xl border-[3px]'
            : isTablet
            ? 'w-full max-w-[560px] mx-auto max-h-[72dvh] rounded-t-3xl border-t-[3px] border-x-[3px]'
            : 'w-full max-w-[540px] mx-auto max-h-[76dvh] rounded-t-3xl border-t-[3px] border-x-[3px]'
        }`}
        style={{
          paddingBottom: isTabletLandscape ? '12px' : 'max(env(safe-area-inset-bottom), 14px)',
          overscrollBehavior: 'contain'
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh kéo & Tiêu đề */}
        <div className="shrink-0 px-4 pt-2.5 pb-2 border-b-2 border-[#4A3525]/15 bg-[#FFEEDB] flex items-center justify-between">
          <div>
            <div className="text-sm font-black">{titles[activePanel]}</div>
            <div className="text-[11px] font-bold text-[#7A5C43]">
              Ngân quỹ: <span className="text-[#15803D] font-black">{formatCash(cash)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#4A3525] font-black text-xs shadow-[0_2px_0_#4A3525]"
          >
            ✕
          </button>
        </div>

        {/* Nội dung cuộn mượt bên trong */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5">
          {activePanel === 'dining' && (
            <div className="space-y-2.5">
              {curLocIdx === 0 && isKyotoAllWingsUnlocked(state.wings) && (
                <div className="px-3 py-1.5 rounded-xl bg-[#FEF3C7] border-2 border-[#D97706] text-center text-[10.5px] font-black text-[#92400E]">
                  👑 Đại Phố Cổ Kyoto: 4/4 Cánh Hoàn Chỉnh
                </div>
              )}
              {/* Tab Con Gọn: Sảnh Chính | Teppan | Ramen | Vườn Trà | Kaiseki (loc_0) | Băng Chuyền | VIP | Bar */}
              <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#F3E5D8] border border-[#4A3525]/20 overflow-x-auto no-scrollbar">
                {[
                  { id: 'main', label: L.mainHallTab },
                  ...(curLocIdx === 0
                    ? [
                        { id: 'teppan', label: 'Teppan' },
                        { id: 'ramen', label: 'Ramen' },
                        { id: 'teahouse', label: 'Vườn Trà' },
                        { id: 'kaiseki', label: 'Kaiseki' }
                      ]
                    : []),
                  { id: 'kaiten', label: L.kaitenTab },
                  { id: 'vip', label: isOldTown ? L.vipTab : 'Phòng VIP' },
                  ...(curLocIdx === 1 ? [{ id: 'pasta', label: 'Sảnh Pasta' }] : []),
                  ...(isOldTown ? [{ id: 'sake', label: L.sakeTab }] : [])
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDiningTab(t.id)}
                    className={`flex-1 min-w-[54px] py-1.5 px-1.5 rounded-xl text-[9.5px] font-black whitespace-nowrap ${
                      effectiveDiningTab === t.id ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {effectiveDiningTab === 'teppan' && curLocIdx === 0 && (() => {
                const tw = state.wings?.teppan_wing;
                const unlockedTablesCount = TEPPAN_WING_CONFIG.tables.filter((t) => tw?.tables?.[t.id]?.unlocked).length;
                if (!tw?.unlocked) {
                  const canBuy = cash >= TEPPAN_WING_CONFIG.unlockCost;
                  return (
                    <div className="p-3.5 rounded-2xl bg-[#FFF1F2] border-2 border-[#9F1239] space-y-2.5 text-center">
                      <div className="text-sm font-black text-[#9F1239]">
                        🔥 Sảnh Bếp Nướng Teppanyaki
                      </div>
                      <p className="text-[11px] font-bold text-[#4A3525] leading-relaxed">
                        Khu mở rộng hoạt động thật với <b>6 Bàn Nướng</b>, <b>Quầy Bếp Gang</b>, <b>3 Món Đặc Sản</b> dùng nguyên liệu thật từ Kho Lạnh và đội ngũ <b>Đầu Bếp + Bồi Bàn Teppan riêng</b>!
                      </p>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={onUnlockTeppanWing}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 ${
                          canBuy
                            ? 'bg-[#DC2626] text-white border-[#7F1D1D] border-b-4 active:translate-y-0.5'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        Mở Sảnh Teppanyaki • {formatCash(TEPPAN_WING_CONFIG.unlockCost)}
                      </button>
                    </div>
                  );
                }
                const nextChefCost = getTeppanChefHireCost(tw.chefs || 1);
                const nextWaiterCost = getTeppanWaiterHireCost(tw.waiters || 1);
                const chefSpdCost = getTeppanChefSpeedCost(tw.chefSpeedLv || 1);
                const waiterSpdCost = getTeppanWaiterSpeedCost(tw.waiterSpeedLv || 1);
                return (
                  <div className="space-y-3">
                    {/* 1) Bàn Nướng Teppanyaki (1/6 -> 6/6) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        1. Bàn Nướng Teppanyaki ({unlockedTablesCount}/6)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {TEPPAN_WING_CONFIG.tables.map((tbl) => {
                          const st = tw.tables?.[tbl.id] || { unlocked: false, level: 1 };
                          const cost = st.unlocked ? getTeppanTableUpgradeCost(st.level) : tbl.unlockCost;
                          const canBuy = cost > 0 && cash >= cost;
                          return (
                            <div key={tbl.id} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[11px] font-black text-[#4A3525] flex items-center justify-between">
                                  <span>{tbl.label}</span>
                                  <span className="text-[9.5px] text-[#B45309]">
                                    {st.unlocked ? `Lv.${st.level}/50` : 'Chưa mở'}
                                  </span>
                                </div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">
                                  {st.unlocked ? `Tip x${getTeppanTableTipMult(st.level)}` : 'Thêm khách ngồi nướng'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => (st.unlocked ? onUpgradeTeppanTable?.(tbl.id) : onUnlockTeppanTable?.(tbl.id))}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : canBuy
                                    ? 'bg-[#22C55E] text-white border-[#14532D] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {cost === 0 ? 'TỐI ĐA' : st.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2) Nhân Sự Sảnh Teppan */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        2. Nhân Sự Sảnh Teppan
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          {
                            title: `Đầu Bếp Nướng (${tw.chefs}/3)`,
                            sub: 'Nướng riêng trên vỉ gang',
                            cost: nextChefCost,
                            action: onHireTeppanChef
                          },
                          {
                            title: `Tốc Nướng Lv.${tw.chefSpeedLv}/20`,
                            sub: 'Giảm thời gian áp chảo',
                            cost: chefSpdCost,
                            action: onUpgradeTeppanChefSpeed
                          },
                          {
                            title: `Bồi Bàn Teppan (${tw.waiters}/3)`,
                            sub: 'Bưng đĩa & dọn riêng',
                            cost: nextWaiterCost,
                            action: onHireTeppanWaiter
                          },
                          {
                            title: `Tốc Bồi Bàn Lv.${tw.waiterSpeedLv}/20`,
                            sub: tw.waiterSpeedLv >= 6 ? 'Bưng nhanh & dọn gọn' : 'Đi & dọn nhanh hơn',
                            cost: waiterSpdCost,
                            action: onUpgradeTeppanWaiterSpeed
                          }
                        ].map((row) => {
                          const ok = row.cost > 0 && cash >= row.cost;
                          return (
                            <div key={row.title} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[10.5px] font-black text-[#4A3525] leading-tight">{row.title}</div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">{row.sub}</div>
                              </div>
                              <button
                                type="button"
                                disabled={!ok}
                                onClick={row.action}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  row.cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : ok
                                    ? 'bg-[#F59E0B] text-white border-[#92400E] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {row.cost === 0 ? 'TỐI ĐA' : formatCash(row.cost)}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3) Thực Đơn Teppanyaki (3 món dùng nguyên liệu thật Kho Lạnh) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        3. Thực Đơn Teppanyaki (3 món)
                      </div>
                      {TEPPAN_WING_CONFIG.dishes.map((d) => {
                        const ds = tw.dishes?.[d.id] || { unlocked: false, level: 1 };
                        const price = getTeppanDishPrice(d, ds.level || 1);
                        const cost = ds.unlocked ? getTeppanDishUpgradeCost(d, ds.level || 1) : d.unlockCost;
                        const canBuy = cost > 0 && cash >= cost;
                        return (
                          <div key={d.id} className="p-2.5 rounded-xl bg-white border-2 border-[#4A3525]/20 flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-black text-[#4A3525] truncate">
                                {d.name} {ds.unlocked ? `• Lv.${ds.level}/100` : ''}
                              </div>
                              <div className="text-[10px] font-bold text-[#15803D]">
                                {formatCash(price)}/đĩa • {getTeppanCookSec(d, tw.chefSpeedLv || 1)}s •{' '}
                                <span className="text-[#7A5C43]">
                                  {Object.entries(d.ingredients).map(([k, v]) => `${v} ${getIngredientById(k).short}`).join(' + ')}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => (ds.unlocked ? onUpgradeTeppanDish?.(d.id) : onUnlockTeppanDish?.(d.id))}
                              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 ${
                                cost === 0
                                  ? 'bg-[#15803D] text-white border-[#14532D]'
                                  : canBuy
                                  ? 'bg-[#EF4444] text-white border-[#7F1D1D] border-b-[3px] active:translate-y-0.5'
                                  : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                              }`}
                            >
                              {cost === 0 ? 'MAX' : ds.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {effectiveDiningTab === 'ramen' && curLocIdx === 0 && (() => {
                const rw = state.wings?.ramen_wing;
                const unlockedSeatsCount = RAMEN_WING_CONFIG.tables.filter((t) => rw?.tables?.[t.id]?.unlocked).length;
                if (!rw?.unlocked) {
                  const canBuy = cash >= RAMEN_WING_CONFIG.unlockCost;
                  return (
                    <div className="p-3.5 rounded-2xl bg-[#EFF6FF] border-2 border-[#1E3A8A] space-y-2.5 text-center">
                      <div className="text-sm font-black text-[#1E3A8A]">
                        🍜 Quán Mì Ramen & Gyoza (+3★)
                      </div>
                      <p className="text-[11px] font-bold text-[#4A3525] leading-relaxed">
                        Khu mở rộng đối diện đường nhựa với <b>2 Ghế Quầy Bar (+10% ăn nhanh)</b>, <b>4 Bàn Nhóm Gỗ</b>, <b>Bếp Hầm Nước Dùng & Chảo Gyoza</b>, <b>4 Món Ramen</b> dùng nguyên liệu thật từ Kho Lạnh và đội ngũ <b>Đầu Bếp + Bồi Bàn Ramen riêng</b>!
                      </p>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={onUnlockRamenWing}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 ${
                          canBuy
                            ? 'bg-[#1D4ED8] text-white border-[#1E3A8A] border-b-4 active:translate-y-0.5'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        Mở Quán Mì Ramen • {formatCash(RAMEN_WING_CONFIG.unlockCost)}
                      </button>
                    </div>
                  );
                }
                const nextChefCost = getRamenChefHireCost(rw.chefs || 1);
                const nextWaiterCost = getRamenWaiterHireCost(rw.waiters || 1);
                const chefSpdCost = getRamenChefSpeedCost(rw.chefSpeedLv || 1);
                const waiterSpdCost = getRamenWaiterSpeedCost(rw.waiterSpeedLv || 1);
                const carryCap = getRamenWaiterCapacity(rw.waiterSpeedLv || 1);
                return (
                  <div className="space-y-3">
                    {/* 1) Quầy Bar & Bàn Nhóm (1/6 -> 6/6) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#1E3A8A]">
                        1. Quầy Bar & Bàn Nhóm ({unlockedSeatsCount}/6)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {RAMEN_WING_CONFIG.tables.map((tbl) => {
                          const st = rw.tables?.[tbl.id] || { unlocked: false, level: 1 };
                          const cost = st.unlocked ? getRamenTableUpgradeCost(st.level) : tbl.unlockCost;
                          const canBuy = cost > 0 && cash >= cost;
                          return (
                            <div key={tbl.id} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[11px] font-black text-[#4A3525]">
                                  {tbl.label} {st.unlocked ? `• Lv.${st.level}` : ''}
                                </div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">
                                  {st.unlocked
                                    ? `Tip x${getRamenTableTipMult(st.level)}${tbl.isBar ? ' • +10% nhanh' : ''}`
                                    : tbl.isBar
                                    ? 'Ghế Bar ăn nhanh'
                                    : 'Bàn nhóm gỗ'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => (st.unlocked ? onUpgradeRamenTable?.(tbl.id) : onUnlockRamenTable?.(tbl.id))}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : canBuy
                                    ? 'bg-[#22C55E] text-white border-[#14532D] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {cost === 0 ? 'MAX Lv.50' : st.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2) Nhân Sự Quán Mì Ramen */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        2. Nhân Sự Quán Mì (Độc Lập)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          {
                            title: `Đầu Bếp Ramen (${rw.chefs}/3)`,
                            sub: 'Trụng mì & áp chảo Gyoza',
                            cost: nextChefCost,
                            action: onHireRamenChef
                          },
                          {
                            title: `Tốc Trụng Mì Lv.${rw.chefSpeedLv}/20`,
                            sub: 'Giảm thời gian nấu',
                            cost: chefSpdCost,
                            action: onUpgradeRamenChefSpeed
                          },
                          {
                            title: `Bồi Bàn Ramen (${rw.waiters}/3)`,
                            sub: `Bưng ${carryCap} bát & dọn riêng`,
                            cost: nextWaiterCost,
                            action: onHireRamenWaiter
                          },
                          {
                            title: `Tốc Bồi Bàn Lv.${rw.waiterSpeedLv}/20`,
                            sub: rw.waiterSpeedLv >= 6 ? 'Đã mở bưng 2 bát!' : 'Lv.6+ bưng 2 bát/lượt',
                            cost: waiterSpdCost,
                            action: onUpgradeRamenWaiterSpeed
                          }
                        ].map((row) => {
                          const ok = row.cost > 0 && cash >= row.cost;
                          return (
                            <div key={row.title} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[10.5px] font-black text-[#4A3525] leading-tight">{row.title}</div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">{row.sub}</div>
                              </div>
                              <button
                                type="button"
                                disabled={!ok}
                                onClick={row.action}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  row.cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : ok
                                    ? 'bg-[#F59E0B] text-white border-[#92400E] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {row.cost === 0 ? 'TỐI ĐA' : formatCash(row.cost)}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3) Thực Đơn Ramen & Gyoza (4 món dùng nguyên liệu thật Kho Lạnh) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        3. Thực Đơn Ramen & Gyoza (4 món)
                      </div>
                      {RAMEN_WING_CONFIG.dishes.map((d) => {
                        const ds = rw.dishes?.[d.id] || { unlocked: false, level: 1 };
                        const price = getRamenDishPrice(d, ds.level || 1);
                        const cost = ds.unlocked ? getRamenDishUpgradeCost(d, ds.level || 1) : d.unlockCost;
                        const canBuy = cost > 0 && cash >= cost;
                        return (
                          <div key={d.id} className="p-2.5 rounded-xl bg-white border-2 border-[#4A3525]/20 flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-black text-[#4A3525] truncate">
                                {d.name} {ds.unlocked ? `• Lv.${ds.level}/100` : ''}
                              </div>
                              <div className="text-[10px] font-bold text-[#15803D]">
                                {formatCash(price)}/bát • {getRamenCookSec(d, rw.chefSpeedLv || 1)}s •{' '}
                                <span className="text-[#7A5C43]">
                                  {Object.entries(d.ingredients).map(([k, v]) => `${v} ${getIngredientById(k).short}`).join(' + ')}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => (ds.unlocked ? onUpgradeRamenDish?.(d.id) : onUnlockRamenDish?.(d.id))}
                              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 ${
                                cost === 0
                                  ? 'bg-[#15803D] text-white border-[#14532D]'
                                  : canBuy
                                  ? 'bg-[#1D4ED8] text-white border-[#1E3A8A] border-b-[3px] active:translate-y-0.5'
                                  : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                              }`}
                            >
                              {cost === 0 ? 'MAX' : ds.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {effectiveDiningTab === 'teahouse' && curLocIdx === 0 && (() => {
                const mw = state.wings?.teahouse_wing;
                const unlockedSeatsCount = TEAHOUSE_WING_CONFIG.tables.filter((t) => mw?.tables?.[t.id]?.unlocked).length;
                if (!mw?.unlocked) {
                  const canBuy = cash >= TEAHOUSE_WING_CONFIG.unlockCost;
                  return (
                    <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#15803D] space-y-2.5 text-center">
                      <div className="text-sm font-black text-[#14532D]">
                        🍵 Vườn Trà Đạo & Bánh Mochi (+4★)
                      </div>
                      <p className="text-[11px] font-bold text-[#4A3525] leading-relaxed">
                        Sân vườn Zen thưởng nền <b>+20% Tip</b> với <b>2 Ghế Dù Đỏ Wagasa (+15% Tip riêng)</b>, <b>4 Bàn Chiếu Tatami</b>, <b>Quầy Matcha & Mochi</b>, <b>4 món tráng miệng cao cấp</b> và đội ngũ <b>Thợ Pha Trà + Phục Vụ Kimono riêng</b>!
                      </p>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={onUnlockTeahouseWing}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 ${
                          canBuy
                            ? 'bg-[#16A34A] text-white border-[#14532D] border-b-4 active:translate-y-0.5'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        Mở Vườn Trà Đạo • {formatCash(TEAHOUSE_WING_CONFIG.unlockCost)}
                      </button>
                    </div>
                  );
                }
                const nextChefCost = getTeahouseChefHireCost(mw.chefs || 1);
                const nextWaiterCost = getTeahouseWaiterHireCost(mw.waiters || 1);
                const chefSpdCost = getTeahouseChefSpeedCost(mw.chefSpeedLv || 1);
                const waiterSpdCost = getTeahouseWaiterSpeedCost(mw.waiterSpeedLv || 1);
                const carryCap = getTeahouseWaiterCapacity(mw.waiterSpeedLv || 1);
                return (
                  <div className="space-y-3">
                    {/* 1) Ghế Dù Đỏ & Bàn Tatami (1/6 -> 6/6) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#14532D]">
                        1. Ghế Dù Đỏ & Bàn Tatami ({unlockedSeatsCount}/6 • +20% Tip nền)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {TEAHOUSE_WING_CONFIG.tables.map((tbl) => {
                          const st = mw.tables?.[tbl.id] || { unlocked: false, level: 1 };
                          const cost = st.unlocked ? getTeahouseTableUpgradeCost(st.level) : tbl.unlockCost;
                          const canBuy = cost > 0 && cash >= cost;
                          return (
                            <div key={tbl.id} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[11px] font-black text-[#4A3525]">
                                  {tbl.label} {st.unlocked ? `• Lv.${st.level}` : ''}
                                </div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">
                                  {st.unlocked
                                    ? `Tip x${getTeahouseTableTipMult(st.level, tbl.isOutdoor)}${tbl.isOutdoor ? ' (Dù Đỏ)' : ''}`
                                    : tbl.isOutdoor
                                    ? 'Ngoài trời +15% Tip'
                                    : 'Chiếu Tatami Nhà Trà'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => (st.unlocked ? onUpgradeTeahouseTable?.(tbl.id) : onUnlockTeahouseTable?.(tbl.id))}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : canBuy
                                    ? 'bg-[#22C55E] text-white border-[#14532D] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {cost === 0 ? 'MAX Lv.50' : st.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2) Nhân Sự Trà Đạo */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        2. Nhân Sự Trà Đạo (Độc Lập)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          {
                            title: `Thợ Pha Trà (${mw.chefs}/3)`,
                            sub: 'Đánh Matcha & nặn Mochi',
                            cost: nextChefCost,
                            action: onHireTeahouseChef
                          },
                          {
                            title: `Tốc Pha Trà Lv.${mw.chefSpeedLv}/20`,
                            sub: 'Giảm thời gian pha chế',
                            cost: chefSpdCost,
                            action: onUpgradeTeahouseChefSpeed
                          },
                          {
                            title: `Phục Vụ Trà (${mw.waiters}/3)`,
                            sub: `Bưng ${carryCap} khay & dọn riêng`,
                            cost: nextWaiterCost,
                            action: onHireTeahouseWaiter
                          },
                          {
                            title: `Tốc Phục Vụ Lv.${mw.waiterSpeedLv}/20`,
                            sub: mw.waiterSpeedLv >= 6 ? 'Đã mở bưng 2 khay!' : 'Lv.6+ bưng 2 khay/lượt',
                            cost: waiterSpdCost,
                            action: onUpgradeTeahouseWaiterSpeed
                          }
                        ].map((row) => {
                          const ok = row.cost > 0 && cash >= row.cost;
                          return (
                            <div key={row.title} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[10.5px] font-black text-[#4A3525] leading-tight">{row.title}</div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">{row.sub}</div>
                              </div>
                              <button
                                type="button"
                                disabled={!ok}
                                onClick={row.action}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  row.cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : ok
                                    ? 'bg-[#F59E0B] text-white border-[#92400E] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {row.cost === 0 ? 'TỐI ĐA' : formatCash(row.cost)}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3) Thực Đơn Trà & Mochi (4 món dùng nguyên liệu thật Kho Lạnh) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        3. Thực Đơn Trà & Mochi (4 món)
                      </div>
                      {TEAHOUSE_WING_CONFIG.dishes.map((d) => {
                        const ds = mw.dishes?.[d.id] || { unlocked: false, level: 1 };
                        const price = getTeahouseDishPrice(d, ds.level || 1);
                        const cost = ds.unlocked ? getTeahouseDishUpgradeCost(d, ds.level || 1) : d.unlockCost;
                        const canBuy = cost > 0 && cash >= cost;
                        return (
                          <div key={d.id} className="p-2.5 rounded-xl bg-white border-2 border-[#4A3525]/20 flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-black text-[#4A3525] truncate">
                                {d.name} {ds.unlocked ? `• Lv.${ds.level}/100` : ''}
                              </div>
                              <div className="text-[10px] font-bold text-[#15803D]">
                                {formatCash(price)}/khay • {getTeahouseCookSec(d, mw.chefSpeedLv || 1)}s •{' '}
                                <span className="text-[#7A5C43]">
                                  {Object.entries(d.ingredients).map(([k, v]) => `${v} ${getIngredientById(k).short}`).join(' + ')}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => (ds.unlocked ? onUpgradeTeahouseDish?.(d.id) : onUnlockTeahouseDish?.(d.id))}
                              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 ${
                                cost === 0
                                  ? 'bg-[#15803D] text-white border-[#14532D]'
                                  : canBuy
                                  ? 'bg-[#16A34A] text-white border-[#14532D] border-b-[3px] active:translate-y-0.5'
                                  : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                              }`}
                            >
                              {cost === 0 ? 'MAX' : ds.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {effectiveDiningTab === 'kaiseki' && curLocIdx === 0 && (() => {
                const kw = state.wings?.kaiseki_wing;
                const unlockedSeatsCount = KAISEKI_WING_CONFIG.tables.filter((t) => kw?.tables?.[t.id]?.unlocked).length;
                if (!kw?.unlocked) {
                  const canBuy = cash >= KAISEKI_WING_CONFIG.unlockCost;
                  return (
                    <div className="p-3.5 rounded-2xl bg-[#F5F3FF] border-2 border-[#6D28D9] space-y-2.5 text-center">
                      <div className="text-sm font-black text-[#581C87]">
                        🏯 Sảnh Tiệc Kaiseki Ven Kênh (+8★)
                      </div>
                      <p className="text-[11px] font-bold text-[#4A3525] leading-relaxed">
                        Mảnh ghép cuối Phố Cổ qua <b>Cầu Gỗ Đỏ</b>: thưởng nền <b>+30% Tip</b>, <b>60% Khách VIP</b>, <b>2 Chòi Ven Kênh (+20% Tip)</b>, <b>4 Bàn Sơn Mài</b>, <b>4 Đại Tiệc Kaiseki</b> & tự sinh <b>+1★ mỗi 5 món</b>!
                      </p>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={onUnlockKaisekiWing}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 ${
                          canBuy
                            ? 'bg-[#7C3AED] text-white border-[#4C1D95] border-b-4 active:translate-y-0.5'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        Mở Sảnh Kaiseki • {formatCash(KAISEKI_WING_CONFIG.unlockCost)}
                      </button>
                    </div>
                  );
                }
                const nextChefCost = getKaisekiChefHireCost(kw.chefs || 1);
                const nextWaiterCost = getKaisekiWaiterHireCost(kw.waiters || 1);
                const chefSpdCost = getKaisekiChefSpeedCost(kw.chefSpeedLv || 1);
                const waiterSpdCost = getKaisekiWaiterSpeedCost(kw.waiterSpeedLv || 1);
                const carryCap = getKaisekiWaiterCapacity(kw.waiterSpeedLv || 1);
                return (
                  <div className="space-y-3">
                    {/* 1) Chòi Ven Kênh & Bàn Tiệc Sơn Mài (1/6 -> 6/6) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#581C87]">
                        1. Chòi Ven Kênh & Bàn Tiệc ({unlockedSeatsCount}/6 • +30% Tip • +1★/5 món)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {KAISEKI_WING_CONFIG.tables.map((tbl) => {
                          const st = kw.tables?.[tbl.id] || { unlocked: false, level: 1 };
                          const cost = st.unlocked ? getKaisekiTableUpgradeCost(st.level) : tbl.unlockCost;
                          const canBuy = cost > 0 && cash >= cost;
                          return (
                            <div key={tbl.id} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[11px] font-black text-[#4A3525]">
                                  {tbl.label} {st.unlocked ? `• Lv.${st.level}` : ''}
                                </div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">
                                  {st.unlocked
                                    ? `Tip x${getKaisekiTableTipMult(st.level, tbl.isBalcony)}${tbl.isBalcony ? ' (Ven Kênh)' : ''}`
                                    : tbl.isBalcony
                                    ? 'Ban công Kawayuka +20% Tip'
                                    : 'Bàn sơn mài đại sảnh'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => (st.unlocked ? onUpgradeKaisekiTable?.(tbl.id) : onUnlockKaisekiTable?.(tbl.id))}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : canBuy
                                    ? 'bg-[#22C55E] text-white border-[#14532D] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {cost === 0 ? 'MAX Lv.50' : st.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2) Nhân Sự Kaiseki */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        2. Nhân Sự Kaiseki (Độc Lập • Đã sinh +{kw.bonusStarsEarned || 0}★)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          {
                            title: `Nghệ Nhân Kaiseki (${kw.chefs}/3)`,
                            sub: 'Chế biến đại tiệc cung đình',
                            cost: nextChefCost,
                            action: onHireKaisekiChef
                          },
                          {
                            title: `Tay Nghề Lv.${kw.chefSpeedLv}/20`,
                            sub: 'Giảm thời gian chế biến',
                            cost: chefSpdCost,
                            action: onUpgradeKaisekiChefSpeed
                          },
                          {
                            title: `Phục Vụ Okami (${kw.waiters}/3)`,
                            sub: `Bưng ${carryCap} khay & dọn riêng`,
                            cost: nextWaiterCost,
                            action: onHireKaisekiWaiter
                          },
                          {
                            title: `Tốc Okami Lv.${kw.waiterSpeedLv}/20`,
                            sub: kw.waiterSpeedLv >= 6 ? 'Đã mở bưng 2 khay!' : 'Lv.6+ bưng 2 khay/lượt',
                            cost: waiterSpdCost,
                            action: onUpgradeKaisekiWaiterSpeed
                          }
                        ].map((row) => {
                          const ok = row.cost > 0 && cash >= row.cost;
                          return (
                            <div key={row.title} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[10.5px] font-black text-[#4A3525] leading-tight">{row.title}</div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">{row.sub}</div>
                              </div>
                              <button
                                type="button"
                                disabled={!ok}
                                onClick={row.action}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  row.cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : ok
                                    ? 'bg-[#F59E0B] text-white border-[#92400E] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {row.cost === 0 ? 'TỐI ĐA' : formatCash(row.cost)}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3) Thực Đơn Đại Tiệc Kaiseki (4 món dùng nguyên liệu thật Kho Lạnh) */}
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        3. Thực Đơn Đại Tiệc Kaiseki (4 món)
                      </div>
                      {KAISEKI_WING_CONFIG.dishes.map((d) => {
                        const ds = kw.dishes?.[d.id] || { unlocked: false, level: 1 };
                        const price = getKaisekiDishPrice(d, ds.level || 1);
                        const cost = ds.unlocked ? getKaisekiDishUpgradeCost(d, ds.level || 1) : d.unlockCost;
                        const canBuy = cost > 0 && cash >= cost;
                        return (
                          <div key={d.id} className="p-2.5 rounded-xl bg-white border-2 border-[#4A3525]/20 flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-black text-[#4A3525] truncate">
                                {d.name} {ds.unlocked ? `• Lv.${ds.level}/100` : ''}
                              </div>
                              <div className="text-[10px] font-bold text-[#15803D]">
                                {formatCash(price)}/khay • {getKaisekiCookSec(d, kw.chefSpeedLv || 1)}s •{' '}
                                <span className="text-[#7A5C43]">
                                  {Object.entries(d.ingredients).map(([k, v]) => `${v} ${getIngredientById(k).short}`).join(' + ')}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => (ds.unlocked ? onUpgradeKaisekiDish?.(d.id) : onUnlockKaisekiDish?.(d.id))}
                              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 ${
                                cost === 0
                                  ? 'bg-[#15803D] text-white border-[#14532D]'
                                  : canBuy
                                  ? 'bg-[#7C3AED] text-white border-[#4C1D95] border-b-[3px] active:translate-y-0.5'
                                  : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                              }`}
                            >
                              {cost === 0 ? 'MAX' : ds.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {effectiveDiningTab === 'main' && (
                <>
                  {/* Thẻ Mở Rộng Quy Mô Cửa Hàng (4 Cấp Thật: Mở Rộng Tường, Sàn & Công Trình!) */}
                  {(() => {
                    const expLv = state.expansionLv || 1;
                    const curCfg = getExpansionConfig(expLv);
                    const nextCfg = expLv < 4 ? EXPANSION_LEVELS[expLv] : null;
                    const expCost = getNextExpansionCost(expLv, state.currentLocation || 0);
                    const canExp = Boolean(nextCfg && cash >= expCost);
                    return (
                      <div className="p-2.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#16A34A] space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-black text-[#14532D]">
                              Mở Rộng Quy Mô Cửa Hàng (Cấp {expLv}/4)
                            </div>
                            <div className="text-[10px] font-bold text-[#166534]">
                              Hiện tại: {curCfg.name}
                            </div>
                          </div>
                          {nextCfg ? (
                            <button
                              type="button"
                              disabled={!canExp}
                              onClick={onExpandRestaurant}
                              className={`shrink-0 px-3 py-1.5 rounded-xl text-[10.5px] font-black border-2 ${
                                canExp
                                  ? 'bg-[#22C55E] text-white border-[#14532D] shadow-[0_2px_0_#14532D] active:translate-y-0.5'
                                  : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                              }`}
                            >
                              Lên Cấp {expLv + 1} • {formatCash(expCost)}
                            </button>
                          ) : (
                            <span className="shrink-0 px-2.5 py-1 rounded-xl bg-[#15803D] text-white text-[10px] font-black">
                              TỐI ĐA
                            </span>
                          )}
                        </div>
                        {nextCfg && (
                          <div className="text-[10px] font-bold text-[#15803D] bg-white/80 rounded-xl px-2 py-1 border border-[#16A34A]/25">
                            <b>Cấp {expLv + 1}:</b> {nextCfg.summary}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Nâng cấp Quầy Lễ Tân */}
                  <div className="p-2.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525] space-y-2">
                    <div className="text-xs font-black">Quầy Lễ Tân & Hàng Chờ</div>
                    <div className="grid grid-cols-2 gap-2">
                      {(() => {
                        const lv = state.reception.speedLevel;
                        const cost = getReceptionSpeedCost(lv);
                        const can = cost > 0 && cash >= cost;
                        return (
                          <button
                            type="button"
                            disabled={!can}
                            onClick={onUpgradeReceptionSpeed}
                            className={`p-2 rounded-xl border-2 text-left ${
                              can ? 'bg-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#F3E5D8] border-[#4A3525]/25 opacity-75'
                            }`}
                          >
                            <div className="text-[10px] font-black">Xếp chỗ Lv.{lv}/15</div>
                            <div className="text-[10px] text-[#7A5C43]">{getReceptionDurationSec(lv)}s/khách</div>
                            <div className="text-[11px] font-black text-[#15803D] mt-0.5">
                              {cost > 0 ? formatCash(cost) : 'MAX'}
                            </div>
                          </button>
                        );
                      })()}
                      {(() => {
                        const cap = state.reception.queueCapacity;
                        const cost = getReceptionQueueCost(cap);
                        const can = cost > 0 && cash >= cost;
                        return (
                          <button
                            type="button"
                            disabled={!can}
                            onClick={onUpgradeReceptionQueue}
                            className={`p-2 rounded-xl border-2 text-left ${
                              can ? 'bg-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#F3E5D8] border-[#4A3525]/25 opacity-75'
                            }`}
                          >
                            <div className="text-[10px] font-black">Hàng chờ ({cap}/12)</div>
                            <div className="text-[10px] text-[#7A5C43]">Đón thêm khách chờ</div>
                            <div className="text-[11px] font-black text-[#15803D] mt-0.5">
                              {cost > 0 ? formatCash(cost) : 'MAX'}
                            </div>
                          </button>
                        );
                      })()}
                    </div>
                  </div>

                  {/* 16 Bàn Gỗ Nhật (mở theo Cấp Mặt Bằng 1 -> 4) */}
                  <div className="space-y-2">
                    {SUSHI_TABLES.map((t, idx) => {
                      const expLv = state.expansionLv || 1;
                      const lockedByExp = (t.reqExp || 1) > expLv;
                      const st = state.tables[t.id] || { unlocked: false, level: 1 };
                      const upgCost = getTableUpgradeCost(idx, st.level);
                      const canBuy = !lockedByExp && (!st.unlocked ? cash >= t.unlockCost : upgCost > 0 && cash >= upgCost);

                      return (
                        <div
                          key={t.id}
                          className={`p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 ${
                            lockedByExp ? 'bg-[#F5F0E8] border-[#4A3525]/15 opacity-75' : 'bg-white border-[#4A3525]/25'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black">{t.name}</span>
                              {lockedByExp ? (
                                <span className="px-1.5 py-0.5 rounded-md bg-[#FEE2E2] text-[9.5px] font-black text-[#B91C1C]">
                                  Cần Mở Rộng Cấp {t.reqExp}
                                </span>
                              ) : st.unlocked && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[#FEF3C7] text-[10px] font-black text-[#92400E]">
                                  Lv.{st.level}/50
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-[#7A5C43]">
                              {st.unlocked
                                ? `Hệ số tiền món & Tip: x${getTableTipMultiplier(st.level)}`
                                : `Mở thêm bàn đón khách mới (${t.seats} đệm Zabuton)`}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => (st.unlocked ? onUpgradeTable(t.id, idx) : onUnlockTable(t.id))}
                            className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                              canBuy
                                ? st.unlocked
                                  ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                  : 'bg-[#F59E0B] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                            }`}
                          >
                            {!st.unlocked
                              ? `Mở ${formatCash(t.unlockCost)}`
                              : upgCost > 0
                              ? `Nâng ${formatCash(upgCost)}`
                              : 'MAX'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {effectiveDiningTab === 'pasta' && curLocIdx === 1 && (() => {
                const pw = state.wings?.pasta_wing;
                const unlockedTablesCount = PASTA_WING_CONFIG.tables.filter((t) => pw?.tables?.[t.id]?.unlocked).length;
                if (!pw?.unlocked) {
                  const canBuy = cash >= PASTA_WING_CONFIG.unlockCost;
                  return (
                    <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border-2 border-[#B45309] space-y-2.5 text-center">
                      <div className="text-sm font-black text-[#92400E]">
                        🍝 Sảnh Mì Tươi Pasta Fresca
                      </div>
                      <p className="text-[11px] font-bold text-[#4A3525] leading-relaxed">
                        Cánh mở rộng kinh doanh thực thụ tại Tuscany với <b>6 Bàn Gia Đình Ý</b>, <b>Xưởng Cán Mì Tươi Mở</b>, <b>3 Món Pasta Thủ Công</b> trừ nguyên liệu thật từ Hầm Kho Lạnh Ý và đội ngũ <b>Đầu Bếp Pasta + Bồi Bàn Bistro riêng</b> (+3★)!
                      </p>
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={onUnlockPastaWing}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 ${
                          canBuy
                            ? 'bg-[#D97706] text-white border-[#78350F] border-b-4 active:translate-y-0.5'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        Mở Sảnh Pasta Fresca • {formatCash(PASTA_WING_CONFIG.unlockCost)}
                      </button>
                    </div>
                  );
                }
                const nextChefCost = getPastaChefHireCost(pw.chefs || 1);
                const nextWaiterCost = getPastaWaiterHireCost(pw.waiters || 1);
                const chefSpdCost = getPastaChefSpeedCost(pw.chefSpeedLv || 1);
                const waiterSpdCost = getPastaWaiterSpeedCost(pw.waiterSpeedLv || 1);
                const carryCap = getPastaWaiterCapacity(pw.waiterSpeedLv || 1);
                return (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        1. Bàn Ăn Gia Đình Ý ({unlockedTablesCount}/6)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {PASTA_WING_CONFIG.tables.map((tbl) => {
                          const st = pw.tables?.[tbl.id] || { unlocked: false, level: 1 };
                          const cost = st.unlocked ? getPastaTableUpgradeCost(st.level) : tbl.unlockCost;
                          const canBuy = cost > 0 && cash >= cost;
                          return (
                            <div key={tbl.id} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[11px] font-black text-[#4A3525] flex items-center justify-between">
                                  <span>{tbl.label}</span>
                                  <span className="text-[9.5px] text-[#B45309]">
                                    {st.unlocked ? `Lv.${st.level}/50` : 'Chưa mở'}
                                  </span>
                                </div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">
                                  {st.unlocked ? `Tip x${getPastaTableTipMult(st.level)}` : 'Mở thêm bàn caro xanh'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canBuy}
                                onClick={() => (st.unlocked ? onUpgradePastaTable?.(tbl.id) : onUnlockPastaTable?.(tbl.id))}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : canBuy
                                    ? 'bg-[#2563EB] text-white border-[#1E3A8A] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {cost === 0 ? 'TỐI ĐA' : st.unlocked ? `Nâng • ${formatCash(cost)}` : `Mở • ${formatCash(cost)}`}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        2. Nhân Sự Sảnh Pasta (Độc Lập)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          {
                            title: `Đầu Bếp Pasta (${pw.chefs}/3)`,
                            sub: 'Cán mì tươi & nấu sốt Ý',
                            cost: nextChefCost,
                            action: onHirePastaChef
                          },
                          {
                            title: `Tốc Cán Mì Lv.${pw.chefSpeedLv}/20`,
                            sub: 'Giảm thời gian chế biến',
                            cost: chefSpdCost,
                            action: onUpgradePastaChefSpeed
                          },
                          {
                            title: `Bồi Bàn Bistro (${pw.waiters}/3)`,
                            sub: `Bưng ${carryCap} đĩa & dọn riêng`,
                            cost: nextWaiterCost,
                            action: onHirePastaWaiter
                          },
                          {
                            title: `Tốc Bistro Lv.${pw.waiterSpeedLv}/20`,
                            sub: pw.waiterSpeedLv >= 6 ? 'Đã mở bưng 2 đĩa!' : 'Lv.6+ bưng 2 đĩa/lượt',
                            cost: waiterSpdCost,
                            action: onUpgradePastaWaiterSpeed
                          }
                        ].map((row) => {
                          const ok = row.cost > 0 && cash >= row.cost;
                          return (
                            <div key={row.title} className="p-2 rounded-xl bg-white border-2 border-[#4A3525]/20 flex flex-col justify-between gap-1.5">
                              <div>
                                <div className="text-[10.5px] font-black text-[#4A3525] leading-tight">{row.title}</div>
                                <div className="text-[9.5px] font-bold text-[#7A5C43]">{row.sub}</div>
                              </div>
                              <button
                                type="button"
                                disabled={!ok}
                                onClick={row.action}
                                className={`w-full py-1.5 rounded-lg text-[10px] font-black border-2 ${
                                  row.cost === 0
                                    ? 'bg-[#15803D] text-white border-[#14532D]'
                                    : ok
                                    ? 'bg-[#F59E0B] text-white border-[#92400E] border-b-[3px] active:translate-y-0.5'
                                    : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                                }`}
                              >
                                {row.cost === 0 ? 'TỐI ĐA' : formatCash(row.cost)}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-black text-[#4A3525]">
                        3. Thực Đơn Mì Tươi Thủ Công (3 món)
                      </div>
                      {PASTA_WING_CONFIG.dishes.map((d) => {
                        const ds = pw.dishes?.[d.id] || { unlocked: false, level: 1 };
                        const price = getPastaDishPrice(d, ds.level || 1);
                        const cost = ds.unlocked ? getPastaDishUpgradeCost(d, ds.level || 1) : d.unlockCost;
                        const canBuy = cost > 0 && cash >= cost;
                        return (
                          <div key={d.id} className="p-2.5 rounded-xl bg-white border-2 border-[#4A3525]/20 flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-black text-[#4A3525] truncate">
                                {d.name} {ds.unlocked ? `• Lv.${ds.level}/100` : ''}
                              </div>
                              <div className="text-[10px] font-bold text-[#15803D]">
                                {formatCash(price)}/đĩa • {getPastaCookSec(d, pw.chefSpeedLv || 1)}s •{' '}
                                <span className="text-[#7A5C43]">
                                  {Object.entries(d.ingredients).map(([k, v]) => `${v} ${getIngredientById(k, 1).short}`).join(' + ')}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => (ds.unlocked ? onUpgradePastaDish?.(d.id) : onUnlockPastaDish?.(d.id))}
                              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 ${
                                cost === 0
                                  ? 'bg-[#15803D] text-white border-[#14532D]'
                                  : canBuy
                                  ? 'bg-[#D97706] text-white border-[#78350F] border-b-[3px] active:translate-y-0.5'
                                  : 'bg-[#F3E5D8] text-[#9A8573] border-[#D6C7B2]'
                              }`}
                            >
                              {cost === 0 ? 'TỐI ĐA' : ds.unlocked ? formatCash(cost) : `Mở ${formatCash(cost)}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {diningTab === 'kaiten' && (
                <div className="space-y-2">
                  {!state.kaiten?.unlocked ? (
                    <div className="p-3.5 rounded-2xl bg-[#E0F2FE] border-2 border-[#4A3525] text-center space-y-2">
                      <div className="text-sm font-black text-[#0369A1]">{L.kaitenTitle}</div>
                      <p className="text-[11px] text-[#4A3525]">
                        {L.kaitenDesc}
                      </p>
                      <button
                        type="button"
                        disabled={cash < KAITEN_AREA.unlockCost}
                        onClick={onUnlockKaiten}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 ${
                          cash >= KAITEN_AREA.unlockCost
                            ? 'bg-[#0284C7] text-white border-[#4A3525] shadow-[0_3px_0_#4A3525]'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        {L.kaitenBtn} ({formatCash(KAITEN_AREA.unlockCost)})
                      </button>
                    </div>
                  ) : (
                    [
                      {
                        title:
                          curLocIdx === 1
                            ? `Ghế Bar Osteria (${state.kaiten.seats}/14 ghế)`
                            : `Ghế Ngồi Quầy (${state.kaiten.seats}/14 ghế)`,
                        desc:
                          curLocIdx === 1
                            ? 'Mở thêm ghế bar đệm đỏ quanh quầy đá cẩm thạch Osteria.'
                            : 'Mở thêm ghế đẩu gỗ đón thêm khách tự nhấc đĩa.',
                        cost: getKaitenSeatCost(state.kaiten.seats),
                        action: onBuyKaitenSeat
                      },
                      {
                        title:
                          curLocIdx === 1
                            ? `Nhịp Phục Vụ Osteria (Lv.${state.kaiten.beltSpeedLv}/15)`
                            : `Tốc Độ Đường Ray (Lv.${state.kaiten.beltSpeedLv}/15)`,
                        desc:
                          curLocIdx === 1
                            ? 'Khách tại quầy bar đá cẩm thạch được lên món & xoay vòng nhanh hơn.'
                            : 'Đĩa sushi xoay vòng nhanh hơn tới tay khách.',
                        cost: getKaitenBeltSpeedCost(state.kaiten.beltSpeedLv),
                        action: onUpgradeKaitenBeltSpeed
                      },
                      {
                        title:
                          curLocIdx === 1
                            ? `Đầu Bếp Pizzaiolo (Lv.${state.kaiten.chefSpeedLv}/20)`
                            : `Đầu Bếp Băng Chuyền (Lv.${state.kaiten.chefSpeedLv}/20)`,
                        desc: `Tốc độ ra đĩa: ${getKaitenChefIntervalSec(state.kaiten.chefSpeedLv)}s/đĩa.`,
                        cost: getKaitenChefSpeedCost(state.kaiten.chefSpeedLv),
                        action: onUpgradeKaitenChefSpeed
                      },
                      {
                        title:
                          curLocIdx === 1
                            ? `Tỉ Lệ Khai Vị Thượng Hạng x1.8 (Lv.${state.kaiten.goldPlateLv}/10)`
                            : `Tỉ Lệ Đĩa Vàng Kim x1.8 (Lv.${state.kaiten.goldPlateLv}/10)`,
                        desc: `Tỉ lệ hiện tại: ${Math.round(getKaitenGoldPlateChance(state.kaiten.goldPlateLv) * 100)}% (tối đa 30%).`,
                        cost: getKaitenGoldPlateCost(state.kaiten.goldPlateLv),
                        action: onUpgradeKaitenGoldPlate
                      }
                    ].map((item) => {
                      const can = item.cost > 0 && cash >= item.cost;
                      return (
                        <div key={item.title} className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-black">{item.title}</div>
                            <div className="text-[10px] text-[#7A5C43]">{item.desc}</div>
                          </div>
                          <button
                            type="button"
                            disabled={!can}
                            onClick={item.action}
                            className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                              can ? 'bg-[#0284C7] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                            }`}
                          >
                            {item.cost > 0 ? formatCash(item.cost) : 'MAX'}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {diningTab === 'vip' && (
                <div className="space-y-2">
                  {!state.vipRoom?.unlocked ? (
                    <div className="p-3.5 rounded-2xl bg-[#FEE2E2] border-2 border-[#4A3525] text-center space-y-2">
                      <div className="text-sm font-black text-[#991B1B]">{L.vipTitle}</div>
                      <p className="text-[11px] text-[#4A3525]">
                        {L.vipDesc}
                      </p>
                      <button
                        type="button"
                        disabled={cash < VIP_ROOM_AREA.unlockCost}
                        onClick={onUnlockVipRoom}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 ${
                          cash >= VIP_ROOM_AREA.unlockCost
                            ? 'bg-[#DC2626] text-white border-[#4A3525] shadow-[0_3px_0_#4A3525]'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        {L.vipBtn} ({formatCash(VIP_ROOM_AREA.unlockCost)})
                      </button>
                    </div>
                  ) : (
                    <>
                      {(() => {
                        const lv = state.vipRoom.luxuryLv || 1;
                        const cost = getVipLuxuryCost(lv);
                        const can = cost > 0 && cash >= cost;
                        return (
                          <div className="p-2.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525] flex items-center justify-between gap-2">
                            <div>
                              <div className="text-xs font-black">Độ Sang Trọng VIP (Lv.{lv}/30)</div>
                              <div className="text-[10px] text-[#92400E] font-bold">
                                Hệ số giá khách VIP: x{getVipLuxuryMultiplier(lv)} (+35% Tip Vàng!)
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!can}
                              onClick={onUpgradeVipLuxury}
                              className={`px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                                can ? 'bg-[#D97706] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                              }`}
                            >
                              {cost > 0 ? formatCash(cost) : 'MAX'}
                            </button>
                          </div>
                        );
                      })()}
                      {activeVipTables.map((vt, idx) => {
                        const open = idx < (state.vipRoom.tablesUnlocked || 2);
                        const isNext = idx === (state.vipRoom.tablesUnlocked || 2);
                        const can = isNext && cash >= vt.unlockCost;
                        return (
                          <div key={vt.id} className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center justify-between">
                            <div>
                              <div className="text-xs font-black">{vt.name} ({L.vipTableSub})</div>
                              <div className="text-[10px] text-[#7A5C43]">
                                {open ? L.vipTableDesc : 'Mở thêm bàn VIP sân vườn'}
                              </div>
                            </div>
                            {open ? (
                              <span className="px-2 py-1 rounded-lg bg-[#DCFCE7] text-[10px] font-black text-[#15803D]">
                                Đã Mở
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={!can}
                                onClick={onBuyVipTable}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                                  can ? 'bg-[#DC2626] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                                }`}
                              >
                                Mở {formatCash(vt.unlockCost)}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}

              {isOldTown && effectiveDiningTab === 'sake' && (() => {
                const lv = otZones.sakeStage?.level || 0;
                const cost = getOldTownZoneCost('sakeStage', lv);
                const can = cost > 0 && cash >= cost;
                const unlocked = lv > 0;
                return (
                  <div className="space-y-2.5">
                    <div className="p-3 rounded-2xl bg-[#FEF2F2] border-2 border-[#4A3525] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#991B1B]">
                            {L.sakeTitle} {unlocked ? `(Lv.${lv}/20)` : '(Chưa mở)'}
                          </div>
                          <div className="text-[10px] text-[#7A5C43] leading-snug mt-0.5">
                            {L.sakeDesc}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!can}
                          onClick={() => onUpgradeOldTownZone && onUpgradeOldTownZone('sakeStage')}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                            can
                              ? 'bg-[#DC2626] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                              : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                          }`}
                        >
                          {cost > 0 ? (unlocked ? `Nâng ${formatCash(cost)}` : `Mở ${formatCash(cost)}`) : 'MAX'}
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
                        <div className="p-1.5 rounded-xl bg-white border border-[#4A3525]/20">
                          <div className="text-[9px] font-bold text-[#7A5C43]">Tip Quán</div>
                          <div className="text-[11px] font-black text-[#15803D]">+{Math.round((otBuffs.sakeTipMult - 1) * 100)}%</div>
                        </div>
                        <div className="p-1.5 rounded-xl bg-white border border-[#4A3525]/20">
                          <div className="text-[9px] font-bold text-[#7A5C43]">Kiên Nhẫn VIP</div>
                          <div className="text-[11px] font-black text-[#B45309]">+{otBuffs.extraPatienceSec}s</div>
                        </div>
                        <div className="p-1.5 rounded-xl bg-white border border-[#4A3525]/20">
                          <div className="text-[9px] font-bold text-[#7A5C43]">{L.sakeStatLabel}</div>
                          <div className="text-[11px] font-black text-[#DC2626]">{formatCash(otBuffs.sakePassivePerMin)}/p</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {activePanel === 'kitchen' && (
            <div className="space-y-2.5">
              {/* 2 Tab Con Gọn: Thực Đơn (12) | Trạm Bếp */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F3E5D8] border border-[#4A3525]/20">
                <button
                  type="button"
                  onClick={() => setKitchenTab('menu')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    kitchenTab === 'menu' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                  }`}
                >
                  Thực Đơn (12)
                </button>
                <button
                  type="button"
                  onClick={() => setKitchenTab('stations')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    kitchenTab === 'stations' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                  }`}
                >
                  Trạm Bếp (3)
                </button>
              </div>

              {kitchenTab === 'menu' ? (
                <div className="space-y-3">
                  {country.dishGroups.map((grp) => {
                    const groupDishes = country.dishes.filter((d) => d.group === grp.id);
                    const needHot = grp.id === 'hot' && !state.hotKitchen?.unlocked;
                    return (
                      <div key={grp.id} className="space-y-1.5">
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[11px] font-black text-[#4A3525] uppercase tracking-wide">
                            {grp.name} ({groupDishes.length})
                          </span>
                          {needHot && (
                            <span className="text-[9px] font-black text-[#C2410C] bg-[#FFEDD5] px-1.5 py-0.5 rounded-md">
                              {L.needHotTag}
                            </span>
                          )}
                        </div>
                        {groupDishes.map((dish) => {
                          const ds = state.kitchen.dishes[dish.id] || { unlocked: false, level: 1 };
                          const price = getDishPrice(dish.id, ds.level);
                          const upgCost = getDishUpgradeCost(dish.id, ds.level);
                          const stars = getDishStarCount(ds.level);
                          const nextMs = getDishNextMilestone(ds.level);
                          const msPct = Math.min(100, Math.round((ds.level / nextMs) * 100));
                          const can = !needHot && (!ds.unlocked ? cash >= dish.unlockCost : upgCost > 0 && cash >= upgCost);

                          const recipeStr = Object.entries(dish.ingredients || {})
                            .map(([k, v]) => `${v} ${getIngredientById(k).short}`)
                            .join(' • ');

                          return (
                            <div
                              key={dish.id}
                              className="p-2 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center gap-2"
                            >
                              <div className="w-11 h-10 rounded-xl bg-[#FFF7ED] border border-[#4A3525]/20 flex items-center justify-center shrink-0">
                                <SushiDishSvg dishId={dish.id} size={34} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="text-[11px] font-black truncate">{dish.name}</span>
                                  {stars > 0 && (
                                    <span className="text-[10px] font-black text-[#D97706]">
                                      {'★'.repeat(stars)}
                                    </span>
                                  )}
                                  {ds.unlocked && (
                                    <span className="px-1.5 py-0.5 rounded-md bg-[#DCFCE7] text-[9px] font-black text-[#15803D]">
                                      Lv.{ds.level} • {formatCash(price)}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[9.5px] text-[#7A5C43] font-bold">
                                  Công thức: {recipeStr}
                                </div>
                                {ds.unlocked && ds.level < 100 && (
                                  <div className="mt-1 flex items-center gap-1.5">
                                    <div className="flex-1 h-1.5 rounded-full bg-[#E5D5C5] overflow-hidden">
                                      <div className="h-full bg-[#F59E0B]" style={{ width: `${msPct}%` }} />
                                    </div>
                                    <span className="text-[9px] font-black text-[#B45309]">
                                      x1.65 ở Lv.{nextMs}
                                    </span>
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                disabled={!can}
                                onClick={() => (ds.unlocked ? onUpgradeDish(dish.id) : onUnlockDish(dish.id))}
                                className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 ${
                                  can
                                    ? ds.unlocked
                                      ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                      : 'bg-[#F59E0B] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                    : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                                }`}
                              >
                                {needHot
                                  ? 'Khóa'
                                  : !ds.unlocked
                                  ? formatCash(dish.unlockCost)
                                  : upgCost > 0
                                  ? formatCash(upgCost)
                                  : 'MAX'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Trạm 1: Bếp Chính Sushi */}
                  {(() => {
                    const lv = state.kitchen.speedLevel;
                    const cost = getKitchenSpeedCost(lv);
                    const can = cost > 0 && cash >= cost;
                    return (
                      <div className="p-2.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525] flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-black">{L.mainKitchenTitle} (Lv.{lv}/20)</div>
                          <div className="text-[10px] text-[#7A5C43]">
                            {state.staff.chefs} Đầu bếp • Thời gian nấu: <b>{getCookDurationSec(lv)}s</b>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!can}
                          onClick={onUpgradeKitchenSpeed}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                            can ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                          }`}
                        >
                          {cost > 0 ? formatCash(cost) : 'MAX'}
                        </button>
                      </div>
                    );
                  })()}

                  {/* Trạm 2: Bếp Nóng Ramen / Tempura / Unagi */}
                  {!state.hotKitchen?.unlocked ? (
                    <div className="p-3 rounded-2xl bg-[#FFEDD5] border-2 border-[#4A3525] space-y-2">
                      <div className="text-xs font-black text-[#C2410C]">{L.hotKitchenTitle}</div>
                      <p className="text-[10.5px] text-[#4A3525]">
                        {L.hotKitchenDesc}
                      </p>
                      <button
                        type="button"
                        disabled={cash < HOT_KITCHEN_AREA.unlockCost}
                        onClick={onUnlockHotKitchen}
                        className={`w-full py-2 rounded-xl text-xs font-black border-2 ${
                          cash >= HOT_KITCHEN_AREA.unlockCost
                            ? 'bg-[#EA580C] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        {L.hotKitchenBtn} ({formatCash(HOT_KITCHEN_AREA.unlockCost)})
                      </button>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-2xl bg-[#FFEDD5] border-2 border-[#4A3525] space-y-2">
                      <div className="text-xs font-black text-[#9A3412]">{L.hotKitchenActiveTitle}</div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(() => {
                          const hc = state.hotKitchen.chefs || 1;
                          const cost = getHotChefHireCost(hc);
                          const can = cost > 0 && cash >= cost;
                          return (
                            <button
                              type="button"
                              disabled={!can}
                              onClick={onHireHotChef}
                              className={`p-2 rounded-xl border-2 text-left ${
                                can ? 'bg-white border-[#4A3525]' : 'bg-[#F3F4F6] border-[#D1D5DB] opacity-75'
                              }`}
                            >
                              <div className="text-[10px] font-black">Đầu Bếp Nóng ({hc}/4)</div>
                              <div className="text-[11px] font-black text-[#EA580C] mt-0.5">
                                {cost > 0 ? formatCash(cost) : 'MAX'}
                              </div>
                            </button>
                          );
                        })()}
                        {(() => {
                          const lv = state.hotKitchen.speedLv || 1;
                          const cost = getHotKitchenSpeedCost(lv);
                          const can = cost > 0 && cash >= cost;
                          return (
                            <button
                              type="button"
                              disabled={!can}
                              onClick={onUpgradeHotKitchenSpeed}
                              className={`p-2 rounded-xl border-2 text-left ${
                                can ? 'bg-white border-[#4A3525]' : 'bg-[#F3F4F6] border-[#D1D5DB] opacity-75'
                              }`}
                            >
                              <div className="text-[10px] font-black">Tốc Nấu Lv.{lv}/20 ({getHotCookDurationSec(lv)}s)</div>
                              <div className="text-[11px] font-black text-[#15803D] mt-0.5">
                                {cost > 0 ? formatCash(cost) : 'MAX'}
                              </div>
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Trạm 3: Đầu Bếp Băng Chuyền */}
                  <div className="p-2.5 rounded-2xl bg-[#E0F2FE] border-2 border-[#4A3525] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-[#0369A1]">{L.kaitenChefTitle}</div>
                      <div className="text-[10px] text-[#4A3525]">
                        {state.kaiten?.unlocked
                          ? `Lv.${state.kaiten.chefSpeedLv}/20 • Ra đĩa ${getKaitenChefIntervalSec(state.kaiten.chefSpeedLv)}s/đĩa`
                          : curLocIdx === 1
                          ? 'Mở Quầy Bar Osteria tại tab Phòng Ăn'
                          : 'Mở Quầy Băng Chuyền tại tab Phòng Ăn'}
                      </div>
                    </div>
                    {state.kaiten?.unlocked && (() => {
                      const cost = getKaitenChefSpeedCost(state.kaiten.chefSpeedLv);
                      const can = cost > 0 && cash >= cost;
                      return (
                        <button
                          type="button"
                          disabled={!can}
                          onClick={onUpgradeKaitenChefSpeed}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                            can ? 'bg-[#0284C7] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]' : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                          }`}
                        >
                          {cost > 0 ? formatCash(cost) : 'MAX'}
                        </button>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}

          {activePanel === 'farm' && (
            <div className="space-y-2.5">
              {/* 2 Tab: 4 Khu Khai Thác | Kho Lạnh & Nông Dân */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F3E5D8] border border-[#4A3525]/20">
                <button
                  type="button"
                  onClick={() => setFarmTab('plots')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    farmTab === 'plots' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                  }`}
                >
                  4 Khu Khai Thác
                </button>
                <button
                  type="button"
                  onClick={() => setFarmTab('storage')}
                  className={`py-1.5 rounded-xl text-xs font-black ${
                    farmTab === 'storage' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                  }`}
                >
                  Kho Lạnh & Nông Dân
                </button>
              </div>

              {farmTab === 'plots' ? (
                <div className="space-y-2">
                  {country.farmPlots.map((p) => {
                    const ps = state.farm?.plots?.[p.id] || { unlocked: false, yieldLv: 1, speedLv: 1 };
                    const livePlot = simRef?.current?.farmPlots?.[p.id];
                    const prog = livePlot ? Math.round((livePlot.progress || 0) * 100) : 0;
                    const isReady = Boolean(livePlot?.isReady);
                    const growSec = getPlotGrowDurationSec(p.id, ps.speedLv);
                    const yieldAmt = getPlotYieldAmount(p.id, ps.yieldLv);
                    const perMin = Math.round((60 / growSec) * yieldAmt);
                    const yCost = getPlotYieldCost(p.id, ps.yieldLv);
                    const sCost = getPlotSpeedCost(p.id, ps.speedLv);

                    return (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] border border-[#4A3525]/20 flex items-center justify-center shrink-0">
                              <IngredientSvg ingredientId={p.ingredientId} size={24} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-black truncate">{p.name}</div>
                              <div className="text-[10px] text-[#7A5C43]">
                                {ps.unlocked
                                  ? `Sản lượng ${yieldAmt}/vụ • ${growSec}s (~${perMin}/phút)`
                                  : `Mở khóa để tự cung cấp nguyên liệu cho Bếp`}
                              </div>
                            </div>
                          </div>

                          {!ps.unlocked ? (
                            <button
                              type="button"
                              disabled={cash < p.unlockCost}
                              onClick={() => onUnlockFarmPlot(p.id)}
                              className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                                cash >= p.unlockCost
                                  ? 'bg-[#F59E0B] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                  : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                              }`}
                            >
                              Mở {formatCash(p.unlockCost)}
                            </button>
                          ) : isReady ? (
                            <button
                              type="button"
                              onClick={() => onManualHarvestPlot(p.id)}
                              className="shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black bg-[#22C55E] text-white border-2 border-[#4A3525] shadow-[0_2px_0_#4A3525] animate-pulse"
                            >
                              Thu Hoạch!
                            </button>
                          ) : (
                            <span className="text-[11px] font-black text-[#15803D] tabular-nums">
                              {prog}%
                            </span>
                          )}
                        </div>

                        {ps.unlocked && (
                          <>
                            <div className="h-2 rounded-full bg-[#E5D5C5] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isReady ? 'bg-[#FACC15]' : 'bg-[#22C55E]'}`}
                                style={{ width: `${isReady ? 100 : prog}%` }}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={!yCost || cash < yCost}
                                onClick={() => onUpgradePlotYield(p.id)}
                                className={`py-1.5 px-2 rounded-xl border-2 text-[10px] font-black flex items-center justify-between ${
                                  yCost && cash >= yCost
                                    ? 'bg-[#FFF8EE] border-[#4A3525] text-[#4A3525]'
                                    : 'bg-[#F3F4F6] border-[#D1D5DB] text-[#9CA3AF]'
                                }`}
                              >
                                <span>Sản lượng Lv.{ps.yieldLv}</span>
                                <span className="text-[#15803D]">{yCost ? formatCash(yCost) : 'MAX'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={!sCost || cash < sCost}
                                onClick={() => onUpgradePlotSpeed(p.id)}
                                className={`py-1.5 px-2 rounded-xl border-2 text-[10px] font-black flex items-center justify-between ${
                                  sCost && cash >= sCost
                                    ? 'bg-[#FFF8EE] border-[#4A3525] text-[#4A3525]'
                                    : 'bg-[#F3F4F6] border-[#D1D5DB] text-[#9CA3AF]'
                                }`}
                              >
                                <span>Tốc chín Lv.{ps.speedLv}</span>
                                <span className="text-[#15803D]">{sCost ? formatCash(sCost) : 'MAX'}</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}

                  {/* 2 Nâng Cấp Đặc Sản Phố Cổ (loc_0): Giống Hữu Cơ & Hải Sản Cao Cấp */}
                  {isOldTown && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {(() => {
                        const fqLv = otZones.farmQualityLv || 0;
                        const fqCost = getFarmQualityCost(fqLv);
                        const canFq = fqCost > 0 && cash >= fqCost;
                        const pfLv = otZones.premiumFishLv || 0;
                        const pfCost = getPremiumFishCost(pfLv);
                        const canPf = pfCost > 0 && cash >= pfCost;
                        return (
                          <>
                            <button
                              type="button"
                              disabled={!canFq}
                              onClick={onUpgradeFarmQuality}
                              className={`p-2 rounded-2xl border-2 text-left ${
                                canFq ? 'bg-[#ECFDF5] border-[#16A34A]' : 'bg-[#F3F4F6] border-[#D1D5DB] opacity-80'
                              }`}
                            >
                              <div className="text-[10.5px] font-black text-[#14532D]">{L.farmQualityTitle} (Lv.{fqLv}/10)</div>
                              <div className="text-[9.5px] text-[#166534]">
                                +{Math.round((otBuffs.organicChance || 0) * 100)}% bán giá +25%
                              </div>
                              <div className="text-[10.5px] font-black text-[#15803D] mt-1">
                                {fqCost > 0 ? formatCash(fqCost) : 'MAX'}
                              </div>
                            </button>
                            <button
                              type="button"
                              disabled={!canPf}
                              onClick={onUpgradePremiumFish}
                              className={`p-2 rounded-2xl border-2 text-left ${
                                canPf ? 'bg-[#EFF6FF] border-[#0284C7]' : 'bg-[#F3F4F6] border-[#D1D5DB] opacity-80'
                              }`}
                            >
                              <div className="text-[10.5px] font-black text-[#0C4A6E]">{L.premiumFishTitle} (Lv.{pfLv}/10)</div>
                              <div className="text-[9.5px] text-[#0369A1]">
                                +{Math.round(((otBuffs.premiumFishMult || 1) - 1) * 100)}% {L.premiumFishDesc}
                              </div>
                              <div className="text-[10.5px] font-black text-[#0284C7] mt-1">
                                {pfCost > 0 ? formatCash(pfCost) : 'MAX'}
                              </div>
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Khu 4 (loc_0): Xưởng Sơ Chế & Kho Lạnh Lớn (2 Xe Nâng 2D) */}
                  {isOldTown && (() => {
                    const pLv = otZones.processingPlant?.level || 0;
                    const pCost = getOldTownZoneCost('processingPlant', pLv);
                    const canP = pCost > 0 && cash >= pCost;
                    return (
                      <div className="p-2.5 rounded-2xl bg-[#FFF7ED] border-2 border-[#EA580C] space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-black text-[#9A3412]">
                              {L.plantTitle} {pLv > 0 ? `(Lv.${pLv}/20)` : '(Chưa mở)'}
                            </div>
                            <div className="text-[10px] text-[#7A5C43]">
                              +{otBuffs.extraStorageCap} sức chứa Kho • -{Math.round((1 - (otBuffs.cookTimeMult || 1)) * 100)}% thời gian nấu • +{Math.round(((otBuffs.farmSpeedMult || 1) - 1) * 100)}% tốc vườn
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canP}
                            onClick={() => onUpgradeOldTownZone && onUpgradeOldTownZone('processingPlant')}
                            className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                              canP
                                ? 'bg-[#EA580C] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                            }`}
                          >
                            {pCost > 0 ? (pLv > 0 ? formatCash(pCost) : `Mở ${formatCash(pCost)}`) : 'MAX'}
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Tồn kho 4 nguyên liệu trong Kho Lạnh */}
                  {(() => {
                    const stLv = state.coldStorage?.storageLv || 1;
                    const rb = getResearchBuffs(state?.research);
                    const cap = Math.round(getColdStorageCap(stLv) * rb.farmYieldMult) + (isOldTown ? otBuffs.extraStorageCap : 0);
                    const cost = getColdStorageCost(stLv);
                    const can = cost > 0 && cash >= cost;
                    return (
                      <div className="p-2.5 rounded-2xl bg-[#E0F2FE] border-2 border-[#4A3525] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-black">{L.storageTitle} (Lv.{stLv}/20)</div>
                            <div className="text-[10px] text-[#0369A1] font-bold">
                              Sức chứa mỗi loại: {cap} đơn vị
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!can}
                            onClick={onUpgradeColdStorage}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                              can
                                ? 'bg-[#0284C7] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                            }`}
                          >
                            {cost > 0 ? formatCash(cost) : 'MAX'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          {country.ingredients.map((ing) => {
                            const qty = state.coldStorage?.stock?.[ing.id] ?? 0;
                            const pct = Math.min(100, Math.round((qty / cap) * 100));
                            const low = qty <= 3;
                            return (
                              <div key={ing.id} className="p-1.5 rounded-xl bg-white border border-[#4A3525]/20">
                                <div className="flex items-center justify-between text-[10px] font-black">
                                  <span className="flex items-center gap-1">
                                    <IngredientSvg ingredientId={ing.id} size={14} />
                                    {ing.short}
                                  </span>
                                  <span className={low ? 'text-[#DC2626]' : 'text-[#4A3525]'}>
                                    {qty}/{cap}
                                  </span>
                                </div>
                                <div className="mt-1 h-1.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                                  <div
                                    className={`h-full ${low ? 'bg-[#EF4444]' : 'bg-[#22C55E]'}`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Đội Nông Dân / Ngư Dân */}
                  {[
                    {
                      title: `Tuyển Nông Dân (${state.farm?.farmers?.count || 1}/5)`,
                      desc: 'Tự động gặt lúa, nhổ rau, vớt cá gánh gùi về Kho Lạnh.',
                      cost: getHireFarmerCost(state.farm?.farmers?.count || 1),
                      action: onHireFarmer
                    },
                    {
                      title: `Tốc Độ Nông Dân (Lv.${state.farm?.farmers?.speedLv || 1}/15)`,
                      desc: 'Chạy nhanh hơn giữa 4 khu nông trại và Kho Lạnh.',
                      cost: getFarmerSpeedCost(state.farm?.farmers?.speedLv || 1),
                      action: onUpgradeFarmerSpeed
                    },
                    {
                      title: `Sức Vác Gùi (Lv.${state.farm?.farmers?.carryLv || 1}/15)`,
                      desc: `Mang tối đa ${getFarmerCarryCap(state.farm?.farmers?.carryLv || 1)} nguyên liệu mỗi chuyến.`,
                      cost: getFarmerCarryCost(state.farm?.farmers?.carryLv || 1),
                      action: onUpgradeFarmerCarry
                    }
                  ].map((item) => {
                    const can = item.cost > 0 && cash >= item.cost;
                    return (
                      <div
                        key={item.title}
                        className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-black">{item.title}</div>
                          <div className="text-[10px] text-[#7A5C43]">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          disabled={!can}
                          onClick={item.action}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                            can
                              ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                              : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                          }`}
                        >
                          {item.cost > 0 ? formatCash(item.cost) : 'MAX'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activePanel === 'staff' && (
            <div className="space-y-2.5">
              <div className={`grid ${isOldTown ? 'grid-cols-3' : 'grid-cols-2'} gap-1 p-1 rounded-2xl bg-[#F3E5D8] border border-[#4A3525]/20`}>
                <button
                  type="button"
                  onClick={() => setStaffTab('workers')}
                  className={`py-1.5 rounded-xl text-[11px] font-black ${
                    effectiveStaffTab === 'workers' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                  }`}
                >
                  Nhân Viên
                </button>
                {isOldTown && (
                  <button
                    type="button"
                    onClick={() => setStaffTab('training')}
                    className={`py-1.5 rounded-xl text-[11px] font-black ${
                      effectiveStaffTab === 'training' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                    }`}
                  >
                    {L.loungeTab}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStaffTab('managers')}
                  className={`py-1.5 rounded-xl text-[11px] font-black ${
                    effectiveStaffTab === 'managers' ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                  }`}
                >
                  Quản Lý (3)
                </button>
              </div>

              {effectiveStaffTab === 'workers' && (
                <div className="space-y-2">
                  {[
                    {
                      title: `Tuyển Bồi Bàn (${state.staff.waiters}/8)`,
                      desc: 'Ghi đơn, bưng khay Sushi và dọn chồng đĩa bẩn nhanh hơn.',
                      cost: getHireWaiterCost(state.staff.waiters),
                      action: onHireWaiter
                    },
                    {
                      title: `Tuyển Đầu Bếp Sushi (${state.staff.chefs}/6)`,
                      desc: 'Tăng số đầu bếp thái & cuốn sushi song song tại quầy Bếp.',
                      cost: getHireChefCost(state.staff.chefs),
                      action: onHireChef
                    },
                    {
                      title: `Tốc Độ Chạy Bồi Bàn (Lv.${state.staff.waiterSpeedLv}/20)`,
                      desc: 'Bồi bàn di chuyển nhanh hơn giữa các bàn và Cửa Ra Đồ.',
                      cost: getWaiterSpeedCost(state.staff.waiterSpeedLv),
                      action: onUpgradeWaiterSpeed
                    },
                    {
                      title: `Tốc Độ Dọn Đĩa Bẩn (Lv.${state.staff.waiterCleanLv}/15)`,
                      desc: `Thời gian dọn bàn hiện tại: ${getWaiterCleanDurationSec(state.staff.waiterCleanLv)}s.`,
                      cost: getWaiterCleanCost(state.staff.waiterCleanLv),
                      action: onUpgradeWaiterClean
                    },
                    {
                      title: `Mở Ô Bãi Đỗ Xe (${state.parking.slots}/16 ô)`,
                      desc: 'Thêm chỗ đỗ cho xe Kei-car chở khách tới quán.',
                      cost: getParkingSlotCost(state.parking.slots),
                      action: onUnlockParkingSlot
                    },
                    {
                      title: `Tần Suất Xe Đến (Lv.${state.parking.rateLevel}/15)`,
                      desc: 'Xe khách và khách dạo phố tới quán liên tục hơn.',
                      cost: getParkingRateCost(state.parking.rateLevel),
                      action: onUpgradeParkingRate
                    }
                  ].map((item) => {
                    const can = item.cost > 0 && cash >= item.cost;
                    return (
                      <div
                        key={item.title}
                        className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-black">{item.title}</div>
                          <div className="text-[10px] text-[#7A5C43] leading-snug">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          disabled={!can}
                          onClick={item.action}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                            can
                              ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                              : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                          }`}
                        >
                          {item.cost > 0 ? formatCash(item.cost) : 'MAX'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {isOldTown && effectiveStaffTab === 'training' && (() => {
                const lv = otZones.staffLounge?.level || 0;
                const cost = getOldTownZoneCost('staffLounge', lv);
                const can = cost > 0 && cash >= cost;
                const unlocked = lv > 0;
                return (
                  <div className="space-y-2.5">
                    <div className="p-3 rounded-2xl bg-[#EEF2FF] border-2 border-[#4F46E5] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#312E81]">
                            {L.loungeTitle} {unlocked ? `(Lv.${lv}/20)` : '(Chưa mở)'}
                          </div>
                          <div className="text-[10px] text-[#4338CA] leading-snug mt-0.5">
                            {L.loungeDesc}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!can}
                          onClick={() => onUpgradeOldTownZone && onUpgradeOldTownZone('staffLounge')}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black border-2 ${
                            can
                              ? 'bg-[#4F46E5] text-white border-[#312E81] shadow-[0_2px_0_#312E81]'
                              : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                          }`}
                        >
                          {cost > 0 ? (unlocked ? `Nâng ${formatCash(cost)}` : `Mở ${formatCash(cost)}`) : 'MAX'}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 pt-1 text-center">
                        <div className="p-2 rounded-xl bg-white border border-[#4F46E5]/25">
                          <div className="text-[9.5px] font-bold text-[#6B4F3B]">Tốc Độ Toàn Nhân Sự</div>
                          <div className="text-xs font-black text-[#4F46E5]">+{Math.round(((otBuffs.staffTrainSpeedMult || 1) - 1) * 100)}%</div>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-[#4F46E5]/25">
                          <div className="text-[9.5px] font-bold text-[#6B4F3B]">Món ★ Tuyệt Hảo (x1.6)</div>
                          <div className="text-xs font-black text-[#D97706]">{Math.round((otBuffs.perfectDishChance || 0) * 100)}%</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {effectiveStaffTab === 'managers' && (
                <div className="space-y-2.5">
                  {country.managers.map((m) => {
                    const lv = state.managers?.[m.id]?.level || 0;
                    const hired = lv > 0;
                    const upgCost = getManagerUpgradeCost(m.id, lv);
                    const upgGems = getManagerUpgradeGemCost(lv);
                    const canUpgMgr = upgCost > 0 && cash >= upgCost && gems >= upgGems;
                    const skillActive = (simRef?.current?.skillTimers?.[m.id] || 0) > 0;
                    const cd = Math.ceil(simRef?.current?.skillCooldowns?.[m.id] || 0);
                    return (
                      <div key={m.id} className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <ManagerAvatarSvg mgrId={m.id} size={36} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-black truncate">{m.name}</span>
                                {hired && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-[#FEF3C7] text-[9px] font-black text-[#92400E]">
                                    Lv.{lv}/10
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#7A5C43]">
                                {m.passiveDesc(Math.max(1, lv))}
                              </div>
                            </div>
                          </div>

                          {!hired ? (
                            <div className="flex flex-col gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={cash < m.hireCash}
                                onClick={() => onHireManager(m.id, 'cash')}
                                className={`px-2.5 py-1 rounded-xl text-[10px] font-black border-2 ${
                                  cash >= m.hireCash
                                    ? 'bg-[#F59E0B] text-white border-[#4A3525]'
                                    : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                                }`}
                              >
                                Thuê {formatCash(m.hireCash)}
                              </button>
                              <button
                                type="button"
                                disabled={gems < m.hireGems}
                                onClick={() => onHireManager(m.id, 'gems')}
                                className={`px-2.5 py-1 rounded-xl text-[10px] font-black border-2 flex items-center justify-center gap-1 ${
                                  gems >= m.hireGems
                                    ? 'bg-[#0284C7] text-white border-[#4A3525]'
                                    : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                                }`}
                              >
                                <GemSvg size={11} />
                                <span>{m.hireGems}</span>
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!canUpgMgr}
                              onClick={() => onUpgradeManager(m.id)}
                              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 flex items-center gap-1 ${
                                canUpgMgr
                                  ? 'bg-[#22C55E] text-white border-[#4A3525]'
                                  : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                              }`}
                            >
                              {upgCost ? (
                                <>
                                  <span>Nâng {formatCash(upgCost)}</span>
                                  {upgGems > 0 && (
                                    <span className="inline-flex items-center gap-0.5 text-[#BAE6FD]">
                                      +<GemSvg size={10} />
                                      {upgGems}
                                    </span>
                                  )}
                                </>
                              ) : (
                                'MAX'
                              )}
                            </button>
                          )}
                        </div>

                        <div className="p-2 rounded-xl bg-[#FFF8EE] border border-[#4A3525]/15 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[10px] font-black text-[#B45309]">Kỹ năng: {m.skillName}</div>
                            <div className="text-[9.5px] text-[#7A5C43] leading-snug">{m.skillDesc}</div>
                          </div>
                          {hired && (
                            <button
                              type="button"
                              disabled={skillActive || cd > 0}
                              onClick={() => onActivateManagerSkill(m.id)}
                              className={`shrink-0 px-2.5 py-1 rounded-xl text-[10px] font-black border-2 ${
                                skillActive
                                  ? 'bg-[#FACC15] text-[#4A3525] border-[#4A3525]'
                                  : cd > 0
                                  ? 'bg-[#E5E7EB] text-[#6B7280] border-[#D1D5DB]'
                                  : 'bg-[#EF4444] text-white border-[#4A3525]'
                              }`}
                            >
                              {skillActive ? 'Đang Bật' : cd > 0 ? `${cd}s` : 'Kích Hoạt!'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activePanel === 'business' && (
            <div className="space-y-2.5">
              {/* 4 Tab Con Gọn: Giao Hàng | Marketing | Nghiên Cứu | Thống Kê */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#F3E5D8] border border-[#4A3525]/20">
                {[
                  { id: 'delivery', label: 'Giao Hàng' },
                  { id: 'marketing', label: 'Marketing' },
                  { id: 'research', label: 'Nghiên Cứu' },
                  { id: 'stats', label: 'Thống Kê' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setBizTab(t.id)}
                    className={`py-1.5 px-0.5 rounded-xl text-[10.5px] font-black whitespace-nowrap ${
                      bizTab === t.id ? 'bg-[#4A3525] text-[#FFF9F2]' : 'text-[#6B4F3B]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {bizTab === 'delivery' && (
                <div className="space-y-2.5">
                  {!state.takeaway?.unlocked ? (
                    <div className="p-3.5 rounded-2xl bg-[#FEE2E2] border-2 border-[#4A3525] text-center space-y-2">
                      <div className="text-sm font-black text-[#B91C1C]">{L.takeawayTitle}</div>
                      <p className="text-[11px] text-[#4A3525]">
                        {L.takeawayDesc}
                      </p>
                      <button
                        type="button"
                        disabled={cash < TAKEAWAY_AREA.unlockCost}
                        onClick={onUnlockTakeaway}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 ${
                          cash >= TAKEAWAY_AREA.unlockCost
                            ? 'bg-[#EF4444] text-white border-[#4A3525] shadow-[0_3px_0_#4A3525]'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                        }`}
                      >
                        {L.takeawayBtn} ({formatCash(TAKEAWAY_AREA.unlockCost)})
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* 3 Đơn Hàng Giao Đi Đặc Biệt */}
                      <div className="space-y-1.5">
                        <div className="text-xs font-black">3 Đơn Hàng Giao Đi Đặc Biệt</div>
                        {(simRef?.current?.deliveryOrders || []).map((ord) => {
                          const stock = state.coldStorage?.stock || {};
                          const hasAll = Object.entries(ord.req || {}).every(
                            ([k, v]) => (stock[k] ?? 0) >= v
                          );
                          const hasFreeScooter = (simRef?.current?.scooters || []).some(
                            (s) => s.active && s.state === 'parked'
                          );
                          const estReward = Math.round(
                            ord.baseCash * getDeliveryRewardMult(state.delivery?.speedLv || 1)
                          );
                          const canSend = ord.status === 'ready' && hasAll && hasFreeScooter;

                          return (
                            <div
                              key={ord.id}
                              className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-black truncate">{ord.title}</div>
                                <div className="text-[10px] text-[#7A5C43]">{ord.summary}</div>
                                <div className="flex items-center gap-1.5 flex-wrap mt-1">
                                  {Object.entries(ord.req || {}).map(([k, v]) => {
                                    const ok = (stock[k] ?? 0) >= v;
                                    return (
                                      <span
                                        key={k}
                                        className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-black ${
                                          ok ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#DC2626]'
                                        }`}
                                      >
                                        {v} {getIngredientById(k).short}
                                      </span>
                                    );
                                  })}
                                  <span className="text-[10px] font-black text-[#D97706]">
                                    +{formatCash(estReward)}
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={!canSend}
                                onClick={() => onDispatchOrder(ord.id)}
                                className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 ${
                                  ord.status === 'delivering'
                                    ? 'bg-[#38BDF8] text-white border-[#4A3525]'
                                    : ord.status === 'cooldown'
                                    ? 'bg-[#E5E7EB] text-[#6B7280] border-[#D1D5DB]'
                                    : canSend
                                    ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                    : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                                }`}
                              >
                                {ord.status === 'delivering'
                                  ? `Đang giao ${Math.ceil(ord.timer)}s`
                                  : ord.status === 'cooldown'
                                  ? `Đơn mới ${Math.ceil(ord.timer)}s`
                                  : 'Nhận & Giao'}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* 4 Nâng cấp Quầy Mang Đi & Đội Xe Tay Ga */}
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        {[
                          {
                            title: `Đóng Gói Lv.${state.takeaway.speedLv}/20`,
                            sub: `${getTakeawayPackSec(state.takeaway.speedLv)}s/túi`,
                            cost: getTakeawaySpeedCost(state.takeaway.speedLv),
                            action: onUpgradeTakeawaySpeed
                          },
                          {
                            title: `Xe Tay Ga (${state.delivery.scooters}/8)`,
                            sub: 'Giao tối đa 8 đơn cùng lúc',
                            cost: getScooterBuyCost(state.delivery.scooters, 8),
                            action: onBuyScooter
                          },
                          {
                            title: `Tốc & Giá Giao Lv.${state.delivery.speedLv}`,
                            sub: `Thưởng x${getDeliveryRewardMult(state.delivery.speedLv)}`,
                            cost: getDeliveryUpgradeCost(state.delivery.speedLv),
                            action: onUpgradeDeliverySpeed
                          },
                          {
                            title: `Hàng Mang Đi (${state.takeaway.queueCap}/8)`,
                            sub: 'Thêm khách chờ vỉa hè',
                            cost: getTakeawayQueueCost(state.takeaway.queueCap),
                            action: onUpgradeTakeawayQueue
                          }
                        ].map((u) => {
                          const can = u.cost > 0 && cash >= u.cost;
                          return (
                            <button
                              key={u.title}
                              type="button"
                              disabled={!can}
                              onClick={u.action}
                              className={`p-2 rounded-xl border-2 text-left ${
                                can ? 'bg-white border-[#4A3525]' : 'bg-[#F3F4F6] border-[#D1D5DB] opacity-75'
                              }`}
                            >
                              <div className="text-[10px] font-black">{u.title}</div>
                              <div className="text-[9.5px] text-[#7A5C43]">{u.sub}</div>
                              <div className="text-[10.5px] font-black text-[#15803D] mt-0.5">
                                {u.cost > 0 ? formatCash(u.cost) : 'MAX'}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {bizTab === 'marketing' && (
                <div className="space-y-2">
                  {/* Khu 1 (loc_0): Chợ Phố Cổ & Đồ Lưu Niệm (4 Quầy Yatai) */}
                  {isOldTown && (() => {
                    const mLv = otZones.souvenirMarket?.level || 0;
                    const mCost = getOldTownZoneCost('souvenirMarket', mLv);
                    const canM = mCost > 0 && cash >= mCost;
                    return (
                      <div className="p-2.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#D97706] space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-black text-[#92400E]">
                              {L.marketTitle} {mLv > 0 ? `(Lv.${mLv}/20)` : '(Chưa mở)'}
                            </div>
                            <div className="text-[10px] text-[#78350F]">
                              +{Math.round((otBuffs.marketTrafficMult - 1) * 100)}% khách vào quán • +{formatCash(otBuffs.marketPassivePerMin)}/phút
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canM}
                            onClick={() => onUpgradeOldTownZone && onUpgradeOldTownZone('souvenirMarket')}
                            className={`shrink-0 px-3 py-1.5 rounded-xl text-[10.5px] font-black border-2 ${
                              canM
                                ? 'bg-[#D97706] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525]'
                                : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                            }`}
                          >
                            {mCost > 0 ? (mLv > 0 ? formatCash(mCost) : `Mở ${formatCash(mCost)}`) : 'MAX'}
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {country.marketingCampaigns.map((camp) => {
                    const lv = state.marketing?.levels?.[camp.id] || 0;
                    const upgCost = getMarketingUpgradeCost(camp.id, lv);
                    const boostRem = Math.max(
                      0,
                      Math.ceil(((state.marketing?.boostEndsAt?.[camp.id] || 0) - Date.now()) / 1000)
                    );
                    return (
                      <div key={camp.id} className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-black">
                              {camp.name} <span className="text-[#D97706]">Lv.{lv}/10</span>
                            </div>
                            <div className="text-[10px] text-[#7A5C43]">{camp.desc}</div>
                          </div>
                          <button
                            type="button"
                            disabled={!upgCost || cash < upgCost}
                            onClick={() => onUpgradeMarketing(camp.id)}
                            className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 ${
                              upgCost && cash >= upgCost
                                ? 'bg-[#22C55E] text-white border-[#4A3525]'
                                : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                            }`}
                          >
                            {upgCost ? formatCash(upgCost) : 'MAX'}
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={boostRem > 0 || cash < camp.boostCost}
                          onClick={() => onBoostMarketing(camp.id)}
                          className={`w-full py-1.5 rounded-xl text-[10px] font-black border-2 ${
                            boostRem > 0
                              ? 'bg-[#FEF08A] text-[#92400E] border-[#CA8A04]'
                              : cash >= camp.boostCost
                              ? 'bg-[#6366F1] text-white border-[#4A3525]'
                              : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                          }`}
                        >
                          {boostRem > 0
                            ? `Đang Tăng Tốc Chiến Dịch (${boostRem}s)`
                            : `Chạy Boost 3 Phút (${formatCash(camp.boostCost)})`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {bizTab === 'research' && (
                <div className="space-y-3">
                  <div className="p-2.5 rounded-2xl bg-[#FEF3C7]/75 border-2 border-[#D97706]/40 text-[10.5px] font-bold text-[#7C5138]">
                    Cây Nghiên Cứu Vĩnh Viễn áp dụng chung cho <b className="text-[#4A3525]">toàn bộ 5 Nhà Hàng Nhật Bản</b>! (Từ Lv.6 trở lên kết hợp Tiền + Kim Cương 💎).
                  </div>
                  {RESEARCH_BRANCHES.map((branch) => {
                    const items = SUSHI_RESEARCH_ITEMS.filter((it) => it.branch === branch.id);
                    return (
                      <div
                        key={branch.id}
                        className="rounded-2xl border-2 overflow-hidden bg-white"
                        style={{ borderColor: branch.border }}
                      >
                        <div
                          className="px-3 py-1.5 text-[11px] font-black flex items-center justify-between"
                          style={{ backgroundColor: branch.bg, color: branch.text }}
                        >
                          <span>{branch.name}</span>
                          <span className="text-[9.5px] opacity-85">
                            {items.reduce((s, it) => s + (state.research?.[it.id] || 0), 0)}/30 Lv
                          </span>
                        </div>
                        <div className="p-2 space-y-2">
                          {items.map((item, idx) => {
                            const lv = state.research?.[item.id] || 0;
                            const isMax = lv >= 10;
                            const cost = getResearchUpgradeCost(item.id, lv);
                            const canAfford = !isMax && cash >= cost.cash && gems >= cost.gems;
                            return (
                              <div key={item.id} className="relative">
                                {idx > 0 && (
                                  <div
                                    className="w-0.5 h-2.5 mx-auto -mt-2 mb-0.5 rounded-full"
                                    style={{ backgroundColor: branch.border, opacity: 0.45 }}
                                  />
                                )}
                                <div className="p-2 rounded-xl bg-[#FFFDF9] border border-[#4A3525]/15 flex items-center justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[11.5px] font-black text-[#4A3525] truncate">
                                        {item.name}
                                      </span>
                                      <span
                                        className="px-1.5 py-0.5 rounded-md text-[9px] font-black shrink-0"
                                        style={{ backgroundColor: branch.bg, color: branch.text }}
                                      >
                                        Lv.{lv}/10
                                      </span>
                                    </div>
                                    <div className="text-[10px] font-bold text-[#7A5C43] leading-snug mt-0.5">
                                      {item.desc(lv)}
                                    </div>
                                    <div className="mt-1 h-1.5 rounded-full bg-[#E5D5C5] overflow-hidden">
                                      <div
                                        className="h-full rounded-full transition-all"
                                        style={{ width: `${lv * 10}%`, backgroundColor: branch.border }}
                                      />
                                    </div>
                                  </div>

                                  {item.id === 'offline_cap' && !state.offlineUnlocked ? (
                                    <button
                                      type="button"
                                      onClick={() => setBizTab('stats')}
                                      className="shrink-0 px-2 py-1.5 rounded-xl text-[9.5px] font-black border-2 bg-[#FFEDD5] text-[#C2410C] border-[#EA580C]/60 active:scale-95 text-center leading-tight max-w-[96px]"
                                    >
                                      Cần mở Offline (30 💎)
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={!canAfford}
                                      onClick={() => onUpgradeResearch?.(item.id)}
                                      className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-black border-2 flex flex-col items-center justify-center min-w-[68px] ${
                                        isMax
                                          ? 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]'
                                          : canAfford
                                          ? 'bg-[#22C55E] text-white border-[#4A3525] shadow-[0_2px_0_#4A3525] active:translate-y-0.5'
                                          : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB]'
                                      }`}
                                    >
                                      {isMax ? (
                                        <span>MAX</span>
                                      ) : (
                                        <>
                                          <span>{formatCash(cost.cash)}</span>
                                          {cost.gems > 0 && (
                                            <span className="flex items-center gap-0.5 text-[9px] text-[#E0F2FE]">
                                              <GemSvg size={9} />
                                              <span>{cost.gems}</span>
                                            </span>
                                          )}
                                        </>
                                      )}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {bizTab === 'stats' && (() => {
                const emp = estimateEmpireIncome(state);
                const rb = getResearchBuffs(state.research);
                const starsNow = getReputationStars(state);
                const offSt = getOfflineUnlockStatus(state, starsNow);
                return (
                <div className="space-y-2.5">
                  {curLocIdx === 0 && isKyotoAllWingsUnlocked(state.wings) && (
                    <div className="px-3 py-2 rounded-2xl bg-[#FEF3C7] border-2 border-[#D97706] text-center text-xs font-black text-[#92400E]">
                      👑 Đại Phố Cổ Kyoto: 4/4 Cánh Hoàn Chỉnh
                    </div>
                  )}
                  {/* THẺ CHẾ ĐỘ TỰ VẬN HÀNH NGOẠI TUYẾN (MỞ KHÓA BẰNG 30 KIM CƯƠNG 💎) */}
                  {state.offlineUnlocked ? (
                    <div className="p-2.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#16A34A] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-black text-[#14532D]">
                          ✓ Tự Vận Hành Ngoại Tuyến: ĐÃ BẬT
                        </div>
                        <div className="text-[10.5px] font-bold text-[#15803D]">
                          Tối đa <b>{rb.offlineHoursCap} giờ</b> • Tính cả 60% chi nhánh nền
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBizTab('research')}
                        className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white text-[#15803D] border-2 border-[#16A34A] text-[10px] font-black active:scale-95"
                      >
                        Nâng Thời Gian →
                      </button>
                    </div>
                  ) : (
                    <div className="p-3 rounded-2xl bg-[#FFFDF9] border-2 border-[#4A3525] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" aria-hidden="true">
                            <circle cx="14" cy="14" r="11" fill="#E0F2FE" stroke="#4A3525" strokeWidth="2" />
                            <path d="M14 8v6l4 2.5" fill="none" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            <rect x="17" y="16" width="9" height="8" rx="2" fill="#F59E0B" stroke="#4A3525" strokeWidth="1.6" />
                            <path d="M19.5 16v-2a2 2 0 0 1 4 0v2" fill="none" stroke="#4A3525" strokeWidth="1.6" />
                          </svg>
                          <div className="text-xs font-black text-[#4A3525] truncate">
                            Tự Vận Hành Ngoại Tuyến
                          </div>
                        </div>
                        <span className="shrink-0 px-2 py-0.5 rounded-lg bg-[#E5E7EB] text-[#4B5563] text-[9.5px] font-black">
                          ĐANG KHÓA
                        </span>
                      </div>
                      <p className="text-[10.5px] font-bold text-[#7A5C43] leading-snug">
                        Quán chỉ tiếp tục kiếm tiền khi tắt game sau khi bạn đáp ứng đủ điều kiện và mở khóa vĩnh viễn (mặc định 2 giờ, nâng tối đa 12 giờ).
                      </p>
                      <div className="space-y-1 p-2 rounded-xl bg-[#FFF7ED] border border-[#4A3525]/15 text-[10.5px] font-extrabold">
                        <div className={`flex items-center justify-between ${offSt.cond1 ? 'text-[#15803D]' : 'text-[#7A5C43]'}`}>
                          <span>{offSt.cond1 ? '✓' : '○'} Mở rộng nhà hàng đạt Cấp 2+</span>
                          <span>Cấp {offSt.maxExpLv}/2</span>
                        </div>
                        <div className={`flex items-center justify-between ${offSt.cond2 ? 'text-[#15803D]' : 'text-[#7A5C43]'}`}>
                          <span>{offSt.cond2 ? '✓' : '○'} Thuê ít nhất 1 Quản Lý Khu Vực</span>
                          <span>{offSt.totalManagers}/1</span>
                        </div>
                        <div className={`flex items-center justify-between ${offSt.cond3 ? 'text-[#15803D]' : 'text-[#7A5C43]'}`}>
                          <span>{offSt.cond3 ? '✓' : '○'} Đạt 15★ Danh Tiếng & Kho Lạnh Lv.2+</span>
                          <span>★{offSt.stars}/15 • Lv.{offSt.maxStorageLv}/2</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!offSt.canUnlock}
                        onClick={onUnlockOffline}
                        className={`w-full py-2.5 rounded-xl text-xs font-black border-2 flex items-center justify-center gap-1.5 transition ${
                          offSt.canUnlock
                            ? 'bg-[#22C55E] text-white border-[#14532D] shadow-[0_2px_0_#14532D] active:translate-y-0.5'
                            : offSt.allMet
                            ? 'bg-[#E0F2FE] text-[#0369A1] border-[#0284C7]/50 cursor-not-allowed'
                            : 'bg-[#E5E7EB] text-[#9CA3AF] border-[#D1D5DB] cursor-not-allowed'
                        }`}
                      >
                        {!offSt.allMet ? (
                          <span>Chưa đủ điều kiện mở khóa</span>
                        ) : offSt.missingGems > 0 ? (
                          <>
                            <span>Mở Khóa • {offSt.gemCost}</span>
                            <GemSvg size={13} />
                            <span>(Thiếu {offSt.missingGems})</span>
                          </>
                        ) : (
                          <>
                            <span>Mở Khóa Ngoại Tuyến • {offSt.gemCost}</span>
                            <GemSvg size={13} />
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 rounded-2xl bg-[#FEF3C7] border-2 border-[#4A3525]">
                      <div className="text-[10px] font-bold text-[#92400E]">Tổng Đế Chế / phút</div>
                      <div className="text-base font-black text-[#4A3525]">
                        +{formatCash(emp.totalPerMin)}/p
                      </div>
                      {emp.bgPerMin > 0 && (
                        <div className="text-[9.5px] font-bold text-[#0369A1]">
                          (Nền 60%: +{formatCash(emp.bgPerMin)}/p)
                        </div>
                      )}
                    </div>
                    <div className="p-3 rounded-2xl bg-[#DCFCE7] border-2 border-[#4A3525]">
                      <div className="text-[10px] font-bold text-[#15803D]">Sao Danh Tiếng</div>
                      <div className="text-base font-black text-[#4A3525]">
                        ★ {getReputationStars(state)}
                      </div>
                      <div className="text-[9.5px] font-bold text-[#15803D]">
                        {(state.unlockedLocations || [0]).length}/5 Nhà Hàng
                      </div>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25">
                      <div className="text-[10px] font-bold text-[#7A5C43]">Đĩa phục vụ / Mang đi</div>
                      <div className="text-sm font-black">
                        {(state.dishesServed || 0).toLocaleString()} / {state.stats?.takeawayServed || 0}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white border-2 border-[#4A3525]/25">
                      <div className="text-[10px] font-bold text-[#7A5C43]">Đơn giao / 5★ Phê Bình</div>
                      <div className="text-sm font-black">
                        {state.stats?.deliveriesCompleted || 0} đơn • {state.stats?.criticFiveStars || 0} lần 5★
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white border-2 border-[#4A3525]/20 text-[11px] text-[#7A5C43] leading-relaxed">
                    <b>Tổng doanh thu tích lũy:</b> {formatCash(state.totalEarned || 0)} • Nhiệm vụ đã xong: <b>{state.missions?.completedCount || 0}</b>.{' '}
                    {state.offlineUnlocked
                      ? `Chế độ Tự Vận Hành Ngoại Tuyến đang bật (tối đa ${rb.offlineHoursCap} giờ)!`
                      : 'Chế độ Tự Vận Hành Ngoại Tuyến đang khóa — quán sẽ tạm nghỉ khi bạn thoát game.'}
                  </div>
                  {onRequestResetSushi && (
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={onRequestResetSushi}
                        className="px-3 py-1.5 rounded-xl bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] border-[1.5px] border-[#DC2626]/50 text-[10.5px] font-black active:scale-95"
                      >
                        Reset Dữ Liệu Tiệm Sushi
                      </button>
                    </div>
                  )}
                </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
