import { type ProjectImage, stations } from "@/data/portfolio";
import { type Blob, Clay, Contact } from "../shared/clay";
import { plant } from "../shared/Desk";
import { Island, type IslandShape, PLAIN } from "../shared/Island";
import { C, type Kit, LOW, model, roundRect, type V3 } from "../shared/kit";
import { Laptop } from "../shared/Laptop";
import { flower, stone, tuft } from "../shared/nature";
import { Phone } from "../shared/Phone";
import { Pop } from "../shared/Pop";
import { Reactive } from "../shared/Reactive";
import { SignFace } from "../shared/Sign";

/*
 * Tiga proyek, tiga kelopak pulau: pengingat tugas di kiri, EcoTrack di tengah,
 * dan Web IMM Solo di teras kanan. Tiap perangkat ditemani benda yang menceritakannya.
 */
const FLAT: V3 = [-Math.PI / 2, 0, 0];

/** Berkelopak tiga, dengan dasar datar tempat tiga batu menggantung. */
const SHAPE: IslandShape = {
  ...PLAIN,
  a: 5.25,
  b: 3.95,
  power: 2.4,
  lobes: [0.055, 5, -0.7],
  waves: 5,
  top: [[0.001, 0, 0], [0.5, 0, 0], [0.93, 0, 0], [0.965, -0.03, 0], [0.99, -0.1, 0], [1.005, -0.22, 0], [1, -0.42, 0.1], [0.96, -0.56, 0.1], [0.9, -0.58, 0]],
  base: [[0.95, -0.4, 0], [0.93, -0.85, 0], [0.84, -1.12, 0], [0.6, -1.25, 0], [0.001, -1.28, 0]],
};

const TERRACE = 0.42;
const [reminder, eco, imm] = stations.find((s) => s.id === "proyek-lain")?.images as [ProjectImage, ProjectImage, ProjectImage];

/* ---------- Pengingat Tugas: kalender dan lonceng ---------- */

const calendar = model((k) => {
  // Kaki lipat, halaman, dan ring spiral.
  k.box([1.5, 1.16, 0.07], 0.03, C.maroon, [0, 0.58, -0.2], [0.24, 0, 0]);
  k.group({ at: [0, 0.02, 0.24], rot: [-0.3, 0, 0] }, () => {
    k.box([1.5, 1.2, 0.08], 0.035, C.maroon, [0, 0.6, 0]);
    k.box([1.38, 1.02, 0.06], 0.02, C.white, [0, 0.55, 0.035], undefined, 1);
    k.box([1.38, 0.24, 0.08], 0.03, C.orange, [0, 0.98, 0.04], undefined, 1);
    for (let i = 0; i < 7; i++) k.ring(0.06, 0.018, C.navy, { at: [-0.54 + i * 0.18, 1.2, 0], rot: [0, Math.PI / 2, 0] });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const today = r === 1 && c === 3;
      k.box([0.15, 0.12, 0.03], 0.012, today ? C.sun : (r * 6 + c) % 5 === 0 ? C.blue : C.lilac, [-0.525 + c * 0.21, 0.74 - r * 0.18, 0.07], undefined, 1);
    }
    // Tanda centang di hari yang tugasnya selesai.
    k.tube([[0.04, 0.58, 0.1], [0.09, 0.53, 0.11], [0.2, 0.67, 0.11]], 0.022, C.maroon, {}, 6);
  });
});

const bell = model((k) => {
  k.lathe([[0, 0.12], [0.5, 0.12], [0.56, 0.16], [0.55, 0.23], [0.45, 0.32], [0.38, 0.52], [0.34, 0.78], [0.22, 0.94], [0, 0.98]], C.sun, undefined, undefined, 24);
  k.ring(0.47, 0.03, C.orange, { at: [0, 0.31, 0], rot: [Math.PI / 2, 0, 0] });
  k.ball(0.12, C.maroon, [0, 0.1, 0]);
  k.ring(0.1, 0.035, C.orange, { at: [0, 1.05, 0] });
  // Garis bunyi.
  for (const s of [-1, 1]) for (const [r, h] of [[0.62, 0.15], [0.78, 0.25]]) {
    k.tube([[s * (r - 0.04), 0.66 + h, 0], [s * r, 0.66, 0], [s * (r - 0.04), 0.66 - h, 0]], 0.028, C.maroon, {}, 6);
  }
});

/* ---------- EcoTrack: sepeda dan tanaman ---------- */

const bike = model((k) => {
  const R = 0.46;
  for (const x of [-0.72, 0.72]) {
    k.group({ at: [x, R + 0.04, 0] }, () => {
      k.ring(R, 0.055, C.navy, {});
      k.ring(R - 0.07, 0.02, C.cream, {});
      k.puck(0.07, 0.12, C.sun, [0, 0, -0.06], [Math.PI / 2, 0, 0], 10);
      for (let i = 0; i < 4; i++) k.box([0.018, R * 1.8, 0.018], 0.005, C.cream, undefined, [0, 0, (i * Math.PI) / 4 + 0.2], 0);
    });
  }
  const y = R + 0.04;
  const tube = (a: V3, b: V3, r = 0.042, color: string = C.blue) => k.tube([a, b], r, color, {}, 3);
  const crank: V3 = [-0.08, y - 0.04, 0];
  const seat: V3 = [-0.28, 1.06, 0];
  const head: V3 = [0.5, 1.08, 0];
  tube(crank, seat).tube([crank, [0.24, y + 0.18, 0], [head[0], head[1] - 0.12, 0]], 0.048, C.blue, {}, 8);
  tube(seat, [head[0] - 0.02, head[1] - 0.06, 0]);
  for (const z of [-0.06, 0.06]) {
    tube([-0.72, y, z], [crank[0], crank[1], z], 0.026);
    tube([-0.72, y, z], [seat[0], seat[1] - 0.08, z * 0.6], 0.026);
    tube([0.72, y, z], [head[0], head[1] - 0.1, z * 0.7], 0.03);
  }
  tube([head[0], head[1] - 0.1, 0], [head[0] - 0.06, 1.32, 0], 0.036, C.navy);
  k.tube([[0.3, 1.36, 0.3], [0.44, 1.35, 0.2], [0.46, 1.32, 0], [0.44, 1.35, -0.2], [0.3, 1.36, -0.3]], 0.034, C.navy, {}, 12);
  for (const z of [-0.3, 0.3]) k.puck(0.052, 0.18, C.maroon, [0.17, 1.36, z], [0, 0, -Math.PI / 2], 8);
  tube(seat, [seat[0] - 0.03, 1.18, 0], 0.03, C.navy);
  k.ball([0.22, 0.065, 0.13], C.maroon, [-0.33, 1.22, 0]);
  k.puck(0.13, 0.05, C.sun, [crank[0], crank[1], 0.05], [Math.PI / 2, 0, 0], 14);
  k.box([0.05, 0.3, 0.04], 0.015, C.navy, [crank[0] + 0.05, crank[1] - 0.12, 0.13], [0, 0, 0.35], 1).box([0.16, 0.05, 0.12], 0.02, C.maroon, [crank[0] + 0.1, crank[1] - 0.26, 0.19], undefined, 1);
  // Keranjang berisi daun.
  k.lathe([[0, 0], [0.17, 0], [0.24, 0.26], [0.2, 0.26], [0.15, 0.04], [0, 0.04]], C.cream, [0.86, 1.06, 0], undefined, 12);
  for (const [x, z, t] of [[0.8, 0.05, 0.4], [0.93, -0.04, -0.4], [0.87, 0.08, 0]]) k.ball([0.07, 0.17, 0.04], C.leaf, [x, 1.4, z], [0, 0, t]);
  tube([-0.12, y - 0.1, 0.05], [-0.24, 0.02, 0.26], 0.022, C.navy);
});

/* ---------- Web IMM Solo: papan pengumuman ---------- */

const BOARD: [number, number] = [1.75, 1.3];
const board = model((k) => {
  const [w, h] = BOARD;
  for (const x of [-w / 2 + 0.02, w / 2 - 0.02]) {
    k.puck(0.075, 2.5, C.maroon, [x, 0, 0], undefined, 12);
    k.lathe([[0, 0], [0.2, 0], [0.16, 0.08], [0.08, 0.13], [0, 0.13]], C.navy, [x, 0, 0], undefined, 12);
  }
  k.extrude(roundRect(w, h, 0.1), 0.12, 0.04, C.navy, { at: [0, 1.5, 0.02] });
  k.box([w - 0.16, h - 0.16, 0.05], 0.03, C.cream, [0, 1.5, 0.075], undefined, 1);
  // Atap pelindung kecil.
  for (const s of [-1, 1]) k.box([1.14, 0.09, 0.62], 0.04, C.blue, [s * 0.5, 2.55, 0.06], [0, 0, -s * 0.24]);
  k.ball(0.09, C.sun, [0, 2.7, 0.06]);
  const notes: [number, number, number, number, string, number][] = [[-0.46, 1.5, 0.52, 0.5, C.sun, 0.06], [0.2, 1.4, 0.44, 0.62, C.lilac, -0.05], [0.6, 1.62, 0.26, 0.3, C.orange, 0.1], [-0.42, 1.06, 0.48, 0.22, C.leaf, -0.04]];
  for (const [x, y, nw, nh, color, turn] of notes) {
    k.group({ at: [x, y, 0.11], rot: [0, 0, turn] }, () => {
      k.box([nw, nh, 0.03], 0.01, color, undefined, undefined, 1);
      k.ball(0.035, C.maroon, [0, nh / 2 - 0.05, 0.03]);
      for (let i = 0; i < Math.floor(nh / 0.13) - 1; i++) k.box([nw * (i % 2 ? 0.5 : 0.7), 0.03, 0.02], 0.008, C.navy, [-nw * (i % 2 ? 0.1 : 0), nh / 2 - 0.17 - i * 0.11, 0.016], undefined, 0);
    });
  }
});

/** Pengeras suara di depan papan pengumuman. */
const megaphone = model((k) => {
  k.group({ at: [0, 0.34, 0], rot: [0, -0.5, 0.16] }, () => {
    k.lathe([[0, 0], [0.12, 0], [0.14, 0.26], [0.36, 0.62], [0.38, 0.68], [0.33, 0.67], [0.1, 0.3], [0, 0.3]], C.cream, [0.32, 0, 0], [0, 0, Math.PI / 2], 18);
    k.ring(0.365, 0.035, C.maroon, { at: [-0.35, 0, 0], rot: [0, Math.PI / 2, 0] });
    k.puck(0.13, 0.18, C.maroon, [0.3, 0, 0], [0, 0, -Math.PI / 2], 14);
    k.tube([[0.16, -0.12, 0], [0.2, -0.3, 0], [0.32, -0.28, 0], [0.34, -0.1, 0]], 0.04, C.navy, {}, 8);
  });
});

function ground(k: Kit) {
  // Teras laptop.
  k.extrude(roundRect(4.9, 3.3, 0.8), TERRACE + 0.1, 0.12, C.sun, { at: [2.5, TERRACE / 2 - 0.05, -1.85], rot: FLAT }, 8);
  for (const [x, z, r] of [[-3.65, 0.35, 1.5], [-1.35, 0.1, 1.35]]) k.puck(r, 0.07, C.cream, [x, -0.02, z], undefined, LOW ? 20 : 36);
  // Tiga batu menggantung di bawah tiap kelopak.
  for (const [x, z, s] of [[-2.9, 1.0, 1.15], [0.35, 1.7, 1.45], [3.1, 1.0, 0.95]]) {
    k.group({ at: [x, -1.1, z], s }, () => k.lathe([[0, -1.55], [0.12, -1.5], [0.42, -1.05], [0.5, -0.8], [0.95, -0.4], [1.1, 0], [0, 0.1]], C.maroon, undefined, undefined, 12));
  }
  for (const [x, z] of [[-4.75, 1.6], [0.35, 1.25], [4.75, 0.7], [-2.45, -2.3], [2.6, 3.45]]) tuft(k, x, z, C.green, 1.1);
  for (const [x, z, s] of [[-4.95, 0.9, 0.7], [4.85, 0.3, 0.9], [-3.3, -2.35, 0.9], [-1, 3.55, 0.7]]) stone(k, x, z, s);
  for (const [x, z, c] of [[-2.55, 1.55, C.cream], [-2.35, 1.4, C.lilac], [4.3, 0.95, C.cream], [0.9, 3.5, C.lilac]] as [number, number, string][]) flower(k, x, z, c);
}

const GROUND: Blob[] = [
  [-3.75, -0.5, 1.8, 1.3, 0.02], [-1.5, -0.75, 1.8, 1.3, 0.02], [-4.35, 1.2, 1.2, 0.7, 0.28], [-2.95, 1.1, 0.95, 0.95, "o"],
  [-0.75, 0.95, 1.9, 0.35, -0.1, 0.8], [0.25, 0.2, 0.85, 0.85, "o"], [2.5, -1.85, 4.9, 3.3, 0, 0.7], [0, 2.6, 9.4, 1.24, 0, 0.6],
];
const ON_TERRACE: Blob[] = [[-0.5, 0.05, 3.2, 2.1, -0.12], [1.85, 0.2, 1.5, 0.34, -0.3, 0.9], [1.45, 1.2, 0.75, 0.45, "o", 0.8]];

export function ProyekLain({ station }: { station: number }) {
  return (
    <group>
      <Island ground={C.orange} rock={C.maroon} shape={SHAPE} decor={ground} />
      <Contact blobs={GROUND} size={[11, 8]} position-y={0.055} />
      <Contact blobs={ON_TERRACE} size={[4.6, 3.2]} position={[2.35, TERRACE + 0.012, -1.85]} />
      <Pop station={station} delay={0.05} position={[-3.75, 0.04, -0.4]} rotation-y={-0.1}>
        <Phone image={reminder} screenBg={C.blue} screenFg={C.cream} color={C.cream} stand={C.maroon} />
      </Pop>
      <Pop station={station} delay={0.18} position={[-1.5, 0.04, -0.65]} rotation-y={-0.14}>
        <Phone image={eco} screenBg={C.green} screenFg={C.cream} color={C.sun} stand={C.green} />
      </Pop>
      <Pop station={station} delay={0.3} position={[1.85, TERRACE, -1.8]} rotation-y={-0.12}>
        <Laptop station={station} delay={0.45} image={imm} screenBg={C.maroon} screenFg={C.cream} color={C.lilac} keys={C.cream} scale={0.96} />
      </Pop>
      <Reactive hit={[1.6, 1.4, 1]} position={[-4.35, 0.05, 1.2]} rotation-y={0.28}>
        <Pop station={station} delay={0.45}><Clay geometry={calendar()} scale={0.74} /></Pop>
      </Reactive>
      <Reactive hit={[1.3, 1.2, 1.1]} position={[-2.95, 0.05, 1.1]}>
        <Pop station={station} delay={0.55}><Clay geometry={bell()} scale={0.82} /></Pop>
      </Reactive>
      <Reactive hit={[2.4, 1.5, 0.8]} position={[-0.75, 0.05, 0.95]} rotation-y={-0.1}>
        <Pop station={station} delay={0.5}><Clay geometry={bike()} scale={0.85} /></Pop>
      </Reactive>
      <Reactive hit={[1.1, 1.6, 1.1]} position={[0.25, 0.02, 0.2]}>
        <Pop station={station} delay={0.6}><Clay geometry={plant()} scale={0.68} castShadow={false} /></Pop>
      </Reactive>
      <Pop station={station} delay={0.5} position={[4.2, TERRACE, -1.65]} rotation-y={-0.3} scale={0.82}>
        <Clay geometry={board()} />
        <SignFace text="Pengumuman" size={[1.35, 0.24]} position={[0, 1.98, 0.105]} bg={C.navy} fg={C.cream} />
      </Pop>
      <Pop station={station} delay={0.65} position={[3.8, TERRACE, -0.65]}><Clay geometry={megaphone()} scale={0.85} castShadow={false} /></Pop>
    </group>
  );
}
