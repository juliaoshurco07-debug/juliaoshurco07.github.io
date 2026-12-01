import React, { useState, useRef, useEffect, useContext, useCallback, createContext } from 'react';
import { loadState, saveState } from '../services/storage';
import { CATEGORIES } from '../data/wasteCategories';

const AppContext = createContext(null);

const initial = {
  user: null, // { name }
  points: 0, // puncte disponibile (se pot cheltui)
  totalPoints: 0, // puncte câștigate în total (pentru nivel)
  history: [], // scanări
  redeemed: [], // premii obținute
};

export function AppProvider({ children }) {
  const [state, setState] = useState(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadState().then((saved) => {
      if (saved) setState({ ...initial, ...saved });
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) saveState(state);
  }, [state, ready]);

  const login = useCallback((name) => {
    setState((s) => ({ ...s, user: { name: name.trim() } }));
  }, []);

  const logout = useCallback(() => {
    setState((s) => ({ ...s, user: null }));
  }, []);

  // Salvează o scanare și returnează punctele primite
  const addScan = useCallback(({ categoryId, title, source, imageUri }) => {
    const pts = CATEGORIES[categoryId].points;
    const entry = {
      id: String(Date.now()),
      categoryId,
      title,
      source,
      imageUri: imageUri || null,
      points: pts,
      date: Date.now(),
    };
    setState((s) => ({
      ...s,
      points: s.points + pts,
      totalPoints: s.totalPoints + pts,
      history: [entry, ...s.history],
    }));
    return pts;
  }, []);

  const redeem = useCallback((reward) => {
    if (state.points < reward.cost) return false;
    setState((s) => ({
      ...s,
      points: s.points - reward.cost,
      redeemed: [{ id: reward.id, date: Date.now() }, ...s.redeemed],
    }));
    return true;
  }, [state.points]);

  const clearHistory = useCallback(() => {
    setState((s) => ({ ...s, history: [] }));
  }, []);

  return (
    <AppContext.Provider value={{ state, ready, login, logout, addScan, redeem, clearHistory }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
