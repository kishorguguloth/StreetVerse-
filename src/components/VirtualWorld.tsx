
"use client";

import { Html } from "@react-three/drei";
import type { AvatarAppearance } from "@/types/avatar";
import type { RemotePlayer } from "@/hooks/useStreetVerseMultiplayer";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useStreetVerseMultiplayer } from "@/hooks/useStreetVerseMultiplayer";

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

// import type { AvatarAppearance } from "@/types/avatar";

const DEFAULT_AVATAR: AvatarAppearance = {
  skinColor: "#e9b98e",
  hairColor: "#34251e",
  shirtColor: "#6550bd",
  pantsColor: "#26344d",
};

const AVATAR_OPTIONS = {
  skinColor: ["#e9b98e", "#f1c7a5", "#bd805b", "#8d573d"],
  hairColor: ["#34251e", "#171717", "#79502e", "#c69a45"],
  shirtColor: ["#6550bd", "#2563eb", "#dc4545", "#15966b", "#e28b32"],
  pantsColor: ["#26344d", "#20242c", "#475569", "#374151"],
};

const CITY_EDGE = 145;
const PLAYER_RADIUS = 0.62;

const buildings: BuildingData[] = [
  { id: "cafe", x: -18, z: -28, width: 12, depth: 10, height: 7, kind: "shop", color: "#b87955", sign: "CAFE" },
  { id: "market", x: 18, z: -28, width: 12, depth: 10, height: 8, kind: "shop", color: "#547e83", sign: "MARKET" },
  { id: "bookshop", x: -18, z: 0, width: 12, depth: 10, height: 7, kind: "shop", color: "#8c6d9c", sign: "BOOKS" },
  { id: "fashion", x: 18, z: 0, width: 12, depth: 10, height: 8, kind: "shop", color: "#a66d79", sign: "STYLE" },
  { id: "bakery", x: -18, z: 28, width: 12, depth: 10, height: 7, kind: "shop", color: "#c28c4e", sign: "BAKERY" },
  { id: "tech", x: 18, z: 28, width: 12, depth: 10, height: 9, kind: "shop", color: "#5874a0", sign: "TECH" },

  { id: "office1", x: -48, z: -48, width: 18, depth: 17, height: 27, kind: "office", color: "#53647d", sign: "NORTH TOWER" },
  { id: "office2", x: 48, z: -48, width: 18, depth: 17, height: 34, kind: "office", color: "#536b80", sign: "CITY WORKS" },
  { id: "apt1", x: -48, z: 0, width: 17, depth: 17, height: 22, kind: "apartment", color: "#8a7b70", sign: "RESIDENCES" },
  { id: "apt2", x: 48, z: 0, width: 17, depth: 17, height: 25, kind: "apartment", color: "#6c7189", sign: "RESIDENCES" },
  { id: "office3", x: -48, z: 48, width: 18, depth: 17, height: 31, kind: "office", color: "#596c86", sign: "INNOVATION" },
  { id: "office4", x: 48, z: 48, width: 18, depth: 17, height: 29, kind: "office", color: "#65758b", sign: "STUDIO HUB" },

  { id: "pharmacy", x: -84, z: -42, width: 13, depth: 12, height: 8, kind: "shop", color: "#7c9b91", sign: "PHARMACY" },
  { id: "cinema", x: 84, z: -42, width: 17, depth: 14, height: 12, kind: "shop", color: "#594d70", sign: "CINEMA" },
  { id: "restaurant", x: -84, z: 4, width: 15, depth: 13, height: 8, kind: "shop", color: "#a66b4d", sign: "RESTAURANT" },
  { id: "gallery", x: 84, z: 4, width: 15, depth: 13, height: 9, kind: "shop", color: "#8b789d", sign: "ART GALLERY" },
  { id: "music", x: -84, z: 54, width: 14, depth: 12, height: 8, kind: "shop", color: "#586c91", sign: "MUSIC" },
  { id: "electronics", x: 84, z: 54, width: 15, depth: 12, height: 9, kind: "shop", color: "#557d89", sign: "ELECTRONICS" },

  { id: "tower-west", x: -108, z: -92, width: 21, depth: 20, height: 42, kind: "office", color: "#455b72", sign: "WEST FINANCE" },
  { id: "tower-east", x: 108, z: -92, width: 22, depth: 20, height: 48, kind: "office", color: "#53677d", sign: "EAST POINT" },
  { id: "tower-south", x: -108, z: 96, width: 20, depth: 19, height: 37, kind: "office", color: "#68788b", sign: "NEXUS" },
  { id: "res-west", x: -108, z: 12, width: 18, depth: 19, height: 26, kind: "apartment", color: "#927e70", sign: "PARK VIEW" },
  { id: "res-east", x: 108, z: 12, width: 19, depth: 18, height: 29, kind: "apartment", color: "#777b91", sign: "SKYLINE HOMES" },
];

// --------------------------------------------------
// CITY BUILDINGS
// --------------------------------------------------

function Building({ data }: { data: BuildingData }) {
  const { x, z, width, depth, height, kind, color } = data;
  const floors = Math.max(2, Math.floor(height / 3.2));

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={color}
          roughness={kind === "office" ? 0.34 : 0.72}
          metalness={kind === "office" ? 0.28 : 0.04}
        />
      </mesh>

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
        </>
      ) : (
        Array.from({ length: floors }, (_, floor) =>
          [-1, 0, 1].map((column) => (
            <mesh
              key={`${floor}-${column}`}
              position={[column * (width / 3.7), 2.2 + floor * 3.1, depth / 2 + 0.04]}
            >
              <boxGeometry args={[2.1, 1.55, 0.08]} />
              <meshStandardMaterial
                color="#b8d9e8"
                emissive="#7caac7"
                emissiveIntensity={0.16}
                metalness={0.2}
              />
            </mesh>
          ))
        )
      )}

      {kind === "apartment" &&
        Array.from({ length: floors }, (_, floor) => (
          <mesh
            key={`balcony-${floor}`}
            position={[0, 1.05 + floor * 3.1, depth / 2 + 0.48]}
          >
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

// --------------------------------------------------
// CITY ENVIRONMENT
// --------------------------------------------------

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

// --------------------------------------------------
// CAFÉ INTERIOR
// --------------------------------------------------

function CafeInterior() {
  const tables = [
    [-3.2, 1.4],
    [3.2, 1.4],
    [-3.2, -1.8],
    [3.2, -1.8],
  ] as const;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#c99b70" />
      </mesh>

      <mesh position={[0, 2.5, -5]}>
        <boxGeometry args={[12, 5, 0.25]} />
        <meshStandardMaterial color="#ead9c2" />
      </mesh>
      <mesh position={[-6, 2.5, 0]}>
        <boxGeometry args={[0.25, 5, 10]} />
        <meshStandardMaterial color="#d7b99a" />
      </mesh>
      <mesh position={[6, 2.5, 0]}>
        <boxGeometry args={[0.25, 5, 10]} />
        <meshStandardMaterial color="#d7b99a" />
      </mesh>

      <mesh position={[-4, 2.5, 5]}>
        <boxGeometry args={[4, 5, 0.25]} />
        <meshStandardMaterial color="#ead9c2" />
      </mesh>
      <mesh position={[4, 2.5, 5]}>
        <boxGeometry args={[4, 5, 0.25]} />
        <meshStandardMaterial color="#ead9c2" />
      </mesh>

      <mesh position={[0, 5.05, 0]}>
        <boxGeometry args={[12, 0.2, 10]} />
        <meshStandardMaterial color="#f3e9dc" />
      </mesh>

      <mesh position={[0, 0.65, -3.2]} castShadow>
        <boxGeometry args={[5, 1.3, 1]} />
        <meshStandardMaterial color="#70452f" />
      </mesh>
      <mesh position={[0, 1.35, -3.2]}>
        <boxGeometry args={[5.2, 0.12, 1.1]} />
        <meshStandardMaterial color="#3e2920" />
      </mesh>

      <mesh position={[0, 1.75, -3.1]}>
        <boxGeometry args={[1.2, 0.65, 0.55]} />
        <meshStandardMaterial color="#343a40" metalness={0.65} roughness={0.3} />
      </mesh>

      <mesh position={[0, 3.3, -4.82]}>
        <boxGeometry args={[3.5, 1.5, 0.12]} />
        <meshStandardMaterial color="#292521" />
      </mesh>

      {tables.map(([x, z], index) => (
        <group key={index} position={[x, 0, z]}>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.85, 0.85, 0.15, 32]} />
            <meshStandardMaterial color="#8b5e3c" />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.8, 12]} />
            <meshStandardMaterial color="#493326" />
          </mesh>

          {[-1.15, 1.15].map((offset, chairIndex) => (
            <group key={chairIndex} position={[offset, 0, 0]}>
              <mesh position={[0, 0.48, 0]}>
                <boxGeometry args={[0.65, 0.12, 0.65]} />
                <meshStandardMaterial color="#a56b45" />
              </mesh>
              <mesh position={[0, 0.85, -0.27]}>
                <boxGeometry args={[0.65, 0.75, 0.12]} />
                <meshStandardMaterial color="#70452f" />
              </mesh>
              <mesh position={[0, 0.23, 0]}>
                <boxGeometry args={[0.46, 0.46, 0.08]} />
                <meshStandardMaterial color="#493326" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {[-5, 5].map((x, index) => (
        <group key={index} position={[x, 0, -3.5]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.35, 0.3, 0.7, 16]} />
            <meshStandardMaterial color="#9b6545" />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <sphereGeometry args={[0.65, 16, 16]} />
            <meshStandardMaterial color="#39734b" />
          </mesh>
        </group>
      ))}

      {[-3, 0, 3].map((x, index) => (
        <group key={index} position={[x, 0, -1]}>
          <mesh position={[0, 4.5, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.7, 8]} />
            <meshStandardMaterial color="#333333" />
          </mesh>
          <mesh position={[0, 4.05, 0]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial color="#ffe2a1" emissive="#ffbd59" emissiveIntensity={0.7} />
          </mesh>
        </group>
      ))}

      <ambientLight intensity={0.8} />
      <pointLight position={[0, 4, 0]} intensity={1.5} color="#ffd9a0" />
      <pointLight position={[0, 3, -4]} intensity={0.8} color="#ffffff" />
    </group>
  );
}

// --------------------------------------------------
// OFFICE INTERIOR
// --------------------------------------------------

function OfficeInterior() {
  const desks = [
    [-5, -2], [-1.8, -2], [1.8, -2], [5, -2],
    [-5, 2], [-1.8, 2], [1.8, 2], [5, 2],
  ] as const;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <planeGeometry args={[18, 17]} />
        <meshStandardMaterial color="#aeb8c2" />
      </mesh>

      <mesh position={[0, 2.5, -8.5]}>
        <boxGeometry args={[18, 5, 0.25]} />
        <meshStandardMaterial color="#dce5eb" />
      </mesh>
      <mesh position={[-9, 2.5, 0]}>
        <boxGeometry args={[0.25, 5, 17]} />
        <meshStandardMaterial color="#c5d1dc" />
      </mesh>
      <mesh position={[9, 2.5, 0]}>
        <boxGeometry args={[0.25, 5, 17]} />
        <meshStandardMaterial color="#c5d1dc" />
      </mesh>

      <mesh position={[-6, 2.5, 8.5]}>
        <boxGeometry args={[6, 5, 0.25]} />
        <meshStandardMaterial color="#dce5eb" />
      </mesh>
      <mesh position={[6, 2.5, 8.5]}>
        <boxGeometry args={[6, 5, 0.25]} />
        <meshStandardMaterial color="#dce5eb" />
      </mesh>

      <mesh position={[0, 5.05, 0]}>
        <boxGeometry args={[18, 0.2, 17]} />
        <meshStandardMaterial color="#f3f6f8" />
      </mesh>

      <mesh position={[0, 0.65, 6]} castShadow>
        <boxGeometry args={[5, 1.3, 1.2]} />
        <meshStandardMaterial color="#344b63" />
      </mesh>
      <mesh position={[0, 1.34, 6]}>
        <boxGeometry args={[5.2, 0.12, 1.3]} />
        <meshStandardMaterial color="#91a9bd" />
      </mesh>

      <mesh position={[0, 1.9, 5.8]}>
        <boxGeometry args={[0.9, 0.65, 0.12]} />
        <meshStandardMaterial color="#202b3a" />
      </mesh>
      <mesh position={[0, 1.52, 5.8]}>
        <boxGeometry args={[0.12, 0.15, 0.12]} />
        <meshStandardMaterial color="#202b3a" />
      </mesh>

      <mesh position={[0, 3.4, -8.32]}>
        <boxGeometry args={[5, 1.5, 0.12]} />
        <meshStandardMaterial color="#263b55" emissive="#1b3048" emissiveIntensity={0.25} />
      </mesh>

      {desks.map(([x, z], index) => (
        <group key={index} position={[x, 0, z]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <boxGeometry args={[2.4, 0.14, 1.2]} />
            <meshStandardMaterial color="#795b45" />
          </mesh>

          {[-1, 1].flatMap((side) =>
            [-1, 1].map((front) => (
              <mesh key={`${side}-${front}`} position={[side * 1.05, 0.42, front * 0.48]}>
                <boxGeometry args={[0.1, 0.8, 0.1]} />
                <meshStandardMaterial color="#414b57" />
              </mesh>
            ))
          )}

          <mesh position={[0, 1.45, -0.3]}>
            <boxGeometry args={[0.95, 0.65, 0.1]} />
            <meshStandardMaterial color="#1e293b" emissive="#244b69" emissiveIntensity={0.3} />
          </mesh>
          <mesh position={[0, 1.12, -0.3]}>
            <boxGeometry args={[0.12, 0.2, 0.12]} />
            <meshStandardMaterial color="#596675" />
          </mesh>

          <mesh position={[0, 0.96, 0.3]}>
            <boxGeometry args={[0.8, 0.04, 0.25]} />
            <meshStandardMaterial color="#252d38" />
          </mesh>

          <mesh position={[0, 0.55, 1.05]}>
            <boxGeometry args={[0.75, 0.15, 0.7]} />
            <meshStandardMaterial color="#344b63" />
          </mesh>
          <mesh position={[0, 1.05, 1.35]}>
            <boxGeometry args={[0.75, 0.9, 0.15]} />
            <meshStandardMaterial color="#344b63" />
          </mesh>
          <mesh position={[0, 0.25, 1.05]}>
            <cylinderGeometry args={[0.07, 0.07, 0.5, 10]} />
            <meshStandardMaterial color="#414b57" />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.85, -5.3]} castShadow>
        <boxGeometry args={[7, 0.18, 2.5]} />
        <meshStandardMaterial color="#805b43" />
      </mesh>

      {[-2.8, 2.8].flatMap((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.4, -5.3 + z * 0.8]}>
            <boxGeometry args={[0.14, 0.8, 0.14]} />
            <meshStandardMaterial color="#4a5360" />
          </mesh>
        ))
      )}

      {[-2.5, 0, 2.5].flatMap((x) =>
        [-1, 1].map((side) => (
          <group key={`${x}-${side}`} position={[x, 0, -5.3 + side * 2]}>
            <mesh position={[0, 0.55, 0]}>
              <boxGeometry args={[0.85, 0.15, 0.8]} />
              <meshStandardMaterial color="#526b88" />
            </mesh>
            <mesh position={[0, 1.05, -side * 0.3]}>
              <boxGeometry args={[0.85, 0.85, 0.15]} />
              <meshStandardMaterial color="#526b88" />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.5, 10]} />
              <meshStandardMaterial color="#414b57" />
            </mesh>
          </group>
        ))
      )}

      {[-5, 0, 5].map((x) => (
        <mesh key={x} position={[x, 3, -8.32]}>
          <boxGeometry args={[2.5, 1.8, 0.08]} />
          <meshStandardMaterial
            color="#83c5e8"
            metalness={0.25}
            roughness={0.2}
            emissive="#4a91b5"
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}

      {[-8, 8].map((x) => (
        <group key={x} position={[x, 0, 6]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.35, 0.3, 0.7, 16]} />
            <meshStandardMaterial color="#98704e" />
          </mesh>
          <mesh position={[0, 1.3, 0]}>
            <sphereGeometry args={[0.8, 16, 16]} />
            <meshStandardMaterial color="#397b50" />
          </mesh>
        </group>
      ))}

      {[-5, 0, 5].map((x) => (
        <group key={x}>
          <mesh position={[x, 4.85, 0]}>
            <boxGeometry args={[2.2, 0.08, 0.7]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.8} />
          </mesh>
          <pointLight position={[x, 4.2, 0]} intensity={0.65} distance={12} color="#e4f3ff" />
        </group>
      ))}

      <ambientLight intensity={0.85} />
      <pointLight position={[0, 4, 0]} intensity={1.2} color="#d9edff" />
      <pointLight position={[0, 3, 6]} intensity={0.6} color="#ffffff" />
    </group>
  );
}

// --------------------------------------------------
// PLAYER
// --------------------------------------------------

type PlayerProps = {
  onPositionUpdate: (position: {
    x: number;
    z: number;
    rotationY: number;
    moving: boolean;
  }) => void;

  onNearbyChange: (buildingId: string | null) => void;
  onEnterBuilding: (building: BuildingData) => void;
  activeBuilding: BuildingData | null;
  onExitBuilding: () => void;
  appearance: AvatarAppearance;
};

function Player({
  onNearbyChange,
  onEnterBuilding,
  activeBuilding,
  onExitBuilding,
  appearance,
  onPositionUpdate,
}: PlayerProps)  {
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
  const lastPositionUpdate = useRef(0);

  const previousInsideCafe = useRef(false);
  const previousInsideOffice = useRef(false);
  const previousOfficeBuilding = useRef<BuildingData | null>(null);

  const { camera, gl } = useThree();

  const insideCafe = activeBuilding?.id === "cafe";
  const insideOffice = activeBuilding?.kind === "office";
  const insideInterior = insideCafe || insideOffice;

  useEffect(() => {
    if (!player.current) return;

    const wasInsideCafe = previousInsideCafe.current;
    const wasInsideOffice = previousInsideOffice.current;

    if (insideCafe && !wasInsideCafe) {
      player.current.position.set(0, 0, 2.5);
      yaw.current = 0;
    } else if (insideOffice && !wasInsideOffice) {
      previousOfficeBuilding.current = activeBuilding;
      player.current.position.set(0, 0, 3.5);
      yaw.current = 0;
    } else if (!insideCafe && wasInsideCafe) {
      player.current.position.set(-18, 0, -21.6);
      yaw.current = Math.PI;
    } else if (!insideOffice && wasInsideOffice) {
      const building = previousOfficeBuilding.current;

      if (building) {
        player.current.position.set(
          building.x,
          0,
          building.z + building.depth / 2 + 2.2
        );
      }

      yaw.current = Math.PI;
      previousOfficeBuilding.current = null;
    }

    if (
      (insideCafe && !wasInsideCafe) ||
      (insideOffice && !wasInsideOffice) ||
      (!insideCafe && wasInsideCafe) ||
      (!insideOffice && wasInsideOffice)
    ) {
      velocity.current.set(0, 0, 0);
      verticalVelocity.current = 0;
      grounded.current = true;
      keys.current.clear();
      interactWasDown.current = false;
    }

    previousInsideCafe.current = insideCafe;
    previousInsideOffice.current = insideOffice;
  }, [insideCafe, insideOffice, activeBuilding]);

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

    const onUp = () => {
      dragging.current = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;

      if (target && ["INPUT", "TEXTAREA", "BUTTON"].includes(target.tagName)) return;

      const key = e.key.toLowerCase();

      if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        e.preventDefault();
      }

      keys.current.add(key);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current.delete(e.key.toLowerCase());
    };

    const onBlur = () => {
      keys.current.clear();
      dragging.current = false;
    };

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

    return !buildings.some(
      (b) =>
        Math.abs(x - b.x) < b.width / 2 + PLAYER_RADIUS &&
        Math.abs(z - b.z) < b.depth / 2 + PLAYER_RADIUS
    );
  };

  useFrame((_, rawDelta) => {
    if (!player.current) return;

    if (activeBuilding && !insideInterior) return;

    const dt = Math.min(rawDelta, 0.04);
    const p = player.current;
    const input = keys.current;

    const forward = new THREE.Vector3(
      Math.sin(yaw.current),
      0,
      -Math.cos(yaw.current)
    );

    const right = new THREE.Vector3(
      Math.cos(yaw.current),
      0,
      Math.sin(yaw.current)
    );

    desiredVelocity.current.set(0, 0, 0);

    if (input.has("w") || input.has("arrowup")) {
      desiredVelocity.current.add(forward);
    }
    if (input.has("s") || input.has("arrowdown")) {
      desiredVelocity.current.sub(forward);
    }
    if (input.has("d") || input.has("arrowright")) {
      desiredVelocity.current.add(right);
    }
    if (input.has("a") || input.has("arrowleft")) {
      desiredVelocity.current.sub(right);
    }

    if (desiredVelocity.current.lengthSq() > 0) {
      desiredVelocity.current.normalize();
    }

    const speed = input.has("shift") ? 11 : 6;
    desiredVelocity.current.multiplyScalar(speed);

    const acceleration = desiredVelocity.current.lengthSq() > 0 ? 20 : 25;

    velocity.current.x = THREE.MathUtils.damp(
      velocity.current.x,
      desiredVelocity.current.x,
      acceleration,
      dt
    );

    velocity.current.z = THREE.MathUtils.damp(
      velocity.current.z,
      desiredVelocity.current.z,
      acceleration,
      dt
    );

    const nextX = p.position.x + velocity.current.x * dt;
    const nextZ = p.position.z + velocity.current.z * dt;

    if (insideInterior) {
      const isOffice = insideOffice;

      const minX = isOffice ? -8.2 : -5.25;
      const maxX = isOffice ? 8.2 : 5.25;
      const minZ = isOffice ? -7.8 : -4.25;
      const maxZ = isOffice ? 7.8 : 4.35;

      if (nextX >= minX && nextX <= maxX) {
        p.position.x = nextX;
      } else {
        velocity.current.x = 0;
      }

      if (nextZ >= minZ && nextZ <= maxZ) {
        p.position.z = nextZ;
      } else {
        velocity.current.z = 0;
      }

      const interactDown = input.has("e");
      const nearExit =
        Math.abs(p.position.x) < 1.4 &&
        p.position.z > (isOffice ? 6.2 : 3.25);

      if (interactDown && !interactWasDown.current && nearExit) {
        onExitBuilding();
      }

      interactWasDown.current = interactDown;
    } else {
      if (canOccupy(nextX, p.position.z)) {
        p.position.x = nextX;
      } else {
        velocity.current.x = 0;
      }

      if (canOccupy(p.position.x, nextZ)) {
        p.position.z = nextZ;
      } else {
        velocity.current.z = 0;
      }

      let closestBuilding: BuildingData | null = null;
      let closestDistance = Number.POSITIVE_INFINITY;

      for (const building of buildings) {
        const dx = Math.max(
          Math.abs(p.position.x - building.x) - building.width / 2,
          0
        );

        const dz = Math.max(
          Math.abs(p.position.z - building.z) - building.depth / 2,
          0
        );

        const distance = Math.hypot(dx, dz);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestBuilding = building;
        }
      }

      const nearby =
        closestBuilding && closestDistance <= 5.5
          ? closestBuilding
          : null;

      const nearbyId = nearby?.id ?? null;

      if (nearbyId !== lastNearbyId.current) {
        lastNearbyId.current = nearbyId;
        onNearbyChange(nearbyId);
      }

      const interactDown = input.has("e");

      if (interactDown && !interactWasDown.current && nearby) {
        onEnterBuilding(nearby);
      }

      interactWasDown.current = interactDown;
    }

    p.rotation.y = THREE.MathUtils.damp(
      p.rotation.y,
      yaw.current,
      14,
      dt
    );

    const horizontalSpeed = Math.hypot(
      velocity.current.x,
      velocity.current.z
    );

    const movementAmount = THREE.MathUtils.clamp(
      horizontalSpeed / speed,
      0,
      1
    );

    const isMoving = movementAmount > 0.08;
    const now = performance.now();

if (now - lastPositionUpdate.current >= 100) {
  lastPositionUpdate.current = now;

  onPositionUpdate?.({
  x: p.position.x,
  z: p.position.z,
  rotationY: p.rotation.y,
  moving: isMoving,
});
}

    if (isMoving) {
      walkCycle.current +=
        dt *
        (input.has("shift") ? 13 : 9) *
        (0.55 + movementAmount * 0.65);
    }

    const swing = isMoving
      ? Math.sin(walkCycle.current) * 0.72 * movementAmount
      : 0;

    armRefs.current.forEach((arm, index) => {
      if (arm) {
        arm.rotation.x = THREE.MathUtils.damp(
          arm.rotation.x,
          index === 0 ? swing : -swing,
          12,
          dt
        );
      }
    });

    legRefs.current.forEach((leg, index) => {
      if (leg) {
        leg.rotation.x = THREE.MathUtils.damp(
          leg.rotation.x,
          index === 0 ? -swing : swing,
          12,
          dt
        );
      }
    });

    if (bodyRef.current) {
      const bob = isMoving
        ? Math.abs(Math.sin(walkCycle.current * 2)) * 0.075 * movementAmount
        : 0;

      bodyRef.current.position.y = THREE.MathUtils.damp(
        bodyRef.current.position.y,
        bob,
        14,
        dt
      );

      bodyRef.current.rotation.z = THREE.MathUtils.damp(
        bodyRef.current.rotation.z,
        isMoving ? Math.sin(walkCycle.current) * 0.025 : 0,
        10,
        dt
      );
    }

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

    camera.position.lerp(
      cameraPosition.current,
      1 - Math.exp(-8 * dt)
    );

    camera.lookAt(cameraTarget.current);
  });

  return (
    <group ref={player} position={[0, 0, 5]}>
      <group ref={bodyRef}>
        {/* Hair */}
        <mesh position={[0, 2.02, 0]} castShadow>
          <sphereGeometry args={[0.34, 24, 20]} />
          <meshStandardMaterial color={appearance.hairColor} />
        </mesh>

        {/* Face */}
        <mesh position={[0, 1.88, 0.035]} castShadow>
          <sphereGeometry args={[0.3, 24, 20]} />
          <meshStandardMaterial color={appearance.skinColor} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.12, 0.13, 0.25, 12]} />
          <meshStandardMaterial color={appearance.skinColor} />
        </mesh>

        {/* Shirt */}
        <mesh position={[0, 1.08, 0]} castShadow>
          <capsuleGeometry args={[0.34, 0.72, 8, 16]} />
          <meshStandardMaterial color={appearance.shirtColor} roughness={0.8} />
        </mesh>

        {/* Shirt stripe */}
        <mesh position={[0, 1.1, 0.315]}>
          <boxGeometry args={[0.045, 0.75, 0.025]} />
          <meshStandardMaterial color="#d5c9ff" />
        </mesh>
      </group>

      {/* Arms */}
      {[-1, 1].map((side, index) => (
        <group
          key={`arm-${side}`}
          ref={(node) => {
            armRefs.current[index] = node;
          }}
          position={[side * 0.43, 1.22, 0]}
          rotation={[0, 0, side * -0.12]}
        >
          <mesh castShadow>
            <capsuleGeometry args={[0.105, 0.53, 6, 10]} />
            <meshStandardMaterial color={appearance.shirtColor} />
          </mesh>

          <mesh position={[0, -0.42, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color={appearance.skinColor} />
          </mesh>
        </group>
      ))}

      {/* Legs */}
      {[-1, 1].map((side, index) => (
        <group
          key={`leg-${side}`}
          ref={(node) => {
            legRefs.current[index] = node;
          }}
          position={[side * 0.18, 0.48, 0]}
        >
          <mesh>
            <capsuleGeometry args={[0.14, 0.55, 6, 10]} />
            <meshStandardMaterial color={appearance.pantsColor} />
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

// --------------------------------------------------
// WORLD
// --------------------------------------------------

function World({
  onNearbyChange,
  onEnterBuilding,
  activeBuilding,
  onExitBuilding,
  appearance,
}: PlayerProps) {
  const insideCafe = activeBuilding?.id === "cafe";
  const insideOffice = activeBuilding?.kind === "office";
  const insideInterior = insideCafe || insideOffice;

  const backgroundColor = insideCafe
    ? "#dfc9ae"
    : insideOffice
      ? "#dce5eb"
      : "#b7cbd8";

  return (
    <>
      <color attach="background" args={[backgroundColor]} />

      <fog
        attach="fog"
        args={[
          backgroundColor,
          insideInterior ? 35 : 95,
          insideInterior ? 65 : 245,
        ]}
      />

      <ambientLight intensity={insideInterior ? 0.8 : 1.15} />
      <hemisphereLight args={["#e7f2ff", "#71806b", 1.1]} />

      <directionalLight
        position={[35, 55, 20]}
        intensity={insideInterior ? 0.8 : 2.1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      {!insideInterior && (
        <>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.12, 0]}
            receiveShadow
          >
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
            <mesh
              key={`roadx-${x}`}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[x, 0.005, 0]}
            >
              <planeGeometry args={[13, 260]} />
              <meshStandardMaterial color="#4c5360" />
            </mesh>
          ))}

          {[-55, 55].map((z) => (
            <mesh
              key={`roadz-${z}`}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0.006, z]}
            >
              <planeGeometry args={[260, 13]} />
              <meshStandardMaterial color="#4c5360" />
            </mesh>
          ))}

          {[-15.5, 15.5].map((x) => (
            <mesh
              key={x}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[x, 0.035, 0]}
            >
              <planeGeometry args={[5, 260]} />
              <meshStandardMaterial color="#b8b6ae" />
            </mesh>
          ))}

          <RoadMarkings />

          {buildings.map((data) => (
            <Building key={data.id} data={data} />
          ))}

          <Park />
          <PocketPark x={-78} z={91} size={30} />
          <PocketPark x={78} z={-96} size={28} />
          <Plaza x={0} z={83} />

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

          {[-1, 1].map((side) =>
            [-42, -12, 18, 42].map((z) => (
              <group key={`${side}-${z}`} position={[side * 21, 0, z]}>
                <mesh position={[0, 0.65, 0]} castShadow>
                  <boxGeometry args={[2.1, 0.85, 4.2]} />
                  <meshStandardMaterial
                    color={side < 0 ? "#a34e4e" : "#477c9a"}
                    metalness={0.25}
                    roughness={0.45}
                  />
                </mesh>

                <mesh position={[0, 1.12, -0.15]}>
                  <boxGeometry args={[1.7, 0.55, 2]} />
                  <meshStandardMaterial color="#a9c9d8" metalness={0.35} roughness={0.25} />
                </mesh>

                {[-1, 1].flatMap((x) =>
                  [-1, 1].map((zz) => (
                    <mesh
                      key={`${x}-${zz}`}
                      position={[x * 0.95, 0.35, zz * 1.35]}
                      rotation={[Math.PI / 2, 0, 0]}
                    >
                      <cylinderGeometry args={[0.32, 0.32, 0.16, 12]} />
                      <meshStandardMaterial color="#20232a" />
                    </mesh>
                  ))
                )}
              </group>
            ))
          )}
        </>
      )}

      {insideCafe && <CafeInterior />}
      {insideOffice && <OfficeInterior />}

      <Player
        onNearbyChange={onNearbyChange}
        onEnterBuilding={onEnterBuilding}
        activeBuilding={activeBuilding}
        onExitBuilding={onExitBuilding}
        appearance={appearance}
      />
    </>
  );
}

// --------------------------------------------------
// BUILDING INFORMATION
// --------------------------------------------------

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

// --------------------------------------------------
// AVATAR CUSTOMIZATION PANEL
// --------------------------------------------------

function AvatarCustomization({
  appearance,
  setAppearance,
  onClose,
}: {
  appearance: AvatarAppearance;
  setAppearance: React.Dispatch<React.SetStateAction<AvatarAppearance>>;
  onClose: () => void;
}) {
  const sections = [
    { key: "skinColor", label: "Skin Color" },
    { key: "hairColor", label: "Hair Color" },
    { key: "shirtColor", label: "Shirt Color" },
    { key: "pantsColor", label: "Trouser Color" },
  ] as const;

  return (
    <div
      style={{
        position: "absolute",
        top: 140,
        right: 24,
        zIndex: 35,
        width: "min(340px, calc(100% - 32px))",
        maxHeight: "70vh",
        overflowY: "auto",
        padding: 22,
        borderRadius: 18,
        background: "rgba(15, 23, 42, 0.97)",
        color: "white",
        border: "1px solid rgba(255,255,255,0.15)",
        boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 22,
        }}
      >
        <div>
          <div style={{ fontSize: 11, letterSpacing: 2, color: "#a5b4fc" }}>
            STREETVERSE
          </div>
          <h2 style={{ margin: "5px 0 0", fontSize: 23 }}>
            Avatar Studio
          </h2>
        </div>

        <button
          onClick={onClose}
          aria-label="Close avatar customization"
          style={{
            border: 0,
            borderRadius: 9,
            padding: "7px 12px",
            background: "rgba(255,255,255,0.12)",
            color: "white",
            fontSize: 20,
            cursor: "pointer",
          }}
        >
          ×
        </button>
      </div>

      {sections.map(({ key, label }) => (
        <div key={key} style={{ marginBottom: 23 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              marginBottom: 11,
              color: "#dbe4f0",
            }}
          >
            {label}
          </div>

          <div style={{ display: "flex", gap: 11, flexWrap: "wrap" }}>
            {AVATAR_OPTIONS[key].map((color) => (
              <button
                key={color}
                onClick={() =>
                  setAppearance((current) => ({
                    ...current,
                    [key]: color,
                  }))
                }
                aria-label={`${label}: ${color}`}
                title={color}
                style={{
                  width: 39,
                  height: 39,
                  borderRadius: "50%",
                  background: color,
                  border:
                    appearance[key] === color
                      ? "3px solid white"
                      : "2px solid rgba(255,255,255,0.25)",
                  outline:
                    appearance[key] === color
                      ? "2px solid #9b87f5"
                      : "none",
                  cursor: "pointer",
                  transition: "transform 0.15s ease",
                }}
              />
            ))}
          </div>
        </div>
      ))}

      <button
        onClick={() => setAppearance(DEFAULT_AVATAR)}
        style={{
          width: "100%",
          padding: 13,
          borderRadius: 11,
          border: 0,
          background: "#9b87f5",
          color: "#17142a",
          fontWeight: 800,
          cursor: "pointer",
          fontSize: 14,
        }}
      >
        Reset Appearance
      </button>

      <p
        style={{
          fontSize: 12,
          lineHeight: 1.5,
          color: "#aebbd0",
          marginBottom: 0,
          marginTop: 14,
        }}
      >
        Your avatar appearance is saved automatically on this device.
      </p>
    </div>
  );
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function VirtualWorld() {
  const [nearbyBuildingId, setNearbyBuildingId] = useState<string | null>(null);
  const [activeBuilding, setActiveBuilding] = useState<BuildingData | null>(null);

  const [appearance, setAppearance] =
    useState<AvatarAppearance>(DEFAULT_AVATAR);

  const [avatarLoaded, setAvatarLoaded] = useState(false);
  const [showCustomization, setShowCustomization] = useState(false);

  const nearbyBuilding =
    buildings.find((building) => building.id === nearbyBuildingId) ?? null;

  // Load saved avatar appearance.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("streetverse-avatar");

      if (saved) {
        const parsed = JSON.parse(saved);

        const validAppearance = {
          skinColor:
            typeof parsed.skinColor === "string"
              ? parsed.skinColor
              : DEFAULT_AVATAR.skinColor,
          hairColor:
            typeof parsed.hairColor === "string"
              ? parsed.hairColor
              : DEFAULT_AVATAR.hairColor,
          shirtColor:
            typeof parsed.shirtColor === "string"
              ? parsed.shirtColor
              : DEFAULT_AVATAR.shirtColor,
          pantsColor:
            typeof parsed.pantsColor === "string"
              ? parsed.pantsColor
              : DEFAULT_AVATAR.pantsColor,
        };

        setAppearance(validAppearance);
      }
    } catch {
      console.warn("Could not load saved avatar appearance.");
    }

    setAvatarLoaded(true);
  }, []);

  // Save avatar appearance automatically.
  useEffect(() => {
    if (!avatarLoaded) return;

    try {
      localStorage.setItem(
        "streetverse-avatar",
        JSON.stringify(appearance)
      );
    } catch {
      console.warn("Could not save avatar appearance.");
    }
  }, [appearance, avatarLoaded]);

  // Escape closes information panels, but not interactive interiors.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowCustomization(false);

        setActiveBuilding((current) => {
          if (current?.id === "cafe" || current?.kind === "office") {
            return current;
          }

          return null;
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const isInsideCafe = activeBuilding?.id === "cafe";
  const isInsideOffice = activeBuilding?.kind === "office";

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
          activeBuilding={activeBuilding}
          onExitBuilding={() => setActiveBuilding(null)}
          appearance={appearance}
        />
      </Canvas>

      {/* Header */}
      <header className="world-overlay-header">
        <Link href="/" className="world-brand">
          <span className="brand-icon">S</span>
          streetverse<span className="brand-dot">.</span>
        </Link>

        <Link href="/dashboard" className="world-back-link">
          ← Dashboard
        </Link>
      </header>

      {/* Avatar customization button */}
      <button
        onClick={() => setShowCustomization((value) => !value)}
        style={{
          position: "absolute",
          top: 85,
          right: 24,
          zIndex: 30,
          padding: "12px 18px",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 12,
          background: "#202d43",
          color: "white",
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
        }}
      >
        👤 Customize Avatar
      </button>

      {/* Avatar customization panel */}
      {showCustomization && (
        <AvatarCustomization
          appearance={appearance}
          setAppearance={setAppearance}
          onClose={() => setShowCustomization(false)}
        />
      )}

      {/* Title */}
      <div className="world-overlay-title">
        <span className="world-eyebrow">STREETVERSE CITY</span>
        <h1>Explore your neighborhood</h1>
        <p>Walk close to a building and press E to explore it.</p>
      </div>

      {/* Controls */}
      <div className="world-control-panel">
        <strong>CONTROLS</strong>
        <p><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</p>
        <p><kbd>SHIFT</kbd> Run · <kbd>SPACE</kbd> Jump</p>
        <p>Mouse drag: turn character + camera</p>
        <p><kbd>E</kbd> Enter nearby building / exit interior</p>
        <p><kbd>ESC</kbd> Close building panel</p>
      </div>

      {/* Live status */}
      <div className="world-live-indicator">
        <span className="status-dot" />
        {isInsideCafe
          ? "INSIDE STREETVERSE CAFÉ"
          : isInsideOffice
            ? "INSIDE STREETVERSE OFFICE"
            : "CITY EXPLORATION"}
      </div>

      {/* Nearby building prompt */}
      {nearbyBuilding && !activeBuilding && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 34,
            transform: "translateX(-50%)",
            zIndex: 20,
            width: "min(360px, calc(100% - 32px))",
            padding: "16px 20px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.94)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "white",
            textAlign: "center",
            boxShadow: "0 16px 45px rgba(0,0,0,0.3)",
            pointerEvents: "none",
          }}
        >
          <div style={{ fontSize: 11, letterSpacing: 2, opacity: 0.7, marginBottom: 5 }}>
            YOU ARE NEAR
          </div>
          <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 5 }}>
            {nearbyBuilding.sign}
          </div>
          <div style={{ fontSize: 13, opacity: 0.78 }}>
            Press <kbd>E</kbd> to enter
          </div>
        </div>
      )}

      {/* Café exit prompt */}
      {isInsideCafe && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 34,
            transform: "translateX(-50%)",
            zIndex: 20,
            width: "min(360px, calc(100% - 32px))",
            padding: "16px 20px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.94)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "white",
            textAlign: "center",
            boxShadow: "0 16px 45px rgba(0,0,0,0.3)",
            pointerEvents: "none",
          }}
        >
          <div style={{ fontSize: 11, letterSpacing: 2, opacity: 0.7 }}>
            STREETVERSE CAFÉ
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, margin: "6px 0" }}>
            Welcome inside!
          </div>
          <div style={{ fontSize: 13, opacity: 0.8 }}>
            Walk to the entrance and press E to exit
          </div>
        </div>
      )}

      {/* Office exit prompt */}
      {isInsideOffice && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 34,
            transform: "translateX(-50%)",
            zIndex: 20,
            width: "min(360px, calc(100% - 32px))",
            padding: "16px 20px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.94)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "white",
            textAlign: "center",
            boxShadow: "0 16px 45px rgba(0,0,0,0.3)",
            pointerEvents: "none",
          }}
        >
          <div style={{ fontSize: 11, letterSpacing: 2, opacity: 0.7 }}>
            STREETVERSE OFFICE
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, margin: "6px 0" }}>
            Welcome to your workspace!
          </div>
          <div style={{ fontSize: 13, opacity: 0.8 }}>
            Walk to the entrance and press E to exit
          </div>
        </div>
      )}

      {/* Building information panels */}
      {activeBuilding && !isInsideCafe && !isInsideOffice && (
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setActiveBuilding(null);
            }
          }}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 40,
            display: "grid",
            placeItems: "center",
            padding: 20,
            background: "rgba(5, 10, 20, 0.68)",
            backdropFilter: "blur(8px)",
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="building-dialog-title"
            style={{
              width: "min(480px, 100%)",
              padding: 28,
              borderRadius: 22,
              color: "#f8fafc",
              background: "linear-gradient(145deg, #202d43, #111827)",
              border: "1px solid rgba(255,255,255,0.16)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.45)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
                marginBottom: 18,
              }}
            >
              <span style={{ fontSize: 11, letterSpacing: 2, color: "#b7c5dc", fontWeight: 700 }}>
                STREETVERSE LOCATION
              </span>

              <button
                onClick={() => setActiveBuilding(null)}
                aria-label="Close building panel"
                style={{
                  border: 0,
                  borderRadius: 10,
                  padding: "7px 11px",
                  background: "rgba(255,255,255,0.12)",
                  color: "white",
                  cursor: "pointer",
                  fontSize: 18,
                }}
              >
                ×
              </button>
            </div>

            <div style={{ fontSize: 38, marginBottom: 10 }}>
              {activeBuilding.kind === "office"
                ? "🏢"
                : activeBuilding.kind === "apartment"
                  ? "🏠"
                  : "🏬"}
            </div>

            <h2
              id="building-dialog-title"
              style={{ margin: "0 0 10px", fontSize: 28, fontWeight: 800 }}
            >
              {activeBuilding.sign}
            </h2>

            <p style={{ margin: "0 0 22px", lineHeight: 1.65, color: "#cbd5e1" }}>
              {buildingDescriptions[activeBuilding.id] ??
                "Explore this StreetVerse location."}
            </p>

            <div
              style={{
                padding: 15,
                borderRadius: 14,
                background: "rgba(255,255,255,0.07)",
                marginBottom: 22,
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 5 }}>
                Location preview
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.5, color: "#cbd5e1" }}>
                You have arrived at {activeBuilding.sign}. Interactive interiors
                and social activities will be added in future milestones.
              </div>
            </div>

            <button
              onClick={() => setActiveBuilding(null)}
              style={{
                width: "100%",
                border: 0,
                borderRadius: 12,
                padding: "13px 18px",
                background: "#9b87f5",
                color: "#17142a",
                fontWeight: 800,
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              Back to the city · ESC
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
