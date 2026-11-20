import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PALETTES, THEME_LIST, DEFAULT_THEME_ID } from '../theme/palettes';
import { fonts } from '../theme/typography';

const STORAGE_KEY = 'ownway.themeId';
const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [themeId, setThemeIdState] = useState(DEFAULT_THEME_ID);

  // Kayıtlı temayı yükle (yoksa varsayılan: Adaçayı)
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved && PALETTES[saved]) setThemeIdState(saved);
      })
      .catch(() => {});
  }, []);

  const setThemeId = useCallback((id) => {
    if (!PALETTES[id]) return;
    setThemeIdState(id);
    AsyncStorage.setItem(STORAGE_KEY, id).catch(() => {});
  }, []);

  const value = useMemo(() => {
    const palette = PALETTES[themeId];
    return {
      themeId,
      setThemeId,
      themes: THEME_LIST,
      palette,
      colors: palette, // eski kodla uyumlu
      fonts,
      isDarkMode: false, // üç tema da açık tonlu; eski koyu mod dalları devre dışı
      toggleTheme: () => {}, // eski çağrılar kırılmasın
    };
  }, [themeId, setThemeId]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
