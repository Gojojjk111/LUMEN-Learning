import { useState } from 'react';
import { Users, Clock, Plus, Trash2 } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Card, PageHead, Btn } from '../components/ui.jsx';
import { useStore, classLabel } from '../store.jsx';
import { go } from '../nav.js';
import { useMascot } from '../components/Mascot.jsx';
import { confetti } from '../components/confetti.js';

const EMOJIS = ['☀️', '⭐', '☁️', '🌈', '🦋', '🐝', '🌸', '🚀'];
export default function Classes() {
  const { t, tx, list } = useI18n();
  const { say } = useMascot();
  const [days, setDays] = useState([0, 2, 4]);
  const { classes, students, addClass, removeClass } = useStore();
  const [form, setForm] = useState(false);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🌈');
  const [time, setTime] = useState('09:00');
  const [confirm, setConfirm] = useState(null);
  const submit = (e) => { e.preventDefault(); if (!name.trim()) return; addClass({ name, emoji, time, days }); setName(''); setForm(false); say(t('m.classAdded'), 'delight', { confetti: 20 }); };
  return (
    <>
      <PageHead title={t('cls.title')} sub={t('cls.sub')} action={<Btn onClick={() => setForm(!form)}><Plus size={18} />{t('cls.add')}</Btn>} />
      {form && (
        <Card className="mb-gutter-xl pop">
          <form onSubmit={submit} className="grid md:grid-cols-[2fr_1fr_auto] gap-gutter-lg items-end">
            <label className="block"><span className="text-label-md text-muted-graphite">{t('cls.name')}</span>
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border-cloud-border focus:ring-sun-mandarin focus:border-sun-mandarin" /></label>
            <label className="block"><span className="text-label-md text-muted-graphite">{t('cls.time')}</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border-cloud-border focus:ring-sun-mandarin focus:border-sun-mandarin" /></label>
            <div className="flex gap-2"><Btn type="submit">{t('cls.create')}</Btn><Btn type="button" kind="ghost" onClick={() => setForm(false)}>{t('cancel')}</Btn></div>
            <div className="md:col-span-3"><span className="text-label-md text-muted-graphite">{t('cls.days')}</span>
              <div className="flex flex-wrap gap-2 mt-1">{list('days').map((d, i) => <button type="button" key={i} onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort())} className={`min-w-[52px] min-h-[44px] px-3 rounded-lg border-2 font-label ${days.includes(i) ? 'border-sun-mandarin bg-soft-orange' : 'border-cloud-border bg-warm-milk'}`}>{d}</button>)}</div></div>
            <div className="md:col-span-3"><span className="text-label-md text-muted-graphite">{t('cls.emoji')}</span>
              <div className="flex flex-wrap gap-2 mt-1">{EMOJIS.map((e) => <button type="button" key={e} onClick={() => setEmoji(e)} className={`w-12 h-12 text-2xl rounded-lg border-2 ${emoji === e ? 'border-sun-mandarin bg-soft-orange' : 'border-cloud-border bg-warm-milk'}`}>{e}</button>)}</div></div>
          </form>
        </Card>)}
      {classes.length === 0 && <Card className="text-center text-muted-graphite">{t('cls.empty')}</Card>}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg">
        {classes.map((c) => (
          <Card key={c.id} className="rise flex flex-col gap-4">
            <div className="h-32 rounded-lg flex items-center justify-center text-6xl" style={{ background: c.tone }}>{c.emoji}</div>
            <h3 className="font-headline text-headline-md">{tx(classLabel(c, t))}</h3>
            <div className="flex gap-5 text-body-md text-muted-graphite"><span className="flex items-center gap-1"><Users size={16} />{students.filter((s) => s.classId === c.id).length}</span><span className="flex items-center gap-1"><Clock size={16} />{c.time}</span></div>
            <div className="flex gap-2">
              <Btn kind="ghost" className="flex-1" onClick={() => go('/students?c=' + c.id)}>{t('open')}</Btn>
              {confirm === c.id
                ? <Btn className="!bg-[#FFB4A2]" onClick={() => { removeClass(c.id); setConfirm(null); say(t('m.classDel'), 'sad'); }}>{t('sure')}</Btn>
                : <button aria-label={t('delete')} title={t('delete')} onClick={() => { setConfirm(c.id); setTimeout(() => setConfirm(null), 3500); }} className="min-w-[44px] min-h-[44px] rounded-lg border border-cloud-border bg-warm-milk flex items-center justify-center hover:bg-[#FFE1D6]"><Trash2 size={18} /></button>}
            </div>
          </Card>))}
      </div>
    </>
  );
}
