import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { getEnabledSections, usePortfolioContent } from '../contentStore.js';

export default function Hud({ section, ready, onSelect, onTour, quiet = false }) {
  const hero = useRef(null);
  const header = useRef(null);
  const content = usePortfolioContent();

  useLayoutEffect(() => {
    if (!content) return undefined;
    if (!ready) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(header.current, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out', delay: 2.6 });
      gsap.fromTo('[data-hero]', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', delay: 3.2 });
    });
    return () => ctx.revert();
  }, [ready, content]);

  if (!content) return null;
  const PROFILE = content.profile;
  const nav = getEnabledSections(content).map((section) => ({ id: section.id, label: section.title }));

  return (
    <>
      <header ref={header} className="invisible pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between md:p-6">
        <button type="button" onClick={() => onSelect(null)} className="pointer-events-auto self-start text-left">
          <div className="text-sm font-semibold tracking-wide">{PROFILE.name}</div>
          <div className="text-xs text-soc-muted">{PROFILE.role} · Cyber Defense Lab</div>
        </button>
        <nav id="tour-nav" aria-label="Sections" className="soc-scroll pointer-events-auto -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onSelect(section === n.id ? null : n.id)}
              aria-current={section === n.id ? 'page' : undefined}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs backdrop-blur transition ${
                section === n.id
                  ? 'border-soc-accent/60 bg-soc-accent/15 text-white'
                  : 'border-soc-line bg-soc-panel/70 text-soc-muted hover:border-soc-accent/40 hover:text-soc-text'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </header>

      <section
        ref={hero}
        className={`pointer-events-none absolute bottom-6 left-4 z-10 max-w-md transition-opacity duration-500 md:bottom-10 md:left-10 ${
          section || quiet ? 'opacity-0' : 'opacity-100'
        } ${ready ? '' : 'invisible'}`}
      >
        <p data-hero className="invisible mb-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white [text-shadow:0_1px_8px_rgba(7,11,20,0.9)]">
          {PROFILE.tagline}
        </p>
        <h1 data-hero className="invisible text-3xl font-semibold tracking-tight md:text-5xl">
          {PROFILE.name}
        </h1>
        <p data-hero className="invisible mt-1 text-base text-soc-muted md:text-lg">
          {PROFILE.role}
        </p>
        <ul data-hero className="invisible mt-4 flex flex-wrap gap-2">
          {PROFILE.focus.map((f) => (
            <li key={f} className="rounded-full border border-soc-line bg-soc-panel/70 px-3 py-1 text-xs text-soc-text backdrop-blur">
              {f}
            </li>
          ))}
        </ul>
        <p data-hero className="invisible mt-5 text-xs text-soc-muted">
          Click a monitor or the server rack, or use the menu. ·{' '}
          {onTour && (
            <>
              <button type="button" onClick={onTour} className="pointer-events-auto underline-offset-2 hover:text-soc-text hover:underline">
                Take the tour
              </button>
              {' · '}
            </>
          )}
          <a href="./classic.html" className="pointer-events-auto underline-offset-2 hover:text-soc-text hover:underline">
            Classic view
          </a>
        </p>
      </section>
    </>
  );
}
