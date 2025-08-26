import { useEffect } from 'react';
import { Terrain } from './Terrain';
import { WingsuitPlayer } from './WingsuitPlayer';
import { Environment } from './Environment';
import { GameUI } from './GameUI';
import { WingsuitSelection } from './WingsuitSelection';
import { LandingTarget } from './LandingTarget';
import { useWingsuitGame } from '../../lib/stores/useWingsuitGame';

export function WingsuitGame() {
  const { gameState, initializeGame } = useWingsuitGame();

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[100, 100, 50]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={1000}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />

      {/* Environment */}
      <Environment />
      
      {/* Terrain */}
      <Terrain />
      
      {/* Landing Target */}
      <LandingTarget />

      {/* Player */}
      {gameState.isFlying && <WingsuitPlayer />}

      {/* UI Components */}
      <GameUI />
      {gameState.showWingsuitSelection && <WingsuitSelection />}
    </>
  );
}
