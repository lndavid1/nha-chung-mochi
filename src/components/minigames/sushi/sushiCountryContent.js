// Tầng trung gian Đa Quốc Gia: trả về toàn bộ thực đơn, nguyên liệu, khu vườn, quản lý, marketing, nhiệm vụ & nhãn theo locIdx
import { SUSHI_DISHES, SUSHI_DISH_GROUPS } from './sushiConfig';
import { SUSHI_INGREDIENTS, FARM_PLOTS } from './sushiFarmConfig';
import { SUSHI_MANAGERS, MARKETING_CAMPAIGNS, SUSHI_MISSIONS } from './sushiBusinessConfig';
import {
  ITALY_INGREDIENTS,
  ITALY_FARM_PLOTS,
  ITALY_DISHES,
  ITALY_DISH_GROUPS,
  ITALY_MANAGERS,
  ITALY_MARKETING_CAMPAIGNS,
  ITALY_DELIVERY_TEMPLATES,
  ITALY_MISSIONS,
  ITALY_PREMIUM_DISH_IDS,
  JAPAN_LABELS,
  ITALY_LABELS
} from './sushiItalyConfig';

const JAPAN_PREMIUM_DISH_IDS = new Set(['sashimi_shrimp', 'nigiri_otoro', 'temaki_ikura', 'unagi_don']);

export function getCountryContent(locIdx = 0) {
  if (Number(locIdx) === 1) {
    return {
      locIdx: 1,
      isItaly: true,
      hasEightZones: true,
      ingredients: ITALY_INGREDIENTS,
      farmPlots: ITALY_FARM_PLOTS,
      dishes: ITALY_DISHES,
      dishGroups: ITALY_DISH_GROUPS,
      managers: ITALY_MANAGERS,
      marketingCampaigns: ITALY_MARKETING_CAMPAIGNS,
      missions: ITALY_MISSIONS,
      deliveryTemplates: ITALY_DELIVERY_TEMPLATES,
      premiumDishIds: ITALY_PREMIUM_DISH_IDS,
      labels: ITALY_LABELS
    };
  }
  return {
    locIdx: 0,
    isItaly: false,
    hasEightZones: Number(locIdx) === 0,
    ingredients: SUSHI_INGREDIENTS,
    farmPlots: FARM_PLOTS,
    dishes: SUSHI_DISHES,
    dishGroups: SUSHI_DISH_GROUPS,
    managers: SUSHI_MANAGERS,
    marketingCampaigns: MARKETING_CAMPAIGNS,
    missions: SUSHI_MISSIONS,
    deliveryTemplates: null,
    premiumDishIds: JAPAN_PREMIUM_DISH_IDS,
    labels: JAPAN_LABELS
  };
}
