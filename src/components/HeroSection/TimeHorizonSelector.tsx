import { useTranslation } from "react-i18next";
import { useApp } from "../../contexts";
import { PROJECTION_HORIZONS } from "../../lib/constants";

export default function TimeHorizonSelector() {
  const { t } = useTranslation();
  const { state, dispatch } = useApp();
  const currentYears = state.appSettings.projectionYears;

  const handleYearChange = (years: number) => {
    dispatch({ type: "SET_PROJECTION_YEARS", years });
  };

  return (
    <div className="mb-6">
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
        <span className="text-sm font-medium text-dark-500">{t("hero.timeHorizon.label")}</span>
        <div className="flex flex-wrap bg-dark-100 rounded-lg p-1 gap-0.5" role="group" aria-label={t("hero.timeHorizon.label")}>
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
    </div>
  );
}
