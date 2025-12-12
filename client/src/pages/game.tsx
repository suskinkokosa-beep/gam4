import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls, Sky, Stars, useTexture } from "@react-three/drei";
import { Vector3, RepeatWrapping, Raycaster, Vector2, DoubleSide } from "three";
import { useStore } from "@/lib/store";
import { translations } from "@/lib/translations";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Loader2, Pickaxe, Axe, Backpack, Box, Hammer, Construction, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

// Assets
import grassTextureUrl from "@assets/generated_images/seamless_grass_texture_for_3d_terrain.png";
import woodTextureUrl from "@assets/generated_images/seamless_wood_texture_for_building.png";
import stoneTextureUrl from "@assets/generated_images/seamless_stone_texture_for_rocks.png";

// Game Constants
const SPEED = 5;
const ATTACK_RANGE = 2.5;
const ATTACK_COOLDOWN = 500; // ms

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

  // Expose damage method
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
                // Hit effect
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

    if (dist < 15 && dist > 1.5) {
      // Chase
      const dir = playerPos.clone().sub(wolfPos).normalize();
      wolfPos.add(dir.multiplyScalar(0.04));
      ref.current.lookAt(playerPos.x, wolfPos.y, playerPos.z);
    }

    if (dist < 2) {
      // Attack
      const now = state.clock.getElapsedTime();
      if (now - lastAttack.current > 1.5) {
        updateStats({ health: -15 });
        lastAttack.current = now;
        // Attack animation (lunge)
        ref.current.translateZ(0.5);
        setTimeout(() => ref.current?.translateZ(-0.5), 200);
      }
    }
  });

  if (dead) return null;

  return (
    <group ref={ref} position={position}>
      {/* Health Bar */}
      <mesh position={[0, 1.2, 0]}>
         <planeGeometry args={[1, 0.1]} />
         <meshBasicMaterial color="red" />
      </mesh>
      <mesh position={[0, 1.2, 0.01]} scale={[health/50, 1, 1]}>
         <planeGeometry args={[1, 0.1]} />
         <meshBasicMaterial color="green" />
      </mesh>

      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.6, 0.6, 1]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>
      <mesh position={[0, 0.8, 0.4]}>
        <boxGeometry args={[0.3, 0.3, 0.4]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>
    </group>
  );
}

function Ground({ onPlace }: { onPlace: (pos: Vector3) => void }) {
  const texture = useTexture(grassTextureUrl);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(100, 100);
  const { placementMode } = useStore();
  const [hoverPos, setHoverPos] = useState<Vector3 | null>(null);

  return (
    <>
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, -2, 0]} 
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
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial map={texture} />
      </mesh>
      
      {/* Placement Ghost */}
      {placementMode && hoverPos && (
        <mesh position={[Math.round(hoverPos.x), 0, Math.round(hoverPos.z)]}>
           <boxGeometry args={[2, 2, 2]} />
           <meshStandardMaterial color={placementMode.includes("Wood") ? "brown" : "gray"} transparent opacity={0.5} />
        </mesh>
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

import { Flame } from "lucide-react";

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
  const { language, user, inventory, recipes, craftItem, placementMode, setPlacementMode, consumeItem, stats, selectedSlot, setSelectedSlot, openContainerId, setOpenContainerId, containers, updateContainer, addItem, removeItem } = useStore();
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
             newItems.push({ id: Math.random().toString(), name: "Iron Ingot", count: 1, type: 'resource' });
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
      <div className="absolute bottom-4 left-4 w-64 space-y-2 p-4 bg-black/40 backdrop-blur-sm border border-white/10 rounded">
        <div>
          <div className="flex justify-between text-xs text-white mb-1">
            <span>{t.health}</span>
            <span>{Math.round(stats.health)}%</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${stats.health}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-white mb-1">
            <span>{t.stamina}</span>
            <span>{Math.round(stats.stamina)}%</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-yellow-500 transition-all duration-300" style={{ width: `${stats.stamina}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-white mb-1">
            <span>{t.thirst}</span>
            <span>{Math.round(stats.thirst)}%</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${stats.thirst}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-white mb-1">
            <span>Hunger</span>
            <span>{Math.round(stats.hunger)}%</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-orange-500 transition-all duration-300" style={{ width: `${stats.hunger}%` }} />
          </div>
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

function DayNightCycle() {
  const [sunPos, setSunPos] = useState<[number, number, number]>([100, 20, 100]);
  
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime() * 0.1; // Speed up time
    setSunPos([Math.sin(time) * 100, Math.cos(time) * 50, Math.cos(time) * 100]);
  });

  return <Sky sunPosition={sunPos} />;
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

  return (
    <div className="w-full h-screen bg-black relative">
      <Canvas shadows camera={{ position: [0, 2, 5], fov: 75 }} onCreated={({ camera, scene }) => { cameraRef.current = camera; sceneRef.current = scene; }}>
        <DayNightCycle />
        <Stars />
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1.5} castShadow />
        
        <Ground onPlace={handlePlace} />
        
        <Player isAttacking={isAttacking} onAttackHit={handleAttackHit} />
        <HeldItem isAttacking={isAttacking} />
        
        {/* Enemies */}
        <Wolf position={[10, 0, 10]} />
        <Wolf position={[-15, 0, 5]} />

        {/* Structures */}
        {structures.map((s, i) => (
          <PlacedStructure key={i} position={s.pos} type={s.type} id={s.id} />
        ))}

        {/* Resources */}
        <ResourceNode position={[0, 1.5, -5]} type="tree" onClick={() => addItem("Wood", "resource", 5)} />
        <ResourceNode position={[4, 1.5, -8]} type="tree" onClick={() => addItem("Wood", "resource", 5)} />
        <ResourceNode position={[-4, 1.5, -3]} type="tree" onClick={() => addItem("Wood", "resource", 5)} />
        
        <ResourceNode position={[2, 0.5, -3]} type="rock" onClick={() => addItem("Stone", "resource", 2)} />
        <ResourceNode position={[-2, 0.5, -6]} type="rock" onClick={() => addItem("Stone", "resource", 2)} />
        <ResourceNode position={[5, 0.5, -2]} type="rock" onClick={() => addItem("Stone", "resource", 2)} />
        
        <ResourceNode position={[8, 0.5, -5]} type="iron" onClick={() => addItem("Iron Ore", "resource", 2)} />
        <ResourceNode position={[-8, 0.5, -8]} type="iron" onClick={() => addItem("Iron Ore", "resource", 2)} />

        {/* Only enable pointer lock if inventory is CLOSED */}
        {!inventoryOpen && !placementMode && <PointerLockControls />}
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
