import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { DICT, LANGS } from './dict.js';
import { toCyrillic } from './translit.js';

const Ctx = createContext(null);
const KEY = 'lumen.lang';

function detect() {
  try {
    const s = localStorage.getItem(KEY);
    if (s && LANGS.some((l) => l.code === s)) return s;
  } catch {}
  const n = (navigator.language || 'uz').toLowerCase();
  if (n.startsWith('ru')) return 'ru';
  if (n.startsWith('en')) return 'en';
  if (n.startsWith('kk')) return 'kk';
  if (n.startsWith('tr')) return 'tr';
  return 'uz';
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(detect);
  const meta = LANGS.find((l) => l.code === lang);
  const base = lang === 'uz-Cyrl' ? 'uz' : lang;

  const setLang = useCallback((c) => {
    setLangState(c);
    try { localStorage.setItem(KEY, c); } catch {}
  }, []);

  useEffect(() => { document.documentElement.lang = lang === 'uz-Cyrl' ? 'uz-Cyrl' : lang; }, [lang]);

  const value = useMemo(() => {
    const t = (k) => {
      const s = DICT[base]?.[k] ?? DICT.en[k] ?? k;
      return lang === 'uz-Cyrl' ? toCyrillic(s) : s;
    };
    const tx = (s) => (lang === 'uz-Cyrl' ? toCyrillic(s) : s); // для данных (имена и т.п.)
    const list = (k) => t(k).split(',');
    const fmtDate = (d, o = {}) => {
      const M = t('months').split(','), G = t('monthsG').split(','), W = t('wdays').split(',');
      const parts = [];
      if (o.day) parts.push(d.getDate());
      if (o.month) parts.push(o.day ? G[d.getMonth()] : M[d.getMonth()]);
      if (o.year) parts.push(d.getFullYear());
      const main = parts.join(' ');
      return o.weekday ? (main ? W[d.getDay()] + ', ' + main : W[d.getDay()]) : main;
    };
    return { lang, setLang, t, tx, list, fmtDate, meta, base };
  }, [lang, base, meta, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
export { LANGS };
