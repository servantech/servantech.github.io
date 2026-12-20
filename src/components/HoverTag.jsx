import { useEffect, useLayoutEffect, useRef } from 'react';

const LABELS = { about: 'About', projects: 'Projects', skills: 'Skills', articles: 'Articles', contact: 'Contact' };

// İmleci takip eden küçük etiket: hangi nesnenin tıklanabilir olduğunu gösterir.
export default function HoverTag({ hover, section, mode }) {
  const el = useRef(null);
  const pos = useRef({ x: -100, y: -100 });
  const place = () => {
    if (el.current) el.current.style.transform = `translate(${pos.current.x + 16}px, ${pos.current.y + 18}px)`;
  };

  useEffect(() => {
    const move = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      place();
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Etiket yeni göründüğünde imlecin son konumuna yerleşir
  useLayoutEffect(place, [hover, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!hover || mode === 'full') return null;
  const focused = mode === 'inspect' && hover === section;
  return (
    <div
      ref={el}
      className="pointer-events-none fixed left-0 top-0 z-30 flex items-center gap-2 rounded-full border border-soc-accent/40 bg-soc-panel/90 px-3 py-1 text-xs text-soc-text shadow-lg shadow-black/40 backdrop-blur"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-soc-accent" />
      {focused ? 'Open terminal' : LABELS[hover]}
    </div>
  );
}
