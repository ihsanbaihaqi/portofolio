"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useRef, useState } from "react";
import { type Group, NeutralToneMapping } from "three";
import { stations } from "@/data/portfolio";
import { travel } from "@/lib/travel";
import { Sementara } from "./dioramas/Sementara";
import { Railbus } from "./Railbus";
import { CameraRig, Daylight } from "./Stage";
import { Track } from "./Track";
import { SPACING } from "./railPath";

/** Hanya stasiun yang mungkin terlihat yang ikut digambar. */
function StationSlot({ index }: { index: number }) {
  const diorama = useRef<Group>(null);
  const track = useRef<Group>(null);
  useFrame(() => {
    const away = Math.abs(travel.current - index);
    if (diorama.current) diorama.current.visible = away < 1;
    if (track.current) track.current.visible = away < 1.3;
  });
  return (
    <>
      <group ref={diorama} position-x={index * SPACING}><Sementara station={index} /></group>
      <group ref={track}><Track station={index} /></group>
    </>
  );
}

/** Angka render untuk pemeriksaan, hanya ada di mode development. */
function DevStats() {
  useFrame(({ gl }) => {
    Object.assign(window, { __render: { calls: gl.info.render.calls, triangles: gl.info.render.triangles } });
  });
  return null;
}

export default function World({ eventSource }: { eventSource: RefObject<HTMLDivElement | null> }) {
  const [small] = useState(() => window.innerWidth < 1024 || matchMedia("(pointer: coarse)").matches);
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
      shadows={small ? false : "percentage"}
      frameloop={hidden ? "never" : "always"}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping, powerPreference: "high-performance" }}
    >
      <CameraRig />
      <Daylight shadows={!small} />
      {stations.map((s, i) => <StationSlot key={s.id} index={i} />)}
      <Railbus />
      {process.env.NODE_ENV === "development" && <DevStats />}
    </Canvas>
  );
}
