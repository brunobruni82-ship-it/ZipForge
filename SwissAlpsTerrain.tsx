import React, { useRef, useEffect, useState } from 'react';
import { useThree, useLoader } from '@react-three/fiber';
import { GeoTIFF, fromUrl, fromArrayBuffer, fromBlob } from 'geotiff';
import * as THREE from 'three';

interface SwissAlpsTerrainProps {
  url: string;
}

const SwissAlpsTerrain: React.FC<SwissAlpsTerrainProps> = ({ url }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    const loadTerrain = async () => {
      try {
        const tiff = await fromUrl(url);
        const image = await tiff.getImage();
        const rasters = await image.readRasters();
        const [width, height] = image.getResolution();
        const data = rasters[0];

        const newGeometry = new THREE.PlaneBufferGeometry(width, height, width - 1, height - 1);
        newGeometry.rotateX(-Math.PI / 2);

        const vertices = newGeometry.attributes.position.array as number[];

        for (let i = 0; i < data.length; i++) {
          vertices[i * 3 + 1] = data[i] * 0.1; // Scale height for visualization
        }

        newGeometry.attributes.position.needsUpdate = true;
        newGeometry.computeVertexNormals();

        setGeometry(newGeometry);
      } catch (error) {
        console.error('Error loading GeoTIFF:', error);
      }
    };

    loadTerrain();
  }, [url]);

  if (!geometry) {
    return null; // Or a loading indicator
  }

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial color="#8B4513" /> {/* Brown for terrain */}
    </mesh>
  );
};

export default SwissAlpsTerrain;

