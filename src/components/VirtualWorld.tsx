"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type BuildingKind = "shop" | "office" | "apartment";
type BuildingData = {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  kind: BuildingKind;
  color: string;
  sign: string;
};

const CITY_EDGE = 145;
const PLAYER_RADIUS = 0.62;

const buildings: BuildingData[] = [
  // Main shopping boulevard
  { id: "cafe", x: -18, z: -28, width: 12, depth: 10, height: 7, kind: "shop", color: "#b87955", sign: "CAFE" },
  { id: "market", x: 18, z: -28, width: 12, depth: 10, height: 8, kind: "shop", color: "#547e83", sign: "MARKET" },
  { id: "bookshop", x: -18, z: 0, width: 12, depth: 10, height: 7, kind: "shop", color: "#8c6d9c", sign: "BOOKS" },
  { id: "fashion", x: 18, z: 0, width: 12, depth: 10, height: 8, kind: "shop", color: "#a66d79", sign: "STYLE" },
  { id: "bakery", x: -18, z: 28, width: 12, depth: 10, height: 7, kind: "shop", color: "#c28c4e", sign: "BAKERY" },
  { id: "tech", x: 18, z: 28, width: 12, depth: 10, height: 9, kind: "shop", color: "#5874a0", sign: "TECH" },
  // Offices and apartments further out
  { id: "office1", x: -48, z: -48, width: 18, depth: 17, height: 27, kind: "office", color: "#53647d", sign: "NORTH TOWER" },
  { id: "office2", x: 48, z: -48, width: 18, depth: 17, height: 34, kind: "office", color: "#536b80", sign: "CITY WORKS" },
  { id: "apt1", x: -48, z: 0, width: 17, depth: 17, height: 22, kind: "apartment", color: "#8a7b70", sign: "RESIDENCES" },
  { id: "apt2", x: 48, z: 0, width: 17, depth: 17, height: 25, kind: "apartment", color: "#6c7189", sign: "RESIDENCES" },
  { id: "office3", x: -48, z: 48, width: 18, depth: 17, height: 31, kind: "office", color: "#596c86", sign: "INNOVATION" },
  { id: "office4", x: 48, z: 48, width: 18, depth: 17, height: 29, kind: "office", color: "#65758b", sign: "STUDIO HUB" },

  // Additional retail streets
  { id: "pharmacy", x: -84, z: -42, width: 13, depth: 12, height: 8, kind: "shop", color: "#7c9b91", sign: "PHARMACY" },
  { id: "cinema", x: 84, z: -42, width: 17, depth: 14, height: 12, kind: "shop", color: "#594d70", sign: "CINEMA" },
  { id: "restaurant", x: -84, z: 4, width: 15, depth: 13, height: 8, kind: "shop", color: "#a66b4d", sign: "RESTAURANT" },
  { id: "gallery", x: 84, z: 4, width: 15, depth: 13, height: 9, kind: "shop", color: "#8b789d", sign: "ART GALLERY" },
  { id: "music", x: -84, z: 54, width: 14, depth: 12, height: 8, kind: "shop", color: "#586c91", sign: "MUSIC" },
  { id: "electronics", x: 84, z: 54, width: 15, depth: 12, height: 9, kind: "shop", color: "#557d89", sign: "ELECTRONICS" },

  // Distinct skyline and residential blocks
  { id: "tower-west", x: -108, z: -92, width: 21, depth: 20, height: 42, kind: "office", color: "#455b72", sign: "WEST FINANCE" },
  { id: "tower-east", x: 108, z: -92, width: 22, depth: 20, height: 48, kind: "office", color: "#53677d", sign: "EAST POINT" },
  { id: "tower-south", x: -108, z: 96, width: 20, depth: 19, height: 37, kind: "office", color: "#68788b", sign: "NEXUS" },
  { id: "res-west", x: -108, z: 12, width: 18, depth: 19, height: 26, kind: "apartment", color: "#927e70", sign: "PARK VIEW" },
  { id: "res-east", x: 108, z: 12, width: 19, depth: 18, height: 29, kind: "apartment", color: "#777b91", sign: "SKYLINE HOMES" },
];

function Building({ data }: { data: BuildingData }) {
  const { x, z, width, depth, height, kind, color, sign } = data;
  const floors = Math.max(2, Math.floor(height / 3.2));
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} roughness={kind === "office" ? 0.34 : 0.72} metalness={kind === "office" ? 0.28 : 0.04} />
      </mesh>
      {/* Shopfront glazing and awning; upper buildings get repeated windows. */}
      {kind === "shop" ? (
        <>
          <mesh position={[0, 2.05, depth / 2 + 0.035]}>
            <boxGeometry args={[width * 0.72, 2.7, 0.09]} />
            <meshStandardMaterial color="#9ed5df" metalness={0.25} roughness={0.2} />
          </mesh>
          <mesh position={[0, 3.65, depth / 2 + 0.15]}>
            <boxGeometry args={[width * 0.9, 0.28, 0.35]} />
            <meshStandardMaterial color="#f1c77b" />
          </mesh>
          <mesh position={[0, 5.35, depth / 2 + 0.12]}>
            <boxGeometry args={[width * 0.82, 0.75, 0.18]} />
            <meshStandardMaterial color="#182638" emissive="#172d43" emissiveIntensity={0.35} />
          </mesh>
          {/* 3D shop sign temporarily omitted while debugging DOM cleanup. */}
        </>
      ) : (
        Array.from({ length: floors }, (_, floor) =>
          [-1, 0, 1].map((column) => (
            <mesh key={`${floor}-${column}`} position={[column * (width / 3.7), 2.2 + floor * 3.1, depth / 2 + 0.04]}>
              <boxGeometry args={[2.1, 1.55, 0.08]} />
              <meshStandardMaterial color="#b8d9e8" emissive="#7caac7" emissiveIntensity={0.16} metalness={0.2} />
            </mesh>
          ))
        )
      )}
      {kind === "apartment" && Array.from({ length: floors }, (_, floor) => (
        <mesh key={`balcony-${floor}`} position={[0, 1.05 + floor * 3.1, depth / 2 + 0.48]}>
          <boxGeometry args={[width * 0.78, 0.12, 0.85]} />
          <meshStandardMaterial color="#c5c8c7" metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, height + 0.18, 0]}>
        <boxGeometry args={[width + 0.45, 0.36, depth + 0.45]} />
        <meshStandardMaterial color="#27364c" />
      </mesh>
      {kind === "shop" && (
        <mesh position={[0, 0.09, depth / 2 + 0.08]}>
          <boxGeometry args={[width * 0.28, 0.18, 0.25]} />
          <meshStandardMaterial color="#e9e3d2" />
        </mesh>
      )}
    </group>
  );
}

function Tree({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.25, 2, 8]} />
        <meshStandardMaterial color="#76513a" />
      </mesh>
      <mesh position={[0, 2.65, 0]} castShadow>
        <sphereGeometry args={[1.15, 14, 12]} />
        <meshStandardMaterial color="#397c50" />
      </mesh>
      <mesh position={[0.55, 2.9, 0.15]}>
        <sphereGeometry args={[0.68, 12, 10]} />
        <meshStandardMaterial color="#4d9861" />
      </mesh>
    </group>
  );
}

function Lamp({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.075, 0.11, 5.2, 8]} />
        <meshStandardMaterial color="#303b4c" metalness={0.6} />
      </mesh>
      <mesh position={[0.48, 5.05, 0]}>
        <boxGeometry args={[1, 0.12, 0.16]} />
        <meshStandardMaterial color="#303b4c" />
      </mesh>
      <mesh position={[0.92, 4.92, 0]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#ffe4a1" emissive="#ffcf70" emissiveIntensity={1.4} />
      </mesh>
      <pointLight position={[0.92, 4.8, 0]} color="#ffdda0" intensity={0.45} distance={10} />
    </group>
  );
}

function Bench({ x, z, rotation = 0 }: { x: number; z: number; rotation?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[2.1, 0.14, 0.65]} />
        <meshStandardMaterial color="#956b46" />
      </mesh>
      <mesh position={[0, 1.05, -0.25]}>
        <boxGeometry args={[2.1, 0.85, 0.12]} />
        <meshStandardMaterial color="#956b46" />
      </mesh>
      {[-0.75, 0.75].map((x) => (
        <mesh key={x} position={[x, 0.28, 0]}>
          <boxGeometry args={[0.12, 0.55, 0.5]} />
          <meshStandardMaterial color="#303b4c" />
        </mesh>
      ))}
    </group>
  );
}

function Park() {
  return (
    <group position={[76, 0, 24]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[54, 66]} />
        <meshStandardMaterial color="#6d9b68" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[4, 58]} />
        <meshStandardMaterial color="#c8b99c" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <planeGeometry args={[48, 3]} />
        <meshStandardMaterial color="#c8b99c" />
      </mesh>
      {[-21, -7, 7, 21].flatMap((x) =>
        [-23, 23].map((z) => <Tree key={`${x}-${z}`} x={x} z={z} scale={0.9} />)
      )}
      <Bench x={-8} z={0} />
      <Bench x={8} z={0} rotation={Math.PI} />
      <mesh position={[0, 0.22, -12]}>
        <cylinderGeometry args={[3.4, 3.4, 0.35, 32]} />
        <meshStandardMaterial color="#a9cbd0" />
      </mesh>
      <mesh position={[0, 0.42, -12]}>
        <cylinderGeometry args={[2.8, 2.8, 0.08, 32]} />
        <meshStandardMaterial color="#65a9b5" />
      </mesh>
    </group>
  );
}



function PocketPark({ x, z, size = 30 }: { x: number; z: number; size?: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color="#719d69" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <planeGeometry args={[size * 0.72, 2.2]} />
        <meshStandardMaterial color="#d1c4a8" />
      </mesh>
      {[-size * 0.34, size * 0.34].flatMap((tx) =>
        [-size * 0.34, size * 0.34].map((tz) => (
          <Tree key={`${tx}-${tz}`} x={tx} z={tz} scale={0.82} />
        ))
      )}
      <Bench x={-size * 0.2} z={0} />
      <Bench x={size * 0.2} z={0} rotation={Math.PI} />
      <mesh position={[0, 0.28, size * 0.2]}>
        <cylinderGeometry args={[2.2, 2.2, 0.45, 24]} />
        <meshStandardMaterial color="#9cbec2" />
      </mesh>
      <mesh position={[0, 0.52, size * 0.2]}>
        <cylinderGeometry args={[1.65, 1.65, 0.08, 24]} />
        <meshStandardMaterial color="#59a9b5" emissive="#1d6975" emissiveIntensity={0.18} />
      </mesh>
    </group>
  );
}

function Plaza({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <circleGeometry args={[13, 40]} />
        <meshStandardMaterial color="#b9b4aa" />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[3.2, 3.8, 0.8, 32]} />
        <meshStandardMaterial color="#d4d0c6" />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[2.4, 2.4, 0.12, 32]} />
        <meshStandardMaterial color="#69aeb8" emissive="#276f7c" emissiveIntensity={0.25} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <Tree key={i} x={Math.cos(a) * 9} z={Math.sin(a) * 9} scale={0.65} />;
      })}
    </group>
  );
}

function RoadMarkings() {
  return (
    <>
      {Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} position={[0, 0.035, -116 + i * 10]}>
          <boxGeometry args={[0.18, 0.035, 4.5]} />
          <meshStandardMaterial color="#f1e3b5" />
        </mesh>
      ))}
      {[-12, 12].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.025, 0]}>
          <planeGeometry args={[0.14, 250]} />
          <meshStandardMaterial color="#d9d4c5" />
        </mesh>
      ))}
      {[-45, 0, 45].map((z) => (
        <group key={z}>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[-7 + i * 2, 0.045, z]}>
              <boxGeometry args={[1.2, 0.04, 5]} />
              <meshStandardMaterial color="#eee9db" />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}

type PlayerProps = {
  onNearbyChange: (buildingId: string | null) => void;
  onEnterBuilding: (building: BuildingData) => void;
  isInside: boolean;
};

function Player({ onNearbyChange, onEnterBuilding, isInside }: PlayerProps) {
  const player = useRef<THREE.Group>(null);
  const keys = useRef(new Set<string>());
  const yaw = useRef(0);
  const pitch = useRef(0.22);
  const dragging = useRef(false);
  const velocity = useRef(new THREE.Vector3());
  const verticalVelocity = useRef(0);
  const grounded = useRef(true);
  const cameraPosition = useRef(new THREE.Vector3());
  const cameraTarget = useRef(new THREE.Vector3());
  const desiredVelocity = useRef(new THREE.Vector3());
  const walkCycle = useRef(0);
  const bodyRef = useRef<THREE.Group>(null);
  const armRefs = useRef<(THREE.Group | null)[]>([]);
  const legRefs = useRef<(THREE.Group | null)[]>([]);
  const lastNearbyId = useRef<string | null>(null);
  const interactWasDown = useRef(false);
  const { camera, gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.tabIndex = 0;
    canvas.style.touchAction = "none";

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging.current = true;
      canvas.setPointerCapture(e.pointerId);
      canvas.focus();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      yaw.current += e.movementX * 0.0035;
      pitch.current = THREE.MathUtils.clamp(
        pitch.current - e.movementY * 0.0025,
        -0.18,
        0.62
      );
    };
    const onUp = () => { dragging.current = false; };
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      const key = e.key.toLowerCase();
      if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) e.preventDefault();
      keys.current.add(key);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const onBlur = () => { keys.current.clear(); dragging.current = false; };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [gl]);

  const canOccupy = (x: number, z: number) => {
    if (Math.abs(x) > CITY_EDGE || Math.abs(z) > CITY_EDGE) return false;
    return !buildings.some((b) =>
      Math.abs(x - b.x) < b.width / 2 + PLAYER_RADIUS &&
      Math.abs(z - b.z) < b.depth / 2 + PLAYER_RADIUS
    );
  };

  useFrame((_, rawDelta) => {
    if (!player.current || isInside) return;
    const dt = Math.min(rawDelta, 0.04);
    const p = player.current;
    const input = keys.current;

    // Mouse yaw is the authoritative heading. All movement vectors derive from it.
    const forward = new THREE.Vector3(Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const right = new THREE.Vector3(Math.cos(yaw.current), 0, Math.sin(yaw.current));
    desiredVelocity.current.set(0, 0, 0);

    if (input.has("w") || input.has("arrowup")) desiredVelocity.current.add(forward);
    if (input.has("s") || input.has("arrowdown")) desiredVelocity.current.sub(forward);
    if (input.has("d") || input.has("arrowright")) desiredVelocity.current.add(right);
    if (input.has("a") || input.has("arrowleft")) desiredVelocity.current.sub(right);

    if (desiredVelocity.current.lengthSq() > 0) desiredVelocity.current.normalize();
    const speed = input.has("shift") ? 11 : 6;
    desiredVelocity.current.multiplyScalar(speed);

    // Acceleration/deceleration avoids abrupt, slippery movement.
    const acceleration = desiredVelocity.current.lengthSq() > 0 ? 20 : 25;
    velocity.current.x = THREE.MathUtils.damp(velocity.current.x, desiredVelocity.current.x, acceleration, dt);
    velocity.current.z = THREE.MathUtils.damp(velocity.current.z, desiredVelocity.current.z, acceleration, dt);

    const nextX = p.position.x + velocity.current.x * dt;
    const nextZ = p.position.z + velocity.current.z * dt;

    // Axis-separated collision permits wall sliding without entering buildings.
    if (canOccupy(nextX, p.position.z)) p.position.x = nextX;
    else velocity.current.x = 0;
    if (canOccupy(p.position.x, nextZ)) p.position.z = nextZ;
    else velocity.current.z = 0;

    // Character heading follows the mouse/camera even while standing still.
    // Positive mouse movement to the right turns both the avatar and camera right.
    p.rotation.y = THREE.MathUtils.damp(p.rotation.y, yaw.current, 14, dt);

    // Procedural walk/run animation: limbs swing in opposite phases and the
    // upper body bobs gently. The animation settles smoothly into an idle pose.
    const horizontalSpeed = Math.hypot(velocity.current.x, velocity.current.z);
    const movementAmount = THREE.MathUtils.clamp(horizontalSpeed / speed, 0, 1);
    const isMoving = movementAmount > 0.08;
    const cycleSpeed = input.has("shift") ? 13 : 9;
    if (isMoving) walkCycle.current += dt * cycleSpeed * (0.55 + movementAmount * 0.65);
    const swing = isMoving ? Math.sin(walkCycle.current) * 0.72 * movementAmount : 0;
    armRefs.current.forEach((arm, index) => {
      if (arm) arm.rotation.x = THREE.MathUtils.damp(arm.rotation.x, index === 0 ? swing : -swing, 12, dt);
    });
    legRefs.current.forEach((leg, index) => {
      if (leg) leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, index === 0 ? -swing : swing, 12, dt);
    });
    if (bodyRef.current) {
      const bob = isMoving ? Math.abs(Math.sin(walkCycle.current * 2)) * 0.075 * movementAmount : 0;
      bodyRef.current.position.y = THREE.MathUtils.damp(bodyRef.current.position.y, bob, 14, dt);
      bodyRef.current.rotation.z = THREE.MathUtils.damp(bodyRef.current.rotation.z, isMoving ? Math.sin(walkCycle.current) * 0.025 : 0, 10, dt);
    }

    // Find the closest building by measuring distance from its footprint edges.
    let closestBuilding: BuildingData | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;
    for (const building of buildings) {
      const dx = Math.max(Math.abs(p.position.x - building.x) - building.width / 2, 0);
      const dz = Math.max(Math.abs(p.position.z - building.z) - building.depth / 2, 0);
      const distance = Math.hypot(dx, dz);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestBuilding = building;
      }
    }
    const nearby = closestBuilding && closestDistance <= 5.5 ? closestBuilding : null;
    const nearbyId = nearby?.id ?? null;
    if (nearbyId !== lastNearbyId.current) {
      lastNearbyId.current = nearbyId;
      onNearbyChange(nearbyId);
    }

    // Press E once to open the nearby building's information panel.
    const interactDown = input.has("e");
    if (interactDown && !interactWasDown.current && nearby) {
      onEnterBuilding(nearby);
    }
    interactWasDown.current = interactDown;

    if (input.has(" ") && grounded.current) {
      verticalVelocity.current = 7.2;
      grounded.current = false;
    }
    verticalVelocity.current -= 19 * dt;
    p.position.y += verticalVelocity.current * dt;
    if (p.position.y <= 0) {
      p.position.y = 0;
      verticalVelocity.current = 0;
      grounded.current = true;
    }

    // Chase camera: its yaw is the mouse heading, so it swings around the player.
    const distance = 9;
    const horizontal = distance * Math.cos(pitch.current);
    const vertical = 2.7 + distance * Math.sin(pitch.current);
    cameraPosition.current.set(
      p.position.x - Math.sin(yaw.current) * horizontal,
      p.position.y + vertical,
      p.position.z + Math.cos(yaw.current) * horizontal
    );
    cameraTarget.current.set(
      p.position.x + Math.sin(yaw.current) * 2.2,
      p.position.y + 1.45 + pitch.current * 1.2,
      p.position.z - Math.cos(yaw.current) * 2.2
    );
    camera.position.lerp(cameraPosition.current, 1 - Math.exp(-8 * dt));
    camera.lookAt(cameraTarget.current);
  });

  return (
    <group ref={player} position={[0, 0, 5]}>
      {/* Floating HTML name tag temporarily omitted while debugging DOM cleanup. */}
      {/* Head and upper body share a subtle walking bounce. */}
      <group ref={bodyRef}>
      {/* Hair/head */}
      <mesh position={[0, 2.02, 0]} castShadow>
        <sphereGeometry args={[0.34, 24, 20]} />
        <meshStandardMaterial color="#34251e" />
      </mesh>
      <mesh position={[0, 1.88, 0.035]} castShadow>
        <sphereGeometry args={[0.3, 24, 20]} />
        <meshStandardMaterial color="#e9b98e" />
      </mesh>
      {/* Upper body moves slightly with the walking cycle. */}
        {/* Neck and torso */}
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.12, 0.13, 0.25, 12]} />
          <meshStandardMaterial color="#d99f78" />
        </mesh>
        <mesh position={[0, 1.08, 0]} castShadow>
          <capsuleGeometry args={[0.34, 0.72, 8, 16]} />
          <meshStandardMaterial color="#6550bd" roughness={0.8} />
        </mesh>
        {/* Jacket detail */}
        <mesh position={[0, 1.1, 0.315]}>
          <boxGeometry args={[0.045, 0.75, 0.025]} />
          <meshStandardMaterial color="#d5c9ff" />
        </mesh>
      </group>
      {/* Animated arms */}
      {[-1, 1].map((side, index) => (
        <group
          key={`arm-${side}`}
          ref={(node) => { armRefs.current[index] = node; }}
          position={[side * 0.43, 1.22, 0]}
          rotation={[0, 0, side * -0.12]}
        >
          <mesh castShadow>
            <capsuleGeometry args={[0.105, 0.53, 6, 10]} />
            <meshStandardMaterial color="#6550bd" />
          </mesh>
          <mesh position={[0, -0.42, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color="#e9b98e" />
          </mesh>
        </group>
      ))}
      {/* Animated legs and shoes */}
      {[-1, 1].map((side, index) => (
        <group
          key={`leg-${side}`}
          ref={(node) => { legRefs.current[index] = node; }}
          position={[side * 0.18, 0.48, 0]}
        >
          <mesh position={[0, 0, 0]}>
            <capsuleGeometry args={[0.14, 0.55, 6, 10]} />
            <meshStandardMaterial color="#26344d" />
          </mesh>
          <mesh position={[0, -0.34, -0.1]}>
            <boxGeometry args={[0.27, 0.16, 0.48]} />
            <meshStandardMaterial color="#20242c" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function World({ onNearbyChange, onEnterBuilding, isInside }: PlayerProps) {
  return (
    <>
      <color attach="background" args={["#b7cbd8"]} />
      <fog attach="fog" args={["#b7cbd8", 95, 245]} />
      <ambientLight intensity={1.15} />
      <hemisphereLight args={["#e7f2ff", "#71806b", 1.1]} />
      <directionalLight position={[35, 55, 20]} intensity={2.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />

      {/* Ground, roads, pavements */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[270, 270]} />
        <meshStandardMaterial color="#8fa18b" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[24, 260]} />
        <meshStandardMaterial color="#414956" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[260, 16]} />
        <meshStandardMaterial color="#414956" />
      </mesh>
      {[-55, 55].map((x) => (
        <mesh key={`roadx-${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, 0]}>
          <planeGeometry args={[13, 260]} />
          <meshStandardMaterial color="#4c5360" />
        </mesh>
      ))}
      {[-55, 55].map((z) => (
        <mesh key={`roadz-${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, z]}>
          <planeGeometry args={[260, 13]} />
          <meshStandardMaterial color="#4c5360" />
        </mesh>
      ))}
      {/* Pavements along the main avenue */}
      {[-15.5, 15.5].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.035, 0]}>
          <planeGeometry args={[5, 260]} />
          <meshStandardMaterial color="#b8b6ae" />
        </mesh>
      ))}
      <RoadMarkings />

      {/* Shop/office fronts and the park */}
      {buildings.map((data) => <Building key={data.id} data={data} />)}
      <Park />
      <PocketPark x={-78} z={91} size={30} />
      <PocketPark x={78} z={-96} size={28} />
      <Plaza x={0} z={83} />

      {/* Street furniture, greenery and lights */}
      {Array.from({ length: 20 }, (_, i) => (
        <group key={i}>
          <Tree x={-13.5} z={-112 + i * 15} scale={0.8} />
          <Tree x={13.5} z={-105 + i * 15} scale={0.8} />
        </group>
      ))}
      {Array.from({ length: 17 }, (_, i) => (
        <group key={i}>
          <Lamp x={-17} z={-105 + i * 17} />
          <Lamp x={17} z={-96 + i * 17} />
        </group>
      ))}
      <Bench x={-10} z={-8} />
      <Bench x={10} z={8} rotation={Math.PI} />

      {/* A few parked cars on curbside bays */}
      {[-1, 1].map((side) => [-42, -12, 18, 42].map((z) => (
        <group key={`${side}-${z}`} position={[side * 21, 0, z]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[2.1, 0.85, 4.2]} />
            <meshStandardMaterial color={side < 0 ? "#a34e4e" : "#477c9a"} metalness={0.25} roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.12, -0.15]}>
            <boxGeometry args={[1.7, 0.55, 2]} />
            <meshStandardMaterial color="#a9c9d8" metalness={0.35} roughness={0.25} />
          </mesh>
          {[-1, 1].flatMap((x) => [-1, 1].map((zz) => (
            <mesh
              key={`${x}-${zz}`}
              position={[x * 0.95, 0.35, zz * 1.35]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.32, 0.32, 0.16, 12]} />
              <meshStandardMaterial color="#20232a" />
            </mesh>
          )))}
        </group>
      )))}

      <Player
        onNearbyChange={onNearbyChange}
        onEnterBuilding={onEnterBuilding}
        isInside={isInside}
      />
    </>
  );
}

const buildingDescriptions: Record<string, string> = {
  cafe: "Take a break, meet other members, and start a friendly conversation.",
  market: "Explore the neighborhood market and discover local services.",
  bookshop: "Browse ideas, learn something new, and share recommendations.",
  fashion: "A style studio for discovering looks and expressing your avatar.",
  bakery: "A cozy neighborhood bakery and casual meeting spot.",
  tech: "Explore technology, gadgets, and conversations about innovation.",
  office1: "A professional workspace for meeting people and exchanging ideas.",
  office2: "A shared business hub for teams, founders, and professionals.",
  apt1: "A residential building in the StreetVerse neighborhood.",
  apt2: "A residential building in the StreetVerse neighborhood.",
  office3: "An innovation center for creative projects and collaboration.",
  office4: "A studio hub for creators, designers, and professionals.",
  pharmacy: "A neighborhood pharmacy storefront. This is a visual demo, not a real shop.",
  cinema: "A cinema venue for community events and movie nights.",
  restaurant: "A place to meet, chat, and enjoy a virtual meal together.",
  gallery: "Explore art, creative work, and community exhibitions.",
  music: "A music space for discovering sounds and meeting fellow music fans.",
  electronics: "Explore devices and technology in this virtual electronics store.",
  "tower-west": "A business tower in the west district.",
  "tower-east": "A business tower in the east district.",
  "tower-south": "A business tower in the south district.",
  "res-west": "A residential building overlooking the park.",
  "res-east": "A residential building in the eastern district.",
};

export default function VirtualWorld() {
  const [nearbyBuildingId, setNearbyBuildingId] = useState<string | null>(null);
  const [activeBuilding, setActiveBuilding] = useState<BuildingData | null>(null);
  const nearbyBuilding = buildings.find((building) => building.id === nearbyBuildingId) ?? null;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveBuilding(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main className="virtual-world-page">
      <Canvas
        camera={{ position: [0, 7, 14], fov: 58, near: 0.1, far: 420 }}
        dpr={[1, 2]}
        shadows
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <World
          onNearbyChange={setNearbyBuildingId}
          onEnterBuilding={setActiveBuilding}
          isInside={activeBuilding !== null}
        />
      </Canvas>

      <header className="world-overlay-header">
        <Link href="/" className="world-brand">
          <span className="brand-icon">S</span>
          streetverse<span className="brand-dot">.</span>
        </Link>
        <Link href="/dashboard" className="world-back-link">← Dashboard</Link>
      </header>

      <div className="world-overlay-title">
        <span className="world-eyebrow">STREETVERSE CITY</span>
        <h1>Explore your neighborhood</h1>
        <p>Walk close to a building and press E to explore it.</p>
      </div>

      <div className="world-control-panel">
        <strong>CONTROLS</strong>
        <p><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</p>
        <p><kbd>SHIFT</kbd> Run · <kbd>SPACE</kbd> Jump</p>
        <p>Mouse drag: turn character + camera</p>
        <p><kbd>E</kbd> Enter nearby building</p>
        <p><kbd>ESC</kbd> Close building panel</p>
      </div>

      <div className="world-live-indicator">
        <span className="status-dot" /> CITY EXPLORATION
      </div>

      {nearbyBuilding && !activeBuilding && (
        <div style={{ position: "absolute", left: "50%", bottom: 34, transform: "translateX(-50%)", zIndex: 20, width: "min(360px, calc(100% - 32px))", padding: "16px 20px", borderRadius: 16, background: "rgba(15, 23, 42, 0.94)", border: "1px solid rgba(255,255,255,0.2)", color: "white", textAlign: "center", boxShadow: "0 16px 45px rgba(0,0,0,0.3)", pointerEvents: "none" }}>
          <div style={{ fontSize: 11, letterSpacing: 2, opacity: 0.7, marginBottom: 5 }}>YOU ARE NEAR</div>
          <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 5 }}>{nearbyBuilding.sign}</div>
          <div style={{ fontSize: 13, opacity: 0.78 }}>Press <kbd>E</kbd> to enter</div>
        </div>
      )}

      {activeBuilding && (
        <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveBuilding(null); }} style={{ position: "absolute", inset: 0, zIndex: 40, display: "grid", placeItems: "center", padding: 20, background: "rgba(5, 10, 20, 0.68)", backdropFilter: "blur(8px)" }}>
          <section role="dialog" aria-modal="true" aria-labelledby="building-dialog-title" style={{ width: "min(480px, 100%)", padding: 28, borderRadius: 22, color: "#f8fafc", background: "linear-gradient(145deg, #202d43, #111827)", border: "1px solid rgba(255,255,255,0.16)", boxShadow: "0 24px 80px rgba(0,0,0,0.45)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: 18 }}>
              <span style={{ fontSize: 11, letterSpacing: 2, color: "#b7c5dc", fontWeight: 700 }}>STREETVERSE LOCATION</span>
              <button onClick={() => setActiveBuilding(null)} aria-label="Close building panel" style={{ border: 0, borderRadius: 10, padding: "7px 11px", background: "rgba(255,255,255,0.12)", color: "white", cursor: "pointer", fontSize: 18 }}>×</button>
            </div>
            <div style={{ fontSize: 38, marginBottom: 10 }}>{activeBuilding.kind === "office" ? "🏢" : activeBuilding.kind === "apartment" ? "🏠" : "🏬"}</div>
            <h2 id="building-dialog-title" style={{ margin: "0 0 10px", fontSize: 28, fontWeight: 800 }}>{activeBuilding.sign}</h2>
            <p style={{ margin: "0 0 22px", lineHeight: 1.65, color: "#cbd5e1" }}>{buildingDescriptions[activeBuilding.id] ?? "Explore this StreetVerse location."}</p>
            <div style={{ padding: 15, borderRadius: 14, background: "rgba(255,255,255,0.07)", marginBottom: 22 }}>
              <div style={{ fontWeight: 700, marginBottom: 5 }}>Location preview</div>
              <div style={{ fontSize: 13, lineHeight: 1.5, color: "#cbd5e1" }}>You have arrived at {activeBuilding.sign}. Interactive interiors and social activities will be added in a future milestone.</div>
            </div>
            <button onClick={() => setActiveBuilding(null)} style={{ width: "100%", border: 0, borderRadius: 12, padding: "13px 18px", background: "#9b87f5", color: "#17142a", fontWeight: 800, cursor: "pointer", fontSize: 14 }}>Back to the city · ESC</button>
          </section>
        </div>
      )}
    </main>
  );
}
