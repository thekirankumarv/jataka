"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SKY, siderealDegrees, skySegment, sunAltitude } from "@/lib/sky";
import { ayanamsa, norm } from "@/lib/jyotish";
import { CELL, CELLS } from "./Instrument";
import type { Clock } from "./Scene";

const stops = SKY.map(([, ...c]) => c.map((x) => new THREE.Color(x)));
const mix = new THREE.Color();
/** The camera faces due east, tipped up so the horizon sits low in the frame. */
const TILT = -0.2;

const FOLD_SECONDS = 2.8;
const OBLIQUITY = THREE.MathUtils.degToRad(23.4393);
const J2000 = ayanamsa(new Date(Date.UTC(2000, 0, 1, 12)));

/** Where a star lands on the kundli: in its sidereal sign, by its degree across and its latitude up. */
function seatOf(ra: number, dec: number): [number, number, number] {
  const y = Math.sin(ra) * Math.cos(OBLIQUITY) + Math.tan(dec) * Math.sin(OBLIQUITY);
  const lon = norm(THREE.MathUtils.radToDeg(Math.atan2(y, Math.cos(ra))) - J2000);
  const lat = Math.asin(Math.sin(dec) * Math.cos(OBLIQUITY) - Math.cos(dec) * Math.sin(OBLIQUITY) * Math.sin(ra));
  const cell = CELLS[Math.floor(lon / 30)];
  const reach = CELL * 0.9;
  return [cell.x + ((lon % 30) / 30 - 0.5) * reach, cell.y + (lat / Math.PI) * reach, 0.3];
}

export function Sky({ clock, folded, still }: { clock: Clock; folded: boolean; still: boolean }) {
  const [data, setData] = useState<number[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/data/stars.json")
      .then((r) => r.json())
      .then((d) => live && setData(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const dome = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          zenith: { value: new THREE.Color() },
          middle: { value: new THREE.Color() },
          horizon: { value: new THREE.Color() },
          ground: { value: new THREE.Color() },
        },
        vertexShader:
          "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader: `varying vec3 d; uniform vec3 zenith, middle, horizon, ground;
      float hash(float n){ return fract(sin(n)*43758.5453); }
      float noise(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hash(i),hash(i+1.),f); }
      float ridge(float x, float s){ return noise(x*5.+s)*.55+noise(x*13.+s)*.27+noise(x*34.+s)*.12+noise(x*90.+s)*.06; }
      void main(){
        float h = normalize(d).y; float a = atan(d.x, -d.z);
        vec3 c = mix(horizon, middle, smoothstep(0., .16, h));
        c = mix(c, zenith, smoothstep(.1, .65, h));
        float far = ridge(a, 40.) * .075, near = ridge(a, 90.) * .05 - .035;
        c = mix(mix(ground, horizon, .42), c, smoothstep(far - .0012, far + .0012, h));
        c = mix(ground, c, smoothstep(near - .0012, near + .0012, h));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
        toneMapped: false,
      }),
    [],
  );

  const stars = useMemo(() => {
    if (!data) return null;
    const n = data.length / 4;
    const pos = new Float32Array(n * 3),
      col = new Float32Array(n * 3),
      size = new Float32Array(n),
      seat = new Float32Array(n * 3),
      wait = new Float32Array(n);
    const blue = new THREE.Color("#b9d2ff"),
      warm = new THREE.Color("#ffc58a"),
      c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const [ra, dec, mag, ci] = data.slice(i * 4, i * 4 + 4);
      const a = THREE.MathUtils.degToRad(ra),
        d = THREE.MathUtils.degToRad(dec);
      // Equatorial frame: +y celestial pole, x towards RA 0, -z towards RA 90.
      pos.set([90 * Math.cos(d) * Math.cos(a), 90 * Math.sin(d), -90 * Math.cos(d) * Math.sin(a)], i * 3);
      c.copy(blue)
        .lerp(warm, THREE.MathUtils.clamp((ci + 0.2) / 1.8, 0, 1))
        .toArray(col, i * 3);
      size[i] = Math.max(2.1, 9.5 - mag * 1.4);
      seat.set(seatOf(a, d), i * 3);
      wait[i] = (i * 0.618) % 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("tint", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("seat", new THREE.BufferAttribute(seat, 3));
    geo.setAttribute("wait", new THREE.BufferAttribute(wait, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: { night: { value: 0 }, dpr: { value: 1 } },
      vertexShader: `attribute float size; attribute vec3 tint; varying vec3 vt; varying float up; uniform float dpr;
        void main(){ vt = tint; vec4 w = modelMatrix * vec4(position,1.); vec3 q = mat3(modelMatrix) * position; up = q.y * cos(${TILT}) + q.z * sin(${TILT});
        gl_Position = projectionMatrix * viewMatrix * w; gl_PointSize = size * dpr; }`,
      fragmentShader: `varying vec3 vt; varying float up; uniform float night;
        void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - r), 1.6) * night * smoothstep(3., 14., up);
        if (a < .01) discard; gl_FragColor = vec4(vt, a); }`,
    });
    const flight = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: { fold: { value: 0 }, dpr: { value: 1 }, frame: { value: clock.frame } },
      vertexShader: `attribute float size, wait; attribute vec3 tint, seat; varying vec3 vt; varying float glow;
        uniform float dpr, fold; uniform mat4 frame;
        void main(){ vt = tint; float k = clamp(fold * 1.6 - wait * .6, 0., 1.);
        vec3 dir = normalize((modelMatrix * vec4(position,1.)).xyz - cameraPosition);
        vec3 near = cameraPosition + dir * mix(90., 13., 1. - pow(1. - k, 3.));
        float pull = k * k * (3. - 2. * k);
        vec3 p = mix(near, (frame * vec4(seat,1.)).xyz, pull * pull);
        glow = smoothstep(0., .08, k) * (1. - smoothstep(.9, 1., k));
        gl_Position = projectionMatrix * viewMatrix * vec4(p,1.); gl_PointSize = size * dpr * (1.8 + pull * .8); }`,
      fragmentShader: `varying vec3 vt; varying float glow;
        void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = min(1., pow(max(0., 1. - r), 1.3) * 1.6) * glow;
        if (a < .01) discard; gl_FragColor = vec4(vt, a); }`,
    });
    return { geo, mat, flight };
  }, [data, clock]);

  const flying = useRef<THREE.Points>(null);
  const sphere = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  useFrame(({ gl, camera }, dt) => {
    root.current!.position.copy(camera.position);
    const ease = Math.min(1, dt * 5);
    const { date, lat, lon } = clock.sky;
    const alt = sunAltitude(date, lat, lon);
    const [i, f] = skySegment(alt);
    const u = dome.uniforms;
    (["zenith", "middle", "horizon"] as const).forEach((k, j) =>
      u[k].value.lerp(mix.copy(stops[i][j]).lerp(stops[i + 1][j], f), ease),
    );
    u.ground.value.copy(u.horizon.value).multiplyScalar(0.13);
    if (!stars) return;
    const night = stars.mat.uniforms.night;
    const fold = stars.flight.uniforms.fold;
    const goal = folded ? 1 : 0;
    const step = still ? 1 : Math.min(dt, 0.05) / FOLD_SECONDS;
    fold.value += Math.sign(goal - fold.value) * Math.min(step, Math.abs(goal - fold.value));
    const inFlight = fold.value > 0 && fold.value < 1;
    flying.current!.visible = inFlight;
    stars.flight.uniforms.dpr.value = gl.getPixelRatio();
    night.value += ((inFlight ? 0 : THREE.MathUtils.clamp((-alt - 3) / 10, 0, 1)) - night.value) * ease;
    stars.mat.uniforms.dpr.value = gl.getPixelRatio();
    // Equatorial to local east-facing frame: hour angle about the pole, then tip the pole down to its altitude.
    const lst = THREE.MathUtils.degToRad(siderealDegrees(date, lon));
    const basis = new THREE.Matrix4();
    const phi = THREE.MathUtils.degToRad(lat);
    // Basis vectors of the equatorial frame written as (south, up, west) = (+x, +y, +z).
    const mer = new THREE.Vector3(Math.sin(phi), Math.cos(phi), 0);
    const north = new THREE.Vector3(-Math.cos(phi), Math.sin(phi), 0);
    const east = new THREE.Vector3(0, 0, -1);
    const x = mer.clone().multiplyScalar(Math.cos(lst)).addScaledVector(east, -Math.sin(lst));
    const ra90 = mer.clone().multiplyScalar(Math.sin(lst)).addScaledVector(east, Math.cos(lst));
    basis.makeBasis(x, north, ra90.negate());
    sphere.current!.quaternion.setFromRotationMatrix(basis);
  });

  return (
    <group ref={root} rotation-x={TILT}>
      <mesh material={dome} renderOrder={-2} frustumCulled={false}>
        <sphereGeometry args={[100, 48, 32]} />
      </mesh>
      <group ref={sphere}>
        {stars && <points geometry={stars.geo} material={stars.mat} renderOrder={-1} frustumCulled={false} />}
        {stars && (
          <points
            ref={flying}
            geometry={stars.geo}
            material={stars.flight}
            visible={false}
            renderOrder={3}
            frustumCulled={false}
          />
        )}
      </group>
    </group>
  );
}
