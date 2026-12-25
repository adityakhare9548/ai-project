import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Order, PickupCounter } from '../../types';
import { WebGLErrorBoundary, isWebGLAvailable } from './WebGLFallback';

interface CounterNodeProps {
  counter: PickupCounter;
  position: [number, number, number];
  queueCount: number;
  isPickupTarget: boolean;
  highlightToken?: string;
}

function getLoadInfo(queueCount: number, status: PickupCounter['status']) {
  if (status === 'Paused') return { label: 'Paused', color: '#64748B' };
  if (queueCount >= 3 || status === 'Busy') return { label: 'Busy', color: '#FF7138' };
  if (queueCount === 2) return { label: 'Moderate', color: '#F59E0B' };
  return { label: 'Less Busy', color: '#22C55E' };
}

function CounterNode({
  counter,
  position,
  queueCount,
  isPickupTarget,
  highlightToken,
}: CounterNodeProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const load = getLoadInfo(queueCount, counter.status);

  useFrame((state) => {
    if (ringRef.current) ringRef.current.rotation.z = state.clock.elapsedTime * 0.7;
    if (beaconRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.14;
      beaconRef.current.scale.set(s, 1, s);
    }
  });

  const capsules = Array.from({ length: Math.min(queueCount, 6) });

  return (
    <group position={position}>
      {/* Busy / Less Busy glowing floor pad */}
      <mesh position={[0, -0.46, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.45, 4.4]} />
        <meshStandardMaterial
          color={load.color}
          transparent
          opacity={isPickupTarget ? 0.24 : 0.11}
          emissive={load.color}
          emissiveIntensity={isPickupTarget ? 0.55 : 0.25}
        />
      </mesh>

      {/* Highlighted Pickup Location Beacon */}
      {isPickupTarget && (
        <mesh ref={beaconRef} position={[0, 1.5, -0.35]}>
          <cylinderGeometry args={[0.1, 0.55, 3.6, 20, 1, true]} />
          <meshBasicMaterial color="#35D8FF" transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Counter Base Platform */}
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[2.15, 0.28, 1.45]} />
        <meshStandardMaterial color="#141826" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Counter Kiosk */}
      <mesh position={[0, 0.35, -0.35]}>
        <boxGeometry args={[1.95, 1.15, 0.62]} />
        <meshStandardMaterial
          color="#1B2034"
          metalness={0.4}
          roughness={0.28}
          emissive={isPickupTarget ? '#35D8FF' : counter.color}
          emissiveIntensity={isPickupTarget ? 0.32 : 0.18}
        />
      </mesh>

      {/* Overhead load status bar */}
      <mesh position={[0, 1.05, -0.35]}>
        <boxGeometry args={[1.98, 0.14, 0.66]} />
        <meshStandardMaterial color={load.color} emissive={load.color} emissiveIntensity={0.95} />
      </mesh>

      {/* Floating Token Ring */}
      <mesh ref={ringRef} position={[0, 1.65, -0.35]}>
        <torusGeometry args={[0.32, 0.045, 12, 32]} />
        <meshStandardMaterial
          color={isPickupTarget ? '#35D8FF' : counter.color}
          emissive={isPickupTarget ? '#35D8FF' : counter.color}
          emissiveIntensity={0.85}
        />
      </mesh>

      {/* Live HTML Floating Counter Badge */}
      <Html position={[0, 2.35, -0.35]} center distanceFactor={11} pointerEvents="none">
        <div
          className={`px-2.5 py-1.5 rounded-lg border backdrop-blur-md text-center whitespace-nowrap shadow-xl ${
            isPickupTarget
              ? 'bg-[#081520]/90 border-[#35D8FF]/70'
              : 'bg-[#0B0D16]/85 border-white/15'
          }`}
        >
          <div className="text-[10px] font-bold text-white flex items-center justify-center gap-1.5">
            <span>{counter.shortCode}</span>
            <span
              className="px-1.5 py-0.2 rounded text-[8px] font-semibold"
              style={{ background: `${load.color}28`, color: load.color }}
            >
              {load.label}
            </span>
          </div>
          <div className="text-[9px] text-slate-300 mt-0.5">
            {queueCount} in queue • {counter.currentServingToken || 'IDLE'}
          </div>
          {isPickupTarget && highlightToken && (
            <div className="text-[9px] font-bold text-[#35D8FF] mt-0.5">
              YOUR PICKUP • {highlightToken}
            </div>
          )}
        </div>
      </Html>

      {/* Queue Capsules representing waiting students */}
      {capsules.map((_, idx) => {
        const isHighlighted = Boolean(isPickupTarget && idx === 0);
        return (
          <Float key={idx} speed={2 + idx * 0.15} floatIntensity={0.22} rotationIntensity={0}>
            <group position={[0, 0.18, 0.85 + idx * 0.72]}>
              <mesh>
                <capsuleGeometry args={[0.18, 0.42, 8, 16]} />
                <meshStandardMaterial
                  color={isHighlighted ? '#35D8FF' : load.color}
                  emissive={isHighlighted ? '#35D8FF' : load.color}
                  emissiveIntensity={isHighlighted ? 0.9 : 0.3}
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

function CanteenTables() {
  const positions: [number, number, number][] = [
    [-4.8, -0.35, 3.2],
    [4.8, -0.35, 3.2],
  ];
  return (
    <group>
      {positions.map((pos, i) => (
        <group key={i} position={pos}>
          {/* Table top */}
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[1.6, 0.08, 1.0]} />
            <meshStandardMaterial color="#1E2336" roughness={0.4} metalness={0.3} />
          </mesh>
          {/* Pedestal */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.12, 0.16, 0.5, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Benches */}
          <mesh position={[0, 0.1, 0.78]}>
            <boxGeometry args={[1.4, 0.08, 0.32]} />
            <meshStandardMaterial color="#171B2A" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.1, -0.78]}>
            <boxGeometry args={[1.4, 0.08, 0.32]} />
            <meshStandardMaterial color="#171B2A" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface Queue3DSceneProps {
  counters: PickupCounter[];
  orders: Order[];
  activeOrderToken?: string;
  activeCounterId?: string;
}

export const Queue3DScene: React.FC<Queue3DSceneProps> = ({
  counters,
  orders,
  activeOrderToken,
  activeCounterId,
}) => {
  const [canRender, setCanRender] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !isWebGLAvailable()) setCanRender(false);
  }, []);

  const fallback = (
    <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center glass rounded-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 w-full max-w-lg">
        {counters.map((c) => {
          const count = orders.filter(
            (o) => o.counterId === c.id && o.status !== 'Completed' && o.status !== 'Rejected'
          ).length;
          const load = getLoadInfo(count, c.status);
          const isTarget = activeCounterId === c.id;
          return (
            <div
              key={c.id}
              className={`glass rounded-xl px-4 py-3 border ${
                isTarget ? 'border-[#35D8FF]/70 bg-[#35D8FF]/10' : 'border-white/10'
              }`}
            >
              <div className="text-[11px] text-slate-300 font-semibold">{c.shortCode}</div>
              <div className="font-display text-lg font-bold mt-0.5" style={{ color: load.color }}>
                {load.label}
              </div>
              <div className="text-[10px] text-slate-400">{count} in queue</div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-400">Live 2D counter queue map (WebGL fallback active)</p>
    </div>
  );

  if (!canRender) return fallback;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="h-full w-full rounded-2xl overflow-hidden bg-[#0A0C14]">
        <Canvas camera={{ position: [0, 5.2, 9.6], fov: 44 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[6, 10, 6]} intensity={1.15} />
          <pointLight position={[-5, 4, 2]} intensity={1.7} color="#FF7138" distance={18} />
          <pointLight position={[5, 4, 2]} intensity={1.6} color="#9166FF" distance={18} />
          <pointLight position={[0, 3, 6]} intensity={1.2} color="#35D8FF" distance={15} />

          {/* Floor & Cyber Grid */}
          <gridHelper args={[20, 20, '#35D8FF', '#1E293B']} position={[0, -0.5, 1.5]} />

          {/* Virtual Canteen Seating */}
          <CanteenTables />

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
                isPickupTarget={Boolean(activeCounterId && counter.id === activeCounterId)}
                highlightToken={activeOrderToken}
              />
            );
          })}

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2.25}
            minPolarAngle={Math.PI / 5.5}
            autoRotate
            autoRotateSpeed={0.45}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
