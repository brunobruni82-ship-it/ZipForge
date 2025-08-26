import { Vector3 } from '../stores/useWingsuitGame';

export function calculateSpeed(velocity: Vector3): number {
  return Math.sqrt(velocity.x ** 2 + velocity.y ** 2 + velocity.z ** 2);
}

export function calculateAltitude(yPosition: number): number {
  return Math.max(0, Math.round(yPosition));
}

export function calculateDistance(pos1: Vector3, pos2: Vector3): number {
  return Math.sqrt(
    (pos1.x - pos2.x) ** 2 +
    (pos1.y - pos2.y) ** 2 +
    (pos1.z - pos2.z) ** 2
  );
}

export function calculateLandingAccuracy(
  landingPosition: Vector3,
  targetPosition: Vector3
): number {
  return Math.sqrt(
    (landingPosition.x - targetPosition.x) ** 2 +
    (landingPosition.z - targetPosition.z) ** 2
  );
}

export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = (seconds % 60).toFixed(1);
  return minutes > 0 ? `${minutes}:${remainingSeconds.padStart(4, '0')}` : `${remainingSeconds}s`;
}

export function calculateScore(
  accuracy: number,
  flightTime: number,
  difficulty: number = 1
): number {
  // Base score calculation
  const baseScore = 1000;
  const accuracyPenalty = accuracy * 10; // Penalty for missing target
  const timeBonus = Math.min(flightTime * 5, 200); // Bonus for longer flights (capped)
  const difficultyMultiplier = difficulty;
  
  const score = (baseScore - accuracyPenalty + timeBonus) * difficultyMultiplier;
  return Math.max(0, Math.round(score));
}

export function getWindDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

export function interpolatePosition(
  start: Vector3,
  end: Vector3,
  factor: number
): Vector3 {
  return {
    x: start.x + (end.x - start.x) * factor,
    y: start.y + (end.y - start.y) * factor,
    z: start.z + (end.z - start.z) * factor
  };
}

// Terrain height calculation (matching the terrain generation)
export function getTerrainHeight(x: number, z: number): number {
  const distance1 = Math.sqrt((x - 200) ** 2 + (z - 200) ** 2);
  const distance2 = Math.sqrt((x + 300) ** 2 + (z - 100) ** 2);
  const distance3 = Math.sqrt((x - 100) ** 2 + (z + 400) ** 2);
  
  const height1 = Math.max(0, 150 - distance1 * 0.3);
  const height2 = Math.max(0, 120 - distance2 * 0.25);
  const height3 = Math.max(0, 100 - distance3 * 0.2);
  
  const noise = (Math.sin(x * 0.01) + Math.cos(z * 0.01)) * 10;
  
  return height1 + height2 + height3 + noise;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}
