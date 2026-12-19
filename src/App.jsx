import { lazy, Suspense, useMemo, useState } from 'react';
import BootSequence from './components/BootSequence.jsx';
import Hud from './components/Hud.jsx';
import Panel from './components/Panel.jsx';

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

export default function App() {
  const [revealed, setRevealed] = useState(false);
  const [bootGone, setBootGone] = useState(false);
  const [section, setSection] = useState(null);
  const webgl = useMemo(hasWebGL, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-soc-bg">
      {webgl ? (
        <Suspense fallback={null}>
          <Scene section={section} active={revealed} onSelect={setSection} />
        </Suspense>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#10233f_0%,#070b14_65%)]" />
      )}

      <Hud section={section} ready={revealed} onSelect={setSection} />
      <Panel section={revealed ? section : null} onClose={() => setSection(null)} />

      {!bootGone && <BootSequence onReveal={() => setRevealed(true)} onDone={() => setBootGone(true)} />}
    </div>
  );
}
