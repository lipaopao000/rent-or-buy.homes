import { useState } from 'react';

export type InputValidationConfig<T> = {
  [K in keyof T]?: {
    min?: number;
    max?: number;
    validator?: (value: number) => number;
  };
};

export const formatNumberWithCommas = (value: number, language: string = "zh"): string => {
  if (!Number.isFinite(value)) return String(value);

  if (language.startsWith("zh")) {
    const sign = value < 0 ? "-" : "";
    const absStr = String(Math.abs(value));
    const [intPart, decPart] = absStr.split(".");
    const grouped = intPart.replace(/\B(?=(\d{4})+(?!\d))/g, ",");
    return decPart !== undefined ? `${sign}${grouped}.${decPart}` : `${sign}${grouped}`;
  }

  return new Intl.NumberFormat("en-US").format(value);
};

export const parseFormattedNumber = (value: string): number => {
  return Number(value.replace(/,/g, ""));
};

export const formatExactCurrency = (value: number, language: string = "zh"): string => {
  const sign = value < 0 ? "-" : "";
  const abs = Math.round(Math.abs(value));
  return `${sign}¥${formatNumberWithCommas(abs, language)}`;
};

export const formatCurrency = (value: number, language: string = "zh"): string => {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);

  if (language.startsWith("zh")) {
    if (abs >= 1e8) {
      const yi = (abs / 1e8).toFixed(2).replace(/\.?0+$/, "");
      return `${sign}¥${yi}亿`;
    }
    if (abs >= 1e4) {
      const wanValue = abs / 1e4;
      const wan =
        wanValue >= 100
          ? Math.round(wanValue).toString()
          : wanValue.toFixed(1).replace(/\.0$/, "");
      return `${sign}¥${wan}万`;
    }
    return `${sign}¥${formatNumberWithCommas(Math.round(abs), language)}`;
  }

  if (abs >= 1e9) {
    return `${sign}¥${(abs / 1e9).toFixed(1)}B`;
  }
  if (abs >= 1e6) {
    return `${sign}¥${(abs / 1e6).toFixed(2)}M`;
  }
  if (abs >= 1e4) {
    return `${sign}¥${Math.round(abs / 1e3)}K`;
  }
  return `${sign}¥${formatNumberWithCommas(Math.round(abs), language)}`;
};

export const formatSliderCurrency = (value: number, language: string = "zh"): string => {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);

  if (language.startsWith("zh")) {
    if (abs >= 1e8) {
      return `${sign}¥${(abs / 1e8).toFixed(1).replace(/\.0$/, "")}亿`;
    }
    if (abs >= 1e4) {
      return `${sign}¥${Math.round(abs / 1e4)}万`;
    }
    return `${sign}¥${formatNumberWithCommas(Math.round(abs), language)}`;
  }

  if (abs >= 1e6) {
    return `${sign}¥${(abs / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (abs >= 1e3) {
    return `${sign}¥${Math.round(abs / 1e3)}K`;
  }
  return `${sign}¥${Math.round(abs)}`;
};

export const formatPercentage = (value: number): string => {
  return `${value}%`;
};

export const formatNumber = (value: number, language: string = "zh"): string => {
  return formatNumberWithCommas(value, language);
};

export function useInputHandlers<T extends Record<string, unknown>>(
  currentValues: T,
  updateFunction: (field: string, value: unknown) => void,
  validationConfig?: InputValidationConfig<T>
) {
  const [inputValues, setInputValues] = useState<Record<string, string>>({});

  const validateInput = <K extends keyof T>(field: K, value: number): number => {
    const config = validationConfig?.[field];
    if (config?.validator) {
      return config.validator(value);
    }
    if (config?.min !== undefined && config?.max !== undefined) {
      return Math.max(config.min, Math.min(config.max, value));
    }
    if (config?.min !== undefined) {
      return Math.max(config.min, value);
    }
    if (config?.max !== undefined) {
      return Math.min(config.max, value);
    }
    return value;
  };

  const handleInputChange = <K extends keyof T>(field: K, value: T[K]) => {
    updateFunction(String(field), value);
  };

  const handleNumberInputChange = <K extends keyof T>(
    field: K,
    value: string,
    parser: (val: string) => T[K]
  ) => {
    setInputValues((prev) => ({ ...prev, [field as string]: value }));

    if (value !== "" && value !== "-" && !isNaN(Number(value))) {
      const numValue = parser(value);
      if (!isNaN(numValue as number)) {
        const validatedValue = validateInput(field, numValue as number);
        updateFunction(String(field), validatedValue as T[K]);
      }
    }
  };

  const handleNumberInputBlur = <K extends keyof T>(
    field: K,
    parser: (val: string) => T[K]
  ) => {
    const localValue = inputValues[field as string];
    if (localValue === "" || localValue === "-" || isNaN(Number(localValue))) {
      setInputValues((prev) => {
        const newState = { ...prev };
        delete newState[field as string];
        return newState;
      });
    } else {
      const numValue = parser(localValue);
      if (!isNaN(numValue as number)) {
        const validatedValue = validateInput(field, numValue as number);
        updateFunction(String(field), validatedValue as T[K]);
      }
      setInputValues((prev) => {
        const newState = { ...prev };
        delete newState[field as string];
        return newState;
      });
    }
  };

  const getDisplayValue = <K extends keyof T>(field: K): string | number => {
    const localValue = inputValues[field as string];
    const globalValue = currentValues[field];

    if (localValue !== undefined) {
      return localValue;
    }

    if (typeof globalValue === "boolean") {
      return String(globalValue);
    }

    return globalValue as string | number;
  };

  const formatDisplayValue = <K extends keyof T>(
    field: K,
    fieldsToFormat: (keyof T)[] = [],
    language: string = "zh"
  ): string | number => {
    const value = getDisplayValue(field);
    if (typeof value === "string") {
      return value;
    }
    if (fieldsToFormat.includes(field) && typeof value === "number") {
      return formatNumberWithCommas(value, language);
    }
    return value;
  };

  return {
    inputValues,
    setInputValues,
    handleInputChange,
    handleNumberInputChange,
    handleNumberInputBlur,
    getDisplayValue,
    formatDisplayValue,
  };
}
