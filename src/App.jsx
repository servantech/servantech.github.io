import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import BootSequence from './components/BootSequence.jsx';
import Hud from './components/Hud.jsx';
import IncidentMode from './components/IncidentMode.jsx';
import HoverTag from './components/HoverTag.jsx';
import Panel from './components/Panel.jsx';
import Admin from './components/Admin.jsx';
import { getEnabledSections, usePortfolioContent } from './contentStore.js';
import { useShiftMode } from './shiftStore.js';

// Three.js ayrı parçada yüklenir: boot ekranı anında açılır, sahne arkada hazırlanır.
const Scene = lazy(() => import('./components/Scene.jsx'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

// mode: 'room' (tam oda) → 'inspect' (monitöre yaklaş) → 'full' (tam ekran dashboard)
const ROOM = { section: null, mode: 'room', direct: false };

export default function App() {
  if (typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '').endsWith('/admin')) {
    return <Admin />;
  }
  const content = usePortfolioContent();
  const sections = content ? getEnabledSections(content) : [];
  const [shiftMode, setShiftMode] = useShiftMode();
  const [revealed, setRevealed] = useState(false);
  const [bootGone, setBootGone] = useState(false);
  const [view, setView] = useState(ROOM);
  const [incident, setIncident] = useState(false);
  const [hover, setHover] = useState(null);
  const { section, mode } = view;
  const webgl = useMemo(hasWebGL, []);

  // 3D nesneye tıklama: ilk tık yaklaşır, aynı nesneye ikinci tık tam ekran açar.
  // direct: masadaki kimlik kartı gibi nesneler doğrudan terminali açar.
  const pick = useCallback((id, direct = false) => {
    // Contact (sunucu): kamera önce rack'e gidip sonra monitöre geçmesin, tek hamlede monitörde terminal açılır.
    if (direct || id === 'contact') return setView({ section: id, mode: 'full', direct: true });
    return setView((v) => (v.section === id && v.mode === 'inspect' ? { section: id, mode: 'full', direct: false } : { section: id, mode: 'inspect', direct: false }));
  }, []);
  // Üst menü: Her düğme ilgili monitöre yaklaşıp doğrudan terminali açar (2 tık almış gibi). Aynı öğeye tekrar basmak odaya döner.
  const menu = useCallback((id) => {
    setView((v) => {
      if (!id || v.section === id) return ROOM;
      return { section: id, mode: 'full', direct: true };
    });
  }, []);
  // Bir kademe geri: tam ekran → inspect → oda.
  const back = useCallback(() => {
    setView((v) => (v.mode === 'full' && !v.direct ? { section: v.section, mode: 'inspect', direct: false } : v.section ? ROOM : v));
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && back();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-soc-bg">
      {webgl ? (
        <Suspense fallback={null}>
          <Scene section={section} sections={sections} shiftMode={shiftMode} onShiftToggle={() => setShiftMode(shiftMode === 'night' ? 'day' : 'night')} active={revealed} incident={incident} mode={mode} onSelect={pick} onHover={setHover} onBack={back} />
        </Suspense>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#10233f_0%,#070b14_65%)]" />
      )}

      <Hud section={section} ready={revealed} onSelect={menu} quiet={incident} />
      <HoverTag hover={revealed ? hover : null} section={section} mode={mode} />
      <IncidentMode ready={revealed} active={incident} focus={mode !== 'room'} onToggle={() => setIncident((v) => !v)} />
      <Panel section={revealed && mode === 'full' ? section : null} docked={webgl} late={view.direct || section === 'contact'} onClose={back} />
      {revealed && mode === 'inspect' && (
        <p className="pointer-events-none absolute inset-x-0 top-[76px] z-10 text-center text-xs tracking-wide text-soc-muted">
          Click again to open the terminal · Esc or click outside to go back
        </p>
      )}

      {!bootGone && <BootSequence onReveal={() => setRevealed(true)} onDone={() => setBootGone(true)} />}
    </div>
  );
}
