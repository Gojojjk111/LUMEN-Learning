import { Star, Clock, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Lumi } from '../components/Lumi.jsx';
import { Btn } from '../components/ui.jsx';
import { go } from '../nav.js';
import { useEffect } from 'react';
import { useSpeak } from '../speech.jsx';
import { confetti } from '../components/confetti.js';

export default function Results({ result }) {
  const { t } = useI18n();
  const speak = useSpeak();
  useEffect(() => { confetti(30); const id = setTimeout(() => speak(t('m.done')), 500); return () => clearTimeout(id); }, []); // eslint-disable-line
  const mm = Math.floor(result.sec / 60), ss = String(result.sec % 60).padStart(2, '0');
  const stat = (I, label, v) => <div className="flex-1 min-w-[120px] bg-soft-cloud border border-cloud-border rounded-xl p-4 text-center"><I className="mx-auto mb-1" size={22} /><div className="font-metric text-metric-lg">{v}</div><div className="text-body-sm text-muted-graphite">{label}</div></div>;
  return (
    <div className="min-h-screen bg-warm-milk flex flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="bob"><Lumi mood="cheer" size={230} fallback="🎉" /></div>
      <div className="flex gap-2 text-5xl">{[0, 1, 2].map((k) => <span key={k} className="pop" style={{ animationDelay: k * 180 + 'ms', opacity: k < result.stars ? 1 : 0.2, filter: k < result.stars ? 'none' : 'grayscale(1)' }}>⭐</span>)}</div>
      <h1 className="font-display text-display-lg-mobile md:text-display-lg">{t('res.title')}</h1>
      {result.name && <div className="font-title text-student-title">{result.name}</div>}
      <p className="text-body-lg text-muted-graphite">{t('res.sub')}</p>
      <div className="flex flex-wrap gap-3 w-full max-w-md">
        {stat(Star, t('res.stars'), result.stars)}
        {stat(CheckCircle2, t('res.correct'), `${result.correct}/${result.total}`)}
        {stat(Clock, t('res.time'), `${mm}:${ss}`)}
      </div>
      <div className="flex gap-3 flex-wrap justify-center"><Btn kind="ghost" onClick={() => go('/student')}>{t('res.replay')}</Btn><Btn onClick={() => go('/')}>{t('res.home')}</Btn></div>
    </div>
  );
}
