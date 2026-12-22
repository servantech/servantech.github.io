import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import SocRoom, { MONITORS, SH, SW } from './three/SocRoom.jsx';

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
    // Ekranın 4 köşesini (sol-üst, sağ-üst, sağ-alt, sol-alt) piksele çevir.
    const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => {
      tmp.set((sx * SW) / 2, (sy * SH) / 2, 0.0265).applyMatrix4(mat).project(camera);
      return [(tmp.x * 0.5 + 0.5) * size.width, (-tmp.y * 0.5 + 0.5) * size.height];
    });
    const xs = q.map((p) => p[0]);
    const w = Math.max(...xs) - Math.min(...xs);
    const h = (w * SH) / SW;
    // Kareyi (0,0)-(1,1) köşe dörtgenine oturtan homografi (Heckbert), sonra eleman boyutuna göre ölçekle.
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dy1 * dx2 || 1e-6;
    const g = (dx3 * dy2 - dy3 * dx2) / den;
    const hh = (dx1 * dy3 - dy1 * dx3) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3;
    const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.fontSize = `${Math.max(10, Math.min(18, w / 58))}px`;
    el.style.transform = `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${x0},${y0},0,1)`;
  });
  return null;
}

// Kamera hedefi: dar ekranda sığması için gerekirse geri çekilir.
function target(key, aspect) {
  const v = VIEWS[key];
  const l = new THREE.Vector3(...v.look);
  const p = new THREE.Vector3(...v.pos).sub(l);
  const screen = MONITORS[key];
  if (screen) {
    l.set(...screen.position);
    p.set(0, 0, 2).applyEuler(new THREE.Euler(...screen.rotation));
  }
  const m = v.fit ? Math.min(3.4, Math.max(1, v.fit / (0.6886 * aspect * p.length()))) : 1;
  return { p: p.multiplyScalar(m).add(l), l };
}

// İmleç konumu pencere genelinde izlenir: terminal/HUD üstündeyken de 3D hover (parallax) çalışsın.
function usePointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return p;
}

function Rig({ section, active }) {
  const { camera, size } = useThree();
  const pointer = usePointer().current;
  // Odaktayken (monitöre yakın) aynı sapma daha az hissedildiği için hareket biraz daha belirgin.
  const gain = section ? 1.5 : 1;
  const aspect = size.width / size.height;
  const st = useRef({
    p: new THREE.Vector3(...VIEWS.home.pos),
    l: new THREE.Vector3(...VIEWS.home.look),
    px: 0,
    py: 0,
  });

  // Bölüm değişince kamera GSAP ile yumuşakça yeni hedefe gider.
  useEffect(() => {
    const key = active ? section || 'home' : 'intro';
    const t = target(key, aspect);
    const s = st.current;
    if (!active) {
      return undefined;
    }
    const tw = gsap.timeline({ defaults: { duration: 0.6, ease: 'power3.out', overwrite: 'auto' } });
    tw.to(s.p, { x: t.p.x, y: t.p.y, z: t.p.z }, 0).to(s.l, { x: t.l.x, y: t.l.y, z: t.l.z }, 0);
    return () => tw.kill();
  }, [section, active, aspect]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const s = st.current;
    s.px = damp(s.px, pointer.x * 0.25 * gain, 2, d);
    s.py = damp(s.py, pointer.y * 0.08 * gain, 2, d);
    camera.position.set(s.p.x + s.px, s.p.y + s.py, s.p.z);
    camera.lookAt(s.l);
  }, -1);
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
