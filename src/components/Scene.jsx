import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import SocRoom from './three/SocRoom.jsx';

// Her bölüm için kamera pozisyonu ve bakış noktası.
const VIEWS = {
  intro: { pos: [0, 2.3, 15.5], look: [0, 1.5, 0], fit: 0 }, // giriş: odanın dışından
  home: { pos: [0, 1.75, 5.0], look: [0, 1.45, 0], fit: 4.9 },
  about: { pos: [0.96, 1.8, 1.61], look: [1.55, 1.78, -0.3], fit: 2.2 },
  projects: { pos: [-0.96, 1.8, 1.61], look: [-1.55, 1.78, -0.3], fit: 2.2 },
  skills: { pos: [0, 1.8, 1.58], look: [0, 1.78, -0.42], fit: 2.2 },
  articles: { pos: [0.96, 1.8, 1.61], look: [1.55, 1.78, -0.3], fit: 2.2 }, // Articles: sadece menü/terminalden, kamera sağ monitörde
  contact: { pos: [2.2, 1.7, 2.0], look: [3.1, 1.3, -1.0], fit: 1.9 },
};

const { damp } = THREE.MathUtils;

// Kamera hedefi: dar ekranda sığması için gerekirse geri çekilir.
function target(key, aspect) {
  const v = VIEWS[key];
  const l = new THREE.Vector3(...v.look);
  const p = new THREE.Vector3(...v.pos).sub(l);
  const m = v.fit ? Math.min(3.4, Math.max(1, v.fit / (0.6886 * aspect * p.length()))) : 1;
  return { p: p.multiplyScalar(m).add(l), l };
}

function Rig({ section, active }) {
  const { camera, size, pointer } = useThree();
  const aspect = size.width / size.height;
  const prevKey = useRef('intro');
  const st = useRef({
    p: new THREE.Vector3(...VIEWS.intro.pos),
    l: new THREE.Vector3(...VIEWS.intro.look),
    px: 0,
    py: 0,
  });

  // Bölüm değişince kamera GSAP ile yumuşakça yeni hedefe gider.
  useEffect(() => {
    const key = active ? section || 'home' : 'intro';
    const t = target(key, aspect);
    const s = st.current;
    // Açılışta kamera yavaş ve sinematik ilerler; bölümler arası geçiş daha hızlı.
    const opening = prevKey.current === 'intro' && key === 'home';
    prevKey.current = key;
    const tw = gsap.timeline({ defaults: { duration: opening ? 4.2 : 1.2, ease: opening ? 'power2.inOut' : 'power3.inOut', overwrite: 'auto' } });
    tw.to(s.p, { x: t.p.x, y: t.p.y, z: t.p.z }, 0).to(s.l, { x: t.l.x, y: t.l.y, z: t.l.z }, 0);
    return () => tw.kill();
  }, [section, active, aspect]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const s = st.current;
    s.px = damp(s.px, pointer.x * 0.25, 2, d);
    s.py = damp(s.py, pointer.y * 0.08, 2, d);
    camera.position.set(s.p.x + s.px, s.p.y + s.py, s.p.z);
    camera.lookAt(s.l);
  });
  return null;
}

export default function Scene({ section, active, incident, onSelect, onHover, onBack }) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 38, near: 0.1, far: 40, position: VIEWS.intro.pos }}
      onPointerMissed={() => {
        document.body.style.cursor = '';
        onBack();
      }}
    >
      <Rig section={section} active={active} />
      {/* Monitör/rack dışında bir nesneye tıklamak bir kademe geri döner (monitörler olayı durdurur). */}
      <group onClick={onBack}>
        <SocRoom onSelect={onSelect} onHover={onHover} focus={section} active={active} incident={incident} />
      </group>
    </Canvas>
  );
}
