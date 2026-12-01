import { Users, TrendingUp, CalendarCheck, Star, Radio } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Card, PageHead, Btn, Pill, Avatar, LumiTip } from '../components/ui.jsx';
import { useStore, classLabel, weekActivity } from '../store.jsx';
import { confetti } from '../components/confetti.js';
import { go } from '../nav.js';

export default function Dashboard() {
  const { t, tx, list, fmtDate } = useI18n();
  const { students: STUDENTS, classes: CLASSES, activity } = useStore();
  const wk = weekActivity(activity);
  const maxT = Math.max(1, ...wk.map((d) => d.tasks));
  const sumC = activity.reduce((n, a) => n + a.correct, 0), sumT = activity.reduce((n, a) => n + a.total, 0);
  const sessions7 = activity.filter((a) => wk.some((d) => d.key === a.date)).length;
  const days = list('days');
  const kpis = [
    { k: 'kpi.students', v: STUDENTS.length, i: Users, c: '#FFF3DF' },
    { k: 'kpi.progress', v: sumT ? Math.round((sumC / sumT) * 100) + '%' : '—', i: TrendingUp, c: '#E8FAF8' },
    { k: 'kpi.lessons', v: sessions7, i: CalendarCheck, c: '#E8FCEB' },
    { k: 'kpi.stars', v: STUDENTS.reduce((a, s) => a + s.stars, 0), i: Star, c: '#FFF3DF' },
  ];
  const help = STUDENTS.filter((s) => s.status === 'help' || s.progress < 55);
  return (
    <>
      <PageHead title={`${t('hi')}, ${t('teacher')}!`} sub={`${t('dash.sub')} · ${fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}`}
        action={<Btn onClick={() => go('/connect')}><Radio size={18} />{t('dash.startLive')}</Btn>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-lg mb-section">
        {kpis.map((x) => { const I = x.i; return (
          <Card key={x.k} className="rise !p-gutter-lg" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); if (x.k === 'kpi.stars') confetti(14, { x: r.left + r.width / 2, y: r.top + 30 }); }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ background: x.c }}><I size={20} /></div>
            <div className="font-metric text-metric-lg">{x.v}</div>
            <div className="text-body-sm text-muted-graphite mt-1">{t(x.k)}</div>
          </Card>); })}
      </div>
      <div className="grid lg:grid-cols-3 gap-gutter-lg mb-gutter-lg">
        <Card className="lg:col-span-2">
          <h2 className="font-headline text-headline-md mb-gutter-lg">{t('dash.weekly')}</h2>
          <div className="flex items-end gap-2 sm:gap-4 h-48">
            {wk.map((d, i) => (
              <div key={d.key} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-label-md font-label">{d.tasks || ''}</span>
                <div className="w-full rounded-t-lg transition-all duration-surface-enter" style={{ height: Math.max(4, (d.tasks / maxT) * 78) + '%', background: i === 6 ? '#FF9F1C' : '#4ECDC4' }} title={`${d.tasks} ${t('tasks')} · ⭐ ${d.stars}`} />
                <span className={`text-label-md ${i === 6 ? 'font-bold' : 'text-muted-graphite'}`}>{days[(d.date.getDay() + 6) % 7]}</span>
              </div>))}
          </div>
          <div className="text-body-sm text-muted-graphite mt-2">{t('tasks')}</div>
        </Card>
        <Card>
          <h2 className="font-headline text-headline-md mb-gutter-lg">{t('dash.attention')}</h2>
          <div className="flex flex-col gap-3">
            {help.slice(0, 3).map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                <Avatar name={tx(s.name)} color={s.color} />
                <div className="min-w-0 flex-1"><div className="font-label text-label-lg truncate">{tx(s.name)}</div><div className="text-body-sm text-muted-graphite">{t('focus.' + s.focus)} · {s.progress}%</div></div>
                <Pill tone="#FFF3DF">⚑</Pill>
              </div>))}
          </div>
        </Card>
      </div>
      <div className="grid lg:grid-cols-3 gap-gutter-lg">
        <Card className="lg:col-span-2">
          <h2 className="font-headline text-headline-md mb-gutter-lg">{t('dash.today')}</h2>
          <div className="flex flex-col gap-3">
            {CLASSES.map((c) => (
              <div key={c.id} className="flex items-center gap-4 p-3 rounded-lg bg-warm-milk border border-cloud-border">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl" style={{ background: c.tone }}>{c.emoji}</div>
                <div className="flex-1 min-w-0"><div className="font-label text-label-lg truncate">{tx(classLabel(c, t))}</div><div className="text-body-sm text-muted-graphite">{STUDENTS.filter((s) => s.classId === c.id).length} {t('nav.students').toLowerCase()}</div></div>
                <div className="font-metric font-bold">{c.time}</div>
              </div>))}
          </div>
        </Card>
        <LumiTip title={t('dash.tip')} text={t('dash.tipText')} />
      </div>
    </>
  );
}
