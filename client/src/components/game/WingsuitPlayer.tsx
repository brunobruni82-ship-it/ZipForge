import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import * as THREE from 'three';
import { Controls } from '../../App';
import { useWingsuitGame } from '../../lib/stores/useWingsuitGame';
import { updateWingsuitPhysics } from '../../lib/physics/wingsuitPhysics';

export function WingsuitPlayer() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const [, getKeys] = useKeyboardControls<Controls>();
  const { 
    player, 
    updatePlayerPosition, 
    updatePlayerVelocity,
    checkLanding,
    selectedWingsuit 
  } = useWingsuitGame();

  // Camera follow offset
  const cameraOffset = useRef(new THREE.Vector3(0, 20, 50));
  const cameraTarget = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const keys = getKeys();
    
    // Update physics
    const newVelocity = updateWingsuitPhysics(
      player.position,
      player.velocity,
      keys,
      selectedWingsuit,
      delta
    );
    
    updatePlayerVelocity(newVelocity);
    
    // Update position
    const newPosition = {
      x: player.position.x + newVelocity.x * delta,
      y: player.position.y + newVelocity.y * delta,
      z: player.position.z + newVelocity.z * delta
    };
    
    updatePlayerPosition(newPosition);
    
    // Update mesh position
    meshRef.current.position.set(newPosition.x, newPosition.y, newPosition.z);
    
    // Update mesh rotation based on velocity
    const velocityVector = new THREE.Vector3(newVelocity.x, newVelocity.y, newVelocity.z);
    const forward = velocityVector.normalize();
    meshRef.current.lookAt(
      meshRef.current.position.x + forward.x,
      meshRef.current.position.y + forward.y,
      meshRef.current.position.z + forward.z
    );
    
    // Camera follow
    cameraTarget.current.copy(meshRef.current.position);
    const idealCameraPosition = new THREE.Vector3()
      .copy(meshRef.current.position)
      .add(cameraOffset.current);
    
    camera.position.lerp(idealCameraPosition, 0.1);
    camera.lookAt(cameraTarget.current);
    
    // Check for landing
    checkLanding(newPosition);
    
    // Log controls for debugging
    if (keys.forward || keys.backward || keys.left || keys.right) {
      console.log('Controls active:', {
        forward: keys.forward,
        backward: keys.backward,
        left: keys.left,
        right: keys.right,
        dive: keys.dive,
        flare: keys.flare
      });
    }
  });

  return (
    <mesh ref={meshRef} castShadow>
      {/* Wingsuit body representation */}
      <boxGeometry args={[2, 0.5, 4]} />
      <meshLambertMaterial color={selectedWingsuit.color} />
      
      {/* Wing representation */}
      <mesh position={[-3, 0, 0]}>
        <boxGeometry args={[4, 0.1, 2]} />
        <meshLambertMaterial color={selectedWingsuit.color} opacity={0.7} transparent />
      </mesh>
      <mesh position={[3, 0, 0]}>
        <boxGeometry args={[4, 0.1, 2]} />
        <meshLambertMaterial color={selectedWingsuit.color} opacity={0.7} transparent />
      </mesh>
    </mesh>
  );
}
