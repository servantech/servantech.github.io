import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { INCIDENT } from '../data.js';

const Field = ({ label, children }) => (
  <div>
    <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-soc-muted">{label}</dt>
    <dd className="mt-0.5 text-sm">{children}</dd>
  </div>
);

// focus: bir monitöre yaklaşıldığında kart ekranı kapatmasın diye gizlenir.
export default function IncidentMode({ ready, active, focus = false, onToggle }) {
  const card = useRef(null);

  useLayoutEffect(() => {
    if (!active || focus || !card.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(card.current, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'power3.out' });
      gsap.fromTo('[data-step]', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.9, delay: 0.6, ease: 'power2.out' });
    }, card);
    return () => ctx.revert();
  }, [active, focus]);

  if (!ready) return null;
  const last = INCIDENT.timeline.length - 1;

  return (
    <>
      <button
        type="button"
        id="tour-incident"
        onClick={onToggle}
        aria-pressed={active}
        className={`absolute bottom-6 right-6 z-10 rounded-full border px-4 py-2 text-xs font-medium tracking-[0.16em] backdrop-blur transition ${
          active
            ? 'border-red-400/60 bg-red-500/15 text-red-100 hover:bg-red-500/25'
            : 'border-soc-line bg-soc-panel/70 text-soc-muted hover:border-soc-accent/50 hover:text-soc-text'
        }`}
      >
        {active ? 'EXIT INCIDENT MODE' : 'ENTER INCIDENT MODE'}
      </button>

      {active && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] animate-pulse bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(220,38,38,0.3)_100%)]" />
      )}

      {active && !focus && (
        <aside
          ref={card}
          aria-label={`Incident ${INCIDENT.id}`}
          className="absolute bottom-6 left-6 right-60 z-10 rounded-2xl border border-red-400/25 bg-soc-panel/85 px-6 py-4 shadow-2xl shadow-black/40 backdrop-blur-xl"
        >
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-red-300">Incident {INCIDENT.id}</p>
              <h2 className="mt-1 text-lg font-semibold leading-snug">{INCIDENT.alert}</h2>
            </div>
            <dl className="grid grid-cols-4 gap-x-6">
              <Field label="Host">
                <span className="font-mono text-[13px]">{INCIDENT.host}</span>
              </Field>
              <Field label="MITRE">
                <span className="font-mono text-[13px] text-soc-accent">{INCIDENT.mitre}</span>
              </Field>
              <Field label="Severity">
                <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs font-semibold text-red-300">{INCIDENT.severity}</span>
              </Field>
              <Field label="Status">
                <span className="text-amber-300">{INCIDENT.status}</span>
              </Field>
            </dl>
          </div>
          <ol className="mt-4 grid grid-cols-4 gap-4 border-t border-soc-line pt-3">
            {INCIDENT.timeline.map(([time, label], i) => (
              <li key={time} data-step className="flex items-center gap-2.5 opacity-0">
                <span className={`h-2 w-2 shrink-0 rounded-full ${i === last ? 'animate-pulse bg-amber-400' : 'bg-emerald-400'}`} />
                <span className="font-mono text-xs text-soc-muted">{time}</span>
                <span className="text-sm">{label}</span>
              </li>
            ))}
          </ol>
          <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-soc-line pt-3">
            <li className="text-[10px] font-semibold uppercase tracking-[0.18em] text-soc-muted">IOC</li>
            {INCIDENT.iocs.map(([kind, value, hit]) => (
              <li key={value} data-step className="flex items-center gap-2 opacity-0">
                <span className="text-[10px] uppercase text-soc-muted">{kind}</span>
                <span className="font-mono text-xs">{value}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${hit ? 'bg-red-500/20 text-red-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                  {hit ? 'match' : 'no hit'}
                </span>
              </li>
            ))}
            <li className="ml-auto text-[11px] text-soc-muted">SIMULATED · demo scenario</li>
          </ul>
        </aside>
      )}
    </>
  );
}
