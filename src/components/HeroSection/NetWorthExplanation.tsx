import { useTranslation } from "react-i18next";
import { useApp } from "../../contexts";
import { useCalculations } from "../../hooks/useCalculations";
import { formatCurrency } from "../../lib/inputUtils";

export default function NetWorthExplanation() {
  const { t, i18n } = useTranslation();
  const { state } = useApp();
  const { buyInputs, rentInputs, appSettings } = state;
  const calculations = useCalculations();
  const includeOpportunityCost = appSettings.includeOpportunityCost;

  // Get the target year result
  const targetResult = calculations.getResultsForYear(appSettings.projectionYears);

  // Calculate future home value
  const futureHomeValue =
    targetResult?.buy.propertyValue ??
    buyInputs.propertyPrice * Math.pow(1 + buyInputs.homeAppreciationCagr / 100, appSettings.projectionYears);

  // Get net worth (or net gain/loss) values from calculations
  const comparison = calculations.getNetWorthComparison(appSettings.projectionYears, state.appSettings.showCashOut);
  const buyNetWorth = comparison.buy;
  const rentNetWorth = comparison.rent;
  const cumulativeBuySpent = targetResult?.buy.cumulativeCashOutflow ?? 0;
  const cumulativeRentSpent = targetResult?.rent.cumulativeCashOutflow ?? 0;
  const isZh = i18n.language.startsWith("zh");
  const showCashOut = appSettings.showCashOut;

  const fmt = (amount: number) => formatCurrency(amount, i18n.language);

  if (!includeOpportunityCost) {
    return (
      <>
        <p className="text-xl md:text-2xl leading-snug text-dark-700 mb-3 tracking-tight">
          {isZh ? (
            <>
              如果你今天购买一套价值
              <span className="font-semibold text-primary-700 tabular-nums">{fmt(buyInputs.propertyPrice)}</span>
              的房子，{appSettings.projectionYears} 年后市值变为
              <span className="font-semibold text-primary-700 tabular-nums">{fmt(futureHomeValue)}</span>
              ，期间累计现金支出{" "}
              <span className="font-semibold text-dark-900 tabular-nums">{fmt(cumulativeBuySpent)}</span>
              ，{showCashOut ? "扣除支出、剩余贷款及卖房费用与税费后的净损益为" : "扣除支出与剩余贷款后的净损益为"}
              <span className="font-semibold text-primary-700 tabular-nums">{fmt(buyNetWorth)}</span>。
            </>
          ) : (
            <>
              If you buy a <span className="font-semibold text-primary-700 tabular-nums">{fmt(buyInputs.propertyPrice)}</span>{" "}
              home today and it reaches{" "}
              <span className="font-semibold text-primary-700 tabular-nums">{fmt(futureHomeValue)}</span> in{" "}
              {appSettings.projectionYears} years after spending{" "}
              <span className="font-semibold text-dark-900 tabular-nums">{fmt(cumulativeBuySpent)}</span>, your net gain/loss{" "}
              {showCashOut
                ? "after remaining loan, selling fees, and sale taxes is "
                : "after remaining loan is "}
              <span className="font-semibold text-primary-700 tabular-nums">{fmt(buyNetWorth)}</span>.
            </>
          )}
        </p>

        <p className="text-xl md:text-2xl leading-snug text-dark-700 mb-6 tracking-tight">
          {isZh ? (
            <>
              如果你以每月 {fmt(rentInputs.currentMonthlyRentAmount)} 起租房（不计算差额投资机会成本），{appSettings.projectionYears} 年累计房租支出{" "}
              <span className="font-semibold text-secondary-700 tabular-nums">{fmt(cumulativeRentSpent)}</span>
              ，净损益为
              <span className="font-semibold text-secondary-700 tabular-nums">{fmt(rentNetWorth)}</span>。
            </>
          ) : (
            <>
              If you rent starting at {fmt(rentInputs.currentMonthlyRentAmount)}/mo without opportunity-cost investing, your{" "}
              {appSettings.projectionYears}-year net gain/loss is{" "}
              <span className="font-semibold text-secondary-700 tabular-nums">{fmt(rentNetWorth)}</span>.
            </>
          )}
        </p>
      </>
    );
  }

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
