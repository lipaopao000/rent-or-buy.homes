"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import type { Props as ReactApexChartProps } from "react-apexcharts";
import { useTranslation } from "react-i18next";
import { useCalculations } from "../../hooks/useCalculations";
import { useApp } from "../../contexts";
import { theme } from "../../lib/design-system";
import { formatCurrency } from "../../lib/inputUtils";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
}) as ComponentType<ReactApexChartProps>;

interface NetWorthChartProps {
  className?: string;
}

export default function NetWorthChart({ className = "" }: NetWorthChartProps) {
  const { t, i18n } = useTranslation();
  const { state, dispatch } = useApp();
  const { results } = useCalculations();
  const showCashOut = state.appSettings.showCashOut;
  const includeOpportunityCost = state.appSettings.includeOpportunityCost;

  // Prepare chart data
  const years = results.yearlyResults.map((r) => r.year);
  const buyData = results.yearlyResults.map((r) =>
    showCashOut ? r.buy.netAssetValueCashOut : r.buy.netAssetValueNotCashOut
  );
  const rentData = results.yearlyResults.map((r) =>
    showCashOut ? r.rent.netAssetValueCashOut : r.rent.netAssetValueNotCashOut
  );

  const formatYAxis = (value: number) => formatCurrency(value, i18n.language);
  const formatXAxis = (value: string) => theme.formatters.yearAxisLabel(value, years.length);

  const chartOptions: ApexOptions = {
    chart: {
      type: "area",
      height: 400,
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: false,
      },
      background: "transparent",
      fontFamily: 'Montserrat, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },
    colors: ["#3b82f6", "#10b981"],
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0.1,
        stops: [0, 90, 100],
      },
    },
    stroke: {
      curve: "monotoneCubic",
      width: 3,
    },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 5,
      xaxis: {
        lines: {
          show: false,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "right",
      fontSize: "14px",
      fontWeight: 500,
      itemMargin: {
        horizontal: 10,
        vertical: 0,
      },
      markers: {
        size: 8,
        strokeWidth: 0,
        shape: "circle",
        offsetX: -4,
      },
    },
    xaxis: {
      categories: years,
      title: {
        text: t("charts.netWorth.years"),
        style: {
          fontSize: "14px",
          fontWeight: 600,
          color: "#64748b",
        },
      },
      labels: {
        style: {
          fontSize: "12px",
          colors: "#64748b",
        },
        rotate: 0,
        hideOverlappingLabels: false,
        formatter: formatXAxis,
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      title: {
        text: t(includeOpportunityCost ? "charts.netWorth.netWorthLabel" : "charts.netWorth.netGainLabel"),
        style: {
          fontSize: "14px",
          fontWeight: 600,
          color: "#64748b",
        },
      },
      labels: {
        style: {
          fontSize: "12px",
          colors: "#64748b",
        },
        formatter: formatYAxis,
      },
    },
    tooltip: {
      theme: "light",
      shared: true,
      intersect: false,
      custom: function ({ series, dataPointIndex }) {
        const year = years[dataPointIndex];
        const buyValue = series[0][dataPointIndex];
        const rentValue = series[1][dataPointIndex];

        const sortedData = [
          { name: t("charts.netWorth.buySeriesName"), value: buyValue, color: theme.colors.buy.primary },
          {
            name: t(includeOpportunityCost ? "charts.netWorth.rentSeriesName" : "charts.netWorth.rentOnlySeriesName"),
            value: rentValue,
            color: theme.colors.rent.primary,
          },
        ].sort((a, b) => b.value - a.value);

        const createTooltipItem = (color: string, label: string, value: number) => `
          <div style="${theme.tooltipStyles.item}">
            <div style="${theme.tooltipStyles.colorDot(color)}"></div>
            <div style="${theme.tooltipStyles.itemText}">
              <span style="${theme.tooltipStyles.label}">${label}:</span>
              <span style="${theme.tooltipStyles.value}">${theme.formatters.currency(value, i18n.language)}</span>
            </div>
          </div>
        `;

        return `
          <div style="${theme.tooltipStyles.container}">
            <div style="${theme.tooltipStyles.title}">${t("charts.netWorth.yearPrefix")}${year}${t("charts.netWorth.yearSuffix")}</div>
            ${sortedData.map((item) => createTooltipItem(item.color, item.name, item.value)).join("")}
          </div>
        `;
      },
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: {
            height: 380,
          },
          legend: {
            position: "bottom",
            horizontalAlign: "center",
            fontSize: "12px",
            fontWeight: "500",
            itemMargin: {
              horizontal: 8,
              vertical: 4,
            },
            markers: {
              size: 6,
              strokeWidth: 0,
              shape: "circle",
              offsetX: -2,
            },
          },
          xaxis: {
            categories: years,
            title: {
              text: t("charts.netWorth.years"),
              style: {
                fontSize: "12px",
                fontWeight: 600,
                color: "#64748b",
              },
            },
            labels: {
              style: {
                fontSize: "11px",
                colors: "#64748b",
              },
              rotate: 0,
              hideOverlappingLabels: false,
              formatter: formatXAxis,
            },
          },
          yaxis: {
            title: {
              text: t(includeOpportunityCost ? "charts.netWorth.netWorthLabel" : "charts.netWorth.netGainLabel"),
              style: {
                fontSize: "12px",
                fontWeight: 600,
                color: "#64748b",
              },
            },
            labels: {
              style: {
                fontSize: "10px",
                colors: "#64748b",
              },
              formatter: formatYAxis,
            },
          },
        },
      },
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 380,
          },
          legend: {
            position: "bottom",
            horizontalAlign: "center",
            fontSize: "12px",
            fontWeight: "500",
            itemMargin: {
              horizontal: 6,
              vertical: 6,
            },
            markers: {
              size: 5,
              strokeWidth: 0,
              shape: "circle",
              offsetX: -2,
            },
          },
          xaxis: {
            categories: years,
            title: {
              text: t("charts.netWorth.years"),
              style: {
                fontSize: "11px",
                fontWeight: 600,
                color: "#64748b",
              },
            },
            labels: {
              style: {
                fontSize: "10px",
                colors: "#64748b",
              },
              rotate: 0,
              hideOverlappingLabels: false,
              formatter: formatXAxis,
            },
          },
          yaxis: {
            title: {
              text: t(includeOpportunityCost ? "charts.netWorth.netWorthLabel" : "charts.netWorth.netGainLabel"),
              style: {
                fontSize: "12px",
                fontWeight: 600,
                color: "#64748b",
              },
            },
            labels: {
              style: {
                fontSize: "10px",
                colors: "#64748b",
              },
              formatter: formatYAxis,
            },
          },
        },
      },
    ],
  };

  const series = [
    {
      name: t("charts.netWorth.buySeriesName"),
      data: buyData,
    },
    {
      name: t(includeOpportunityCost ? "charts.netWorth.rentSeriesName" : "charts.netWorth.rentOnlySeriesName"),
      data: rentData,
    },
  ];

  const noteText = includeOpportunityCost
    ? showCashOut
      ? t("charts.netWorth.cashOutNote")
      : t("charts.netWorth.netWorthNote")
    : showCashOut
    ? t("charts.netWorth.directCashOutNote")
    : t("charts.netWorth.directNetWorthNote");

  return (
    <div className={`card p-6 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-dark-800 mb-2">
            {t(includeOpportunityCost ? "charts.netWorth.title" : "charts.netWorth.directTitle")}
          </h3>
          <p className="text-sm text-dark-500">
            {includeOpportunityCost
              ? t("charts.netWorth.description")
              : showCashOut
              ? t("charts.netWorth.directCashOutDescription")
              : t("charts.netWorth.directDescription")}
          </p>
        </div>

        <div className="flex items-center mt-4 sm:mt-0">
          <label className="inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={showCashOut}
              onChange={() => dispatch({ type: "TOGGLE_CASH_OUT_MODE" })}
              className="sr-only"
              aria-label={t("charts.netWorth.cashOut")}
            />
            <div className="relative">
              <div className={`w-11 h-6 rounded-full transition-colors ${showCashOut ? "bg-gray-700" : "bg-gray-300"}`}>
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                    showCashOut ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </div>
            </div>
            <span className="ml-3 text-sm font-medium text-dark-700">{t("charts.netWorth.cashOut")}</span>
          </label>
        </div>
      </div>

      <div className="h-96" key={String(includeOpportunityCost)}>
        <Chart options={chartOptions} series={series} type="area" height="100%" />
      </div>

      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <p className="text-xs text-dark-600">
          <strong>{t("charts.netWorth.noteLabel")}</strong> {noteText}
        </p>
      </div>
    </div>
  );
}
