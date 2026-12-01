import { Lumi } from './Lumi.jsx';
export const Card = ({ className = '', children, ...p }) => (
  <div className={`bg-soft-cloud border border-cloud-border rounded-xl p-gutter-xl ${className}`} {...p}>{children}</div>
);
export const PageHead = ({ title, sub, action }) => (
  <div className="flex flex-wrap items-end justify-between gap-gutter-lg mb-section rise">
    <div>
      <h1 className="font-headline text-display-lg-mobile md:text-display-lg">{title}</h1>
      {sub && <p className="text-body-lg text-muted-graphite mt-1">{sub}</p>}
    </div>
    {action}
  </div>
);
export const Btn = ({ kind = 'primary', className = '', children, ...p }) => {
  const k = {
    primary: 'bg-sun-mandarin text-soft-graphite hover:brightness-95',
    ghost: 'bg-warm-milk border border-cloud-border text-soft-graphite hover:bg-soft-cloud',
    teal: 'bg-sky-cyan text-soft-graphite hover:brightness-95',
  }[kind];
  return <button className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg font-label text-label-lg transition active:scale-[.97] ${k} ${className}`} {...p}>{children}</button>;
};
export const Pill = ({ tone = '#FFF3DF', children }) => (
  <span className="inline-flex items-center px-3 py-1 rounded-full text-label-md font-label text-soft-graphite" style={{ background: tone }}>{children}</span>
);
export const Avatar = ({ name, color, size = 40 }) => (
  <div className="rounded-full flex items-center justify-center font-headline font-bold text-soft-graphite shrink-0" style={{ width: size, height: size, background: color + '55', border: `2px solid ${color}`, fontSize: size * 0.38 }}>
    {name.trim()[0]}
  </div>
);
export const Progress = ({ value, color = '#FF9F1C' }) => (
  <div className="h-2.5 rounded-full bg-cloud-border/70 overflow-hidden"><div className="h-full rounded-full transition-all duration-surface-enter" style={{ width: value + '%', background: color }} /></div>
);
export const LumiTip = ({ title, text }) => (
  <Card className="flex items-center gap-gutter-lg bg-soft-orange border-sun-mandarin/30">
    <div className="bob shrink-0"><Lumi mood="think" size={96} /></div>
    <div><div className="font-headline text-headline-sm">{title}</div><p className="text-body-md text-muted-graphite mt-1">{text}</p></div>
  </Card>
);
