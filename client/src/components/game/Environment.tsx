import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Environment() {
  const cloudsRef = useRef<THREE.Group>(null);
  
  // Generate cloud positions
  const cloudPositions = [
    [200, 80, 100],
    [-150, 90, -200],
    [400, 70, 300],
    [-300, 85, 150],
    [100, 95, -400],
    [-200, 75, -100]
  ];

  useFrame((state) => {
    if (cloudsRef.current) {
      // Slowly drift clouds
      cloudsRef.current.children.forEach((cloud, index) => {
        cloud.position.x += Math.sin(state.clock.elapsedTime * 0.1 + index) * 0.02;
        cloud.position.z += Math.cos(state.clock.elapsedTime * 0.08 + index) * 0.01;
      });
    }
  });

  return (
    <group>
      {/* Sky dome effect with fog */}
      <fog attach="fog" args={['#87CEEB', 100, 2000]} />
      
      {/* Clouds */}
      <group ref={cloudsRef}>
        {cloudPositions.map((position, index) => (
          <group key={index} position={position as [number, number, number]}>
            {/* Multiple spheres to create cloud effect */}
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[15, 8, 8]} />
              <meshLambertMaterial color="#FFFFFF" transparent opacity={0.8} />
            </mesh>
            <mesh position={[10, 5, 5]}>
              <sphereGeometry args={[12, 8, 8]} />
              <meshLambertMaterial color="#FFFFFF" transparent opacity={0.7} />
            </mesh>
            <mesh position={[-8, 3, -3]}>
              <sphereGeometry args={[10, 8, 8]} />
              <meshLambertMaterial color="#FFFFFF" transparent opacity={0.75} />
            </mesh>
            <mesh position={[5, -2, 8]}>
              <sphereGeometry args={[11, 8, 8]} />
              <meshLambertMaterial color="#FFFFFF" transparent opacity={0.6} />
            </mesh>
          </group>
        ))}
      </group>
      
      {/* Distant mountains */}
      <group position={[0, 0, -1500]}>
        <mesh>
          <coneGeometry args={[200, 400, 8]} />
          <meshLambertMaterial color="#666666" />
        </mesh>
        <mesh position={[300, 0, 100]}>
          <coneGeometry args={[150, 350, 8]} />
          <meshLambertMaterial color="#777777" />
        </mesh>
        <mesh position={[-250, 0, -50]}>
          <coneGeometry args={[180, 380, 8]} />
          <meshLambertMaterial color="#555555" />
        </mesh>
      </group>
      
      {/* Sun */}
      <mesh position={[800, 600, -800]}>
        <sphereGeometry args={[50, 16, 16]} />
        <meshBasicMaterial color="#FFD700" />
      </mesh>
    </group>
  );
}
