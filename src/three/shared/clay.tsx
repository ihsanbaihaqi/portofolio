import type { ThreeElements } from "@react-three/fiber";
import { type BufferGeometry, LatheGeometry, MeshStandardMaterial, Vector2 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Palet objek 3D: warna panel, ditambah krem dan kuning. */
export const C = {
  blue: "#1E3BFF",
  green: "#00564F",
  leaf: "#1F8A6D",
  maroon: "#7A1F2B",
  navy: "#15182B",
  orange: "#FF8A1F",
  lilac: "#D9CCFF",
  night: "#0E1B52",
  cream: "#FFF1DC",
  sun: "#FFC93C",
} as const;

const geometries = new Map<string, BufferGeometry>();
const materials = new Map<string, MeshStandardMaterial>();

function cached(key: string, make: () => BufferGeometry) {
  let g = geometries.get(key);
  if (!g) geometries.set(key, (g = make()));
  return g;
}

/** Material clay matte, satu untuk tiap warna. */
export function clay(color: string, roughness = 0.72) {
  const key = `${color}|${roughness}`;
  let m = materials.get(key);
  if (!m) materials.set(key, (m = new MeshStandardMaterial({ color, roughness })));
  return m;
}

export const boxGeometry = (w: number, h: number, d: number, r: number, seg = 3) =>
  cached(`b${w}|${h}|${d}|${r}|${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2)));

export const latheGeometry = (points: [number, number][], seg = 24) =>
  cached(`l${seg}|${points.join()}`, () => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), seg));

type MeshProps = Omit<ThreeElements["mesh"], "args">;

export function Box({ size, r = 0.08, seg, color, ...props }: MeshProps & { size: [number, number, number]; r?: number; seg?: number; color: string }) {
  return <mesh castShadow receiveShadow geometry={boxGeometry(...size, r, seg)} material={clay(color)} {...props} />;
}

export function Lathe({ points, seg, color, ...props }: MeshProps & { points: [number, number][]; seg?: number; color: string }) {
  return <mesh castShadow receiveShadow geometry={latheGeometry(points, seg)} material={clay(color)} {...props} />;
}
