import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const DESK_TOP = 0.98;
// Dekoratif nesneler tıklamayı yutmasın (monitörlere giden ışınlar bunların içinden geçer).
const NO_HIT = () => null;

/* Odaya derinlik katan hafif detaylar: zemin/duvar ızgarası, tavan LED'leri, ışık huzmesi, toz. */

function Grids() {
  return (
    <>
      <gridHelper raycast={NO_HIT} args={[16, 32, '#182843', '#0f1a2e']} position={[0, 0.006, 0.3]} />
      <gridHelper raycast={NO_HIT} args={[16, 32, '#162540', '#0e182b']} rotation={[Math.PI / 2, 0, 0]} position={[0, 2.8, -2.37]} />
    </>
  );
}

function CeilingLeds() {
  return (
    <group position={[0, 4.1, 0.8]}>
      {[-1.7, 1.7].map((x) => (
        <mesh key={x} position={[x, 0, 0]} raycast={NO_HIT}>
          <boxGeometry args={[0.05, 0.02, 7]} />
          <meshBasicMaterial color="#3b9dff" transparent opacity={0.45} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function LightCone() {
  return (
    <mesh position={[0, 2.5, -0.2]} raycast={NO_HIT}>
      <cylinderGeometry args={[0.25, 1.9, 3, 32, 1, true]} />
      <meshBasicMaterial color="#3b9dff" transparent opacity={0.022} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

function Lamp({ shiftMode, onShiftToggle }) {
  const cord = useRef();
  const pull = useRef(0);
  const target = useRef(0);
  const startY = useRef(0);
  const dragging = useRef(false);

  useFrame((_, dt) => {
    pull.current = THREE.MathUtils.damp(pull.current, target.current, 14, dt);
    if (cord.current) {
      cord.current.position.y = -0.48 - pull.current;
      cord.current.scale.y = 1 + pull.current * 2.2;
    }
  });

  const down = (event) => {
    event.stopPropagation();
    dragging.current = true;
    startY.current = event.clientY;
    event.target.setPointerCapture?.(event.pointerId);
  };
  const move = (event) => {
    if (!dragging.current) return;
    target.current = Math.max(0, Math.min(0.42, (event.clientY - startY.current) / 110));
  };
  const up = (event) => {
    if (!dragging.current) return;
    dragging.current = false;
    if (target.current >= 0.28) onShiftToggle?.();
    target.current = 0;
    event.target.releasePointerCapture?.(event.pointerId);
  };

  return (
    <group position={[0, 4.1, -0.55]}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.22, 10]} />
        <meshStandardMaterial color="#0b111d" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.14, 0]}>
        <coneGeometry args={[0.34, 0.22, 20, 1, true]} />
        <meshStandardMaterial color={shiftMode === 'day' ? '#d9e6ef' : '#17233d'} roughness={0.55} metalness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.33, 0]}>
        <sphereGeometry args={[0.055, 12, 8]} />
        <meshBasicMaterial color={shiftMode === 'day' ? '#fff3c4' : '#7fbaff'} toneMapped={false} />
      </mesh>
      <group
        ref={cord}
        position={[0.24, -0.48, 0]}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerOut={() => {
          if (!dragging.current) target.current = 0;
        }}
      >
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.36, 8]} />
          <meshBasicMaterial color={shiftMode === 'day' ? '#9ba9b7' : '#4f8ec9'} />
        </mesh>
        <mesh position={[0, -0.38, 0]} onPointerOver={() => { document.body.style.cursor = 'grab'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshStandardMaterial color="#b8c5d2" roughness={0.35} metalness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

const DUST = 90;

function Dust() {
  const pts = useRef();
  const data = useMemo(() => {
    const pos = new Float32Array(DUST * 3);
    const seed = [];
    for (let i = 0; i < DUST; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = 0.3 + Math.random() * 3;
      pos[i * 3 + 2] = -2 + Math.random() * 5.5;
      seed.push({ s: 0.02 + Math.random() * 0.03, p: Math.random() * 6.28 });
    }
    return { pos, seed };
  }, []);

  useFrame((state, dt) => {
    const a = pts.current.geometry.attributes.position;
    const t = state.clock.elapsedTime;
    const d = Math.min(dt, 0.05);
    for (let i = 0; i < DUST; i++) {
      let y = a.getY(i) + data.seed[i].s * d;
      if (y > 3.4) y = 0.3;
      a.setY(i, y);
      a.setX(i, a.getX(i) + Math.sin(t * 0.3 + data.seed[i].p) * 0.0006);
    }
    a.needsUpdate = true;
  });

  return (
    <points ref={pts} raycast={NO_HIT}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#9fcbff" size={0.022} sizeAttenuation transparent opacity={0.45} depthWrite={false} toneMapped={false} />
    </points>
  );
}

/* Masadaki kimlik kartı: About'a açılır. */
function IdBadge({ onSelect, onHover }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#0d1627';
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#3b9dff';
    g.fillRect(0, 0, 512, 44);
    g.fillStyle = '#071326';
    g.font = '600 22px ui-sans-serif, system-ui, sans-serif';
    g.fillText('SERVAN-01 // SECURITY NODE', 22, 30);
    g.fillStyle = '#dbe6f5';
    g.font = '700 44px ui-sans-serif, system-ui, sans-serif';
    g.fillText('Şervan Alkan', 22, 130);
    g.fillStyle = '#8296b3';
    g.font = '400 26px ui-sans-serif, system-ui, sans-serif';
    g.fillText('SOC Analyst', 22, 172);
    g.strokeStyle = '#1c2a45';
    g.strokeRect(22, 214, 468, 1);
    g.fillStyle = '#3b9dff';
    g.font = '600 22px ui-monospace, Consolas, monospace';
    g.fillText('ID  SERVAN-01   ACCESS: ANALYST', 22, 262);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);

  return (
    <mesh
      position={[-1.75, DESK_TOP + 0.004, 0.55]}
      rotation={[-Math.PI / 2, 0, 0.18]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('about', true);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover?.('about');
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
        onHover?.(null);
      }}
    >
      <planeGeometry args={[0.38, 0.238]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

export default function Ambience({ onSelect, onHover, shiftMode = 'night', onShiftToggle }) {
  return (
    <group>
      <Grids />
      <CeilingLeds />
      <LightCone />
      <Dust />
      <Lamp shiftMode={shiftMode} onShiftToggle={onShiftToggle} />
      <IdBadge onSelect={onSelect} onHover={onHover} />
    </group>
  );
}
