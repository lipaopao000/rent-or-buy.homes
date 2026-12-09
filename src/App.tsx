"use client";

import React from "react";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import InputPanel from "./components/InputPanel";
import ResultPanel from "./components/ResultPanel";
import Footer from "./components/Footer";
import { AppProvider, useApp } from "./contexts";
import { useURLSync } from "./hooks/useURLSync";
import { Analytics } from "@vercel/analytics/react";
import { useTranslation } from "react-i18next";

function AppContent() {
  const { state, dispatch, updateAppSetting } = useApp();
  const { t, i18n } = useTranslation();

  // Initialize URL synchronization
  useURLSync();

  // Sync i18n language and <html lang> with app state
  React.useEffect(() => {
    if (state.appSettings.currentLanguage !== i18n.language) {
      i18n.changeLanguage(state.appSettings.currentLanguage);
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = state.appSettings.currentLanguage.startsWith("zh") ? "zh-CN" : "en";
    }
  }, [state.appSettings.currentLanguage, i18n]);

  const handleLanguageChange = (language: string) => {
    updateAppSetting("currentLanguage", language);
    i18n.changeLanguage(language);
  };

  return (
    <div className="w-full max-w-6xl mx-auto min-h-screen">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <Header currentLanguage={state.appSettings.currentLanguage} onLanguageChange={handleLanguageChange} />

        {state.isLegacyLinkLoaded && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <i className="fas fa-exclamation-triangle text-amber-600 mt-0.5" aria-hidden="true"></i>
              <span>{t("hero.legacyNotice.message")}</span>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: "DISMISS_LEGACY_LINK_NOTICE" })}
              className="text-xs font-medium text-amber-800 hover:text-amber-950 underline whitespace-nowrap"
            >
              {t("hero.legacyNotice.dismiss")}
            </button>
          </div>
        )}

        {/* Hero Section */}
        <HeroSection />

        {/* Main Dashboard Layout */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left Section: Input Panel */}
          <div className="w-full md:w-1/3">
            <InputPanel />
          </div>

          {/* Right Section: Results Panel */}
          <ResultPanel />
        </div>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
      <Analytics />
    </AppProvider>
  );
}

export default App;
