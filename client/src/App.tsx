import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState, useRef } from "react";
import { KeyboardControls, useKeyboardControls, useTexture } from "@react-three/drei";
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

// Enhanced Wingsuit Player with realistic appearance
function Player() {
  const meshRef = useRef<any>(null);
  const { camera } = useThree();
  const [, getKeys] = useKeyboardControls<Controls>();

  useFrame((state, delta) => {
    if (!meshRef.current || gamePhase !== 'flying') return;

    const keys = getKeys();
    
    // Enhanced physics for more realistic flight
    const gravity = -9.8;
    const airResistance = 0.98;
    const liftFactor = 0.8;
    
    // Apply gravity
    playerVel.y += gravity * delta;
    
    // Air resistance
    playerVel.x *= airResistance;
    playerVel.z *= airResistance;
    
    // Enhanced controls with realistic wingsuit physics
    if (keys.forward) {
      playerVel.z -= 18 * delta;
      playerVel.y -= 6 * delta; // Diving forward
      // Generate lift when moving forward
      if (playerVel.z < -5) {
        playerVel.y += liftFactor * delta;
      }
    }
    if (keys.backward) {
      playerVel.z += 10 * delta;
      playerVel.y += 12 * delta; // Flaring up
    }
    if (keys.left) {
      playerVel.x -= 18 * delta;
      // Banking effect
      playerVel.z -= 3 * delta;
    }
    if (keys.right) {
      playerVel.x += 18 * delta;
      // Banking effect
      playerVel.z -= 3 * delta;
    }
    if (keys.dive) {
      playerVel.y -= 15 * delta;
      playerVel.z -= 8 * delta; // Speed up when diving
    }
    if (keys.flare) {
      playerVel.y += 15 * delta;
      playerVel.x *= 0.95; // Lose speed when flaring
      playerVel.z *= 0.95;
    }
    
    // Update position
    playerPos.x += playerVel.x * delta;
    playerPos.y += playerVel.y * delta;
    playerPos.z += playerVel.z * delta;
    
    meshRef.current.position.set(playerPos.x, playerPos.y, playerPos.z);
    
    // Realistic rotation based on velocity
    const speed = Math.sqrt(playerVel.x ** 2 + playerVel.z ** 2);
    if (speed > 0) {
      meshRef.current.rotation.y = Math.atan2(playerVel.x, -playerVel.z);
      meshRef.current.rotation.x = Math.atan2(playerVel.y, speed) * 0.3;
      meshRef.current.rotation.z = -playerVel.x * 0.05; // Banking
    }
    
    // Enhanced camera follow with smooth movement
    const idealCameraPos = {
      x: playerPos.x + Math.sin(state.clock.elapsedTime * 0.1) * 2,
      y: playerPos.y + 25 + Math.sin(state.clock.elapsedTime * 0.2) * 1,
      z: playerPos.z + 60
    };
    
    camera.position.lerp(idealCameraPos as any, 0.05);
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
      {/* Enhanced wingsuit body with metallic material */}
      <mesh castShadow>
        <boxGeometry args={[2.5, 0.8, 5]} />
        <meshStandardMaterial 
          color="#2E7D32" 
          metalness={0.3}
          roughness={0.7}
          emissive="#1B5E20"
          emissiveIntensity={0.1}
        />
      </mesh>
      
      {/* More realistic wing shape */}
      <mesh position={[-4, 0, -0.5]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[6, 0.15, 3]} />
        <meshStandardMaterial 
          color="#388E3C" 
          opacity={0.9} 
          transparent 
          metalness={0.4}
          roughness={0.6}
        />
      </mesh>
      <mesh position={[4, 0, -0.5]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[6, 0.15, 3]} />
        <meshStandardMaterial 
          color="#388E3C" 
          opacity={0.9} 
          transparent 
          metalness={0.4}
          roughness={0.6}
        />
      </mesh>
      
      {/* Leg wing */}
      <mesh position={[0, -0.5, 1]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[1.5, 0.1, 2]} />
        <meshStandardMaterial 
          color="#2E7D32" 
          opacity={0.8} 
          transparent 
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>
      
      {/* Helmet */}
      <mesh position={[0, 0.8, 1.5]}>
        <sphereGeometry args={[0.6, 16, 16]} />
        <meshStandardMaterial 
          color="#1A1A1A" 
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

// Enhanced Environment with clouds and atmospheric effects
function Environment() {
  const cloudsRef = useRef<any>(null);
  
  // Cloud positions for realistic sky
  const cloudPositions = [
    [200, 120, 100], [-150, 130, -200], [400, 110, 300],
    [-300, 125, 150], [100, 135, -400], [-200, 115, -100],
    [350, 140, -150], [-450, 120, 250], [150, 145, 500]
  ];

  useFrame((state) => {
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((cloud: any, index: number) => {
        cloud.position.x += Math.sin(state.clock.elapsedTime * 0.08 + index) * 0.03;
        cloud.position.z += Math.cos(state.clock.elapsedTime * 0.06 + index) * 0.02;
        cloud.rotation.y += 0.001;
      });
    }
  });

  return (
    <group>
      {/* Enhanced atmospheric fog */}
      <fog attach="fog" args={['#B8D4F0', 200, 2500]} />
      
      {/* Realistic cloud system */}
      <group ref={cloudsRef}>
        {cloudPositions.map((position, index) => (
          <group key={index} position={position as [number, number, number]}>
            {/* Multiple spheres for realistic cloud shapes */}
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[20, 12, 12]} />
              <meshLambertMaterial color="#FFFFFF" transparent opacity={0.85} />
            </mesh>
            <mesh position={[15, 8, 8]}>
              <sphereGeometry args={[16, 12, 12]} />
              <meshLambertMaterial color="#F8F8FF" transparent opacity={0.75} />
            </mesh>
            <mesh position={[-12, 5, -5]}>
              <sphereGeometry args={[14, 12, 12]} />
              <meshLambertMaterial color="#F0F8FF" transparent opacity={0.8} />
            </mesh>
            <mesh position={[8, -3, 12]}>
              <sphereGeometry args={[18, 12, 12]} />
              <meshLambertMaterial color="#FFFFFF" transparent opacity={0.7} />
            </mesh>
            <mesh position={[-5, 10, -8]}>
              <sphereGeometry args={[13, 12, 12]} />
              <meshLambertMaterial color="#F5F5F5" transparent opacity={0.65} />
            </mesh>
          </group>
        ))}
      </group>
      
      {/* Distant mountain ranges for depth */}
      <group position={[0, 0, -2000]}>
        <mesh>
          <coneGeometry args={[300, 600, 12]} />
          <meshLambertMaterial color="#4A5568" />
        </mesh>
        <mesh position={[500, 0, 200]}>
          <coneGeometry args={[250, 550, 12]} />
          <meshLambertMaterial color="#5A6A7A" />
        </mesh>
        <mesh position={[-400, 0, -100]}>
          <coneGeometry args={[280, 580, 12]} />
          <meshLambertMaterial color="#3A4A5A" />
        </mesh>
        <mesh position={[200, 0, -300]}>
          <coneGeometry args={[320, 620, 12]} />
          <meshLambertMaterial color="#2A3A4A" />
        </mesh>
      </group>
      
      {/* Enhanced sun with glow effect */}
      <mesh position={[1200, 800, -1200]}>
        <sphereGeometry args={[60, 24, 24]} />
        <meshBasicMaterial color="#FFD700" />
      </mesh>
      
      {/* Sun glow */}
      <mesh position={[1200, 800, -1200]}>
        <sphereGeometry args={[120, 24, 24]} />
        <meshBasicMaterial color="#FFEB3B" transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

// Enhanced terrain with textures and realistic geometry
function RealisticTerrain() {
  const grassTexture = useTexture('/textures/grass.png');
  const woodTexture = useTexture('/textures/wood.jpg');
  
  // Configure textures
  grassTexture.wrapS = grassTexture.wrapT = 1000;
  grassTexture.repeat.set(100, 100);
  woodTexture.wrapS = woodTexture.wrapT = 1000;
  woodTexture.repeat.set(5, 5);

  return (
    <group>
      {/* Main terrain with grass texture */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[3000, 3000]} />
        <meshStandardMaterial 
          map={grassTexture}
          normalScale={[0.5, 0.5]}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>
      
      {/* Realistic mountain peaks with enhanced materials */}
      <mesh position={[200, 75, 200]} castShadow>
        <coneGeometry args={[200, 150, 8]} />
        <meshStandardMaterial 
          color="#6B7280"
          roughness={0.95}
          metalness={0.1}
          normalScale={[2, 2]}
        />
      </mesh>
      
      <mesh position={[-300, 90, -100]} castShadow>
        <coneGeometry args={[180, 180, 8]} />
        <meshStandardMaterial 
          color="#8B7355"
          roughness={0.9}
          metalness={0.2}
        />
      </mesh>
      
      <mesh position={[100, 60, -400]} castShadow>
        <coneGeometry args={[150, 120, 8]} />
        <meshStandardMaterial 
          color="#A0522D"
          roughness={0.9}
          metalness={0.15}
        />
      </mesh>
      
      <mesh position={[-150, 80, 350]} castShadow>
        <coneGeometry args={[160, 160, 8]} />
        <meshStandardMaterial 
          color="#654321"
          roughness={0.95}
          metalness={0.1}
        />
      </mesh>
      
      {/* Enhanced launch platform with wood texture */}
      <mesh position={[0, 150, 200]} castShadow receiveShadow>
        <boxGeometry args={[25, 3, 25]} />
        <meshStandardMaterial 
          map={woodTexture}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>
      
      {/* Platform supports */}
      <mesh position={[-10, 145, 190]} castShadow>
        <cylinderGeometry args={[1, 1, 10]} />
        <meshStandardMaterial 
          map={woodTexture}
          roughness={0.9} 
          color="#654321"
        />
      </mesh>
      <mesh position={[10, 145, 190]} castShadow>
        <cylinderGeometry args={[1, 1, 10]} />
        <meshStandardMaterial 
          map={woodTexture}
          roughness={0.9} 
          color="#654321"
        />
      </mesh>
      <mesh position={[-10, 145, 210]} castShadow>
        <cylinderGeometry args={[1, 1, 10]} />
        <meshStandardMaterial 
          map={woodTexture}
          roughness={0.9} 
          color="#654321"
        />
      </mesh>
      <mesh position={[10, 145, 210]} castShadow>
        <cylinderGeometry args={[1, 1, 10]} />
        <meshStandardMaterial 
          map={woodTexture}
          roughness={0.9} 
          color="#654321"
        />
      </mesh>
      
      {/* Platform railing */}
      <mesh position={[0, 153, 187]} castShadow>
        <boxGeometry args={[27, 4, 1]} />
        <meshStandardMaterial 
          map={woodTexture}
          roughness={0.8} 
          color="#654321"
        />
      </mesh>
    </group>
  );
}

// Enhanced landing target with animations
function EnhancedTarget() {
  const targetRef = useRef<any>(null);
  const innerRef = useRef<any>(null);
  
  useFrame((state) => {
    if (targetRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      targetRef.current.scale.setScalar(scale);
    }
    if (innerRef.current) {
      innerRef.current.rotation.y += 0.02;
    }
  });

  return (
    <group ref={targetRef} position={[400, 5, -200]}>
      {/* Outer ring with glow effect */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[22, 28, 32]} />
        <meshStandardMaterial 
          color="#FF0000" 
          transparent 
          opacity={0.8}
          emissive="#FF0000"
          emissiveIntensity={0.3}
        />
      </mesh>
      
      {/* Middle ring */}
      <group ref={innerRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
          <ringGeometry args={[12, 18, 32]} />
          <meshStandardMaterial 
            color="#FF4444" 
            transparent 
            opacity={0.9}
            emissive="#FF2222"
            emissiveIntensity={0.2}
          />
        </mesh>
      </group>
      
      {/* Center bullseye */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
        <circleGeometry args={[8, 32]} />
        <meshStandardMaterial 
          color="#FFFFFF"
          emissive="#FFFFFF"
          emissiveIntensity={0.1}
        />
      </mesh>
      
      {/* Target pole with metallic finish */}
      <mesh position={[0, 12, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 24]} />
        <meshStandardMaterial 
          color="#FF0000"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      
      {/* Target flag with wave animation */}
      <mesh position={[6, 18, 0]} rotation={[0, 0, Math.sin(Date.now() * 0.003) * 0.1]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial 
          color="#FF0000" 
          side={2}
          transparent
          opacity={0.9}
        />
      </mesh>
      
      {/* Ground markers */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[35, 64]} />
        <meshStandardMaterial 
          color="#FFFF00" 
          transparent 
          opacity={0.3}
        />
      </mesh>
    </group>
  );
}

// Main scene with enhanced lighting
function RealisticScene() {
  const [, forceUpdate] = useState({});
  
  useFrame(() => {
    forceUpdate({});
  });

  return (
    <>
      {/* Enhanced lighting setup */}
      <ambientLight intensity={0.3} color="#B8D4F0" />
      
      {/* Main sun light */}
      <directionalLight
        position={[1200, 800, -1200]}
        intensity={1.2}
        color="#FFE4B5"
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-far={3000}
        shadow-camera-left={-1000}
        shadow-camera-right={1000}
        shadow-camera-top={1000}
        shadow-camera-bottom={-1000}
        shadow-bias={-0.0001}
      />
      
      {/* Fill light for natural look */}
      <directionalLight
        position={[-500, 400, 500]}
        intensity={0.4}
        color="#87CEEB"
      />
      
      {/* Atmospheric point light */}
      <pointLight
        position={[0, 200, 0]}
        intensity={0.3}
        color="#FFFFFF"
        distance={1000}
      />

      {/* Scene components */}
      <Environment />
      <RealisticTerrain />
      <EnhancedTarget />
      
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
      background: 'linear-gradient(to bottom, #87CEEB 0%, #98D8E8 30%, #B0E0E6 70%, #E0F6FF 100%)'
    }}>
      {showCanvas && (
        <KeyboardControls map={controlsMap}>
          <Canvas
            shadows={{
              enabled: true,
              type: 'pcf', // Percentage-Closer Filtering for softer shadows
            }}
            camera={{ 
              position: [0, 100, 200], 
              fov: 75, 
              near: 0.1, 
              far: 5000 
            }}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: 2, // ACESFilmicToneMapping
              toneMappingExposure: 1.2
            }}
          >
            <color attach="background" args={["#87CEEB"]} />
            <Suspense fallback={null}>
              <RealisticScene />
            </Suspense>
          </Canvas>
        </KeyboardControls>
      )}
      
      {/* Enhanced UI with glass effect */}
      <div className="fixed inset-0 pointer-events-none z-40">
        {/* Flight instruments with glass morphism */}
        {gamePhase === 'flying' && (
          <div className="absolute top-4 left-4 pointer-events-auto">
            <div className="bg-black bg-opacity-40 backdrop-blur-lg text-white p-4 rounded-xl border border-white border-opacity-20 font-mono text-sm space-y-2 shadow-2xl">
              <h3 className="text-lg font-bold text-center mb-3 text-blue-300">Flight Instruments</h3>
              <div className="flex justify-between">
                <span className="text-gray-300">Altitude:</span>
                <span className="text-green-400 font-bold">{Math.max(0, Math.round(playerPos.y))}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Speed:</span>
                <span className="text-blue-400 font-bold">
                  {Math.sqrt(playerVel.x ** 2 + playerVel.y ** 2 + playerVel.z ** 2).toFixed(1)} m/s
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Time:</span>
                <span className="text-purple-400 font-bold">{flightTime.toFixed(1)}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Vertical:</span>
                <span className={`font-bold ${playerVel.y > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {playerVel.y.toFixed(1)} m/s
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced score display */}
        <div className="absolute top-4 right-4 pointer-events-auto">
          <div className="bg-black bg-opacity-40 backdrop-blur-lg text-white p-4 rounded-xl border border-white border-opacity-20 shadow-2xl">
            <div className="text-xl font-bold mb-2 text-blue-300">🪂 Wingsuit Pro</div>
            {gamePhase === 'ended' && (
              <div className="space-y-1 text-sm">
                <div className="text-green-400 font-bold text-lg">Score: {Math.round(score)}</div>
                <div className="text-purple-300">Time: {flightTime.toFixed(1)}s</div>
                <div className="text-yellow-300">
                  Speed: {Math.sqrt(playerVel.x ** 2 + playerVel.y ** 2 + playerVel.z ** 2).toFixed(1)} m/s
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center UI with enhanced styling */}
        <div className="absolute inset-0 flex items-center justify-center">
          {gamePhase === 'menu' && (
            <div className="bg-black bg-opacity-60 backdrop-blur-xl text-white p-10 rounded-2xl text-center border border-white border-opacity-30 shadow-2xl">
              <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                🪂 Wingsuit Pro
              </h1>
              <p className="text-xl mb-8 text-gray-200">Ultra-realistic 3D wingsuit flight simulation</p>
              <button
                onClick={startFlight}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-10 py-4 rounded-xl text-xl font-semibold pointer-events-auto shadow-lg transition-all duration-300 transform hover:scale-105"
              >
                Launch Flight
              </button>
              <div className="mt-6 text-sm text-gray-300 bg-black bg-opacity-30 p-4 rounded-lg">
                <p className="mb-2 font-semibold">Professional Controls:</p>
                <p>WASD: Flight Control • Q: Power Dive • E: Emergency Flare</p>
                <p className="text-yellow-400 mt-2">Master precision landing on the target zone!</p>
              </div>
            </div>
          )}

          {gamePhase === 'ended' && (
            <div className="bg-black bg-opacity-60 backdrop-blur-xl text-white p-8 rounded-2xl text-center border border-white border-opacity-30 shadow-2xl">
              <h2 className="text-3xl font-bold mb-6 text-blue-300">🎯 Flight Analysis</h2>
              <div className="space-y-3 mb-6">
                <p className="text-2xl text-green-400 font-bold">Score: {Math.round(score)}</p>
                <p className="text-lg">Flight Duration: {flightTime.toFixed(1)}s</p>
                <p className="text-lg">Landing Speed: {Math.sqrt(playerVel.x ** 2 + playerVel.y ** 2 + playerVel.z ** 2).toFixed(1)} m/s</p>
                <div className="bg-black bg-opacity-30 p-3 rounded-lg">
                  <p className="text-sm text-gray-300">
                    {score > 900 ? "🏆 PERFECT LANDING! Elite pilot skills!" : 
                     score > 700 ? "🥇 Excellent precision landing!" : 
                     score > 500 ? "🥈 Good landing technique!" : 
                     score > 300 ? "🥉 Decent approach, keep practicing!" :
                     "💪 Practice makes perfect! Try again!"}
                  </p>
                </div>
              </div>
              <button
                onClick={resetGame}
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-semibold pointer-events-auto shadow-lg transition-all duration-300 transform hover:scale-105"
              >
                Next Flight
              </button>
            </div>
          )}
        </div>

        {/* Enhanced landing indicator */}
        {gamePhase === 'flying' && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
            <div className="bg-black bg-opacity-40 backdrop-blur-lg text-white px-6 py-3 rounded-xl text-center border border-white border-opacity-20 shadow-lg">
              <div className="text-lg font-bold">🎯 Target Zone Ahead</div>
              <div className="text-sm text-green-400">Aim for the center circle • Use E to flare before landing</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;