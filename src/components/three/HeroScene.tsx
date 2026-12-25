import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLErrorBoundary, isWebGLAvailable } from './WebGLFallback';

function Burger3D({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.45;
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.7) * 0.08;
  });

  return (
    <Float speed={2.2} rotationIntensity={0.4} floatIntensity={1.1}>
      <group ref={ref} position={position} scale={0.95}>
        {/* Bottom bun */}
        <mesh position={[0, -0.52, 0]}>
          <cylinderGeometry args={[1.05, 0.95, 0.34, 32]} />
          <meshStandardMaterial color="#D98A3C" roughness={0.62} metalness={0.05} />
        </mesh>
        {/* Patty */}
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[1.1, 1.08, 0.28, 32]} />
          <meshStandardMaterial color="#4A2511" roughness={0.85} />
        </mesh>
        {/* Cheese slice */}
        <mesh position={[0, -0.02, 0]} rotation={[0, 0.45, 0]}>
          <boxGeometry args={[1.65, 0.08, 1.65]} />
          <meshStandardMaterial color="#FFBA26" roughness={0.45} emissive="#FF7138" emissiveIntensity={0.12} />
        </mesh>
        {/* Lettuce ring */}
        <mesh position={[0, 0.12, 0]}>
          <torusGeometry args={[0.92, 0.16, 12, 28]} />
          <meshStandardMaterial color="#34D399" roughness={0.6} />
        </mesh>
        {/* Tomato slice */}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.98, 0.98, 0.12, 28]} />
          <meshStandardMaterial color="#EF4444" roughness={0.35} />
        </mesh>
        {/* Top bun dome */}
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[1.06, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#E6953E" roughness={0.5} metalness={0.08} />
        </mesh>
        {/* Sesame seeds */}
        {[
          [0.35, 1.25, 0.2],
          [-0.4, 1.2, 0.25],
          [0.1, 1.38, -0.35],
          [-0.2, 1.32, 0.45],
          [0.52, 1.08, -0.35],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1.2, 0.5, 0.7]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#FFF3D1" roughness={0.6} />
          </mesh>
        ))}
        {/* Glow ring halo */}
        <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.6, 0.025, 12, 64]} />
          <meshBasicMaterial color="#FF7138" transparent opacity={0.55} />
        </mesh>
      </group>
    </Float>
  );
}

function CoffeeCup3D({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = -state.clock.elapsedTime * 0.5;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.8) * 0.12;
  });

  return (
    <Float speed={2.6} rotationIntensity={0.35} floatIntensity={1.2}>
      <group ref={ref} position={position} scale={0.78} rotation={[0.15, 0, -0.22]}>
        {/* Cup body */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.62, 0.44, 1.45, 28]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.35} metalness={0.05} />
        </mesh>
        {/* Electric purple sleeve */}
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.58, 0.5, 0.65, 28]} />
          <meshStandardMaterial color="#9166FF" roughness={0.45} emissive="#9166FF" emissiveIntensity={0.22} />
        </mesh>
        {/* Lid */}
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[0.68, 0.66, 0.18, 28]} />
          <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.25} />
        </mesh>
        {/* Straw */}
        <mesh position={[0.12, 1.25, 0]} rotation={[0, 0, -0.14]}>
          <cylinderGeometry args={[0.055, 0.055, 1.15, 16]} />
          <meshStandardMaterial color="#35D8FF" emissive="#35D8FF" emissiveIntensity={0.45} />
        </mesh>
      </group>
    </Float>
  );
}

function PizzaSlice3D({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.1);
    s.lineTo(-0.85, -0.85);
    s.quadraticCurveTo(0, -1.15, 0.85, -0.85);
    s.closePath();
    return s;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.4;
    ref.current.rotation.z = 0.25 + Math.sin(state.clock.elapsedTime * 0.9) * 0.1;
  });

  return (
    <Float speed={2} rotationIntensity={0.45} floatIntensity={1.0}>
      <group ref={ref} position={position} scale={0.78} rotation={[0.55, -0.4, 0.2]}>
        {/* Cheese slice */}
        <mesh>
          <extrudeGeometry args={[shape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }]} />
          <meshStandardMaterial color="#FFC23C" roughness={0.42} emissive="#FF7138" emissiveIntensity={0.1} />
        </mesh>
        {/* Crust */}
        <mesh position={[0, -0.88, 0.07]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.16, 1.45, 8, 16]} />
          <meshStandardMaterial color="#C97C32" roughness={0.7} />
        </mesh>
        {/* Pepperoni / tikka toppings */}
        {[
          [0, 0.3, 0.19],
          [-0.28, -0.25, 0.19],
          [0.3, -0.28, 0.19],
          [0.05, -0.5, 0.19],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
            <meshStandardMaterial color="#DC2626" roughness={0.35} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function FriesBox3D({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.35;
  });

  return (
    <Float speed={2.4} rotationIntensity={0.3} floatIntensity={0.95}>
      <group ref={ref} position={position} scale={0.68} rotation={[0.18, 0.35, 0.18]}>
        {/* Red/Orange container */}
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[1.05, 1.15, 0.58]} />
          <meshStandardMaterial color="#FF7138" roughness={0.35} emissive="#FF7138" emissiveIntensity={0.18} />
        </mesh>
        {/* Fries */}
        {[-0.36, -0.18, 0, 0.18, 0.36].map((x, i) => (
          <mesh
            key={i}
            position={[x, 0.55 + (i % 2) * 0.14, (i % 2 === 0 ? 1 : -1) * 0.07]}
            rotation={[0.05 * (i - 2), 0, -0.06 * (i - 2)]}
          >
            <boxGeometry args={[0.14, 0.95, 0.14]} />
            <meshStandardMaterial color="#FFD166" roughness={0.5} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function ColdDrink3D({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.55;
  });

  return (
    <Float speed={2.1} rotationIntensity={0.4} floatIntensity={1.15}>
      <group ref={ref} position={position} scale={0.66} rotation={[-0.1, 0, 0.18]}>
        <mesh>
          <cylinderGeometry args={[0.52, 0.38, 1.35, 24]} />
          <meshStandardMaterial
            color="#35D8FF"
            transparent
            opacity={0.78}
            roughness={0.12}
            metalness={0.25}
            emissive="#35D8FF"
            emissiveIntensity={0.28}
          />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <sphereGeometry args={[0.52, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#E0F2FE" transparent opacity={0.45} roughness={0.05} />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.0, 12]} />
          <meshStandardMaterial color="#FF7138" emissive="#FF7138" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </Float>
  );
}

function SceneContent() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!groupRef.current) return;
    const tx = state.pointer.y * 0.18;
    const ty = state.pointer.x * 0.28;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, tx, 0.06);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, ty, 0.06);
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 8, 6]} intensity={1.35} color="#fff7ed" />
      <pointLight position={[-4, 2, 4]} intensity={2.2} color="#FF7138" distance={14} />
      <pointLight position={[4, 3, -2]} intensity={2.1} color="#9166FF" distance={14} />
      <pointLight position={[0, -3, 3]} intensity={1.6} color="#35D8FF" distance={12} />

      <Sparkles count={70} scale={11} size={2.2} speed={0.35} color="#9166FF" opacity={0.55} />
      <Sparkles count={45} scale={9} size={1.8} speed={0.45} color="#35D8FF" opacity={0.5} />

      <group ref={groupRef}>
        <Burger3D position={[0.2, 0.1, 0]} />
        <PizzaSlice3D position={[2.65, 1.25, -0.7]} />
        <CoffeeCup3D position={[-2.35, 1.0, -0.4]} />
        <FriesBox3D position={[2.45, -1.35, -0.2]} />
        <ColdDrink3D position={[-2.25, -1.25, 0.35]} />
      </group>
    </>
  );
}

const HeroFallback = () => (
  <div className="relative h-full w-full flex items-center justify-center overflow-hidden">
    <div className="absolute w-72 h-72 rounded-full bg-[#FF7138]/15 blur-3xl" />
    <div className="relative glass rounded-2xl p-8 text-center">
      <div className="font-display text-2xl font-bold text-white tracking-tight">CANTEEN QUEUE</div>
      <div className="text-xs text-slate-400 mt-1">Interactive 3D view available on WebGL devices</div>
    </div>
  </div>
);

export const HeroScene: React.FC = () => {
  const [canRender, setCanRender] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !isWebGLAvailable()) {
      setCanRender(false);
    }
  }, []);

  if (!canRender) return <HeroFallback />;

  return (
    <WebGLErrorBoundary fallback={<HeroFallback />}>
      <div className="h-full w-full">
        <Canvas camera={{ position: [0, 0.2, 7.2], fov: 44 }} dpr={[1, 1.5]}>
          <SceneContent />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
