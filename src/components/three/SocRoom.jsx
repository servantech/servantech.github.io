import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { drawEdr, drawMitre, drawSplunk } from './screens.js';
import Ambience from './Ambience.jsx';
import { drawIncidentAlerts, drawIncidentHost, drawIncidentTimeline } from './incidentScreens.js';
import { getEnabledSections, usePortfolioContent } from '../../contentStore.js';

export const SW = 1.44;
export const SH = 0.81;
const DESK_TOP = 0.98;

// Açılış sekansı: `active` olduktan sonra geçen süre (sn).
function useSince(active) {
  const since = useRef(0);
  useFrame((_, dt) => {
    if (active) since.current += dt;
  });
  return since;
}

function drawPreview(ctx, w, h, p, caret) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(7,11,20,0.62)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#3b9dff';
  ctx.fillRect(0, 0, w, 6);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#eaf2ff';
  ctx.font = '700 150px ui-sans-serif, system-ui, "Segoe UI", sans-serif';
  ctx.fillText(p.title, w / 2, h / 2 + 10);
  ctx.fillStyle = '#3b9dff';
  ctx.font = '600 44px ui-monospace, Consolas, monospace';
  ctx.fillText(caret ? '_' : ' ', w / 2, h / 2 + 90);
}

/* ---------- Monitör ---------- */
function Monitor({ position, rotation = [0, 0, 0], draw, drawAlt, section, onSelect, onHover, preview, focus = false, dim = false, incident = false, shiftMode = 'night', active = true, delay = 0 }) {
  const mat = useRef();
  const dimRef = useRef(false);
  dimRef.current = dim;
  const drawRef = useRef(draw);
  drawRef.current = incident && drawAlt ? drawAlt : draw;
  const since = useSince(active);
  const focusRef = useRef(false);
  focusRef.current = focus;
  const incidentRef = useRef(false);
  incidentRef.current = incident;
  const bright = useRef(1);
  const veil = useRef();
  const caretRef = useRef(-1);
  const ctxRef = useRef(null);
  const acc = useRef(1);
  const hover = useRef(false);

  // Okunur önizleme katmanı: varsayılan odada büyük başlık + anahtar kelimeler
  const pv = useMemo(() => {
    if (!preview) return null;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 576;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, [preview]);

  const { canvas, tex } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 576;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas, tex };
  }, []);

  useEffect(() => {
    ctxRef.current = canvas.getContext('2d');
    draw(ctxRef.current, 1024, 576, 0);
    tex.needsUpdate = true;
    return () => tex.dispose();
  }, [canvas, tex, draw]);

  // Mod değişince ekranı hemen yeniden çiz
  useEffect(() => {
    acc.current = 1;
  }, [incident]);

  useFrame((state, dt) => {
    acc.current += dt;
    if (acc.current > 0.3 && ctxRef.current) {
      acc.current = 0;
      drawRef.current(ctxRef.current, 1024, 576, state.clock.elapsedTime);
      tex.needsUpdate = true;
    }
    // Önizleme: yalnızca tam odada ve normal modda görünür; imleç yanıp söner
    if (pv && veil.current) {
      const caret = Math.floor(state.clock.elapsedTime * 1.6) % 2;
      if (caret !== caretRef.current) {
        caretRef.current = caret;
        drawPreview(pv.canvas.getContext('2d'), 1024, 576, preview, caret);
        pv.tex.needsUpdate = true;
      }
      const show = !focusRef.current && !incidentRef.current && since.current - delay > 0.9;
      veil.current.opacity = THREE.MathUtils.damp(veil.current.opacity, show ? 1 : 0, 6, dt);
    }
    const m = mat.current;
    if (m) {
      const shiftBrightness = shiftMode === 'day' ? 0.72 : 1;
      bright.current = THREE.MathUtils.damp(bright.current, hover.current ? 1.2 : dimRef.current ? 0.4 : shiftBrightness, 10, dt);
      // Ekran açılışı: gecikmeden sonra 0.7 sn'de yumuşakça yanar
      const on = THREE.MathUtils.smoothstep((since.current - delay) / 0.7, 0, 1);
      m.color.setScalar(bright.current * on);
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[1.54, 0.93, 0.05]} />
        <meshStandardMaterial color="#060a12" roughness={0.45} metalness={0.5} />
      </mesh>
      <mesh
        position={[0, 0, 0.0265]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(section);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hover.current = true;
          document.body.style.cursor = 'pointer';
          onHover?.(section);
        }}
        onPointerOut={() => {
          hover.current = false;
          document.body.style.cursor = '';
          onHover?.(null);
        }}
      >
        <planeGeometry args={[SW, SH]} />
        <meshBasicMaterial ref={mat} map={tex} toneMapped={false} />
      </mesh>
      {pv && (
        <mesh position={[0, 0, 0.0285]} raycast={() => null}>
          <planeGeometry args={[SW, SH]} />
          <meshBasicMaterial ref={veil} map={pv.tex} transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      <mesh position={[0, -0.62, -0.06]}>
        <boxGeometry args={[0.1, 0.34, 0.05]} />
        <meshStandardMaterial color="#0b111d" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, -0.79, 0.0]}>
        <boxGeometry args={[0.5, 0.02, 0.28]} />
        <meshStandardMaterial color="#0b111d" roughness={0.5} metalness={0.6} />
      </mesh>
    </group>
  );
}

/* ---------- Klavye + mouse ---------- */
function Keyboard() {
  const keys = useRef();
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    let i = 0;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 14; c++) {
        m.makeTranslation(-0.4 + c * 0.0615, 0.016, -0.1 + r * 0.056);
        keys.current.setMatrixAt(i++, m);
      }
    }
    keys.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group position={[-0.1, DESK_TOP, 0.5]}>
      <mesh position={[0, 0.01, 0.02]}>
        <boxGeometry args={[0.95, 0.02, 0.34]} />
        <meshStandardMaterial color="#0a101b" roughness={0.6} metalness={0.4} />
      </mesh>
      <instancedMesh ref={keys} args={[undefined, undefined, 70]}>
        <boxGeometry args={[0.052, 0.012, 0.047]} />
        <meshStandardMaterial color="#1a2438" roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

function Mouse() {
  return (
    <group position={[0.7, DESK_TOP, 0.5]}>
      <mesh position={[0, 0.002, 0]}>
        <boxGeometry args={[0.34, 0.004, 0.28]} />
        <meshStandardMaterial color="#0a101b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.07, 0.026, 0.115]} />
        <meshStandardMaterial color="#141d30" roughness={0.5} metalness={0.3} />
      </mesh>
    </group>
  );
}

/* ---------- Masa ---------- */
function Desk() {
  const legs = [
    [-2.35, -0.55],
    [2.35, -0.55],
    [-2.35, 0.7],
    [2.35, 0.7],
  ];
  return (
    <group>
      <mesh position={[0, DESK_TOP - 0.03, 0.1]}>
        <boxGeometry args={[5.0, 0.06, 1.6]} />
        <meshStandardMaterial color="#1d2940" roughness={0.5} metalness={0.2} />
      </mesh>
      {legs.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, (DESK_TOP - 0.06) / 2, z]}>
          <boxGeometry args={[0.07, DESK_TOP - 0.06, 0.07]} />
          <meshStandardMaterial color="#0b111d" roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.66, -0.62]}>
        <boxGeometry args={[4.6, 0.5, 0.03]} />
        <meshStandardMaterial color="#142036" roughness={0.8} />
      </mesh>
      {/* ön kenarda yumuşak mavi ışık çizgisi */}
      <mesh position={[0, DESK_TOP - 0.065, 0.9]}>
        <boxGeometry args={[4.9, 0.012, 0.012]} />
        <meshBasicMaterial color="#3b9dff" toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- Server rack ---------- */
const UNITS = 9;
const LEDS_PER_UNIT = 6;

function ServerRack({ onSelect, onHover, active = true, contactSection = null }) {
  const leds = useRef();
  const glow = useRef();
  const hovered = useRef(false);
  const since = useSince(active);
  const acc = useRef(0);
  const color = useMemo(() => new THREE.Color(), []);
  const seeds = useMemo(
    () => Array.from({ length: UNITS * LEDS_PER_UNIT }, (_, i) => ({ s: 1.2 + ((i * 37) % 17) * 0.18, p: (i * 1.7) % 6.28, amber: i % 23 === 7 })),
    [],
  );

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    let i = 0;
    for (let u = 0; u < UNITS; u++) {
      for (let l = 0; l < LEDS_PER_UNIT; l++) {
        m.makeTranslation(0.17 + l * 0.04, 0.3 + u * 0.215, 0.475);
        leds.current.setMatrixAt(i, m);
        leds.current.setColorAt(i, color.set(active ? '#1a3558' : '#05080f'));
        i++;
      }
    }
    leds.current.instanceMatrix.needsUpdate = true;
    leds.current.instanceColor.needsUpdate = true;
  }, [color]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((state, dt) => {
    // Rack'in etrafında hafif mavi ışık; üzerine gelince güçlenir
    if (glow.current) glow.current.intensity = THREE.MathUtils.damp(glow.current.intensity, since.current < 0.3 ? 0 : hovered.current ? 5 : 1.4, 4, Math.min(dt, 0.05));
    acc.current += dt;
    if (since.current < 0.3 || acc.current < 0.18) return; // LED'ler en önce yanar, monitörler sonra
    acc.current = 0;
    const t = state.clock.elapsedTime;
    seeds.forEach((sd, i) => {
      const on = Math.sin(t * sd.s + sd.p) > 0.25;
      leds.current.setColorAt(i, color.set(on ? (sd.amber ? '#f0a020' : '#3b9dff') : '#16294a'));
    });
    leds.current.instanceColor.needsUpdate = true;
  });

  return (
    <group position={[3.1, 0, -1.0]} rotation={[0, -0.25, 0]}>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[0.9, 2.3, 0.9]} />
        <meshStandardMaterial color="#121b2e" roughness={0.5} metalness={0.5} />
      </mesh>
      {Array.from({ length: UNITS }, (_, u) => (
        <mesh key={u} position={[0, 0.3 + u * 0.215, 0.46]}>
          <boxGeometry args={[0.8, 0.19, 0.03]} />
          <meshStandardMaterial color={u % 3 === 0 ? '#121b2e' : '#0f1728'} roughness={0.45} metalness={0.55} />
        </mesh>
      ))}
      {/* havalandırma çizgileri */}
      {Array.from({ length: UNITS }, (_, u) => (
        <mesh key={`v${u}`} position={[-0.17, 0.3 + u * 0.215, 0.478]}>
          <boxGeometry args={[0.36, 0.1, 0.004]} />
          <meshStandardMaterial color="#05080f" roughness={0.9} />
        </mesh>
      ))}
      <pointLight ref={glow} position={[0, 1.3, 1.1]} intensity={0} color="#3b9dff" distance={3.2} decay={2} />
      <instancedMesh ref={leds} args={[undefined, undefined, UNITS * LEDS_PER_UNIT]}>
        <boxGeometry args={[0.018, 0.018, 0.008]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* tıklanabilir alan */}
      <mesh
        position={[0, 1.15, 0.5]}
        visible={false}
        onClick={(e) => {
          if (!contactSection) return;
          e.stopPropagation();
          onSelect(contactSection);
        }}
        onPointerOver={() => {
          if (!contactSection) return;
          document.body.style.cursor = 'pointer';
          hovered.current = true;
          onHover?.('contact');
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
          hovered.current = false;
          onHover?.(null);
        }}
      >
        <planeGeometry args={[0.9, 2.3]} />
      </mesh>
    </group>
  );
}

/* ---------- Arka duvar ve zemin ---------- */
function Backdrop({ shiftMode = 'night' }) {
  const floor = useRef();
  const wall = useRef();
  useFrame((_, dt) => {
    if (floor.current) floor.current.material.color.lerp(new THREE.Color(shiftMode === 'day' ? '#8ba1bb' : '#0f1829'), 1 - Math.exp(-dt * 2.5));
    if (wall.current) wall.current.material.color.lerp(new THREE.Color(shiftMode === 'day' ? '#b5c4d6' : '#17233d'), 1 - Math.exp(-dt * 2.5));
  });
  const glow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(59,157,255,0.55)');
    r.addColorStop(0.5, 'rgba(59,157,255,0.14)');
    r.addColorStop(1, 'rgba(59,157,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  return (
    <group>
      <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0f1829" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.3]}>
        <planeGeometry args={[7.5, 4.2]} />
        <meshStandardMaterial color="#152036" roughness={1} />
      </mesh>
      <mesh ref={wall} position={[0, 2.8, -2.4]}>
        <planeGeometry args={[30, 7]} />
        <meshStandardMaterial color="#17233d" roughness={0.95} />
      </mesh>
      {[-4.4, -3.2, 3.2, 4.4].map((x) => (
        <mesh key={x} position={[x, 2.5, -2.36]}>
          <boxGeometry args={[1.0, 1.5, 0.06]} />
          <meshStandardMaterial color="#1d2b47" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 3.2, -2.35]}>
        <boxGeometry args={[5, 0.02, 0.02]} />
        <meshBasicMaterial color="#3b9dff" transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.1, -2.3]}>
        <planeGeometry args={[9, 3.6]} />
        <meshBasicMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.38} toneMapped={false} />
      </mesh>
    </group>
  );
}

const Y = DESK_TOP + 0.8;

// Monitör konumları: Scene, terminali ekranın üstüne oturtmak için aynı değerleri kullanır.
export const MONITORS = {
  projects: { position: [-1.55, Y, -0.3], rotation: [0, 0.3, 0] },
  skills: { position: [0, Y, -0.42], rotation: [0, 0, 0] },
  about: { position: [1.55, Y, -0.3], rotation: [0, -0.3, 0] },
};

/* ---------- Işık: Incident Mode'da hafif kırmızı alarm ---------- */
function LightRig({ incident, shiftMode = 'night' }) {
  const blue = useRef();
  const red = useRef();
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(dt, 0.05);
    const day = shiftMode === 'day';
    blue.current.intensity = THREE.MathUtils.damp(blue.current.intensity, incident ? (day ? 14 : 11) : (day ? 34 : 20), 3, d);
    red.current.intensity = THREE.MathUtils.damp(red.current.intensity, incident ? 9 + 2.5 * Math.sin(t * 2.4) : 0, 3, d);
  });
  return (
    <>
      <pointLight ref={blue} position={[0, 2.6, -1.4]} intensity={20} color="#3b9dff" distance={10} decay={2} />
      <pointLight ref={red} position={[0, 2.2, 0.6]} intensity={0} color="#ff3b30" distance={9} decay={2} />
    </>
  );
}

function ShiftEnvironment({ shiftMode = 'night' }) {
  const { scene } = useThree();
  const background = useRef(new THREE.Color(shiftMode === 'day' ? '#9eb1c8' : '#070b14'));
  const fogColor = useRef(new THREE.Color(shiftMode === 'day' ? '#9eb1c8' : '#070b14'));

  useFrame((_, dt) => {
    const target = new THREE.Color(shiftMode === 'day' ? '#9eb1c8' : '#070b14');
    background.current.lerp(target, 1 - Math.exp(-dt * 2.5));
    fogColor.current.lerp(target, 1 - Math.exp(-dt * 2.5));
    scene.background = background.current;
    if (scene.fog) scene.fog.color.copy(fogColor.current);
  });

  return null;
}

function SocRoom({ onSelect, onHover, focus, active = true, incident = false, shiftMode = 'night', onShiftToggle }) {
  const content = usePortfolioContent();
  if (!content) return null;
  const sections = getEnabledSections(content);
  const monitorSections = {
    left: sections.find((section) => section.desktop?.monitor === 'left'),
    center: sections.find((section) => section.desktop?.monitor === 'center'),
    right: sections.find((section) => section.desktop?.monitor === 'right'),
  };
  const previewFor = (section) => section ? {
    title: section.title.toUpperCase(),
    sub: section.contentType === 'cards'
      ? (section.content || []).slice(0, 3).flatMap((item) => item.tags || []).slice(0, 4).join(' | ')
      : section.contentType === 'groups'
        ? (section.content || []).slice(0, 4).map((item) => item.title || item.group).join(' | ')
        : section.contentType === 'contact'
          ? section.content?.text || ''
          : section.contentType === 'links'
            ? (section.content || []).slice(0, 3).map((item) => item.tag).filter(Boolean).join(' | ')
            : section.content?.join?.(' | ') || section.content?.text || content.profile.role,
  } : null;
  return (
    <group>
      <ShiftEnvironment shiftMode={shiftMode} />
      <fog attach="fog" args={[shiftMode === 'day' ? '#9eb1c8' : '#070b14', 14, 34]} />

      <hemisphereLight args={[shiftMode === 'day' ? '#fff1ca' : '#a9ccff', shiftMode === 'day' ? '#6f7f91' : '#0a1020', shiftMode === 'day' ? 2.8 : 1.7]} />
      <directionalLight position={[2, 5, 4]} intensity={shiftMode === 'day' ? 2.2 : 1.3} color={shiftMode === 'day' ? '#fff3d6' : '#d6e6ff'} />
      <LightRig incident={incident} shiftMode={shiftMode} />
      <pointLight position={[0, 1.6, 1.6]} intensity={shiftMode === 'day' ? 6 : 9} color={shiftMode === 'day' ? '#ffd98a' : '#5aaeff'} distance={6} decay={2} />

      <Backdrop shiftMode={shiftMode} />
      <Ambience onSelect={onSelect} onHover={onHover} shiftMode={shiftMode} onShiftToggle={onShiftToggle} />
      <Desk />
      {monitorSections.left && <Monitor {...MONITORS.projects} preview={previewFor(monitorSections.left)} focus={!!focus} draw={drawSplunk} drawAlt={drawIncidentAlerts} incident={incident} shiftMode={shiftMode} active={active} delay={1.3} section={monitorSections.left.id} onSelect={onSelect} onHover={onHover} dim={!!focus && focus !== 'projects'} />}
      {monitorSections.center && <Monitor {...MONITORS.skills} preview={previewFor(monitorSections.center)} focus={!!focus} draw={drawMitre} drawAlt={drawIncidentTimeline} incident={incident} shiftMode={shiftMode} active={active} delay={1.9} section={monitorSections.center.id} onSelect={onSelect} onHover={onHover} dim={!!focus && focus !== 'skills'} />}
      {monitorSections.right && <Monitor {...MONITORS.about} preview={previewFor(monitorSections.right)} focus={!!focus} draw={drawEdr} drawAlt={drawIncidentHost} incident={incident} shiftMode={shiftMode} active={active} delay={2.5} section={monitorSections.right.id} onSelect={onSelect} onHover={onHover} dim={!!focus && focus !== 'about'} />}
      <Keyboard />
      <Mouse />
      <ServerRack onSelect={onSelect} onHover={onHover} active={active} contactSection={sections.find((section) => section.id === 'contact')?.id || null} />
    </group>
  );
}

export default memo(SocRoom);
