import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ABOUT, ARTICLES, CERTIFICATIONS, PROFILE, PROJECTS, SKILLS } from '../data.js';

const TITLES = {
  about: ['About', 'SOC Analyst'],
  projects: ['Projects', 'Lab work'],
  skills: ['Skills', 'Tools and methods'],
  certs: ['Certifications', 'Training'],
  articles: ['Articles', 'Write-ups'],
  contact: ['Contact', 'Get in touch'],
};

const Tag = ({ children }) => (
  <span className="rounded-md border border-soc-line bg-white/[0.03] px-2 py-0.5 text-[11px] text-soc-muted">{children}</span>
);

const ExtLink = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="group flex items-center justify-between rounded-xl border border-soc-line bg-white/[0.03] px-4 py-3 text-sm transition hover:border-soc-accent/50 hover:bg-soc-accent/10"
  >
    <span>{children}</span>
    <span aria-hidden="true" className="text-soc-muted transition group-hover:text-soc-accent">
      ↗
    </span>
  </a>
);

function About() {
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-soc-text/90">
      {ABOUT.map((p) => (
        <p key={p} data-reveal>
          {p}
        </p>
      ))}
      <ul data-reveal className="flex flex-wrap gap-2 pt-1">
        {PROFILE.focus.map((f) => (
          <li key={f} className="rounded-full border border-soc-accent/30 bg-soc-accent/10 px-3 py-1 text-xs text-soc-text">
            {f}
          </li>
        ))}
      </ul>
      <blockquote data-reveal className="border-l-2 border-soc-accent/60 pl-4 text-sm italic text-soc-muted">
        “{PROFILE.quote.text}” — {PROFILE.quote.by}
      </blockquote>
    </div>
  );
}

function Projects() {
  return (
    <ul className="space-y-3">
      {PROJECTS.map((p) => (
        <li key={p.title} data-reveal className="rounded-xl border border-soc-line bg-white/[0.03] p-4">
          <h3 className="text-[15px] font-semibold">{p.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-soc-muted">{p.text}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {p.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Skills() {
  return (
    <ul className="space-y-3">
      {SKILLS.map((s) => (
        <li key={s.group} data-reveal className="rounded-xl border border-soc-line bg-white/[0.03] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-soc-accent">{s.group}</h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {s.items.map((i) => (
              <Tag key={i}>{i}</Tag>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Certs() {
  return (
    <ul className="space-y-3">
      {CERTIFICATIONS.map((c, i) => (
        <li
          key={`${c.title}${i}`}
          data-reveal
          className={`rounded-xl border p-4 ${c.placeholder ? 'border-dashed border-soc-line text-soc-muted' : 'border-soc-line bg-white/[0.03]'}`}
        >
          <h3 className="text-[15px] font-semibold">{c.title}</h3>
          <p className="mt-1 text-sm text-soc-muted">{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

function Articles() {
  return (
    <div className="space-y-3">
      <p data-reveal className="text-sm text-soc-muted">
        {ARTICLES.text}
      </p>
      {ARTICLES.items.map((a) => (
        <div key={a.url} data-reveal>
          <ExtLink href={a.url}>{a.title}</ExtLink>
        </div>
      ))}
      <div data-reveal>
        <ExtLink href={ARTICLES.url}>Read on Medium</ExtLink>
      </div>
    </div>
  );
}

function Contact() {
  return (
    <div className="space-y-3">
      <p data-reveal className="text-sm text-soc-muted">
        Open to conversations about SOC work, detection engineering and lab projects.
      </p>
      <div data-reveal>
        <ExtLink href={PROFILE.links.linkedin}>LinkedIn</ExtLink>
      </div>
      <div data-reveal>
        <ExtLink href={PROFILE.links.github}>GitHub</ExtLink>
      </div>
      <div data-reveal>
        <ExtLink href={PROFILE.links.medium}>Medium</ExtLink>
      </div>
    </div>
  );
}

const VIEW = { about: About, projects: Projects, skills: Skills, certs: Certs, articles: Articles, contact: Contact };

export default function Panel({ section, onClose }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (!section || !ref.current) return undefined;
    const desktop = window.matchMedia('(min-width: 768px)').matches;
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { autoAlpha: 0, x: desktop ? 40 : 0, y: desktop ? 0 : 40 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.5, ease: 'power3.out' });
      gsap.from('[data-reveal]', { autoAlpha: 0, y: 14, duration: 0.45, stagger: 0.07, delay: 0.15, ease: 'power2.out' });
    }, ref);
    return () => ctx.revert();
  }, [section]);

  if (!section) return null;
  const View = VIEW[section];
  const [title, eyebrow] = TITLES[section];

  return (
    <aside
      ref={ref}
      aria-label={title}
      className="soc-scroll invisible absolute inset-x-3 bottom-3 z-20 max-h-[56vh] overflow-y-auto rounded-2xl border border-soc-accent/20 bg-soc-panel/85 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl md:inset-x-auto md:bottom-6 md:right-6 md:top-24 md:max-h-none md:w-[min(500px,40vw)] md:p-7"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-soc-accent">{eyebrow}</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-full border border-soc-line px-2.5 py-1 text-sm text-soc-muted transition hover:border-soc-accent/50 hover:text-soc-text"
        >
          ✕
        </button>
      </div>
      <View />
    </aside>
  );
}
