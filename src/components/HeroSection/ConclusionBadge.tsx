import { useTranslation } from "react-i18next";
import { useApp } from "../../contexts";
import { useCalculations } from "../../hooks/useCalculations";
import { formatCurrency } from "../../lib/inputUtils";

export default function ConclusionBadge() {
  const { t, i18n } = useTranslation();
  const { state } = useApp();
  const calculations = useCalculations();
  const includeOpportunityCost = state.appSettings.includeOpportunityCost;

  // Determine which option is better based on actual calculations
  const comparison = calculations.getNetWorthComparison(
    state.appSettings.projectionYears,
    state.appSettings.showCashOut
  );
  const betterOption = comparison.buy > comparison.rent ? "buy" : "rent";
  const difference = Math.abs(comparison.buy - comparison.rent);

  const isBuyBetter = betterOption === "buy";
  const isZh = i18n.language.startsWith("zh");
  const formattedDiff = formatCurrency(difference, i18n.language);

  const zhMetricText = includeOpportunityCost
    ? `${isBuyBetter ? t("hero.conclusion.buying") : t("hero.conclusion.renting")}相比${
        isBuyBetter ? t("hero.conclusion.renting") : t("hero.conclusion.buying")
      }会让你在${state.appSettings.projectionYears}年后的净资产多 ${formattedDiff}`
    : `${isBuyBetter ? t("hero.conclusion.buying") : t("hero.conclusion.renting")}相比${
        isBuyBetter ? t("hero.conclusion.renting") : t("hero.conclusion.buying")
      }在${state.appSettings.projectionYears}年后的${t("hero.conclusion.netGainLabel")} ${formattedDiff}`;

  const enMetricText = includeOpportunityCost
    ? `${isBuyBetter ? t("hero.conclusion.buying") : t("hero.conclusion.renting")} ${t(
        "hero.conclusion.winsByLabel"
      )} ${formattedDiff} ${t("hero.conclusion.overLabel")} ${
        state.appSettings.projectionYears
      } ${t("hero.conclusion.yearsLabel")}`
    : `${isBuyBetter ? t("hero.conclusion.buying") : t("hero.conclusion.renting")} ${t(
        "hero.conclusion.winsByLabel"
      )} ${formattedDiff} ${t("hero.conclusion.netGainLabel")} ${t("hero.conclusion.overLabel")} ${
        state.appSettings.projectionYears
      } ${t("hero.conclusion.yearsLabel")}`;

  return (
    <div
      className={`${
        isBuyBetter
          ? "bg-primary-50 text-primary-800 ring-primary-200"
          : "bg-secondary-50 text-secondary-800 ring-secondary-200"
      } inline-flex rounded-xl sm:rounded-full px-4 py-1.5 mb-5 ring-1 ring-inset`}
    >
      <div className="flex items-center gap-2 text-sm sm:text-base font-semibold tabular-nums">
        <i
          className={`fas fa-trophy text-sm ${isBuyBetter ? "text-primary-600" : "text-secondary-600"}`}
          aria-hidden="true"
        ></i>
        <span>{isZh ? zhMetricText : enMetricText}</span>
      </div>
    </div>
  );
}
