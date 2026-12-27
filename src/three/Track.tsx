import { useMemo } from "react";
import { LAST_STATION } from "@/data/portfolio";
import { Clay } from "./shared/clay";
import { C, Kit } from "./shared/kit";
import { roundedSection, SPACING, sweepTrack, TRACK_END, TRACK_START, trackPoint } from "./railPath";

export const GAUGE = 0.33;
const STEP = 0.5;
const bed = roundedSection(1.2, 0, 0.14, 0.06);
const rail = (side: number) => roundedSection(0.08, 0.17, 0.27, 0.03).map(([s, h]): [number, number] => [s + side * GAUGE, h]);

function buffer(k: Kit, x: number) {
  const p = trackPoint(x);
  k.group({ at: [p.x, p.y, p.z] }, () => {
    for (const z of [-GAUGE, GAUGE]) {
      k.box([0.16, 0.72, 0.14], 0.05, C.navy, [0, 0.44, z]);
      k.box([0.12, 0.62, 0.1], 0.04, C.navy, [x < 0 ? -0.18 : 0.18, 0.36, z], [0, 0, x < 0 ? -0.5 : 0.5]);
    }
    k.box([0.24, 0.26, 1.08], 0.09, C.orange, [0, 0.66, 0]);
    for (const z of [-0.3, 0, 0.3]) k.box([0.26, 0.2, 0.12], 0.04, C.cream, [0, 0.66, z], [0.35, 0, 0]);
  });
}

/** Potongan rel di sekitar satu stasiun, koordinat dunia. Satu mesh. */
export function Track({ station }: { station: number }) {
  const x0 = Math.max(TRACK_START, (station - 0.5) * SPACING);
  const x1 = Math.min(TRACK_END, (station + 0.5) * SPACING);
  const geometry = useMemo(() => {
    const k = new Kit();
    k.add(sweepTrack(x0, x1, bed), C.cream);
    k.add(sweepTrack(x0, x1, rail(-1)), C.navy).add(sweepTrack(x0, x1, rail(1)), C.navy);
    const count = Math.floor((x1 - x0) / STEP);
    for (let i = 0; i < count; i++) {
      const x = x0 + (i + 0.5) * STEP;
      const p = trackPoint(x);
      const d = trackPoint(x + 0.05).sub(trackPoint(x - 0.05));
      k.group({ at: [p.x, p.y, p.z], rot: [0, Math.atan2(-d.z, d.x), 0] }, () => {
        k.box([0.2, 0.09, 0.96], 0.04, C.maroon, [0, 0.15, 0], [0, 0, Math.atan2(d.y, Math.hypot(d.x, d.z))], 1);
      });
    }
    if (station === 0) buffer(k, TRACK_START + 0.15);
    if (station === LAST_STATION) buffer(k, TRACK_END - 0.15);
    return k.build();
  }, [station, x0, x1]);
  return <Clay geometry={geometry} castShadow={false} />;
}
