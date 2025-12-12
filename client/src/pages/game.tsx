import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree, extend } from "@react-three/fiber";
import { PointerLockControls, Sky, Stars, useTexture, Environment, Cloud, Float, Sparkles } from "@react-three/drei";
import { Vector3, RepeatWrapping, Raycaster, Vector2, DoubleSide, Color, FogExp2, ACESFilmicToneMapping, PCFSoftShadowMap, CylinderGeometry, SphereGeometry, ConeGeometry, IcosahedronGeometry } from "three";
import { EffectComposer, Bloom, Vignette, SSAO, ToneMapping } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { useStore } from "@/lib/store";
import { translations } from "@/lib/translations";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Loader2, Pickaxe, Axe, Backpack, Box, Hammer, Construction, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

import grassTextureUrl from "@assets/generated_images/seamless_grass_texture_for_3d_terrain.png";
import woodTextureUrl from "@assets/generated_images/seamless_wood_texture_for_building.png";
import stoneTextureUrl from "@assets/generated_images/seamless_stone_texture_for_rocks.png";

// Game Constants
const SPEED = 5;
const ATTACK_RANGE = 2.5;
const ATTACK_COOLDOWN = 500; // ms

function PostProcessingEffects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass>
      <SSAO 
        blendFunction={BlendFunction.MULTIPLY}
        samples={16}
        radius={5}
        intensity={30}
      />
      <Bloom 
        intensity={0.3}
        luminanceThreshold={0.8}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      <Vignette 
        offset={0.3}
        darkness={0.6}
        blendFunction={BlendFunction.NORMAL}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

function SceneLighting({ sunPosition }: { sunPosition: [number, number, number] }) {
  const lightRef = useRef<any>(null);
  
  useFrame(() => {
    if (lightRef.current) {
      lightRef.current.position.set(sunPosition[0], sunPosition[1], sunPosition[2]);
      lightRef.current.target.position.set(0, 0, 0);
    }
  });
  
  const sunHeight = sunPosition[1];
  const isNight = sunHeight < 0;
  const ambientIntensity = isNight ? 0.05 : Math.max(0.15, sunHeight / 100);
  const directionalIntensity = isNight ? 0 : Math.max(0.5, sunHeight / 30);
  
  return (
    <>
      <ambientLight intensity={ambientIntensity} color={isNight ? "#1a1a3a" : "#ffe4c4"} />
      <directionalLight
        ref={lightRef}
        position={sunPosition}
        intensity={directionalIntensity}
        color={sunHeight > 30 ? "#fff5e6" : "#ff9966"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={200}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-bias={-0.0001}
      />
      <hemisphereLight 
        intensity={isNight ? 0.1 : 0.4} 
        color="#87CEEB" 
        groundColor="#3d2817" 
      />
      {isNight && (
        <pointLight position={[0, 50, 0]} intensity={0.2} color="#6677aa" />
      )}
    </>
  );
}

function RealisticTree({ position, onClick }: { position: [number, number, number], onClick: () => void }) {
  const woodTexture = useTexture(woodTextureUrl);
  const [hovered, setHover] = useState(false);
  const { placementMode } = useStore();
  const groupRef = useRef<any>(null);
  
  woodTexture.wrapS = woodTexture.wrapT = RepeatWrapping;
  woodTexture.repeat.set(1, 2);
  
  const trunkGeometry = useMemo(() => new CylinderGeometry(0.2, 0.35, 3, 8), []);
  const foliageGeometry1 = useMemo(() => new ConeGeometry(1.5, 2.5, 8), []);
  const foliageGeometry2 = useMemo(() => new ConeGeometry(1.2, 2, 8), []);
  const foliageGeometry3 = useMemo(() => new ConeGeometry(0.8, 1.5, 8), []);
  
  if (placementMode) return null;
  
  return (
    <group 
      ref={groupRef}
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      <mesh geometry={trunkGeometry} position={[0, 1.5, 0]} castShadow receiveShadow>
        <meshStandardMaterial 
          map={woodTexture} 
          color={hovered ? "#ffcc88" : "#8B4513"}
          roughness={0.9}
          metalness={0}
        />
      </mesh>
      <mesh geometry={foliageGeometry1} position={[0, 3.5, 0]} castShadow>
        <meshStandardMaterial 
          color={hovered ? "#88cc44" : "#2d5a27"}
          roughness={0.8}
          metalness={0}
        />
      </mesh>
      <mesh geometry={foliageGeometry2} position={[0, 5, 0]} castShadow>
        <meshStandardMaterial 
          color={hovered ? "#99dd55" : "#3a6b33"}
          roughness={0.8}
          metalness={0}
        />
      </mesh>
      <mesh geometry={foliageGeometry3} position={[0, 6.2, 0]} castShadow>
        <meshStandardMaterial 
          color={hovered ? "#aaddaa" : "#4a7b43"}
          roughness={0.8}
          metalness={0}
        />
      </mesh>
    </group>
  );
}

function RealisticRock({ position, type, onClick }: { position: [number, number, number], type: 'rock' | 'iron', onClick: () => void }) {
  const stoneTexture = useTexture(stoneTextureUrl);
  const [hovered, setHover] = useState(false);
  const { placementMode } = useStore();
  
  stoneTexture.wrapS = stoneTexture.wrapT = RepeatWrapping;
  
  const mainRockGeometry = useMemo(() => new IcosahedronGeometry(0.7, 1), []);
  const smallRockGeometry = useMemo(() => new IcosahedronGeometry(0.3, 0), []);
  
  if (placementMode) return null;
  
  const baseColor = type === 'iron' ? "#8B7355" : "#666666";
  const hoverColor = type === 'iron' ? "#B8956A" : "#888888";
  const metalColor = type === 'iron' ? "#CD853F" : undefined;
  
  return (
    <group 
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      <mesh geometry={mainRockGeometry} position={[0, 0.5, 0]} castShadow receiveShadow>
        <meshStandardMaterial 
          map={stoneTexture}
          color={hovered ? hoverColor : baseColor}
          roughness={0.95}
          metalness={type === 'iron' ? 0.3 : 0}
        />
      </mesh>
      <mesh geometry={smallRockGeometry} position={[0.5, 0.2, 0.3]} castShadow>
        <meshStandardMaterial 
          map={stoneTexture}
          color={hovered ? hoverColor : baseColor}
          roughness={0.95}
          metalness={type === 'iron' ? 0.3 : 0}
        />
      </mesh>
      <mesh geometry={smallRockGeometry} position={[-0.3, 0.15, -0.4]} castShadow>
        <meshStandardMaterial 
          map={stoneTexture}
          color={hovered ? hoverColor : baseColor}
          roughness={0.95}
          metalness={type === 'iron' ? 0.3 : 0}
        />
      </mesh>
      {type === 'iron' && (
        <>
          <mesh position={[0.2, 0.7, 0.1]} castShadow>
            <icosahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial 
              color={metalColor}
              roughness={0.4}
              metalness={0.8}
              emissive="#442200"
              emissiveIntensity={hovered ? 0.3 : 0.1}
            />
          </mesh>
          <mesh position={[-0.15, 0.6, -0.1]} castShadow>
            <icosahedronGeometry args={[0.12, 0]} />
            <meshStandardMaterial 
              color={metalColor}
              roughness={0.4}
              metalness={0.8}
              emissive="#442200"
              emissiveIntensity={hovered ? 0.3 : 0.1}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

function AtmosphericFog() {
  const { scene } = useThree();
  
  useEffect(() => {
    scene.fog = new FogExp2('#b8c4d8', 0.015);
    scene.background = new Color('#87CEEB');
    return () => {
      scene.fog = null;
    };
  }, [scene]);
  
  return null;
}

function Player({ isAttacking, onAttackHit }: { isAttacking: boolean, onAttackHit: () => void }) {
  const { camera } = useThree();
  const [velocity, setVelocity] = useState(new Vector3());
  const moveForward = useRef(false);
  const moveBackward = useRef(false);
  const moveLeft = useRef(false);
  const moveRight = useRef(false);
  const raycaster = useRef(new Raycaster());

  // Attack Hit Detection
  useEffect(() => {
    if (isAttacking) {
      raycaster.current.setFromCamera(new Vector2(0, 0), camera);
      // We will check intersections in the parent component or via event
      onAttackHit();
    }
  }, [isAttacking, camera, onAttackHit]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW': moveForward.current = true; break;
        case 'KeyA': moveLeft.current = true; break;
        case 'KeyS': moveBackward.current = true; break;
        case 'KeyD': moveRight.current = true; break;
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW': moveForward.current = false; break;
        case 'KeyA': moveLeft.current = false; break;
        case 'KeyS': moveBackward.current = false; break;
        case 'KeyD': moveRight.current = false; break;
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame((state, delta) => {
    // Simple movement logic
    const direction = new Vector3();
    const frontVector = new Vector3(
      0,
      0,
      Number(moveBackward.current) - Number(moveForward.current)
    );
    const sideVector = new Vector3(
      Number(moveLeft.current) - Number(moveRight.current),
      0,
      0
    );

    direction
      .subVectors(frontVector, sideVector)
      .normalize()
      .multiplyScalar(SPEED * delta)
      .applyEuler(camera.rotation);

    camera.position.add(direction);
    
    // Simple ground clamping
    if (camera.position.y < 2) camera.position.y = 2;
  });

  return null;
}

function HeldItem({ isAttacking }: { isAttacking: boolean }) {
  const { inventory, selectedSlot } = useStore();
  const { camera } = useThree();
  const meshRef = useRef<any>(null);
  
  const item = inventory[selectedSlot];

  useFrame((state) => {
    if (!meshRef.current) return;

    // Bobbing animation while walking
    const time = state.clock.getElapsedTime();
    const bobOffset = Math.sin(time * 10) * 0.05;
    
    // Attack animation
    let attackRotation = 0;
    if (isAttacking) {
       attackRotation = -Math.PI / 3; // Swing down
    }

    // Position relative to camera (HUD-like)
    const offset = new Vector3(0.5, -0.5 + bobOffset, -1).applyQuaternion(camera.quaternion);
    const targetPos = camera.position.clone().add(offset);
    
    meshRef.current.position.lerp(targetPos, 0.2); // Faster lerp for responsiveness
    meshRef.current.quaternion.copy(camera.quaternion);
    
    // Sway + Attack rotation
    meshRef.current.rotateX(Math.sin(time * 2) * 0.02 + attackRotation);
  });

  if (!item || item.type === 'resource') return null;

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[0.1, 0.1, 0.6]} />
      <meshStandardMaterial color={item.type === 'tool' ? "#888" : "#A0522D"} />
    </mesh>
  );
}

function Wolf({ position, onHit }: { position: [number, number, number], onHit?: (damage: number) => void }) {
  const ref = useRef<any>(null);
  const { camera } = useThree();
  const { updateStats } = useStore();
  const [dead, setDead] = useState(false);
  const [health, setHealth] = useState(50);
  const lastAttack = useRef(0);
  const [isAggro, setIsAggro] = useState(false);

  useEffect(() => {
    if(ref.current) {
        ref.current.userData = { 
            type: 'enemy',
            takeDamage: (amount: number) => {
                setHealth(prev => {
                    const newHealth = prev - amount;
                    if(newHealth <= 0) setDead(true);
                    return newHealth;
                });
                ref.current.scale.setScalar(0.8);
                setTimeout(() => ref.current?.scale.setScalar(1), 100);
            }
        };
    }
  }, []);

  useFrame((state) => {
    if (!ref.current || dead) return;

    const playerPos = camera.position;
    const wolfPos = ref.current.position;
    const dist = playerPos.distanceTo(wolfPos);

    setIsAggro(dist < 15);

    if (dist < 15 && dist > 1.5) {
      const dir = playerPos.clone().sub(wolfPos).normalize();
      wolfPos.add(dir.multiplyScalar(0.04));
      ref.current.lookAt(playerPos.x, wolfPos.y, playerPos.z);
    }

    if (dist < 2) {
      const now = state.clock.getElapsedTime();
      if (now - lastAttack.current > 1.5) {
        updateStats({ health: -15 });
        lastAttack.current = now;
        ref.current.translateZ(0.5);
        setTimeout(() => ref.current?.translateZ(-0.5), 200);
      }
    }
  });

  if (dead) return null;

  return (
    <group ref={ref} position={position}>
      {/* Health Bar */}
      <mesh position={[0, 1.5, 0]} rotation={[0, 0, 0]}>
         <planeGeometry args={[1, 0.1]} />
         <meshBasicMaterial color="#330000" transparent opacity={0.8} />
      </mesh>
      <mesh position={[-0.5 + (health/100), 1.5, 0.01]} scale={[health/50, 1, 1]}>
         <planeGeometry args={[1, 0.1]} />
         <meshBasicMaterial color="#cc0000" />
      </mesh>

      {/* Wolf Body - More detailed */}
      <group>
        {/* Main body */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <capsuleGeometry args={[0.25, 0.8, 4, 8]} />
          <meshStandardMaterial 
            color={isAggro ? "#3d3d3d" : "#4a4a4a"} 
            roughness={0.9}
            metalness={0}
          />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.6, 0.55]} castShadow>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.85} />
        </mesh>
        {/* Snout */}
        <mesh position={[0, 0.55, 0.75]} rotation={[Math.PI/6, 0, 0]} castShadow>
          <coneGeometry args={[0.1, 0.25, 6]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
        </mesh>
        {/* Ears */}
        <mesh position={[0.12, 0.78, 0.45]} rotation={[0.3, 0.2, 0.3]} castShadow>
          <coneGeometry args={[0.06, 0.15, 4]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.85} />
        </mesh>
        <mesh position={[-0.12, 0.78, 0.45]} rotation={[0.3, -0.2, -0.3]} castShadow>
          <coneGeometry args={[0.06, 0.15, 4]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.85} />
        </mesh>
        {/* Eyes - glowing red when aggro */}
        <mesh position={[0.08, 0.65, 0.7]}>
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshStandardMaterial 
            color={isAggro ? "#ff0000" : "#ffcc00"} 
            emissive={isAggro ? "#ff0000" : "#aa6600"}
            emissiveIntensity={isAggro ? 2 : 0.5}
          />
        </mesh>
        <mesh position={[-0.08, 0.65, 0.7]}>
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshStandardMaterial 
            color={isAggro ? "#ff0000" : "#ffcc00"} 
            emissive={isAggro ? "#ff0000" : "#aa6600"}
            emissiveIntensity={isAggro ? 2 : 0.5}
          />
        </mesh>
        {/* Legs */}
        <mesh position={[0.15, 0.15, 0.25]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.35, 6]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.15, 0.15, 0.25]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.35, 6]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
        </mesh>
        <mesh position={[0.15, 0.15, -0.25]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.35, 6]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.15, 0.15, -0.25]} castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.35, 6]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
        </mesh>
        {/* Tail */}
        <mesh position={[0, 0.5, -0.55]} rotation={[0.8, 0, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.02, 0.4, 6]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

function Bear({ position }: { position: [number, number, number] }) {
  const ref = useRef<any>(null);
  const { camera } = useThree();
  const { updateStats, addItem } = useStore();
  const [dead, setDead] = useState(false);
  const [health, setHealth] = useState(150);
  const lastAttack = useRef(0);
  const [isAggro, setIsAggro] = useState(false);

  useEffect(() => {
    if(ref.current) {
      ref.current.userData = { 
        type: 'enemy',
        takeDamage: (amount: number) => {
          setHealth(prev => {
            const newHealth = prev - amount;
            if(newHealth <= 0) {
              setDead(true);
              addItem("Meat", "consumable", 5);
              addItem("Hide", "resource", 3);
              addItem("Bone", "resource", 2);
            }
            return newHealth;
          });
          ref.current.scale.setScalar(0.9);
          setTimeout(() => ref.current?.scale.setScalar(1), 100);
        }
      };
    }
  }, []);

  useFrame((state) => {
    if (!ref.current || dead) return;
    const playerPos = camera.position;
    const bearPos = ref.current.position;
    const dist = playerPos.distanceTo(bearPos);
    setIsAggro(dist < 12);

    if (dist < 12 && dist > 2) {
      const dir = playerPos.clone().sub(bearPos).normalize();
      bearPos.add(dir.multiplyScalar(0.03));
      ref.current.lookAt(playerPos.x, bearPos.y, playerPos.z);
    }

    if (dist < 2.5) {
      const now = state.clock.getElapsedTime();
      if (now - lastAttack.current > 2) {
        updateStats({ health: -25 });
        lastAttack.current = now;
      }
    }
  });

  if (dead) return null;

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 2, 0]}>
        <planeGeometry args={[1.2, 0.12]} />
        <meshBasicMaterial color="#330000" transparent opacity={0.8} />
      </mesh>
      <mesh position={[-0.6 + (health/250), 2, 0.01]} scale={[health/150, 1, 1]}>
        <planeGeometry args={[1.2, 0.12]} />
        <meshBasicMaterial color="#cc0000" />
      </mesh>

      <group>
        <mesh position={[0, 0.7, 0]} castShadow>
          <capsuleGeometry args={[0.5, 1.2, 4, 8]} />
          <meshStandardMaterial color={isAggro ? "#4a3a2a" : "#5a4a3a"} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.9, 0.8]} castShadow>
          <sphereGeometry args={[0.4, 8, 8]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
        </mesh>
        <mesh position={[0.15, 1.1, 0.7]} castShadow>
          <sphereGeometry args={[0.12, 6, 6]} />
          <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.15, 1.1, 0.7]} castShadow>
          <sphereGeometry args={[0.12, 6, 6]} />
          <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
        </mesh>
        <mesh position={[0.25, 0.2, 0.4]} castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.5, 6]} />
          <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.25, 0.2, 0.4]} castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.5, 6]} />
          <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
        </mesh>
        <mesh position={[0.25, 0.2, -0.4]} castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.5, 6]} />
          <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.25, 0.2, -0.4]} castShadow>
          <cylinderGeometry args={[0.08, 0.06, 0.5, 6]} />
          <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

function Boar({ position }: { position: [number, number, number] }) {
  const ref = useRef<any>(null);
  const { camera } = useThree();
  const { updateStats, addItem } = useStore();
  const [dead, setDead] = useState(false);
  const [health, setHealth] = useState(60);
  const lastAttack = useRef(0);
  const [isAggro, setIsAggro] = useState(false);

  useEffect(() => {
    if(ref.current) {
      ref.current.userData = { 
        type: 'enemy',
        takeDamage: (amount: number) => {
          setHealth(prev => {
            const newHealth = prev - amount;
            if(newHealth <= 0) {
              setDead(true);
              addItem("Meat", "consumable", 3);
              addItem("Hide", "resource", 1);
            }
            return newHealth;
          });
          ref.current.scale.setScalar(0.9);
          setTimeout(() => ref.current?.scale.setScalar(1), 100);
        }
      };
    }
  }, []);

  useFrame((state) => {
    if (!ref.current || dead) return;
    const playerPos = camera.position;
    const boarPos = ref.current.position;
    const dist = playerPos.distanceTo(boarPos);
    setIsAggro(dist < 8);

    if (dist < 8 && dist > 1.5) {
      const dir = playerPos.clone().sub(boarPos).normalize();
      boarPos.add(dir.multiplyScalar(0.05));
      ref.current.lookAt(playerPos.x, boarPos.y, playerPos.z);
    }

    if (dist < 2) {
      const now = state.clock.getElapsedTime();
      if (now - lastAttack.current > 1) {
        updateStats({ health: -10 });
        lastAttack.current = now;
      }
    }
  });

  if (dead) return null;

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 1, 0]}>
        <planeGeometry args={[0.8, 0.1]} />
        <meshBasicMaterial color="#330000" transparent opacity={0.8} />
      </mesh>
      <mesh position={[-0.4 + (health/150), 1, 0.01]} scale={[health/60, 1, 1]}>
        <planeGeometry args={[0.8, 0.1]} />
        <meshBasicMaterial color="#cc0000" />
      </mesh>

      <group>
        <mesh position={[0, 0.35, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.5, 4, 8]} />
          <meshStandardMaterial color={isAggro ? "#5a4a3a" : "#6a5a4a"} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.4, 0.4]} castShadow>
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshStandardMaterial color="#5a4a3a" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.35, 0.55]} rotation={[Math.PI/4, 0, 0]} castShadow>
          <coneGeometry args={[0.08, 0.2, 6]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
        </mesh>
        <mesh position={[0.12, 0.1, 0.15]} castShadow>
          <cylinderGeometry args={[0.04, 0.03, 0.25, 6]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.12, 0.1, 0.15]} castShadow>
          <cylinderGeometry args={[0.04, 0.03, 0.25, 6]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
        </mesh>
        <mesh position={[0.12, 0.1, -0.15]} castShadow>
          <cylinderGeometry args={[0.04, 0.03, 0.25, 6]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.12, 0.1, -0.15]} castShadow>
          <cylinderGeometry args={[0.04, 0.03, 0.25, 6]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

function Deer({ position }: { position: [number, number, number] }) {
  const ref = useRef<any>(null);
  const { camera } = useThree();
  const { addItem } = useStore();
  const [dead, setDead] = useState(false);
  const [health, setHealth] = useState(40);
  const [fleeing, setFleeing] = useState(false);

  useEffect(() => {
    if(ref.current) {
      ref.current.userData = { 
        type: 'enemy',
        takeDamage: (amount: number) => {
          setHealth(prev => {
            const newHealth = prev - amount;
            if(newHealth <= 0) {
              setDead(true);
              addItem("Meat", "consumable", 4);
              addItem("Hide", "resource", 2);
              addItem("Bone", "resource", 1);
            }
            return newHealth;
          });
          setFleeing(true);
        }
      };
    }
  }, []);

  useFrame(() => {
    if (!ref.current || dead) return;
    const playerPos = camera.position;
    const deerPos = ref.current.position;
    const dist = playerPos.distanceTo(deerPos);

    if (dist < 10 || fleeing) {
      const dir = deerPos.clone().sub(playerPos).normalize();
      deerPos.add(dir.multiplyScalar(0.08));
      ref.current.lookAt(playerPos.x, deerPos.y, playerPos.z);
      ref.current.rotateY(Math.PI);
    }
  });

  if (dead) return null;

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 1.5, 0]}>
        <planeGeometry args={[0.6, 0.08]} />
        <meshBasicMaterial color="#002200" transparent opacity={0.8} />
      </mesh>
      <mesh position={[-0.3 + (health/133), 1.5, 0.01]} scale={[health/40, 1, 1]}>
        <planeGeometry args={[0.6, 0.08]} />
        <meshBasicMaterial color="#00aa00" />
      </mesh>

      <group>
        <mesh position={[0, 0.6, 0]} castShadow>
          <capsuleGeometry args={[0.15, 0.5, 4, 8]} />
          <meshStandardMaterial color="#8B7355" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.9, 0.3]} castShadow>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshStandardMaterial color="#7a6345" roughness={0.85} />
        </mesh>
        <mesh position={[0.06, 1.05, 0.25]} rotation={[-0.3, 0.2, 0]} castShadow>
          <coneGeometry args={[0.03, 0.15, 4]} />
          <meshStandardMaterial color="#5a4335" roughness={0.9} />
        </mesh>
        <mesh position={[-0.06, 1.05, 0.25]} rotation={[-0.3, -0.2, 0]} castShadow>
          <coneGeometry args={[0.03, 0.15, 4]} />
          <meshStandardMaterial color="#5a4335" roughness={0.9} />
        </mesh>
        <mesh position={[0.08, 0.15, 0.15]} castShadow>
          <cylinderGeometry args={[0.025, 0.02, 0.35, 6]} />
          <meshStandardMaterial color="#6a5345" roughness={0.9} />
        </mesh>
        <mesh position={[-0.08, 0.15, 0.15]} castShadow>
          <cylinderGeometry args={[0.025, 0.02, 0.35, 6]} />
          <meshStandardMaterial color="#6a5345" roughness={0.9} />
        </mesh>
        <mesh position={[0.08, 0.15, -0.15]} castShadow>
          <cylinderGeometry args={[0.025, 0.02, 0.35, 6]} />
          <meshStandardMaterial color="#6a5345" roughness={0.9} />
        </mesh>
        <mesh position={[-0.08, 0.15, -0.15]} castShadow>
          <cylinderGeometry args={[0.025, 0.02, 0.35, 6]} />
          <meshStandardMaterial color="#6a5345" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.6, -0.35]} rotation={[0.5, 0, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.01, 0.15, 4]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

function Ground({ onPlace }: { onPlace: (pos: Vector3) => void }) {
  const texture = useTexture(grassTextureUrl);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(200, 200);
  texture.anisotropy = 16;
  
  const { placementMode } = useStore();
  const [hoverPos, setHoverPos] = useState<Vector3 | null>(null);

  return (
    <>
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, -0.5, 0]} 
        receiveShadow
        onPointerMove={(e) => {
          if (placementMode) {
             setHoverPos(e.point);
          }
        }}
        onPointerOut={() => setHoverPos(null)}
        onClick={(e) => {
           if (placementMode && e.point) {
             e.stopPropagation();
             onPlace(e.point);
           }
        }}
      >
        <planeGeometry args={[500, 500, 128, 128]} />
        <meshStandardMaterial 
          map={texture} 
          color="#5a7a3a"
          roughness={0.95}
          metalness={0}
        />
      </mesh>
      
      {/* Placement Ghost with glow effect */}
      {placementMode && hoverPos && (
        <group position={[Math.round(hoverPos.x), 0.5, Math.round(hoverPos.z)]}>
          <mesh>
            <boxGeometry args={[2, 2, 2]} />
            <meshStandardMaterial 
              color={placementMode.includes("Wood") ? "#8B4513" : "#666666"} 
              transparent 
              opacity={0.6}
              emissive={placementMode.includes("Wood") ? "#442200" : "#333333"}
              emissiveIntensity={0.5}
            />
          </mesh>
          <mesh scale={1.05}>
            <boxGeometry args={[2, 2, 2]} />
            <meshBasicMaterial 
              color="#00ff00" 
              transparent 
              opacity={0.2}
              wireframe
            />
          </mesh>
        </group>
      )}
    </>
  );
}

function ResourceNode({ position, type, onClick }: { position: [number, number, number], type: 'tree' | 'rock' | 'iron', onClick: () => void }) {
  const texture = useTexture(type === 'tree' ? woodTextureUrl : stoneTextureUrl);
  const [hovered, setHover] = useState(false);
  const { placementMode } = useStore();
  
  if (placementMode) return null; // Don't block raycast when placing

  const color = type === 'iron' ? "#A0522D" : (hovered ? "orange" : "white");

  return (
    <mesh 
      position={position} 
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      castShadow
    >
      <boxGeometry args={[1, type === 'tree' ? 3 : 1, 1]} />
      <meshStandardMaterial map={texture} color={color} />
    </mesh>
  );
}

function PlacedStructure({ position, type, id }: { position: [number, number, number], type: string, id: string }) {
  const texture = useTexture(type.includes("Wood") ? woodTextureUrl : stoneTextureUrl);
  const { setOpenContainerId } = useStore();
  const [hovered, setHover] = useState(false);

  // Interaction for Chests and Furnaces
  const handleClick = (e: any) => {
    if (type.includes("Chest") || type.includes("Furnace")) {
        e.stopPropagation();
        setOpenContainerId(id);
    }
  };
  
  const isChest = type.includes("Chest");
  const isFurnace = type.includes("Furnace");

  return (
    <mesh 
      position={position} 
      castShadow 
      receiveShadow
      onClick={handleClick}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      <boxGeometry args={isChest ? [1, 0.8, 0.6] : (isFurnace ? [1, 1.5, 1] : [2, 2, 2])} />
      <meshStandardMaterial 
        map={texture} 
        color={(hovered && (isChest || isFurnace)) ? "#ccc" : (isFurnace ? "#555" : "white")} 
      />
    </mesh>
  );
}

function GameUI({ inventoryOpen, setInventoryOpen }: { inventoryOpen: boolean, setInventoryOpen: (v: boolean) => void }) {
  const { language, user, inventory, recipes, craftItem, placementMode, setPlacementMode, consumeItem, survivalStats, selectedSlot, setSelectedSlot, openContainerId, setOpenContainerId, containers, updateContainer, addItem, removeItem, getInventoryWeight, getMaxCarryWeight, isOverencumbered } = useStore();
  const t = translations[language].rpg.ui;
  const [activeTab, setActiveTab] = useState<'inventory' | 'crafting'>('inventory');

  // Handle Container Transfer (Simplified for mockup)
  const handleTakeFromContainer = (itemId: string) => {
    if (!openContainerId) return;
    const containerItems = containers[openContainerId] || [];
    const item = containerItems.find(i => i.id === itemId);
    if (item) {
        addItem(item.name, item.type, item.count);
        updateContainer(openContainerId, containerItems.filter(i => i.id !== itemId));
    }
  };

  const smeltIron = () => {
     if (!openContainerId) return;
     const containerItems = containers[openContainerId] || [];
     
     // Check for Iron Ore + Wood (Fuel)
     const ore = containerItems.find(i => i.name === "Iron Ore");
     const fuel = containerItems.find(i => i.name === "Wood");
     
     if (ore && fuel && ore.count >= 1 && fuel.count >= 1) {
         // Consume 1 ore + 1 wood
         let newItems = [...containerItems];
         
         // Update ore
         const oreIdx = newItems.findIndex(i => i.id === ore.id);
         if (newItems[oreIdx].count > 1) {
             newItems[oreIdx] = { ...newItems[oreIdx], count: newItems[oreIdx].count - 1 };
         } else {
             newItems.splice(oreIdx, 1);
         }
         
         // Update fuel (re-find index as splice might shift)
         const fuelIdx = newItems.findIndex(i => i.name === "Wood");
         if (newItems[fuelIdx].count > 1) {
             newItems[fuelIdx] = { ...newItems[fuelIdx], count: newItems[fuelIdx].count - 1 };
         } else {
             newItems.splice(fuelIdx, 1);
         }
         
         // Add Ingot
         const existingIngot = newItems.find(i => i.name === "Iron Ingot");
         if (existingIngot) {
             const ingotIdx = newItems.findIndex(i => i.id === existingIngot.id);
             newItems[ingotIdx] = { ...newItems[ingotIdx], count: newItems[ingotIdx].count + 1 };
         } else {
             newItems.push({ id: Math.random().toString(), name: "Iron Ingot", count: 1, type: 'resource', weight: 2.5 });
         }
         
         updateContainer(openContainerId, newItems);
     }
  };
  
  // Determine container type by checking if we have a way to track structure types by ID
  // For this mockup, let's assume if it's open, it's generic, but we can add specific UI for Furnace
  // We don't have structure type in store by ID easily, but we can infer or just show "Container"
  // Let's make the Furnace UI appear if the open container contains ore/fuel or is empty?
  // A better way is to pass the type when opening. But store only holds ID.
  // We'll just show a "SMELT" button if it looks like a furnace (has ore/fuel) or just generic "SMELT" button in all containers for now as a prototype feature.
  // Actually, let's just add the SMELT button always visible in container view for simplicity in prototype.

  if (openContainerId) {
      const containerItems = containers[openContainerId] || [];
      return (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center pointer-events-auto">
             <div className="bg-stone-900 border-2 border-stone-700 rounded-lg max-w-4xl w-full text-stone-200 flex flex-col h-[500px]">
                <div className="flex justify-between items-center p-6 border-b border-stone-700">
                    <h2 className="text-2xl font-display text-primary">CONTAINER</h2>
                    <div className="flex gap-4">
                        <Button onClick={smeltIron} className="bg-orange-700 hover:bg-orange-600">
                            <Flame className="w-4 h-4 mr-2" />
                            SMELT (1 Ore + 1 Wood)
                        </Button>
                        <button onClick={() => setOpenContainerId(null)} className="text-stone-500 hover:text-white">CLOSE [ESC]</button>
                    </div>
                </div>
                <div className="p-8 grid grid-cols-2 gap-8 h-full overflow-hidden">
                    {/* Container Slots */}
                    <div className="bg-black/50 p-4 rounded border border-stone-800">
                        <h3 className="mb-4 text-stone-400">CONTENTS</h3>
                        <div className="grid grid-cols-5 gap-2">
                            {containerItems.map((item, i) => (
                                <div 
                                    key={i} 
                                    className="aspect-square bg-stone-800 border border-stone-600 hover:border-primary cursor-pointer flex flex-col items-center justify-center p-1"
                                    onClick={() => handleTakeFromContainer(item.id)}
                                >
                                    {item.name.includes("Ingot") ? <div className="w-5 h-5 bg-zinc-400 rounded-sm" /> : <Box className="w-5 h-5 text-amber-700" />}
                                    <span className="text-[10px] mt-1 text-center leading-none">{item.name}</span>
                                    <span className="text-xs font-bold">{item.count}</span>
                                </div>
                            ))}
                            {containerItems.length === 0 && <div className="col-span-5 text-stone-600 text-center py-4">Empty</div>}
                        </div>
                    </div>

                    {/* Inventory Slots (Simplified view) */}
                    <div className="bg-black/50 p-4 rounded border border-stone-800">
                        <h3 className="mb-4 text-stone-400">INVENTORY</h3>
                        <div className="grid grid-cols-5 gap-2">
                             {inventory.map((item, i) => (
                                <div 
                                    key={i} 
                                    className="aspect-square bg-stone-800 border border-stone-600 hover:border-primary cursor-pointer flex flex-col items-center justify-center p-1"
                                    onClick={() => {
                                        // Add to container
                                        const newContainerItems = [...containerItems];
                                        const existing = newContainerItems.find(x => x.name === item.name);
                                        
                                        if (existing) {
                                            const idx = newContainerItems.findIndex(x => x.id === existing.id);
                                            newContainerItems[idx] = { ...newContainerItems[idx], count: newContainerItems[idx].count + item.count };
                                        } else {
                                            newContainerItems.push(item);
                                        }
                                        
                                        updateContainer(openContainerId, newContainerItems);
                                        removeItem(item.id, item.count);
                                    }}
                                >
                                    <Box className="w-5 h-5 text-amber-700" />
                                    <span className="text-[10px] mt-1 text-center leading-none">{item.name}</span>
                                    <span className="text-xs font-bold">{item.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
             </div>
        </div>
      );
  }

  if (inventoryOpen) {
    return (
      <div className="absolute inset-0 bg-black/80 flex items-center justify-center pointer-events-auto">
        <div className="bg-stone-900 border-2 border-stone-700 rounded-lg max-w-4xl w-full text-stone-200 flex flex-col h-[600px]">
           <div className="flex justify-between items-center p-6 border-b border-stone-700">
             <div className="flex gap-4">
               <button 
                 onClick={() => setActiveTab('inventory')}
                 className={cn("text-2xl font-display transition-colors", activeTab === 'inventory' ? "text-primary" : "text-stone-500 hover:text-stone-300")}
               >
                 INVENTORY
               </button>
               <button 
                 onClick={() => setActiveTab('crafting')}
                 className={cn("text-2xl font-display transition-colors", activeTab === 'crafting' ? "text-primary" : "text-stone-500 hover:text-stone-300")}
               >
                 CRAFTING
               </button>
             </div>
             <button onClick={() => setInventoryOpen(false)} className="text-stone-500 hover:text-white">CLOSE [TAB]</button>
           </div>
           
           <div className="p-8 flex-1 overflow-auto">
             {activeTab === 'inventory' ? (
               <div className="grid grid-cols-2 gap-8 h-full">
                 {/* Character Paper Doll */}
                 <div className="bg-black/50 p-4 rounded border border-stone-800 flex items-center justify-center">
                   <div className="text-stone-600 text-center">
                     <div className="w-32 h-64 border-2 border-dashed border-stone-700 mx-auto mb-4 rounded flex items-center justify-center">
                        CHARACTER MODEL
                     </div>
                     <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 bg-stone-800 rounded">HEAD</div>
                        <div className="p-2 bg-stone-800 rounded">CHEST</div>
                        <div className="p-2 bg-stone-800 rounded">LEGS</div>
                        <div className="p-2 bg-stone-800 rounded">FEET</div>
                     </div>
                   </div>
                 </div>
                 
                 {/* Grid */}
                 <div className="grid grid-cols-5 gap-2 content-start">
                   {Array.from({ length: 25 }).map((_, i) => {
                     const item = inventory[i];
                     return (
                       <div 
                        key={i} 
                        className="aspect-square bg-stone-800 border border-stone-600 hover:border-primary cursor-pointer relative group"
                        onContextMenu={(e) => {
                          e.preventDefault();
                          if(item) consumeItem(item.id);
                        }}
                       >
                          {item && (
                            <div className="w-full h-full flex flex-col items-center justify-center p-1">
                              {item.type === 'tool' && <Pickaxe className="w-6 h-6 text-stone-400" />}
                              {item.type === 'resource' && <Box className="w-6 h-6 text-amber-700" />}
                              {item.type === 'building' && <Construction className="w-6 h-6 text-blue-400" />}
                              
                              <span className="text-[10px] text-center leading-none mt-1 truncate w-full">{item.name}</span>
                              <span className="absolute bottom-1 right-1 text-xs font-bold text-white bg-black/50 px-1 rounded">{item.count}</span>
                              
                              <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] pointer-events-none transition-opacity">
                                {item.name === "Bread" ? "R-CLICK TO EAT" : ""}
                              </div>
                            </div>
                          )}
                       </div>
                     )
                   })}
                 </div>
               </div>
             ) : (
               <div className="grid grid-cols-2 gap-4">
                  {recipes.map((recipe) => {
                    const canCraft = recipe.ingredients.every(ing => {
                      const item = inventory.find(i => i.name === ing.name);
                      return item && item.count >= ing.count;
                    });

                    return (
                      <div key={recipe.name} className="p-4 bg-stone-800 border border-stone-700 rounded flex justify-between items-center">
                        <div>
                          <div className="font-bold text-primary">{recipe.name}</div>
                          <div className="text-xs text-stone-400">
                            Requires: {recipe.ingredients.map(ing => `${ing.count}x ${ing.name}`).join(", ")}
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          disabled={!canCraft} 
                          onClick={() => craftItem(recipe)}
                          className={canCraft ? "bg-primary hover:bg-primary/90" : "bg-stone-700 text-stone-500"}
                        >
                          CRAFT
                        </Button>
                      </div>
                    )
                  })}
               </div>
             )}
           </div>
        </div>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top Left: Character Info */}
      <div className="absolute top-4 left-4 p-4 bg-black/40 backdrop-blur-sm border border-white/10 rounded text-white">
        <h3 className="font-display text-primary">{user?.nickname || "Survivor"}</h3>
        <p className="text-xs text-muted-foreground">{t.level}</p>
        {placementMode && (
          <div className="mt-2 text-yellow-400 animate-pulse font-bold">
            PLACEMENT MODE: {placementMode}
            <br/>
            <span className="text-xs font-normal text-white">Click to build • Right Click to cancel</span>
          </div>
        )}
      </div>

      {/* Bottom Left: Vitals */}
      <div className="absolute bottom-4 left-4 w-72 space-y-1.5 p-4 bg-black/40 backdrop-blur-sm border border-white/10 rounded">
        <div>
          <div className="flex justify-between text-xs text-white mb-0.5">
            <span>{t.health}</span>
            <span>{Math.round(survivalStats.health)}/{survivalStats.maxHealth}</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${(survivalStats.health / survivalStats.maxHealth) * 100}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-white mb-0.5">
            <span>{t.stamina}</span>
            <span>{Math.round(survivalStats.stamina)}/{survivalStats.maxStamina}</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-yellow-500 transition-all duration-300" style={{ width: `${(survivalStats.stamina / survivalStats.maxStamina) * 100}%` }} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <div className="flex justify-between text-xs text-white mb-0.5">
              <span>{t.thirst}</span>
              <span>{Math.round(survivalStats.thirst)}%</span>
            </div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${survivalStats.thirst}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs text-white mb-0.5">
              <span>{t.hunger}</span>
              <span>{Math.round(survivalStats.hunger)}%</span>
            </div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-orange-500 transition-all duration-300" style={{ width: `${survivalStats.hunger}%` }} />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div>
            <div className="flex justify-between text-[10px] text-white mb-0.5">
              <span>{t.blood}</span>
              <span>{Math.round(survivalStats.blood)}%</span>
            </div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-rose-800 transition-all duration-300" style={{ width: `${survivalStats.blood}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-white mb-0.5">
              <span>{t.sanity}</span>
              <span>{Math.round(survivalStats.sanity)}%</span>
            </div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 transition-all duration-300" style={{ width: `${survivalStats.sanity}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-white mb-0.5">
              <span>{t.temperature}</span>
              <span>{survivalStats.temperature.toFixed(1)}°C</span>
            </div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full transition-all duration-300" 
                style={{ 
                  width: `${((survivalStats.temperature - 30) / 15) * 100}%`,
                  backgroundColor: survivalStats.temperature < 35 ? '#3b82f6' : survivalStats.temperature > 39 ? '#ef4444' : '#22c55e'
                }} 
              />
            </div>
          </div>
        </div>
        <div className={cn("flex justify-between text-xs pt-1", isOverencumbered() ? "text-red-400 font-bold" : "text-white")}>
          <span>{t.weight}: {getInventoryWeight().toFixed(1)} / {getMaxCarryWeight()}</span>
          {isOverencumbered() && <span className="animate-pulse">{t.overencumbered}</span>}
        </div>
      </div>

      {/* Center: Crosshair */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-white/80 rounded-full" />
      
      {/* Bottom Center: Hotbar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-black/60 border border-white/10 rounded pointer-events-auto">
        {[1, 2, 3, 4, 5].map((i) => {
          const slotIndex = i - 1;
          const item = inventory[slotIndex];
          const isActive = slotIndex === selectedSlot;
          const isPlacementActive = placementMode && item && item.name === placementMode;

          return (
            <div 
              key={i} 
              onClick={() => {
                setSelectedSlot(slotIndex);
                if (item && item.type === 'building') {
                   setPlacementMode(isPlacementActive ? null : item.name);
                } else {
                   setPlacementMode(null);
                }
              }}
              className={cn(
                "w-12 h-12 border bg-black/40 hover:bg-white/10 transition-colors flex items-center justify-center text-white/50 font-mono text-sm cursor-pointer",
                (isActive || isPlacementActive) ? "border-primary bg-primary/20" : "border-white/20"
              )}
            >
              {item ? (
                <div className="flex flex-col items-center">
                   {item.type === 'tool' && <Pickaxe className="w-4 h-4" />}
                   {item.type === 'resource' && <Box className="w-4 h-4" />}
                   {item.type === 'building' && <Construction className="w-4 h-4 text-blue-400" />}
                   <span className="text-[9px]">{item.count}</span>
                </div>
              ) : i}
            </div>
          )
        })}
      </div>

      {/* Helper Text */}
      <div className="absolute top-1/2 left-1/2 translate-y-8 -translate-x-1/2 text-white/50 text-xs font-mono">
        [WASD] Move &nbsp; [Click] Gather &nbsp; [TAB] Inventory/Crafting
      </div>
    </div>
  );
}

function DayNightCycle({ onSunPositionChange }: { onSunPositionChange?: (pos: [number, number, number]) => void }) {
  const [sunPos, setSunPos] = useState<[number, number, number]>([100, 50, 100]);
  
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime() * 0.05;
    const newPos: [number, number, number] = [
      Math.sin(time) * 100, 
      Math.cos(time) * 60 + 20, 
      Math.cos(time) * 100
    ];
    setSunPos(newPos);
    onSunPositionChange?.(newPos);
  });

  const sunHeight = sunPos[1];
  const isNight = sunHeight < 0;

  return (
    <>
      <Sky 
        sunPosition={sunPos}
        turbidity={isNight ? 20 : 8}
        rayleigh={isNight ? 0.1 : 2}
        mieCoefficient={isNight ? 0.001 : 0.005}
        mieDirectionalG={0.8}
      />
      {isNight && <Stars radius={300} depth={60} count={3000} factor={7} fade speed={1} />}
    </>
  );
}

function SurvivalSystem() {
  const { updateStats } = useStore();
  
  useEffect(() => {
    const interval = setInterval(() => {
      // Drain stats over time
      updateStats({
        thirst: -0.5,
        hunger: -0.2,
        stamina: 1 // Regen stamina passively
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return null;
}

export default function GamePage() {
  const [, setLocation] = useLocation();
  const { user, addItem, placementMode, setPlacementMode, removeItem, inventory, stats, updateStats, openContainerId, setOpenContainerId } = useStore();
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [structures, setStructures] = useState<{pos: [number, number, number], type: string, id: string}[]>([]);
  
  // Combat State
  const [isAttacking, setIsAttacking] = useState(false);
  const lastAttackTime = useRef(0);
  
  // Scene Refs for Raycasting
  const sceneRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);

  useEffect(() => {
    // Redirect if not logged in (mock protection)
    if (!user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const handleAttack = () => {
    const now = Date.now();
    if (now - lastAttackTime.current < ATTACK_COOLDOWN) return;
    
    setIsAttacking(true);
    lastAttackTime.current = now;
    
    // Play sound (mock)
    // const audio = new Audio('/swing.mp3'); audio.play();

    setTimeout(() => setIsAttacking(false), 200);
  };

  const handleAttackHit = () => {
     // Raycast from camera center
     if (!cameraRef.current || !sceneRef.current) return;
     
     const raycaster = new Raycaster();
     raycaster.setFromCamera(new Vector2(0, 0), cameraRef.current);
     
     const intersects = raycaster.intersectObjects(sceneRef.current.children, true);
     
     for (const hit of intersects) {
        if (hit.distance > ATTACK_RANGE) continue;
        
        // Check what we hit
        // Traverse up to find object with userData
        let obj: any = hit.object;
        while(obj) {
            if (obj.userData?.type === 'enemy') {
                obj.userData.takeDamage(25); // Deal 25 damage
                break;
            }
            if (obj.userData?.type === 'resource') {
                // Already handled by click, but could move gathering here for consistency
                // For now, let's keep gathering on click for resources
                break;
            }
            obj = obj.parent;
        }
     }
  };

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && !inventoryOpen && !placementMode && !openContainerId) {
        handleAttack();
      }
    };
    window.addEventListener('mousedown', handleMouseDown);
    return () => window.removeEventListener('mousedown', handleMouseDown);
  }, [inventoryOpen, placementMode, openContainerId]);

  // Death Handling
  if (stats.health <= 0) {
      return (
          <div className="w-full h-screen bg-black flex items-center justify-center flex-col text-red-600 z-50">
              <h1 className="text-9xl font-display font-black mb-8 animate-pulse">YOU DIED</h1>
              <p className="text-stone-400 mb-8">You succumbed to the harsh world.</p>
              <Button 
                className="bg-white text-black hover:bg-stone-200 text-xl px-8 py-6"
                onClick={() => {
                    updateStats({ health: 100, hunger: 100, thirst: 100, stamina: 100 });
                    // Ideally reset position too
                }}
              >
                  RESPAWN
              </Button>
          </div>
      )
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Tab') {
        e.preventDefault();
        setInventoryOpen(prev => !prev);
        setPlacementMode(null);
        setOpenContainerId(null);
      }
      if (e.code === 'Escape') {
         if (placementMode) setPlacementMode(null);
         if (openContainerId) setOpenContainerId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [placementMode, openContainerId]);

  const handlePlace = (point: Vector3) => {
    if (!placementMode) return;
    
    // Check if we still have the item
    const item = inventory.find(i => i.name === placementMode);
    if (!item || item.count <= 0) {
      setPlacementMode(null);
      return;
    }

    const pos: [number, number, number] = [Math.round(point.x), 0, Math.round(point.z)];
    
    // Add structure
    setStructures(prev => [...prev, { pos, type: placementMode, id: Math.random().toString(36).substr(2, 9) }]);
    
    // Remove one item
    removeItem(item.id, 1);

    // If no more items, exit placement mode
    if (item.count <= 1) {
      setPlacementMode(null);
    }
  };

  const [sunPosition, setSunPosition] = useState<[number, number, number]>([100, 50, 100]);

  return (
    <div className="w-full h-screen bg-black relative">
      <Canvas 
        shadows={{ type: PCFSoftShadowMap }}
        camera={{ position: [0, 2, 5], fov: 75, near: 0.1, far: 1000 }} 
        onCreated={({ camera, scene, gl }) => { 
          cameraRef.current = camera; 
          sceneRef.current = scene;
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
        }}
        gl={{ antialias: true, alpha: false }}
      >
        <AtmosphericFog />
        <DayNightCycle onSunPositionChange={setSunPosition} />
        <SceneLighting sunPosition={sunPosition} />
        
        <Ground onPlace={handlePlace} />
        
        <Player isAttacking={isAttacking} onAttackHit={handleAttackHit} />
        <HeldItem isAttacking={isAttacking} />
        
        {/* Enemies and Animals */}
        <Wolf position={[10, 0, 10]} />
        <Wolf position={[-15, 0, 5]} />
        <Bear position={[25, 0, -20]} />
        <Bear position={[-30, 0, 15]} />
        <Boar position={[15, 0, -10]} />
        <Boar position={[-10, 0, -15]} />
        <Boar position={[20, 0, 5]} />
        <Deer position={[-5, 0, -20]} />
        <Deer position={[30, 0, -5]} />
        <Deer position={[-20, 0, -25]} />

        {/* Structures */}
        {structures.map((s, i) => (
          <PlacedStructure key={i} position={s.pos} type={s.type} id={s.id} />
        ))}

        {/* Trees with realistic models */}
        <RealisticTree position={[0, 0, -5]} onClick={() => addItem("Wood", "resource", 5)} />
        <RealisticTree position={[4, 0, -8]} onClick={() => addItem("Wood", "resource", 5)} />
        <RealisticTree position={[-4, 0, -3]} onClick={() => addItem("Wood", "resource", 5)} />
        <RealisticTree position={[-8, 0, -12]} onClick={() => addItem("Wood", "resource", 5)} />
        <RealisticTree position={[12, 0, -6]} onClick={() => addItem("Wood", "resource", 5)} />
        <RealisticTree position={[6, 0, -15]} onClick={() => addItem("Wood", "resource", 5)} />
        
        {/* Rocks with realistic models */}
        <RealisticRock position={[2, -0.3, -3]} type="rock" onClick={() => addItem("Stone", "resource", 2)} />
        <RealisticRock position={[-2, -0.3, -6]} type="rock" onClick={() => addItem("Stone", "resource", 2)} />
        <RealisticRock position={[5, -0.3, -2]} type="rock" onClick={() => addItem("Stone", "resource", 2)} />
        <RealisticRock position={[-6, -0.3, -10]} type="rock" onClick={() => addItem("Stone", "resource", 2)} />
        
        {/* Iron ore deposits */}
        <RealisticRock position={[8, -0.3, -5]} type="iron" onClick={() => addItem("Iron Ore", "resource", 2)} />
        <RealisticRock position={[-8, -0.3, -8]} type="iron" onClick={() => addItem("Iron Ore", "resource", 2)} />
        <RealisticRock position={[15, -0.3, -12]} type="iron" onClick={() => addItem("Iron Ore", "resource", 2)} />
        
        {/* Ambient particles for atmosphere */}
        <Sparkles count={100} scale={50} size={2} speed={0.3} opacity={0.3} color="#ffffcc" />

        {/* Only enable pointer lock if inventory is CLOSED */}
        {!inventoryOpen && !placementMode && <PointerLockControls />}
        
        {/* Post-processing effects */}
        <PostProcessingEffects />
      </Canvas>
      
      <GameUI inventoryOpen={inventoryOpen} setInventoryOpen={setInventoryOpen} />
      <SurvivalSystem />

      <div className="absolute top-4 right-4 pointer-events-auto z-50">
        <Button variant="destructive" size="sm" onClick={() => setLocation("/")}>
          EXIT GAME
        </Button>
      </div>
      
      {!inventoryOpen && !placementMode && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-white/50 text-sm animate-pulse">
          CLICK TO CAPTURE MOUSE
        </div>
      )}
    </div>
  );
}
