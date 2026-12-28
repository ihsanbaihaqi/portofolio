import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import { type StationId, stations } from "@/data/portfolio";
import { smoothstep, travel } from "@/lib/travel";
import { SPACING } from "./layout";
import type { V3 } from "./shared/kit";

/** Bagian objek 3D yang ditunjuk tiap kartu, urutannya sama dengan `cards` di portfolio.ts. Kalau ada dua titik, dipakai yang terdekat. */
const TARGETS: Partial<Record<StationId, (V3 | [V3, V3])[]>> = {
  "klinik-mediva": [[0.6, 0.1, 0.6], [4.6, 1.05, 2.7], [-3.9, 0.2, 1.95]],
  gamelab: [[0.2, 0.22, 1.75], [3.65, 0.22, 1.75], [-1.5, 5.6, -1.2]],
  skripsi: [[-2.95, 0.25, 1.75], [1.95, 5.1, -0.85]],
  "pilah-yuk": [[[0.65, 5.18, -1.8], [4.85, 5.18, -0.5]]],
  "proyek-lain": [[-3.55, 1.35, 0.7], [3.55, 1.35, 0.7], [0, 0.75, 2.1]],
};

type Line = { station: number; points: Vector3[]; card: HTMLElement; path: SVGPathElement; dot: SVGCircleElement; box: HTMLElement };
const v = new Vector3();
const isPair = (at: V3 | [V3, V3]): at is [V3, V3] => Array.isArray(at[0]);

/** Menggambar garis dari kartu HTML ke bagian objek 3D. */
export function Callouts() {
  const size = useThree((s) => s.size);
  const lines = useRef<Line[]>([]);
  useEffect(() => {
    lines.current = stations.flatMap((s, station) => {
      const box = document.querySelector<HTMLElement>(`[data-cards="${s.id}"]`);
      if (!box) return [];
      return [...box.querySelectorAll<HTMLElement>(".fact-card")].flatMap((card, i) => {
        const g = box.querySelectorAll("g")[i];
        const path = g?.querySelector("path");
        const dot = g?.querySelector("circle");
        const at = TARGETS[s.id]?.[i];
        return path && dot && at ? [{ station, points: (isPair(at) ? at : [at]).map(([x, y, z]) => new Vector3(x + station * SPACING, y, z)), card, path, dot, box }] : [];
      });
    });
  }, []);
  useFrame(({ camera }) => {
    for (const { station, points, card, path, dot, box } of lines.current) {
      const away = Math.abs(travel.current - station);
      const show = smoothstep(0.03, 0, away);
      path.setAttribute("opacity", String(show));
      dot.setAttribute("opacity", String(show));
      if (show === 0) continue;
      const { offsetLeft: l, offsetTop: t, offsetWidth: w, offsetHeight: h } = card;
      let x = 0;
      let y = 0;
      let nearest = Infinity;
      for (const at of points) {
        v.copy(at).project(camera);
        const px = ((v.x + 1) / 2) * size.width - box.offsetLeft;
        const gap = Math.abs(px - (l + w / 2));
        if (gap >= nearest) continue;
        nearest = gap;
        x = px;
        y = ((1 - v.y) / 2) * size.height - box.offsetTop;
      }
      // Keluar dari sisi kartu yang paling dekat, lalu menekuk sekali.
      const side = x > l + w ? l + w : x < l ? l : null;
      const sx = side ?? Math.min(Math.max(x, l + 16), l + w - 16);
      const sy = side === null ? (y > t ? t + h : t) : t + h / 2;
      const knee = side === null ? `L${sx} ${sy + (y - sy) * 0.4}` : `L${sx + (x - sx) * 0.45} ${sy}`;
      path.setAttribute("d", `M${sx} ${sy} ${knee} L${x} ${y}`);
      dot.setAttribute("cx", String(x));
      dot.setAttribute("cy", String(y));
    }
  });
  return null;
}
