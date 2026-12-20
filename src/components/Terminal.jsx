import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { getEnabledSections, usePortfolioContent } from '../contentStore.js';

// Simüle edilmiş Linux terminali: gerçek shell yok, içerik data.js'ten üretilir.
const USER = 'analyst@servan-01';
const L = (t, k, href) => ({ t, k, href });
const BLANK = L('');

function renderSection(section) {
  const content = section.content;
  if (section.contentType === 'cards') {
    return (Array.isArray(content) ? content : []).flatMap((item) => [
      L(`## ${item.title || ''}`, 'h'),
      L(item.text || ''),
      L((item.tags || []).map((tag) => `[${tag}]`).join(' '), 'dim'),
      ...(item.url ? [L(`→ ${item.cta || 'Open'}`, 'link', item.url)] : []),
      BLANK,
    ]);
  }
  if (section.contentType === 'groups') {
    return (Array.isArray(content) ? content : []).flatMap((item) => [
      L((item.title || item.group || '').toUpperCase(), 'h'),
      L(`  ${(item.items || []).join(' · ')}`),
      BLANK,
    ]);
  }
  if (section.contentType === 'links') {
    return (Array.isArray(content) ? content : []).flatMap((item) => [
      L(`→ ${item.title || ''}${item.tag ? `  [${item.tag}]` : ''}`, 'link', item.url),
    ]);
  }
  if (section.contentType === 'contact') {
    return [
      L(content?.text || ''),
      BLANK,
      ...((content?.links || []).map((item) => L(`→ ${item.title || 'Link'}`, 'link', item.url))),
    ];
  }
  if (Array.isArray(content)) {
    return [...content.map((item) => L(typeof item === 'string' ? item : item.text || item.title || '')), BLANK];
  }
  return [L(typeof content === 'string' ? content : JSON.stringify(content, null, 2))];
}

function createFiles(content) {
  const files = {};
  getEnabledSections(content).forEach((section) => {
    files[section.command.replace(/^cat\s+/, '')] = () => renderSection(section);
  });
  return files;
}

// Monitör bölümü → terminalin kendiliğinden çalıştırdığı komut
function getAutoCommand(content, sectionId) {
  const section = getEnabledSections(content).find((item) => item.id === sectionId);
  return section?.command || 'help';
}

function getHelp(content) {
  return [
    L('Available commands:', 'h'),
    L('  ls              list files'),
    ...getEnabledSections(content).map((section) => L(`  ${section.command.padEnd(24)} ${section.title}`)),
    L('  whoami          who is at this workstation'),
    L('  clear           clear the screen'),
    L('  exit            close the terminal'),
  ];
}

function run(input, content) {
  const files = createFiles(content);
  const { profile } = content;
  const [cmd = '', ...rest] = input.trim().split(/\s+/);
  const arg = rest.join(' ');
  switch (cmd) {
    case '':
      return [];
    case 'help':
      return getHelp(content);
    case 'ls':
      return [L(Object.keys(files).join('   '))];
    case 'whoami':
      return [L(`${profile.name} — ${profile.role}`)];
    case 'cat':
      if (!arg) return [L('cat: missing file operand', 'dim')];
      return files[arg] ? files[arg]() : [L(`cat: ${arg}: No such file or directory`, 'dim')];
    case 'clear':
    case 'exit':
      return cmd;
    default: {
      const section = !rest.length && getEnabledSections(content).find((item) => item.id === cmd);
      const f = section
        ? files[section.command.replace(/^cat\s+/, '')]
        : (!rest.length && (files[`${cmd}.txt`] || files[`${cmd}.md`] || files[`${cmd}.json`]));
      return f ? f() : [L(`bash: ${cmd}: command not found. Type 'help'.`, 'dim')];
    }
  }
}

function Line({ l }) {
  if (!l.t) return <div data-line>&nbsp;</div>;
  if (l.k === 'link')
    return (
      <div data-line>
        <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-soc-accent hover:underline">
          {l.t}
        </a>
      </div>
    );
  const cls = l.k === 'h' ? 'font-semibold text-soc-accent' : l.k === 'dim' ? 'text-soc-muted' : 'text-soc-text/90';
  return (
    <div data-line className={`whitespace-pre-wrap ${cls}`}>
      {l.t}
    </div>
  );
}

const Prompt = () => (
  <span className="shrink-0 select-none">
    <span className="text-soc-accent">{USER}</span>
    <span className="text-soc-muted">:~$ </span>
  </span>
);

export default function Terminal({ section, startDelay = 0, onClose }) {
  const content = usePortfolioContent();
  const [history, setHistory] = useState([]);
  const [typed, setTyped] = useState('');
  const [ready, setReady] = useState(false);
  const [value, setValue] = useState('');
  const body = useRef(null);
  const input = useRef(null);
  const recall = useRef({ list: [], i: 0 });

  // Açılış: komut yazılır, çalışır, içerik satır satır görünür.
  useEffect(() => {
    if (!content) return undefined;
    const cmd = getAutoCommand(content, section);
    const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0;
    let timer;
    setHistory([]);
    setReady(false);
    setTyped('');
    const tick = () => {
      i += 1;
      setTyped(cmd.slice(0, i));
      if (i < cmd.length) {
        timer = setTimeout(tick, fast ? 0 : 45);
      } else {
        timer = setTimeout(() => {
          setTyped('');
          setHistory([{ cmd, out: run(cmd, content) }]);
          setReady(true);
        }, fast ? 0 : 280);
      }
    };
    timer = setTimeout(tick, fast ? 0 : 500 + startDelay);
    return () => clearTimeout(timer);
  }, [section, content]);

  useLayoutEffect(() => {
    const last = body.current?.querySelector('[data-last]');
    if (last) {
      const lines = last.querySelectorAll('[data-line]');
      gsap.fromTo(lines, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out', stagger: { amount: Math.min(1, lines.length * 0.05) } });
    }
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [history]);

  useEffect(() => {
    if (ready) input.current?.focus();
  }, [ready]);

  const submit = (e) => {
    e.preventDefault();
    if (!content) return;
    const cmd = value.trim();
    setValue('');
    if (cmd) {
      recall.current.list.push(cmd);
      recall.current.i = recall.current.list.length;
    }
    const out = run(cmd, content);
    if (out === 'exit') return onClose();
    if (out === 'clear') return setHistory([]);
    return setHistory((h) => [...h, { cmd, out }]);
  };

  const onKey = (e) => {
    const r = recall.current;
    if (e.key === 'ArrowUp' && r.i > 0) {
      e.preventDefault();
      r.i -= 1;
      setValue(r.list[r.i]);
    } else if (e.key === 'ArrowDown' && r.i < r.list.length) {
      e.preventDefault();
      r.i += 1;
      setValue(r.list[r.i] || '');
    }
  };

  if (!content) return null;

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-center justify-between border-b border-soc-line bg-[#0d1627] px-[1em] py-[0.55em]">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-soc-accent" />
          <span className="font-mono text-[0.85em] text-soc-text">{USER}: ~</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[0.78em] text-soc-muted">SIMULATED · demo shell</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full border border-soc-line px-[0.55em] py-[0.1em] text-[0.85em] text-soc-muted transition hover:border-soc-accent/50 hover:text-soc-text"
          >
            ✕
          </button>
        </div>
      </div>

      <div
        ref={body}
        onClick={() => input.current?.focus()}
        className="soc-scroll flex-1 space-y-[0.7em] overflow-y-auto bg-[#0a111f] p-[1.2em] font-mono text-[1em] leading-relaxed"
      >
        {history.map((h, i) => (
          <div key={i} {...(i === history.length - 1 ? { 'data-last': true } : {})}>
            <div>
              <Prompt />
              <span className="text-soc-text">{h.cmd}</span>
            </div>
            {Array.isArray(h.out) && h.out.map((l, j) => <Line key={j} l={l} />)}
          </div>
        ))}

        {!ready ? (
          <div>
            <Prompt />
            <span className="text-soc-text">{typed}</span>
            <span className="ml-px inline-block h-[1.1em] w-[7px] translate-y-[3px] animate-pulse bg-soc-accent" />
          </div>
        ) : (
          <form onSubmit={submit} className="flex">
            <Prompt />
            <input
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKey}
              spellCheck={false}
              autoComplete="off"
              aria-label="Terminal input"
              className="min-w-0 flex-1 bg-transparent text-soc-text caret-soc-accent outline-none"
            />
          </form>
        )}
      </div>
    </div>
  );
}
