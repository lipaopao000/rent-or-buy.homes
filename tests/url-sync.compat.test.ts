import assert from "node:assert/strict";
import test from "node:test";

import {
  clearURLHash,
  getStateFromURL,
  hasStateInURL,
  serializeState,
  updateURLWithState,
} from "../src/lib/urlSync";
import type { AppState } from "../src/contexts/AppContext";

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
    },
    calculations: [],
    isCalculationValid: true,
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

test("repaymentMethod and new China InvestmentOption round-trip cleanly", () => {
  const state = createAppState(2100000);
  state.buyInputs.repaymentMethod = "equal_principal";
  state.rentInputs.selectedInvestmentOption = "GlobalETF";

  setWindowURL(`https://rent-or-buy.homes/?s=${serializeState(state)}`);
  const restored = getStateFromURL();
  assert.equal(restored?.buyInputs?.repaymentMethod, "equal_principal");
  assert.equal(restored?.rentInputs?.selectedInvestmentOption, "GlobalETF");
});

test("legacy SPY/QQQ investment options map to GlobalETF and invalid values are dropped", () => {
  const legacyState = createAppState(1800000);
  (legacyState.rentInputs as unknown as { selectedInvestmentOption: string }).selectedInvestmentOption = "SPY";
  (legacyState.buyInputs as unknown as { repaymentMethod: string }).repaymentMethod = "invalid_method";

  setWindowURL(`https://rent-or-buy.homes/?s=${serializeState(legacyState)}`);
  const restored = getStateFromURL();
  assert.equal(restored?.rentInputs?.selectedInvestmentOption, "GlobalETF");
  assert.equal(restored?.buyInputs?.repaymentMethod, undefined);

  const unknownOptState = createAppState(1800000);
  (unknownOptState.rentInputs as unknown as { selectedInvestmentOption: string }).selectedInvestmentOption = "BOGUS";
  setWindowURL(`https://rent-or-buy.homes/?s=${serializeState(unknownOptState)}`);
  assert.equal(getStateFromURL()?.rentInputs?.selectedInvestmentOption, undefined);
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
