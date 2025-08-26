import { Vector3, WingsuitType } from '../stores/useWingsuitGame';
import { Controls } from '../../App';

interface ControlState {
  [key: string]: boolean;
}

export function updateWingsuitPhysics(
  position: Vector3,
  velocity: Vector3,
  controls: ControlState,
  wingsuit: WingsuitType,
  deltaTime: number
): Vector3 {
  const newVelocity = { ...velocity };
  
  // Physics constants
  const gravity = -9.8;
  const airDensity = 1.225;
  const dragCoefficient = 0.6;
  const liftCoefficient = 0.4;
  
  // Wingsuit characteristics affect these values
  const maxSpeed = 60 * wingsuit.characteristics.speed; // m/s
  const stability = wingsuit.characteristics.stability;
  const maneuverability = wingsuit.characteristics.maneuverability;
  const liftRatio = wingsuit.characteristics.liftRatio;
  
  // Calculate current speed
  const speed = Math.sqrt(newVelocity.x ** 2 + newVelocity.y ** 2 + newVelocity.z ** 2);
  
  // Apply gravity
  newVelocity.y += gravity * deltaTime;
  
  // Apply drag force (opposes motion)
  if (speed > 0) {
    const dragMagnitude = 0.5 * airDensity * dragCoefficient * speed * speed;
    const dragForce = {
      x: -(newVelocity.x / speed) * dragMagnitude * deltaTime * 0.1,
      y: -(newVelocity.y / speed) * dragMagnitude * deltaTime * 0.05, // Less drag on Y
      z: -(newVelocity.z / speed) * dragMagnitude * deltaTime * 0.1
    };
    
    newVelocity.x += dragForce.x;
    newVelocity.y += dragForce.y;
    newVelocity.z += dragForce.z;
  }
  
  // Apply lift force (perpendicular to motion, upward component)
  if (speed > 5) {
    const liftMagnitude = 0.5 * airDensity * liftCoefficient * speed * speed * liftRatio;
    newVelocity.y += liftMagnitude * deltaTime * 0.02;
  }
  
  // Handle controls
  const controlForce = 15 * maneuverability;
  
  if (controls.forward) {
    // Dive - increase forward speed, decrease lift
    newVelocity.z -= controlForce * deltaTime;
    newVelocity.y -= controlForce * 0.3 * deltaTime;
  }
  
  if (controls.backward) {
    // Flare - decrease speed, increase lift
    newVelocity.z += controlForce * 0.5 * deltaTime;
    newVelocity.y += controlForce * 0.5 * deltaTime;
  }
  
  if (controls.left) {
    newVelocity.x -= controlForce * deltaTime;
  }
  
  if (controls.right) {
    newVelocity.x += controlForce * deltaTime;
  }
  
  if (controls.dive) {
    // Sharp dive
    newVelocity.y -= controlForce * 0.8 * deltaTime;
    newVelocity.z -= controlForce * 0.5 * deltaTime;
  }
  
  if (controls.flare) {
    // Pull up / slow down
    newVelocity.y += controlForce * 0.6 * deltaTime;
    newVelocity.x *= 0.98;
    newVelocity.z *= 0.98;
  }
  
  if (controls.leftTurn) {
    newVelocity.x -= controlForce * 0.7 * deltaTime;
  }
  
  if (controls.rightTurn) {
    newVelocity.x += controlForce * 0.7 * deltaTime;
  }
  
  // Apply stability - less stable suits are more affected by control inputs
  const stabilityFactor = 1 - stability * 0.3;
  if (stabilityFactor > 0) {
    // Add some instability for non-beginner suits
    newVelocity.x += (Math.random() - 0.5) * stabilityFactor * deltaTime * 2;
    newVelocity.y += (Math.random() - 0.5) * stabilityFactor * deltaTime * 1;
  }
  
  // Limit maximum speed
  const currentSpeed = Math.sqrt(newVelocity.x ** 2 + newVelocity.y ** 2 + newVelocity.z ** 2);
  if (currentSpeed > maxSpeed) {
    const factor = maxSpeed / currentSpeed;
    newVelocity.x *= factor;
    newVelocity.y *= factor;
    newVelocity.z *= factor;
  }
  
  // Terminal velocity limits
  newVelocity.y = Math.max(newVelocity.y, -50); // Terminal velocity
  newVelocity.y = Math.min(newVelocity.y, 20);  // Max upward velocity
  
  return newVelocity;
}

// Wind effects (can be called separately)
export function applyWindEffects(
  velocity: Vector3,
  windSpeed: number,
  windDirection: number,
  deltaTime: number
): Vector3 {
  const windForce = windSpeed * 0.1;
  const windX = Math.cos(windDirection * Math.PI / 180) * windForce * deltaTime;
  const windZ = Math.sin(windDirection * Math.PI / 180) * windForce * deltaTime;
  
  return {
    x: velocity.x + windX,
    y: velocity.y,
    z: velocity.z + windZ
  };
}
