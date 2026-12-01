import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSettings } from '../settings.jsx';
import { useSpeak } from '../speech.jsx';
import { useI18n } from '../i18n/index.jsx';
import { confetti } from './confetti.js';

const poses = import.meta.glob('../assets/mascot/*.png', { eager: true, query: '?url', import: 'default' });
const P = (k) => poses[`../assets/mascot/${k}.png`];
export const HEAD = P('head');
const MAP = { happy: 'joy', cheer: 'delight', think: 'question', shy: 'thanks', sleep: 'sleep', hello: 'hello', sad: 'sad', angry: 'angry', surprise: 'surprise', joy: 'joy', delight: 'delight', thanks: 'thanks', question: 'question', main: 'main' };

export function Mascot({ mood = 'happy', size = 160, anim = 'idle', className = '', fallback = null, onClick, alt = 'Lumi' }) {
  const { s } = useSettings();
  if (!s.mascot) return fallback ? <span style={{ fontSize: size * 0.6, lineHeight: 1 }} aria-hidden>{fallback}</span> : null;
  const src = s.custom || P(MAP[mood] || 'joy');
  const cls = anim === 'hop' ? 'mc-hop' : anim === 'spin' ? 'mc-spin' : anim === 'idle' ? 'mc-idle' : '';
  return (
    <div key={s.custom ? 'custom' : mood} className={`mc-in inline-block ${className}`} style={{ width: size }} onClick={onClick}>
      <img src={src} alt={alt} draggable={false} className={`mc-img ${cls}`} style={{ width: '100%', height: 'auto', maxHeight: s.custom ? size * 1.15 : undefined, objectFit: 'contain', filter: 'drop-shadow(0 6px 8px rgba(43,45,66,.12))' }} />
    </div>
  );
}

const Ctx = createContext({ say: () => {}, msg: null, hide: () => {} });
export const useMascot = () => useContext(Ctx);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function MascotProvider({ children }) {
  const speak = useSpeak();
  const [msg, setMsg] = useState(null);
  const timer = useRef();
  const hide = useCallback(() => setMsg(null), []);
  const say = useCallback((text, mood = 'joy', o = {}) => {
    if (!text) return;
    setMsg({ id: Date.now() + Math.random(), text, mood });
    clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(null), o.ms || 3500 + text.length * 55);
    if (o.speak !== false && mood !== 'sleep') speak(text);
    if (o.confetti) confetti(o.confetti);
  }, [speak]);
  const v = useMemo(() => ({ say, msg, hide }), [say, msg, hide]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

const shown = new Set();
export function MascotHost({ route }) {
  const { s } = useSettings();
  const { t } = useI18n();
  const { say, msg, hide } = useMascot();
  const [sleeping, setSleeping] = useState(false);
  const [anim, setAnim] = useState('idle');
  const last = useRef(Date.now()); const clicks = useRef([]); const sleepRef = useRef(false);
  sleepRef.current = sleeping;

  // подпрыгивает, когда говорит
  useEffect(() => { if (!msg) return; setAnim('hop'); const id = setTimeout(() => setAnim('idle'), 750); return () => clearTimeout(id); }, [msg?.id]);

  // подсказка при заходе на страницу (один раз за сессию)
  useEffect(() => {
    if (!s.mascot) return;
    const name = route === '/' ? 'dashboard' : route.slice(1);
    const key = 'm.' + name;
    if (shown.has(name) || t(key) === key) return;
    shown.add(name);
    const id = setTimeout(() => say(t(key), name === 'dashboard' ? 'hello' : 'joy', { speak: false }), 900);
    return () => clearTimeout(id);
  }, [route, s.mascot, t, say]);

  // сон и пробуждение, весёлые фразы
  useEffect(() => {
    if (!s.mascot) return;
    const wake = () => { last.current = Date.now(); if (sleepRef.current) { setSleeping(false); say(t('m.wake'), 'surprise'); } };
    addEventListener('pointerdown', wake); addEventListener('keydown', wake);
    const id = setInterval(() => { if (Date.now() - last.current > 150000 && !sleepRef.current) { setSleeping(true); } }, 5000);
    return () => { removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); clearInterval(id); };
  }, [s.mascot, t, say]);
  useEffect(() => {
    if (!s.mascot || !s.chatter) return;
    const id = setInterval(() => { if (!sleepRef.current && Date.now() - last.current > 20000) say(t('fun.' + (1 + Math.floor(Math.random() * 8))), pick(['joy', 'hello', 'thanks', 'surprise', 'delight']), { speak: false }); }, 50000);
    return () => clearInterval(id);
  }, [s.mascot, s.chatter, t, say]);

  if (!s.mascot) return null;
  const tap = (e) => {
    const now = Date.now(); clicks.current = [...clicks.current.filter((x) => now - x < 3000), now];
    const r = e.currentTarget.getBoundingClientRect(); const at = { x: r.left + r.width / 2, y: r.top };
    if (clicks.current.length >= 5) { clicks.current = []; setAnim('spin'); setTimeout(() => setAnim('idle'), 950); say(t('m.spin'), 'surprise', { confetti: 26 }); return; }
    if (clicks.current.length === 2) return say(t('m.tickle'), 'joy');
    say(t('fun.' + (1 + Math.floor(Math.random() * 8))), pick(['joy', 'hello', 'thanks', 'delight', 'surprise']));
    if (Math.random() < 0.35) confetti(10, at);
  };
  const mood = sleeping ? 'sleep' : msg?.mood || 'joy';
  return (
    <div className="no-print fixed z-40 right-2 bottom-[70px] lg:right-5 lg:bottom-3 flex flex-col items-end pointer-events-none">
      {msg && !sleeping && (
        <button onClick={hide} key={msg.id} className="pointer-events-auto relative mb-2 mr-2 max-w-[250px] sm:max-w-[300px] text-left bg-white border-2 border-cloud-border rounded-2xl shadow-lg px-4 py-2.5 font-title font-bold text-[15px] leading-snug text-soft-graphite pop">
          {msg.text}
          <i className="absolute -bottom-[9px] right-10 w-4 h-4 bg-white border-r-2 border-b-2 border-cloud-border rotate-45" />
        </button>)}
      <button onClick={tap} aria-label="Lumi" className="pointer-events-auto active:scale-95 transition-transform">
        <Mascot mood={mood} size={window.innerWidth < 1024 ? 92 : 124} anim={sleeping ? 'idle' : anim} />
      </button>
    </div>
  );
}
