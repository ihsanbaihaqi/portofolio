"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type ComponentType, type RefObject, useEffect, useRef, useState } from "react";
import { type Group, Mesh, NeutralToneMapping, Texture } from "three";
import { type StationId, stations } from "@/data/portfolio";
import { travel } from "@/lib/travel";
import { Gamelab } from "./dioramas/Gamelab";
import { Klinik } from "./dioramas/Klinik";
import { Pembuka } from "./dioramas/Pembuka";
import { Sementara } from "./dioramas/Sementara";
import { Skripsi } from "./dioramas/Skripsi";
import { Railbus } from "./Railbus";
import { CameraRig, Daylight } from "./Stage";
import { Track } from "./Track";
import { SPACING } from "./railPath";
import { LOW } from "./shared/kit";

const DIORAMAS: Partial<Record<StationId, ComponentType<{ station: number }>>> = {
  pembuka: Pembuka,
  "klinik-mediva": Klinik,
  gamelab: Gamelab,
  skripsi: Skripsi,
};

/** Hanya stasiun yang mungkin terlihat yang ikut digambar. */
function StationSlot({ index }: { index: number }) {
  const Diorama = DIORAMAS[stations[index].id] ?? Sementara;
  const diorama = useRef<Group>(null);
  const track = useRef<Group>(null);
  useFrame(() => {
    const away = Math.abs(travel.current - index);
    if (diorama.current) diorama.current.visible = away < 1;
    if (track.current) track.current.visible = away < 1.3;
  });
  return (
    <>
      <group ref={diorama} position-x={index * SPACING}><Diorama station={index} /></group>
      <group ref={track}><Track station={index} /></group>
    </>
  );
}

/** Menyiapkan shader semua stasiun setelah pembuka tersusun, supaya kunjungan pertama tidak tersendat. */
function Warmup() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      gl.compileAsync(scene, camera).catch(() => undefined);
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
      <Daylight shadows={!LOW} />
      {stations.map((s, i) => <StationSlot key={s.id} index={i} />)}
      <Railbus />
      <Warmup />
      {process.env.NODE_ENV === "development" && <DevStats />}
    </Canvas>
  );
}
