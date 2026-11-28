"use client";
/**
 * Interactive digital twin. Renders a TwinLayout as instanced boxes with a
 * custom shader that morphs between "physical" (solid, lit) and "digital"
 * (x-ray wireframe + surface point cloud) via `digital` (0..1). Zones are
 * selectable; the camera glides to each zone; data streams rise from every
 * zone into a central intelligence node.
 */
import { CameraControls, Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type { TwinLayout } from "@/lib/twins";
import { boxEdge, bindUniforms } from "./glsl";

const LIME = new THREE.Color("#c8ff00");

const vert = /* glsl */ `
  attribute float aZone;
  varying vec3 vLocal; varying vec3 vHalf; varying vec3 vN; varying float vZone; varying vec3 vWorld;
  void main(){
    vec3 scale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vLocal = position * scale; vHalf = 0.5 * scale; vN = normal; vZone = aZone;
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const frag = /* glsl */ `
  uniform float uDigital; uniform float uSel; uniform float uTime; uniform vec3 uLime; uniform float uScanY;
  varying vec3 vLocal; varying vec3 vHalf; varying vec3 vN; varying float vZone; varying vec3 vWorld;
  ${boxEdge}
  void main(){
    vec3 L = normalize(vec3(0.5, 1.0, 0.35));
    float diff = max(dot(vN, L), 0.0);
    // physical: titanium/obsidian materials
    vec3 base = vZone < -0.5 ? vec3(0.11, 0.115, 0.125) : vec3(0.2, 0.21, 0.225);
    if (vN.y > 0.5 && vZone < -0.5) base = vec3(0.07, 0.072, 0.078);
    vec3 phys = base * (0.35 + 0.85 * diff);
    float e = boxEdge(vLocal, vHalf, 0.018);
    phys += e * 0.05;

    bool isSel = uSel > -0.5 && abs(vZone - uSel) < 0.5;
    bool dimmed = uSel > -0.5 && !isSel;

    vec3 dig = uLime * e * (vZone < -0.5 ? 0.35 : 0.95);
    dig += uLime * 0.05 + uLime * e * 0.25;
    float band = exp(-pow((vWorld.y - uScanY) * 6.0, 2.0));
    dig += uLime * band * 0.5;

    // scan-plane sweep: reality converts to data as the plane passes
    float sweep = mix(-14.0, 14.0, uDigital);
    float dl = 1.0 - smoothstep(sweep - 0.6, sweep + 0.6, vWorld.x);
    float front = exp(-pow((vWorld.x - sweep) * 2.5, 2.0)) * step(0.01, uDigital) * step(uDigital, 0.99);
    vec3 col = mix(phys, dig, dl) + uLime * front * (0.6 + e);
    float alpha = mix(1.0, 0.18 + e * 0.82, dl);
    if (isSel) { col += uLime * (0.12 + 0.08 * sin(uTime * 4.0)) + uLime * e * 0.6; alpha = max(alpha, 0.55); }
    if (dimmed) { col *= 0.35; alpha *= 0.55; }
    gl_FragColor = vec4(col, alpha);
  }
`;

const ptVert = /* glsl */ `
  uniform float uTime; uniform float uDigital; uniform float uScanY;
  attribute float aSeed;
  varying float vA;
  void main(){
    vec3 p = position;
    float sweep = mix(-14.0, 14.0, uDigital);
    float dl = 1.0 - smoothstep(sweep - 0.6, sweep + 0.6, p.x);
    float front = exp(-pow((p.x - sweep) * 2.0, 2.0)) * step(0.01, uDigital) * step(uDigital, 0.99);
    p.y += front * 0.25 * sin(aSeed * 40.0 + uTime * 6.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float band = exp(-pow((p.y - uScanY) * 5.0, 2.0));
    vA = dl * (0.35 + 0.65 * fract(aSeed * 13.1 + uTime * 0.4)) + band * dl + front * 1.5;
    gl_PointSize = (1.6 + band * 2.5) * (30.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const ptFrag = /* glsl */ `
  uniform vec3 uLime; varying float vA;
  void main(){
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    gl_FragColor = vec4(mix(vec3(0.85, 0.9, 0.95), uLime, 0.7), vA * (1.0 - r * 2.0));
  }
`;

function samplePoints(layout: TwinLayout, total: number) {
  const area = layout.boxes.map(({ s }) => 2 * (s[0] * s[1] + s[1] * s[2] + s[0] * s[2]));
  const sum = area.reduce((a, c) => a + c, 0);
  const pos: number[] = [];
  const seed: number[] = [];
  layout.boxes.forEach(({ p, s }, i) => {
    const n = Math.max(4, Math.round((area[i] / sum) * total));
    for (let k = 0; k < n; k++) {
      const face = Math.floor(Math.random() * 6);
      const axis = face >> 1;
      const sign = face & 1 ? 1 : -1;
      const v = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5];
      v[axis] = 0.5 * sign;
      pos.push(p[0] + v[0] * s[0], p[1] + v[1] * s[1], p[2] + v[2] * s[2]);
      seed.push(Math.random());
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  return g;
}

export default function Twin({
  layout,
  digital,
  selected,
  onSelect,
  mobile = false,
}: {
  layout: TwinLayout;
  digital: MutableRefObject<number>;
  selected: number;
  onSelect: (i: number) => void;
  mobile?: boolean;
}) {
  const controls = useRef<CameraControls>(null);
  const uniforms = useMemo(
    () => ({
      uDigital: { value: 0 },
      uSel: { value: -1 },
      uTime: { value: 0 },
      uScanY: { value: 0 },
      uLime: { value: LIME },
    }),
    []
  );
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { geo, count } = useMemo(() => {
    const g = new THREE.BoxGeometry();
    const z = new Float32Array(layout.boxes.length);
    layout.boxes.forEach((bx, i) => (z[i] = bx.zone));
    g.setAttribute("aZone", new THREE.InstancedBufferAttribute(z, 1));
    return { geo: g, count: layout.boxes.length };
  }, [layout]);

  const setMesh = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    const o = new THREE.Object3D();
    layout.boxes.forEach(({ p, s }, i) => {
      o.position.set(...p);
      o.scale.set(...s);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  const cloud = useMemo(() => samplePoints(layout, mobile ? 9000 : 22000), [layout, mobile]);

  // data streams: zone anchor -> intelligence node
  const core = useMemo(() => new THREE.Vector3(0, 7, 0), []);
  const streams = useMemo(() => {
    const curves = layout.zones.map((z) => {
      const a = new THREE.Vector3(...z.anchor).setY(1.2);
      const mid = a.clone().lerp(core, 0.5).setY(core.y + 1.5);
      return new THREE.QuadraticBezierCurve3(a, mid, core);
    });
    const lp: number[] = [];
    curves.forEach((c) => {
      const pts = c.getPoints(32);
      for (let i = 0; i < pts.length - 1; i++) lp.push(...pts[i].toArray(), ...pts[i + 1].toArray());
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
    const headGeo = new THREE.BufferGeometry();
    headGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(curves.length * 4 * 3), 3));
    return { curves, lineGeo, headGeo };
  }, [layout, core]);
  const lineMat = useRef<THREE.LineBasicMaterial>(null);
  const headMat = useRef<THREE.PointsMaterial>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const v = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const z = layout.zones[selected];
    const cam = z ? z.camera : layout.overview.camera;
    const tgt = z ? z.target : layout.overview.target;
    c.setLookAt(...cam, ...tgt, true);
    uniforms.uSel.value = selected;
  }, [selected, layout, uniforms]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = digital.current;
    uniforms.uTime.value = t;
    uniforms.uDigital.value += (d - uniforms.uDigital.value) * (1 - Math.exp(-delta * 3));
    uniforms.uScanY.value = ((t * 0.6) % 4) - 0.5;
    const dd = uniforms.uDigital.value;
    if (matRef.current) matRef.current.depthWrite = dd < 0.5;
    if (lineMat.current) lineMat.current.opacity = dd * 0.4;
    if (headMat.current) headMat.current.opacity = dd;
    if (coreRef.current) {
      coreRef.current.visible = dd > 0.05;
      coreRef.current.rotation.y = t * 0.8;
      coreRef.current.rotation.x = t * 0.5;
      coreRef.current.scale.setScalar(0.5 + dd * 0.5 + Math.sin(t * 3) * 0.04);
    }
    const pos = streams.headGeo.attributes.position as THREE.BufferAttribute;
    streams.curves.forEach((c, i) => {
      for (let k = 0; k < 4; k++) {
        c.getPoint((t * 0.35 + k * 0.25 + i * 0.11) % 1, v);
        pos.setXYZ(i * 4 + k, v.x, v.y, v.z);
      }
    });
    pos.needsUpdate = true;
  });

  return (
    <>
      <color attach="background" args={["#060708"]} />
      <CameraControls
        ref={controls}
        makeDefault
        minPolarAngle={0.2}
        maxPolarAngle={1.35}
        minDistance={6}
        maxDistance={40}
        smoothTime={0.6}
        mouseButtons={{ left: 1, middle: 0, right: 2, wheel: 0 }}
        touches={{ one: 0, two: 64, three: 0 }}
      />
      <instancedMesh
        ref={setMesh}
        args={[geo, undefined, count]}
        onClick={(e) => {
          e.stopPropagation();
          const id = e.instanceId;
          if (id == null) return;
          const zone = layout.boxes[id].zone;
          if (zone >= 0) onSelect(zone);
        }}
        onPointerOver={(e) => {
          const id = e.instanceId;
          if (id != null && layout.boxes[id].zone >= 0) document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <shaderMaterial ref={bindUniforms(uniforms, matRef)} vertexShader={vert} fragmentShader={frag} transparent />
      </instancedMesh>
      <points geometry={cloud}>
        <shaderMaterial
          vertexShader={ptVert}
          fragmentShader={ptFrag}
          ref={bindUniforms(uniforms)}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments geometry={streams.lineGeo}>
        <lineBasicMaterial ref={lineMat} color="#c8ff00" transparent opacity={0} depthWrite={false} />
      </lineSegments>
      <points geometry={streams.headGeo}>
        <pointsMaterial ref={headMat} color="#efffb8" size={0.35} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <mesh ref={coreRef} position={core}>
        <icosahedronGeometry args={[0.8, 1]} />
        <meshBasicMaterial color="#c8ff00" wireframe />
      </mesh>
      {layout.zones.map((z, i) => (
        <Html key={z.id} position={z.anchor} center zIndexRange={[20, 0]}>
          <button
            onClick={() => onSelect(selected === i ? -1 : i)}
            aria-label={`Inspect ${z.label}`}
            className={`mono group flex items-center gap-2 whitespace-nowrap border px-2.5 py-1.5 text-[10px] backdrop-blur transition ${
              selected === i
                ? "border-lime bg-lime text-obsidian"
                : "border-titanium/30 bg-obsidian/60 text-paper hover:border-lime hover:text-lime"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                z.signal === "alert" ? "bg-[#ff5a36]" : z.signal === "watch" ? "bg-[#ffc400]" : "bg-lime"
              } ${selected === i ? "!bg-obsidian" : ""}`}
            />
            {z.label}
          </button>
        </Html>
      ))}
    </>
  );
}


