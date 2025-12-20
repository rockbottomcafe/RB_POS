
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { themes, type Theme } from '@/lib/themes';

interface ThemeProviderProps {
  children: ReactNode;
}

interface ThemeProviderState {
  theme: string;
  setTheme: (theme: string) => void;
  availableThemes: Theme[];
}

const initialState: ThemeProviderState = {
  theme: 'Rock Bottom',
  setTheme: () => null,
  availableThemes: themes,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<string>(() => {
    if (typeof window === 'undefined') {
      return 'Rock Bottom';
    }
    return localStorage.getItem('vite-ui-theme') || 'Rock Bottom';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    const selectedTheme = themes.find((t) => t.name === theme) || themes[0];
    
    root.classList.remove(...themes.map(t => t.name.toLowerCase().replace(' ', '-')));
    root.classList.add(selectedTheme.name.toLowerCase().replace(' ', '-'));

    for (const [key, value] of Object.entries(selectedTheme.colors)) {
      root.style.setProperty(key, value);
    }
  }, [theme]);

  const setTheme = (newTheme: string) => {
    localStorage.setItem('vite-ui-theme', newTheme);
    setThemeState(newTheme);
  };

  const value = {
    theme,
    setTheme,
    availableThemes: themes,
  };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
};
