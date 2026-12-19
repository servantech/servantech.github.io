import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import SocRoom from './three/SocRoom.jsx';

// Her bölüm için kamera pozisyonu ve bakış noktası.
const VIEWS = {
  intro: { pos: [0, 3.2, 9.5], look: [0, 1.4, 0], fit: 0 },
  home: { pos: [0, 1.8, 5.6], look: [0, 1.4, 0], fit: 5.6 },
  about: { pos: [0.4, 1.9, 4.8], look: [0, 1.5, 0], fit: 5.4 },
  projects: { pos: [-1.2, 1.85, 2.9], look: [-1.5, 1.75, 0], fit: 1.9 },
  skills: { pos: [0, 1.85, 2.8], look: [0, 1.75, 0], fit: 1.9 },
  certs: { pos: [2.2, 1.7, 2.0], look: [3.1, 1.3, -1.0], fit: 1.9 },
  articles: { pos: [1.2, 1.85, 2.9], look: [1.5, 1.75, 0], fit: 1.9 },
  contact: { pos: [0, 2.0, 5.2], look: [0, 1.4, 0], fit: 5.4 },
};

const { damp } = THREE.MathUtils;

function Rig({ section, active }) {
  const { camera, size, pointer } = useThree();
  const st = useRef({
    p: new THREE.Vector3(...VIEWS.intro.pos),
    l: new THREE.Vector3(...VIEWS.intro.look),
    px: 0,
    py: 0,
    sx: 0,
    sy: 0,
  });
  const tp = useMemo(() => new THREE.Vector3(), []);
  const tl = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const aspect = size.width / size.height;
    const v = VIEWS[active ? section || 'home' : 'intro'];
    tl.set(...v.look);
    tp.set(...v.pos).sub(tl);
    // Dar ekranda (mobil) hedef genişliği sığdırmak için kamerayı geri çek
    const m = v.fit ? Math.min(3.4, Math.max(1, v.fit / (0.6886 * aspect * tp.length()))) : 1;
    tp.multiplyScalar(m).add(tl);

    const s = st.current;
    const k = 2.4;
    s.p.set(damp(s.p.x, tp.x, k, d), damp(s.p.y, tp.y, k, d), damp(s.p.z, tp.z, k, d));
    s.l.set(damp(s.l.x, tl.x, k, d), damp(s.l.y, tl.y, k, d), damp(s.l.z, tl.z, k, d));
    s.px = damp(s.px, pointer.x * 0.25, 2, d);
    s.py = damp(s.py, pointer.y * 0.08, 2, d);

    camera.position.set(s.p.x + s.px, s.p.y + s.py, s.p.z);
    camera.lookAt(s.l);

    // Panel açıkken sahneyi panelin yanına kaydır (masaüstü: sola, mobil: yukarı)
    const open = active && !!section;
    s.sx = damp(s.sx, open && aspect >= 1 ? 0.17 : 0, 3, d);
    s.sy = damp(s.sy, open && aspect < 1 ? 0.2 : 0, 3, d);
    if (s.sx > 0.001 || s.sy > 0.001) {
      camera.setViewOffset(size.width, size.height, s.sx * size.width, s.sy * size.height, size.width, size.height);
    } else if (camera.view?.enabled) {
      camera.clearViewOffset();
    }
  });
  return null;
}

export default function Scene({ section, active, onSelect }) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 38, near: 0.1, far: 40, position: VIEWS.intro.pos }}
      onPointerMissed={() => (document.body.style.cursor = '')}
    >
      <Rig section={section} active={active} />
      <SocRoom onSelect={onSelect} />
    </Canvas>
  );
}
