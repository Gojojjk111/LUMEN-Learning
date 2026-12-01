const EM = ['⭐', '✨', '🎉', '💛', '🧡', '🍀'];
export function confetti(n = 22, at) {
  if (typeof document === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ox = at?.x ?? innerWidth / 2, oy = at?.y ?? innerHeight * 0.4;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('span');
    el.textContent = EM[i % EM.length];
    Object.assign(el.style, { position: 'fixed', left: ox + 'px', top: oy + 'px', fontSize: 16 + Math.random() * 16 + 'px', pointerEvents: 'none', zIndex: 95 });
    document.body.appendChild(el);
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
    el.animate([
      { transform: 'translate(0,0) scale(.3) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 70}px) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 40}px) scale(.8) rotate(${Math.random() * 540}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => el.remove();
  }
}
