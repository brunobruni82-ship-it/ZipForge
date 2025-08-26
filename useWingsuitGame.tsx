import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface WingsuitType {
  id: string;
  name: string;
  description: string;
  color: string;
  characteristics: {
    stability: number;
    speed: number;
    maneuverability: number;
    liftRatio: number;
  };
}

export interface Player {
  position: Vector3;
  velocity: Vector3;
  rotation: Vector3;
}

export interface GameState {
  gamePhase: 'menu' | 'wingsuit_selection' | 'ready' | 'flying' | 'ended';
  isFlying: boolean;
  showWingsuitSelection: boolean;
}

export interface GameStats {
  flightTime: number;
  currentScore: number;
  bestScore: number;
  attempts: number;
}

export interface WindConditions {
  speed: number;
  direction: number;
  turbulence: number;
}

interface WingsuitGameState {
  gameState: GameState;
  player: Player;
  gameStats: GameStats;
  windConditions: WindConditions;
  selectedWingsuit: WingsuitType;
  landingAccuracy: number;
  targetPosition: Vector3;
  
  // Actions
  initializeGame: () => void;
  startGame: () => void;
  startFlight: () => void;
  endFlight: () => void;
  resetGame: () => void;
  showWingsuitSelection: () => void;
  selectWingsuit: (wingsuit: WingsuitType) => void;
  updatePlayerPosition: (position: Vector3) => void;
  updatePlayerVelocity: (velocity: Vector3) => void;
  updateFlightTime: (deltaTime: number) => void;
  checkLanding: (position: Vector3) => void;
}

const DEFAULT_WINGSUIT: WingsuitType = {
  id: 'beginner',
  name: 'Beginner Suit',
  description: 'Easy to control, stable flight',
  color: '#4CAF50',
  characteristics: {
    stability: 0.9,
    speed: 0.6,
    maneuverability: 0.7,
    liftRatio: 0.8
  }
};

export const useWingsuitGame = create<WingsuitGameState>()(
  subscribeWithSelector((set, get) => ({
    gameState: {
      gamePhase: 'menu',
      isFlying: false,
      showWingsuitSelection: false
    },
    
    player: {
      position: { x: 0, y: 150, z: 200 },
      velocity: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 }
    },
    
    gameStats: {
      flightTime: 0,
      currentScore: 0,
      bestScore: 0,
      attempts: 0
    },
    
    windConditions: {
      speed: 5,
      direction: 45,
      turbulence: 0.1
    },
    
    selectedWingsuit: DEFAULT_WINGSUIT,
    landingAccuracy: 0,
    targetPosition: { x: 500, y: 5, z: -200 },
    
    initializeGame: () => {
      set({
        gameState: {
          gamePhase: 'menu',
          isFlying: false,
          showWingsuitSelection: false
        }
      });
    },
    
    startGame: () => {
      set((state) => ({
        gameState: {
          ...state.gameState,
          gamePhase: 'ready',
          showWingsuitSelection: false
        },
        player: {
          position: { x: 0, y: 150, z: 200 },
          velocity: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0 }
        },
        gameStats: {
          ...state.gameStats,
          flightTime: 0,
          currentScore: 0
        }
      }));
    },
    
    startFlight: () => {
      set((state) => ({
        gameState: {
          ...state.gameState,
          gamePhase: 'flying',
          isFlying: true
        },
        player: {
          ...state.player,
          velocity: { x: 0, y: -2, z: -10 } // Initial jump velocity
        },
        gameStats: {
          ...state.gameStats,
          attempts: state.gameStats.attempts + 1
        }
      }));
    },
    
    endFlight: () => {
      const state = get();
      const score = Math.max(0, 1000 - state.landingAccuracy * 10 + state.gameStats.flightTime * 5);
      
      set({
        gameState: {
          ...state.gameState,
          gamePhase: 'ended',
          isFlying: false
        },
        gameStats: {
          ...state.gameStats,
          currentScore: Math.round(score),
          bestScore: Math.max(state.gameStats.bestScore, Math.round(score))
        }
      });
    },
    
    resetGame: () => {
      set((state) => ({
        gameState: {
          gamePhase: 'ready',
          isFlying: false,
          showWingsuitSelection: false
        },
        player: {
          position: { x: 0, y: 150, z: 200 },
          velocity: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0 }
        },
        gameStats: {
          ...state.gameStats,
          flightTime: 0,
          currentScore: 0
        }
      }));
    },
    
    showWingsuitSelection: () => {
      set((state) => ({
        gameState: {
          ...state.gameState,
          gamePhase: 'wingsuit_selection',
          showWingsuitSelection: true
        }
      }));
    },
    
    selectWingsuit: (wingsuit) => {
      set({ selectedWingsuit: wingsuit });
    },
    
    updatePlayerPosition: (position) => {
      set((state) => ({
        player: {
          ...state.player,
          position
        }
      }));
    },
    
    updatePlayerVelocity: (velocity) => {
      set((state) => ({
        player: {
          ...state.player,
          velocity
        }
      }));
    },
    
    updateFlightTime: (deltaTime) => {
      set((state) => ({
        gameStats: {
          ...state.gameStats,
          flightTime: state.gameStats.flightTime + deltaTime
        }
      }));
    },
    
    checkLanding: (position) => {
      const state = get();
      
      // Check if player has landed (y position <= terrain height)
      if (position.y <= 10 && state.gameState.isFlying) {
        // Calculate distance from target
        const distance = Math.sqrt(
          (position.x - state.targetPosition.x) ** 2 +
          (position.z - state.targetPosition.z) ** 2
        );
        
        set({ landingAccuracy: distance });
        get().endFlight();
      }
    }
  }))
);

// Subscribe to flying state changes to update flight time
useWingsuitGame.subscribe(
  (state) => state.gameState.isFlying,
  (isFlying) => {
    if (isFlying) {
      const interval = setInterval(() => {
        const currentState = useWingsuitGame.getState();
        if (currentState.gameState.isFlying) {
          currentState.updateFlightTime(0.1);
        } else {
          clearInterval(interval);
        }
      }, 100);
    }
  }
);
