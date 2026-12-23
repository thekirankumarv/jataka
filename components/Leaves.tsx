"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { palmLeafBack, palmLeafFront } from "./textures";

const { damp } = THREE.MathUtils;
const W = 6.4,
  HOLE = 2.0125;
export type Leaf = { id: string; title: string; source: string; back: string };

const PITCH = 0.95,
  FOCUS_GAP = 0.27,
  LEAF_HEIGHT = 1.1;

/** Height of a leaf that sits `d` places below the open one. */
const leafY = (d: number) => -d * PITCH - Math.sign(d) * FOCUS_GAP;

/** Size and vertical centre of the whole stack, measured from the open leaf. */
export function stackBounds(count: number, active: number) {
  const top = leafY(-active),
    bottom = leafY(count - 1 - active);
  return { height: (count - 1) * PITCH + 2 * FOCUS_GAP + LEAF_HEIGHT, middle: (top + bottom) / 2 };
}

export function Leaves({
  items,
  active,
  open,
  font,
  still,
  onPick,
}: {
  items: Leaf[];
  active: number;
  open: boolean;
  font: string;
  still: boolean;
  onPick: (i: number) => void;
}) {
  const leaves = useRef<(THREE.Mesh | null)[]>([]);
  const cords = useRef<(THREE.Mesh | null)[]>([]);
  const shown = useRef<number[]>([]);
  const flip = useRef<number[]>([]);
  const [turned, setTurned] = useState<string | null>(null);
  const openId = items[active]?.id;
  const isTurned = turned === openId;
  const maps = useMemo(() => items.map((r) => palmLeafFront(r.title, r.source, font)), [items, font]);
  const text = items[active]?.back ?? "";
  const back = useMemo(() => palmLeafBack(text, font), [text, font]);
  const blank = useMemo(() => palmLeafBack("", font), [font]);
  useEffect(() => () => back.dispose(), [back]);
  const geos = useMemo(() => items.map(() => new THREE.PlaneGeometry(W, W * (340 / 2048), 64, 1)), [items]);
  const cordMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d1f1f", roughness: 0.9 }), []);
  useEffect(
    () => () => {
      maps.forEach((m) => m.dispose());
      geos.forEach((g) => g.dispose());
    },
    [maps, geos],
  );

  useFrame(({ clock }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    const at: THREE.Vector3[] = [];
    let any = false;
    items.forEach((_, i) => {
      const mesh = leaves.current[i];
      if (!mesh) return;
      const goal = open ? 1 : 0;
      const p = (shown.current[i] = still
        ? goal
        : damp(shown.current[i] ?? 0, goal, open ? Math.max(1.4, 2.6 - i * 0.15) : 6, dt));
      mesh.visible = p > 0.01;
      any ||= mesh.visible;
      const d = i - active;
      const depth = d === 0 ? 1.1 : -0.35 * Math.min(3, Math.abs(d));
      const speed = still ? 1e3 : 6;
      mesh.position.x = (1 - p) * 11;
      mesh.position.y = damp(mesh.position.y, leafY(d), speed, dt);
      mesh.position.z = damp(mesh.position.z, depth, speed, dt);
      const over = d === 0 && isTurned ? Math.PI : 0;
      const f = (flip.current[i] = damp(flip.current[i] ?? 0, over, still ? 1e3 : 4.5, dt));
      mesh.rotation.x = damp(mesh.rotation.x - (mesh.userData.flip ?? 0), d === 0 ? 0 : Math.sign(d) * 0.38, speed, dt) + f;
      mesh.userData.flip = f;
      mesh.position.z += Math.sin(f) * 0.12;
      mesh.rotation.z = Math.sin(t * 0.5 + i) * 0.008 + (1 - p) * 0.5;
      const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      const curl = 0.014 + (1 - p) * 0.2 + Math.abs(mesh.position.z - depth) * 0.05;
      for (let v = 0; v < pos.count; v++) {
        const x = pos.getX(v);
        pos.setZ(v, -curl * x * x + Math.sin(x * 1.3 + t * 0.8 + i * 2) * 0.018);
      }
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
      at.push(mesh.position.clone());
    });
    cords.current.forEach((cord, s) => {
      if (!cord) return;
      cord.visible = any && at.length > 1;
      if (!cord.visible) return;
      const x = s ? HOLE : -HOLE;
      const pts = at.map((p) => new THREE.Vector3(x + p.x, p.y, p.z - 0.055));
      pts.unshift(pts[0].clone().add(new THREE.Vector3(0, 1.1, -0.5)));
      pts.push(pts[pts.length - 1].clone().add(new THREE.Vector3(0.1, -1.3, -0.4)));
      cord.geometry.dispose();
      cord.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.028, 6);
    });
  });

  return (
    <group>
      {items.map((r, i) => (
        <mesh
          key={r.id}
          ref={(el) => {
            leaves.current[i] = el;
          }}
          geometry={geos[i]}
          visible={false}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 6) return;
            if (i === active) setTurned(isTurned ? null : r.id);
            else {
              setTurned(null);
              onPick(i);
            }
          }}
        >
          <meshStandardMaterial map={maps[i]} alphaTest={0.5} roughness={0.72} shadowSide={THREE.DoubleSide} />
          <mesh geometry={geos[i]} receiveShadow>
            <meshStandardMaterial map={i === active ? back : blank} alphaTest={0.5} side={THREE.BackSide} roughness={0.72} />
          </mesh>
        </mesh>
      ))}
      {[0, 1].map((s) => (
        <mesh
          key={s}
          ref={(el) => {
            cords.current[s] = el;
          }}
          material={cordMat}
          visible={false}
          castShadow
        />
      ))}
    </group>
  );
}
