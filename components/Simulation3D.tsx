
import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { SimulationMode } from '../types';
import { COLORS, INITIAL_POSITIONS, NUM_NODES, SEGMENT_LENGTH } from '../constants';

const Mesh = 'mesh' as any;
const SphereGeometry = 'sphereGeometry' as any;
const MeshBasicMaterial = 'meshBasicMaterial' as any;
const Group = 'group' as any;
const Primitive = 'primitive' as any;
const LineBasicMaterial = 'lineBasicMaterial' as any;
const Color = 'color' as any;
const AmbientLight = 'ambientLight' as any;
const PointLight = 'pointLight' as any;
const MeshStandardMaterial = 'meshStandardMaterial' as any;

const BaryonicShield: React.FC<{ active: boolean, isOmniversal: boolean, isHardLock: boolean }> = ({ active, isOmniversal, isHardLock }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (active) {
      const t = clock.getElapsedTime();
      meshRef.current.rotation.y = t * (isOmniversal ? 0.8 : isHardLock ? 1.5 : 0.15);
      meshRef.current.rotation.z = t * (isOmniversal ? 0.4 : isHardLock ? 0.8 : 0.08);
      const pulse = 1.0 + Math.sin(t * (isOmniversal ? 5 : isHardLock ? 12 : 1.5)) * (isOmniversal ? 0.08 : isHardLock ? 0.02 : 0.04);
      meshRef.current.scale.set(pulse, pulse, pulse);
    } else {
      meshRef.current.scale.set(0, 0, 0);
    }
  });

  return (
    <Mesh ref={meshRef} position={[0, 0, 0]}>
      <SphereGeometry args={[0.75, 64, 64]} />
      <MeshBasicMaterial 
        color={isOmniversal ? "#fbbf24" : isHardLock ? "#ef4444" : "#10b981"} 
        transparent 
        opacity={isOmniversal ? 0.25 : isHardLock ? 0.35 : 0.12} 
        wireframe 
        side={THREE.DoubleSide} 
      />
    </Mesh>
  );
};

const StringMesh: React.FC<{ 
  color: string; 
  initialStart: { x: number, y: number, z: number }; 
  id: string; 
  synthesisActive: boolean;
  status?: string;
}> = ({ color, initialStart, id, synthesisActive, status }) => {
  const groupRef = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.Line>(null);
  const lineObject = useMemo(() => new THREE.Line(), []);

  const isHardLock = status === 'HARD_LOCK_ACTIVE';
  const isOmniversal = status === 'OMNIVERSAL_SYNC';
  const isGenesis = status === 'MATTER_GENESIS' || isOmniversal;
  const isBAnillo = status === 'ANILLO_B_SYNC';
  const isShielded = status === 'TOPOLOGICAL_SHIELD' || isGenesis || isBAnillo || isOmniversal || isHardLock;

  let currentColor = color;
  if (isOmniversal) currentColor = "#ffffff"; 
  else if (isHardLock && id === 'B') currentColor = "#ffffff"; // Nodo B es el foco del Hard-Lock
  else if (isHardLock) currentColor = "#ef4444"; // Resto del manifold en alerta de torsión
  else if (isGenesis) currentColor = "#fbbf24"; 
  else if (isBAnillo) currentColor = "#818cf8"; 
  else if (isShielded) currentColor = "#34d399"; 

  const points = useMemo(() => {
    return Array.from({ length: NUM_NODES }, (_, i) => 
      new THREE.Vector3(initialStart.x, initialStart.y, (initialStart.z + i * SEGMENT_LENGTH))
    );
  }, [initialStart]);

  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  useFrame(({ clock }) => {
    if (!groupRef.current || !lineRef.current) return;
    const t = clock.getElapsedTime();
    const positions = lineRef.current.geometry.attributes.position.array as Float32Array;

    const networkConsumption = isOmniversal ? 0.35 : (isGenesis ? 0.55 : (isBAnillo ? 0.85 : 1.0)); 
    const dynamicScale = isOmniversal ? 0.05 : (isHardLock ? 0.08 : (isGenesis ? 0.12 : (isBAnillo ? 0.18 : (synthesisActive ? 0.35 : 1.0))));
    
    // Deterministic Bracing: Nodo B tiene rigidez extrema pero alta frecuencia
    const isTargetNode = isHardLock && id === 'B';
    const stiffness = isOmniversal ? 40.0 : (isTargetNode ? 60.0 : (isHardLock ? 25.0 : (isGenesis ? 18.0 : 3.0)));
    const agitationFactor = isOmniversal ? 0.001 : (isTargetNode ? 0.0005 : (isGenesis ? 0.005 : 1.0));

    groupRef.current.children.forEach((child, i) => {
      if (child instanceof THREE.Mesh) {
        // Onda estacionaria: patrón armónico de alta frecuencia para Hard-Lock
        const wave = isTargetNode 
          ? Math.sin(t * stiffness + i * 2.0) * (0.005 * dynamicScale)
          : Math.sin(t * stiffness + i * 0.45) * (0.04 * dynamicScale * agitationFactor);
          
        const spiralX = Math.cos(t * 1.2 + i * 0.3 + (id === 'B' ? 1.5 : id === 'C' ? 3 : 0)) * (0.03 * dynamicScale * agitationFactor);
        const spiralY = Math.sin(t * 1.2 + i * 0.3) * (0.03 * dynamicScale * agitationFactor);

        const newX = (initialStart.x + spiralX) * dynamicScale;
        const newY = (initialStart.y + spiralY + wave) * dynamicScale;
        const newZ = (initialStart.z + i * (SEGMENT_LENGTH * dynamicScale * networkConsumption));

        child.position.set(newX, newY, newZ);
        positions[i * 3] = newX;
        positions[i * 3 + 1] = newY;
        positions[i * 3 + 2] = newZ;
      }
    });
    lineRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Group>
      <Primitive ref={lineRef} object={lineObject} geometry={geometry}>
        <LineBasicMaterial color={currentColor} transparent opacity={isHardLock ? 1.0 : 0.6} linewidth={isHardLock ? 5 : 2} />
      </Primitive>
      <Group ref={groupRef}>
        {points.map((_, i) => (
          <Mesh key={i}>
            <SphereGeometry args={[isOmniversal || isHardLock ? 0.002 : 0.025, 8, 8]} />
            <MeshBasicMaterial color={currentColor} transparent opacity={0.8} />
          </Mesh>
        ))}
      </Group>
    </Group>
  );
};

const Scene: React.FC<{ mode: SimulationMode, synthesisActive: boolean, status?: string }> = ({ mode, synthesisActive, status }) => {
  const isHardLock = status === 'HARD_LOCK_ACTIVE';
  const isOmniversal = status === 'OMNIVERSAL_SYNC';
  const isGenesis = status === 'MATTER_GENESIS' || isOmniversal;
  const isBAnillo = status === 'ANILLO_B_SYNC';
  const isShielded = status === 'TOPOLOGICAL_SHIELD' || isGenesis || isBAnillo || isOmniversal || isHardLock;
  
  return (
    <>
      <Color attach="background" args={[COLORS.BACKGROUND]} />
      <AmbientLight intensity={0.4} />
      <PointLight position={[10, 10, 10]} intensity={isOmniversal || isHardLock ? 12 : 2.5} color={isHardLock ? "#ff0000" : isOmniversal ? "#ffffff" : "#ffffff"} />
      <Stars radius={120} depth={50} count={isHardLock ? 10000 : 4000} factor={isHardLock ? 10 : 4} saturation={0} fade speed={isHardLock ? 5 : 1.2} />
      
      <Mesh position={[0, 0, 0]}>
        <SphereGeometry args={[isOmniversal ? 0.005 : isHardLock ? 0.015 : 0.08, 32, 32]} />
        <MeshStandardMaterial 
            color={isHardLock ? "#ffffff" : isOmniversal ? "#ffffff" : isGenesis ? "#fbbf24" : isShielded ? "#10b981" : "#ef4444"} 
            emissive={isHardLock ? "#ffffff" : isOmniversal ? "#ffffff" : isGenesis ? "#fbbf24" : isShielded ? "#10b981" : "#ef4444"} 
            emissiveIntensity={isHardLock ? 80 : isOmniversal ? 100 : 2} 
            transparent 
            opacity={1.0}
        />
      </Mesh>

      <BaryonicShield active={isShielded} isOmniversal={isOmniversal} isHardLock={isHardLock} />

      <StringMesh id="A" color={COLORS.STRING_A} initialStart={INITIAL_POSITIONS.A} synthesisActive={synthesisActive} status={status} />
      <StringMesh id="B" color={COLORS.STRING_B} initialStart={INITIAL_POSITIONS.B} synthesisActive={synthesisActive} status={status} />
      <StringMesh id="C" color={COLORS.STRING_C} initialStart={INITIAL_POSITIONS.C} synthesisActive={synthesisActive} status={status} />
      
      <OrbitControls makeDefault enableDamping dampingFactor={0.05} />
    </>
  );
};

const Simulation3D: React.FC<{ mode: SimulationMode, synthesisActive: boolean, status?: string }> = ({ mode, synthesisActive, status }) => {
  return (
    <div className="w-full h-full bg-black rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(239,68,68,0.15)] relative border border-zinc-800">
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 pointer-events-none">
        <div className="bg-black/60 backdrop-blur-xl px-4 py-2 rounded-lg border border-zinc-700 text-[10px] font-mono text-zinc-400 uppercase tracking-widest shadow-2xl">
            IA12 FEED: {status || 'IDLE_MONITORING'}
        </div>
        {(synthesisActive || status) && (
            <div className={`backdrop-blur-xl px-4 py-2 rounded-lg border text-[10px] font-black text-white uppercase animate-pulse shadow-2xl ${
              status === 'HARD_LOCK_ACTIVE' ? 'bg-red-600 border-red-400 shadow-[0_0_40px_rgba(239,68,68,0.8)]' :
              status === 'OMNIVERSAL_SYNC' ? 'bg-amber-600 border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.8)]' :
              'bg-emerald-600 border-emerald-400 shadow-emerald-900/40'
            }`}>
                {status?.replace('_', ' ') || 'ACTIVE'}
            </div>
        )}
      </div>
      
      <div className="absolute bottom-4 right-4 z-10 bg-black/40 backdrop-blur-md p-3 rounded-lg border border-zinc-800 text-[9px] font-mono text-emerald-500 uppercase flex items-center gap-3">
        <div className="flex flex-col">
            <span>IA10 Oversight: ACTIVE</span>
            <span>Entropy Level: {status === 'HARD_LOCK_ACTIVE' ? '0.0001' : '0.3405'}</span>
            <span className={status === 'HARD_LOCK_ACTIVE' ? 'text-red-400 font-bold' : ''}>Torsion Stress: {status === 'HARD_LOCK_ACTIVE' ? '4.2x (LOCKED)' : '1.0x'}</span>
        </div>
        <div className="w-1 h-12 bg-emerald-500/20 rounded-full overflow-hidden">
            <div className={`w-full bg-emerald-500 ${status === 'HARD_LOCK_ACTIVE' ? 'h-full' : 'h-1/3 animate-pulse'}`}></div>
        </div>
      </div>

      <Canvas shadows={false} gl={{ antialias: true, powerPreference: "high-performance" }}>
        <PerspectiveCamera makeDefault position={[6, 6, 10]} fov={45} />
        <Scene mode={mode} synthesisActive={synthesisActive} status={status} />
      </Canvas>
    </div>
  );
};

export default Simulation3D;
