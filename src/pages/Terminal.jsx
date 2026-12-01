import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { LANGS } from '../i18n/dict.js';
import { PageHead } from '../components/ui.jsx';
import { useStore, classLabel, parseList, exportCSV, templateCSV, dkey } from '../store.jsx';
import { useSettings } from '../settings.jsx';
import { useMascot } from '../components/Mascot.jsx';
import { go } from '../nav.js';

const PAGES = { dashboard: '/', lessons: '/lessons', students: '/students', classes: '/classes', calendar: '/calendar', builder: '/builder', connect: '/connect', live: '/live', student: '/student', terminal: '/terminal', settings: '/settings' };
const HELP = `Commands:
  ls classes                          list classes
  ls students [class]                 list students (optionally one class)
  class add <name> [emoji] [HH:MM]    create a class     e.g. class add "Sunshine" ☀️ 09:30
  class rm <name|id>                  delete a class (students stay, without class)
  student add "<full name>" [age] [class]
  student rm <name|#id>               delete a student
  student mv <name|#id> <class|none>  move a student to another class
  import                              choose a CSV file and import students
  template                            download a CSV template
  export                              download all students as CSV
  ls events                           list calendar events
  event add "<title>" [YYYY-MM-DD|today] [HH:MM]
  event rm <title>
  mascot on|off                       show/hide all mascots
  voice on|off                        mascot voice
  say <text>                          make Lumi say something
  stats                               summary
  lang <${LANGS.map((l) => l.code).join('|')}>
  go <${Object.keys(PAGES).join('|')}>
  reset --yes                         restore demo data
  clear                               clear the screen`;

const tok = (s) => [...s.matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2]);

export default function Terminal() {
  const { t, tx, setLang } = useI18n();
  const st = useStore();
  const { s: cfg, set } = useSettings();
  const { say: lumiSay } = useMascot();
  const [lines, setLines] = useState([{ k: 'out', x: 'LUMEN terminal. Type "help".' }]);
  const [val, setVal] = useState('');
  const [hist, setHist] = useState([]);
  const [hi, setHi] = useState(-1);
  const box = useRef(null); const inp = useRef(null); const file = useRef(null);
  useEffect(() => { box.current?.scrollTo(0, 1e6); }, [lines]);

  const say = (k, x) => setLines((l) => [...l, { k, x }]);
  const label = (c) => classLabel(c, t);
  const findClass = (q) => { const l = q.toLowerCase(); const m = st.classes.filter((c) => c.id === q || label(c).toLowerCase() === l); return m.length ? m : st.classes.filter((c) => label(c).toLowerCase().includes(l)); };
  const findStudent = (q) => { if (q.startsWith('#')) return st.students.filter((s) => s.id === q.slice(1)); const l = q.toLowerCase(); const m = st.students.filter((s) => s.name.toLowerCase() === l); return m.length ? m : st.students.filter((s) => s.name.toLowerCase().includes(l)); };
  const one = (arr, what, q) => { if (arr.length === 1) return arr[0]; say('err', arr.length ? `${what} "${q}" is ambiguous: ${arr.slice(0, 5).map((x) => x.name || label(x)).join(', ')}` : `${what} "${q}" not found`); return null; };

  const exec = (raw) => {
    const a = tok(raw); const [c, s1, ...r] = a;
    if (!c) return;
    switch (c.toLowerCase()) {
      case 'help': case '?': return say('out', HELP);
      case 'clear': return setLines([]);
      case 'ls': {
        if (s1 === 'classes') return say('out', st.classes.length ? st.classes.map((x) => `${x.emoji} ${label(x).padEnd(18)} ${x.time}  ${st.students.filter((s) => s.classId === x.id).length} students   id:${x.id}`).join('\n') : '(no classes)');
        if (s1 === 'students') {
          let list = st.students;
          if (r[0]) { const k = one(findClass(r[0]), 'Class', r[0]); if (!k) return; list = list.filter((s) => s.classId === k.id); }
          return say('out', list.length ? list.map((x) => `#${x.id}  ${x.name.padEnd(24)} ${String(x.age).padStart(2)}y  ${label(st.classes.find((k) => k.id === x.classId)) || '-'}`).join('\n') + `\n${list.length} students` : '(no students)');
        }
        if (s1 === 'events') return say('out', st.events.length ? [...st.events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map((e) => `${e.date} ${e.time}  ${e.title}`).join('\n') : '(no events)');
        return say('err', 'usage: ls classes | ls students [class] | ls events');
      }
      case 'class': {
        if (s1 === 'add') {
          const rest = [...r]; let time = '09:00', emoji = '⭐';
          const ti = rest.findIndex((x) => /^\d{1,2}:\d{2}$/.test(x)); if (ti >= 0) time = rest.splice(ti, 1)[0].padStart(5, '0');
          const ei = rest.findIndex((x) => !/[\p{L}\p{N}]/u.test(x)); if (ei >= 0) emoji = rest.splice(ei, 1)[0];
          const name = rest.join(' ').trim(); if (!name) return say('err', 'usage: class add <name> [emoji] [HH:MM]');
          const k = st.addClass({ name, emoji, time }); return say('ok', `Class created: ${emoji} ${name} ${time}  id:${k.id}`);
        }
        if (s1 === 'rm') { const k = one(findClass(r.join(' ')), 'Class', r.join(' ')); if (!k) return; st.removeClass(k.id); return say('ok', `Class deleted: ${label(k)}`); }
        return say('err', 'usage: class add|rm ...');
      }
      case 'student': {
        if (s1 === 'add') {
          const name = r[0]; if (!name) return say('err', 'usage: student add "<full name>" [age] [class]');
          const age = parseInt(r[1]) || 6; const cn = r.slice(parseInt(r[1]) ? 2 : 1).join(' ');
          let classId = null; if (cn) { const k = one(findClass(cn), 'Class', cn); if (!k) return; classId = k.id; }
          st.addStudent({ name, age, classId }); return say('ok', `Student added: ${name}, ${age}y${classId ? ', ' + cn : ''}`);
        }
        if (s1 === 'rm') { const x = one(findStudent(r.join(' ')), 'Student', r.join(' ')); if (!x) return; st.removeStudent(x.id); return say('ok', `Student deleted: ${x.name}`); }
        if (s1 === 'mv') {
          if (r.length < 2) return say('err', 'usage: student mv <name|#id> <class|none>');
          const target = r[r.length - 1]; const who = r.slice(0, -1).join(' ');
          const x = one(findStudent(who), 'Student', who); if (!x) return;
          if (target === 'none') { st.moveStudent(x.id, null); return say('ok', `${x.name} → no class`); }
          const k = one(findClass(target), 'Class', target); if (!k) return; st.moveStudent(x.id, k.id); return say('ok', `${x.name} → ${label(k)}`);
        }
        return say('err', 'usage: student add|rm|mv ...');
      }
      case 'event': {
        if (s1 === 'add') {
          const title = r[0]; if (!title) return say('err', 'usage: event add "<title>" [YYYY-MM-DD|today] [HH:MM]');
          const date = r.find((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)) || dkey(new Date()); const time = (r.find((x) => /^\d{1,2}:\d{2}$/.test(x)) || '10:00').padStart(5, '0');
          st.addEvent({ date, title, time }); return say('ok', `Event added: ${title} ${date} ${time}`);
        }
        if (s1 === 'rm') { const q = r.join(' ').toLowerCase(); const m = st.events.filter((e) => e.title.toLowerCase().includes(q)); if (m.length !== 1) return say('err', m.length ? 'ambiguous' : 'not found'); st.removeEvent(m[0].id); return say('ok', `Event deleted: ${m[0].title}`); }
        return say('err', 'usage: event add|rm ...');
      }
      case 'mascot': if (s1 === 'on' || s1 === 'off') { set({ mascot: s1 === 'on' }); return say('ok', `Mascot ${s1}`); } return say('err', 'usage: mascot on|off');
      case 'voice': if (s1 === 'on' || s1 === 'off') { set({ voice: s1 === 'on' }); return say('ok', `Voice ${s1}`); } return say('err', 'usage: voice on|off');
      case 'say': { const txt = [s1, ...r].join(' ').trim(); if (!txt) return say('err', 'usage: say <text>'); if (!cfg.mascot) return say('err', 'Mascot is off (mascot on)'); lumiSay(txt, 'hello'); return say('ok', 'Lumi: ' + txt); }
      case 'import': return file.current.click();
      case 'template': templateCSV(); return say('ok', 'Template downloaded');
      case 'export': exportCSV(st.students, st.classes, t); return say('ok', `Exported ${st.students.length} students`);
      case 'stats': return say('out', `classes: ${st.classes.length}\nstudents: ${st.students.length}\nstars: ${st.students.reduce((n, x) => n + x.stars, 0)}\nwithout class: ${st.students.filter((x) => !x.classId).length}`);
      case 'lang': { const l = LANGS.find((x) => x.code.toLowerCase() === (s1 || '').toLowerCase()); if (!l) return say('err', 'usage: lang ' + LANGS.map((x) => x.code).join('|')); setLang(l.code); return say('ok', `Language: ${l.label}`); }
      case 'go': { const p = PAGES[(s1 || '').toLowerCase()]; if (!p) return say('err', 'usage: go <' + Object.keys(PAGES).join('|') + '>'); return go(p); }
      case 'reset': if (s1 === '--yes') { st.reset(); return say('ok', 'Demo data restored'); } return say('err', 'This deletes your changes. Run: reset --yes');
      default: return say('err', `command not found: ${c}. Type "help"`);
    }
  };
  const submit = (e) => { e.preventDefault(); const v = val.trim(); if (!v) return; say('in', v); setHist((h) => [v, ...h]); setHi(-1); setVal(''); exec(v); };
  const key = (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); const n = Math.min(hi + 1, hist.length - 1); if (hist[n]) { setHi(n); setVal(hist[n]); } }
    if (e.key === 'ArrowDown') { e.preventDefault(); const n = hi - 1; setHi(n); setVal(n < 0 ? '' : hist[n]); }
  };
  const readFile = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    const rows = parseList(await f.text());
    if (!rows.length) return say('err', 'No students found in file');
    say('ok', `Imported ${st.importRows(rows, t)} students from ${f.name}`);
  };
  const quick = (c) => { say('in', c); exec(c); inp.current?.focus(); };

  return (
    <>
      <PageHead title={t('term.title')} sub={t('term.sub')} />
      <input ref={file} type="file" accept=".csv,.txt,.tsv" className="hidden" onChange={readFile} />
      <div className="flex flex-wrap gap-2 mb-3">
        {['help', 'ls classes', 'ls students', 'stats', 'import', 'export'].map((c) => <button key={c} onClick={() => quick(c)} className="min-h-[40px] px-3 rounded-full bg-soft-cloud border border-cloud-border font-mono text-body-sm hover:bg-sun-mandarin">{c}</button>)}
      </div>
      <div className="rounded-xl bg-soft-graphite text-[#C9F7E4] font-mono text-[13px] sm:text-sm shadow-lg overflow-hidden" onClick={() => inp.current?.focus()}>
        <div className="flex gap-1.5 px-4 py-2.5 bg-black/20"><i className="w-3 h-3 rounded-full bg-[#FF6B6B]" /><i className="w-3 h-3 rounded-full bg-sun-mandarin" /><i className="w-3 h-3 rounded-full bg-mint-apple" /></div>
        <div ref={box} className="h-[min(56vh,460px)] overflow-y-auto p-4 whitespace-pre-wrap break-words leading-relaxed">
          {lines.map((l, i) => <div key={i} className={l.k === 'in' ? 'text-warm-milk' : l.k === 'err' ? 'text-[#FF9B8A]' : l.k === 'ok' ? 'text-mint-apple' : ''}>{l.k === 'in' ? <><span className="text-sun-mandarin">lumen ❯ </span>{tx(l.x)}</> : l.x}</div>)}
        </div>
        <form onSubmit={submit} className="flex items-center gap-2 px-4 py-3 border-t border-white/10">
          <span className="text-sun-mandarin">lumen ❯</span>
          <input ref={inp} value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={key} autoFocus spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-label="command" className="flex-1 bg-transparent border-0 focus:ring-0 p-0 text-warm-milk placeholder-white/30" placeholder="help" />
        </form>
      </div>
    </>
  );
}
