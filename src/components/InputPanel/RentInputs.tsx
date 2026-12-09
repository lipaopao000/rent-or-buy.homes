import { useTranslation } from "react-i18next";
import { useApp, type RentInputs as RentInputsType, type InvestmentOption } from "../../contexts";
import {
  useInputHandlers,
  formatSliderCurrency,
  parseFormattedNumber,
  type InputValidationConfig,
} from "../../lib/inputUtils";
import { SLIDER_LIMITS, INVESTMENT_OPTIONS, TAX_RATES, VALIDATION_LIMITS } from "../../lib/constants";
import { SliderInput, ButtonGroup } from "./shared";
import CalculationStatus from "./CalculationStatus";

interface RentInputsProps {
  onSwitchToBuy?: () => void;
}

export default function RentInputs({ onSwitchToBuy }: RentInputsProps) {
  const { t, i18n } = useTranslation();
  const { state, dispatch, updateRentInput } = useApp();
  const { rentInputs, buyInputs } = state;
  const includeOpportunityCost = state.appSettings.includeOpportunityCost;
  const isZh = i18n.language.startsWith("zh");

  const validationConfig: InputValidationConfig<RentInputsType> = {
    currentMonthlyRentAmount: VALIDATION_LIMITS.MONTHLY_RENT,
    rentGrowthRateAnnual: VALIDATION_LIMITS.GROWTH_RATE,
    customInvestmentReturn: VALIDATION_LIMITS.INVESTMENT_RETURN,
    longTermCapitalGainsTaxRateInvestment: VALIDATION_LIMITS.PERCENTAGE,
  };

  const clampInvestmentReturn = (value: number) =>
    Math.max(SLIDER_LIMITS.INVESTMENT_RETURN.MIN, Math.min(SLIDER_LIMITS.INVESTMENT_RETURN.MAX, value));

  const {
    inputValues,
    setInputValues,
    handleInputChange,
    handleNumberInputChange,
    handleNumberInputBlur,
    getDisplayValue,
    formatDisplayValue,
  } = useInputHandlers(
    rentInputs as unknown as Record<string, unknown>,
    updateRentInput as (field: string, value: unknown) => void,
    validationConfig
  );

  // Dynamic slider limits based on user input
  const getSliderLimits = (field: keyof RentInputsType, currentValue: number) => {
    const currentNum = typeof currentValue === "string" ? parseFormattedNumber(currentValue) : currentValue;

    switch (field) {
      case "currentMonthlyRentAmount": {
        const min = Math.min(SLIDER_LIMITS.MONTHLY_RENT.MIN, currentNum);
        const max = Math.max(SLIDER_LIMITS.MONTHLY_RENT.MAX, currentNum);
        return {
          min,
          max,
          step: SLIDER_LIMITS.MONTHLY_RENT.STEP,
          minLabel: formatSliderCurrency(min, i18n.language),
          maxLabel: formatSliderCurrency(max, i18n.language),
        };
      }
      case "rentGrowthRateAnnual": {
        const min = Math.min(SLIDER_LIMITS.RENT_GROWTH.MIN, currentNum);
        const max = Math.max(SLIDER_LIMITS.RENT_GROWTH.MAX, currentNum);
        return {
          min,
          max,
          step: SLIDER_LIMITS.RENT_GROWTH.STEP,
          minLabel: `${min}%`,
          maxLabel: `${max}%`,
        };
      }
      default:
        return null;
    }
  };

  const getInvestmentReturnRate = () => {
    if (rentInputs.selectedInvestmentOption === "Custom") {
      return rentInputs.customInvestmentReturn;
    }
    return INVESTMENT_OPTIONS[rentInputs.selectedInvestmentOption].returnRate;
  };

  const handleSameAsAppreciationChange = (checked: boolean) => {
    handleInputChange("sameAsHomeAppreciation", checked);
    if (checked) {
      handleInputChange("rentGrowthRateAnnual", buyInputs.homeAppreciationCagr);
    }
  };

  return (
    <div className="space-y-6">
      {/* Monthly Rent */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-dark-700">{t("inputs.rent.monthlyRent")}</label>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-dark-500">¥</span>
            <input
              type="text"
              value={formatDisplayValue("currentMonthlyRentAmount", ["currentMonthlyRentAmount"], i18n.language)}
              onChange={(e) => {
                const rawValue = e.target.value.replace(/,/g, "");
                handleNumberInputChange("currentMonthlyRentAmount", rawValue, (val) => parseFormattedNumber(val));
              }}
              onBlur={() => handleNumberInputBlur("currentMonthlyRentAmount", (val) => parseFormattedNumber(val))}
              className="w-24 px-2 py-1 text-sm font-semibold text-secondary-700 bg-secondary-100 border border-secondary-200 rounded-lg focus:outline-none text-center"
              placeholder={isZh ? "3600" : "3,600"}
            />
          </div>
        </div>
        {(() => {
          const limits = getSliderLimits("currentMonthlyRentAmount", rentInputs.currentMonthlyRentAmount);
          return (
            <SliderInput
              value={rentInputs.currentMonthlyRentAmount}
              onChange={(value) => handleInputChange("currentMonthlyRentAmount", value)}
              min={limits?.min ?? SLIDER_LIMITS.MONTHLY_RENT.MIN}
              max={limits?.max ?? SLIDER_LIMITS.MONTHLY_RENT.MAX}
              step={limits?.step ?? SLIDER_LIMITS.MONTHLY_RENT.STEP}
              minLabel={limits?.minLabel ?? formatSliderCurrency(SLIDER_LIMITS.MONTHLY_RENT.MIN, i18n.language)}
              maxLabel={limits?.maxLabel ?? formatSliderCurrency(SLIDER_LIMITS.MONTHLY_RENT.MAX, i18n.language)}
              className="custom-range-secondary"
            />
          );
        })()}
      </div>

      {/* Rent Increase */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-dark-700">{t("inputs.rent.rentIncrease")}</label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={getDisplayValue("rentGrowthRateAnnual")}
              onChange={(e) => handleNumberInputChange("rentGrowthRateAnnual", e.target.value, (val) => Number(val))}
              onBlur={() => handleNumberInputBlur("rentGrowthRateAnnual", (val) => Number(val))}
              className={`w-16 px-2 py-1 text-sm font-semibold text-secondary-700 bg-secondary-100 border border-secondary-200 rounded-lg focus:outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                rentInputs.sameAsHomeAppreciation ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={rentInputs.sameAsHomeAppreciation}
              min="-20"
              max="50"
              step="0.5"
            />
            <span className="text-xs text-dark-500">%</span>
          </div>
        </div>
        {(() => {
          const limits = getSliderLimits("rentGrowthRateAnnual", rentInputs.rentGrowthRateAnnual);
          return (
            <>
              <input
                type="range"
                min={limits?.min ?? -5}
                max={limits?.max ?? 10}
                value={rentInputs.rentGrowthRateAnnual}
                step="0.5"
                className={`custom-range-secondary ${
                  rentInputs.sameAsHomeAppreciation ? "opacity-50 cursor-not-allowed" : ""
                }`}
                disabled={rentInputs.sameAsHomeAppreciation}
                onChange={(e) => handleInputChange("rentGrowthRateAnnual", Number(e.target.value))}
              />
              <div className="flex justify-between text-xs text-dark-400 mt-1">
                <span>{limits?.minLabel ?? "-5%"}</span>
                <span>{limits?.maxLabel ?? "10%"}</span>
              </div>
            </>
          );
        })()}
        <div className="mt-2 flex items-center">
          <input
            type="checkbox"
            id="sameAsAppreciationRate"
            checked={rentInputs.sameAsHomeAppreciation}
            onChange={(e) => handleSameAsAppreciationChange(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="sameAsAppreciationRate" className="text-xs text-dark-500">
            {t("inputs.rent.sameAsAppreciation")}
          </label>
        </div>
      </div>

      {!includeOpportunityCost && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-center justify-between gap-2">
          <span className="leading-relaxed">{t("inputs.rent.opportunityCostDisabledNotice")}</span>
          <button
            type="button"
            onClick={() => dispatch({ type: "TOGGLE_OPPORTUNITY_COST" })}
            className="px-2.5 py-1 rounded-md bg-amber-600 text-white font-medium hover:bg-amber-700 whitespace-nowrap flex-shrink-0"
          >
            {t("inputs.rent.enableOpportunityCost")}
          </button>
        </div>
      )}

      {/* Investment Options */}
      <div className={!includeOpportunityCost ? "opacity-50" : ""}>
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-dark-700 flex items-center">
            {t("inputs.rent.investmentReturn")}
            <div className="relative group ml-1">
              <i className="fas fa-info-circle text-secondary-400 text-xs"></i>
              <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-60 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                {t("inputs.rent.investmentReturnTip")}
              </div>
            </div>
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={
                inputValues["investmentReturn"] !== undefined
                  ? inputValues["investmentReturn"]
                  : getInvestmentReturnRate()
              }
              onChange={(e) => {
                const value = e.target.value;
                setInputValues((prev) => ({ ...prev, investmentReturn: value }));

                if (value !== "" && !isNaN(Number(value))) {
                  const numValue = clampInvestmentReturn(Number(value));
                  if (rentInputs.selectedInvestmentOption !== "Custom") {
                    handleInputChange("selectedInvestmentOption", "Custom");
                  }
                  handleInputChange("customInvestmentReturn", numValue);
                }
              }}
              onBlur={() => {
                const localValue = inputValues["investmentReturn"];
                if (localValue === "" || isNaN(Number(localValue))) {
                  setInputValues((prev) => {
                    const newState = { ...prev };
                    delete newState["investmentReturn"];
                    return newState;
                  });
                } else {
                  const numValue = clampInvestmentReturn(Number(localValue));
                  if (rentInputs.selectedInvestmentOption !== "Custom") {
                    handleInputChange("selectedInvestmentOption", "Custom");
                  }
                  handleInputChange("customInvestmentReturn", numValue);
                  setInputValues((prev) => {
                    const newState = { ...prev };
                    delete newState["investmentReturn"];
                    return newState;
                  });
                }
              }}
              className="w-16 px-2 py-1 text-sm font-semibold text-secondary-700 bg-secondary-100 border border-secondary-200 rounded-lg focus:outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              min={SLIDER_LIMITS.INVESTMENT_RETURN.MIN}
              max={SLIDER_LIMITS.INVESTMENT_RETURN.MAX}
              step={SLIDER_LIMITS.INVESTMENT_RETURN.STEP}
            />
            <span className="text-xs text-dark-500">%</span>
          </div>
        </div>

        {/* Investment Type Buttons */}
        <ButtonGroup
          options={(Object.keys(INVESTMENT_OPTIONS) as InvestmentOption[]).map((key) => ({
            value: key,
            label: `${isZh ? INVESTMENT_OPTIONS[key].name : INVESTMENT_OPTIONS[key].nameEn}${
              key !== "Custom" ? ` (${INVESTMENT_OPTIONS[key].returnRate}%)` : ""
            }`,
          }))}
          value={rentInputs.selectedInvestmentOption}
          onChange={(value) => handleInputChange("selectedInvestmentOption", value)}
          className="grid grid-cols-2 gap-2 mb-3"
          activeClassName="bg-secondary-500 text-white"
          buttonClassName="text-xs font-medium px-2 py-2 rounded-lg"
        />

        {/* Investment Option Description */}
        {rentInputs.selectedInvestmentOption !== "Custom" && (
          <div className="text-2xs text-dark-400 leading-relaxed">
            <p>{t("inputs.rent.investmentOptionDesc")}</p>
          </div>
        )}

        {/* Custom Investment Return Slider */}
        {rentInputs.selectedInvestmentOption === "Custom" && (
          <div className="mt-3">
            <input
              type="range"
              min={SLIDER_LIMITS.INVESTMENT_RETURN.MIN}
              max={SLIDER_LIMITS.INVESTMENT_RETURN.MAX}
              value={rentInputs.customInvestmentReturn}
              step={SLIDER_LIMITS.INVESTMENT_RETURN.STEP}
              className="custom-range-secondary"
              onChange={(e) => handleInputChange("customInvestmentReturn", Number(e.target.value))}
            />
            <div className="flex justify-between text-xs text-dark-400 mt-1">
              <span>{SLIDER_LIMITS.INVESTMENT_RETURN.MIN}%</span>
              <span>{SLIDER_LIMITS.INVESTMENT_RETURN.MAX}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Capital Gains Tax Rate */}
      <div className={!includeOpportunityCost ? "opacity-50" : ""}>
        <div className="flex justify-between mb-3">
          <label className="text-sm font-medium text-dark-700 flex items-center">
            {t("inputs.rent.capitalGainsTax")}
            <div className="relative group ml-1">
              <i className="fas fa-info-circle text-secondary-400 text-xs"></i>
              <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-64 p-2 bg-dark-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                {t("inputs.rent.capitalGainsTaxTip")}
              </div>
            </div>
          </label>
        </div>

        {/* Tax Rate Selection Buttons */}
        <ButtonGroup
          options={TAX_RATES.CAPITAL_GAINS.map((rate) => ({
            value: rate,
            label: `${rate}%`,
          }))}
          value={rentInputs.longTermCapitalGainsTaxRateInvestment}
          onChange={(value) => handleInputChange("longTermCapitalGainsTaxRateInvestment", value)}
          className="grid grid-cols-4 gap-2"
          activeClassName="bg-secondary-500 text-white"
          inactiveClassName="bg-gray-100 text-dark-600 hover:bg-gray-200"
        />
      </div>

      {/* Tab Switch Button */}
      {onSwitchToBuy && (
        <div className="pt-4 border-t border-gray-100">
          <button
            onClick={onSwitchToBuy}
            className="w-full py-2.5 px-4 text-primary-600 font-medium rounded-lg border border-primary-200 bg-primary-50 hover:bg-primary-100 transition duration-200 flex items-center justify-center"
          >
            <i className="fas fa-exchange-alt mr-2"></i>
            {t("inputs.rent.switchToBuy")}
          </button>
        </div>
      )}

      {/* Calculation Status */}
      <CalculationStatus />
    </div>
  );
}
