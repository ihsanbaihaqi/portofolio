"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type ComponentType, type RefObject, useEffect, useRef, useState } from "react";
import { type Camera, type Group, Mesh, NeutralToneMapping, type Object3D, type Scene, Texture, type WebGLRenderer } from "three";
import { type StationId, stations } from "@/data/portfolio";
import { travel } from "@/lib/travel";
import { Callouts } from "./Callouts";
import { Gamelab } from "./dioramas/Gamelab";
import { BukuKia, Klinik } from "./dioramas/Klinik";
import { Kontak } from "./dioramas/Kontak";
import { Pembuka } from "./dioramas/Pembuka";
import { Pilah } from "./dioramas/Pilah";
import { ProyekLain } from "./dioramas/ProyekLain";
import { Skripsi } from "./dioramas/Skripsi";
import { SPACING } from "./layout";
import { Ribbon } from "./Ribbon";
import { handModel } from "./robot/parts";
import { POSES } from "./robot/poses";
import { Robot } from "./robot/Robot";
import { LOW } from "./shared/device";
import { Solid } from "./shared/surface";
import { CameraRig, StudioLight } from "./Stage";

const DIORAMAS: Record<StationId, ComponentType<{ station: number }>> = {
  pembuka: Pembuka,
  "klinik-mediva": Klinik,
  gamelab: Gamelab,
  skripsi: Skripsi,
  "pilah-yuk": Pilah,
  "proyek-lain": ProyekLain,
  kontak: Kontak,
};

const PRELOAD = "stasiun";

/** Hanya stasiun yang mungkin terlihat yang ikut digambar. */
function StationSlot({ index }: { index: number }) {
  const Diorama = DIORAMAS[stations[index].id];
  const diorama = useRef<Group>(null);
  useFrame(() => {
    if (diorama.current) diorama.current.visible = Math.abs(travel.current - index) < 1;
  });
  return <group ref={diorama} position-x={index * SPACING} name={PRELOAD}><Diorama station={index} /></group>;
}

/** Semua bentuk tangan robot, tidak pernah terlihat. Disiapkan di awal supaya tidak dibuat saat pose berganti di jalan. */
function SpareHands() {
  return (
    <group name={PRELOAD} position-x={-2 * SPACING} visible={false}>
      {POSES.flatMap((p, i) => [
        <Solid key={`l${i}`} geometry={handModel(p.left.kind, -1)} castShadow={false} />,
        <Solid key={`r${i}`} geometry={handModel(p.right.kind, 1)} castShadow={false} />,
      ])}
    </group>
  );
}

/** Menggambar satu stasiun sekali di luar layar, supaya bentuknya sudah ada di GPU sebelum dikunjungi. */
function preload(gl: WebGLRenderer, scene: Scene, camera: Camera, slot: Object3D) {
  const before: [Object3D, boolean, boolean][] = [];
  slot.traverse((o) => {
    before.push([o, o.visible, o.frustumCulled]);
    o.visible = true;
    o.frustumCulled = false;
  });
  gl.render(scene, camera);
  for (const [o, visible, culled] of before) {
    o.visible = visible;
    o.frustumCulled = culled;
  }
}

/** Menyiapkan shader, tekstur, dan bentuk semua stasiun setelah pembuka tersusun, supaya kunjungan pertama tidak tersendat. */
function Warmup() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let timer = 0;
    // Satu stasiun tiap kali, dan hanya saat perjalanan sedang diam.
    const upload = (slots: Object3D[]) => {
      timer = window.setTimeout(() => {
        const still = travel.current === travel.target;
        const [slot, ...rest] = slots;
        const near = slot && Math.abs(slot.position.x - travel.current * SPACING) < SPACING;
        if (slot && still && !near) preload(gl, scene, camera, slot);
        const next = still ? rest : slots;
        if (next.length) upload(next);
      }, 50);
    };
    timer = window.setTimeout(() => {
      gl.compileAsync(scene, camera).catch(() => undefined).then(() => upload(scene.getObjectsByProperty("name", PRELOAD)));
      scene.traverse((o) => {
        const map = o instanceof Mesh && !Array.isArray(o.material) ? o.material.map : null;
        if (map instanceof Texture && map.image) gl.initTexture(map);
      });
    }, 1600);
    return () => clearTimeout(timer);
  }, [gl, scene, camera]);
  return null;
}

/** Angka render untuk pemeriksaan, hanya ada di mode development. */
function DevStats() {
  useFrame(({ gl, scene }) => {
    Object.assign(window, { __scene: scene, __render: { calls: gl.info.render.calls, triangles: gl.info.render.triangles } });
  });
  return null;
}

export default function World({ eventSource }: { eventSource: RefObject<HTMLDivElement | null> }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return (
    <Canvas
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      dpr={[1, 1.5]}
      shadows={LOW ? false : "percentage"}
      frameloop={hidden ? "never" : "always"}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping, powerPreference: "high-performance" }}
    >
      <CameraRig />
      <StudioLight shadows={!LOW} />
      {stations.map((s, i) => <StationSlot key={s.id} index={i} />)}
      <Ribbon />
      <Robot held={{ station: 1, node: <BukuKia /> }} />
      <SpareHands />
      <Callouts />
      <Warmup />
      {process.env.NODE_ENV === "development" && <DevStats />}
    </Canvas>
  );
}
