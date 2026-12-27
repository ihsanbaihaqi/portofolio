import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Color, type DirectionalLight, type HemisphereLight, MathUtils, PerspectiveCamera, Vector3 } from "three";
import { smoothstep, travel } from "@/lib/travel";
import { SPACING } from "./railPath";

const FOV = 26;
const AZIMUTH = -0.3;
const ELEVATION = 0.36;
/** Ruang yang harus selalu muat di area diorama. */
const FIT = { width: 11.4, height: 8.1 };
const LOOK_Y = 0.9;

/** Kamera jarak dekat untuk scripts/close.mjs, hanya di mode development. */
type Close = { at: [number, number, number]; distance: number; azimuth: number; elevation: number };
const closeUp = () => (process.env.NODE_ENV === "development" ? (window as { __close?: Close }).__close : undefined);

const cssPx = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));

/**
 * Menempatkan titik fokus tepat di tengah area diorama, bukan di tengah canvas.
 * Mengembalikan jarak kamera yang membuat seluruh pulau muat.
 */
function frameCamera(camera: PerspectiveCamera, W: number, H: number) {
  const gutter = cssPx("--gutter");
  const wide = window.innerWidth >= 1024;
  const content = Math.min(1320, W - gutter * 2);
  const left = wide ? (W - content) / 2 + (content * 5) / 12 + 16 : 0;
  const right = wide ? W - Math.max(8, (W - content) / 4) : W;
  const top = cssPx("--header-h") * 0.65;
  const bottom = H;

  const unitsPerPx = Math.max(FIT.width / (right - left), FIT.height / (bottom - top));
  const distance = (H * unitsPerPx) / (2 * Math.tan(MathUtils.degToRad(FOV / 2)));
  camera.fov = FOV;
  camera.near = 1;
  camera.far = distance + 60;
  camera.setViewOffset(W, H, W / 2 - (left + right) / 2, H / 2 - (top + bottom) / 2, W, H);
  return distance;
}

export function CameraRig() {
  const framed = useRef({ size: "", distance: 30 });
  const target = useRef(new Vector3());

  useFrame(({ camera, size }) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const key = `${size.width}x${size.height}`;
    if (framed.current.size !== key) {
      framed.current = { size: key, distance: frameCamera(camera, size.width, size.height) };
    }
    const close = closeUp();
    if (close) {
      const { at, distance, azimuth, elevation } = close;
      const flat = Math.cos(elevation) * distance;
      camera.clearViewOffset();
      camera.position.set(at[0] + Math.sin(azimuth) * flat, at[1] + Math.sin(elevation) * distance, at[2] + Math.cos(azimuth) * flat);
      camera.lookAt(...at);
      framed.current.size = "";
      return;
    }
    const p = travel.current;
    const between = smoothstep(0, 0.5, Math.abs(p - Math.round(p)));
    const d = framed.current.distance * (1 + between * 0.05);
    const t = target.current.set(p * SPACING, LOOK_Y - between * 1.1, 0);
    camera.position.set(
      t.x + Math.sin(AZIMUTH) * Math.cos(ELEVATION) * d,
      t.y + Math.sin(ELEVATION) * d,
      Math.cos(AZIMUTH) * Math.cos(ELEVATION) * d,
    );
    camera.lookAt(t);
  });
  return null;
}

type Hour = { sun: string; power: number; at: [number, number, number]; sky: string; ground: string; fill: number; env: number };

/** Pagi di Pembuka sampai malam di Kontak. Matahari bergeser dari kiri ke kanan. */
const HOURS: Hour[] = [
  { sun: "#FFE9C4", power: 2.7, at: [-8, 8, 8], sky: "#FFFFFF", ground: "#C9D2FF", fill: 0.75, env: 0.5 },
  { sun: "#FFF4E0", power: 2.8, at: [-6, 10, 8], sky: "#FFFFFF", ground: "#BFE3D6", fill: 0.75, env: 0.5 },
  { sun: "#FFFFFF", power: 2.9, at: [-3, 12, 8], sky: "#FFFFFF", ground: "#FFD9C0", fill: 0.75, env: 0.5 },
  { sun: "#DCDCFF", power: 2.2, at: [-4, 10, 8], sky: "#C2C6FF", ground: "#4A4FA8", fill: 0.85, env: 0.34 },
  { sun: "#FFD08A", power: 2.8, at: [6, 8, 8], sky: "#FFF1DC", ground: "#FFB070", fill: 0.75, env: 0.45 },
  { sun: "#FFC2A8", power: 2.2, at: [8, 6, 7], sky: "#F3ECFF", ground: "#B9A8F0", fill: 0.8, env: 0.45 },
  { sun: "#9DB2FF", power: 1.5, at: [7, 9, 6], sky: "#8FA0FF", ground: "#26348A", fill: 0.6, env: 0.22 },
];

const c = new Color();
const mixColor = (out: Color, a: string, b: string, t: number) => out.set(a).lerp(c.set(b), t);

export function Daylight({ shadows }: { shadows: boolean }) {
  const sun = useRef<DirectionalLight>(null);
  const hemi = useRef<HemisphereLight>(null);

  useFrame(({ scene }) => {
    const key = sun.current;
    const fill = hemi.current;
    if (!key || !fill) return;
    const p = travel.current;
    const i = Math.min(Math.floor(p), HOURS.length - 2);
    const t = p - i;
    const a = HOURS[i];
    const b = HOURS[i + 1];
    const mix = (x: number, y: number) => MathUtils.lerp(x, y, t);
    mixColor(key.color, a.sun, b.sun, t);
    key.intensity = mix(a.power, b.power);
    key.target.position.set(p * SPACING, 0, 0);
    key.target.updateMatrixWorld();
    key.position.set(p * SPACING + mix(a.at[0], b.at[0]), mix(a.at[1], b.at[1]), mix(a.at[2], b.at[2]));
    mixColor(fill.color, a.sky, b.sky, t);
    mixColor(fill.groundColor, a.ground, b.ground, t);
    fill.intensity = mix(a.fill, b.fill);
    scene.environmentIntensity = mix(a.env, b.env);
  });

  return (
    <>
      <directionalLight
        ref={sun}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={1}
        shadow-camera-far={34}
      />
      <hemisphereLight ref={hemi} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 8, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 2, 4]} rotation-y={Math.PI / 2.4} scale={[6, 5, 1]} />
        <Lightformer form="rect" intensity={0.9} position={[6, 2, -3]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
      </Environment>
    </>
  );
}
