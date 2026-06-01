import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { getSettings, saveSettings } from '../services/storageService';
import { DEFAULT_SETTINGS } from '../utils/constants';
import { useToast } from '../hooks/useToast';

const AppContext = createContext(null);

const ACTION_TYPES = {
  SET_SETTINGS: 'SET_SETTINGS',
  UPDATE_SETTING: 'UPDATE_SETTING',
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  SET_THEME: 'SET_THEME',
};

function appReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.SET_SETTINGS:
      return { ...state, settings: action.payload };
    case ACTION_TYPES.UPDATE_SETTING: {
      const newSettings = { ...state.settings, [action.key]: action.value };
      return { ...state, settings: newSettings };
    }
    case ACTION_TYPES.TOGGLE_SIDEBAR:
      return {
        ...state,
        settings: {
          ...state.settings,
          sidebarCollapsed: !state.settings.sidebarCollapsed,
        },
      };
    case ACTION_TYPES.SET_THEME:
      return {
        ...state,
        settings: { ...state.settings, theme: action.payload },
      };
    default:
      return state;
  }
}

/**
 * AppProvider — wraps the app with global state (settings, theme, sidebar, toasts).
 */
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, {
    settings: { ...DEFAULT_SETTINGS },
  });

  const toast = useToast();

  // Load settings on mount
  useEffect(() => {
    const saved = getSettings();
    dispatch({ type: ACTION_TYPES.SET_SETTINGS, payload: saved });
  }, []);

  // Persist settings on change
  useEffect(() => {
    saveSettings(state.settings);
  }, [state.settings]);

  // Apply theme to document
  useEffect(() => {
    const theme = state.settings.theme;
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [state.settings.theme]);

  const updateSetting = useCallback((key, value) => {
    dispatch({ type: ACTION_TYPES.UPDATE_SETTING, key, value });
  }, []);

  const toggleSidebar = useCallback(() => {
    dispatch({ type: ACTION_TYPES.TOGGLE_SIDEBAR });
  }, []);

  const setTheme = useCallback((theme) => {
    dispatch({ type: ACTION_TYPES.SET_THEME, payload: theme });
  }, []);

  const value = {
    settings: state.settings,
    updateSetting,
    toggleSidebar,
    setTheme,
    toast,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

/**
 * Hook to access AppContext
 * @returns {Object}
 */
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
