import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'system' | 'dark' | 'light';

export function applyTheme(mode: ThemeMode, target?: HTMLElement): void {
  if (typeof document === 'undefined') return;
  const el = target ?? document.documentElement;
  el.classList.add('sk-theme-switching');

  if (mode === 'system') {
    el.removeAttribute('data-theme');
  } else {
    el.setAttribute('data-theme', mode);
  }

  // Force reflow so transition suppression applies cleanly across the theme flip
  void el.offsetHeight;
  requestAnimationFrame(() => {
    el.classList.remove('sk-theme-switching');
  });
}

export function useTheme(storageKey = 'settingskit-theme', defaultTheme: ThemeMode = 'system') {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return defaultTheme;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved === 'system' || saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch {
      // Ignore storage errors (private mode, sandboxed iframes)
    }
    return defaultTheme;
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // Ignore storage errors
      }
    },
    [storageKey],
  );

  return [theme, setTheme] as const;
}
