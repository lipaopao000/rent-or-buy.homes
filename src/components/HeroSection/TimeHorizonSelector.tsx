import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useApp } from "../../contexts";
import { PROJECTION_HORIZONS } from "../../lib/constants";

export default function TimeHorizonSelector() {
  const { t } = useTranslation();
  const { state, dispatch } = useApp();
  const [showOpportunityHelp, setShowOpportunityHelp] = useState(false);
  const currentYears = state.appSettings.projectionYears;
  const includeOpportunityCost = state.appSettings.includeOpportunityCost;

  const handleYearChange = (years: number) => {
    dispatch({ type: "SET_PROJECTION_YEARS", years });
  };

  return (
    <div className="mb-6">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span className="text-sm font-medium text-dark-500">{t("hero.timeHorizon.label")}</span>
          <div
            className="flex flex-wrap bg-dark-100 rounded-lg p-1 gap-0.5"
            role="group"
            aria-label={t("hero.timeHorizon.label")}
          >
            {PROJECTION_HORIZONS.map((years) => (
              <button
                key={years}
                onClick={() => handleYearChange(years)}
                aria-pressed={currentYears === years}
                className={`px-2.5 sm:px-3 py-1 text-sm font-medium whitespace-nowrap rounded-md transition focus:outline-none ${
                  currentYears === years
                    ? "bg-dark-900 text-white shadow-sm"
                    : "text-dark-600 hover:bg-dark-200 active:bg-dark-300"
                }`}
              >
                {t(`hero.timeHorizon.options.${years}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Opportunity Cost Toggle */}
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeOpportunityCost}
              onChange={() => dispatch({ type: "TOGGLE_OPPORTUNITY_COST" })}
              className="sr-only peer"
              aria-label={t("hero.opportunityCost.label")}
            />
            <div
              className={`relative w-9 h-5 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-secondary-500 peer-focus-visible:ring-offset-2 ${
                includeOpportunityCost ? "bg-secondary-500" : "bg-gray-300"
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                  includeOpportunityCost ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </div>
            <span className="ml-2 text-xs sm:text-sm font-medium text-dark-600">
              {t("hero.opportunityCost.label")}
            </span>
          </label>
          <button
            type="button"
            onClick={() => setShowOpportunityHelp((prev) => !prev)}
            aria-expanded={showOpportunityHelp}
            aria-label={t("hero.opportunityCost.helpLabel")}
            title={t("hero.opportunityCost.tooltip")}
            className="text-dark-400 hover:text-dark-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 rounded-full p-0.5 transition-colors"
          >
            <i className="fas fa-info-circle text-xs" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      {showOpportunityHelp && (
        <div className="mt-2.5 rounded-lg bg-dark-50 border border-dark-200/70 px-3 py-2 text-xs text-dark-600 leading-relaxed">
          {t("hero.opportunityCost.tooltip")}
        </div>
      )}
    </div>
  );
}
