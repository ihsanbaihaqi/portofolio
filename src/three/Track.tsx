import { useLayoutEffect, useMemo, useRef } from "react";
import { InstancedMesh, Object3D } from "three";
import { LAST_STATION } from "@/data/portfolio";
import { Box, boxGeometry, C, clay } from "./shared/clay";
import { roundedSection, SPACING, sweepTrack, TRACK_END, TRACK_START, trackPoint } from "./railPath";

const GAUGE = 0.29;
const STEP = 0.52;
const bed = roundedSection(1.16, 0, 0.14, 0.06);
const rail = (side: number) => roundedSection(0.09, 0.17, 0.27, 0.03).map(([s, h]): [number, number] => [s + side * GAUGE, h]);

/** Potongan rel di sekitar satu stasiun, koordinat dunia. */
export function Track({ station }: { station: number }) {
  const x0 = Math.max(TRACK_START, (station - 0.5) * SPACING);
  const x1 = Math.min(TRACK_END, (station + 0.5) * SPACING);
  const sleepers = useRef<InstancedMesh>(null);
  const count = Math.floor((x1 - x0) / STEP);

  const geo = useMemo(
    () => ({ bed: sweepTrack(x0, x1, bed), left: sweepTrack(x0, x1, rail(-1)), right: sweepTrack(x0, x1, rail(1)) }),
    [x0, x1],
  );

  useLayoutEffect(() => {
    const mesh = sleepers.current;
    if (!mesh) return;
    const o = new Object3D();
    for (let i = 0; i < count; i++) {
      const x = x0 + (i + 0.5) * STEP;
      const a = trackPoint(x - 0.05);
      const b = trackPoint(x + 0.05).sub(a);
      trackPoint(x, o.position);
      o.position.y += 0.15;
      o.rotation.set(0, Math.atan2(-b.z, b.x), Math.atan2(b.y, b.x), "YZX");
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count, x0]);

  return (
    <group>
      <mesh geometry={geo.bed} material={clay(C.cream)} castShadow receiveShadow />
      <mesh geometry={geo.left} material={clay(C.navy, 0.5)} castShadow />
      <mesh geometry={geo.right} material={clay(C.navy, 0.5)} castShadow />
      <instancedMesh ref={sleepers} args={[boxGeometry(0.2, 0.09, 0.92, 0.04, 2), clay(C.maroon), count]} receiveShadow />
      {station === 0 && <Buffer x={TRACK_START + 0.15} />}
      {station === LAST_STATION && <Buffer x={TRACK_END - 0.15} />}
    </group>
  );
}

/** Penahan di ujung rel. */
function Buffer({ x }: { x: number }) {
  const p = trackPoint(x);
  return (
    <group position={p}>
      <Box size={[0.18, 0.75, 0.16]} r={0.06} color={C.navy} position={[0, 0.45, -GAUGE]} />
      <Box size={[0.18, 0.75, 0.16]} r={0.06} color={C.navy} position={[0, 0.45, GAUGE]} />
      <Box size={[0.26, 0.28, 1.05]} r={0.1} color={C.orange} position={[0, 0.68, 0]} />
    </group>
  );
}
