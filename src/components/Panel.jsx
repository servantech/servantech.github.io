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
      {docked ? (
        // Dış sarmalayıcı: ScreenTracker konum + perspektif dönüşümünü buraya yazar. Giriş animasyonu (scale) iç kartta kalır.
        <div id="screen-term" className="pointer-events-auto absolute left-0 top-0" style={{ transformOrigin: '0 0' }}>
          <aside
            data-card
            role="dialog"
            aria-label="Terminal"
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full overflow-hidden rounded-[4px] border border-soc-accent/25 bg-[#0a111f] shadow-[0_0_40px_rgba(59,157,255,0.15)]"
          >
            <Terminal key={section} section={section} startDelay={late ? 900 : 0} onClose={onClose} />
          </aside>
        </div>
      ) : (
        <aside
          data-card
          role="dialog"
          aria-label="Terminal"
          onClick={(e) => e.stopPropagation()}
          className="h-[min(640px,78vh)] w-full max-w-4xl overflow-hidden rounded-2xl border border-soc-accent/25 bg-[#0a111f] text-[13px] shadow-[0_0_40px_rgba(59,157,255,0.15)]"
        >
          <Terminal key={section} section={section} startDelay={late ? 900 : 0} onClose={onClose} />
        </aside>
      )}
    </div>
  );
}
