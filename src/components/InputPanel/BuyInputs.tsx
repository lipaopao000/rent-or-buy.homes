import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useApp, type BuyInputs as BuyInputsType } from "../../contexts";
import {
  useInputHandlers,
  formatCurrency,
  formatSliderCurrency,
  parseFormattedNumber,
  type InputValidationConfig,
} from "../../lib/inputUtils";
import {
  SLIDER_LIMITS,
  MORTGAGE_TERMS,
  MORTGAGE_RATE_PRESETS,
  REPAYMENT_METHODS,
  PROPERTY_SALE_TAX_MODES,
  isValidMortgageTerm,
  VALIDATION_LIMITS,
} from "../../lib/constants";
import { SliderInput, ButtonGroup } from "./shared";
import CalculationStatus from "./CalculationStatus";

interface BuyInputsProps {
  onSwitchToRent?: () => void;
}

export default function BuyInputs({ onSwitchToRent }: BuyInputsProps) {
  const { t, i18n } = useTranslation();
  const { state, updateBuyInput } = useApp();
  const { buyInputs } = state;
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [mortgageTermDraft, setMortgageTermDraft] = useState<string | null>(null);
  const mortgageTermInvalid =
    mortgageTermDraft !== null && mortgageTermDraft !== "" && !isValidMortgageTerm(Number(mortgageTermDraft));

  const validationConfig: InputValidationConfig<BuyInputsType> = {
    propertyPrice: VALIDATION_LIMITS.PROPERTY_PRICE,
    hoaFeeAnnual: VALIDATION_LIMITS.HOA_FEE,
    downPaymentPercentage: VALIDATION_LIMITS.PERCENTAGE,
    closingCostsPercentageBuy: VALIDATION_LIMITS.PERCENTAGE,
    sellingCostsPercentageSell: VALIDATION_LIMITS.PERCENTAGE,
    propertyTaxRateAnnual: VALIDATION_LIMITS.PERCENTAGE,
    insuranceAndMaintenanceRateAnnual: VALIDATION_LIMITS.PERCENTAGE,
    marginalTaxRate: VALIDATION_LIMITS.PERCENTAGE,
    longTermCapitalGainsTaxRateProperty: VALIDATION_LIMITS.PERCENTAGE,
    mortgageInterestRateAnnual: VALIDATION_LIMITS.POSITIVE_NUMBER,
    homeAppreciationCagr: VALIDATION_LIMITS.GROWTH_RATE,
  };

  const { handleInputChange, handleNumberInputChange, handleNumberInputBlur, getDisplayValue, formatDisplayValue } =
    useInputHandlers(
      buyInputs as unknown as Record<string, unknown>,
      updateBuyInput as (field: string, value: unknown) => void,
      validationConfig
    );

  // Dynamic slider limits based on user input
  const getSliderLimits = (field: keyof BuyInputsType, currentValue: number) => {
    const currentNum = typeof currentValue === "string" ? parseFormattedNumber(currentValue) : currentValue;

    switch (field) {
      case "propertyPrice": {
        const min = Math.min(SLIDER_LIMITS.PROPERTY_PRICE.MIN, currentNum);
        const max = Math.max(SLIDER_LIMITS.PROPERTY_PRICE.MAX, currentNum);
        return {
          min,
          max,
          step: SLIDER_LIMITS.PROPERTY_PRICE.STEP,
          minLabel: formatSliderCurrency(min, i18n.language),
          maxLabel: formatSliderCurrency(max, i18n.language),
        };
      }
      case "mortgageInterestRateAnnual": {
        const min = Math.min(SLIDER_LIMITS.MORTGAGE_INTEREST_RATE.MIN, currentNum);
        const max = Math.max(SLIDER_LIMITS.MORTGAGE_INTEREST_RATE.MAX, currentNum);
        return {
          min,
          max,
          step: SLIDER_LIMITS.MORTGAGE_INTEREST_RATE.STEP,
          minLabel: `${min}%`,
          maxLabel: `${max}%`,
        };
      }
      case "homeAppreciationCagr": {
        const min = Math.min(SLIDER_LIMITS.HOME_APPRECIATION.MIN, currentNum);
        const max = Math.max(SLIDER_LIMITS.HOME_APPRECIATION.MAX, currentNum);
        return {
          min,
          max,
          step: SLIDER_LIMITS.HOME_APPRECIATION.STEP,
          minLabel: `${min}%`,
          maxLabel: `${max}%`,
        };
      }
      default:
        return null;
    }
  };

  const calculateDownPaymentAmount = () => {
    return (buyInputs.propertyPrice * buyInputs.downPaymentPercentage) / 100;
  };

  return (
    <div className="space-y-4">
      {/* Property Price */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-dark-700">{t("inputs.buy.homePrice")}</label>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-dark-500">¥</span>
            <input
              type="text"
              value={formatDisplayValue("propertyPrice", ["propertyPrice", "hoaFeeAnnual"], i18n.language)}
              onChange={(e) => {
                const rawValue = e.target.value.replace(/,/g, "");
                handleNumberInputChange("propertyPrice", rawValue, (val) => parseFormattedNumber(val));
              }}
              onBlur={() => handleNumberInputBlur("propertyPrice", (val) => parseFormattedNumber(val))}
              className="w-28 px-2 py-1 text-sm font-semibold text-primary-700 bg-primary-100 border border-primary-200 rounded-lg focus:outline-none text-center"
              placeholder={i18n.language.startsWith("zh") ? "180,0000" : "1,800,000"}
            />
          </div>
        </div>
        {(() => {
          const limits = getSliderLimits("propertyPrice", buyInputs.propertyPrice);
          return (
            <SliderInput
              value={buyInputs.propertyPrice}
              onChange={(value) => handleInputChange("propertyPrice", value)}
              min={limits?.min ?? SLIDER_LIMITS.PROPERTY_PRICE.MIN}
              max={limits?.max ?? SLIDER_LIMITS.PROPERTY_PRICE.MAX}
              step={limits?.step ?? SLIDER_LIMITS.PROPERTY_PRICE.STEP}
              minLabel={limits?.minLabel ?? formatSliderCurrency(SLIDER_LIMITS.PROPERTY_PRICE.MIN, i18n.language)}
              maxLabel={limits?.maxLabel ?? formatSliderCurrency(SLIDER_LIMITS.PROPERTY_PRICE.MAX, i18n.language)}
            />
          );
        })()}
      </div>

      {/* Down Payment */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-dark-700">{t("inputs.buy.downPayment")}</label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={getDisplayValue("downPaymentPercentage")}
              onChange={(e) => handleNumberInputChange("downPaymentPercentage", e.target.value, (val) => Number(val))}
              onBlur={() => handleNumberInputBlur("downPaymentPercentage", (val) => Number(val))}
              className="w-16 px-2 py-1 text-sm font-semibold text-primary-700 bg-primary-100 border border-primary-200 rounded-lg focus:outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              min="0"
              max="100"
              step="1"
            />
            <span className="text-xs text-dark-500">%</span>
            <span className="text-xs text-dark-400">
              ({formatCurrency(calculateDownPaymentAmount(), i18n.language)})
            </span>
          </div>
        </div>
        <SliderInput
          value={buyInputs.downPaymentPercentage}
          onChange={(value) => handleInputChange("downPaymentPercentage", value)}
          min={SLIDER_LIMITS.DOWN_PAYMENT.MIN}
          max={SLIDER_LIMITS.DOWN_PAYMENT.MAX}
          step={SLIDER_LIMITS.DOWN_PAYMENT.STEP}
          minLabel="0%"
          maxLabel="100%"
        />
      </div>

      {/* Interest Rate */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-dark-700">{t("inputs.buy.mortgageRate")}</label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={getDisplayValue("mortgageInterestRateAnnual")}
              onChange={(e) =>
                handleNumberInputChange("mortgageInterestRateAnnual", e.target.value, (val) => Number(val))
              }
              onBlur={() => handleNumberInputBlur("mortgageInterestRateAnnual", (val) => Number(val))}
              className="w-16 px-2 py-1 text-sm font-semibold text-primary-700 bg-primary-100 border border-primary-200 rounded-lg focus:outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              min="0"
              step="0.05"
            />
            <span className="text-xs text-dark-500">%</span>
          </div>
        </div>
        {(() => {
          const limits = getSliderLimits("mortgageInterestRateAnnual", buyInputs.mortgageInterestRateAnnual);
          return (
            <>
              <input
                type="range"
                min={limits?.min ?? 0}
                max={limits?.max ?? 8}
                value={buyInputs.mortgageInterestRateAnnual}
                step="0.05"
                className="custom-range"
                onChange={(e) => handleInputChange("mortgageInterestRateAnnual", Number(e.target.value))}
              />
              <div className="flex justify-between text-xs text-dark-400 mt-1">
                <span>{limits?.minLabel ?? "0%"}</span>
                <span>{limits?.maxLabel ?? "8%"}</span>
              </div>
            </>
          );
        })()}
        <div className="grid grid-cols-2 gap-1.5 mt-2">
          {MORTGAGE_RATE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleInputChange("mortgageInterestRateAnnual", preset.rate)}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                Math.abs(buyInputs.mortgageInterestRateAnnual - preset.rate) < 0.01
                  ? "bg-primary-500 text-white"
                  : "bg-gray-100 text-dark-600 hover:bg-gray-200"
              }`}
            >
              {t(`inputs.buy.ratePresets.${preset.id}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Mortgage Term */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label htmlFor="mortgage-term" className="text-sm font-medium text-dark-700">
            {t("inputs.buy.mortgageTerm")}
          </label>
          <div className="flex items-center space-x-2">
            <input
              id="mortgage-term"
              type="number"
              min={1}
              step={1}
              value={mortgageTermDraft ?? buyInputs.mortgageTermYears}
              aria-invalid={mortgageTermInvalid}
              aria-describedby={mortgageTermInvalid ? "mortgage-term-error" : undefined}
              onChange={(e) => {
                const value = e.target.value;
                setMortgageTermDraft(value);
                if (value !== "" && isValidMortgageTerm(Number(value))) {
                  updateBuyInput("mortgageTermYears", Number(value));
                }
              }}
              onBlur={() => {
                if (!mortgageTermInvalid) setMortgageTermDraft(null);
              }}
              className="w-20 px-2 py-1 text-sm font-semibold text-primary-700 bg-primary-100 border border-primary-200 rounded-lg focus:outline-none text-center"
            />
            <span className="text-xs text-dark-500">{t("inputs.buy.years")}</span>
          </div>
        </div>
        {mortgageTermInvalid && (
          <p id="mortgage-term-error" role="alert" className="mb-2 text-xs text-red-600">
            {t("inputs.buy.mortgageTermError")}
          </p>
        )}
        <ButtonGroup
          options={MORTGAGE_TERMS.map((term) => ({ value: term, label: `${term} ${t("inputs.buy.years")}` }))}
          value={buyInputs.mortgageTermYears}
          onChange={(value) => {
            setMortgageTermDraft(null);
            updateBuyInput("mortgageTermYears", value);
          }}
          className="grid grid-cols-3 gap-2"
        />
      </div>

      {/* Repayment Method */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-dark-700">{t("inputs.buy.repaymentMethod")}</label>
        </div>
        <ButtonGroup
          options={REPAYMENT_METHODS.map((method) => ({
            value: method,
            label: method === "equal_payment" ? t("inputs.buy.equalPayment") : t("inputs.buy.equalPrincipal"),
          }))}
          value={buyInputs.repaymentMethod ?? "equal_payment"}
          onChange={(value) => handleInputChange("repaymentMethod", value)}
          className="grid grid-cols-2 gap-2"
        />
      </div>

      {/* Expected Annual Home Appreciation */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-dark-700">{t("inputs.buy.homeAppreciation")}</label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={getDisplayValue("homeAppreciationCagr")}
              onChange={(e) => {
                handleNumberInputChange("homeAppreciationCagr", e.target.value, (val) => Number(val));
              }}
              onBlur={() => handleNumberInputBlur("homeAppreciationCagr", (val) => Number(val))}
              className="w-16 px-2 py-1 text-sm font-semibold text-primary-700 bg-primary-100 border border-primary-200 rounded-lg focus:outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              min="-20"
              max="50"
              step="0.5"
            />
            <span className="text-xs text-dark-500">%</span>
          </div>
        </div>
        {(() => {
          const limits = getSliderLimits("homeAppreciationCagr", buyInputs.homeAppreciationCagr);
          return (
            <>
              <input
                type="range"
                min={limits?.min ?? -5}
                max={limits?.max ?? 10}
                value={buyInputs.homeAppreciationCagr}
                step="0.5"
                className="custom-range"
                onChange={(e) => handleInputChange("homeAppreciationCagr", Number(e.target.value))}
              />
              <div className="flex justify-between text-xs text-dark-400 mt-1">
                <span>{limits?.minLabel ?? "-5%"}</span>
                <span>{limits?.maxLabel ?? "10%"}</span>
              </div>
            </>
          );
        })()}
      </div>

      {/* Advanced Options Toggle */}
      <div className="border-t border-gray-100 pt-4">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          aria-expanded={showAdvanced}
          className="flex w-full items-center justify-between text-dark-600 hover:text-primary-600 transition focus:outline-none rounded px-1"
        >
          <span className="font-medium text-sm">{t("inputs.buy.advancedOptions")}</span>
          <i
            className={`fas fa-chevron-down text-xs transition-transform duration-200 ${showAdvanced ? "rotate-180" : ""}`}
            aria-hidden="true"
          ></i>
        </button>

        {/* Advanced Options Content */}
        {showAdvanced && (
          <div className="mt-4 space-y-4 bg-gray-50 p-4 rounded-xl animate-fade-slide-in">
            {/* Transaction Costs Section */}
            <div className="text-xs font-semibold text-dark-600 mb-2">{t("inputs.buy.transactionCosts")}</div>

            {/* Closing Costs */}
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-dark-600 flex items-center">
                {t("inputs.buy.closingCosts")}
                <div className="relative group ml-1">
                  <i className="fas fa-info-circle text-primary-400 text-xs"></i>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-56 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {t("inputs.buy.closingCostsTip")}
                  </div>
                </div>
              </label>
              <div className="flex space-x-2 items-center">
                <input
                  type="number"
                  value={getDisplayValue("closingCostsPercentageBuy")}
                  step="0.1"
                  onChange={(e) =>
                    handleNumberInputChange("closingCostsPercentageBuy", e.target.value, (val) => Number(val))
                  }
                  onBlur={() => handleNumberInputBlur("closingCostsPercentageBuy", (val) => Number(val))}
                  className="w-14 p-1 text-xs text-center border border-gray-200 rounded-lg focus:outline-none bg-white"
                  min="0"
                  max="100"
                />
                <span className="text-xs text-dark-500">%</span>
              </div>
            </div>

            {/* Selling Costs */}
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-dark-600 flex items-center">
                {t("inputs.buy.sellingCosts")}
                <div className="relative group ml-1">
                  <i className="fas fa-info-circle text-primary-400 text-xs"></i>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-56 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {t("inputs.buy.sellingCostsTip")}
                  </div>
                </div>
              </label>
              <div className="flex space-x-2 items-center">
                <input
                  type="number"
                  value={getDisplayValue("sellingCostsPercentageSell")}
                  step="0.1"
                  onChange={(e) =>
                    handleNumberInputChange("sellingCostsPercentageSell", e.target.value, (val) => Number(val))
                  }
                  onBlur={() => handleNumberInputBlur("sellingCostsPercentageSell", (val) => Number(val))}
                  className="w-14 p-1 text-xs text-center border border-gray-200 rounded-lg focus:outline-none bg-white"
                  min="0"
                  max="100"
                />
                <span className="text-xs text-dark-500">%</span>
              </div>
            </div>

            {/* Holding Costs Section */}
            <div className="text-xs font-semibold text-dark-600 mb-2 mt-4">{t("inputs.buy.holdingCosts")}</div>

            {/* Property Tax Rate */}
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-dark-600 flex items-center">
                {t("inputs.buy.propertyTax")}
                <div className="relative group ml-1">
                  <i className="fas fa-info-circle text-primary-400 text-xs"></i>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-56 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {t("inputs.buy.propertyTaxTip")}
                  </div>
                </div>
              </label>
              <div className="flex space-x-2 items-center">
                <input
                  type="number"
                  value={getDisplayValue("propertyTaxRateAnnual")}
                  step="0.1"
                  onChange={(e) =>
                    handleNumberInputChange("propertyTaxRateAnnual", e.target.value, (val) => Number(val))
                  }
                  onBlur={() => handleNumberInputBlur("propertyTaxRateAnnual", (val) => Number(val))}
                  className="w-14 p-1 text-xs text-center border border-gray-200 rounded-lg focus:outline-none bg-white"
                  min="0"
                  max="100"
                />
                <span className="text-xs text-dark-500">%</span>
              </div>
            </div>

            {/* Maintenance & Depreciation */}
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-dark-600 flex items-center">
                {t("inputs.buy.insuranceMaintenance")}
                <div className="relative group ml-1">
                  <i className="fas fa-info-circle text-primary-400 text-xs"></i>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-56 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {t("inputs.buy.insuranceMaintenanceTip")}
                  </div>
                </div>
              </label>
              <div className="flex space-x-2 items-center">
                <input
                  type="number"
                  value={getDisplayValue("insuranceAndMaintenanceRateAnnual")}
                  step="0.1"
                  onChange={(e) =>
                    handleNumberInputChange("insuranceAndMaintenanceRateAnnual", e.target.value, (val) => Number(val))
                  }
                  onBlur={() => handleNumberInputBlur("insuranceAndMaintenanceRateAnnual", (val) => Number(val))}
                  className="w-14 p-1 text-xs text-center border border-gray-200 rounded-lg focus:outline-none bg-white"
                  min="0"
                  max="100"
                />
                <span className="text-xs text-dark-500">%</span>
              </div>
            </div>

            {/* Annual Property Management Fee */}
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-dark-600 flex items-center">
                {t("inputs.buy.hoaFee")}
                <div className="relative group ml-1">
                  <i className="fas fa-info-circle text-primary-400 text-xs"></i>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-56 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {t("inputs.buy.hoaFeeTip")}
                  </div>
                </div>
              </label>
              <div className="flex space-x-2 items-center">
                <span className="text-xs text-dark-500">¥</span>
                <input
                  type="text"
                  value={formatDisplayValue("hoaFeeAnnual", ["propertyPrice", "hoaFeeAnnual"], i18n.language)}
                  onChange={(e) => {
                    const rawValue = e.target.value.replace(/,/g, "");
                    if (rawValue === "" || (!isNaN(Number(rawValue)) && Number(rawValue) >= 0)) {
                      handleNumberInputChange("hoaFeeAnnual", rawValue, (val) => parseFormattedNumber(val));
                    }
                  }}
                  onBlur={() => handleNumberInputBlur("hoaFeeAnnual", (val) => parseFormattedNumber(val))}
                  className="w-20 p-1 text-xs text-center border border-gray-200 rounded-lg focus:outline-none bg-white"
                  placeholder={i18n.language.startsWith("zh") ? "3600" : "3,600"}
                />
              </div>
            </div>

            {/* Tax Implications Section */}
            <div className="text-xs font-semibold text-dark-600 mb-2 mt-4">{t("inputs.buy.taxImplications")}</div>

            {/* Mortgage Interest Deduction Toggle */}
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-dark-600 flex items-center">
                {t("inputs.buy.mortgageDeduction")}
                <div className="relative group ml-1">
                  <i className="fas fa-info-circle text-primary-400 text-xs"></i>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-64 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {t("inputs.buy.mortgageDeductionTip")}
                  </div>
                </div>
              </label>
              <div className="flex items-center">
                <label className="flex items-center cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={buyInputs.mortgageInterestDeduction}
                      onChange={(e) => handleInputChange("mortgageInterestDeduction", e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className={`block w-8 h-4 rounded-full transition-colors ${
                        buyInputs.mortgageInterestDeduction ? "bg-primary-300" : "bg-gray-200"
                      }`}
                    ></div>
                    <div
                      className={`dot absolute left-0.5 top-0.5 bg-white w-3 h-3 rounded-full transition-transform ${
                        buyInputs.mortgageInterestDeduction ? "translate-x-4 bg-primary-500" : ""
                      }`}
                    ></div>
                  </div>
                </label>
              </div>
            </div>

            {/* Marginal Tax Rate (shown when deduction enabled) */}
            {buyInputs.mortgageInterestDeduction && (
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-dark-600 flex items-center">
                  {t("inputs.buy.marginalTaxRate")}
                  <div className="relative group ml-1">
                    <i className="fas fa-info-circle text-primary-400 text-xs"></i>
                    <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-56 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                      {t("inputs.buy.marginalTaxRateTip")}
                    </div>
                  </div>
                </label>
                <div className="flex space-x-2 items-center">
                  <input
                    type="number"
                    value={getDisplayValue("marginalTaxRate")}
                    onChange={(e) => handleNumberInputChange("marginalTaxRate", e.target.value, (val) => Number(val))}
                    onBlur={() => handleNumberInputBlur("marginalTaxRate", (val) => Number(val))}
                    className="w-14 p-1 text-xs text-center border border-gray-200 rounded-lg focus:outline-none bg-white"
                    min="0"
                    max="100"
                  />
                  <span className="text-xs text-dark-500">%</span>
                </div>
              </div>
            )}

            {/* Property Sale Tax Rate */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-medium text-dark-600 flex items-center">
                  {t("inputs.buy.capitalGainsTax")}
                  <div className="relative group ml-1">
                    <i className="fas fa-info-circle text-primary-400 text-xs"></i>
                    <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-64 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                      {t("inputs.buy.capitalGainsTaxTip")}
                    </div>
                  </div>
                </label>
              </div>

              <ButtonGroup
                options={PROPERTY_SALE_TAX_MODES.map((mode) => ({
                  value: mode,
                  label: t(`inputs.buy.saleTaxModes.${mode}`),
                }))}
                value={
                  buyInputs.propertySaleTaxMode ??
                  (buyInputs.longTermCapitalGainsTaxRateProperty === 1
                    ? "deemed_1pct"
                    : buyInputs.longTermCapitalGainsTaxRateProperty > 0
                    ? "gain_20pct"
                    : "exempt")
                }
                onChange={(value) => handleInputChange("propertySaleTaxMode", value)}
                className="grid grid-cols-3 gap-2"
                buttonClassName="px-2 py-1.5 rounded-lg text-xs font-medium transition-colors"
                activeClassName="bg-primary-500 text-white"
                inactiveClassName="bg-gray-200 text-dark-600 hover:bg-gray-300"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tab Switch Button */}
      {onSwitchToRent && (
        <div className="pt-4 border-t border-gray-100">
          <button
            onClick={onSwitchToRent}
            className="w-full py-2.5 px-4 text-secondary-600 font-medium rounded-lg border border-secondary-200 bg-secondary-50 hover:bg-secondary-100 transition duration-200 flex items-center justify-center"
          >
            <i className="fas fa-exchange-alt mr-2"></i>
            {t("inputs.buy.switchToRent")}
          </button>
        </div>
      )}

      {/* Calculation Status */}
      <CalculationStatus />
    </div>
  );
}
