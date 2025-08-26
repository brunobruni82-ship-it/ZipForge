import { FlightInstruments } from './FlightInstruments';
import { useWingsuitGame } from '../../lib/stores/useWingsuitGame';

export function GameUI() {
  const { 
    gameState, 
    gameStats, 
    startFlight, 
    resetGame, 
    showWingsuitSelection,
    landingAccuracy 
  } = useWingsuitGame();

  if (gameState.showWingsuitSelection) {
    return null; // WingsuitSelection component handles its own UI
  }

  return (
    <>
      {/* Flight Instruments - only show during flight */}
      {gameState.isFlying && <FlightInstruments />}
      
      {/* Main Game UI */}
      <div className="fixed inset-0 pointer-events-none z-40">
        
        {/* Top Right - Score and Status */}
        <div className="absolute top-4 right-4 pointer-events-auto">
          <div className="bg-black bg-opacity-80 text-white p-4 rounded-lg">
            <div className="text-lg font-bold mb-2">Wingsuit Flying</div>
            <div className="space-y-1 text-sm">
              <div>Best Score: {gameStats.bestScore}</div>
              <div>Attempts: {gameStats.attempts}</div>
              {gameState.gamePhase === 'ended' && (
                <div className="text-green-400">
                  Landing Accuracy: {landingAccuracy.toFixed(1)}m
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Center - Game State Messages */}
        <div className="absolute inset-0 flex items-center justify-center">
          {gameState.gamePhase === 'menu' && (
            <div className="bg-black bg-opacity-90 text-white p-8 rounded-lg text-center">
              <h1 className="text-4xl font-bold mb-4">Wingsuit Flying Simulator</h1>
              <p className="text-lg mb-6">Experience realistic wingsuit flight physics</p>
              <button
                onClick={showWingsuitSelection}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold pointer-events-auto"
              >
                Select Wingsuit & Start
              </button>
              <div className="mt-4 text-sm text-gray-300">
                <p>Controls: WASD - Movement | Q/E - Dive/Flare | Z/C - Turn | R - Reset</p>
              </div>
            </div>
          )}

          {gameState.gamePhase === 'ready' && (
            <div className="bg-black bg-opacity-90 text-white p-6 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Ready to Jump!</h2>
              <p className="mb-4">Position yourself at the edge and press Start Flight</p>
              <button
                onClick={startFlight}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
              >
                Start Flight
              </button>
            </div>
          )}

          {gameState.gamePhase === 'ended' && (
            <div className="bg-black bg-opacity-90 text-white p-6 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-4">Flight Complete!</h2>
              <div className="space-y-2 mb-4">
                <p>Landing Accuracy: {landingAccuracy.toFixed(1)}m from target</p>
                <p>Flight Time: {gameStats.flightTime.toFixed(1)}s</p>
                <p>Score: {gameStats.currentScore}</p>
              </div>
              <div className="space-x-4">
                <button
                  onClick={resetGame}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
                >
                  Try Again
                </button>
                <button
                  onClick={showWingsuitSelection}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
                >
                  Change Wingsuit
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom - Landing Target Indicator */}
        {gameState.isFlying && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
            <div className="bg-black bg-opacity-80 text-white px-4 py-2 rounded-lg text-center">
              <div className="text-sm">🎯 Target Landing Zone</div>
              <div className="text-xs text-green-400">Aim for the red circle</div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
