import { createContext, useContext, useReducer } from "react";
import type { ReactNode } from "react";
import type { YearlyCalculation } from "../lib/finance/types";
import { DEFAULT_CITY_ID } from "../data/cityDefaults";
import {
  INVESTMENT_OPTIONS,
  isValidInvestmentOption,
  type InvestmentOption,
  type PropertySaleTaxMode,
  type RepaymentMethod,
} from "../lib/constants";

export type { InvestmentOption, PropertySaleTaxMode, RepaymentMethod };

export type FilingStatus = "Single" | "Married";

const PROPERTY_SALE_TAX_RATES: Record<PropertySaleTaxMode, number> = {
  exempt: 0,
  deemed_1pct: 1,
  gain_20pct: 20,
};

// Buy scenario inputs
export interface BuyInputs {
  // Essential inputs
  propertyPrice: number;
  downPaymentPercentage: number;
  mortgageInterestRateAnnual: number;
  mortgageTermYears: number;
  repaymentMethod?: RepaymentMethod;
  homeAppreciationCagr: number;

  // Advanced inputs - transaction costs
  closingCostsPercentageBuy: number;
  sellingCostsPercentageSell: number;

  // Advanced inputs - holding costs
  propertyTaxRateAnnual: number;
  insuranceAndMaintenanceRateAnnual: number;
  hoaFeeAnnual: number;

  // Advanced inputs - tax implications
  marginalTaxRate: number;
  mortgageInterestDeduction: boolean;
  propertySaleTaxMode?: PropertySaleTaxMode;
  longTermCapitalGainsTaxRateProperty: number;
  taxFreeCapitalGainAmount: number;
  filingStatus: FilingStatus;
}

// Rent & invest scenario inputs
export interface RentInputs {
  currentMonthlyRentAmount: number;
  rentGrowthRateAnnual: number;
  sameAsHomeAppreciation: boolean;
  selectedInvestmentOption: InvestmentOption;
  customInvestmentReturn: number;
  longTermCapitalGainsTaxRateInvestment: number;
}

// App settings
export interface AppSettings {
  currentLanguage: string;
  projectionYears: number;
  showCashOut: boolean;
  showYearlyMode: boolean;
  selectedCityId: string | null;
  includeOpportunityCost: boolean;
}

// Complete app state
export interface AppState {
  buyInputs: BuyInputs;
  rentInputs: RentInputs;
  appSettings: AppSettings;
  calculations: YearlyCalculation[];
  isCalculationValid: boolean;
  isLegacyLinkLoaded: boolean;
}

// Action types with specific field types
export type AppAction =
  | { type: "UPDATE_BUY_INPUT"; field: keyof BuyInputs; value: BuyInputs[keyof BuyInputs] }
  | { type: "UPDATE_RENT_INPUT"; field: keyof RentInputs; value: RentInputs[keyof RentInputs] }
  | { type: "UPDATE_APP_SETTING"; field: keyof AppSettings; value: AppSettings[keyof AppSettings] }
  | { type: "SET_PROJECTION_YEARS"; years: number }
  | { type: "TOGGLE_CASH_OUT_MODE" }
  | { type: "TOGGLE_OPPORTUNITY_COST" }
  | { type: "TOGGLE_YEARLY_MODE" }
  | { type: "RECALCULATE" }
  | { type: "DISMISS_LEGACY_LINK_NOTICE" }
  | { type: "LOAD_CITY_DEFAULTS"; cityId: string; cityData: Partial<BuyInputs & RentInputs> }
  | {
      type: "LOAD_STATE_FROM_URL";
      state: {
        buyInputs?: Partial<BuyInputs>;
        rentInputs?: Partial<RentInputs>;
        appSettings?: Partial<AppSettings>;
        isLegacyPayload?: boolean;
      };
    };

// Default values (Chengdu citywide ~100㎡ standard residence, 2025-2026)
const defaultBuyInputs: BuyInputs = {
  // Essential
  propertyPrice: 1800000,
  downPaymentPercentage: 20,
  mortgageInterestRateAnnual: 3.1,
  mortgageTermYears: 30,
  repaymentMethod: "equal_payment",
  homeAppreciationCagr: 1.5,

  // Transaction costs (契税 + 买方中介费 + 维修基金 / 卖方中介费)
  closingCostsPercentageBuy: 2.5,
  sellingCostsPercentageSell: 1.5,

  // Holding costs (试点房产税 0% + 维护装修折旧 0.3% + 年度物业费 ¥3,600)
  propertyTaxRateAnnual: 0,
  insuranceAndMaintenanceRateAnnual: 0.3,
  hoaFeeAnnual: 3600,

  // Tax implications (满五唯一免征个税)
  marginalTaxRate: 10,
  mortgageInterestDeduction: false,
  propertySaleTaxMode: "exempt",
  longTermCapitalGainsTaxRateProperty: 0,
  taxFreeCapitalGainAmount: 0,
  filingStatus: "Married",
};

const defaultRentInputs: RentInputs = {
  currentMonthlyRentAmount: 3600,
  rentGrowthRateAnnual: 1.5,
  sameAsHomeAppreciation: false,
  selectedInvestmentOption: "CSI300",
  customInvestmentReturn: 4.0,
  longTermCapitalGainsTaxRateInvestment: 0,
};

const defaultAppSettings: AppSettings = {
  currentLanguage: "zh",
  projectionYears: 30,
  showCashOut: false,
  showYearlyMode: false,
  selectedCityId: DEFAULT_CITY_ID,
  includeOpportunityCost: true,
};

export const initialState: AppState = {
  buyInputs: defaultBuyInputs,
  rentInputs: defaultRentInputs,
  appSettings: defaultAppSettings,
  calculations: [],
  isCalculationValid: false,
  isLegacyLinkLoaded: false,
};

// Helper function to get investment return rate from single source of truth
export const getInvestmentReturnRate = (inputs: RentInputs): number => {
  if (inputs.selectedInvestmentOption === "Custom" || !isValidInvestmentOption(inputs.selectedInvestmentOption)) {
    return inputs.customInvestmentReturn;
  }
  return INVESTMENT_OPTIONS[inputs.selectedInvestmentOption].returnRate;
};

// Reducer function
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "UPDATE_BUY_INPUT": {
      const newBuyInputs = {
        ...state.buyInputs,
        [action.field]: action.value,
      };

      if (action.field === "propertySaleTaxMode") {
        const mode = action.value as PropertySaleTaxMode;
        newBuyInputs.longTermCapitalGainsTaxRateProperty = PROPERTY_SALE_TAX_RATES[mode] ?? 0;
      }

      // If home appreciation rate changes and rent is set to follow it, update rent growth rate
      let newRentInputs = state.rentInputs;
      if (action.field === "homeAppreciationCagr" && state.rentInputs.sameAsHomeAppreciation) {
        newRentInputs = {
          ...state.rentInputs,
          rentGrowthRateAnnual: action.value as number,
        };
      }

      const newAppSettings =
        action.field === "propertyPrice"
          ? { ...state.appSettings, selectedCityId: null }
          : state.appSettings;

      return {
        ...state,
        buyInputs: newBuyInputs,
        rentInputs: newRentInputs,
        appSettings: newAppSettings,
        isCalculationValid: false,
      };
    }

    case "UPDATE_RENT_INPUT": {
      const newRentInputs = {
        ...state.rentInputs,
        [action.field]: action.value,
      };

      // If sameAsHomeAppreciation is enabled, sync rent growth with home appreciation
      if (action.field === "sameAsHomeAppreciation" && action.value) {
        newRentInputs.rentGrowthRateAnnual = state.buyInputs.homeAppreciationCagr;
      }

      const newAppSettings =
        action.field === "currentMonthlyRentAmount"
          ? { ...state.appSettings, selectedCityId: null }
          : state.appSettings;

      return {
        ...state,
        rentInputs: newRentInputs,
        appSettings: newAppSettings,
        isCalculationValid: false,
      };
    }

    case "UPDATE_APP_SETTING":
      return {
        ...state,
        appSettings: {
          ...state.appSettings,
          [action.field]: action.value,
        },
      };

    case "SET_PROJECTION_YEARS":
      return {
        ...state,
        appSettings: {
          ...state.appSettings,
          projectionYears: action.years,
        },
        isCalculationValid: false,
      };

    case "TOGGLE_CASH_OUT_MODE":
      return {
        ...state,
        appSettings: {
          ...state.appSettings,
          showCashOut: !state.appSettings.showCashOut,
        },
      };

    case "TOGGLE_OPPORTUNITY_COST":
      return {
        ...state,
        appSettings: {
          ...state.appSettings,
          includeOpportunityCost: !state.appSettings.includeOpportunityCost,
        },
        isCalculationValid: false,
      };

    case "TOGGLE_YEARLY_MODE":
      return {
        ...state,
        appSettings: {
          ...state.appSettings,
          showYearlyMode: !state.appSettings.showYearlyMode,
        },
      };

    case "LOAD_CITY_DEFAULTS":
      return {
        ...state,
        buyInputs: {
          ...state.buyInputs,
          ...action.cityData,
        },
        rentInputs: {
          ...state.rentInputs,
          ...action.cityData,
        },
        appSettings: {
          ...state.appSettings,
          selectedCityId: action.cityId,
        },
        isLegacyLinkLoaded: false,
        isCalculationValid: false,
      };

    case "LOAD_STATE_FROM_URL": {
      const nextAppSettings: AppSettings = {
        ...state.appSettings,
        ...(action.state.appSettings ?? {}),
        selectedCityId:
          action.state.appSettings && "selectedCityId" in action.state.appSettings
            ? (action.state.appSettings.selectedCityId ?? null)
            : null,
        includeOpportunityCost:
          typeof action.state.appSettings?.includeOpportunityCost === "boolean"
            ? action.state.appSettings.includeOpportunityCost
            : true,
      };

      return {
        ...state,
        ...(action.state.buyInputs && { buyInputs: { ...state.buyInputs, ...action.state.buyInputs } }),
        ...(action.state.rentInputs && { rentInputs: { ...state.rentInputs, ...action.state.rentInputs } }),
        appSettings: nextAppSettings,
        isLegacyLinkLoaded: Boolean(action.state.isLegacyPayload),
        isCalculationValid: false,
      };
    }

    case "DISMISS_LEGACY_LINK_NOTICE":
      return {
        ...state,
        isLegacyLinkLoaded: false,
      };

    case "RECALCULATE":
      return {
        ...state,
        isCalculationValid: true,
      };

    default:
      return state;
  }
}

// Context creation
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;

  // Convenience functions
  updateBuyInput: (field: keyof BuyInputs, value: BuyInputs[keyof BuyInputs]) => void;
  updateRentInput: (field: keyof RentInputs, value: RentInputs[keyof RentInputs]) => void;
  updateAppSetting: (field: keyof AppSettings, value: AppSettings[keyof AppSettings]) => void;
  loadCityDefaults: (cityId: string, cityData: Partial<BuyInputs & RentInputs>) => void;
  recalculate: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Convenience functions
  const updateBuyInput = (field: keyof BuyInputs, value: BuyInputs[keyof BuyInputs]) => {
    dispatch({ type: "UPDATE_BUY_INPUT", field, value });
  };

  const updateRentInput = (field: keyof RentInputs, value: RentInputs[keyof RentInputs]) => {
    dispatch({ type: "UPDATE_RENT_INPUT", field, value });
  };

  const updateAppSetting = (field: keyof AppSettings, value: AppSettings[keyof AppSettings]) => {
    dispatch({ type: "UPDATE_APP_SETTING", field, value });
  };

  const loadCityDefaults = (cityId: string, cityData: Partial<BuyInputs & RentInputs>) => {
    dispatch({ type: "LOAD_CITY_DEFAULTS", cityId, cityData });
  };

  const recalculate = () => {
    dispatch({ type: "RECALCULATE" });
  };

  const value: AppContextType = {
    state,
    dispatch,
    updateBuyInput,
    updateRentInput,
    updateAppSetting,
    loadCityDefaults,
    recalculate,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Hook to use the context
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
