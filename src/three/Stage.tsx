import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Color, type DirectionalLight, type HemisphereLight, MathUtils, PerspectiveCamera, Vector3 } from "three";
import { LAST_STATION, stations } from "@/data/portfolio";
import { smoothstep, travel } from "@/lib/travel";
import { SPACING } from "./layout";
import { updateTone } from "./shared/surface";

const FOV = 26;
/** Ruang yang harus selalu muat di area diorama. */
const FIT = { width: 11.4, height: 8.9 };

/** Sudut kamera tiap stasiun: arah, ketinggian, titik pandang, dan pengali jarak. */
type View = { azimuth: number; elevation: number; look: number; zoom: number; /** Geser titik pandang ke kanan. */ x: number;
  /** Di laptop: ruang di bawah untuk kartu (px, termasuk navigasi) dan tinggi objek yang harus muat di atasnya. */
  below?: { space: number; height: number };
};
const VIEWS: View[] = [
  { azimuth: 0, elevation: 0.1, look: 3.55, zoom: 1, x: 0.2 },
  { azimuth: -0.1, elevation: 0.2, look: 1.85, zoom: 1.15, x: 0.16 },
  { azimuth: 0.1, elevation: 0.15, look: 2.95, zoom: 1.1, x: -0.05 },
  { azimuth: -0.06, elevation: 0.07, look: 2.95, zoom: 1.05, x: 0.25 },
  { azimuth: -0.2, elevation: 0.22, look: 3.1, zoom: 1.05, x: 0.12, below: { space: 290, height: 6.3 } },
  { azimuth: 0, elevation: 0.09, look: 3.45, zoom: 1, x: 0, below: { space: 210, height: 6.8 } },
  { azimuth: 0.2, elevation: 0.1, look: 3.1, zoom: 1.04, x: 0.2 },
];

/** Kamera jarak dekat untuk scripts/close.mjs, hanya di mode development. */
type Close = { at: [number, number, number]; distance: number; azimuth: number; elevation: number };
const closeUp = () => (process.env.NODE_ENV === "development" ? (window as { __close?: Close }).__close : undefined);

const cssPx = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));

/**
 * Menempatkan titik fokus tepat di tengah area diorama, bukan di tengah canvas.
 * Mengembalikan jarak kamera yang membuat seluruh objek muat, dan penyesuaian untuk stasiun yang punya kartu.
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
  // Stasiun dengan kartu di bawah: objeknya mengecil seperlunya dan naik ke tengah ruang yang tersisa.
  const extra = VIEWS.map(({ zoom, below }) => {
    if (!wide || !below) return { shrink: 1, lift: 0 };
    const units = unitsPerPx * zoom;
    const shrink = Math.max(1, below.height / (bottom - top - below.space) / units);
    return { shrink, lift: (below.space / 2) * units * shrink };
  });
  const distance = (H * unitsPerPx) / (2 * Math.tan(MathUtils.degToRad(FOV / 2)));
  camera.fov = FOV;
  camera.near = 1;
  camera.far = distance + 60;
  camera.setViewOffset(W, H, W / 2 - (left + right) / 2, H / 2 - (top + bottom) / 2, W, H);
  return { distance, extra };
}

export function CameraRig() {
  const framed = useRef({ size: "", distance: 30, extra: VIEWS.map(() => ({ shrink: 1, lift: 0 })) });
  const target = useRef(new Vector3());

  useFrame(({ camera, size, gl }) => {
    updateTone(gl.domElement.width);
    if (!(camera instanceof PerspectiveCamera)) return;
    const key = `${size.width}x${size.height}`;
    if (framed.current.size !== key) {
      framed.current = { size: key, ...frameCamera(camera, size.width, size.height) };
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
    const i = Math.min(Math.floor(p), LAST_STATION - 1);
    const t = smoothstep(0, 1, p - i);
    const mix = (key: Exclude<keyof View, "below">) => MathUtils.lerp(VIEWS[i][key], VIEWS[i + 1][key], t);
    const between = smoothstep(0, 0.5, Math.abs(p - Math.round(p)));
    const { distance, extra } = framed.current;
    const d = distance * mix("zoom") * MathUtils.lerp(extra[i].shrink, extra[i + 1].shrink, t) * (1 + between * 0.05);
    const [azimuth, elevation] = [mix("azimuth"), mix("elevation")];
    const at = target.current.set(p * SPACING + mix("x"), mix("look") - MathUtils.lerp(extra[i].lift, extra[i + 1].lift, t), 0);
    camera.position.set(
      at.x + Math.sin(azimuth) * Math.cos(elevation) * d,
      at.y + Math.sin(elevation) * d,
      Math.cos(azimuth) * Math.cos(elevation) * d,
    );
    camera.lookAt(at);
  });
  return null;
}

/** Studio terang dan studio gelap. Cahaya dunia berpindah halus; warna objeknya yang terbelah di batas. */
const STUDIO = {
  light: { sun: "#FFF6EC", power: 2.5, sky: "#FFFFFF", ground: "#FFD9C6", fill: 1.1, env: 1.15 },
  dark: { sun: "#FFF1E4", power: 2.3, sky: "#C8DBF5", ground: "#2A2F45", fill: 0.55, env: 0.6 },
};
const c = new Color();

export function StudioLight({ shadows }: { shadows: boolean }) {
  const key = useRef<DirectionalLight>(null);
  const back = useRef<DirectionalLight>(null);
  const hemi = useRef<HemisphereLight>(null);

  useFrame(({ scene }) => {
    if (!key.current || !hemi.current || !back.current) return;
    const p = travel.current;
    const i = Math.min(Math.floor(p), LAST_STATION - 1);
    const a = STUDIO[stations[i].tone];
    const b = STUDIO[stations[i + 1].tone];
    const t = p - i;
    const x = p * SPACING;
    key.current.color.set(a.sun).lerp(c.set(b.sun), t);
    key.current.intensity = MathUtils.lerp(a.power, b.power, t);
    key.current.position.set(x - 6, 11, 9);
    key.current.target.position.set(x, 1, 0);
    key.current.target.updateMatrixWorld();
    back.current.position.set(x + 7, 6, -8);
    back.current.target.position.set(x, 2, 0);
    back.current.target.updateMatrixWorld();
    hemi.current.color.set(a.sky).lerp(c.set(b.sky), t);
    hemi.current.groundColor.set(a.ground).lerp(c.set(b.ground), t);
    hemi.current.intensity = MathUtils.lerp(a.fill, b.fill, t);
    scene.environmentIntensity = MathUtils.lerp(a.env, b.env, t);
  });

  return (
    <>
      <directionalLight
        ref={key}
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
      {/* Cahaya tepi biru es dari belakang. */}
      <directionalLight ref={back} color="#9CC9FF" intensity={1.8} />
      <hemisphereLight ref={hemi} />
      {/* Studio produk: ruang gelap dengan lampu garis panjang, supaya pantulannya memanjang di keramik. */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#0B0E16"]} />
        <Lightformer form="rect" intensity={3.2} position={[-1, 7, 2]} rotation-x={Math.PI / 2} scale={[9, 2.2, 1]} />
        <Lightformer form="rect" intensity={2.6} position={[-6, 2.5, 4]} rotation-y={Math.PI / 1.7} scale={[1.3, 8, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[-3, 1, 8]} rotation-y={Math.PI} scale={[0.6, 7, 1]} />
        <Lightformer form="rect" color="#9CC9FF" intensity={3} position={[6.5, 2, -2]} rotation-y={-Math.PI / 2} scale={[1.6, 9, 1]} />
        <Lightformer form="rect" color="#FF7A45" intensity={1.3} position={[2, -6, 0]} rotation-x={-Math.PI / 2} scale={[8, 4, 1]} />
      </Environment>
    </>
  );
}
