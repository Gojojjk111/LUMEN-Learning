import { useEffect, useState } from 'react';
import { LayoutDashboard, BookOpen, Users, School, CalendarDays, Settings as SettingsIcon, Wand2, Radio, Menu, X, Smile, Globe, Download, Terminal as TerminalIcon } from 'lucide-react';
import { useI18n, LANGS } from './i18n/index.jsx';
import { Logo } from './components/Lumi.jsx';
import { MascotHost } from './components/Mascot.jsx';
import { useStore } from './store.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Lessons from './pages/Lessons.jsx';
import Students from './pages/Students.jsx';
import Classes from './pages/Classes.jsx';
import Settings from './pages/Settings.jsx';
import Calendar from './pages/Calendar.jsx';
import Builder from './pages/Builder.jsx';
import Connect from './pages/Connect.jsx';
import Live from './pages/Live.jsx';
import Student from './pages/Student.jsx';
import Results from './pages/Results.jsx';
import Terminal from './pages/Terminal.jsx';

const NAV = [
  { to: '/', k: 'nav.dashboard', i: LayoutDashboard },
  { to: '/lessons', k: 'nav.lessons', i: BookOpen },
  { to: '/students', k: 'nav.students', i: Users },
  { to: '/classes', k: 'nav.classes', i: School },
  { to: '/calendar', k: 'nav.calendar', i: CalendarDays },
  { to: '/builder', k: 'nav.builder', i: Wand2 },
  { to: '/live', k: 'nav.live', i: Radio },
  { to: '/terminal', k: 'nav.terminal', i: TerminalIcon },
  { to: '/student', k: 'nav.student', i: Smile },
  { to: '/settings', k: 'nav.settings', i: SettingsIcon },
];
const BOTTOM = ['/', '/lessons', '/live', '/students'];

function useRoute() {
  const get = () => (location.hash.replace(/^#/, '').split('?')[0] || '/');
  const [r, setR] = useState(get);
  useEffect(() => {
    const f = () => { setR(get()); window.scrollTo(0, 0); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return r;
}
import { go } from './nav.js';

function LangSwitch({ up = false }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const cur = LANGS.find((l) => l.code === lang);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} aria-label={t('language')} aria-expanded={open}
        className="flex items-center gap-2 min-h-[44px] px-3 rounded-lg bg-warm-milk border border-cloud-border font-label text-label-lg hover:bg-soft-cloud">
        <Globe size={18} /> <span>{cur.flag}</span><span className="hidden sm:inline">{cur.label}</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className={`absolute z-50 right-0 ${up ? 'bottom-full mb-2' : 'top-full mt-2'} w-52 bg-warm-milk border border-cloud-border rounded-xl shadow-lg p-2 pop`}>
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => { setLang(l.code); setOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-left font-label text-label-lg ${l.code === lang ? 'bg-sun-mandarin' : 'hover:bg-soft-cloud'}`}>
                <span className="text-lg">{l.flag}</span>{l.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function InstallBtn() {
  const { t } = useI18n();
  const [ev, setEv] = useState(null);
  useEffect(() => {
    const f = (e) => { e.preventDefault(); setEv(e); };
    addEventListener('beforeinstallprompt', f);
    return () => removeEventListener('beforeinstallprompt', f);
  }, []);
  if (!ev) return null;
  return <button onClick={() => { ev.prompt(); setEv(null); }} className="flex items-center gap-2 min-h-[44px] px-3 rounded-lg bg-sky-cyan font-label text-label-lg"><Download size={18} />{t('install')}</button>;
}

export default function App() {
  const route = useRoute();
  const { t, lang } = useI18n();
  const { recordSession } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [result, setResult] = useState({ correct: 5, total: 6, stars: 3, sec: 142 });
  useEffect(() => setDrawer(false), [route]);
  const finish = (r) => { recordSession({ studentId: r.studentId || null, correct: r.correct, total: r.total, stars: r.stars, tasks: r.tasks }); setResult(r); go('/results'); };

  if (route === '/student') return <><Student onFinish={finish} exit={() => go('/')} langSwitch={<LangSwitch />} /></>;
  if (route === '/results') return <Results result={result} />;

  const Page = { '/': Dashboard, '/lessons': Lessons, '/students': Students, '/classes': Classes, '/calendar': Calendar, '/builder': Builder, '/connect': Connect, '/live': Live, '/terminal': Terminal, '/settings': Settings }[route] || Dashboard;
  const item = (n, extra = '') => {
    const on = route === n.to;
    const I = n.i;
    return (
      <a key={n.to} href={'#' + n.to} aria-current={on ? 'page' : undefined}
        className={`flex items-center gap-3 px-3 min-h-[44px] rounded-md font-label text-label-lg transition ${on ? 'bg-sun-mandarin text-soft-graphite' : 'text-muted-graphite hover:bg-warm-milk'} ${extra}`}>
        <I size={20} />{t(n.k)}
      </a>
    );
  };

  return (
    <div className="min-h-screen lg:pl-56">
      {/* Sidebar */}
      <aside className="no-print hidden lg:flex fixed inset-y-0 left-0 w-56 bg-soft-cloud border-r border-cloud-border flex-col p-gutter-lg gap-gutter-lg">
        <a href="#/" className="px-1 pt-1"><Logo /></a>
        <nav className="flex flex-col gap-1 flex-1 overflow-y-auto">{NAV.map((n) => item(n))}</nav>
        <div className="flex flex-col gap-2"><InstallBtn /><LangSwitch up /></div>
      </aside>

      {/* Top bar (mobile) */}
      <header className="no-print lg:hidden sticky top-0 z-30 bg-warm-milk/95 backdrop-blur border-b border-cloud-border flex items-center justify-between px-gutter-lg py-2">
        <a href="#/"><Logo /></a>
        <div className="flex items-center gap-2"><LangSwitch /><button aria-label="Menu" onClick={() => setDrawer(true)} className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-soft-cloud border border-cloud-border"><Menu /></button></div>
      </header>

      {drawer && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-soft-graphite/40" onClick={() => setDrawer(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-soft-cloud p-gutter-lg flex flex-col gap-2 pop">
            <button aria-label="Close" onClick={() => setDrawer(false)} className="self-end min-h-[44px] min-w-[44px] flex items-center justify-center"><X /></button>
            {NAV.map((n) => item(n))}
            <div className="mt-auto flex flex-col gap-2"><InstallBtn /></div>
          </div>
        </div>
      )}

      <main key={route + lang} className="px-gutter-lg md:px-page-margin py-gutter-xl lg:py-section max-w-[1200px] mx-auto pb-28 lg:pb-section">
        <Page onFinish={finish} />
      </main>
      <MascotHost route={route} />

      {/* Bottom nav (mobile) */}
      <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-warm-milk border-t border-cloud-border grid grid-cols-5 safe-bottom">
        {BOTTOM.map((p) => { const n = NAV.find((x) => x.to === p); const I = n.i; const on = route === p; return (
          <a key={p} href={'#' + p} className={`flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] text-[11px] font-label font-semibold ${on ? 'text-soft-graphite' : 'text-muted-graphite'}`}>
            <span className={`px-4 py-1 rounded-full ${on ? 'bg-sun-mandarin' : ''}`}><I size={20} /></span>{t(n.k)}
          </a>); })}
        <button onClick={() => setDrawer(true)} className="flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] text-[11px] font-label font-semibold text-muted-graphite"><span className="px-4 py-1"><Menu size={20} /></span>{t('nav.more')}</button>
      </nav>
    </div>
  );
}
