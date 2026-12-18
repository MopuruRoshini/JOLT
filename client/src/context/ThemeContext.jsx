import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('jolt_theme') || 'dusk';
  });

  const toggleTheme = () => {
    setThemeMode((prev) => {
      const next = prev === 'dusk' ? 'day' : 'dusk';
      localStorage.setItem('jolt_theme', next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ themeMode, isDay: themeMode === 'day', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
