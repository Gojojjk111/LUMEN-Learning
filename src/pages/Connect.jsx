import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useI18n } from '../i18n/index.jsx';
import { Card, PageHead, Btn, Avatar } from '../components/ui.jsx';
import { useStore } from '../store.jsx';
import { go } from '../nav.js';

export const CODE = 'LUM-4821';
export default function Connect() {
  const { t, tx } = useI18n();
  const { students: STUDENTS } = useStore();
  const [qr, setQr] = useState('');
  const [n, setN] = useState(0);
  useEffect(() => { QRCode.toDataURL(location.origin + location.pathname + '#/student?join=' + CODE, { margin: 1, width: 320, color: { dark: '#2B2D42', light: '#FFFDF7' } }).then(setQr); }, []);
  useEffect(() => { if (n >= STUDENTS.length) return; const id = setTimeout(() => setN(n + 1), 900); return () => clearTimeout(id); }, [n]);
  return (
    <>
      <PageHead title={t('q.title')} sub={t('q.scan')} />
      <div className="grid md:grid-cols-2 gap-gutter-lg">
        <Card className="flex flex-col items-center gap-4 text-center">
          <div className="p-3 bg-warm-milk rounded-xl border border-cloud-border">{qr ? <img src={qr} alt="QR" width={240} height={240} /> : <div className="w-60 h-60" />}</div>
          <div className="text-body-md text-muted-graphite">{t('q.code')}</div>
          <div className="font-metric text-[40px] font-extrabold tracking-widest bg-sun-mandarin rounded-xl px-6 py-2">{CODE}</div>
        </Card>
        <Card className="flex flex-col">
          <div className="flex items-center justify-between mb-gutter-lg"><h2 className="font-headline text-headline-md">{n} / {STUDENTS.length} {t('q.joined')}</h2>{n < STUDENTS.length && <span className="text-body-sm text-muted-graphite animate-pulse">{t('q.waiting')}…</span>}</div>
          <div className="grid grid-cols-2 gap-2 flex-1 content-start">
            {STUDENTS.map((s, i) => (
              <div key={s.id} className={`flex items-center gap-2 p-2 rounded-lg border transition ${i < n ? 'bg-warm-milk border-cloud-border pop' : 'opacity-30 border-dashed border-cloud-border'}`}>
                <Avatar name={tx(s.name)} color={s.color} size={32} /><span className="text-body-sm font-label truncate">{tx(s.name).split(' ')[0]}</span>
              </div>))}
          </div>
          <Btn className="mt-gutter-xl" onClick={() => go('/live')}>{t('q.begin')}</Btn>
        </Card>
      </div>
    </>
  );
}
