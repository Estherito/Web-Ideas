"use client";
/**
 * Chapter 01 hero — a procedural city at night. A lime scan wave travels
 * outward and, as the visitor scrolls, the "intelligence layer" (wireframes,
 * floor lines, vehicle telemetry, data arcs) is revealed beneath reality.
 * Stand-in for Asset 02 until the Flow/Veo film is ready.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { boxEdge, hash, bindUniforms } from "./glsl";

const LIME = new THREE.Color("#c8ff00");
const FOG = new THREE.Color("#060708");

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const sharedUniforms = () => ({
  uTime: { value: 0 },
  uRadius: { value: 0 },
  uLime: { value: LIME },
  uFog: { value: FOG },
});

const buildingVert = /* glsl */ `
  varying vec3 vWorld; varying vec3 vLocal; varying vec3 vHalf; varying vec3 vN; varying float vDepth; varying float vH;
  void main(){
    vec3 scale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vLocal = position * scale;
    vHalf = 0.5 * scale;
    vH = scale.y;
    vN = normal;
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vec4 mv = viewMatrix * w;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const buildingFrag = /* glsl */ `
  uniform float uTime; uniform float uRadius; uniform vec3 uLime; uniform vec3 uFog;
  varying vec3 vWorld; varying vec3 vLocal; varying vec3 vHalf; varying vec3 vN; varying float vDepth; varying float vH;
  ${hash}
  ${boxEdge}
  void main(){
    vec3 L = normalize(vec3(0.4, 0.9, 0.3));
    float diff = max(dot(vN, L), 0.0);
    vec3 col = vec3(0.045, 0.05, 0.058) * (0.55 + 0.6 * diff);
    // titanium sheen on roofs
    if (vN.y > 0.5) col += vec3(0.03, 0.032, 0.036);

    // windows (physical reality)
    float side = 1.0 - step(0.5, abs(vN.y));
    vec3 wp = vWorld * vec3(4.0, 3.2, 4.0);
    float fl = fract(wp.y);
    float cl = fract(abs(vN.x) > 0.5 ? wp.z : wp.x);
    float win = step(0.3, fl) * step(fl, 0.75) * step(0.25, cl) * step(cl, 0.7) * side;
    float lit = step(0.68, hash13(floor(wp)));
    float flick = 0.85 + 0.15 * sin(uTime * 2.0 + hash13(floor(wp)) * 40.0);
    col += win * lit * flick * mix(vec3(1.0, 0.78, 0.52), vec3(0.85, 0.9, 1.0), hash13(floor(wp) + 3.1)) * 0.42;

    // intelligence layer
    float d = length(vWorld.xz);
    float scanned = 1.0 - smoothstep(uRadius - 2.5, uRadius, d);
    float front = exp(-pow((d - uRadius) * 0.9, 2.0));
    float pr = mod(uTime * 7.0, 70.0);
    float pulse = exp(-pow((d - pr) * 1.4, 2.0)) * scanned;

    float e = boxEdge(vLocal, vHalf, 0.022);
    float floors = smoothstep(0.92, 1.0, 1.0 - abs(fract(vWorld.y * 2.5) - 0.5) * 2.0) * side;

    col = mix(col, col * 0.35 + vec3(0.01, 0.012, 0.0), scanned * 0.8);
    col += uLime * e * scanned * (0.8 + 0.6 * smoothstep(1.5, 7.0, vH));
    col += uLime * scanned * smoothstep(3.0, 9.0, vH) * (0.04 + 0.04 * sin(uTime * 2.0 + vH));
    col += uLime * floors * scanned * 0.22;
    col += uLime * front * (0.18 + e * 1.4);
    col += uLime * pulse * (0.08 + e * 0.9);

    float fog = smoothstep(12.0, 52.0, vDepth);
    col = mix(col, uFog, fog);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const groundVert = /* glsl */ `
  varying vec3 vWorld; varying float vDepth;
  void main(){
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vec4 mv = viewMatrix * w; vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const groundFrag = /* glsl */ `
  uniform float uTime; uniform float uRadius; uniform vec3 uLime; uniform vec3 uFog;
  varying vec3 vWorld; varying float vDepth;
  float line(float x, float w){ float f = abs(fract(x) - 0.5); float aa = fwidth(x); return 1.0 - smoothstep(w, w + aa, 0.5 - f); }
  void main(){
    vec3 col = vec3(0.02, 0.022, 0.025);
    // roads every 5 units
    vec2 r = abs(mod(vWorld.xz + 2.5, 5.0) - 2.5);
    float road = 1.0 - step(0.3, min(r.x, r.y));
    col += road * vec3(0.012);
    float lane = road * (1.0 - smoothstep(0.0, 0.02, abs(min(r.x, r.y)))) * step(0.5, fract((vWorld.x + vWorld.z) * 1.5));
    col += lane * vec3(0.06);

    float d = length(vWorld.xz);
    float scanned = 1.0 - smoothstep(uRadius - 2.5, uRadius, d);
    float front = exp(-pow((d - uRadius) * 0.9, 2.0));
    float grid = max(line(vWorld.x * 2.0, 0.015), line(vWorld.z * 2.0, 0.015));
    float rings = smoothstep(0.97, 1.0, 1.0 - abs(fract(d * 0.5 - uTime * 0.15) - 0.5) * 2.0);
    col += uLime * grid * scanned * 0.12;
    col += uLime * rings * scanned * 0.05;
    col += uLime * road * scanned * 0.03;
    col += uLime * front * 0.35;

    float fog = smoothstep(12.0, 52.0, vDepth);
    col = mix(col, uFog, fog);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const carVert = /* glsl */ `
  uniform float uTime; uniform float uRadius;
  attribute vec4 aCar; attribute float aLane;
  varying float vScanned; varying float vLane; varying float vDepth;
  void main(){
    float along = mod(aCar.w + uTime * aCar.z * aLane, 50.0) - 25.0;
    vec3 p = aCar.x < 0.5 ? vec3(along, 0.06, aCar.y + aLane * 0.12) : vec3(aCar.y + aLane * 0.12, 0.06, along);
    float d = length(p.xz);
    vScanned = 1.0 - smoothstep(uRadius - 2.5, uRadius, d);
    vLane = aLane;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_PointSize = (vScanned > 0.5 ? 5.0 : 3.2) * (22.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const carFrag = /* glsl */ `
  uniform vec3 uLime; varying float vScanned; varying float vLane; varying float vDepth;
  void main(){
    vec2 c = gl_PointCoord - 0.5; float r = length(c);
    float a = smoothstep(0.5, 0.0, r);
    vec3 phys = vLane > 0.0 ? vec3(1.0, 0.92, 0.8) : vec3(1.0, 0.18, 0.12);
    vec3 col = mix(phys, uLime, vScanned);
    a *= 1.0 - smoothstep(18.0, 50.0, vDepth);
    gl_FragColor = vec4(col * 1.4, a);
  }
`;

export default function CityScan({
  progress,
  mobile = false,
}: {
  progress: MutableRefObject<number>;
  mobile?: boolean;
}) {
  const uniforms = useMemo(sharedUniforms, []);
  const N = mobile ? 15 : 24;
  const camera = useThree((s) => s.camera);

  const { matrices, count, tops } = useMemo(() => {
    const r = rand(7);
    const m: THREE.Matrix4[] = [];
    const t: THREE.Vector3[] = [];
    const o = new THREE.Object3D();
    for (let i = -N; i <= N; i++) {
      for (let j = -N; j <= N; j++) {
        if (i % 5 === 0 || j % 5 === 0) continue;
        if (r() < 0.08) continue; // plazas
        const dist = Math.hypot(i, j);
        const downtown = Math.exp(-(dist * dist) / 90);
        let h = 0.3 + r() * 1.3 + downtown * (2 + r() * 7);
        if (r() < 0.025) h += 4 + r() * 6;
        const fw = 0.62 + r() * 0.26;
        const fd = 0.62 + r() * 0.26;
        o.position.set(i, h / 2, j);
        o.scale.set(fw, h, fd);
        o.updateMatrix();
        m.push(o.matrix.clone());
        if (h > 5) t.push(new THREE.Vector3(i, h, j));
      }
    }
    return { matrices: m, count: m.length, tops: t };
  }, [N]);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const setMesh = (mesh: THREE.InstancedMesh | null) => {
    meshRef.current = mesh;
    if (!mesh) return;
    matrices.forEach((mx, i) => mesh.setMatrixAt(i, mx));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  const cars = useMemo(() => {
    const r = rand(11);
    const n = mobile ? 260 : 700;
    const car = new Float32Array(n * 4);
    const lane = new Float32Array(n);
    const pos = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const road = Math.round((r() * 2 - 1) * (N / 5)) * 5;
      car.set([r() < 0.5 ? 0 : 1, road, 0.6 + r() * 1.6, r() * 50], k * 4);
      lane[k] = r() < 0.5 ? -1 : 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aCar", new THREE.BufferAttribute(car, 4));
    g.setAttribute("aLane", new THREE.BufferAttribute(lane, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    return g;
  }, [N, mobile]);

  // data arcs between tall towers
  const arcs = useMemo(() => {
    const r = rand(3);
    const curves: THREE.QuadraticBezierCurve3[] = [];
    for (let k = 0; k < Math.min(26, tops.length * 2); k++) {
      const a = tops[Math.floor(r() * tops.length)];
      const b = tops[Math.floor(r() * tops.length)];
      if (!a || !b || a === b) continue;
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y = Math.max(a.y, b.y) + a.distanceTo(b) * 0.35 + 1;
      curves.push(new THREE.QuadraticBezierCurve3(a.clone(), mid, b.clone()));
    }
    const linePts: number[] = [];
    curves.forEach((c) => {
      const pts = c.getPoints(40);
      for (let i = 0; i < pts.length - 1; i++) linePts.push(...pts[i].toArray(), ...pts[i + 1].toArray());
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
    const headGeo = new THREE.BufferGeometry();
    headGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(curves.length * 3 * 3), 3));
    return { curves, lineGeo, headGeo };
  }, [tops]);

  const arcMat = useRef<THREE.LineBasicMaterial>(null);
  const headMat = useRef<THREE.PointsMaterial>(null);
  const radius = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const p = progress.current;
    // awakening: quick initial scan, then scroll expands it over the whole city
    const target = Math.min(4.5, t * 2.2) + p * 42;
    radius.current += (target - radius.current) * Math.min(1, dt * 2.5);
    uniforms.uTime.value = t;
    uniforms.uRadius.value = radius.current;

    // camera: slow orbit, rises & tilts with scroll
    const ang = t * 0.035 + p * 0.9;
    const dist = 27 - p * 6;
    const height = 9 + p * 16;
    camera.position.set(Math.sin(ang) * dist, height, Math.cos(ang) * dist);
    look.set(0, 1.5 - p * 1.5, 0);
    camera.lookAt(look);

    const reveal = THREE.MathUtils.smoothstep(p, 0.15, 0.55);
    if (arcMat.current) arcMat.current.opacity = reveal * 0.35;
    if (headMat.current) headMat.current.opacity = reveal;
    const pos = arcs.headGeo.attributes.position as THREE.BufferAttribute;
    arcs.curves.forEach((c, i) => {
      for (let k = 0; k < 3; k++) {
        c.getPoint((t * 0.25 + i * 0.137 + k * 0.33) % 1, tmp);
        pos.setXYZ(i * 3 + k, tmp.x, tmp.y, tmp.z);
      }
    });
    pos.needsUpdate = true;
  });

  return (
    <>
      <color attach="background" args={["#060708"]} />
      <instancedMesh ref={setMesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry />
        <shaderMaterial vertexShader={buildingVert} fragmentShader={buildingFrag} ref={bindUniforms(uniforms)} />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[140, 140]} />
        <shaderMaterial vertexShader={groundVert} fragmentShader={groundFrag} ref={bindUniforms(uniforms)} />
      </mesh>
      <points geometry={cars} frustumCulled={false}>
        <shaderMaterial
          vertexShader={carVert}
          fragmentShader={carFrag}
          ref={bindUniforms(uniforms)}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments geometry={arcs.lineGeo}>
        <lineBasicMaterial ref={arcMat} color="#c8ff00" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
      <points geometry={arcs.headGeo}>
        <pointsMaterial ref={headMat} color="#c8ff00" size={0.22} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
}
