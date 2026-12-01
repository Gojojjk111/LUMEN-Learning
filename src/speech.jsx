import { useCallback, useEffect, useState } from 'react';
import { useI18n } from './i18n/index.jsx';
import { useSettings } from './settings.jsx';
import { toCyrillic } from './i18n/translit.js';

const has = typeof speechSynthesis !== 'undefined';
let voices = [];
const refresh = () => { try { voices = speechSynthesis.getVoices(); } catch {} return voices; };
if (has) { refresh(); speechSynthesis.addEventListener?.('voiceschanged', refresh); }

export function useVoices() {
  const [v, setV] = useState(refresh);
  useEffect(() => {
    if (!has) return;
    const f = () => setV([...refresh()]);
    speechSynthesis.addEventListener?.('voiceschanged', f); f();
    const id = setTimeout(f, 800); // некоторые браузеры отдают список с задержкой
    return () => { speechSynthesis.removeEventListener?.('voiceschanged', f); clearTimeout(id); };
  }, []);
  return v;
}

const pref = (base) => (base === 'uz-Cyrl' ? 'uz' : base);
const norm = (l) => l.toLowerCase().replace('_', '-');
// чем выше балл — тем естественнее голос (нейросетевые «Natural/Online» — лучшие)
export function score(v) {
  const n = v.name.toLowerCase(); let sc = 0;
  if (/natural|neural/.test(n)) sc += 100;
  if (/premium|enhanced/.test(n)) sc += 60;
  if (/online/.test(n)) sc += 40;
  if (/google/.test(n)) sc += 30;
  if (/microsoft/.test(n)) sc += 10;
  if (!v.localService) sc += 15;
  if (/compact|espeak|festival/.test(n)) sc -= 60;
  return sc;
}
export const voicesFor = (base, list = voices) => list.filter((v) => norm(v.lang).startsWith(pref(base))).sort((a, b) => score(b) - score(a));

// выбор голоса; для uz/kk без своего голоса читаем русским голосом (кириллицей)
export function pickVoice(base, wanted) {
  const own = voicesFor(base);
  if (own.length) return { voice: own.find((v) => v.name === wanted) || own[0], fallback: false, ru: false };
  if (base === 'uz' || base === 'uz-Cyrl' || base === 'kk') {
    const ru = voicesFor('ru'); return { voice: ru.find((v) => v.name === wanted) || ru[0] || null, fallback: true, ru: true };
  }
  return { voice: null, fallback: true, ru: false };
}

// Подготовка текста: правильное произношение слов
const BRAND = { uz: ['Lyumi', 'Lyumen'], 'uz-Cyrl': ['Люми', 'Люмен'], ru: ['Луми', 'Люмен'], en: ['Loomy', 'Loo-men'], kk: ['Луми', 'Люмен'], tr: ['Lumi', 'Lümen'] };
function prep(text, base, ruVoice) {
  let s = String(text)
    .replace(/[\u{1F000}-\u{1FFFF}☀-➿️]/gu, ' ')   // эмодзи
    .replace(/[«»“”"]/g, '').replace(/\s*→\s*/g, ' ').replace(/…/g, '...').replace(/\s+/g, ' ').trim();
  const [lumi, lumen] = BRAND[base] || BRAND.en;
  s = s.replace(/\bLUMEN\b/g, lumen).replace(/\bLumi\b/g, lumi);
  if (base === 'uz') s = s.replace(/([oOgG])[‘’'`ʼ]/g, '$1ʻ').replace(/[‘’`]/g, 'ʼ');
  if (ruVoice) {
    if (base === 'uz') s = toCyrillic(s);
    s = s.replace(/ў/g, 'у').replace(/Ў/g, 'У').replace(/қ/g, 'к').replace(/Қ/g, 'К').replace(/ғ/g, 'г').replace(/Ғ/g, 'Г').replace(/ҳ/g, 'х').replace(/Ҳ/g, 'Х').replace(/ү/g, 'у').replace(/ұ/g, 'у').replace(/ә/g, 'а').replace(/ө/g, 'о').replace(/і/g, 'и').replace(/ң/g, 'н').replace(/һ/g, 'х');
  }
  return s;
}
// предложения отдельно — естественные паузы и интонация
const chunks = (s) => s.split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean);

export function speakNow(text, { base, wanted, rate = 0.95, pitch = 1.04, speechLang }) {
  if (!has || !text) return false;
  try {
    const p = pickVoice(base, wanted);
    const clean = prep(text, base, p.ru);
    if (!clean) return false;
    speechSynthesis.cancel();
    for (const part of chunks(clean)) {
      const u = new SpeechSynthesisUtterance(part);
      if (p.voice) { u.voice = p.voice; u.lang = p.voice.lang; } else u.lang = speechLang;
      u.rate = rate; u.pitch = pitch; u.volume = 1;
      speechSynthesis.speak(u);
    }
    return true;
  } catch { return false; }
}

export function useSpeak() {
  const { lang, meta } = useI18n();
  const { s } = useSettings();
  const wanted = s.voiceBy?.[lang];
  return useCallback((text, { force = false } = {}) => {
    if (!s.voice && !force) return false;
    return speakNow(text, { base: lang, wanted, rate: s.rate, speechLang: meta.speech });
  }, [lang, meta, s.voice, s.rate, wanted]);
}
