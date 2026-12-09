export const SLIDER_LIMITS = {
  PROPERTY_PRICE: {
    MIN: 300000,
    MAX: 20000000,
    STEP: 50000,
  },
  MORTGAGE_INTEREST_RATE: {
    MIN: 0,
    MAX: 8,
    STEP: 0.05,
  },
  HOME_APPRECIATION: {
    MIN: -5,
    MAX: 10,
    STEP: 0.5,
  },
  DOWN_PAYMENT: {
    MIN: 0,
    MAX: 100,
    STEP: 1,
  },
  MONTHLY_RENT: {
    MIN: 1000,
    MAX: 20000,
    STEP: 100,
  },
  RENT_GROWTH: {
    MIN: -5,
    MAX: 10,
    STEP: 0.5,
  },
  INVESTMENT_RETURN: {
    MIN: 0,
    MAX: 20,
    STEP: 0.25,
  },
} as const;

export const MORTGAGE_RATE_PRESETS = [
  { id: "provident", rate: 2.6 },
  { id: "combined", rate: 2.85 },
  { id: "commercialFirst", rate: 3.1 },
  { id: "commercialSecond", rate: 3.5 },
] as const;

export const INVESTMENT_OPTIONS = {
  Deposit: {
    name: "稳健理财 / 国债",
    nameEn: "Bonds / Deposit",
    returnRate: 2.5,
  },
  CSI300: {
    name: "宽基 / 红利指数",
    nameEn: "CSI 300 / Dividend",
    returnRate: 5.5,
  },
  GlobalETF: {
    name: "全球 / 纳指 QDII",
    nameEn: "Global / QDII ETF",
    returnRate: 8.5,
  },
  Custom: {
    name: "自定义",
    nameEn: "Custom",
    returnRate: 4.0,
  },
} as const;

export type InvestmentOption = keyof typeof INVESTMENT_OPTIONS;

export const TAX_RATES = {
  CAPITAL_GAINS: [0, 1, 10, 20] as const,
} as const;

export const PROPERTY_SALE_TAX_MODES = ["exempt", "deemed_1pct", "gain_20pct"] as const;
export type PropertySaleTaxMode = (typeof PROPERTY_SALE_TAX_MODES)[number];

export const CHINA_MORTGAGE_DEDUCTION = {
  MONTHLY_ALLOWANCE: 1000,
  MAX_MONTHS: 240,
  MAX_YEARS: 20,
} as const;

export const REPAYMENT_METHODS = ["equal_payment", "equal_principal"] as const;
export type RepaymentMethod = (typeof REPAYMENT_METHODS)[number];

export function isValidMortgageTerm(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

export function isValidInvestmentOption(value: unknown): value is InvestmentOption {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(INVESTMENT_OPTIONS, value);
}

export function isValidRepaymentMethod(value: unknown): value is RepaymentMethod {
  return typeof value === "string" && (REPAYMENT_METHODS as readonly string[]).includes(value);
}

export function isValidPropertySaleTaxMode(value: unknown): value is PropertySaleTaxMode {
  return typeof value === "string" && (PROPERTY_SALE_TAX_MODES as readonly string[]).includes(value);
}

export const MORTGAGE_TERMS = [15, 20, 30] as const;

export const PROJECTION_HORIZONS = [10, 15, 20, 30, 40] as const;

export function isValidProjectionYears(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1 && value <= 40;
}

export const VALIDATION_LIMITS = {
  PERCENTAGE: { min: 0, max: 100 },
  POSITIVE_NUMBER: { min: 0 },
  GROWTH_RATE: { min: -20, max: 50 },
  INVESTMENT_RETURN: {
    min: SLIDER_LIMITS.INVESTMENT_RETURN.MIN,
    max: SLIDER_LIMITS.INVESTMENT_RETURN.MAX,
  },
  PROPERTY_PRICE: { min: 0 },
  HOA_FEE: { min: 0 },
  MONTHLY_RENT: { min: 0 },
} as const;
