import { useTranslation } from "react-i18next";
import { useApp } from "../../contexts";
import { useCalculations } from "../../hooks/useCalculations";
import { formatCurrency } from "../../lib/inputUtils";

export default function NetWorthExplanation() {
  const { t, i18n } = useTranslation();
  const { state } = useApp();
  const { buyInputs, rentInputs, appSettings } = state;
  const calculations = useCalculations();

  // Get the target year result
  const targetResult = calculations.getResultsForYear(appSettings.projectionYears);

  // Calculate future home value
  const futureHomeValue =
    targetResult?.buy.propertyValue ??
    buyInputs.propertyPrice * Math.pow(1 + buyInputs.homeAppreciationCagr / 100, appSettings.projectionYears);

  // Get net worth values from calculations
  const comparison = calculations.getNetWorthComparison(appSettings.projectionYears, state.appSettings.showCashOut);
  const buyNetWorth = comparison.buy;
  const rentNetWorth = comparison.rent;
  const isZh = i18n.language.startsWith("zh");

  const fmt = (amount: number) => formatCurrency(amount, i18n.language);

  return (
    <>
      <p className="text-xl md:text-2xl leading-snug text-dark-700 mb-3 tracking-tight">
        {isZh ? (
          <>
            如果你今天购买一套价值
            <span className="font-semibold text-primary-700 tabular-nums">{fmt(buyInputs.propertyPrice)}</span>
            的房子（首付 {buyInputs.downPaymentPercentage}%），经过 {appSettings.projectionYears} 年市值变为
            <span className="font-semibold text-primary-700 tabular-nums">{fmt(futureHomeValue)}</span>
            ，你的净资产将达到
            <span className="font-semibold text-primary-700 tabular-nums">{fmt(buyNetWorth)}</span>。
          </>
        ) : (
          <>
            {`${t("hero.explanation.buyPrefix")} ${fmt(buyInputs.propertyPrice)} ${t("hero.explanation.buyMiddle")} ${
              buyInputs.downPaymentPercentage
            }% ${t("hero.explanation.buyDownPayment")} `}
            <span className="font-semibold text-primary-700 tabular-nums">{fmt(futureHomeValue)}</span>{" "}
            {t("hero.explanation.buyMiddle2")} <span className="font-semibold text-dark-900">{appSettings.projectionYears}</span>{" "}
            {t("hero.explanation.buySuffix")}{" "}
            <span className="font-semibold text-primary-700 tabular-nums">{fmt(buyNetWorth)}</span>.
          </>
        )}
      </p>

      <p className="text-xl md:text-2xl leading-snug text-dark-700 mb-6 tracking-tight">
        {isZh ? (
          <>
            如果你每月支付 {fmt(rentInputs.currentMonthlyRentAmount)} 租金并将差额用于投资，你的净资产将达到
            <span className="font-semibold text-secondary-700 tabular-nums">{fmt(rentNetWorth)}</span>。
          </>
        ) : (
          <>
            {`${t("hero.explanation.rentPrefix")} ${fmt(rentInputs.currentMonthlyRentAmount)}${t("hero.explanation.rentSuffix")}, `}
            <span className="font-semibold text-secondary-700 tabular-nums">{fmt(rentNetWorth)}</span>.
          </>
        )}
      </p>
    </>
  );
}
