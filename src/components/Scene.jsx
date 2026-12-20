import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import SocRoom, { MONITORS, SH, SW } from './three/SocRoom.jsx';

// Her bölüm için kamera pozisyonu ve bakış noktası.
const VIEWS = {
  intro: { pos: [0, 2.3, 15.5], look: [0, 1.5, 0], fit: 0 }, // giriş: odanın dışından
  overview: { pos: [0, 2.05, 10.0], look: [0, 1.45, 0], fit: 5.8 }, // erişim sonrası tüm oda
  home: { pos: [0, 1.75, 5.0], look: [0, 1.45, 0], fit: 4.9 },
  about: { pos: [0.96, 1.8, 1.61], look: [1.55, 1.78, -0.3], fit: 2.2 },
  projects: { pos: [-0.96, 1.8, 1.61], look: [-1.55, 1.78, -0.3], fit: 2.2 },
  skills: { pos: [0, 1.8, 1.58], look: [0, 1.78, -0.42], fit: 2.2 },
  articles: { pos: [0.96, 1.8, 1.61], look: [1.55, 1.78, -0.3], fit: 2.2 }, // Articles: sadece menü/terminalden, kamera sağ monitörde
  contact: { pos: [2.2, 1.7, 2.0], look: [3.1, 1.3, -1.0], fit: 1.9 },
};

const { damp } = THREE.MathUtils;

// Tam ekran terminal hangi monitörde açılır (Contact ve Articles'ın kendi monitörü yok; ikisi de sağ monitörde, rack sağda durur).
export const TERMINAL_MONITOR = { projects: 'projects', skills: 'skills', about: 'about', articles: 'about', contact: 'about' };

// Terminal DOM öğesini, odak monitörün ekranının üstüne her karede oturtur.
function ScreenTracker({ monitor }) {
  const { camera, size } = useThree();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const mat = useMemo(() => new THREE.Matrix4(), []);
  useFrame(() => {
    const el = document.getElementById('screen-term');
    const m = monitor && MONITORS[monitor];
    if (!el || !m) return;
    mat.compose(new THREE.Vector3(...m.position), new THREE.Quaternion().setFromEuler(new THREE.Euler(...m.rotation)), new THREE.Vector3(1, 1, 1));
    camera.updateMatrixWorld();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => {
      tmp.set((sx * SW) / 2, (sy * SH) / 2, 0.0265).applyMatrix4(mat).project(camera);
      const px = (tmp.x * 0.5 + 0.5) * size.width;
      const py = (-tmp.y * 0.5 + 0.5) * size.height;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    });
    const w = x1 - x0;
    el.style.left = `${x0}px`;
    el.style.top = `${y0}px`;
    el.style.width = `${w}px`;
    el.style.height = `${y1 - y0}px`;
    el.style.fontSize = `${Math.max(10, Math.min(18, w / 58))}px`;
  });
  return null;
}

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
    if (opening) {
      const overview = target('overview', aspect);
      const home = target('home', aspect);
      const tw = gsap.timeline({ defaults: { overwrite: 'auto' } });
      tw
        .to(s.p, { x: overview.p.x, y: overview.p.y, z: overview.p.z, duration: 4.0, ease: 'power2.inOut' }, 0)
        .to(s.l, { x: overview.l.x, y: overview.l.y, z: overview.l.z, duration: 4.0, ease: 'power2.inOut' }, 0)
        .to({}, { duration: 2.2 })
        .to(s.p, { x: home.p.x, y: home.p.y, z: home.p.z, duration: 2.8, ease: 'power3.inOut' })
        .to(s.l, { x: home.l.x, y: home.l.y, z: home.l.z, duration: 2.8, ease: 'power3.inOut' }, '<');
      return () => tw.kill();
    }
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

export default function Scene({ section, sections = [], mode, active, incident, onSelect, onHover, onBack }) {
  const full = mode === 'full';
  const monitorForSection = sections.find((item) => item.id === section)?.desktop?.monitor;
  const monitorMap = { left: 'projects', center: 'skills', right: 'about' };
  const monitorKey = monitorForSection ? monitorMap[monitorForSection] : TERMINAL_MONITOR[section];
  const cameraKey = full ? (monitorKey || section) : (monitorKey || section);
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
      <Rig section={cameraKey} active={active} />
      <ScreenTracker monitor={full ? (monitorForSection ? monitorMap[monitorForSection] : TERMINAL_MONITOR[section]) : null} />
      {/* Monitör/rack dışında bir nesneye tıklamak bir kademe geri döner (monitörler olayı durdurur). */}
      <group onClick={onBack}>
        <SocRoom onSelect={onSelect} onHover={onHover} focus={cameraKey} active={active} incident={incident} />
      </group>
    </Canvas>
  );
}
