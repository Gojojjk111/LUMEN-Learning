import { useState } from 'react';
import { Clock, ListChecks, Play, Trash2 } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Card, PageHead, Btn, Pill } from '../components/ui.jsx';
import { LESSONS } from '../data.js';
import { useStore } from '../store.jsx';
import { go } from '../nav.js';

export default function Lessons() {
  const { t } = useI18n();
  const { savedLessons, removeLesson } = useStore();
  const [f, setF] = useState('all');
  const cats = ['all', 'speech', 'math', 'attention', 'logic', 'motor'];
  const shown = LESSONS.filter((l) => f === 'all' || l.cat === f);
  return (
    <>
      <PageHead title={t('lessons.title')} sub={t('lessons.sub')} action={<Btn kind="ghost" onClick={() => go('/builder')}>{t('nav.builder')}</Btn>} />
      {savedLessons.length > 0 && (
        <section className="mb-section">
          <h2 className="font-headline text-headline-md mb-gutter-lg">{t('lessons.mine')}</h2>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-gutter-lg">
            {savedLessons.map((l) => { const items = l.items.map((id) => LESSONS.find((x) => x.id === id)).filter(Boolean); return (
              <Card key={l.id} className="flex flex-col gap-3 rise">
                <div className="flex items-start justify-between gap-2"><h3 className="font-headline text-headline-md">{l.name}</h3>
                  <button aria-label={t('delete')} onClick={() => removeLesson(l.id)} className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 rounded-lg hover:bg-[#FFE1D6] flex items-center justify-center"><Trash2 size={18} /></button></div>
                <div className="flex gap-1 text-3xl">{items.map((x, i) => <span key={i}>{x.emoji}</span>)}</div>
                <div className="text-body-sm text-muted-graphite flex items-center gap-1"><Clock size={16} />{items.reduce((n, x) => n + x.min, 0)} {t('minutes')} · {items.length} {t('tasks')}</div>
                <Btn onClick={() => go('/connect')} className="mt-auto"><Play size={16} />{t('start')}</Btn>
              </Card>); })}
          </div>
        </section>)}
      <div className="flex flex-wrap gap-2 mb-gutter-xl">
        {cats.map((c) => (
          <button key={c} onClick={() => setF(c)} className={`min-h-[44px] px-4 rounded-full font-label text-label-lg border transition ${f === c ? 'bg-sun-mandarin border-sun-mandarin' : 'bg-warm-milk border-cloud-border hover:bg-soft-cloud'}`}>
            {c === 'all' ? t('filter.all') : t('cat.' + c)}
          </button>))}
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-gutter-lg">
        {shown.map((l) => (
          <Card key={l.id} className="flex flex-col gap-4 rise hover:-translate-y-1 transition duration-card-hover">
            <div className="h-28 rounded-lg flex items-center justify-center text-6xl" style={{ background: l.tone }}>{l.emoji}</div>
            <div><Pill tone={l.tone}>{t('cat.' + l.cat)}</Pill><h3 className="font-headline text-headline-md mt-2">{t(l.key)}</h3></div>
            <div className="flex items-center gap-4 text-body-sm text-muted-graphite">
              <span className="flex items-center gap-1"><Clock size={16} />{l.min} {t('minutes')}</span>
              <span className="flex items-center gap-1"><ListChecks size={16} />{l.tasks} {t('tasks')}</span>
            </div>
            <Btn onClick={() => go('/connect')} className="mt-auto"><Play size={16} />{t('start')}</Btn>
          </Card>))}
      </div>
    </>
  );
}
