import type { BuyInputs, RentInputs } from "../contexts/AppContext";

export interface CityDefault {
  id: string;
  name: string;
  nameEn: string;
  summary?: string;
  summaryEn?: string;
  data: Partial<BuyInputs & RentInputs>;
  children?: CityDefault[];
}

export const DEFAULT_CITY_ID = "chengdu-all";

/**
 * Shared China residential transaction & holding defaults (~100㎡ typical home, 2025-2026)
 */
const CHINA_BASE_DEFAULTS: Partial<BuyInputs & RentInputs> = {
  propertyTaxRateAnnual: 0,
  insuranceAndMaintenanceRateAnnual: 0.3,
  closingCostsPercentageBuy: 2.5,
  sellingCostsPercentageSell: 1.5,
  mortgageInterestDeduction: false,
  propertySaleTaxMode: "exempt",
  longTermCapitalGainsTaxRateProperty: 0,
  taxFreeCapitalGainAmount: 0,
  sameAsHomeAppreciation: false,
};

export const cityDefaults: CityDefault[] = [
  {
    id: "chengdu",
    name: "成都（全市及主城区）",
    nameEn: "Chengdu (Citywide & Districts)",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 1800000,
      downPaymentPercentage: 20,
      mortgageInterestRateAnnual: 3.1,
      currentMonthlyRentAmount: 3600,
      homeAppreciationCagr: 1.5,
      rentGrowthRateAnnual: 1.5,
      hoaFeeAnnual: 3600,
    },
    children: [
      {
        id: "chengdu-all",
        name: "成都 · 全市均值",
        nameEn: "Chengdu · Citywide Avg",
        summary: "均价约1.8万/㎡ · 月租36元/㎡",
        summaryEn: "~¥18k/㎡ · Rent ¥36/㎡",
        data: {
          ...CHINA_BASE_DEFAULTS,
          propertyPrice: 1800000,
          downPaymentPercentage: 20,
          mortgageInterestRateAnnual: 3.1,
          currentMonthlyRentAmount: 3600,
          homeAppreciationCagr: 1.5,
          rentGrowthRateAnnual: 1.5,
          hoaFeeAnnual: 3600,
        },
      },
      {
        id: "chengdu-gaoxin",
        name: "成都 · 高新区（金融城/大源）",
        nameEn: "Chengdu · High-Tech Zone",
        summary: "均价约2.2万/㎡ · 月租42元/㎡",
        summaryEn: "~¥22k/㎡ · Rent ¥42/㎡",
        data: {
          ...CHINA_BASE_DEFAULTS,
          propertyPrice: 2200000,
          downPaymentPercentage: 20,
          mortgageInterestRateAnnual: 3.1,
          currentMonthlyRentAmount: 4200,
          homeAppreciationCagr: 2.0,
          rentGrowthRateAnnual: 2.0,
          hoaFeeAnnual: 4200,
        },
      },
      {
        id: "chengdu-jinjiang",
        name: "成都 · 锦江区（攀成钢/三圣乡）",
        nameEn: "Chengdu · Jinjiang",
        summary: "均价约2.1万/㎡ · 月租42元/㎡",
        summaryEn: "~¥21k/㎡ · Rent ¥42/㎡",
        data: {
          ...CHINA_BASE_DEFAULTS,
          propertyPrice: 2100000,
          downPaymentPercentage: 20,
          mortgageInterestRateAnnual: 3.1,
          currentMonthlyRentAmount: 4200,
          homeAppreciationCagr: 2.0,
          rentGrowthRateAnnual: 1.5,
          hoaFeeAnnual: 4200,
        },
      },
      {
        id: "chengdu-tianfu",
        name: "成都 · 天府新区（麓湖/华阳）",
        nameEn: "Chengdu · Tianfu New Area",
        summary: "均价约1.95万/㎡ · 月租32元/㎡",
        summaryEn: "~¥19.5k/㎡ · Rent ¥32/㎡",
        data: {
          ...CHINA_BASE_DEFAULTS,
          propertyPrice: 1950000,
          downPaymentPercentage: 20,
          mortgageInterestRateAnnual: 3.1,
          currentMonthlyRentAmount: 3200,
          homeAppreciationCagr: 1.5,
          rentGrowthRateAnnual: 2.0,
          hoaFeeAnnual: 4200,
        },
      },
      {
        id: "chengdu-wuhou",
        name: "成都 · 武侯区（桐梓林/双楠）",
        nameEn: "Chengdu · Wuhou",
        summary: "均价约1.95万/㎡ · 月租38元/㎡",
        summaryEn: "~¥19.5k/㎡ · Rent ¥38/㎡",
        data: {
          ...CHINA_BASE_DEFAULTS,
          propertyPrice: 1950000,
          downPaymentPercentage: 20,
          mortgageInterestRateAnnual: 3.1,
          currentMonthlyRentAmount: 3800,
          homeAppreciationCagr: 1.5,
          rentGrowthRateAnnual: 1.5,
          hoaFeeAnnual: 3600,
        },
      },
      {
        id: "chengdu-qingyang",
        name: "成都 · 青羊区（金沙/少城）",
        nameEn: "Chengdu · Qingyang",
        summary: "均价约1.95万/㎡ · 月租36元/㎡",
        summaryEn: "~¥19.5k/㎡ · Rent ¥36/㎡",
        data: {
          ...CHINA_BASE_DEFAULTS,
          propertyPrice: 1950000,
          downPaymentPercentage: 20,
          mortgageInterestRateAnnual: 3.1,
          currentMonthlyRentAmount: 3600,
          homeAppreciationCagr: 1.5,
          rentGrowthRateAnnual: 1.5,
          hoaFeeAnnual: 3600,
        },
      },
      {
        id: "chengdu-chenghua",
        name: "成都 · 成华区（万象城/杉板桥）",
        nameEn: "Chengdu · Chenghua",
        summary: "均价约1.52万/㎡ · 月租33元/㎡",
        summaryEn: "~¥15.2k/㎡ · Rent ¥33/㎡",
        data: {
          ...CHINA_BASE_DEFAULTS,
          propertyPrice: 1520000,
          downPaymentPercentage: 20,
          mortgageInterestRateAnnual: 3.1,
          currentMonthlyRentAmount: 3300,
          homeAppreciationCagr: 1.0,
          rentGrowthRateAnnual: 1.5,
          hoaFeeAnnual: 3000,
        },
      },
      {
        id: "chengdu-jinniu",
        name: "成都 · 金牛区（蜀汉路/茶店子）",
        nameEn: "Chengdu · Jinniu",
        summary: "均价约1.35万/㎡ · 月租31元/㎡",
        summaryEn: "~¥13.5k/㎡ · Rent ¥31/㎡",
        data: {
          ...CHINA_BASE_DEFAULTS,
          propertyPrice: 1350000,
          downPaymentPercentage: 20,
          mortgageInterestRateAnnual: 3.1,
          currentMonthlyRentAmount: 3100,
          homeAppreciationCagr: 1.0,
          rentGrowthRateAnnual: 1.0,
          hoaFeeAnnual: 2800,
        },
      },
    ],
  },
  {
    id: "beijing",
    name: "北京",
    nameEn: "Beijing",
    summary: "均价约5.2万/㎡ · 月租85元/㎡",
    summaryEn: "~¥52k/㎡ · Rent ¥85/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 5200000,
      downPaymentPercentage: 20,
      mortgageInterestRateAnnual: 3.15,
      currentMonthlyRentAmount: 8500,
      homeAppreciationCagr: 1.5,
      rentGrowthRateAnnual: 1.5,
      hoaFeeAnnual: 5400,
    },
  },
  {
    id: "shanghai",
    name: "上海",
    nameEn: "Shanghai",
    summary: "均价约5.5万/㎡ · 月租88元/㎡",
    summaryEn: "~¥55k/㎡ · Rent ¥88/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 5500000,
      downPaymentPercentage: 20,
      mortgageInterestRateAnnual: 3.15,
      currentMonthlyRentAmount: 8800,
      homeAppreciationCagr: 1.5,
      rentGrowthRateAnnual: 1.5,
      hoaFeeAnnual: 5400,
    },
  },
  {
    id: "shenzhen",
    name: "深圳",
    nameEn: "Shenzhen",
    summary: "均价约5.8万/㎡ · 月租76元/㎡",
    summaryEn: "~¥58k/㎡ · Rent ¥76/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 5800000,
      downPaymentPercentage: 20,
      mortgageInterestRateAnnual: 3.15,
      currentMonthlyRentAmount: 7600,
      homeAppreciationCagr: 1.5,
      rentGrowthRateAnnual: 1.5,
      hoaFeeAnnual: 6000,
    },
  },
  {
    id: "guangzhou",
    name: "广州",
    nameEn: "Guangzhou",
    summary: "均价约3.4万/㎡ · 月租51元/㎡",
    summaryEn: "~¥34k/㎡ · Rent ¥51/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 3400000,
      downPaymentPercentage: 15,
      mortgageInterestRateAnnual: 3.05,
      currentMonthlyRentAmount: 5100,
      homeAppreciationCagr: 1.0,
      rentGrowthRateAnnual: 1.5,
      hoaFeeAnnual: 4200,
    },
  },
  {
    id: "hangzhou",
    name: "杭州",
    nameEn: "Hangzhou",
    summary: "均价约3.0万/㎡ · 月租53元/㎡",
    summaryEn: "~¥30k/㎡ · Rent ¥53/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 3000000,
      downPaymentPercentage: 15,
      mortgageInterestRateAnnual: 3.05,
      currentMonthlyRentAmount: 5300,
      homeAppreciationCagr: 1.5,
      rentGrowthRateAnnual: 1.5,
      hoaFeeAnnual: 4200,
    },
  },
  {
    id: "chongqing",
    name: "重庆",
    nameEn: "Chongqing",
    summary: "均价约1.05万/㎡ · 月租27元/㎡",
    summaryEn: "~¥10.5k/㎡ · Rent ¥27/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 1050000,
      downPaymentPercentage: 15,
      mortgageInterestRateAnnual: 3.05,
      currentMonthlyRentAmount: 2700,
      homeAppreciationCagr: 0.5,
      rentGrowthRateAnnual: 1.0,
      hoaFeeAnnual: 2600,
    },
  },
  {
    id: "nanjing",
    name: "南京",
    nameEn: "Nanjing",
    summary: "均价约2.6万/㎡ · 月租42元/㎡",
    summaryEn: "~¥26k/㎡ · Rent ¥42/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 2600000,
      downPaymentPercentage: 15,
      mortgageInterestRateAnnual: 3.05,
      currentMonthlyRentAmount: 4200,
      homeAppreciationCagr: 1.0,
      rentGrowthRateAnnual: 1.0,
      hoaFeeAnnual: 3600,
    },
  },
  {
    id: "wuhan",
    name: "武汉",
    nameEn: "Wuhan",
    summary: "均价约1.5万/㎡ · 月租31元/㎡",
    summaryEn: "~¥15k/㎡ · Rent ¥31/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 1500000,
      downPaymentPercentage: 15,
      mortgageInterestRateAnnual: 3.05,
      currentMonthlyRentAmount: 3100,
      homeAppreciationCagr: 1.0,
      rentGrowthRateAnnual: 1.0,
      hoaFeeAnnual: 3000,
    },
  },
  {
    id: "xian",
    name: "西安",
    nameEn: "Xi'an",
    summary: "均价约1.55万/㎡ · 月租30元/㎡",
    summaryEn: "~¥15.5k/㎡ · Rent ¥30/㎡",
    data: {
      ...CHINA_BASE_DEFAULTS,
      propertyPrice: 1550000,
      downPaymentPercentage: 15,
      mortgageInterestRateAnnual: 3.05,
      currentMonthlyRentAmount: 3000,
      homeAppreciationCagr: 1.0,
      rentGrowthRateAnnual: 1.0,
      hoaFeeAnnual: 3000,
    },
  },
];

export function getCityDefault(id: string): CityDefault | undefined {
  const stack: CityDefault[] = [...cityDefaults];
  while (stack.length > 0) {
    const current = stack.pop() as CityDefault;
    if (current.id === id) {
      return current;
    }
    if (current.children && current.children.length > 0) {
      for (const child of current.children) {
        stack.push(child);
      }
    }
  }
  return undefined;
}
