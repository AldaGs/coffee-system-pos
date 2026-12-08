import { createContext } from 'react';
export const ThemeContext = createContext();

// Dark mode is per device ('light' | 'dark' | 'system'), kept in localStorage —
// a dim bar tablet and a bright counter iPad shouldn't share one setting.
// Defaults to light: public pages (menu, order, CFDI) are light-only and run on customers' phones.
const KEY = 'tinypos_theme';
const mq = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)');

export const getDeviceTheme = () => localStorage.getItem(KEY) || 'light';

export function applyDeviceTheme() {
  const pref = getDeviceTheme();
  const dark = pref === 'dark' || (pref === 'system' && !!mq?.matches);
  document.body.classList.toggle('dark-mode', dark);
}

export function setDeviceTheme(pref) {
  localStorage.setItem(KEY, pref);
  applyDeviceTheme();
}

mq?.addEventListener?.('change', applyDeviceTheme);
