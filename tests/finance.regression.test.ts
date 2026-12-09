import assert from "node:assert/strict";
import test from "node:test";

import { calculateAllScenarios } from "../src/lib/finance/calculations";
import { cityDefaults, DEFAULT_CITY_ID, getCityDefault } from "../src/data/cityDefaults";
import { formatCurrency, formatExactCurrency, formatNumberWithCommas } from "../src/lib/inputUtils";
import type { AppSettings, BuyInputs, RentInputs } from "../src/contexts/AppContext";

function assertClose(actual: number, expected: number, epsilon = 1e-6): void {
  assert.ok(Math.abs(actual - expected) <= epsilon, `Expected ${actual} to be close to ${expected} (±${epsilon})`);
}

const chengduBuyInputs: BuyInputs = {
  propertyPrice: 1800000,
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
};

const chengduRentInputs: RentInputs = {
  currentMonthlyRentAmount: 3600,
  rentGrowthRateAnnual: 1.5,
  sameAsHomeAppreciation: false,
  selectedInvestmentOption: "CSI300",
  customInvestmentReturn: 4.0,
  longTermCapitalGainsTaxRateInvestment: 0,
};

const appSettings: AppSettings = {
  currentLanguage: "zh",
  projectionYears: 15,
  showCashOut: false,
  showYearlyMode: false,
  selectedCityId: DEFAULT_CITY_ID,
  includeOpportunityCost: true,
};

test("Chengdu default baseline computes valid RMB projections", () => {
  const results = calculateAllScenarios(chengduBuyInputs, chengduRentInputs, appSettings);

  assert.equal(results.yearlyResults.length, 15);
  assertClose(results.preliminary.mortgage.downPaymentAmount, 360000);
  assertClose(results.preliminary.mortgage.totalLoanAmount, 1440000);
  assertClose(results.preliminary.mortgage.closingCostsAmount, 45000);
  assertClose(results.preliminary.investmentReturnRate, 5.5);
  assert.ok(results.preliminary.mortgage.monthlyPayment > 6000 && results.preliminary.mortgage.monthlyPayment < 6300);

  const year1 = results.yearlyResults[0];
  assertClose(year1.rent.cashOutflow, 43200);
  assert.ok(year1.buy.adjustedCashOutflow > 480000);
  assert.ok(year1.rent.additionalInvestmentThisYear > 430000);
  assert.ok(year1.buy.netAssetValueNotCashOut > 0);
  assert.ok(year1.rent.netAssetValueNotCashOut > 0);

  const year15 = results.yearlyResults[14];
  assert.ok(year15.buy.propertyValue > chengduBuyInputs.propertyPrice);
  assert.ok(year15.buy.remainingMortgageBalance < results.preliminary.mortgage.totalLoanAmount);
});

test("equal_principal repays full principal with lower total interest and higher year-1 outflow than equal_payment", () => {
  const equalPayment = calculateAllScenarios(
    { ...chengduBuyInputs, repaymentMethod: "equal_payment" },
    chengduRentInputs,
    { ...appSettings, projectionYears: 30 }
  );
  const equalPrincipal = calculateAllScenarios(
    { ...chengduBuyInputs, repaymentMethod: "equal_principal" },
    chengduRentInputs,
    { ...appSettings, projectionYears: 30 }
  );

  const totalPrincipalEP = equalPrincipal.yearlyResults.reduce((s, r) => s + r.buy.mortgagePrincipal, 0);
  const totalInterestEP = equalPrincipal.yearlyResults.reduce((s, r) => s + r.buy.mortgageInterest, 0);
  const totalInterestEqPmt = equalPayment.yearlyResults.reduce((s, r) => s + r.buy.mortgageInterest, 0);

  assertClose(totalPrincipalEP, equalPrincipal.preliminary.mortgage.totalLoanAmount);
  assertClose(equalPrincipal.yearlyResults[29].buy.remainingMortgageBalance, 0);
  assert.ok(totalInterestEP < totalInterestEqPmt);
  assert.ok(equalPrincipal.yearlyResults[0].buy.mortgagePayment > equalPayment.yearlyResults[0].buy.mortgagePayment);
  assert.ok(
    equalPrincipal.yearlyResults[29].buy.mortgagePayment < equalPayment.yearlyResults[29].buy.mortgagePayment
  );
});

test("0% mortgage interest rate and negative home appreciation work without NaN", () => {
  const results = calculateAllScenarios(
    { ...chengduBuyInputs, mortgageInterestRateAnnual: 0, homeAppreciationCagr: -2 },
    chengduRentInputs,
    appSettings
  );

  assertClose(results.preliminary.mortgage.monthlyPayment, 1440000 / 360);
  assert.ok(Number.isFinite(results.yearlyResults[0].buy.netAssetValueNotCashOut));
  assert.ok(results.yearlyResults[14].buy.propertyValue < chengduBuyInputs.propertyPrice);
});

test("buyer side investment gains use investment tax rate instead of property sale tax rate", () => {
  const highRentInputs: RentInputs = {
    ...chengduRentInputs,
    currentMonthlyRentAmount: 15000,
    rentGrowthRateAnnual: 5,
    longTermCapitalGainsTaxRateInvestment: 20,
  };
  const buyWithZeroPropertyTax: BuyInputs = {
    ...chengduBuyInputs,
    longTermCapitalGainsTaxRateProperty: 0,
  };

  const results = calculateAllScenarios(buyWithZeroPropertyTax, highRentInputs, appSettings);
  const lastYear = results.yearlyResults[14].buy;
  assert.ok(lastYear.additionalInvestmentGains > 0);
  assertClose(lastYear.taxOnAdditionalInvestment, lastYear.additionalInvestmentGains * 0.2);
});

test("25-year mortgage is repaid before the 30-year projection ends", () => {
  const results = calculateAllScenarios(
    { ...chengduBuyInputs, mortgageTermYears: 25 },
    chengduRentInputs,
    { ...appSettings, projectionYears: 30 }
  );
  assert.ok(results.yearlyResults[23].buy.remainingMortgageBalance > 0);
  assertClose(results.yearlyResults[24].buy.remainingMortgageBalance, 0);
  for (const { buy } of results.yearlyResults.slice(25)) {
    assertClose(buy.mortgagePayment, 0);
    assertClose(buy.mortgageInterest, 0);
    assertClose(buy.mortgagePrincipal, 0);
    assertClose(buy.adjustedCashOutflow, buy.totalHoldingCosts);
  }
  const principalPaid = results.yearlyResults.reduce((sum, { buy }) => sum + buy.mortgagePrincipal, 0);
  assertClose(principalPaid, results.preliminary.mortgage.totalLoanAmount);
});

test("cityDefaults includes Chengdu + 7 main urban districts and valid China cities", () => {
  const requiredChengduIds = [
    "chengdu-all",
    "chengdu-gaoxin",
    "chengdu-jinjiang",
    "chengdu-tianfu",
    "chengdu-wuhou",
    "chengdu-qingyang",
    "chengdu-chenghua",
    "chengdu-jinniu",
  ];

  assert.ok(getCityDefault(DEFAULT_CITY_ID));
  for (const id of requiredChengduIds) {
    const entry = getCityDefault(id);
    assert.ok(entry, `Missing Chengdu preset: ${id}`);
  }

  const seenIds = new Set<string>();
  const stack = [...cityDefaults];
  while (stack.length > 0) {
    const item = stack.pop()!;
    assert.ok(!seenIds.has(item.id), `Duplicate city id: ${item.id}`);
    seenIds.add(item.id);

    const price = item.data.propertyPrice ?? 0;
    const rent = item.data.currentMonthlyRentAmount ?? 0;
    assert.ok(price > 0, `${item.id} price must be > 0`);
    assert.ok(rent > 0, `${item.id} rent must be > 0`);
    const grossYield = (rent * 12) / price;
    assert.ok(grossYield >= 0.01 && grossYield <= 0.06, `${item.id} yield out of bounds: ${grossYield}`);

    if (item.children) {
      stack.push(...item.children);
    }
  }
});

test("formatCurrency, formatExactCurrency, and formatNumberWithCommas use 4-digit grouping in zh and 3-digit in en", () => {
  assert.equal(formatNumberWithCommas(3600, "zh"), "3600");
  assert.equal(formatNumberWithCommas(12000, "zh"), "1,2000");
  assert.equal(formatNumberWithCommas(1800000, "zh"), "180,0000");
  assert.equal(formatNumberWithCommas(125000000, "zh"), "1,2500,0000");
  assert.equal(formatNumberWithCommas(-1800000, "zh"), "-180,0000");

  assert.equal(formatNumberWithCommas(3600, "en"), "3,600");
  assert.equal(formatNumberWithCommas(1800000, "en"), "1,800,000");
  assert.equal(formatNumberWithCommas(125000000, "en"), "125,000,000");

  assert.equal(formatExactCurrency(3600, "zh"), "¥3600");
  assert.equal(formatExactCurrency(1800000, "zh"), "¥180,0000");
  assert.equal(formatExactCurrency(1800000, "en"), "¥1,800,000");

  assert.equal(formatCurrency(1800000, "zh"), "¥180万");
  assert.equal(formatCurrency(125000000, "zh"), "¥1.25亿");
  assert.equal(formatCurrency(3600, "zh"), "¥3600");
  assert.equal(formatCurrency(-250000, "zh"), "-¥25万");
  assert.equal(formatCurrency(0, "zh"), "¥0");
  assert.equal(formatCurrency(1800000, "en"), "¥1.80M");
  assert.equal(formatCurrency(3600, "en"), "¥3,600");

  for (const lang of ["zh", "en"]) {
    for (const val of [0, 3600, 360000, 1800000, 150000000, -500000]) {
      assert.ok(!formatCurrency(val, lang).includes("$"));
      assert.ok(!formatExactCurrency(val, lang).includes("$"));
    }
  }
});

test("propertySaleTaxMode deemed_1pct taxes full sale price even at zero appreciation", () => {
  const flatMarketInputs: BuyInputs = {
    ...chengduBuyInputs,
    homeAppreciationCagr: 0,
    propertySaleTaxMode: "deemed_1pct",
    longTermCapitalGainsTaxRateProperty: 1,
  };
  const deemedResults = calculateAllScenarios(flatMarketInputs, chengduRentInputs, appSettings);
  assertClose(deemedResults.yearlyResults[0].buy.capitalGainOnProperty, 0);
  assertClose(deemedResults.yearlyResults[0].buy.taxOnPropertyGain, 18000);

  const exemptResults = calculateAllScenarios(
    { ...flatMarketInputs, propertySaleTaxMode: "exempt", longTermCapitalGainsTaxRateProperty: 0 },
    chengduRentInputs,
    appSettings
  );
  assertClose(exemptResults.yearlyResults[0].buy.taxOnPropertyGain, 0);

  const gain20FlatResults = calculateAllScenarios(
    { ...flatMarketInputs, propertySaleTaxMode: "gain_20pct", longTermCapitalGainsTaxRateProperty: 20 },
    chengduRentInputs,
    appSettings
  );
  assertClose(gain20FlatResults.yearlyResults[0].buy.taxOnPropertyGain, 0);

  const gain20AppreciatedResults = calculateAllScenarios(
    { ...chengduBuyInputs, homeAppreciationCagr: 5, propertySaleTaxMode: "gain_20pct", longTermCapitalGainsTaxRateProperty: 20 },
    chengduRentInputs,
    appSettings
  );
  const year15 = gain20AppreciatedResults.yearlyResults[14].buy;
  assertClose(year15.taxOnPropertyGain, year15.capitalGainOnProperty * 0.2);
});

test("China fixed first-home mortgage interest deduction applies ¥1,000/mo up to 20 years when loan has interest", () => {
  const results = calculateAllScenarios(
    { ...chengduBuyInputs, mortgageInterestDeduction: true, marginalTaxRate: 10 },
    chengduRentInputs,
    { ...appSettings, projectionYears: 30 }
  );

  for (let i = 0; i < 20; i++) {
    assertClose(results.yearlyResults[i].buy.taxSavingsFromDeduction, 1200);
  }
  for (let i = 20; i < 30; i++) {
    assertClose(results.yearlyResults[i].buy.taxSavingsFromDeduction, 0);
  }

  const paidInFull = calculateAllScenarios(
    { ...chengduBuyInputs, downPaymentPercentage: 100, mortgageInterestDeduction: true, marginalTaxRate: 10 },
    chengduRentInputs,
    appSettings
  );
  assertClose(paidInFull.yearlyResults[0].buy.taxSavingsFromDeduction, 0);
});

test("40-year projection covers post-mortgage years 31-40 cleanly", () => {
  const results = calculateAllScenarios(chengduBuyInputs, chengduRentInputs, {
    ...appSettings,
    projectionYears: 40,
  });

  assert.equal(results.projectionYears, 40);
  assert.equal(results.yearlyResults.length, 40);
  assertClose(results.yearlyResults[29].buy.remainingMortgageBalance, 0);

  for (const { buy } of results.yearlyResults.slice(30)) {
    assertClose(buy.mortgagePayment, 0);
    assertClose(buy.mortgageInterest, 0);
    assertClose(buy.mortgagePrincipal, 0);
    assertClose(buy.remainingMortgageBalance, 0);
    assertClose(buy.adjustedCashOutflow, buy.totalHoldingCosts);
  }

  assert.ok(
    results.yearlyResults[39].buy.netAssetValueNotCashOut > results.yearlyResults[29].buy.netAssetValueNotCashOut
  );
  assert.ok(
    results.yearlyResults[39].rent.netAssetValueNotCashOut > results.yearlyResults[29].rent.netAssetValueNotCashOut
  );
});

test("includeOpportunityCost=false matches 0%-return equal-cash-flow net difference across all 40 years", () => {
  for (const downPaymentPercentage of [20, 100]) {
    const testBuy: BuyInputs = { ...chengduBuyInputs, downPaymentPercentage };
    const zeroReturnRent: RentInputs = {
      ...chengduRentInputs,
      selectedInvestmentOption: "Custom",
      customInvestmentReturn: 0,
      longTermCapitalGainsTaxRateInvestment: 0,
    };

    const directResults = calculateAllScenarios(testBuy, chengduRentInputs, {
      ...appSettings,
      projectionYears: 40,
      includeOpportunityCost: false,
    });
    const zeroReturnOppResults = calculateAllScenarios(testBuy, zeroReturnRent, {
      ...appSettings,
      projectionYears: 40,
      includeOpportunityCost: true,
    });

    for (let i = 0; i < 40; i++) {
      const directYear = directResults.yearlyResults[i];
      const zeroOppYear = zeroReturnOppResults.yearlyResults[i];

      assertClose(
        directYear.buy.netAssetValueNotCashOut - directYear.rent.netAssetValueNotCashOut,
        zeroOppYear.buy.netAssetValueNotCashOut - zeroOppYear.rent.netAssetValueNotCashOut,
        1e-4
      );
      assertClose(
        directYear.buy.netAssetValueCashOut - directYear.rent.netAssetValueCashOut,
        zeroOppYear.buy.netAssetValueCashOut - zeroOppYear.rent.netAssetValueCashOut,
        1e-4
      );
    }
  }
});

test("100% down payment with includeOpportunityCost=false creates zero virtual investment regardless of return rate", () => {
  const fullCashBuy: BuyInputs = {
    ...chengduBuyInputs,
    propertyPrice: 1500000,
    downPaymentPercentage: 100,
    homeAppreciationCagr: 0,
  };

  const csiResults = calculateAllScenarios(fullCashBuy, chengduRentInputs, {
    ...appSettings,
    projectionYears: 30,
    includeOpportunityCost: false,
  });
  const globalResults = calculateAllScenarios(
    fullCashBuy,
    { ...chengduRentInputs, selectedInvestmentOption: "GlobalETF" },
    {
      ...appSettings,
      projectionYears: 30,
      includeOpportunityCost: false,
    }
  );

  const year30 = csiResults.yearlyResults[29];
  assertClose(year30.buy.additionalInvestmentPortfolio, 0);
  assertClose(year30.buy.additionalInvestmentCostBasis, 0);
  assertClose(year30.rent.portfolioValueEndOfYear, 0);
  assertClose(year30.rent.totalCashInvestedSoFar, 0);
  assertClose(year30.buy.netAssetValueNotCashOut, 1500000 - year30.buy.cumulativeCashOutflow);
  assertClose(year30.rent.netAssetValueNotCashOut, -year30.rent.cumulativeCashOutflow);
  assertClose(year30.buy.netAssetValueNotCashOut, globalResults.yearlyResults[29].buy.netAssetValueNotCashOut);
  assertClose(year30.rent.netAssetValueNotCashOut, globalResults.yearlyResults[29].rent.netAssetValueNotCashOut);
});
