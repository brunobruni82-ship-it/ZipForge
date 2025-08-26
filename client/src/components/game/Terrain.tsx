import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export function Terrain() {
  const grassTexture = useTexture('/textures/grass.png');
  
  // Configure texture
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(50, 50);

  // Generate mountain terrain using noise
  const terrainGeometry = useMemo(() => {
    const width = 2000;
    const height = 2000;
    const widthSegments = 100;
    const heightSegments = 100;
    
    const geometry = new THREE.PlaneGeometry(width, height, widthSegments, heightSegments);
    
    // Generate mountain heights using simple noise function
    const vertices = geometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const z = vertices[i + 1];
      
      // Create multiple mountain peaks
      const distance1 = Math.sqrt((x - 200) ** 2 + (z - 200) ** 2);
      const distance2 = Math.sqrt((x + 300) ** 2 + (z - 100) ** 2);
      const distance3 = Math.sqrt((x - 100) ** 2 + (z + 400) ** 2);
      
      const height1 = Math.max(0, 150 - distance1 * 0.3);
      const height2 = Math.max(0, 120 - distance2 * 0.25);
      const height3 = Math.max(0, 100 - distance3 * 0.2);
      
      // Add some random variation
      const noise = (Math.sin(x * 0.01) + Math.cos(z * 0.01)) * 10;
      
      vertices[i + 2] = height1 + height2 + height3 + noise;
    }
    
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    
    return geometry;
  }, []);

  return (
    <group>
      {/* Main terrain */}
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0, 0]}
        receiveShadow
      >
        <primitive object={terrainGeometry} />
        <meshLambertMaterial map={grassTexture} />
      </mesh>
      
      {/* Launch platform */}
      <mesh position={[0, 150, 200]} castShadow receiveShadow>
        <boxGeometry args={[20, 2, 20]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      
      {/* Platform railing */}
      <mesh position={[0, 153, 190]} castShadow>
        <boxGeometry args={[22, 3, 1]} />
        <meshLambertMaterial color="#654321" />
      </mesh>
    </group>
  );
}
