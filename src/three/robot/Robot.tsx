import { type ThreeElements, useFrame } from "@react-three/fiber";
import { type ReactNode, useMemo, useRef } from "react";
import { AdditiveBlending, type Group, MathUtils, type Mesh, MeshBasicMaterial, ShaderMaterial, SphereGeometry, Vector2, Vector3 } from "three";
import { LAST_STATION, stations } from "@/data/portfolio";
import { getGame, JUMP_MS } from "@/lib/game";
import { clamp, smoothstep, travel } from "@/lib/travel";
import { SPACING } from "../layout";
import { LOW } from "../shared/device";
import { Solid, TONE_GLSL, toneUniforms } from "../shared/surface";
import { bodyModel, handModel, headModel } from "./parts";
import { type HandAt, type Pose, POSES } from "./poses";
import { faceSheet } from "./shape";

const HEAD_Y = 1.24;
const FLOOR = 0.015;

/** Mata digambar di shader: dua kapsul tegak yang bisa bergeser, menyipit, dan berpendar. */
function eyeMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: { uLook: { value: new Vector2() }, uOpen: { value: 1 }, uPower: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vDir;
      void main() {
        vDir = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vDir;
      uniform vec2 uLook;
      uniform float uOpen;
      uniform float uPower;
      float eye(vec2 p, float open) {
        vec2 b = vec2(0.118, max(0.27 * open, 0.03));
        float r = min(b.x, b.y);
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }
      void main() {
        vec2 p = vec2(vDir.x * 1.7, (vDir.y + 0.03) * 1.12) - uLook;
        float d = min(eye(p - vec2(-0.45, 0.0), uOpen), eye(p - vec2(0.45, 0.0), uOpen));
        float core = 1.0 - smoothstep(-0.012, 0.012, d);
        float inner = smoothstep(0.0, -0.11, d);
        float halo = exp(-max(d, 0.0) * 11.0) * 0.42 + exp(-max(d, 0.0) * 4.0) * 0.07;
        float lines = 0.9 + 0.1 * sin(vDir.y * 260.0);
        vec3 color = mix(vec3(1.0, 0.27, 0.04), vec3(1.0, 0.66, 0.36), inner) * core * lines;
        color += vec3(1.0, 0.2, 0.03) * halo * (1.0 - core);
        gl_FragColor = vec4(color * uPower, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Bayangan di lantai pada sisi terang, dan pantulan cahaya oranye pada sisi gelap. */
function floorMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { ...toneUniforms, uPower: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uPower;
      ${TONE_GLSL}
      void main() {
        float r = length(vUv);
        float fall = pow(1.0 - smoothstep(0.0, 1.0, r), 1.6);
        float dark = darkSide();
        vec3 color = mix(vec3(0.05, 0.06, 0.12), vec3(1.0, 0.24, 0.05), dark);
        float alpha = fall * mix(0.42, 0.4, dark) * uPower;
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
      }`,
  });
}

const lerp = MathUtils.lerp;
const mix3 = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => lerp(v, b[i], t)) as [number, number, number];
const blendHand = (a: HandAt, b: HandAt, t: number): HandAt => ({
  kind: t < 0.5 ? a.kind : b.kind,
  at: mix3(a.at, b.at, t),
  rot: mix3(a.rot, b.rot, t),
  wave: (t < 0.5 ? a : b).wave,
  size: lerp(a.size ?? 1, b.size ?? 1, t),
});

/** Pose di posisi perjalanan p, dalam koordinat dunia. */
function poseAt(p: number): Pose & { swap: number } {
  const i = Math.min(Math.floor(p), LAST_STATION - 1);
  const raw = p - i;
  const t = smoothstep(0.04, 0.96, raw);
  const a = POSES[i];
  const b = POSES[i + 1];
  const at = mix3(a.at, b.at, t);
  at[0] += p * SPACING;
  at[1] += Math.sin(t * Math.PI) * 0.35;
  return {
    at,
    scale: lerp(a.scale, b.scale, t),
    yaw: lerp(a.yaw, b.yaw, t),
    look: [lerp(a.look[0], b.look[0], t), lerp(a.look[1], b.look[1], t)],
    left: blendHand(a.left, b.left, t),
    right: blendHand(a.right, b.right, t),
    // Bentuk tangan berganti saat tangannya mengecil sekejap.
    swap: smoothstep(0, 0.13, Math.abs(t - 0.5)),
  };
}

/** Kelopak mata: 1 terbuka, 0 tertutup. Kadang berkedip dua kali. */
function blink(time: number) {
  const beat = time % 4.6;
  const twice = Math.floor(time / 4.6) % 3 === 1;
  const shut = (from: number) => 1 - smoothstep(0, 0.075, Math.abs(beat - from));
  return 1 - Math.max(shut(4.3), twice ? shut(4.02) : 0);
}

/** Robotnya hanya satu, jadi material khususnya dibuat sekali di sini. */
const eyes = eyeMaterial();
const ground = floorMaterial();
function setFace(x: number, y: number, open: number, power: number) {
  eyes.uniforms.uLook.value.set(x, y);
  eyes.uniforms.uOpen.value = open;
  eyes.uniforms.uPower.value = power;
}
function setFloor(power: number) {
  ground.uniforms.uPower.value = power;
}

/** Pengganti robot saat menggambar bayangan: bentuk sederhana yang sedikit lebih kecil dan tidak terlihat. */
const shadowBall = new SphereGeometry(1, 16, 10);
const unseen = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const Shadow = (props: Omit<ThreeElements["mesh"], "args">) => (LOW ? null : <mesh castShadow geometry={shadowBall} material={unseen} {...props} />);

const GAME = stations.findIndex((s) => s.id === "pilah-yuk");
/** Reaksi pada jawaban game: mengangguk saat benar, menggeleng pelan saat salah. */
function reaction() {
  const { motion } = getGame();
  const t = (performance.now() - motion.at) / JUMP_MS;
  const none = { nod: 0, shake: 0, joy: 0 };
  if (travel.reduced || motion.kind === "enter" || Math.abs(travel.current - GAME) > 0.3 || t > 1.5) return none;
  if (motion.kind === "right") return { ...none, nod: Math.sin(clamp(t, 0, 1) * Math.PI * 2) ** 2 * 0.3, joy: smoothstep(0.05, 0.2, t) * smoothstep(1, 0.8, t) };
  return { ...none, shake: Math.sin(clamp(t / 1.5, 0, 1) * Math.PI * 4) * 0.34 * smoothstep(1.5, 1, t) };
}

const INTRO = 1.15;
const settle = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const projected = new Vector3();

/** Robot pemandu. Selalu ada di layar dan berpindah pose di tiap stasiun. held: benda di antara kedua tangan. */
export function Robot({ held }: { held?: { station: number; node: ReactNode } }) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const head = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const prop = useRef<Group>(null);
  const floor = useRef<Mesh>(null);
  const meshes = useRef<{ left: Mesh | null; right: Mesh | null }>({ left: null, right: null });
  const state = useRef({ time: 0, intro: 0, yaw: 0, pitch: 0, ex: 0, ey: 0, seen: false });
  const face = useMemo(() => faceSheet(), []);

  useFrame(({ camera, pointer }, dt) => {
    const g = root.current;
    if (!g || !body.current || !head.current || !left.current || !right.current || !floor.current) return;
    const s = state.current;
    const step = Math.min(dt, 0.05);
    const still = travel.reduced;
    if (!still) s.time += step;
    s.intro = still ? INTRO : Math.min(s.intro + step, INTRO);
    const pose = poseAt(travel.current);
    const { scale } = pose;
    const bob = Math.sin(s.time * 1.25) * 0.07;

    g.position.set(pose.at[0], pose.at[1] + bob * scale, pose.at[2]);
    g.scale.setScalar(scale);

    // Mata lebih dulu mengikuti kursor, kepala menyusul, badan paling belakang.
    s.seen ||= pointer.x !== 0 || pointer.y !== 0;
    projected.set(pose.at[0], pose.at[1] + HEAD_Y * scale, pose.at[2]).project(camera);
    const wander = s.seen || still ? 0 : 1;
    const dx = s.seen && !still ? clamp((pointer.x - projected.x) * 0.9, -1, 1) : Math.sin(s.time * 0.55) * 0.35 * wander;
    const dy = s.seen && !still ? clamp((pointer.y - projected.y) * 0.8, -1, 1) : Math.sin(s.time * 0.4 + 1) * 0.2 * wander;
    const speed = clamp(travel.velocity, -2, 2);
    const ease = still ? 1 : 1 - Math.exp(-5 * step);
    const quick = still ? 1 : 1 - Math.exp(-14 * step);
    s.yaw += (pose.look[0] + dx * 0.42 + speed * 0.22 - s.yaw) * ease;
    s.pitch += (pose.look[1] + dy * 0.2 - s.pitch) * ease;
    s.ex += (clamp(dx + speed * 0.4, -1, 1) * 0.3 - s.ex) * quick;
    s.ey += (dy * 0.12 - s.ey) * quick;

    const t = clamp(s.intro / INTRO, 0, 1);
    const land = settle(clamp(t * 1.25, 0, 1));
    const reach = settle(clamp((t - 0.2) / 0.8, 0, 1));
    head.current.position.y = HEAD_Y + (1 - land) * 1.4 + Math.sin(s.time * 1.25 - 0.5) * 0.02;
    const { nod, shake, joy } = reaction();
    head.current.rotation.set(-s.pitch + nod, s.yaw + shake, Math.sin(s.time * 0.7) * 0.025 - s.yaw * 0.12);
    body.current.rotation.set(0, pose.yaw + s.yaw * 0.2, 0);
    g.rotation.z = -speed * 0.09;

    for (const [ref, at, mesh, side, phase] of [
      [left.current, pose.left, meshes.current.left, -1, 0.9],
      [right.current, pose.right, meshes.current.right, 1, 2.2],
    ] as const) {
      if (mesh) mesh.geometry = handModel(at.kind, side);
      const wave = at.wave ? Math.sin(s.time * 2.6) * 0.17 * pose.swap : 0;
      ref.position.set(at.at[0] * lerp(0.35, 1, reach), at.at[1] + Math.sin(s.time * 1.25 + phase) * 0.05, at.at[2]);
      ref.rotation.set(at.rot[0], at.rot[1], at.rot[2] + wave);
      ref.scale.setScalar(Math.max(0.001, lerp(0.15, 1, pose.swap) * clamp(reach, 0.01, 1.2) * (at.size ?? 1)));
    }
    if (prop.current && held) {
      const near = smoothstep(0.42, 0.2, Math.abs(travel.current - held.station));
      prop.current.visible = near > 0.01;
      prop.current.scale.setScalar(Math.max(near, 0.001));
      prop.current.position.y = Math.sin(s.time * 1.25 + 1.5) * 0.05;
    }

    setFace(s.ex, s.ey, still ? 1 : blink(s.time) * (1 - joy * 0.62), smoothstep(0.55, 1, t));

    floor.current.position.set(pose.at[0], FLOOR, pose.at[2]);
    floor.current.scale.setScalar(scale * (1 - bob * 0.6));
    setFloor(clamp(1.25 - (pose.at[1] - 2.3 * scale) * 0.32, 0.25, 1) * t);
  });

  return (
    <>
      <group ref={root}>
        <group ref={body}><Solid geometry={bodyModel()} castShadow={false} />
          <Shadow position={[0, -1.15, 0]} scale={[1, 1.05, 1]} />
        </group>
        <group ref={head} position-y={HEAD_Y}>
          <Solid geometry={headModel()} castShadow={false} />
          <Shadow scale={[1.66, 0.98, 1.05]} />
          <mesh geometry={face} material={eyes} renderOrder={2} />
        </group>
        <group ref={left}><Solid ref={(m) => { meshes.current.left = m; }} geometry={handModel(POSES[0].left.kind, -1)} castShadow={false} /><Shadow scale={[0.36, 0.6, 0.18]} /></group>
        <group ref={right}><Solid ref={(m) => { meshes.current.right = m; }} geometry={handModel(POSES[0].right.kind, 1)} castShadow={false} /><Shadow scale={[0.36, 0.6, 0.18]} /></group>
        {held && <group ref={prop} visible={false}>{held.node}</group>}
      </group>
      <mesh ref={floor} material={ground} rotation-x={-Math.PI / 2} renderOrder={1}><planeGeometry args={[5.6, 4]} /></mesh>
    </>
  );
}
