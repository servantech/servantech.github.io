import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import Terminal from './Terminal.jsx';

// Docked modda katman tıklamayı geçirir: menü düğmeleri çalışır, boş alan tıklaması Canvas'a gider ve geri döner.
// Terminal, odaktaki monitörün ekranının üstünde açılır (konum Scene'deki ScreenTracker'dan gelir).
// docked=false (WebGL yok): ortalanmış pencere. late: kamera hâlâ hareket ediyor, terminal biraz geç belirir.
export default function Panel({ section, docked = true, late = false, onClose }) {
  const ref = useRef(null);
  const delay = late ? 0.95 : 0.2;

  useLayoutEffect(() => {
    if (!section || !ref.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, delay, ease: 'power2.out' });
      gsap.fromTo('[data-card]', { scale: 0.96 }, { scale: 1, duration: 0.5, delay, ease: 'power3.out' });
    }, ref);
    return () => ctx.revert();
  }, [section, delay]);

  if (!section) return null;

  return (
    <div ref={ref} onClick={docked ? undefined : onClose} className={`invisible absolute inset-0 z-20 ${docked ? 'pointer-events-none' : 'flex items-center justify-center bg-soc-bg/75 p-6 backdrop-blur-md'}`}>
      <aside
        id={docked ? 'screen-term' : undefined}
        data-card
        role="dialog"
        aria-label="Terminal"
        onClick={(e) => e.stopPropagation()}
        className={`overflow-hidden border border-soc-accent/25 bg-[#0a111f] shadow-[0_0_40px_rgba(59,157,255,0.15)] ${
          docked ? 'pointer-events-auto absolute rounded-[4px]' : 'h-[min(640px,78vh)] w-full max-w-4xl rounded-2xl text-[13px]'
        }`}
      >
        <Terminal key={section} section={section} startDelay={late ? 900 : 0} onClose={onClose} />
      </aside>
    </div>
  );
}
