import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import "./index.css";

// Simple 3D Scene Component
function SimpleScene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      
      {/* Simple cube */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="orange" />
      </mesh>
      
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="green" />
      </mesh>
    </>
  );
}

// Define control keys
export enum Controls {
  forward = 'forward',
  backward = 'backward', 
  left = 'left',
  right = 'right',
}

const controlsMap = [
  { name: Controls.forward, keys: ['KeyW', 'ArrowUp'] },
  { name: Controls.backward, keys: ['KeyS', 'ArrowDown'] },
  { name: Controls.left, keys: ['KeyA', 'ArrowLeft'] },
  { name: Controls.right, keys: ['KeyD', 'ArrowRight'] },
];

function App() {
  const [showCanvas, setShowCanvas] = useState(false);

  useEffect(() => {
    setShowCanvas(true);
  }, []);

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      position: 'relative', 
      overflow: 'hidden',
      background: 'linear-gradient(to bottom, #87CEEB 0%, #98D8E8 50%, #B0E0E6 100%)'
    }}>
      {showCanvas && (
        <KeyboardControls map={controlsMap}>
          <Canvas
            shadows
            camera={{
              position: [0, 3, 5],
              fov: 75,
              near: 0.1,
              far: 1000
            }}
          >
            <color attach="background" args={["#87CEEB"]} />
            
            <Suspense fallback={null}>
              <SimpleScene />
            </Suspense>
          </Canvas>
        </KeyboardControls>
      )}
      
      {/* UI Overlay */}
      <div className="fixed inset-0 pointer-events-none z-40">
        <div className="absolute top-4 left-4 pointer-events-auto">
          <div className="bg-black bg-opacity-80 text-white p-4 rounded-lg">
            <h1 className="text-2xl font-bold mb-2">3D Test Scene</h1>
            <p>This is a basic 3D scene to test THREE.js integration</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;