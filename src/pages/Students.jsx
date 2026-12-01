import { useMemo, useRef, useState } from 'react';
import { Plus, Upload, Download, Trash2, Search, FileDown, X } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { Card, PageHead, Btn, Pill, Avatar, Progress } from '../components/ui.jsx';
import { useStore, classLabel, parseList, exportCSV, templateCSV } from '../store.jsx';
import { useMascot } from '../components/Mascot.jsx';

export default function Students() {
  const { t, tx } = useI18n();
  const { say } = useMascot();
  const { students, classes, addStudent, removeStudent, moveStudent, importRows } = useStore();
  const initial = new URLSearchParams(location.hash.split('?')[1] || '').get('c') || 'all';
  const [cls, setCls] = useState(initial);
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const [imp, setImp] = useState(false);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [nm, setNm] = useState(''); const [age, setAge] = useState(6); const [nc, setNc] = useState('');
  const [confirm, setConfirm] = useState(null);
  const file = useRef(null);

  const shown = useMemo(() => students.filter((s) => (cls === 'all' || (cls === 'none' ? !s.classId : s.classId === cls)) && tx(s.name).toLowerCase().includes(q.toLowerCase())), [students, cls, q, tx]);
  const rows = useMemo(() => parseList(text), [text]);
  const readFile = async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()); e.target.value = ''; };
  const run = () => { const n = importRows(rows, t); setMsg(`${n} ${t('imp.done')}`); say(t('m.imported'), 'delight', { confetti: 22 }); setText(''); setImp(false); setTimeout(() => setMsg(''), 3500); };
  const addOne = (e) => { e.preventDefault(); if (nm.trim().length < 2) return; addStudent({ name: nm, age: +age || 6, classId: nc || null }); setNm(''); setAdding(false); say(t('m.stuAdded'), 'hello', { confetti: 12 }); };
  const chip = (id, label) => <button key={id} onClick={() => setCls(id)} className={`min-h-[44px] px-4 rounded-full font-label text-label-lg border whitespace-nowrap ${cls === id ? 'bg-sun-mandarin border-sun-mandarin' : 'bg-warm-milk border-cloud-border'}`}>{label}</button>;

  return (
    <>
      <PageHead title={t('stu.title')} sub={`${students.length} ${t('stu.count')} · ${t('stu.sub')}`} action={
        <div className="flex flex-wrap gap-2">
          <Btn kind="ghost" onClick={() => setImp(!imp)}><Upload size={18} />{t('stu.import')}</Btn>
          <Btn kind="ghost" onClick={() => exportCSV(students, classes, t)}><Download size={18} />{t('stu.export')}</Btn>
          <Btn onClick={() => setAdding(!adding)}><Plus size={18} />{t('stu.add')}</Btn>
        </div>} />

      {msg && <div className="mb-gutter-lg px-4 py-3 rounded-lg bg-mint-apple font-label pop">✓ {msg}</div>}

      {imp && (
        <Card className="mb-gutter-xl pop">
          <div className="flex items-start justify-between gap-3"><h2 className="font-headline text-headline-md">{t('imp.title')}</h2><button aria-label="close" onClick={() => setImp(false)}><X /></button></div>
          <p className="text-body-md text-muted-graphite my-3">{t('imp.hint')}</p>
          <div className="flex flex-wrap gap-2 mb-3">
            <input ref={file} type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" onChange={readFile} className="hidden" />
            <Btn kind="teal" onClick={() => file.current.click()}><Upload size={18} />{t('imp.file')}</Btn>
            <Btn kind="ghost" onClick={templateCSV}><FileDown size={18} />{t('imp.template')}</Btn>
          </div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder={'name,age,class,focus\nAziz Karimov,6,Quyosh,speech'} className="w-full rounded-lg border-cloud-border font-mono text-body-sm focus:ring-sun-mandarin focus:border-sun-mandarin" />
          {rows.length > 0 && (
            <div className="mt-3">
              <div className="font-label text-label-lg mb-2">{t('imp.preview')}: {rows.length}</div>
              <div className="max-h-40 overflow-auto rounded-lg border border-cloud-border bg-warm-milk text-body-sm">
                {rows.slice(0, 50).map((r, i) => <div key={i} className="flex gap-3 px-3 py-1.5 border-b border-cloud-border last:border-0"><b className="flex-1 truncate">{r.name}</b><span>{r.age}</span><span className="w-24 truncate text-muted-graphite">{r.class || '—'}</span></div>)}
              </div>
              <Btn className="mt-3" onClick={run}>{t('imp.run')} ({rows.length})</Btn>
            </div>)}
        </Card>)}

      {adding && (
        <Card className="mb-gutter-xl pop">
          <form onSubmit={addOne} className="grid md:grid-cols-[2fr_1fr_1.5fr_auto] gap-gutter-lg items-end">
            <label><span className="text-label-md text-muted-graphite">{t('stu.name')}</span><input autoFocus value={nm} onChange={(e) => setNm(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border-cloud-border focus:ring-sun-mandarin focus:border-sun-mandarin" /></label>
            <label><span className="text-label-md text-muted-graphite">{t('stu.age')}</span><input type="number" min="3" max="18" value={age} onChange={(e) => setAge(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border-cloud-border focus:ring-sun-mandarin focus:border-sun-mandarin" /></label>
            <label><span className="text-label-md text-muted-graphite">{t('stu.class')}</span>
              <select value={nc} onChange={(e) => setNc(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border-cloud-border focus:ring-sun-mandarin focus:border-sun-mandarin"><option value="">{t('stu.noClass')}</option>{classes.map((c) => <option key={c.id} value={c.id}>{tx(classLabel(c, t))}</option>)}</select></label>
            <Btn type="submit">{t('cls.create')}</Btn>
          </form>
        </Card>)}

      <div className="relative mb-gutter-lg max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-graphite" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('stu.search')} className="w-full min-h-[48px] pl-10 rounded-lg border-cloud-border focus:ring-sun-mandarin focus:border-sun-mandarin" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 mb-gutter-xl -mx-1 px-1">
        {chip('all', t('stu.all'))}
        {classes.map((c) => chip(c.id, `${c.emoji} ${tx(classLabel(c, t))}`))}
        {chip('none', t('stu.noClass'))}
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-gutter-lg">
        {shown.map((s) => (
          <Card key={s.id} className="rise">
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={tx(s.name)} color={s.color} size={52} />
              <div className="min-w-0 flex-1"><div className="font-headline text-headline-sm truncate">{tx(s.name)}</div><div className="text-body-sm text-muted-graphite">{s.age} {t('stu.age')}</div></div>
              {confirm === s.id
                ? <button onClick={() => { removeStudent(s.id); setConfirm(null); say(t('m.stuDel'), 'sad'); }} className="px-3 min-h-[44px] rounded-lg bg-[#FFB4A2] font-label text-label-md">{t('sure')}</button>
                : <button aria-label={t('delete')} onClick={() => { setConfirm(s.id); setTimeout(() => setConfirm(null), 3500); }} className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-[#FFE1D6] flex items-center justify-center"><Trash2 size={18} /></button>}
            </div>
            <select aria-label={t('stu.class')} value={s.classId || ''} onChange={(e) => moveStudent(s.id, e.target.value || null)} className="w-full min-h-[44px] mb-3 rounded-lg border-cloud-border bg-warm-milk text-body-md focus:ring-sun-mandarin focus:border-sun-mandarin">
              <option value="">{t('stu.noClass')}</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.emoji} {tx(classLabel(c, t))}</option>)}
            </select>
            <div className="flex items-center justify-between mb-2"><Pill tone={s.color + '44'}>{t('stu.focus')}: {t('focus.' + s.focus)}</Pill><span className="font-label text-label-lg">⭐ {s.stars}</span></div>
            <Progress value={s.progress} color={s.color} />
          </Card>))}
      </div>
    </>
  );
}
