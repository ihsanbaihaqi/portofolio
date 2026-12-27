import { type ReactNode } from "react";
import { MeshBasicMaterial, ShaderMaterial, Shape, type Vector3 } from "three";
import type { ProjectImage } from "@/data/portfolio";
import { type Blob, Clay, Contact } from "./clay";
import { C, type Kit, LOW, model, plusShape, roundRect } from "./kit";
import { Laptop } from "./Laptop";
import { Pop } from "./Pop";
import { Reactive } from "./Reactive";
import { flower, stone, tree, tuft } from "./nature";

/*
 * Meja kerja, dipakai di Pembuka (pagi) dan di Kontak (malam): lampu menyala dan kopi tinggal sedikit.
 */
const TOP = 1.2;
const FLAT: [number, number, number] = [-Math.PI / 2, 0, 0];

const desk = model((k) => {
  k.extrude(roundRect(8.1, 3.8, 0.42), 0.24, 0.09, C.cream, { at: [0, TOP - 0.12, -1.05], rot: FLAT });
  k.box([7.4, 0.2, 3.1], 0.06, C.orange, [0, TOP - 0.32, -1.05]);
  // Kaki kanan meruncing.
  for (const z of [-2.45, 0.35]) k.lathe([[0, 0], [0.1, 0], [0.12, 0.04], [0.19, 0.95], [0, 0.95]], C.orange, [3.3, 0, z], [0, 0, 0.05]);
  // Laci di kiri.
  k.box([2, 0.86, 3], 0.12, C.orange, [-2.65, 0.49, -1.05], undefined, 3);
  for (const y of [0.3, 0.7]) {
    k.box([1.74, 0.34, 0.1], 0.05, C.cream, [-2.65, y, 0.46]);
    k.tube([[-0.22, 0, 0], [-0.18, 0, 0.09], [0.18, 0, 0.09], [0.22, 0, 0]], 0.035, C.navy, { at: [-2.65, y, 0.5] }, 12);
  }
  // Ujung kertas yang menyembul dari laci atas.
  k.box([0.5, 0.05, 0.12], 0.01, C.white, [-3.1, 0.885, 0.47], [0.25, 0, 0.06], 1);
  // Alas meja dengan jahitan tepi.
  k.extrude(roundRect(5.1, 2.75, 0.22), 0.04, 0.015, C.maroon, { at: [-0.75, TOP + 0.02, -0.95], rot: FLAT });
  // Catatan tempel.
  for (const [x, z, r, c] of [[2.05, 0.4, 0.12, C.sun], [2.42, 0.5, -0.18, C.lilac]] as [number, number, number, string][]) {
    k.deform((v: Vector3) => { v.y += Math.max(0, v.z - z) ** 2 * 1.6; }, () => k.box([0.36, 0.015, 0.36], 0.006, c, [x, TOP + 0.01, z], [0, r, 0], 2));
    for (const dz of [-0.07, 0.01]) k.box([0.22, 0.006, 0.022], 0.002, C.navy, [x, TOP + 0.02, z + dz], [0, r, 0], 0);
  }
  // Buku catatan terbuka dan pensil.
  k.group({ at: [-3.38, TOP, -0.15], rot: [0, 0.28, 0], s: 1.05 }, () => {
    k.box([0.98, 0.05, 0.72], 0.025, C.blue, [0, 0.025, 0]);
    for (const s of [-1, 1]) {
      k.box([0.45, 0.06, 0.66], 0.03, C.white, [s * 0.235, 0.07, 0], [0, 0, s * 0.05]);
      for (let i = 0; i < 4; i++) k.box([0.3 - (i % 2) * 0.08, 0.008, 0.02], 0.003, C.night, [s * 0.235 - 0.02, 0.104, -0.2 + i * 0.12], [0, 0, s * 0.05], 0);
    }
    k.group({ at: [0.3, 0.14, 0.12], rot: [0, 0.7, 0] }, () => {
      k.puck(0.035, 0.62, C.orange, [-0.3, 0, 0], [0, 0, -Math.PI / 2], 8);
      k.lathe([[0, 0], [0.035, 0], [0.006, 0.09], [0, 0.09]], C.cream, [0.31, 0, 0], [0, 0, -Math.PI / 2], 8);
      k.puck(0.037, 0.07, C.maroon, [-0.35, 0, 0], [0, 0, -Math.PI / 2], 8);
    });
  });
});

const books = model((k) => {
  const stack: [number, number, number, string, number][] = [[1.25, 0.24, 0.9, C.maroon, 0.06], [1.1, 0.2, 0.82, C.sun, -0.1], [1.15, 0.22, 0.84, C.leaf, 0.16]];
  let y = 0;
  for (const [w, h, d, color, r] of stack) {
    k.group({ at: [0, y, 0], rot: [0, r, 0] }, () => {
      k.box([w, 0.045, d], 0.02, color, [0, 0.022, 0]);
      k.box([w, 0.045, d], 0.02, color, [0, h - 0.022, 0]);
      k.box([w, h, 0.06], 0.028, color, [0, h / 2, d / 2 - 0.03]);
      k.box([w - 0.08, h - 0.07, d - 0.08], 0.01, C.white, [0, h / 2, -0.02], undefined, 1);
      for (const x of [-w * 0.32, w * 0.32]) k.box([0.05, h * 0.86, 0.02], 0.008, C.cream, [x, h / 2, d / 2 + 0.002], undefined, 1);
    });
    y += h;
  }
  // Gelas berisi alat tulis di atas tumpukan.
  k.group({ at: [0.18, y, 0] }, () => {
    k.lathe([[0, 0], [0.2, 0], [0.23, 0.04], [0.24, 0.42], [0.2, 0.42], [0.19, 0.08], [0, 0.08]], C.blue);
    k.ring(0.238, 0.018, C.sun, { at: [0, 0.3, 0], rot: [Math.PI / 2, 0, 0] });
    for (const [x, z, tx, tz, c] of [[-0.08, 0.05, 0.1, 0.22, C.orange], [0.09, 0.03, 0.05, -0.2, C.lilac], [0, -0.09, -0.16, 0.02, C.sun]] as [number, number, number, number, string][]) {
      k.puck(0.035, 0.68, c, [x, 0.06, z], [tx, 0, tz], 8);
    }
  });
});

const makeMug = (night: boolean) => model((k) => {
  k.lathe([[0, 0], [0.44, 0], [0.5, 0.03], [0.52, 0.07], [0.47, 0.075], [0.3, 0.045], [0, 0.045]], C.cream);
  k.lathe([[0, 0.05], [0.24, 0.05], [0.3, 0.08], [0.33, 0.2], [0.34, 0.62], [0.325, 0.645], [0.3, 0.62], [0.29, 0.2], [0, 0.2]], C.orange);
  k.ring(0.342, 0.02, C.cream, { at: [0, 0.24, 0], rot: [Math.PI / 2, 0, 0] });
  k.ring(0.342, 0.02, C.cream, { at: [0, 0.31, 0], rot: [Math.PI / 2, 0, 0] });
  k.ring(0.17, 0.048, C.orange, { at: [0.33, 0.36, 0], rot: [0, 0, -Math.PI / 2] }, Math.PI);
  if (night) {
    // Sisa kopi di dasar, bekas garis kopi di dinding dalam, dan tetesan di luar.
    k.puck(0.285, 0.03, C.maroon, [0, 0.24, 0]);
    for (const y of [0.4, 0.55]) k.ring(0.296, 0.012, C.maroon, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
    k.ball([0.03, 0.1, 0.02], C.maroon, [-0.12, 0.53, 0.315]).ball([0.022, 0.05, 0.02], C.maroon, [-0.02, 0.57, 0.335]);
  } else {
    k.puck(0.3, 0.03, C.maroon, [0, 0.54, 0]);
    k.ring(0.13, 0.014, C.cream, { at: [0.02, 0.568, 0.02], rot: [Math.PI / 2, 0, 0.6] }, 4.4);
  }
  // Sendok dan uap clay.
  k.tube([[-0.1, 0.07, 0.42], [0.2, 0.1, 0.42], [0.42, 0.13, 0.28]], 0.022, C.navy);
  if (night) return;
  k.tube([[-0.07, 0.74, 0], [-0.13, 0.88, 0], [-0.03, 1.02, 0], [-0.09, 1.16, 0]], 0.028, C.white);
  k.tube([[0.09, 0.7, 0.02], [0.04, 0.8, 0.02], [0.12, 0.92, 0.02], [0.08, 1.02, 0.02]], 0.024, C.white);
});

const mug = { day: makeMug(false), night: makeMug(true) };

export const plant = model((k) => {
  k.lathe([[0, 0], [0.34, 0], [0.4, 0.05], [0.52, 0.56], [0.56, 0.58], [0.58, 0.64], [0.57, 0.76], [0.5, 0.78], [0.47, 0.66], [0, 0.66]], C.blue);
  // Pita zig-zag di pot.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    k.box([0.15, 0.04, 0.03], 0.012, C.sun, [Math.cos(a) * 0.475, 0.34, Math.sin(a) * 0.475], [0, -a + Math.PI / 2, i % 2 ? 0.6 : -0.6], 1);
  }
  k.ball([0.48, 0.07, 0.48], C.maroon, [0, 0.67, 0]);
  const leaf = new Shape();
  leaf.moveTo(0, 0);
  leaf.bezierCurveTo(0.36, 0.2, 0.32, 0.75, 0, 1.1);
  leaf.bezierCurveTo(-0.32, 0.75, -0.36, 0.2, 0, 0);
  const leaves: [number, number, number, string][] = [
    [0.2, 0.2, 1.25, C.leaf], [1.1, 0.55, 1.05, C.green], [2, 0.42, 1.12, C.leaf], [2.9, 0.62, 0.95, C.green],
    [3.8, 0.4, 1.15, C.leaf], [4.7, 0.62, 1, C.leaf], [5.6, 0.5, 1.02, C.green], [0.7, 0.85, 0.75, C.leaf], [4.2, 0.9, 0.7, C.green],
  ];
  for (const [turn, tilt, s, color] of leaves) {
    k.group({ at: [0, 0.68, 0], rot: [0, turn, 0] }, () => {
      k.group({ rot: [tilt, 0, 0], s }, () => {
        k.deform((v: Vector3) => { v.z += v.y * v.y * 0.28 + Math.abs(v.x) * 0.25; }, () => {
          k.extrude(leaf, 0.06, 0.025, color, { at: [0, 0.18, 0] });
          k.box([0.028, 1, 0.03], 0.01, C.cream, [0, 0.62, 0.03], undefined, LOW ? 1 : 3);
        });
        k.tube([[0, -0.05, 0], [0, 0.25, 0.01]], 0.035, C.green, {}, 3);
      });
    });
  }
});

const gamepad = model((k) => {
  const s = new Shape();
  s.moveTo(0, 0.36);
  s.bezierCurveTo(0.3, 0.36, 0.42, 0.46, 0.62, 0.42);
  s.bezierCurveTo(0.95, 0.36, 1.08, -0.42, 0.92, -0.6);
  s.bezierCurveTo(0.76, -0.76, 0.56, -0.24, 0.36, -0.2);
  s.lineTo(-0.36, -0.2);
  s.bezierCurveTo(-0.56, -0.24, -0.76, -0.76, -0.92, -0.6);
  s.bezierCurveTo(-1.08, -0.42, -0.95, 0.36, -0.62, 0.42);
  s.bezierCurveTo(-0.42, 0.46, -0.3, 0.36, 0, 0.36);
  k.group({ at: [0, 0.17, 0], rot: [0.1, 0, 0] }, () => {
    k.extrude(s, 0.3, 0.12, C.lilac, { rot: FLAT });
    k.extrude(roundRect(0.46, 0.3, 0.06), 0.03, 0.01, C.navy, { at: [0, 0.155, -0.1], rot: FLAT });
    k.extrude(plusShape(0.32, 0.11), 0.08, 0.025, C.navy, { at: [-0.6, 0.17, -0.14], rot: FLAT });
    for (const [x, z, c] of [[0.6, -0.26, C.sun], [0.72, -0.14, C.maroon], [0.48, -0.14, C.blue], [0.6, -0.02, C.leaf]] as [number, number, string][]) k.puck(0.058, 0.06, c, [x, 0.14, z], undefined, 14);
    for (const x of [-0.28, 0.28]) {
      k.puck(0.13, 0.04, C.navy, [x, 0.135, 0.12], undefined, 18);
      k.lathe([[0, 0], [0.05, 0], [0.05, 0.08], [0.1, 0.1], [0.105, 0.14], [0.08, 0.15], [0.05, 0.14], [0, 0.14]], C.navy, [x, 0.16, 0.12], [0.15, 0, x * 0.5], 16);
      k.box([0.36, 0.1, 0.16], 0.045, C.navy, [Math.sign(x) * 0.62, 0.08, -0.4]);
    }
    k.puck(0.03, 0.03, C.sun, [0, 0.14, 0.12], undefined, 10);
  });
});

/** Letak dan arah kap lampu, dipakai badan lampu dan cahayanya. */
type Head = { at: [number, number, number]; rot: [number, number, number] };
const DAY: Head = { at: [-0.42, 2.25, 0.1], rot: [0.25, 0, -0.5] };
/** Malam hari kapnya diputar ke depan supaya bohlam yang menyala terlihat. */
const NIGHT: Head = { at: DAY.at, rot: [-0.62, 0, -0.42] };

const makeLamp = (pose: Head) => model((k) => {
  k.lathe([[0, 0], [0.46, 0], [0.5, 0.04], [0.48, 0.1], [0.2, 0.15], [0.09, 0.22], [0, 0.22]], C.maroon);
  k.puck(0.05, 0.05, C.sun, [0.24, 0.12, 0.18], undefined, 12);
  const elbow: [number, number, number] = [0.42, 1.35, 0];
  const head = pose.at;
  for (const z of [-0.05, 0.05]) {
    k.tube([[0, 0.18, z], [elbow[0], elbow[1], z]], 0.036, C.navy, {}, 4);
    k.tube([[elbow[0], elbow[1], z], [head[0], head[1], head[2] + z]], 0.036, C.navy, {}, 4);
  }
  k.puck(0.1, 0.24, C.sun, [elbow[0], elbow[1], -0.12], [Math.PI / 2, 0, 0], 16);
  // Pegas kecil di lengan bawah.
  for (let i = 0; i < 7; i++) k.ring(0.055, 0.013, C.cream, { at: [0.1 + i * 0.03, 0.5 + i * 0.085, 0], rot: [Math.PI / 2 - 0.1, 0.3, 0] });
  k.group(pose, () => {
    k.lathe([[0.1, 0.16], [0.14, 0.14], [0.2, 0.02], [0.52, -0.42], [0.54, -0.47], [0.5, -0.47], [0.17, -0.02], [0, 0]], C.maroon);
    k.puck(0.09, 0.14, C.sun, [0, 0.1, 0], undefined, 14);
    k.ball([0.15, 0.17, 0.15], C.cream, [0, -0.2, 0]);
  });
});

const lampBody = { day: makeLamp(DAY), night: makeLamp(NIGHT) };

/** Mulut kap terang dan bohlamnya menyembul sedikit. */
const lampLight = model((k) => {
  k.group(NIGHT, () => {
    k.lathe([[0, -0.45], [0.47, -0.45], [0.47, -0.43], [0, -0.43]], C.sun);
    k.ball([0.2, 0.2, 0.2], C.cream, [0, -0.45, 0]);
  });
});
const lightMaterial = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });

/** Pendar di sekitar kap lampu, hanya malam. */
const lampHalo = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: "varying vec2 vUv; void main(){ float a = pow(max(0.0, 1.0 - length(vUv - 0.5) * 2.0), 2.2); gl_FragColor = vec4(1.0, 0.76, 0.36, a * 0.55); }",
});

/** Yang ada di tanah: sandal, tas, pohon, bunga. */
function yard(k: Kit) {
  tree(k, -4.55, -1.5, 1.05);
  tree(k, 4.45, -1.9, 1.25);
  for (const [x, z] of [[-3.7, 1.35], [4.7, 0.4], [-1.45, 1.6], [2.2, 3.6]]) tuft(k, x, z, C.green);
  for (const [x, z, s] of [[-5, -0.35, 0.9], [-4.78, -0.58, 0.6], [4.75, -0.7, 0.9], [2.9, 3.5, 0.7], [-2.6, 3.55, 0.8]]) stone(k, x, z, s);
  for (const [x, z, c] of [[-3.4, 1.6, C.cream], [-3.15, 1.45, C.lilac], [-3.4, 3.4, C.cream], [0.3, 3.65, C.lilac], [0.55, 3.55, C.cream]] as [number, number, string][]) flower(k, x, z, c);
  // Sandal jepit yang dilepas sembarangan.
  for (const [x, z, r] of [[-0.85, 1.28, 0.25], [-0.4, 1.42, -0.35]]) {
    k.group({ at: [x, 0, z], rot: [0, r, 0] }, () => {
      const sole = new Shape();
      sole.moveTo(0, -0.33);
      sole.bezierCurveTo(0.17, -0.33, 0.13, -0.05, 0.16, 0.1);
      sole.bezierCurveTo(0.19, 0.38, -0.17, 0.38, -0.16, 0.1);
      sole.bezierCurveTo(-0.14, -0.05, -0.17, -0.33, 0, -0.33);
      k.extrude(sole, 0.08, 0.025, C.cream, { at: [0, 0.05, 0], rot: FLAT });
      k.tube([[-0.13, 0.09, 0.02], [-0.07, 0.17, -0.08], [0, 0.1, -0.2], [0.07, 0.17, -0.08], [0.13, 0.09, 0.02]], 0.024, C.blue, {}, 14);
    });
  }
}
export { yard as deskYard };

const GROUND: Blob[] = [
  [-2.65, -1.05, 2.05, 3.05, 0, 1.1], [0.6, -1.05, 6.4, 3.2, 0, 0.55], [3.3, -2.45, 0.3, 0.3, "o"], [3.3, 0.35, 0.3, 0.3, "o"],
  [-4.55, -1.5, 0.8, 0.8, "o"], [4.45, -1.9, 1, 1, "o"], [-0.85, 1.28, 0.34, 0.66, 0.25, 0.8], [-0.4, 1.42, 0.34, 0.66, -0.35, 0.8], [0, 2.6, 8.7, 1.24, 0, 0.6],
  [-4.96, 0.65, 0.16, 0.16, "o"], [-4.14, 0.85, 0.16, 0.16, "o"], [-5, -0.35, 0.44, 0.34, "o"], [4.75, -0.7, 0.44, 0.34, "o"], [2.9, 3.5, 0.34, 0.26, "o"], [-2.6, 3.55, 0.4, 0.3, "o"],
];
const ON_DESK: Blob[] = [
  [-0.95, 0.05, 4.3, 2.75, -0.1, 0.9], [2.02, 0.2, 1, 1, "o"], [-3.4, -1.15, 0.8, 0.8, "o"], [3.08, 0.87, 1.5, 0.6, -0.25, 0.9],
  [1.95, -1.1, 1.2, 0.9, 0.05], [3.25, -1.25, 1, 1, "o"], [-3.38, 0.9, 1.05, 0.75, 0.28, 0.8],
];

type Props = { station: number; image: ProjectImage; night?: boolean; children?: ReactNode };

export function Desk({ station, image, night = false, children }: Props) {
  const time = night ? "night" : "day";
  return (
    <group>
      <Contact blobs={GROUND} size={[11, 8]} position-y={0.012} />
      <Clay geometry={desk()} />
      <Contact blobs={ON_DESK} size={[8, 3.7]} position={[0, TOP + 0.045, -1.05]} />
      <group position-y={TOP}>
        <Reactive hit={[4.2, 2.9, 2.8]} lift={0.08} position={[-0.95, 0.04, -1]} rotation-y={-0.1}>
          <Pop station={station} delay={0.05}>
            <Laptop station={station} delay={0.35} image={image} screenBg={night ? C.blue : C.sun} screenFg={night ? C.cream : C.navy} color={C.lilac} keys={C.cream} scale={1.28} />
          </Pop>
        </Reactive>
        <Reactive hit={[1.9, 2.3, 1.7]} position={[-3.4, 0, -2.2]}>
          <Pop station={station} delay={0.35}><Clay geometry={plant()} scale={0.92} /></Pop>
        </Reactive>
        <Reactive hit={[1.2, 1.3, 1.2]} position={[1.95, 0, -2.15]}>
          <Pop station={station} delay={0.45}><Clay geometry={books()} /></Pop>
        </Reactive>
        <Reactive hit={[1.6, 2.5, 1.2]} position={[3.25, 0, -2.3]}>
          <Pop station={station} delay={0.5}>
            <Clay geometry={lampBody[time]()} />
            {night && <mesh geometry={lampLight()} material={lightMaterial} />}
            {night && (
              <mesh material={lampHalo} position={[-0.52, 1.95, 0.32]} rotation={[-0.36, -0.3, 0]} renderOrder={4}>
                <planeGeometry args={[2.6, 2.6]} />
              </mesh>
            )}
          </Pop>
        </Reactive>
        <Reactive hit={[1.1, 1.1, 1.1]} position={[2.02, 0, -0.85]}>
          <Pop station={station} delay={0.55}><Clay geometry={mug[time]()} scale={1.08} /></Pop>
        </Reactive>
        <Reactive hit={[2, 0.6, 1.2]} position={[3.08, 0, -0.18]} rotation-y={-0.25}>
          <Pop station={station} delay={0.65}><Clay geometry={gamepad()} scale={0.8} /></Pop>
        </Reactive>
      </group>
      {children}
    </group>
  );
}
