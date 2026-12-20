import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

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

export default function Ambience() {
  return (
    <group>
      <Grids />
      <CeilingLeds />
      <LightCone />
      <Dust />
    </group>
  );
}
