import { useEffect, useLayoutEffect, useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import { getStateFromURL, updateURLWithState, copyShareableURL, clearURLHash, hasStateInURL } from '../lib/urlSync';

export function useURLSync() {
  const { state, dispatch } = useApp();
  const isInitialLoadRef = useRef(true);
  const skipNextSyncRef = useRef(true);
  const lastStateRef = useRef<string>('');

  // Load state from URL on initial mount - use useLayoutEffect for synchronous loading
  useLayoutEffect(() => {
    if (isInitialLoadRef.current) {
      const urlState = getStateFromURL();

      if (urlState) {
        skipNextSyncRef.current = true;
        dispatch({ type: 'LOAD_STATE_FROM_URL', state: urlState });
        dispatch({ type: 'RECALCULATE' });
      }

      isInitialLoadRef.current = false;
    }
  }, [dispatch]);

  // Sync state to URL only after user-driven changes (never overwrite loaded/legacy URLs on mount or popstate)
  useEffect(() => {
    const currentStateString = JSON.stringify({
      buyInputs: state.buyInputs,
      rentInputs: state.rentInputs,
      appSettings: {
        projectionYears: state.appSettings.projectionYears,
        showCashOut: state.appSettings.showCashOut,
        currentLanguage: state.appSettings.currentLanguage,
        selectedCityId: state.appSettings.selectedCityId,
        includeOpportunityCost: state.appSettings.includeOpportunityCost,
      },
    });

    if (skipNextSyncRef.current) {
      lastStateRef.current = currentStateString;
      skipNextSyncRef.current = false;
      return;
    }

    if (currentStateString !== lastStateRef.current) {
      updateURLWithState(state);
      lastStateRef.current = currentStateString;
    }
  }, [state]);

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const urlState = getStateFromURL();
      if (urlState) {
        skipNextSyncRef.current = true;
        dispatch({ type: 'LOAD_STATE_FROM_URL', state: urlState });
        dispatch({ type: 'RECALCULATE' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [dispatch]);

  // Return utility functions
  return {
    shareCurrentState: () => copyShareableURL(state),
    clearURL: clearURLHash,
    hasURLState: hasStateInURL,
  };
}
