import LZString from "lz-string";
import {
  isValidInvestmentOption,
  isValidMortgageTerm,
  isValidProjectionYears,
  isValidPropertySaleTaxMode,
  isValidRepaymentMethod,
  SLIDER_LIMITS,
} from "./constants";
import { getCityDefault } from "../data/cityDefaults";
import type { AppSettings, AppState, BuyInputs, RentInputs } from "../contexts/AppContext";

const STATE_QUERY_PARAM = "s";
export const CURRENT_STATE_SCHEMA_VERSION = 2;

// Serializable state interface - only the essential inputs for sharing
export interface SerializableState {
  schemaVersion?: number;
  currency?: "CNY";
  isLegacyPayload?: boolean;
  buyInputs?: Partial<BuyInputs>;
  rentInputs?: Partial<RentInputs>;
  appSettings?: Partial<
    Pick<AppSettings, "projectionYears" | "showCashOut" | "currentLanguage" | "selectedCityId" | "includeOpportunityCost">
  >;
}

/**
 * Serialize app state to compressed URL-safe string
 */
export function serializeState(state: AppState): string {
  const serializableState: SerializableState = {
    schemaVersion: CURRENT_STATE_SCHEMA_VERSION,
    currency: "CNY",
    buyInputs: state.buyInputs,
    rentInputs: state.rentInputs,
    appSettings: {
      projectionYears: state.appSettings.projectionYears,
      showCashOut: state.appSettings.showCashOut,
      currentLanguage: state.appSettings.currentLanguage,
      selectedCityId: state.appSettings.selectedCityId,
      includeOpportunityCost: state.appSettings.includeOpportunityCost,
    },
  };

  try {
    const jsonString = JSON.stringify(serializableState);
    return LZString.compressToEncodedURIComponent(jsonString);
  } catch (error) {
    console.error("Failed to serialize state:", error);
    return "";
  }
}

/**
 * Validate that an object has the expected structure
 */
function isValidSerializableState(obj: unknown): obj is SerializableState {
  if (!obj || typeof obj !== "object") return false;

  const state = obj as Record<string, unknown>;
  const hasValidProperty = Boolean(
    (state.buyInputs && typeof state.buyInputs === "object") ||
      (state.rentInputs && typeof state.rentInputs === "object") ||
      (state.appSettings && typeof state.appSettings === "object"),
  );

  return hasValidProperty;
}

/**
 * Deserialize compressed URL string to partial app state
 */
export function deserializeState(value: string): SerializableState | null {
  if (!value) return null;

  try {
    const decompressed = LZString.decompressFromEncodedURIComponent(value);
    if (!decompressed) return null;

    const parsed = JSON.parse(decompressed);

    if (!isValidSerializableState(parsed)) {
      console.warn("Invalid state structure in URL");
      return null;
    }

    const isLegacyPayload = parsed.schemaVersion !== CURRENT_STATE_SCHEMA_VERSION;

    // Ignore invalid terms so loading a shared link keeps the current/default term.
    if (parsed.buyInputs && !isValidMortgageTerm(parsed.buyInputs.mortgageTermYears)) {
      delete parsed.buyInputs.mortgageTermYears;
    }

    if (
      parsed.buyInputs &&
      "repaymentMethod" in parsed.buyInputs &&
      !isValidRepaymentMethod(parsed.buyInputs.repaymentMethod)
    ) {
      delete parsed.buyInputs.repaymentMethod;
    }

    if (
      parsed.buyInputs &&
      "propertySaleTaxMode" in parsed.buyInputs &&
      !isValidPropertySaleTaxMode(parsed.buyInputs.propertySaleTaxMode)
    ) {
      delete parsed.buyInputs.propertySaleTaxMode;
    }

    if (parsed.rentInputs && "selectedInvestmentOption" in parsed.rentInputs) {
      const option = parsed.rentInputs.selectedInvestmentOption as unknown;
      if (option === "SPY") {
        // Preserve original S&P 500 13% return rate instead of silently rewriting to 8.5%
        parsed.rentInputs.selectedInvestmentOption = "Custom";
        parsed.rentInputs.customInvestmentReturn = 13;
      } else if (option === "QQQ") {
        // Preserve original Nasdaq 100 18% return rate instead of silently rewriting to 8.5%
        parsed.rentInputs.selectedInvestmentOption = "Custom";
        parsed.rentInputs.customInvestmentReturn = 18;
      } else if (!isValidInvestmentOption(option)) {
        delete parsed.rentInputs.selectedInvestmentOption;
      }
    }

    if (
      !isLegacyPayload &&
      parsed.rentInputs &&
      typeof parsed.rentInputs.customInvestmentReturn === "number" &&
      Number.isFinite(parsed.rentInputs.customInvestmentReturn)
    ) {
      parsed.rentInputs.customInvestmentReturn = Math.max(
        SLIDER_LIMITS.INVESTMENT_RETURN.MIN,
        Math.min(SLIDER_LIMITS.INVESTMENT_RETURN.MAX, parsed.rentInputs.customInvestmentReturn)
      );
    }

    if (parsed.appSettings && "selectedCityId" in parsed.appSettings) {
      const cityId = parsed.appSettings.selectedCityId;
      if (cityId !== null && (typeof cityId !== "string" || !getCityDefault(cityId))) {
        delete parsed.appSettings.selectedCityId;
      }
    }

    if (
      parsed.appSettings &&
      "projectionYears" in parsed.appSettings &&
      !isValidProjectionYears(parsed.appSettings.projectionYears)
    ) {
      delete parsed.appSettings.projectionYears;
    }

    if (
      parsed.appSettings &&
      "includeOpportunityCost" in parsed.appSettings &&
      typeof parsed.appSettings.includeOpportunityCost !== "boolean"
    ) {
      delete parsed.appSettings.includeOpportunityCost;
    }

    if (isLegacyPayload) {
      parsed.isLegacyPayload = true;
    }

    return parsed;
  } catch (error) {
    console.error("Failed to deserialize state:", error);
    return null;
  }
}

function getSerializedStateFromURL(): string {
  if (typeof window === "undefined") return "";

  const searchParams = new URLSearchParams(window.location.search);
  const queryState = searchParams.get(STATE_QUERY_PARAM);
  if (queryState) {
    return queryState;
  }

  return window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
}

export function hasStateInURL(): boolean {
  if (typeof window === "undefined") return false;

  const searchParams = new URLSearchParams(window.location.search);
  return Boolean(searchParams.get(STATE_QUERY_PARAM) || window.location.hash);
}

/**
 * Generate shareable URL with current state
 */
export function generateShareableURL(state: AppState, baseURL?: string): string {
  const serializedState = serializeState(state);
  if (!serializedState) {
    return baseURL ?? (typeof window !== "undefined" ? window.location.origin : "");
  }

  const url = new URL(baseURL ?? (typeof window !== "undefined" ? window.location.href : "https://rent-or-buy.homes/"));
  url.searchParams.set(STATE_QUERY_PARAM, serializedState);
  url.hash = "";

  return url.toString();
}

/**
 * Extract state from current URL (query `?s=` first, then legacy hash fallback)
 */
export function getStateFromURL(): SerializableState | null {
  const serializedState = getSerializedStateFromURL();
  return deserializeState(serializedState);
}

/**
 * Update URL query with current state without triggering navigation
 */
export function updateURLWithState(state: AppState): void {
  if (typeof window === "undefined") return;

  const serializedState = serializeState(state);
  if (serializedState) {
    const currentURL = new URL(window.location.href);
    currentURL.searchParams.set(STATE_QUERY_PARAM, serializedState);
    currentURL.hash = "";

    const nextURL = `${currentURL.pathname}${currentURL.search}`;
    window.history.replaceState(null, "", nextURL);
  }
}

/**
 * Copy shareable URL to clipboard with fallback
 */
export async function copyShareableURL(
  state: AppState,
): Promise<{ success: boolean; url?: string; fallback?: boolean }> {
  const shareableURL = generateShareableURL(state);

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(shareableURL);
      return { success: true, url: shareableURL };
    } catch (error) {
      console.warn("Clipboard API failed, falling back:", error);
    }
  }

  try {
    const textArea = document.createElement("textarea");
    textArea.value = shareableURL;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    const successful = document.execCommand("copy");
    document.body.removeChild(textArea);

    if (successful) {
      return { success: true, url: shareableURL, fallback: true };
    }
    return { success: false, url: shareableURL, fallback: true };
  } catch (error) {
    console.error("All clipboard methods failed:", error);
    return { success: false, url: shareableURL };
  }
}

/**
 * Clear URL state (`?s=` and legacy hash)
 */
export function clearURLHash(): void {
  if (typeof window === "undefined") return;

  const currentURL = new URL(window.location.href);
  currentURL.searchParams.delete(STATE_QUERY_PARAM);
  currentURL.hash = "";

  const nextURL = `${currentURL.pathname}${currentURL.search}`;
  window.history.replaceState(null, "", nextURL);
}
