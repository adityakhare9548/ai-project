import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Order, PickupCounter } from '../../types';
import { WebGLErrorBoundary, isWebGLAvailable } from './WebGLFallback';

interface CounterNodeProps {
  counter: PickupCounter;
  position: [number, number, number];
  queueCount: number;
  highlightToken?: string;
}

function CounterNode({ counter, position, queueCount, highlightToken }: CounterNodeProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const statusColor =
    counter.status === 'Active' ? '#22C55E' : counter.status === 'Busy' ? '#FF7138' : '#64748B';

  useFrame((state) => {
    if (!ringRef.current) return;
    ringRef.current.rotation.z = state.clock.elapsedTime * 0.7;
  });

  const capsules = Array.from({ length: Math.min(queueCount, 6) });

  return (
    <group position={position}>
      {/* Counter Base Platform */}
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[2.1, 0.28, 1.4]} />
        <meshStandardMaterial color="#141826" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* Glowing Booth Kiosk */}
      <mesh position={[0, 0.35, -0.35]}>
        <boxGeometry args={[1.9, 1.15, 0.6]} />
        <meshStandardMaterial
          color="#1B2034"
          metalness={0.4}
          roughness={0.28}
          emissive={counter.color}
          emissiveIntensity={0.22}
        />
      </mesh>
      {/* Overhead status bar */}
      <mesh position={[0, 1.05, -0.35]}>
        <boxGeometry args={[1.95, 0.14, 0.66]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={0.95}
        />
      </mesh>
      {/* Floating Token Ring */}
      <mesh ref={ringRef} position={[0, 1.65, -0.35]}>
        <torusGeometry args={[0.32, 0.045, 12, 32]} />
        <meshStandardMaterial
          color={counter.color}
          emissive={counter.color}
          emissiveIntensity={0.85}
        />
      </mesh>

      {/* Queue Capsules representing waiting students */}
      {capsules.map((_, idx) => {
        const isHighlighted = highlightToken && idx === 0;
        return (
          <Float key={idx} speed={2 + idx * 0.15} floatIntensity={0.25} rotationIntensity={0}>
            <group position={[0, 0.18, 0.85 + idx * 0.72]}>
              <mesh>
                <capsuleGeometry args={[0.18, 0.42, 8, 16]} />
                <meshStandardMaterial
                  color={isHighlighted ? '#35D8FF' : counter.color}
                  emissive={isHighlighted ? '#35D8FF' : counter.color}
                  emissiveIntensity={isHighlighted ? 0.85 : 0.35}
                  roughness={0.25}
                />
              </mesh>
              <mesh position={[0, 0.48, 0]}>
                <sphereGeometry args={[0.16, 16, 16]} />
                <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
              </mesh>
            </group>
          </Float>
        );
      })}
    </group>
  );
}

interface Queue3DSceneProps {
  counters: PickupCounter[];
  orders: Order[];
  activeOrderToken?: string;
}

export const Queue3DScene: React.FC<Queue3DSceneProps> = ({
  counters,
  orders,
  activeOrderToken,
}) => {
  const [canRender, setCanRender] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !isWebGLAvailable()) setCanRender(false);
  }, []);

  const fallback = (
    <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center glass rounded-2xl">
      <div className="flex gap-4 mb-4">
        {counters.map((c) => {
          const count = orders.filter(
            (o) => o.counterId === c.id && o.status !== 'Completed' && o.status !== 'Rejected'
          ).length;
          return (
            <div key={c.id} className="glass rounded-xl px-4 py-3 border border-white/10">
              <div className="text-xs text-slate-400">{c.shortCode}</div>
              <div className="font-display text-xl font-bold" style={{ color: c.color }}>
                {count} in line
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-400">Live 2D counter queue view (WebGL fallback active)</p>
    </div>
  );

  if (!canRender) return fallback;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="h-full w-full rounded-2xl overflow-hidden bg-[#0A0C14]">
        <Canvas camera={{ position: [0, 4.8, 8.8], fov: 42 }} dpr={[1, 1.6]}>
          <ambientLight intensity={0.48} />
          <directionalLight position={[6, 10, 6]} intensity={1.1} />
          <pointLight position={[-5, 4, 2]} intensity={1.8} color="#FF7138" distance={16} />
          <pointLight position={[5, 4, 2]} intensity={1.8} color="#9166FF" distance={16} />
          <pointLight position={[0, 3, 6]} intensity={1.2} color="#35D8FF" distance={14} />

          {/* Glowing cyber floor grid */}
          <gridHelper args={[18, 18, '#35D8FF', '#1E293B']} position={[0, -0.5, 1.5]} />

          {counters.map((counter, idx) => {
            const x = (idx - (counters.length - 1) / 2) * 3.1;
            const queueCount = orders.filter(
              (o) =>
                o.counterId === counter.id &&
                o.status !== 'Completed' &&
                o.status !== 'Rejected'
            ).length;
            return (
              <CounterNode
                key={counter.id}
                counter={counter}
                position={[x, 0, 0]}
                queueCount={queueCount}
                highlightToken={activeOrderToken}
              />
            );
          })}

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 5}
            autoRotate
            autoRotateSpeed={0.55}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
