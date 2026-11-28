"use client";
/**
 * Chapter 11 — the final horizon. A stylised halftone planet: land masses as
 * titanium dot-matrix, population centres as lime nodes connected by a network
 * of light, a thin atmosphere and a sunrise breaking over the limb.
 * The camera pulls back from low orbit as the visitor scrolls.
 * Stand-in for Asset 15 until the Flow/Veo film is ready.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { bindUniforms } from "./glsl";

const dotVert = /* glsl */ `
  uniform float uTime;
  attribute float aLand; attribute float aCity;
  varying float vLand; varying float vCity; varying float vFacing; varying float vSun;
  void main(){
    vLand = aLand; vCity = aCity;
    vec3 n = normalize(normalMatrix * position);
    vFacing = n.z;
    vSun = dot(normalize(position), normalize(vec3(0.0, 0.25, -1.0)));
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float tw = aCity > 0.5 ? 1.0 + 0.4 * sin(uTime * 3.0 + position.x * 40.0) : 1.0;
    gl_PointSize = (aCity > 0.5 ? 3.2 : 1.7) * tw * (6.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const dotFrag = /* glsl */ `
  varying float vLand; varying float vCity; varying float vFacing; varying float vSun;
  void main(){
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    if (vFacing < -0.05) discard;
    vec3 col = vCity > 0.5 ? vec3(0.8, 1.0, 0.0) * 1.6 : mix(vec3(0.12, 0.13, 0.15), vec3(0.72, 0.75, 0.8), vLand);
    float a = vCity > 0.5 ? 1.0 : mix(0.18, 0.85, vLand);
    a *= smoothstep(-0.05, 0.4, vFacing);
    col += vec3(1.0, 0.95, 0.8) * smoothstep(0.6, 1.0, vSun) * 0.4 * vLand;
    gl_FragColor = vec4(col, a * smoothstep(0.5, 0.2, r));
  }
`;

const atmoVert = /* glsl */ `
  varying vec3 vN; varying vec3 vP;
  void main(){ vN = normalize(normalMatrix * normal); vP = (modelViewMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * vec4(vP,1.0); }
`;
const atmoFrag = /* glsl */ `
  uniform float uSun;
  varying vec3 vN; varying vec3 vP;
  void main(){
    float f = pow(1.0 - abs(dot(normalize(-vP), vN)), 3.0);
    vec3 col = mix(vec3(0.5, 0.55, 0.6), vec3(0.78, 1.0, 0.0), 0.35);
    float top = smoothstep(-0.2, 1.0, vN.y);
    col += vec3(1.0, 0.97, 0.85) * top * uSun * 1.5;
    gl_FragColor = vec4(col, f * (0.3 + top * uSun * 0.8));
  }
`;

const glowVert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const glowFrag = /* glsl */ `
  uniform float uSun; varying vec2 vUv;
  void main(){
    float d = length(vUv - 0.5) * 2.0;
    float core = exp(-d * 9.0) * 1.6;
    float halo = exp(-d * 3.2) * 0.55;
    float streak = exp(-abs(vUv.y - 0.5) * 60.0) * exp(-abs(vUv.x - 0.5) * 2.5) * 0.6;
    vec3 col = vec3(1.0, 0.98, 0.9) * core + mix(vec3(0.78, 1.0, 0.0), vec3(1.0, 0.95, 0.8), 0.5) * (halo + streak);
    gl_FragColor = vec4(col * uSun * (1.0 - smoothstep(0.6, 1.0, d)), 1.0);
  }
`;

export default function Horizon({ progress, mobile = false }: { progress: MutableRefObject<number>; mobile?: boolean }) {
  const camera = useThree((s) => s.camera);

  const { dots, cities } = useMemo(() => {
    const n = mobile ? 26000 : 60000;
    const pos = new Float32Array(n * 3);
    const land = new Float32Array(n);
    const city = new Float32Array(n);
    const cityPts: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    // CPU noise for land mask — same simplex math via a tiny JS port is overkill;
    // use layered trig noise, good enough for a stylised planet.
    const f = (x: number, y: number, z: number) =>
      Math.sin(x * 2.1 + Math.sin(y * 1.7)) * 0.5 +
      Math.sin(y * 2.9 + Math.sin(z * 2.3)) * 0.35 +
      Math.sin(z * 3.7 + Math.sin(x * 3.1)) * 0.25 +
      Math.sin(x * 5.3 - z * 4.1) * Math.cos(y * 4.7) * 0.18;
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const x = Math.cos(th) * r;
      const z = Math.sin(th) * r;
      pos.set([x, y, z], i * 3);
      const l = f(x, y, z) - Math.abs(y) * 0.35;
      land[i] = l > 0.18 ? 1 : 0;
      if (land[i] && Math.random() < 0.006 && Math.abs(y) < 0.75) {
        city[i] = 1;
        cityPts.push(new THREE.Vector3(x, y, z));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aLand", new THREE.BufferAttribute(land, 1));
    g.setAttribute("aCity", new THREE.BufferAttribute(city, 1));
    return { dots: g, cities: cityPts };
  }, [mobile]);

  const net = useMemo(() => {
    const lp: number[] = [];
    const curves: THREE.CubicBezierCurve3[] = [];
    cities.forEach((a, i) => {
      // connect to 2 nearest
      const near = cities
        .map((b, j) => ({ j, d: a.distanceTo(b) }))
        .filter((o) => o.j !== i)
        .sort((p, q) => p.d - q.d)
        .slice(0, 2);
      near.forEach(({ j, d }) => {
        if (j < i && d < 0.6) return;
        const b = cities[j];
        const lift = 1 + d * 0.35;
        const c1 = a.clone().lerp(b, 0.33).normalize().multiplyScalar(lift);
        const c2 = a.clone().lerp(b, 0.66).normalize().multiplyScalar(lift);
        const c = new THREE.CubicBezierCurve3(a, c1, c2, b);
        curves.push(c);
        const pts = c.getPoints(24);
        for (let k = 0; k < pts.length - 1; k++) lp.push(...pts[k].toArray(), ...pts[k + 1].toArray());
      });
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
    const hg = new THREE.BufferGeometry();
    hg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(curves.length * 3), 3));
    return { g, hg, curves };
  }, [cities]);

  const dotUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const atmoUniforms = useMemo(() => ({ uSun: { value: 0 } }), []);
  const planet = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Mesh>(null);
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const p = progress.current;
    dotUniforms.uTime.value = t;
    atmoUniforms.uSun.value = THREE.MathUtils.smoothstep(p, 0.25, 0.85);
    if (planet.current) planet.current.rotation.y += dt * 0.04;
    // camera: from just above the surface to high orbit
    const e = THREE.MathUtils.smoothstep(p, 0, 1);
    camera.position.set(0, THREE.MathUtils.lerp(1.08, 0.35, e), THREE.MathUtils.lerp(0.55, 3.4, e));
    camera.lookAt(0, THREE.MathUtils.lerp(1.3, 0.25, e), 0);
    if (sun.current) sun.current.lookAt(camera.position);
    const pos = net.hg.attributes.position as THREE.BufferAttribute;
    net.curves.forEach((c, i) => {
      c.getPoint((t * 0.3 + i * 0.173) % 1, v);
      pos.setXYZ(i, v.x, v.y, v.z);
    });
    pos.needsUpdate = true;
  });

  return (
    <>
      <color attach="background" args={["#030304"]} />
      <Stars />
      {/* sunrise behind the limb */}
      <mesh ref={sun} position={[0.5, 2.0, -2.6]}>
        <planeGeometry args={[4, 4]} />
        <shaderMaterial
          vertexShader={glowVert}
          fragmentShader={glowFrag}
          ref={bindUniforms(atmoUniforms)}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <group ref={planet}>
        <mesh>
          <sphereGeometry args={[0.995, 64, 64]} />
          <meshBasicMaterial color="#050607" />
        </mesh>
        <points geometry={dots}>
          <shaderMaterial vertexShader={dotVert} fragmentShader={dotFrag} ref={bindUniforms(dotUniforms)} transparent depthWrite={false} />
        </points>
        <lineSegments geometry={net.g}>
          <lineBasicMaterial color="#c8ff00" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
        </lineSegments>
        <points geometry={net.hg}>
          <pointsMaterial color="#f4ffd0" size={0.018} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
        </points>
      </group>
      <mesh scale={1.06}>
        <sphereGeometry args={[1, 64, 64]} />
        <shaderMaterial
          vertexShader={atmoVert}
          fragmentShader={atmoFrag}
          ref={bindUniforms(atmoUniforms)}
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

function Stars() {
  const g = useMemo(() => {
    const n = 2500;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 20);
      pos.set(v.toArray(), i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);
  return (
    <points geometry={g}>
      <pointsMaterial color="#b9bec5" size={0.06} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

