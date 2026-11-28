"use client";
/**
 * The CHIWIQ Intelligence Core — an original procedural entity.
 * A graphite particle sphere threaded by whiteout "thought" filaments. Four states
 * blend smoothly on the GPU:
 *   idle       — slow breathing, gentle noise
 *   listening  — the surface flattens into concentric ripples facing the user
 *   thinking   — particles condense into orbiting latitudinal rings and spin
 *   responding — radial pulses push outward in sync with a voice envelope
 */
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { snoise, bindUniforms } from "./glsl";

export type CoreState = "idle" | "listening" | "thinking" | "responding";

const vert = /* glsl */ `
  uniform float uTime; uniform vec4 uW; uniform float uVoice; uniform vec2 uPointer;
  attribute vec3 aRand;
  varying float vGlow; varying float vLime; varying float vDepth;
  ${snoise}
  void main(){
    vec3 dir = normalize(position);
    float t = uTime;
    // idle
    float n = snoise(dir * 1.6 + vec3(0.0, t * 0.15, 0.0));
    float rIdle = 1.0 + n * 0.12 + sin(t * 1.1) * 0.02;
    vec3 pIdle = dir * rIdle;

    // listening: ripples travelling across the front hemisphere
    float facing = dir.z * 0.5 + 0.5;
    float ripple = sin(length(dir.xy) * 22.0 - t * 6.0) * 0.06 * facing;
    vec3 pListen = dir * (1.0 + ripple + n * 0.04);

    // thinking: collapse into spinning latitudinal rings
    float lat = asin(clamp(dir.y, -1.0, 1.0));
    float bands = 7.0;
    float q = (floor(lat / 3.14159 * bands + 0.5) / bands) * 3.14159;
    float spin = t * (1.2 + aRand.x * 0.8) * (mod(floor(lat * 4.0), 2.0) * 2.0 - 1.0);
    float lon = atan(dir.z, dir.x) + spin;
    vec3 ring = vec3(cos(q) * cos(lon), sin(q), cos(q) * sin(lon));
    vec3 pThink = ring * (0.92 + aRand.y * 0.06);

    // responding: outward pulses driven by voice envelope
    float pulse = sin(dot(dir, vec3(0.0, 1.0, 0.0)) * 3.0 - t * 5.0) * 0.5 + 0.5;
    vec3 pResp = dir * (1.0 + uVoice * (0.18 + pulse * 0.22) + n * 0.08);

    vec3 p = pIdle * uW.x + pListen * uW.y + pThink * uW.z + pResp * uW.w;
    // magnetic pointer influence
    vec3 pp = vec3(uPointer * 1.4, 0.8);
    float infl = exp(-pow(length(p - pp), 2.0) * 2.0);
    p += normalize(p - pp + 0.0001) * infl * 0.15;

    vLime = smoothstep(0.55, 1.0, aRand.z) * (0.4 + uW.z * 0.6 + uW.w * 0.6) + n * 0.3 * uW.x;
    vGlow = 0.45 + n * 0.3 + uW.w * uVoice * 0.6;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_PointSize = (1.0 + aRand.z * 2.0) * (9.0 / -mv.z) * (1.0 + uW.w * uVoice * 0.6);
    gl_Position = projectionMatrix * mv;
  }
`;

const frag = /* glsl */ `
  varying float vGlow; varying float vLime; varying float vDepth;
  void main(){
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.0, r);
    vec3 titanium = vec3(0.42, 0.42, 0.40); // blackstone-to-whiteout midtone
    vec3 highlight = vec3(0.953, 0.953, 0.933); // whiteout
    vec3 col = mix(titanium, highlight, clamp(vLime, 0.0, 1.0));
    float depthFade = smoothstep(5.2, 3.2, vDepth);
    gl_FragColor = vec4(col * vGlow * 0.75, a * (0.18 + 0.5 * depthFade));
  }
`;

const STATES: Record<CoreState, [number, number, number, number]> = {
  idle: [1, 0, 0, 0],
  listening: [0, 1, 0, 0],
  thinking: [0, 0, 1, 0],
  responding: [0, 0, 0, 1],
};

export default function IntelligenceCore({
  state,
  voice,
  mobile = false,
}: {
  state: MutableRefObject<CoreState>;
  voice: MutableRefObject<number>;
  mobile?: boolean;
}) {
  const geo = useMemo(() => {
    const n = mobile ? 9000 : 22000;
    const pos = new Float32Array(n * 3);
    const rnd = new Float32Array(n * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pos.set([Math.cos(th) * r, y, Math.sin(th) * r], i * 3);
      rnd.set([Math.random(), Math.random(), Math.random()], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 3));
    return g;
  }, [mobile]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uW: { value: new THREE.Vector4(1, 0, 0, 0) },
      uVoice: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
    }),
    []
  );
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);

  useFrame((s, dt) => {
    uniforms.uTime.value = s.clock.elapsedTime;
    const w = STATES[state.current];
    const k = Math.min(1, dt * 3.5);
    const u = uniforms.uW.value;
    u.set(u.x + (w[0] - u.x) * k, u.y + (w[1] - u.y) * k, u.z + (w[2] - u.z) * k, u.w + (w[3] - u.w) * k);
    uniforms.uVoice.value += (voice.current - uniforms.uVoice.value) * 0.25;
    uniforms.uPointer.value.lerp(s.pointer, 0.05);
    if (group.current) {
      group.current.rotation.y += dt * (0.08 + u.z * 0.4);
      group.current.rotation.x = s.pointer.y * 0.15;
    }
    if (halo.current) {
      const m = halo.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.0 + u.y * 0.025 + u.w * uniforms.uVoice.value * 0.05;
      halo.current.scale.setScalar(1.25 + u.w * uniforms.uVoice.value * 0.2);
    }
  });

  return (
    <>
      <group ref={group}>
        <points geometry={geo}>
          <shaderMaterial
            vertexShader={vert}
            fragmentShader={frag}
            ref={bindUniforms(uniforms)}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
      <mesh ref={halo}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshBasicMaterial color="#f3f3ee" transparent opacity={0} side={THREE.BackSide} depthWrite={false} />
      </mesh>
    </>
  );
}
