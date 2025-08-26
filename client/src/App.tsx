import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState, useRef } from "react";
import { KeyboardControls, useKeyboardControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import "@fontsource/inter";
import "./index.css";

// Control keys
enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
  dive = 'dive',
  flare = 'flare',
}

const controlsMap = [
  { name: Controls.forward, keys: ['KeyW', 'ArrowUp'] },
  { name: Controls.backward, keys: ['KeyS', 'ArrowDown'] },
  { name: Controls.left, keys: ['KeyA', 'ArrowLeft'] },
  { name: Controls.right, keys: ['KeyD', 'ArrowRight'] },
  { name: Controls.dive, keys: ['KeyQ'] },
  { name: Controls.flare, keys: ['KeyE'] },
];

// Simple game state
let playerPos = { x: 0, y: 100, z: 150 };
let playerVel = { x: 0, y: 0, z: 0 };
let gamePhase = 'menu'; // 'menu', 'flying', 'ended'
let flightTime = 0;
let score = 0;

// Wingsuit Player
function Player() {
  const meshRef = useRef<any>(null);
  const { camera } = useThree();
  const [, getKeys] = useKeyboardControls<Controls>();

  useFrame((state, delta) => {
    if (!meshRef.current || gamePhase !== 'flying') return;

    const keys = getKeys();
    
    // Simple physics
    playerVel.y += -9.8 * delta; // gravity
    
    // Controls
    if (keys.forward) {
      playerVel.z -= 15 * delta;
      playerVel.y -= 5 * delta;
    }
    if (keys.backward) {
      playerVel.z += 8 * delta;
      playerVel.y += 8 * delta;
    }
    if (keys.left) playerVel.x -= 15 * delta;
    if (keys.right) playerVel.x += 15 * delta;
    if (keys.dive) playerVel.y -= 12 * delta;
    if (keys.flare) {
      playerVel.y += 10 * delta;
      playerVel.x *= 0.98;
      playerVel.z *= 0.98;
    }
    
    // Update position
    playerPos.x += playerVel.x * delta;
    playerPos.y += playerVel.y * delta;
    playerPos.z += playerVel.z * delta;
    
    meshRef.current.position.set(playerPos.x, playerPos.y, playerPos.z);
    
    // Camera follow
    camera.position.set(playerPos.x, playerPos.y + 20, playerPos.z + 50);
    camera.lookAt(playerPos.x, playerPos.y, playerPos.z);
    
    // Update time
    flightTime += delta;
    
    // Landing check
    if (playerPos.y <= 10) {
      const targetDist = Math.sqrt((playerPos.x - 400) ** 2 + (playerPos.z + 200) ** 2);
      score = Math.max(0, 1000 - targetDist * 10);
      gamePhase = 'ended';
    }
  });

  return (
    <group ref={meshRef}>
      <mesh castShadow>
        <boxGeometry args={[2, 0.5, 4]} />
        <meshLambertMaterial color="#4CAF50" />
      </mesh>
      <mesh position={[-3, 0, 0]}>
        <boxGeometry args={[4, 0.1, 2]} />
        <meshLambertMaterial color="#4CAF50" opacity={0.7} transparent />
      </mesh>
      <mesh position={[3, 0, 0]}>
        <boxGeometry args={[4, 0.1, 2]} />
        <meshLambertMaterial color="#4CAF50" opacity={0.7} transparent />
      </mesh>
    </group>
  );
}

// Scene with terrain and target
function Scene() {
  const targetRef = useRef<any>(null);
  
  useFrame((state) => {
    if (targetRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      targetRef.current.scale.setScalar(scale);
    }
  });

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[2000, 2000]} />
        <meshLambertMaterial color="#4A5D23" />
      </mesh>
      
      {/* Mountains */}
      <mesh position={[200, 75, 200]} castShadow>
        <boxGeometry args={[400, 150, 400]} />
        <meshLambertMaterial color="#8B7355" />
      </mesh>
      
      <mesh position={[-300, 60, -100]} castShadow>
        <boxGeometry args={[300, 120, 300]} />
        <meshLambertMaterial color="#A0522D" />
      </mesh>
      
      {/* Launch platform */}
      <mesh position={[0, 150, 200]} castShadow receiveShadow>
        <boxGeometry args={[20, 2, 20]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      
      {/* Landing target */}
      <group ref={targetRef} position={[400, 5, -200]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
          <ringGeometry args={[20, 25, 32]} />
          <meshLambertMaterial color="#FF0000" transparent opacity={0.7} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
          <ringGeometry args={[10, 15, 32]} />
          <meshLambertMaterial color="#FF6666" transparent opacity={0.8} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
          <circleGeometry args={[5, 32]} />
          <meshLambertMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 10, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 20]} />
          <meshLambertMaterial color="#FF0000" />
        </mesh>
      </group>

      {/* Player */}
      {gamePhase === 'flying' && <Player />}
    </>
  );
}

function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const [, forceUpdate] = useState({});

  useEffect(() => {
    setShowCanvas(true);
    const interval = setInterval(() => forceUpdate({}), 100);
    return () => clearInterval(interval);
  }, []);

  const startFlight = () => {
    gamePhase = 'flying';
    playerPos = { x: 0, y: 150, z: 200 };
    playerVel = { x: 0, y: -2, z: -10 };
    flightTime = 0;
    score = 0;
  };

  const resetGame = () => {
    gamePhase = 'menu';
    playerPos = { x: 0, y: 100, z: 150 };
    playerVel = { x: 0, y: 0, z: 0 };
    flightTime = 0;
    score = 0;
  };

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
            camera={{ position: [0, 100, 200], fov: 75, near: 0.1, far: 10000 }}
          >
            <color attach="background" args={["#87CEEB"]} />
            <Suspense fallback={null}>
              <Scene />
            </Suspense>
          </Canvas>
        </KeyboardControls>
      )}
      
      {/* UI */}
      <div className="fixed inset-0 pointer-events-none z-40">
        {/* Flight instruments */}
        {gamePhase === 'flying' && (
          <div className="absolute top-4 left-4 pointer-events-auto">
            <div className="bg-black bg-opacity-80 text-white p-4 rounded-lg font-mono text-sm space-y-2">
              <h3 className="text-lg font-bold text-center mb-3">Flight Data</h3>
              <div className="flex justify-between">
                <span>Altitude:</span>
                <span className="text-green-400">{Math.max(0, Math.round(playerPos.y))}m</span>
              </div>
              <div className="flex justify-between">
                <span>Speed:</span>
                <span className="text-blue-400">
                  {Math.sqrt(playerVel.x ** 2 + playerVel.y ** 2 + playerVel.z ** 2).toFixed(1)} m/s
                </span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span className="text-purple-400">{flightTime.toFixed(1)}s</span>
              </div>
            </div>
          </div>
        )}

        {/* Score */}
        <div className="absolute top-4 right-4 pointer-events-auto">
          <div className="bg-black bg-opacity-80 text-white p-4 rounded-lg">
            <div className="text-lg font-bold mb-2">Wingsuit Simulator</div>
            {gamePhase === 'ended' && (
              <div className="space-y-1 text-sm">
                <div className="text-green-400">Score: {Math.round(score)}</div>
                <div>Time: {flightTime.toFixed(1)}s</div>
              </div>
            )}
          </div>
        </div>

        {/* Center UI */}
        <div className="absolute inset-0 flex items-center justify-center">
          {gamePhase === 'menu' && (
            <div className="bg-black bg-opacity-90 text-white p-8 rounded-lg text-center">
              <h1 className="text-4xl font-bold mb-4">🪂 Wingsuit Flying</h1>
              <p className="text-lg mb-6">Realistic 3D wingsuit flight simulation</p>
              <button
                onClick={startFlight}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold pointer-events-auto"
              >
                Start Flight
              </button>
              <div className="mt-4 text-sm text-gray-300">
                <p>WASD: Movement • Q: Dive • E: Flare</p>
                <p>Land on the red target for maximum score!</p>
              </div>
            </div>
          )}

          {gamePhase === 'ended' && (
            <div className="bg-black bg-opacity-90 text-white p-6 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">🎯 Flight Complete!</h2>
              <div className="space-y-2 mb-4">
                <p className="text-xl text-green-400">Score: {Math.round(score)}</p>
                <p>Flight Time: {flightTime.toFixed(1)}s</p>
                <p className="text-sm text-gray-300">
                  {score > 800 ? "Excellent landing!" : score > 500 ? "Good landing!" : "Try to get closer to the target!"}
                </p>
              </div>
              <button
                onClick={resetGame}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
              >
                Fly Again
              </button>
            </div>
          )}
        </div>

        {/* Landing hint */}
        {gamePhase === 'flying' && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
            <div className="bg-black bg-opacity-80 text-white px-4 py-2 rounded-lg text-center">
              <div className="text-sm">🎯 Target: Red circles ahead</div>
              <div className="text-xs text-green-400">Use WASD + Q/E to control your flight</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;