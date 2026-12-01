import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Card, PageHead, Btn } from '../components/ui.jsx';
import { useStore, classLabel, dkey } from '../store.jsx';
import { useMascot } from '../components/Mascot.jsx';

export default function Calendar() {
  const { t, tx, list, fmtDate } = useI18n();
  const { classes, events, addEvent, removeEvent } = useStore();
  const { say } = useMascot();
  const now = new Date();
  const [m, setM] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [sel, setSel] = useState(now);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('10:00');
  const days = list('days');
  const first = (m.getDay() + 6) % 7;
  const count = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => new Date(m.getFullYear(), m.getMonth(), i + 1))];
  const same = (a, b) => a && b && a.toDateString() === b.toDateString();
  const classEv = (d) => classes.filter((c) => (c.days || []).includes((d.getDay() + 6) % 7));
  const custom = (d) => events.filter((e) => e.date === dkey(d));
  const add = (e) => { e.preventDefault(); if (!title.trim()) return; addEvent({ date: dkey(sel), title, time }); setTitle(''); say(t('m.eventAdd'), 'thanks', { confetti: 10 }); };
  const all = [...classEv(sel).map((c) => ({ k: 'c' + c.id, emoji: c.emoji, name: tx(classLabel(c, t)), time: c.time })), ...custom(sel).map((e) => ({ k: e.id, emoji: '📌', name: e.title, time: e.time, id: e.id }))].sort((a, b) => a.time.localeCompare(b.time));
  return (
    <>
      <PageHead title={t('cal.title')} sub={t('cal.sub')} />
      <div className="grid lg:grid-cols-3 gap-gutter-lg">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-gutter-lg">
            <button aria-label="prev" className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-warm-milk flex items-center justify-center" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))}><ChevronLeft /></button>
            <h2 className="font-headline text-headline-md capitalize">{fmtDate(m, { month: 'long', year: 'numeric' })}</h2>
            <button aria-label="next" className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-warm-milk flex items-center justify-center" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))}><ChevronRight /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
            {days.map((d) => <div key={d} className="text-label-md text-muted-graphite py-1">{d}</div>)}
            {cells.map((d, i) => d ? (
              <button key={i} onClick={() => setSel(d)} className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-1 text-body-md font-label transition ${same(d, sel) ? 'bg-sun-mandarin' : same(d, now) ? 'bg-warm-milk border-2 border-sun-mandarin' : 'bg-warm-milk border border-cloud-border hover:bg-white'}`}>
                {d.getDate()}
                <span className="flex gap-0.5 h-1.5">{classEv(d).length > 0 && <i className="w-1.5 h-1.5 rounded-full bg-sky-cyan" />}{custom(d).length > 0 && <i className="w-1.5 h-1.5 rounded-full bg-[#7C5CD6]" />}</span>
              </button>) : <div key={i} />)}
          </div>
        </Card>
        <Card>
          <div className="font-headline text-headline-md mb-1 capitalize">{fmtDate(sel, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          {same(sel, now) && <div className="text-label-md text-cyan-deep mb-1">{t('cal.today')}</div>}
          <div className="flex flex-col gap-2 mt-3">
            {all.length === 0 && <div className="text-muted-graphite text-body-md">{t('cal.noEvents')}</div>}
            {all.map((c) => (
              <div key={c.k} className="flex items-center gap-3 p-3 rounded-lg bg-warm-milk border border-cloud-border">
                <span className="text-2xl">{c.emoji}</span><div className="flex-1 min-w-0 font-label text-label-lg truncate">{c.name}</div><b className="font-metric">{c.time}</b>
                {c.id && <button aria-label={t('delete')} onClick={() => removeEvent(c.id)} className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-[#FFE1D6] flex items-center justify-center"><X size={16} /></button>}
              </div>))}
          </div>
          <form onSubmit={add} className="mt-gutter-xl pt-gutter-lg border-t border-cloud-border flex flex-col gap-2">
            <div className="font-label text-label-lg">{t('cal.addEvent')}</div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('cal.eventTitle')} className="min-h-[44px] rounded-lg border-cloud-border focus:ring-sun-mandarin focus:border-sun-mandarin" />
            <div className="flex gap-2"><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="min-h-[44px] rounded-lg border-cloud-border focus:ring-sun-mandarin focus:border-sun-mandarin" /><Btn type="submit" className="flex-1"><Plus size={18} />{t('cal.addEvent')}</Btn></div>
          </form>
        </Card>
      </div>
    </>
  );
}
