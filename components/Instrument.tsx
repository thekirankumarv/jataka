"use client";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GRAHAS, NAKSHATRAS, RASHIS, longitude, type Chart, type Graha } from "@/lib/jyotish";
import type { Clock, Stage } from "./Scene";
import { t, type Lang } from "@/lib/i18n";
import { NAK_DEVA, RASHI_DEVA, enamelDisc, engravedPlate, label, texture, turnedBrass } from "./textures";

const { degToRad, clamp, damp } = THREE.MathUtils;
const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** Longitude runs clockwise with the Mesha–Vrishabha cusp at the top, which lines the ring up with the South Indian square. */
const angle = (lon: number) => degToRad(120 - lon);

/** Geocentric order, nearest first. Rahu and Ketu share the outer track. */
const TRACK: Record<Graha, number> = {
  Moon: 0.66,
  Mercury: 0.91,
  Venus: 1.16,
  Sun: 1.41,
  Mars: 1.66,
  Jupiter: 1.91,
  Saturn: 2.16,
  Rahu: 2.4,
  Ketu: 2.4,
};
export const CELL = 1.44;
export const CELLS = [
  [1, 0],
  [2, 0],
  [3, 0],
  [3, 1],
  [3, 2],
  [3, 3],
  [2, 3],
  [1, 3],
  [0, 3],
  [0, 2],
  [0, 1],
  [0, 0],
].map(([c, r]) => new THREE.Vector3((c - 1.5) * CELL, (1.5 - r) * CELL, 0));

/** The nine traditional stones. */
const GEM: Record<Graha, { color: string; cut: "brilliant" | "cabochon"; rough?: number; sheen?: number }> = {
  Sun: { color: "#c3102f", cut: "brilliant" },
  Moon: { color: "#f3ead9", cut: "cabochon", rough: 0.22, sheen: 1 },
  Mars: { color: "#d8452b", cut: "cabochon", rough: 0.3 },
  Mercury: { color: "#0c8a4d", cut: "brilliant" },
  Jupiter: { color: "#efb21c", cut: "brilliant" },
  Venus: { color: "#eaf4fb", cut: "brilliant", sheen: 1 },
  Saturn: { color: "#1c3fae", cut: "brilliant" },
  Rahu: { color: "#a8481a", cut: "brilliant" },
  Ketu: { color: "#a9a24e", cut: "cabochon", rough: 0.15 },
};

const perGraha = <T,>(make: (g: Graha) => T) => Object.fromEntries(GRAHAS.map((g) => [g, make(g)])) as Record<Graha, T>;

function plateGeometry() {
  const r0 = 2.6,
    r1 = 3.28,
    rc = (r0 + r1) / 2,
    span = degToRad(29.2),
    side = CELL * 0.965;
  const loop = (n: number, e: number) => [
    0,
    0,
    e,
    e * 1.6,
    ...Array.from({ length: n - 1 }, (_, i) => (i + 1) / n),
    1 - e * 1.6,
    1 - e,
    1,
    1,
  ];
  const us = loop(14, 0.03),
    vs = loop(4, 0.05);
  const edge = (i: number, n: number) => Math.min(i, n - 1 - i);
  const build = (map: (u: number, v: number) => [number, number]) => {
    const pos: number[] = [],
      idx: number[] = [];
    vs.forEach((v, j) =>
      us.forEach((u, i) => {
        const e = Math.min(edge(i, us.length), edge(j, vs.length));
        pos.push(...map(u, v), e === 0 ? -0.09 : e === 1 ? 0.05 : 0.09);
      }),
    );
    for (let j = 0; j < vs.length - 1; j++)
      for (let i = 0; i < us.length - 1; i++) {
        const a = j * us.length + i,
          b = a + 1,
          c = a + us.length,
          d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const arc = build((u, v) => {
    const a = Math.PI / 2 - (u - 0.5) * span,
      r = r0 + v * (r1 - r0);
    return [Math.cos(a) * r, Math.sin(a) * r - rc];
  });
  const square = build((u, v) => [(u - 0.5) * side, (v - 0.5) * side]);
  arc.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(
      vs.flatMap((v) => us.flatMap((u) => [u * 0.4 + 0.3, v * 0.2 + 0.75])),
      2,
    ),
  );
  arc.morphAttributes.position = [square.getAttribute("position")];
  arc.morphAttributes.normal = [square.getAttribute("normal")];
  arc.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.2);
  return { geometry: arc, rc };
}

function wheelGeometry() {
  const teeth = 90,
    shape = new THREE.Shape();
  for (let i = 0; i <= teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2,
      r = i % 4 < 2 ? 4.5 : 4.42;
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(r, 0);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, 4.1, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.02,
    bevelSegments: 2,
    curveSegments: 160,
  });
}

function gemGeometry(cut: "brilliant" | "cabochon") {
  if (cut === "cabochon") return new THREE.SphereGeometry(0.13, 32, 24).scale(1, 1, 0.8);
  const outline = [
    [0, -0.12],
    [0.142, 0.01],
    [0.142, 0.028],
    [0.085, 0.085],
    [0, 0.085],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(outline, 8).rotateX(Math.PI / 2).toNonIndexed();
  g.computeVertexNormals();
  return g;
}

type Props = {
  chart: Chart | null;
  stage: Stage;
  clock: Clock;
  font: string;
  lang: Lang;
  textureSize: number;
  sign: number | null;
  /** Sign of each graha in the kundli being shown, and the sign its red bar marks. */
  seats: Record<Graha, number> | null;
  mark: number | null;
  /** Height of each sign plate, 0 to 8, in the views that raise them. */
  heights: number[] | null;
  still: boolean;
  onSign: (sign: number) => void;
  onTurn: (days: number) => void;
  onGrab: (held: boolean) => void;
};

export function Instrument({
  chart,
  stage,
  clock,
  font,
  lang,
  textureSize,
  sign,
  seats,
  mark,
  heights,
  still,
  onSign,
  onTurn,
  onGrab,
}: Props) {
  const plates = useRef<(THREE.Group | null)[]>([]);
  const gems = useRef<Partial<Record<Graha, THREE.Group | null>>>({});
  const arms = useRef<Partial<Record<Graha, THREE.Mesh | null>>>({});
  const back = useRef<THREE.Group>(null);
  const wheel = useRef<THREE.Mesh>(null);
  const rule = useRef<THREE.Group>(null);
  const mix = useRef(0);
  const tall = useRef(Array<number>(12).fill(0));
  const seat = useRef<Partial<Record<Graha, THREE.Vector3>>>({});
  const grip = useRef<number | null>(null);

  const kit = useMemo(() => {
    const rough = turnedBrass();
    const brass = new THREE.MeshStandardMaterial({ color: "#d9b768", metalness: 1, roughness: 0.6, roughnessMap: rough });
    const tracks = [...new Set(Object.values(TRACK))];
    return {
      ...plateGeometry(),
      wheel: wheelGeometry(),
      brass,
      dark: new THREE.MeshStandardMaterial({ color: "#a5834a", metalness: 1, roughness: 0.5 }),
      plate: new THREE.MeshStandardMaterial({
        shadowSide: THREE.DoubleSide,
        color: "#e9ca80",
        metalness: 1,
        roughness: 0.55,
        roughnessMap: rough,
      }),
      engraved: new THREE.MeshStandardMaterial({
        color: "#dcbd72",
        metalness: 1,
        roughness: 0.72,
        roughnessMap: rough,
        map: engravedPlate(textureSize, 4.05, font, lang === "kn" ? NAKSHATRAS.map((n) => t(n)) : NAK_DEVA),
      }),
      centre: new THREE.MeshPhysicalMaterial({
        map: enamelDisc(2.58, tracks),
        roughness: 0.38,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
      }),
      enamel: new THREE.MeshPhysicalMaterial({ color: "#a3171c", roughness: 0.25, clearcoat: 1 }),
      labels: (lang === "kn" ? RASHIS.map((r) => t(r)) : RASHI_DEVA).map((d, i) =>
        label(
          [
            { text: d, size: 104 },
            { text: RASHIS[i], size: 54 },
          ],
          420,
          210,
          font,
        ),
      ),
      cuts: { brilliant: gemGeometry("brilliant"), cabochon: gemGeometry("cabochon") },
      stones: perGraha(
        (g) =>
          new THREE.MeshPhysicalMaterial({
            color: GEM[g].color,
            roughness: GEM[g].rough ?? 0.04,
            clearcoat: 1,
            clearcoatRoughness: 0.05,
            ior: 2.1,
            envMapIntensity: 1.8,
            iridescence: GEM[g].sheen ?? 0,
            emissive: GEM[g].color,
            emissiveIntensity: 0.16,
            flatShading: GEM[g].cut === "brilliant",
          }),
      ),
      tags: perGraha((g) => tag(t(g), font)),
    };
  }, [font, textureSize, lang]);

  const slots = useMemo(() => {
    if (!seats) return null;
    const seen = Array(12).fill(0);
    const count = Array(12).fill(0);
    GRAHAS.forEach((g) => count[seats[g]]++);
    return Object.fromEntries(
      GRAHAS.map((g) => {
        const s = seats[g],
          n = seen[s]++;
        const row = Math.floor(n / 3),
          inRow = Math.min(3, count[s] - row * 3);
        const y = count[s] > 3 ? 0.02 - row * 0.42 : -0.16;
        return [g, CELLS[s].clone().add(new THREE.Vector3(((n % 3) - (inRow - 1) / 2) * 0.44, y, 0.22))];
      }),
    ) as Record<Graha, THREE.Vector3>;
  }, [seats]);

  useFrame((_, dt) => {
    const goal = stage === "kundli" ? 1 : 0;
    mix.current = still
      ? goal
      : clamp(mix.current + Math.sign(goal - mix.current) * Math.min(dt / 2.4, Math.abs(goal - mix.current)), 0, 1);
    const m = mix.current;
    plates.current.forEach((p, i) => {
      if (!p) return;
      const k = ease(clamp(m * 1.7 - (i / 11) * 0.7, 0, 1));
      const a = angle(i * 30 + 15);
      let turn = a - Math.PI / 2;
      if (turn < -Math.PI) turn += Math.PI * 2;
      const lift = Math.sin(k * Math.PI);
      p.position.set(
        THREE.MathUtils.lerp(Math.cos(a) * kit.rc, CELLS[i].x, k),
        THREE.MathUtils.lerp(Math.sin(a) * kit.rc, CELLS[i].y, k),
        0.12 + lift * 1.9 + (sign === i && stage === "kundli" ? 0.14 : 0),
      );
      p.rotation.set(k * Math.PI * 2, 0, turn * (1 - k));
      const rise = heights ? heights[i] : 0;
      tall.current[i] = still ? rise : damp(tall.current[i], rise, 3.2 - i * 0.1, dt);
      // The plate is 0.18 deep, so one point adds 0.2 to its height while its foot stays put.
      p.scale.z = 1 + tall.current[i] * 1.11 * (1 - k);
      p.position.z += (p.scale.z - 1) * 0.09;
      const [body, name, bar] = p.children as THREE.Mesh[];
      body.morphTargetInfluences![0] = k;
      name.position.y = 0.42 * k;
      name.scale.setScalar(1 - 0.1 * k);
      const marked = mark === i ? (heights || stage === "today" ? 0.62 : k) : 0;
      bar.scale.setScalar(Math.max(0.001, still ? marked : damp(bar.scale.x, marked, 6, dt)));
      bar.scale.z = bar.scale.x / p.scale.z;
      bar.position.set(-0.5 + 0.06 * (1 - k), 0.5 - 0.42 * (1 - k), 0.1);
    });

    const e = ease(m);
    GRAHAS.forEach((g, i) => {
      const a = angle(longitude(g, clock.date));
      const gem = gems.current[g],
        arm = arms.current[g];
      if (!gem || !arm) return;
      const z = 0.34 + i * 0.012;
      gem.position.set(Math.cos(a) * TRACK[g], Math.sin(a) * TRACK[g], z);
      if (slots) {
        const at = (seat.current[g] ??= slots[g].clone());
        const hop = still ? 0 : at.distanceTo(slots[g]);
        at.lerp(slots[g], still ? 1 : 1 - Math.exp(-3.2 * dt));
        gem.position.lerp(at, e);
        gem.position.z += Math.min(1.6, hop * 0.7) * e;
      } else seat.current = {};
      gem.position.z += Math.sin(e * Math.PI) * 2.6;
      gem.children[0].rotation.z = e * Math.PI * 2;
      arm.rotation.z = a;
      arm.position.z = z - 0.07;
      arm.scale.x = Math.max(0.001, TRACK[g] * (1 - clamp(m * 4, 0, 1)));
      arm.visible = arm.scale.x > 0.01;
    });
    back.current!.position.z = damp(back.current!.position.z, stage === "kundli" ? -1 : 0, 3, dt);
    const year = +clock.date / (365.25 * 86_400_000);
    wheel.current!.rotation.z = -(year % 1) * Math.PI * 2;
    if (rule.current && chart?.lagna) {
      rule.current.rotation.z = angle(chart.lagna.lon);
      rule.current.scale.x = damp(
        rule.current.scale.x,
        stage === "kundli" || stage === "casting" || stage === "today" || stage === "timing" ? 0.001 : 1,
        5,
        dt,
      );
      rule.current.visible = rule.current.scale.x > 0.01;
    }
  });

  const gripAngle = (e: ThreeEvent<PointerEvent>) => {
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0).applyMatrix4(back.current!.matrixWorld);
    const hit = e.ray.intersectPlane(plane, new THREE.Vector3());
    if (!hit) return null;
    back.current!.worldToLocal(hit);
    return Math.atan2(hit.y, hit.x);
  };
  const release = () => {
    grip.current = null;
    onGrab(false);
  };

  return (
    <group>
      <group ref={back}>
        <mesh material={kit.engraved} receiveShadow>
          <circleGeometry args={[4.05, 160]} />
        </mesh>
        <mesh material={kit.centre} position-z={0.012} receiveShadow>
          <circleGeometry args={[2.58, 128]} />
        </mesh>
        <mesh material={kit.dark} position-z={-0.13} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[4.08, 4.2, 0.24, 160]} />
        </mesh>
        <mesh material={kit.centre} position-z={-0.262} rotation-y={Math.PI}>
          <circleGeometry args={[3.7, 128]} />
        </mesh>
        <mesh material={kit.brass} position-z={-0.26}>
          <torusGeometry args={[3.72, 0.05, 10, 160]} />
        </mesh>
        <mesh material={kit.brass} position-z={-0.26} scale={[1, 1, 0.35]}>
          <sphereGeometry args={[0.45, 40, 24]} />
        </mesh>
        <mesh material={kit.brass} position-z={0.02}>
          <torusGeometry args={[4.06, 0.045, 12, 200]} />
        </mesh>
        <group position={[0, 4.72, -0.08]}>
          <mesh material={kit.brass} castShadow>
            <torusGeometry args={[0.3, 0.06, 16, 60]} />
          </mesh>
          <mesh material={kit.brass} position-y={-0.34} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.2, 0.34, 0.2, 6]} />
          </mesh>
        </group>
        <mesh
          ref={wheel}
          geometry={kit.wheel}
          material={kit.brass}
          position-z={-0.14}
          castShadow
          receiveShadow
          onPointerOver={() => {
            if (stage === "instrument" || stage === "today") document.body.style.cursor = "grab";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
          onPointerDown={(e) => {
            if (stage !== "instrument" && stage !== "today") return;
            e.stopPropagation();
            (e.target as Element).setPointerCapture(e.pointerId);
            grip.current = gripAngle(e);
            onGrab(true);
          }}
          onPointerMove={(e) => {
            if (grip.current === null) return;
            const a = gripAngle(e);
            if (a === null) return;
            const d = Math.atan2(Math.sin(a - grip.current), Math.cos(a - grip.current));
            grip.current = a;
            onTurn((-d / (Math.PI * 2)) * 365.25);
          }}
          onPointerUp={release}
          onLostPointerCapture={release}
        />
      </group>

      {RASHIS.map((name, i) => (
        <group
          key={name}
          ref={(el) => {
            plates.current[i] = el;
          }}
        >
          <mesh
            geometry={kit.geometry}
            material={kit.plate}
            castShadow
            receiveShadow
            onUpdate={(mesh) => mesh.updateMorphTargets()}
            onClick={(e) => {
              if (stage === "kundli" && e.delta < 6) {
                e.stopPropagation();
                onSign(i);
              }
            }}
          />
          <mesh position-z={0.097}>
            <planeGeometry args={[1.16, 0.58]} />
            <meshStandardMaterial
              map={kit.labels[i]}
              transparent
              metalness={0.2}
              roughness={0.8}
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>
          <mesh material={kit.enamel} position={[-0.5, 0.5, 0.1]} rotation-z={Math.PI / 4} scale={0.001}>
            <boxGeometry args={[0.52, 0.05, 0.035]} />
          </mesh>
        </group>
      ))}

      {GRAHAS.map((g) => (
        <group key={g}>
          <mesh
            ref={(el) => {
              arms.current[g] = el;
            }}
            material={kit.dark}
            castShadow
          >
            <boxGeometry
              args={[1, 0.03, 0.025]}
              onUpdate={(b) => {
                if (!b.userData.shifted) {
                  b.translate(0.5, 0, 0);
                  b.userData.shifted = true;
                }
              }}
            />
          </mesh>
          <group
            ref={(el) => {
              gems.current[g] = el;
            }}
          >
            <group>
              <mesh geometry={kit.cuts[GEM[g].cut]} material={kit.stones[g]} position-z={0.05} castShadow />
              <mesh material={kit.brass} castShadow>
                <torusGeometry args={[0.145, 0.028, 10, 40]} />
              </mesh>
            </group>
            <sprite position={[0, -0.255, 0.14]} scale={[0.5, 0.15, 1]}>
              <spriteMaterial map={kit.tags[g]} transparent depthWrite={false} toneMapped={false} />
            </sprite>
          </group>
        </group>
      ))}

      {chart?.lagna && (
        <group ref={rule} position-z={0.24}>
          <mesh material={kit.brass} position-x={2.05} castShadow>
            <boxGeometry args={[4.1, 0.07, 0.03]} />
          </mesh>
          <mesh material={kit.enamel} position={[3.83, 0, 0.02]} rotation-z={-Math.PI / 2}>
            <coneGeometry args={[0.11, 0.42, 4]} />
          </mesh>
        </group>
      )}
      <mesh position-z={0.3} castShadow>
        <sphereGeometry args={[0.24, 40, 28]} />
        <meshPhysicalMaterial color="#d9c79c" roughness={0.3} clearcoat={0.8} />
      </mesh>
      <mesh material={kit.brass} position-z={0.3} rotation-x={0.4}>
        <torusGeometry args={[0.3, 0.022, 10, 60]} />
      </mesh>
    </group>
  );
}

function tag(text: string, font: string) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 96;
  const g = c.getContext("2d")!;
  g.font = `58px ${font}`;
  const w = g.measureText(text).width + 44;
  g.fillStyle = "rgba(28,20,10,0.86)";
  g.beginPath();
  g.roundRect((320 - w) / 2, 8, w, 80, 12);
  g.fill();
  g.fillStyle = "#f6e7c4";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 160, 51);
  return texture(c);
}
