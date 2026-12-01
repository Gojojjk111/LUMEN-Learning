import { useRef, useState } from 'react';
import { Upload, Trash2, Volume2, Save, RotateCcw, FolderUp } from 'lucide-react';
import { useI18n, LANGS } from '../i18n/index.jsx';
import { Card, PageHead, Btn } from '../components/ui.jsx';
import { Mascot } from '../components/Mascot.jsx';
import { useMascot } from '../components/Mascot.jsx';
import { useSettings, fileToMascot } from '../settings.jsx';
import { useSpeak, pickVoice, useVoices, voicesFor, score } from '../speech.jsx';
import { useStore, download } from '../store.jsx';
import { confetti } from '../components/confetti.js';

const Switch = ({ on, onChange, label }) => (
  <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative w-14 h-8 rounded-full transition shrink-0 ${on ? 'bg-sky-cyan' : 'bg-cloud-border'}`}>
    <i className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : ''}`} />
  </button>);
const Row = ({ title, hint, children }) => (
  <div className="flex items-center justify-between gap-4 py-3"><div className="min-w-0"><div className="font-label text-label-lg">{title}</div>{hint && <div className="text-body-sm text-muted-graphite">{hint}</div>}</div>{children}</div>);

export default function Settings() {
  const { t, lang, setLang } = useI18n();
  const { s, set } = useSettings();
  const { say } = useMascot();
  const speak = useSpeak();
  const st = useStore();
  const up = useRef(null); const bk = useRef(null);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const flash = (m) => { setOk(m); setTimeout(() => setOk(''), 2500); };
  const all = useVoices();
  const picked = pickVoice(lang, s.voiceBy?.[lang]);
  const fb = typeof speechSynthesis !== 'undefined' && picked.fallback;
  const list = [...voicesFor(lang, all), ...(picked.ru ? voicesFor('ru', all) : [])];

  const onUpload = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    try { const url = await fileToMascot(f); set({ custom: url, mascot: true }); setErr(''); setTimeout(() => say(t('m.custom'), 'delight', { confetti: 18 }), 200); } catch { setErr('Image error'); }
  };
  const onRestore = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    try { const o = JSON.parse(await f.text()); if (st.replaceAll(o.data || o)) { if (o.settings) set(o.settings); flash(t('set.ok')); } else setErr('Bad file'); } catch { setErr('Bad file'); }
  };
  return (
    <>
      <PageHead title={t('set.title')} sub={t('set.sub')} />
      {ok && <div className="mb-gutter-lg px-4 py-3 rounded-lg bg-mint-apple font-label pop">✓ {ok}</div>}
      {err && <div className="mb-gutter-lg px-4 py-3 rounded-lg bg-[#FFE1D6] font-label">{err}</div>}
      <div className="grid lg:grid-cols-2 gap-gutter-lg">
        <Card>
          <Row title={t('set.mascot')} hint={t('set.mascotHint')}><Switch on={s.mascot} onChange={(v) => set({ mascot: v })} label={t('set.mascot')} /></Row>
          <div className="my-3 h-52 rounded-xl bg-warm-milk border border-cloud-border flex items-center justify-center overflow-hidden">
            {s.mascot ? <Mascot mood="hello" size={170} fallback="🦊" /> : <span className="text-muted-graphite text-body-md">—</span>}
          </div>
          <div className="font-label text-label-lg mb-1">{t('set.upload')}</div>
          <p className="text-body-sm text-muted-graphite mb-3">{t('set.uploadHint')}</p>
          <input ref={up} type="file" accept="image/*" className="hidden" onChange={onUpload} />
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => up.current.click()}><Upload size={18} />{t('set.upload')}</Btn>
            {s.custom && <Btn kind="ghost" onClick={() => set({ custom: null })}><Trash2 size={18} />{t('set.removeCustom')}</Btn>}
          </div>
        </Card>
        <div className="flex flex-col gap-gutter-lg">
          <Card>
            <Row title={t('set.voice')} hint={t('set.voiceHint')}><Switch on={s.voice} onChange={(v) => { set({ voice: v }); if (v) setTimeout(() => say(t('m.voiceOn'), 'hello'), 150); }} label={t('set.voice')} /></Row>
            <div className={`mt-2 ${s.voice ? '' : 'opacity-40 pointer-events-none'}`}>
              <div className="flex items-center gap-3"><span className="text-label-md text-muted-graphite w-20">{t('set.speed')}</span>
                <input type="range" min="0.6" max="1.2" step="0.05" value={s.rate} onChange={(e) => set({ rate: +e.target.value })} className="flex-1 accent-sun-mandarin" aria-label={t('set.speed')} />
                <span className="w-10 text-right font-label">{s.rate.toFixed(2)}</span></div>
              <div className="mt-3"><label className="text-label-md text-muted-graphite">{t('set.voicePick')}</label>
                <select value={s.voiceBy?.[lang] || ''} onChange={(e) => set({ voiceBy: { ...s.voiceBy, [lang]: e.target.value || undefined } })} className="mt-1 w-full min-h-[44px] rounded-lg border-cloud-border bg-warm-milk focus:ring-sun-mandarin focus:border-sun-mandarin">
                  <option value="">{t('set.auto')}{picked.voice ? ` — ${picked.voice.name}` : ''}</option>
                  {list.map((v) => <option key={v.name} value={v.name}>{score(v) >= 100 ? '★ ' : ''}{v.name} ({v.lang})</option>)}
                </select>
                {!list.length && <p className="text-body-sm text-muted-graphite mt-1">{t('set.none')}</p>}</div>
              <Btn kind="teal" className="mt-3" onClick={() => speak(t('m.hi'), { force: true })}><Volume2 size={18} />{t('set.test')}</Btn>
              {fb && <p className="text-body-sm text-muted-graphite mt-2">{t('set.noVoice')}</p>}
              <p className="text-body-sm text-muted-graphite mt-2">💡 {t('set.voiceTip')}</p>
            </div>
            <div className="border-t border-cloud-border mt-4 pt-2"><Row title={t('set.chatter')} hint={t('set.chatterHint')}><Switch on={s.chatter} onChange={(v) => set({ chatter: v })} label={t('set.chatter')} /></Row></div>
          </Card>
          <Card>
            <div className="font-label text-label-lg mb-2">{t('language')}</div>
            <div className="flex flex-wrap gap-2">{LANGS.map((l) => <button key={l.code} onClick={() => setLang(l.code)} className={`min-h-[44px] px-4 rounded-full font-label text-label-lg border ${l.code === lang ? 'bg-sun-mandarin border-sun-mandarin' : 'bg-warm-milk border-cloud-border'}`}>{l.flag} {l.label}</button>)}</div>
          </Card>
          <Card>
            <div className="font-label text-label-lg mb-3">{t('set.data')}</div>
            <input ref={bk} type="file" accept=".json,application/json" className="hidden" onChange={onRestore} />
            <div className="flex flex-wrap gap-2">
              <Btn kind="ghost" onClick={() => download('lumen-backup.json', JSON.stringify({ data: st.getData(), settings: { ...s, custom: null } }), 'application/json')}><Save size={18} />{t('set.backup')}</Btn>
              <Btn kind="ghost" onClick={() => bk.current.click()}><FolderUp size={18} />{t('set.restore')}</Btn>
              <Btn kind="ghost" onClick={() => { st.reset(); flash(t('set.ok')); confetti(14); }}><RotateCcw size={18} />{t('set.reset')}</Btn>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
