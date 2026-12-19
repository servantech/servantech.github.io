import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

const LINES = [
  { t: 'Initializing environment...' },
  { t: 'Network Interface', ok: true },
  { t: 'SIEM Connection', ok: true },
  { t: 'EDR Agent', ok: true },
  { t: 'Threat Intelligence', ok: true },
  { t: 'Incident Response Module', ok: true },
];

export default function BootSequence({ onReveal, onDone }) {
  const root = useRef(null);
  const tl = useRef(null);
  const finished = useRef(false);
  const pct = useRef(null);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    tl.current?.kill();
    onReveal();
    gsap.to(root.current, { autoAlpha: 0, duration: 0.8, ease: 'power2.inOut', onComplete: onDone });
  };

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Tekrar ziyaretlerde açılış kısalır
    let seen = false;
    try {
      seen = !!localStorage.getItem('soc-boot-seen');
      localStorage.setItem('soc-boot-seen', '1');
    } catch {
      /* localStorage yoksa tam sekans */
    }
    const k = reduce ? 0.3 : seen ? 0.35 : 1;
    const ctx = gsap.context(() => {
      const t = gsap.timeline({ onComplete: finish });
      tl.current = t;
      t.fromTo('[data-title]', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.7 * k });
      t.to('[data-bar]', { scaleX: 1, duration: 4.2 * k, ease: 'power1.inOut' }, 0.3 * k);
      const p = { v: 0 };
      t.to(p, { v: 100, duration: 4.2 * k, ease: 'power1.inOut', onUpdate: () => pct.current && (pct.current.textContent = `${Math.round(p.v)}%`) }, 0.3 * k);
      root.current.querySelectorAll('[data-line]').forEach((el) => {
        t.fromTo(el, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.3 * k }, `>${0.12 * k}`);
        const ok = el.querySelector('[data-ok]');
        if (ok) t.to(ok, { autoAlpha: 1, duration: 0.15 }, `>${0.08 * k}`);
      });
      t.fromTo('[data-granted]', { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.4 * k }, `>${0.3 * k}`);
      t.fromTo('[data-welcome]', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.5 * k }, `>${0.15 * k}`);
      t.to({}, { duration: 0.9 * k });
    }, root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e) => (e.key === 'Escape' || e.key === 'Enter') && finish();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-50 flex items-center justify-center bg-soc-bg px-6"
      role="status"
      aria-label="Loading"
    >
      <div className="w-full max-w-md font-mono text-sm text-soc-muted">
        <div data-title className="invisible mb-8">
          <div className="mb-3 flex items-center gap-3">
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" stroke="#3b9dff" strokeWidth="2.2" aria-hidden="true">
              <path d="M16 4l10 3.8v7.4c0 6.2-4.3 10.7-10 13.8-5.7-3.1-10-7.6-10-13.8V7.8z" />
            </svg>
            <span className="text-base font-semibold tracking-[0.22em] text-soc-text">SERVAN-01 // SECURITY NODE</span>
          </div>
          <div className="h-px w-full bg-soc-line">
            <div data-bar className="h-px w-full bg-soc-accent" style={{ transformOrigin: 'left', transform: 'scaleX(0)' }} />
          </div>
          <div ref={pct} className="mt-2 text-right text-[11px] tracking-wider text-soc-muted">
            0%
          </div>
        </div>

        <ul className="space-y-2.5">
          {LINES.map((l) => (
            <li key={l.t} data-line className="invisible flex items-center gap-3">
              {l.ok && (
                <span data-ok className="invisible text-xs tracking-wider text-soc-accent">
                  [✓]
                </span>
              )}
              <span>{l.t}</span>
            </li>
          ))}
        </ul>

        <div data-granted className="invisible mt-7 text-base font-semibold tracking-[0.2em] text-soc-accent">
          ACCESS GRANTED
        </div>
        <div data-welcome className="invisible mt-2 font-sans text-sm text-soc-text">
          Welcome, Analyst.
        </div>
      </div>

      <button
        type="button"
        onClick={finish}
        className="absolute right-5 top-5 rounded-full border border-soc-line px-3 py-1.5 font-sans text-xs text-soc-muted transition hover:border-soc-accent/60 hover:text-soc-text"
      >
        Skip
      </button>
    </div>
  );
}
