import { useWingsuitGame } from '../../lib/stores/useWingsuitGame';
import { calculateSpeed, calculateAltitude } from '../../lib/utils/gameUtils';

export function FlightInstruments() {
  const { player, gameStats, windConditions } = useWingsuitGame();
  
  const speed = calculateSpeed(player.velocity);
  const altitude = calculateAltitude(player.position.y);
  
  return (
    <div className="fixed top-4 left-4 z-50">
      <div className="bg-black bg-opacity-80 text-white p-4 rounded-lg font-mono text-sm space-y-2">
        <h3 className="text-lg font-bold text-center mb-3">Flight Instruments</h3>
        
        {/* Altimeter */}
        <div className="flex justify-between">
          <span>Altitude:</span>
          <span className="text-green-400">{altitude}m</span>
        </div>
        
        {/* Speed Indicator */}
        <div className="flex justify-between">
          <span>Speed:</span>
          <span className="text-blue-400">{speed.toFixed(1)} m/s</span>
        </div>
        
        {/* Wind Indicator */}
        <div className="flex justify-between">
          <span>Wind Speed:</span>
          <span className="text-yellow-400">{windConditions.speed.toFixed(1)} m/s</span>
        </div>
        
        <div className="flex justify-between">
          <span>Wind Dir:</span>
          <span className="text-yellow-400">{windConditions.direction.toFixed(0)}°</span>
        </div>
        
        {/* GPS Coordinates */}
        <div className="border-t border-gray-600 pt-2 mt-2">
          <div className="text-xs text-gray-300">GPS Position</div>
          <div className="flex justify-between text-xs">
            <span>X:</span>
            <span>{player.position.x.toFixed(1)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span>Z:</span>
            <span>{player.position.z.toFixed(1)}</span>
          </div>
        </div>
        
        {/* Flight Time */}
        <div className="flex justify-between">
          <span>Flight Time:</span>
          <span className="text-purple-400">{gameStats.flightTime.toFixed(1)}s</span>
        </div>
      </div>
    </div>
  );
}
