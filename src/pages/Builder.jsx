import { useState } from 'react';
import { Plus, X, Printer, Save, GripVertical, Check } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Card, PageHead, Btn } from '../components/ui.jsx';
import { LESSONS } from '../data.js';
import { useStore } from '../store.jsx';
import { useMascot } from '../components/Mascot.jsx';

export default function Builder() {
  const { t } = useI18n();
  const { saveLesson } = useStore();
  const { say } = useMascot();
  const [name, setName] = useState('');
  const [items, setItems] = useState([LESSONS[0], LESSONS[1]].map((l, i) => ({ ...l, uid: i })));
  const [over, setOver] = useState(false);
  const [saved, setSaved] = useState(false);
  const add = (l) => setItems((a) => [...a, { ...l, uid: Date.now() + Math.random() }]);
  const total = items.reduce((s, x) => s + x.min, 0);
  const drop = (e) => { e.preventDefault(); setOver(false); const id = +e.dataTransfer.getData('text/plain'); const l = LESSONS.find((x) => x.id === id); if (l) add(l); };
  const save = () => { if (!items.length) return; saveLesson({ name: name.trim() || t('b.lesson'), items: items.map((x) => x.id) }); setSaved(true); setName(''); say(t('m.saved'), 'delight', { confetti: 18 }); setTimeout(() => setSaved(false), 2200); };
  return (
    <>
      <PageHead title={t('b.title')} sub={t('b.sub')} action={<div className="flex flex-wrap gap-2 no-print"><Btn kind="ghost" onClick={() => window.print()}><Printer size={18} />{t('b.print')}</Btn><Btn onClick={save}>{saved ? <Check size={18} /> : <Save size={18} />}{saved ? t('b.saved') : t('b.save')}</Btn></div>} />
      <div className="grid lg:grid-cols-5 gap-gutter-lg">
        <Card className="lg:col-span-2 no-print">
          <h2 className="font-headline text-headline-md mb-gutter-lg">{t('b.library')}</h2>
          <div className="flex flex-col gap-2">
            {LESSONS.map((l) => (
              <div key={l.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', String(l.id))}
                className="flex items-center gap-3 p-2.5 rounded-lg bg-warm-milk border border-cloud-border cursor-grab active:cursor-grabbing">
                <GripVertical size={18} className="text-muted-graphite hidden sm:block" />
                <span className="w-11 h-11 rounded-lg flex items-center justify-center text-2xl" style={{ background: l.tone }}>{l.emoji}</span>
                <div className="flex-1 min-w-0"><div className="font-label text-label-lg truncate">{t(l.key)}</div><div className="text-body-sm text-muted-graphite">{l.min} {t('minutes')}</div></div>
                <button aria-label="+" onClick={() => add(l)} className="min-w-[44px] min-h-[44px] rounded-lg bg-sun-mandarin flex items-center justify-center"><Plus size={20} /></button>
              </div>))}
          </div>
        </Card>
        <Card className="lg:col-span-3" onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
          style={{ outline: over ? '3px dashed #FF9F1C' : 'none', outlineOffset: -6 }}>
          <div className="flex items-center justify-between mb-gutter-lg"><input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('b.name')} aria-label={t('b.name')} className="flex-1 min-w-0 mr-3 min-h-[44px] rounded-lg border-cloud-border font-headline text-headline-md focus:ring-sun-mandarin focus:border-sun-mandarin" /><span className="font-label text-label-lg">{t('b.total')}: {total} {t('minutes')}</span></div>
          {items.length === 0 && <div className="h-40 rounded-lg border-2 border-dashed border-cloud-border flex items-center justify-center text-muted-graphite">{t('b.empty')}</div>}
          <ol className="flex flex-col gap-2">
            {items.map((l, i) => (
              <li key={l.uid} className="flex items-center gap-3 p-2.5 rounded-lg bg-warm-milk border border-cloud-border rise">
                <span className="w-8 h-8 rounded-full bg-sky-cyan font-metric font-bold flex items-center justify-center">{i + 1}</span>
                <span className="text-2xl">{l.emoji}</span>
                <div className="flex-1 min-w-0 font-label text-label-lg truncate">{t(l.key)}</div>
                <span className="text-body-sm text-muted-graphite">{l.min} {t('minutes')}</span>
                <button aria-label={t('b.remove')} title={t('b.remove')} onClick={() => setItems(items.filter((x) => x.uid !== l.uid))} className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-soft-cloud flex items-center justify-center"><X size={18} /></button>
              </li>))}
          </ol>
        </Card>
      </div>
    </>
  );
}
