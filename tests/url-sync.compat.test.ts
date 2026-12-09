import assert from "node:assert/strict";
import test from "node:test";
import LZString from "lz-string";

import {
  clearURLHash,
  CURRENT_STATE_SCHEMA_VERSION,
  deserializeState,
  getStateFromURL,
  hasStateInURL,
  serializeState,
  updateURLWithState,
} from "../src/lib/urlSync";
import { appReducer, initialState, type AppState } from "../src/contexts/AppContext";

interface MockLocation {
  href: string;
  search: string;
  hash: string;
  pathname: string;
}

interface MockWindow {
  location: MockLocation;
  history: {
    replaceState: (_data: unknown, _unused: string, url?: string | URL | null) => void;
  };
}

function createAppState(propertyPrice: number): AppState {
  return {
    buyInputs: {
      propertyPrice,
      downPaymentPercentage: 20,
      mortgageInterestRateAnnual: 3.1,
      mortgageTermYears: 30,
      repaymentMethod: "equal_payment",
      homeAppreciationCagr: 1.5,
      closingCostsPercentageBuy: 2.5,
      sellingCostsPercentageSell: 1.5,
      propertyTaxRateAnnual: 0,
      insuranceAndMaintenanceRateAnnual: 0.3,
      hoaFeeAnnual: 3600,
      marginalTaxRate: 10,
      mortgageInterestDeduction: false,
      propertySaleTaxMode: "exempt",
      longTermCapitalGainsTaxRateProperty: 0,
      taxFreeCapitalGainAmount: 0,
      filingStatus: "Married",
    },
    rentInputs: {
      currentMonthlyRentAmount: 3600,
      rentGrowthRateAnnual: 1.5,
      sameAsHomeAppreciation: false,
      selectedInvestmentOption: "CSI300",
      customInvestmentReturn: 4.0,
      longTermCapitalGainsTaxRateInvestment: 0,
    },
    appSettings: {
      currentLanguage: "zh",
      projectionYears: 15,
      showCashOut: false,
      showYearlyMode: false,
      selectedCityId: "chengdu-all",
      includeOpportunityCost: true,
    },
    calculations: [],
    isCalculationValid: true,
    isLegacyLinkLoaded: false,
  };
}

function setWindowURL(initialURL: string): MockWindow {
  const urlState: MockLocation = {
    href: "",
    search: "",
    hash: "",
    pathname: "",
  };

  const syncLocation = (next: string | URL): void => {
    const parsed = new URL(String(next), "https://rent-or-buy.homes");
    urlState.href = parsed.toString();
    urlState.search = parsed.search;
    urlState.hash = parsed.hash;
    urlState.pathname = parsed.pathname;
  };

  syncLocation(initialURL);

  const mockWindow: MockWindow = {
    location: urlState,
    history: {
      replaceState: (_data, _unused, url) => {
        if (url) {
          syncLocation(url);
        }
      },
    },
  };

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: mockWindow,
  });

  return mockWindow;
}

test("query state takes priority over legacy hash state", () => {
  const queryState = serializeState(createAppState(2200000));
  const hashState = serializeState(createAppState(1350000));

  setWindowURL(`https://rent-or-buy.homes/?debug=1&s=${queryState}#${hashState}`);

  const state = getStateFromURL();
  assert.equal(state?.buyInputs?.propertyPrice, 2200000);
  assert.equal(state?.schemaVersion, CURRENT_STATE_SCHEMA_VERSION);
  assert.equal(state?.isLegacyPayload, undefined);
  assert.equal(hasStateInURL(), true);
});

test("legacy hash state is still readable when query state is absent", () => {
  const hashState = serializeState(createAppState(1520000));

  setWindowURL(`https://rent-or-buy.homes/#${hashState}`);

  const state = getStateFromURL();
  assert.equal(state?.buyInputs?.propertyPrice, 1520000);
});

test("updateURLWithState writes ?s=, preserves existing params, and clears hash", () => {
  const mockWindow = setWindowURL("https://rent-or-buy.homes/?debug=1#legacy");

  updateURLWithState(createAppState(1800000));

  const params = new URLSearchParams(mockWindow.location.search);
  assert.equal(params.get("debug"), "1");
  assert.equal(Boolean(params.get("s")), true);
  assert.equal(mockWindow.location.hash, "");

  const parsed = getStateFromURL();
  assert.equal(parsed?.buyInputs?.propertyPrice, 1800000);
});

test("clearURLHash removes serialized state while keeping unrelated query params", () => {
  const mockWindow = setWindowURL("https://rent-or-buy.homes/?debug=1&s=abc");

  clearURLHash();

  const params = new URLSearchParams(mockWindow.location.search);
  assert.equal(params.get("debug"), "1");
  assert.equal(params.has("s"), false);
  assert.equal(hasStateInURL(), false);
});

test("repaymentMethod, propertySaleTaxMode, selectedCityId, projectionYears 40, and InvestmentOption round-trip cleanly", () => {
  const state = createAppState(2100000);
  state.buyInputs.repaymentMethod = "equal_principal";
  state.buyInputs.propertySaleTaxMode = "deemed_1pct";
  state.rentInputs.selectedInvestmentOption = "GlobalETF";
  state.appSettings.selectedCityId = "beijing";
  state.appSettings.projectionYears = 40;
  state.appSettings.includeOpportunityCost = false;

  setWindowURL(`https://rent-or-buy.homes/?s=${serializeState(state)}`);
  const restored = getStateFromURL();
  assert.equal(restored?.buyInputs?.repaymentMethod, "equal_principal");
  assert.equal(restored?.buyInputs?.propertySaleTaxMode, "deemed_1pct");
  assert.equal(restored?.rentInputs?.selectedInvestmentOption, "GlobalETF");
  assert.equal(restored?.appSettings?.selectedCityId, "beijing");
  assert.equal(restored?.appSettings?.projectionYears, 40);
  assert.equal(restored?.appSettings?.includeOpportunityCost, false);
});

test("invalid includeOpportunityCost values are stripped during URL deserialization", () => {
  const state = createAppState(1800000);
  (state.appSettings as unknown as { includeOpportunityCost: string }).includeOpportunityCost = "false";
  setWindowURL(`https://rent-or-buy.homes/?s=${serializeState(state)}`);
  assert.equal(getStateFromURL()?.appSettings?.includeOpportunityCost, undefined);
});

test("LOAD_STATE_FROM_URL restores includeOpportunityCost=true when older URL omits flag", () => {
  const stateWithToggleOff = appReducer(initialState, { type: "TOGGLE_OPPORTUNITY_COST" });
  assert.equal(stateWithToggleOff.appSettings.includeOpportunityCost, false);

  const olderLinkPayload = LZString.compressToEncodedURIComponent(
    JSON.stringify({
      buyInputs: { propertyPrice: 2000000 },
      appSettings: { projectionYears: 20, showCashOut: false, currentLanguage: "zh" },
    })
  );
  const parsedOlder = deserializeState(olderLinkPayload)!;
  const restoredFromOlder = appReducer(stateWithToggleOff, {
    type: "LOAD_STATE_FROM_URL",
    state: parsedOlder,
  });
  assert.equal(restoredFromOlder.appSettings.includeOpportunityCost, true);

  const explicitOff = appReducer(initialState, {
    type: "LOAD_STATE_FROM_URL",
    state: { appSettings: { includeOpportunityCost: false } },
  });
  assert.equal(explicitOff.appSettings.includeOpportunityCost, false);
});

test("invalid projectionYears values are stripped during URL deserialization", () => {
  for (const badYears of [0, -5, 15.5, 100, null]) {
    const state = createAppState(1800000);
    state.appSettings.projectionYears = badYears as number;
    setWindowURL(`https://rent-or-buy.homes/?s=${serializeState(state)}`);
    assert.equal(getStateFromURL()?.appSettings?.projectionYears, undefined);
  }
});

test("v2 customInvestmentReturn is clamped to [0, 20] and invalid enums/cityIds are dropped", () => {
  const state = createAppState(1800000);
  state.rentInputs.selectedInvestmentOption = "Custom";
  state.rentInputs.customInvestmentReturn = 35;
  (state.buyInputs as unknown as { propertySaleTaxMode: string }).propertySaleTaxMode = "bogus_tax";
  (state.buyInputs as unknown as { repaymentMethod: string }).repaymentMethod = "invalid_method";
  state.appSettings.selectedCityId = "nonexistent-city";

  setWindowURL(`https://rent-or-buy.homes/?s=${serializeState(state)}`);
  const restored = getStateFromURL();
  assert.equal(restored?.rentInputs?.customInvestmentReturn, 20);
  assert.equal(restored?.buyInputs?.propertySaleTaxMode, undefined);
  assert.equal(restored?.buyInputs?.repaymentMethod, undefined);
  assert.equal(restored?.appSettings?.selectedCityId, undefined);
});

test("legacy SPY/QQQ payloads preserve original 13%/18% return rates and flag isLegacyPayload", () => {
  const legacySpyPayload = LZString.compressToEncodedURIComponent(
    JSON.stringify({
      buyInputs: { propertyPrice: 1500000, mortgageTermYears: 30 },
      rentInputs: { selectedInvestmentOption: "SPY", customInvestmentReturn: 10 },
      appSettings: { projectionYears: 15, showCashOut: false, currentLanguage: "en" },
    })
  );
  const restoredSpy = deserializeState(legacySpyPayload);
  assert.equal(restoredSpy?.isLegacyPayload, true);
  assert.equal(restoredSpy?.rentInputs?.selectedInvestmentOption, "Custom");
  assert.equal(restoredSpy?.rentInputs?.customInvestmentReturn, 13);

  const legacyQqqPayload = LZString.compressToEncodedURIComponent(
    JSON.stringify({
      buyInputs: { propertyPrice: 1950000 },
      rentInputs: { selectedInvestmentOption: "QQQ" },
    })
  );
  const restoredQqq = deserializeState(legacyQqqPayload);
  assert.equal(restoredQqq?.isLegacyPayload, true);
  assert.equal(restoredQqq?.rentInputs?.selectedInvestmentOption, "Custom");
  assert.equal(restoredQqq?.rentInputs?.customInvestmentReturn, 18);
});

for (const term of [1, 15, 20, 25, 30, 35]) {
  test(`${term}-year mortgage survives query and legacy hash sharing`, () => {
    const original = createAppState(1800000);
    original.buyInputs.mortgageTermYears = term;
    const serialized = serializeState(original);
    for (const suffix of [`?s=${serialized}`, `#${serialized}`]) {
      setWindowURL(`https://rent-or-buy.homes/${suffix}`);
      assert.equal(getStateFromURL()?.buyInputs?.mortgageTermYears, term);
    }
  });
}

for (const invalid of [0, -1, 25.5, Infinity, NaN, "25", null]) {
  test(`invalid mortgage term ${String(invalid)} is ignored without losing other inputs`, () => {
    const original = createAppState(1800000);
    original.buyInputs.mortgageTermYears = invalid as number;
    setWindowURL(`https://rent-or-buy.homes/?s=${serializeState(original)}`);
    const restored = getStateFromURL();
    assert.equal(restored?.buyInputs?.mortgageTermYears, undefined);
    assert.equal(restored?.buyInputs?.propertyPrice, 1800000);
  });
}
