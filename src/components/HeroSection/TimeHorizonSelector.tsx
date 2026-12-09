import { useTranslation } from "react-i18next";
import { useApp } from "../../contexts";
import { PROJECTION_HORIZONS } from "../../lib/constants";

export default function TimeHorizonSelector() {
  const { t } = useTranslation();
  const { state, dispatch } = useApp();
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
              className="sr-only"
              aria-label={t("hero.opportunityCost.label")}
            />
            <div className="relative">
              <div
                className={`w-9 h-5 rounded-full transition-colors ${
                  includeOpportunityCost ? "bg-secondary-500" : "bg-gray-300"
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                    includeOpportunityCost ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </div>
            </div>
            <span className="ml-2 text-xs sm:text-sm font-medium text-dark-600">
              {t("hero.opportunityCost.label")}
            </span>
          </label>
          <div className="relative group">
            <i className="fas fa-info-circle text-dark-400 text-xs cursor-help" aria-hidden="true"></i>
            <div className="absolute bottom-full mb-2 right-0 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 w-64 p-2.5 bg-dark-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-20 leading-relaxed shadow-lg">
              {t("hero.opportunityCost.tooltip")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
