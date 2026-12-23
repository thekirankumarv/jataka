"use client";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Lang } from "@/lib/i18n";
import type { Chart, Graha } from "@/lib/jyotish";
import { Instrument } from "./Instrument";
import { Leaves, stackBounds, type Leaf } from "./Leaves";
import { Sky } from "./Sky";

export type Stage = "ask" | "casting" | "instrument" | "kundli" | "readings" | "timing" | "today";
export type Birthplace = { lat: number; lon: number };
/** Shared mutable time, read every frame. `date` drives the planets and `sky` the horizon view. */
export type Clock = {
  /** World placement of the instrument, for things that fly to it. */
  frame: THREE.Matrix4;
  date: Date;
  sky: { date: Date } & Birthplace;
};

const CAST_SECONDS = 6.5;
const { damp, clamp } = THREE.MathUtils;

type Props = {
  stage: Stage;
  chart: Chart | null;
  place: Birthplace;
  date: Date;
  leaves: Leaf[];
  leaf: number;
  sign: number | null;
  seats: Record<Graha, number> | null;
  mark: number | null;
  heights: number[] | null;
  still: boolean;
  font: string;
  lang: Lang;
  onCast: () => void;
  onLeaf: (i: number) => void;
  onSign: (s: number) => void;
  onTurn: (days: number) => void;
};

function Rig(p: Props) {
  const { size, viewport, camera } = useThree();
  const [held, setHeld] = useState(false);
  const [clock] = useState<Clock>(() => ({
    frame: new THREE.Matrix4(),
    date: new Date(p.date),
    sky: { ...p.place, date: new Date(p.date) },
  }));
  const body = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const reading = useRef<THREE.Group>(null);
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const cast = useRef(0);
  const placed = useRef(false);

  useEffect(() => {
    cast.current = 0;
    controls.current?.reset();
  }, [p.stage]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    Object.assign(clock.sky, p.place);
    if (p.stage === "casting" && p.chart) {
      cast.current = Math.min(1, cast.current + (p.still ? 1 : dt / CAST_SECONDS));
      const c = cast.current;
      const e = c < 0.5 ? 8 * c ** 4 : 1 - (-2 * c + 2) ** 4 / 2;
      const birth = +p.chart.birth;
      clock.date = new Date(+p.date + (birth - +p.date) * e);
      // One and a half days of sky, however many years pass, so day and night never flicker.
      clock.sky.date = new Date(birth - (1 - e) * 1.5 * 86_400_000);
      if (c === 1) p.onCast();
    } else {
      clock.date = p.date;
      clock.sky.date = p.stage === "today" ? p.date : (p.chart?.birth ?? p.date);
    }

    // One full tumble towards the viewer while the years run back.
    const c = p.stage === "casting" && !p.still ? cast.current : 0;
    const turn = c * c * (3 - 2 * c);
    spin.current!.rotation.set(Math.sin(c * Math.PI * 2) * 0.35, turn * Math.PI * 2, 0);
    spin.current!.position.z = Math.sin(c * Math.PI) * 1.2;

    const wide = size.width >= 820;
    const vw = viewport.width,
      vh = viewport.height;
    const panel = wide ? (Math.min(440, size.width * 0.4) / size.width) * vw : 0;
    const roomW = vw - panel,
      roomH = wide ? vh : vh * 0.52;
    const fit = Math.min(roomW / 9.8, roomH / 10.4);
    const cx = -panel / 2,
      cy = wide ? -0.15 * fit : vh / 2 - roomH / 2;
    const goal = {
      ask: wide ? [vw * 0.24, -0.3, 0, -0.92, 0.3, 0.32, fit * 1.32] : [0, vh * 0.25, 0, -0.95, 0.12, 0.2, (vw / 9.8) * 1.25],
      casting: [0, vh * 0.07, 0, -0.3, 0, 0, Math.min(vw / 11, vh / 13.4)],
      instrument: [cx, cy, 0, -0.16, 0.1, 0, fit],
      timing: [cx, cy, 0, -0.5, -0.3, 0, fit * 0.98],
      today: [cx, cy - 0.25 * fit, 0, -0.86, 0, 0, fit * 1.02],
      kundli: [cx, cy, 0, -0.1, 0.06, 0, fit * (wide ? 1.1 : 1.2)],
      readings: [cx * 1.1, cy + 0.6, -9, -0.7, 0.5, 0.2, fit * 1.35],
    }[p.stage];
    const g = body.current!;
    const s = p.still || !placed.current ? 1e3 : 2.6;
    placed.current = true;
    g.position.set(damp(g.position.x, goal[0], s, dt), damp(g.position.y, goal[1], s, dt), damp(g.position.z, goal[2], s, dt));
    g.rotation.set(damp(g.rotation.x, goal[3], s, dt), damp(g.rotation.y, goal[4], s, dt), damp(g.rotation.z, goal[5], s, dt));
    g.scale.setScalar(damp(g.scale.x, goal[6], s, dt));
    spin.current!.updateWorldMatrix(true, false);
    clock.frame.copy(spin.current!.matrixWorld);
    const stack = stackBounds(p.leaves.length, p.leaf);
    const k = clamp(Math.min(roomW / 7.2, (roomH * 0.86) / stack.height), 0.3, 1.25);
    const leavesGroup = reading.current!;
    leavesGroup.position.set(cx, damp(leavesGroup.position.y, cy - stack.middle * k, p.still ? 1e3 : 6, dt), 1);
    leavesGroup.scale.setScalar(k);
  });

  return (
    <>
      <Sky clock={clock} folded={p.stage === "kundli"} still={p.still} />
      <Environment frames={1} resolution={256} environmentIntensity={0.9}>
        <color attach="background" args={["#4a4a44"]} />
        <Lightformer form="rect" intensity={5} color="#ffe2b4" position={[-5, 6, 5]} scale={[7, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#9fc6d8" position={[7, 1, 4]} scale={[3, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#ffd9a6" position={[0, -6, 4]} scale={[10, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#fbeed2" position={[0, 9, -3]} scale={[14, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={3} color="#fff4dd" position={[2, 4, 9]} scale={2.4} target={[0, 0, 0]} />
      </Environment>
      <directionalLight
        position={[-5, 8, 10]}
        intensity={2.2}
        color="#fff1d8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-far={40}
      />
      <group ref={body}>
        <group ref={spin}>
          <Instrument
            chart={p.chart}
            stage={p.stage}
            clock={clock}
            font={p.font}
            lang={p.lang}
            textureSize={size.width < 820 ? 2048 : 4096}
            sign={p.sign}
            seats={p.seats}
            mark={p.mark}
            heights={p.heights}
            still={p.still}
            onSign={p.onSign}
            onTurn={p.onTurn}
            onGrab={setHeld}
          />
        </group>
      </group>
      <group ref={reading}>
        <Leaves items={p.leaves} active={p.leaf} open={p.stage === "readings"} font={p.font} still={p.still} onPick={p.onLeaf} />
      </group>
      <OrbitControls
        ref={controls}
        camera={camera}
        enabled={!held && p.stage !== "casting"}
        enablePan={false}
        enableZoom={false}
        enableDamping
        minAzimuthAngle={-0.7}
        maxAzimuthAngle={0.7}
        minPolarAngle={Math.PI / 2 - 0.55}
        maxPolarAngle={Math.PI / 2 + 0.45}
        rotateSpeed={0.6}
      />
    </>
  );
}

export default function Scene(props: Props) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 17], fov: 32, near: 0.5, far: 300 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Rig {...props} />
    </Canvas>
  );
}
