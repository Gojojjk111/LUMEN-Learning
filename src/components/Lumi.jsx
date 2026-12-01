import { Mascot, HEAD } from './Mascot.jsx';

// «Lumi» — совместимая обёртка: теперь это новый лисёнок (или свой маскот из настроек)
export const Lumi = ({ mood = 'happy', size = 160, className = '', fallback = null, view }) => <Mascot mood={mood} size={size} className={className} fallback={fallback} anim="idle" />;

export function Logo({ compact = false, className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="w-11 h-11 rounded-xl bg-[#FFF0DC] border-2 border-sun-mandarin flex items-center justify-center overflow-hidden shrink-0">
        <img src={HEAD} alt="" className="w-[38px] h-auto" draggable={false} />
      </div>
      {!compact && <div className="font-display text-[22px] font-extrabold tracking-tight text-soft-graphite leading-none">LUMEN</div>}
    </div>
  );
}
