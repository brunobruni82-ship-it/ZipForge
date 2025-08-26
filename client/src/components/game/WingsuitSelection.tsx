import { useWingsuitGame } from '../../lib/stores/useWingsuitGame';

const WINGSUIT_TYPES = [
  {
    id: 'beginner',
    name: 'Beginner Suit',
    description: 'Easy to control, stable flight',
    color: '#4CAF50',
    characteristics: {
      stability: 0.9,
      speed: 0.6,
      maneuverability: 0.7,
      liftRatio: 0.8
    },
    stats: ['High Stability', 'Moderate Speed', 'Good for Learning']
  },
  {
    id: 'performance',
    name: 'Performance Suit',
    description: 'Balanced performance for experienced pilots',
    color: '#2196F3',
    characteristics: {
      stability: 0.7,
      speed: 0.8,
      maneuverability: 0.8,
      liftRatio: 0.7
    },
    stats: ['Balanced Performance', 'Good Speed', 'Responsive Controls']
  },
  {
    id: 'expert',
    name: 'Expert Racing Suit',
    description: 'High speed, requires skill to control',
    color: '#F44336',
    characteristics: {
      stability: 0.5,
      speed: 1.0,
      maneuverability: 0.9,
      liftRatio: 0.6
    },
    stats: ['Maximum Speed', 'High Maneuverability', 'Challenging to Control']
  }
];

export function WingsuitSelection() {
  const { selectWingsuit, startGame, selectedWingsuit } = useWingsuitGame();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg max-w-4xl w-full mx-4">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Choose Your Wingsuit
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {WINGSUIT_TYPES.map((suit) => (
            <div
              key={suit.id}
              className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                selectedWingsuit.id === suit.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onClick={() => selectWingsuit(suit)}
            >
              {/* Visual representation */}
              <div className="w-full h-32 mb-4 rounded-lg flex items-center justify-center" 
                   style={{ backgroundColor: suit.color }}>
                <div className="text-white text-6xl">🪂</div>
              </div>
              
              <h3 className="text-xl font-bold mb-2 text-gray-800">{suit.name}</h3>
              <p className="text-gray-600 mb-4">{suit.description}</p>
              
              {/* Stats */}
              <div className="space-y-2">
                {suit.stats.map((stat, index) => (
                  <div key={index} className="text-sm text-gray-700">
                    • {stat}
                  </div>
                ))}
              </div>
              
              {/* Characteristics bars */}
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Stability</span>
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${suit.characteristics.stability * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Speed</span>
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${suit.characteristics.speed * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Maneuverability</span>
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: `${suit.characteristics.maneuverability * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center">
          <button
            onClick={startGame}
            disabled={!selectedWingsuit.id}
            className={`px-8 py-3 rounded-lg text-lg font-semibold ${
              selectedWingsuit.id
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Start Flight with {selectedWingsuit.name}
          </button>
        </div>
      </div>
    </div>
  );
}
