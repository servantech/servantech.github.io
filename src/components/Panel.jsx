import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import Terminal from './Terminal.jsx';

export default function Panel({ section, onClose }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (!section || !ref.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' });
      gsap.fromTo('[data-card]', { autoAlpha: 0, scale: 0.9, y: 16 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out' });
    }, ref);
    return () => ctx.revert();
  }, [section]);

  if (!section) return null;

  return (
    <div ref={ref} onClick={onClose} className="invisible absolute inset-0 z-20 flex items-center justify-center bg-soc-bg/75 p-4 backdrop-blur-md md:p-10">
      <aside
        data-card
        role="dialog"
        aria-label="Terminal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-soc-accent/25 bg-soc-panel/95 shadow-2xl shadow-black/50"
      >
        <Terminal key={section} section={section} onClose={onClose} />
      </aside>
    </div>
  );
}
