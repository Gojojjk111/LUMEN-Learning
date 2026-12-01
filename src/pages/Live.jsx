import { useEffect, useState } from 'react';
import { Pause, Play, Coffee, Heart, Flag } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Card, PageHead, Btn, Avatar, Progress } from '../components/ui.jsx';
import { Lumi } from '../components/Lumi.jsx';
import { useStore } from '../store.jsx';
import { useMascot } from '../components/Mascot.jsx';
import { confetti } from '../components/confetti.js';

const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
export default function Live({ onFinish }) {
  const { t, tx } = useI18n();
  const { students: STUDENTS } = useStore();
  const { say } = useMascot();
  const [left, setLeft] = useState(7 * 60);
  const [run, setRun] = useState(true);
  const [brk, setBrk] = useState(false);
  const [prog, setProg] = useState(() => Object.fromEntries(STUDENTS.map((s) => [s.id, Math.round(s.progress / 4)])));
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!run || brk) return;
    const id = setInterval(() => {
      setLeft((l) => Math.max(0, l - 1));
      setProg((p) => { const n = { ...p }; const s = STUDENTS[Math.floor(Math.random() * STUDENTS.length)]; if (s && s.status !== 'help') n[s.id] = Math.min(100, (n[s.id] || 0) + 2); return n; });
    }, 1000);
    return () => clearInterval(id);
  }, [run, brk, STUDENTS]);
  const status = (s) => (s.status === 'help' ? 'help' : (prog[s.id] || 0) >= 100 ? 'done' : 'working');
  const praise = (s) => { setToast(`${t('live.praised')} ${tx(s.name).split(' ')[0]} ⭐`); setTimeout(() => setToast(''), 1800); say(t('m.praise'), 'delight', { confetti: 14 }); };
  const finishLive = () => { const tasks = Math.max(1, Math.round(STUDENTS.reduce((n, s) => n + Math.min(100, prog[s.id] || 0) / 100 * 6, 0))); onFinish({ correct: tasks, total: tasks, tasks, stars: Math.max(1, Math.round(tasks / 6)), sec: 7 * 60 - left, studentId: null }); };
  const chip = { help: ['#FFE1D6', t('live.help')], working: ['#E8FAF8', t('live.working')], done: ['#E8FCEB', t('live.done')] };
  const pct = (left / (7 * 60)) * 100;
  return (
    <>
      <PageHead title={t('live.title')} sub={t('live.sub')} action={
        <div className="flex flex-wrap gap-2">
          <Btn kind="ghost" onClick={() => setRun(!run)}>{run ? <Pause size={18} /> : <Play size={18} />}{run ? t('live.pause') : t('live.resume')}</Btn>
          <Btn kind="teal" onClick={() => { setBrk(true); say(t('m.break'), 'sleep', { speak: false }); }}><Coffee size={18} />{t('live.break')}</Btn>
          <Btn onClick={finishLive}>{t('live.end')}</Btn>
        </div>} />
      <div className="grid lg:grid-cols-4 gap-gutter-lg">
        <Card className="flex flex-col items-center justify-center gap-3 lg:row-span-1">
          <div className="text-label-md text-muted-graphite">{t('live.timer')}</div>
          <div className="relative w-36 h-36">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90"><circle cx="50" cy="50" r="44" fill="none" stroke="#D8E6F5" strokeWidth="9" /><circle cx="50" cy="50" r="44" fill="none" stroke="#FF9F1C" strokeWidth="9" strokeLinecap="round" strokeDasharray={276.5} strokeDashoffset={276.5 * (1 - pct / 100)} style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>
            <div className="absolute inset-0 flex items-center justify-center font-metric text-[30px] font-extrabold">{fmt(left)}</div>
          </div>
        </Card>
        <div className="lg:col-span-3 grid sm:grid-cols-2 gap-gutter-lg">
          {STUDENTS.map((s) => { const st = status(s); return (
            <Card key={s.id} className={`!p-gutter-lg ${st === 'help' ? '!border-sun-mandarin !border-2' : ''}`}>
              <div className="flex items-center gap-3 mb-3">
                <Avatar name={tx(s.name)} color={s.color} />
                <div className="flex-1 min-w-0"><div className="font-label text-label-lg truncate">{tx(s.name)}</div>
                  <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-label-sm" style={{ background: chip[st][0] }}>{chip[st][1]}</span></div>
                <button aria-label={t('live.praise')} title={t('live.praise')} onClick={() => praise(s)} className="min-w-[44px] min-h-[44px] rounded-lg bg-warm-milk border border-cloud-border flex items-center justify-center hover:bg-sun-mandarin"><Heart size={18} /></button>
              </div>
              <Progress value={(prog[s.id] || 0)} color={s.color} />
            </Card>); })}
        </div>
      </div>
      {toast && <div className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-full bg-soft-graphite text-warm-milk font-label pop">{toast}</div>}
      {brk && (
        <div className="fixed inset-0 z-50 bg-sky-cyan/95 flex flex-col items-center justify-center gap-6 p-6 text-center">
          <div className="breathe"><Lumi mood="sleep" size={220} fallback="😴" /></div>
          <h2 className="font-display text-display-lg-mobile md:text-display-lg">{t('live.breakTitle')}</h2>
          <p className="text-body-lg max-w-md">{t('live.breakText')}</p>
          <Btn onClick={() => setBrk(false)} className="bg-warm-milk">{t('live.resume')}</Btn>
        </div>)}
    </>
  );
}
