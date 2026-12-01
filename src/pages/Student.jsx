import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, HandHelping, X, User } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Lumi } from '../components/Lumi.jsx';
import { Avatar } from '../components/ui.jsx';
import { buildExercises } from '../data.js';
import { useStore } from '../store.jsx';
import { useSettings } from '../settings.jsx';
import { useSpeak } from '../speech.jsx';
import { confetti } from '../components/confetti.js';

export default function Student({ onFinish, exit, langSwitch }) {
  const { t, tx, base } = useI18n();
  const { students } = useStore();
  const { s: cfg } = useSettings();
  const speak = useSpeak();
  const [who, setWho] = useState(null); // {id,name} | {id:null,name:''}
  const ex = useMemo(() => buildExercises(base), [base]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState(null);
  const [res, setRes] = useState(null);
  const [score, setScore] = useState(0);
  const [helped, setHelped] = useState(false);
  const t0 = useRef(Date.now());
  const cur = ex[i];
  const answer = cur.type === 'count' ? cur.n : cur.ans;
  const qText = t(cur.q);

  // мини-подсказка голосом при смене вопроса
  useEffect(() => { if (who) { const id = setTimeout(() => speak(qText), 450); return () => clearTimeout(id); } }, [who, i, base]); // eslint-disable-line

  const header = (
    <header className="flex items-center gap-3 p-gutter-lg">
      <button aria-label="Exit" onClick={exit} className="min-w-[44px] min-h-[44px] rounded-full bg-soft-cloud flex items-center justify-center"><X /></button>
      <div className="flex-1 flex gap-1.5">{who && ex.map((_, k) => <div key={k} className={`h-3 flex-1 rounded-full ${k < i ? 'bg-mint-apple' : k === i ? 'bg-sun-mandarin' : 'bg-cloud-border'}`} />)}</div>
      {langSwitch}
    </header>);

  if (!who) {
    return (
      <div className="min-h-screen bg-warm-milk flex flex-col">
        {header}
        <main className="flex-1 flex flex-col items-center gap-5 px-gutter-lg pb-10 max-w-4xl w-full mx-auto">
          <Lumi mood="hello" size={150} fallback="🦊" />
          <h1 className="font-title text-student-display-mobile md:text-student-display text-center">{t('st.who')}</h1>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full">
            {students.map((s) => (
              <button key={s.id} onClick={() => { t0.current = Date.now(); setWho({ id: s.id, name: tx(s.name) }); }} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-soft-cloud border-2 border-cloud-border hover:border-sun-mandarin active:scale-95 transition min-h-[110px]">
                <Avatar name={tx(s.name)} color={s.color} size={52} /><span className="font-title font-bold text-center leading-tight">{tx(s.name).split(' ')[0]}</span>
              </button>))}
            <button onClick={() => { t0.current = Date.now(); setWho({ id: null, name: '' }); }} className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-warm-milk border-2 border-dashed border-cloud-border hover:border-sun-mandarin min-h-[110px]"><User size={30} /><span className="font-title font-bold">{t('st.guest')}</span></button>
          </div>
        </main>
      </div>);
  }

  const check = (v) => {
    if (res === 'ok') return;
    setSel(v);
    if (v === answer) { setRes('ok'); setScore((x) => x + 1); speak(t('st.good')); confetti(16); } else { setRes('no'); speak(t('st.again')); }
  };
  const next = () => {
    if (i + 1 >= ex.length) return onFinish({ correct: score, total: ex.length, tasks: ex.length, stars: Math.max(1, Math.round((score / ex.length) * 3)), sec: Math.round((Date.now() - t0.current) / 1000), studentId: who.id, name: who.name });
    setI(i + 1); setSel(null); setRes(null);
  };
  const mood = res === 'ok' ? 'cheer' : res === 'no' ? 'sad' : helped ? 'think' : i === 0 ? 'hello' : 'happy';
  const say = res === 'ok' ? t('st.good') : res === 'no' ? t('st.again') : helped ? t('st.helpSent') : i === 0 ? (who.name ? `${who.name.split(' ')[0]}! ` : '') + t('st.hello') : qText;

  return (
    <div className="min-h-screen bg-warm-milk flex flex-col">
      {header}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 px-gutter-lg pb-8 max-w-5xl w-full mx-auto">
        <div className="flex flex-col items-center gap-3 lg:w-2/5">
          <div className="relative bg-soft-cloud border border-cloud-border rounded-xl px-5 py-3 text-student-title font-title text-center max-w-xs pop" key={say}>{say}
            <i className="absolute left-1/2 -bottom-2 w-4 h-4 bg-soft-cloud border-r border-b border-cloud-border rotate-45 -translate-x-1/2" /></div>
          <div className={res === 'ok' ? 'wob' : ''}><Lumi mood={mood} size={210} /></div>
        </div>
        <section className="flex-1 w-full flex flex-col items-center gap-6">
          <div className="flex items-center gap-3 text-center">
            <h1 className="font-title text-student-display-mobile md:text-student-display">{qText}</h1>
            {cfg.voice && <button aria-label={t('st.listen')} onClick={() => speak(qText + (cur.word ? ' — ' + cur.word : ''))} className="min-w-[56px] min-h-[56px] rounded-full bg-sky-cyan flex items-center justify-center shrink-0"><Volume2 /></button>}
          </div>
          <div className="bg-soft-cloud border border-cloud-border rounded-xl p-6 min-h-[130px] flex flex-wrap items-center justify-center gap-2 text-[56px] w-full max-w-lg text-center">
            {cur.type === 'count' && Array.from({ length: cur.n }, (_, k) => <span key={k} className="pop" style={{ animationDelay: k * 80 + 'ms' }}>{cur.emoji}</span>)}
            {cur.type === 'sound' && <div><div className="text-[88px] leading-none">{cur.emoji}</div><div className="font-title text-student-title mt-2">{cur.word}</div></div>}
            {cur.type === 'bigger' && <span className="font-metric font-extrabold text-[72px] tracking-wide">{cur.opts[0]} <span className="text-muted-graphite text-[40px]">?</span> {cur.opts[1]}</span>}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {cur.opts.map((o) => {
              const state = sel === o ? (res === 'ok' ? 'bg-mint-apple border-mint-deep' : 'bg-[#FFE1D6] border-sun-mandarin wob') : 'bg-soft-cloud border-cloud-border hover:bg-white';
              return <button key={o} onClick={() => check(o)} className={`min-w-[88px] min-h-[88px] px-5 rounded-xl border-2 font-metric text-[40px] font-extrabold transition active:scale-95 ${state}`}>{o}</button>;
            })}
          </div>
          <div className="flex gap-3 flex-wrap justify-center">
            <button onClick={() => { setHelped(true); speak(t('st.helpSent')); }} className="min-h-[56px] px-5 rounded-full bg-warm-milk border-2 border-cloud-border font-label text-label-lg flex items-center gap-2"><HandHelping size={20} />{t('st.help')}</button>
            {res === 'ok' && <button onClick={next} className="min-h-[56px] px-8 rounded-full bg-sun-mandarin font-title text-student-title pop">{t('st.next')} →</button>}
          </div>
        </section>
      </main>
    </div>
  );
}
