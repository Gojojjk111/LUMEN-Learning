import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

const KEY = 'lumen.settings.v1';
const DEF = { mascot: true, voice: true, rate: 0.95, chatter: true, custom: null, voiceBy: {} };
const load = () => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return DEF; } };
const Ctx = createContext(null);

export function SettingsProvider({ children }) {
  const [s, setS] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, [s]);
  const set = useCallback((patch) => setS((x) => ({ ...x, ...patch })), []);
  const v = useMemo(() => ({ s, set }), [s, set]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export const useSettings = () => useContext(Ctx);

// Загрузка своего маскота: уменьшаем до 512px, храним как dataURL (заменяет старого)
export function fileToMascot(file) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 512 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL('image/png'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    img.src = url;
  });
}
