import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function LandingTarget() {
  const targetRef = useRef<THREE.Group>(null);
  
  // Target position in the valley
  const targetPosition = [500, 5, -200];
  
  useFrame((state) => {
    if (targetRef.current) {
      // Gentle pulsing animation
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      targetRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group ref={targetRef} position={targetPosition as [number, number, number]}>
      {/* Main target circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <circleGeometry args={[25, 32]} />
        <meshLambertMaterial color="#FF0000" transparent opacity={0.7} />
      </mesh>
      
      {/* Inner circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
        <circleGeometry args={[15, 32]} />
        <meshLambertMaterial color="#FF6666" transparent opacity={0.8} />
      </mesh>
      
      {/* Center dot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
        <circleGeometry args={[5, 32]} />
        <meshLambertMaterial color="#FFFFFF" />
      </mesh>
      
      {/* Target marker post */}
      <mesh position={[0, 10, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 20]} />
        <meshLambertMaterial color="#FF0000" />
      </mesh>
      
      {/* Target flag */}
      <mesh position={[5, 15, 0]}>
        <planeGeometry args={[8, 5]} />
        <meshLambertMaterial color="#FF0000" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
