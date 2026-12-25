import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLErrorBoundary, isWebGLAvailable } from './WebGLFallback';

interface Ambient3DBackgroundProps {
  isMobile?: boolean;
}

/* ── 1. Procedural 3D Burger ── */
function BgBurger({ position, scale = 0.55 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.22;
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.45) * 0.1;
  });
  return (
    <Float speed={1.25} rotationIntensity={0.25} floatIntensity={0.7}>
      <group ref={ref} position={position} scale={scale}>
        <mesh position={[0, -0.46, 0]}>
          <cylinderGeometry args={[1.0, 0.9, 0.3, 28]} />
          <meshStandardMaterial color="#B87333" roughness={0.65} metalness={0.05} />
        </mesh>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[1.06, 1.04, 0.24, 28]} />
          <meshStandardMaterial color="#3B1D0E" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.0, 0]} rotation={[0, 0.45, 0]}>
          <boxGeometry args={[1.55, 0.07, 1.55]} />
          <meshStandardMaterial color="#F5A623" roughness={0.42} emissive="#FF7138" emissiveIntensity={0.14} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <torusGeometry args={[0.88, 0.13, 10, 24]} />
          <meshStandardMaterial color="#2EA46E" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.1, 24]} />
          <meshStandardMaterial color="#C83E37" roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <sphereGeometry args={[1.0, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#C97F36" roughness={0.5} metalness={0.08} />
        </mesh>
        {[
          [0.32, 1.15, 0.2],
          [-0.36, 1.1, 0.22],
          [0.08, 1.27, -0.32],
          [-0.18, 1.2, 0.42],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1.2, 0.45, 0.7]}>
            <sphereGeometry args={[0.055, 6, 6]} />
            <meshStandardMaterial color="#FDE6B8" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

/* ── 2. Procedural 3D Pizza Slice ── */
function BgPizza({ position, scale = 0.56 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.05);
    s.lineTo(-0.82, -0.82);
    s.quadraticCurveTo(0, -1.08, 0.82, -0.82);
    s.closePath();
    return s;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.2;
    ref.current.rotation.z = 0.22 + Math.sin(state.clock.elapsedTime * 0.55) * 0.09;
  });

  return (
    <Float speed={1.1} rotationIntensity={0.28} floatIntensity={0.65}>
      <group ref={ref} position={position} scale={scale} rotation={[0.5, -0.35, 0.18]}>
        <mesh>
          <extrudeGeometry args={[shape, { depth: 0.13, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025 }]} />
          <meshStandardMaterial color="#E5A93B" roughness={0.45} emissive="#FF7138" emissiveIntensity={0.12} />
        </mesh>
        <mesh position={[0, -0.85, 0.065]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.14, 1.38, 6, 14]} />
          <meshStandardMaterial color="#A96426" roughness={0.7} />
        </mesh>
        {[
          [0, 0.26, 0.17],
          [-0.26, -0.22, 0.17],
          [0.28, -0.24, 0.17],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.05, 16]} />
            <meshStandardMaterial color="#B91C1C" roughness={0.35} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

/* ── 3. Procedural 3D French Fries Box ── */
function BgFries({ position, scale = 0.46 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.18;
  });
  return (
    <Float speed={1.35} rotationIntensity={0.22} floatIntensity={0.62}>
      <group ref={ref} position={position} scale={scale} rotation={[0.16, 0.35, -0.18]}>
        <mesh position={[0, -0.22, 0]}>
          <boxGeometry args={[1.0, 1.08, 0.54]} />
          <meshStandardMaterial color="#D95D2B" roughness={0.38} emissive="#FF7138" emissiveIntensity={0.22} />
        </mesh>
        {[-0.34, -0.17, 0, 0.17, 0.34].map((x, i) => (
          <mesh
            key={i}
            position={[x, 0.52 + (i % 2) * 0.13, (i % 2 === 0 ? 1 : -1) * 0.06]}
            rotation={[0.04 * (i - 2), 0, -0.05 * (i - 2)]}
          >
            <boxGeometry args={[0.13, 0.9, 0.13]} />
            <meshStandardMaterial color="#EAB949" roughness={0.5} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

/* ── 4. Procedural 3D Coffee Cup ── */
function BgCoffee({ position, scale = 0.5 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y -= Math.min(delta, 0.05) * 0.24;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.08;
  });
  return (
    <Float speed={1.3} rotationIntensity={0.22} floatIntensity={0.68}>
      <group ref={ref} position={position} scale={scale} rotation={[0.14, 0, 0.2]}>
        <mesh>
          <cylinderGeometry args={[0.58, 0.42, 1.38, 24]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.35} metalness={0.08} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.54, 0.46, 0.6, 24]} />
          <meshStandardMaterial color="#7C56E6" roughness={0.42} emissive="#9166FF" emissiveIntensity={0.28} />
        </mesh>
        <mesh position={[0, 0.74, 0]}>
          <cylinderGeometry args={[0.64, 0.62, 0.16, 24]} />
          <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.25} />
        </mesh>
        <mesh position={[0.1, 1.18, 0]} rotation={[0, 0, -0.14]}>
          <cylinderGeometry args={[0.05, 0.05, 1.05, 12]} />
          <meshStandardMaterial color="#35D8FF" emissive="#35D8FF" emissiveIntensity={0.45} />
        </mesh>
      </group>
    </Float>
  );
}

/* ── 5. Procedural 3D Cold Drink ── */
function BgColdDrink({ position, scale = 0.48 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.26;
  });
  return (
    <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.72}>
      <group ref={ref} position={position} scale={scale} rotation={[-0.1, 0, -0.16]}>
        <mesh>
          <cylinderGeometry args={[0.5, 0.36, 1.28, 22]} />
          <meshStandardMaterial
            color="#29B6DB"
            transparent
            opacity={0.72}
            roughness={0.14}
            metalness={0.25}
            emissive="#35D8FF"
            emissiveIntensity={0.26}
          />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <sphereGeometry args={[0.5, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#CBD5E1" transparent opacity={0.36} roughness={0.08} />
        </mesh>
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.95, 10]} />
          <meshStandardMaterial color="#FF7138" emissive="#FF7138" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </Float>
  );
}

/* ── 6. Procedural 3D Grilled Club Sandwich ── */
function BgSandwich({ position, scale = 0.52 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.85, -0.62);
    s.lineTo(0.85, -0.62);
    s.lineTo(-0.85, 0.78);
    s.closePath();
    return s;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.19;
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.1;
  });

  return (
    <Float speed={1.15} rotationIntensity={0.22} floatIntensity={0.6}>
      <group ref={ref} position={position} scale={scale} rotation={[0.4, 0.5, -0.25]}>
        {/* Bottom toast */}
        <mesh position={[0, 0, -0.24]}>
          <extrudeGeometry args={[tri, { depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }]} />
          <meshStandardMaterial color="#C68642" roughness={0.72} />
        </mesh>
        {/* Lettuce */}
        <mesh position={[0, 0, -0.07]}>
          <extrudeGeometry args={[tri, { depth: 0.07, bevelEnabled: false }]} />
          <meshStandardMaterial color="#2EA46E" roughness={0.6} />
        </mesh>
        {/* Cheese */}
        <mesh position={[0, 0, 0.02]}>
          <extrudeGeometry args={[tri, { depth: 0.06, bevelEnabled: false }]} />
          <meshStandardMaterial color="#F5B82E" roughness={0.45} emissive="#FF7138" emissiveIntensity={0.1} />
        </mesh>
        {/* Tomato */}
        <mesh position={[0, 0, 0.1]}>
          <extrudeGeometry args={[tri, { depth: 0.06, bevelEnabled: false }]} />
          <meshStandardMaterial color="#C83E37" roughness={0.4} />
        </mesh>
        {/* Top toast */}
        <mesh position={[0, 0, 0.18]}>
          <extrudeGeometry args={[tri, { depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }]} />
          <meshStandardMaterial color="#D49552" roughness={0.65} />
        </mesh>
      </group>
    </Float>
  );
}

/* ── Instanced Micro Ingredients & Crumb Particles (1 Draw Call!) ── */
function FloatingIngredients({ count }: { count: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
        y: (Math.sin(i * 78.233) * 19283.1234) % 1,
        z: (Math.sin(i * 45.164) * 31987.6543) % 1,
        speed: 0.25 + (i % 7) * 0.06,
        scale: 0.045 + (i % 5) * 0.015,
      })),
    [count]
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const px = s.x * 16;
      const py = s.y * 9 + Math.sin(t * s.speed + i) * 0.35;
      const pz = -2.5 - Math.abs(s.z) * 5;
      dummy.position.set(px, py, pz);
      dummy.rotation.set(t * s.speed, t * s.speed * 0.7, i);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="#FF7138"
        emissive="#FF7138"
        emissiveIntensity={0.45}
        roughness={0.35}
        transparent
        opacity={0.55}
      />
    </instancedMesh>
  );
}

/* ── Main Cinematic Food Universe Rig ── */
function FoodUniverseRig({ isMobile }: { isMobile: boolean }) {
  const rigRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);
  const scrollRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      scrollRef.current = window.scrollY || 0;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (ring1Ref.current) ring1Ref.current.rotation.z += dt * 0.06;
    if (ring2Ref.current) ring2Ref.current.rotation.y -= dt * 0.05;

    if (rigRef.current) {
      const scrollParallax = Math.min(scrollRef.current * 0.0012, 1.8);
      const tx = isMobile ? 0 : state.pointer.y * 0.12;
      const ty = isMobile ? 0 : state.pointer.x * 0.18;
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, tx, 0.04);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, ty, 0.04);
      rigRef.current.position.y = THREE.MathUtils.lerp(
        rigRef.current.position.y,
        scrollParallax,
        0.06
      );
    }

    if (cursorLightRef.current && !isMobile) {
      cursorLightRef.current.position.x = THREE.MathUtils.lerp(
        cursorLightRef.current.position.x,
        state.pointer.x * 6,
        0.06
      );
      cursorLightRef.current.position.y = THREE.MathUtils.lerp(
        cursorLightRef.current.position.y,
        state.pointer.y * 4,
        0.06
      );
    }
  });

  return (
    <group ref={rigRef}>
      {/* Interactive cursor-tracking rim light */}
      {!isMobile && (
        <pointLight ref={cursorLightRef} position={[0, 0, 2.5]} intensity={1.1} color="#FF7138" distance={14} />
      )}

      {/* Atmospheric orbital rings matching locked theme */}
      <mesh ref={ring1Ref} position={[-1.4, 0.3, -4.8]} rotation={[0.65, 0.25, 0]}>
        <torusGeometry args={[5.2, 0.02, 10, 96]} />
        <meshBasicMaterial color="#FF7138" transparent opacity={0.22} />
      </mesh>
      <mesh ref={ring2Ref} position={[1.8, -0.5, -5.6]} rotation={[1.05, -0.35, 0.2]}>
        <torusGeometry args={[6.1, 0.018, 10, 96]} />
        <meshBasicMaterial color="#9166FF" transparent opacity={0.18} />
      </mesh>

      {/* Edge-framed 3D Food Universe (center kept completely clean for hero text!) */}
      {isMobile ? (
        <>
          <BgBurger position={[-2.4, 2.4, -3.5]} scale={0.36} />
          <BgPizza position={[2.4, 2.0, -3.8]} scale={0.36} />
          <BgColdDrink position={[2.1, -2.5, -3.4]} scale={0.34} />
        </>
      ) : (
        <>
          <BgBurger position={[-6.4, 2.1, -3.4]} scale={0.58} />
          <BgSandwich position={[-6.8, -0.2, -4.2]} scale={0.5} />
          <BgCoffee position={[-5.4, -2.4, -2.8]} scale={0.5} />

          <BgPizza position={[6.5, 2.1, -3.6]} scale={0.58} />
          <BgFries position={[6.9, -0.1, -3.9]} scale={0.48} />
          <BgColdDrink position={[5.6, -2.4, -2.9]} scale={0.48} />
        </>
      )}

      {/* 1-Draw-Call Instanced Micro Ingredients */}
      <FloatingIngredients count={isMobile ? 14 : 44} />

      {/* Subtle Atmospheric Dust */}
      <Sparkles
        count={isMobile ? 16 : 36}
        scale={[18, 10, 8]}
        size={1.6}
        speed={0.2}
        color="#FF7138"
        opacity={0.32}
      />
      <Sparkles
        count={isMobile ? 12 : 28}
        scale={[18, 10, 8]}
        size={1.3}
        speed={0.16}
        color="#35D8FF"
        opacity={0.26}
      />
    </group>
  );
}

const StaticFallback = () => (
  <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
    <div className="absolute -top-32 left-[8%] w-[460px] h-[460px] rounded-full bg-[#FF7138]/[0.06] blur-[140px]" />
    <div className="absolute bottom-[12%] right-[8%] w-[480px] h-[480px] rounded-full bg-[#9166FF]/[0.06] blur-[140px]" />
  </div>
);

export const Ambient3DBackground: React.FC<Ambient3DBackgroundProps> = ({ isMobile = false }) => {
  const [enabled, setEnabled] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !isWebGLAvailable()) {
      setEnabled(false);
    }
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  if (!enabled) return <StaticFallback />;

  return (
    <WebGLErrorBoundary fallback={<StaticFallback />}>
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-75"
        aria-hidden="true"
      >
        <Canvas
          frameloop={pageVisible ? 'always' : 'demand'}
          camera={{ position: [0, 0, 8.6], fov: 46 }}
          dpr={isMobile ? [1, 1] : [1, 1.5]}
          gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
        >
          <fog attach="fog" args={['#08090F', 9, 22]} />
          <ambientLight intensity={0.4} />
          <directionalLight position={[4, 7, 6]} intensity={0.95} color="#fff7ed" />
          <pointLight position={[-7, 3, 3]} intensity={1.3} color="#FF7138" distance={22} />
          <pointLight position={[7, -2, 3]} intensity={1.2} color="#9166FF" distance={22} />
          <pointLight position={[0, -4, 4]} intensity={0.9} color="#35D8FF" distance={16} />
          <FoodUniverseRig isMobile={isMobile} />
        </Canvas>
        {/* Subtle center dark radial vignette keeps hero text razor-sharp */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(8,9,15,0.58) 0%, rgba(8,9,15,0.18) 58%, rgba(8,9,15,0.45) 100%)',
          }}
        />
      </div>
    </WebGLErrorBoundary>
  );
};

