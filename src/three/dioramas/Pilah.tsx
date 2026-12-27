import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { type BufferGeometry, type Group, Shape } from "three";
import { type BinId, sorting, stations } from "@/data/portfolio";
import { choose, getGame, JUMP_MS, useGame } from "@/lib/game";
import { clamp, smoothstep, travel } from "@/lib/travel";
import { type Blob, Clay, Contact } from "../shared/clay";
import { Island, type IslandShape } from "../shared/Island";
import { C, frameShape, type Kit, LOW, model, roundPoly, roundRect, type V3 } from "../shared/kit";
import { stone, tree, tuft } from "../shared/nature";
import { Pop } from "../shared/Pop";
import { useScreenTexture } from "../shared/screen";
import { SignFace } from "../shared/Sign";
import { TRASH } from "../shared/trash";

/*
 * Panggung game: mesin arcade di belakang, podium sampah di kirinya,
 * dan tiga tempat sampah berjajar di depan. Railbus berhenti di kanan depan.
 */
const FLAT: V3 = [-Math.PI / 2, 0, 0];

/** Kotak bersudut bulat yang bertingkat ke bawah seperti panggung. */
const SHAPE: IslandShape = {
  a: 5.2,
  b: 3.8,
  power: 7,
  lobes: [0, 0, 0],
  waves: 0,
  top: [[0.001, 0, 0], [0.5, 0, 0], [0.955, 0, 0], [0.98, -0.02, 0], [1, -0.09, 0], [1.005, -0.2, 0], [1.005, -0.5, 0], [0.99, -0.6, 0], [0.96, -0.64, 0], [0.85, -0.66, 0]],
  base: [[0.945, -0.5, 0], [0.945, -1.0, 0], [0.925, -1.08, 0], [0.8, -1.11, 0], [0.8, -1.16, 0], [0.8, -1.58, 0], [0.78, -1.66, 0], [0.62, -1.69, 0], [0.62, -1.74, 0], [0.62, -2.1, 0], [0.59, -2.18, 0], [0.001, -2.2, 0]],
};

/* ---------- Mesin arcade ---------- */

const ARCADE: V3 = [1.25, 0.24, -1.55];
const ARCADE_TURN = -0.14;
/** Kemiringan bidang layar. */
const TILT = -0.14;
const SCREEN: V3 = [0, 2.86, 0.34];

const profile = (grow = 0) =>
  roundPoly([[-0.85 - grow, 0], [0.72 + grow, 0], [0.72 + grow, 1.32], [1.16 + grow, 1.5], [1.16 + grow, 1.78], [0.5, 2.08], [0.24, 3.74], [0.52 + grow, 3.94], [0.52 + grow, 4.66 + grow], [-0.85 - grow, 4.62 + grow]], 0.14);

const cabinet = model((k) => {
  const side = { rot: [0, -Math.PI / 2, 0] as V3 };
  for (const x of [-1.7, 1.7]) {
    k.extrude(profile(), 0.22, 0.07, C.blue, { ...side, at: [x, 0, 0] }, 5);
    // Lis tepi, satu ciri khas mesin arcade.
    k.extrude(profile(0.045), 0.07, 0.02, C.sun, { ...side, at: [x, 0, 0] }, 4);
  }
  // Badan depan bawah, dengan pintu koin.
  k.box([3.24, 1.5, 1.42], 0.05, C.navy, [0, 0.78, -0.08]);
  k.box([3.24, 2.6, 0.9], 0.05, C.navy, [0, 3.2, -0.36]);
  k.box([3.24, 0.72, 0.9], 0.05, C.navy, [0, 4.29, -0.1]);
  k.extrude(frameShape(1.3, 0.92, 0.1, 0.09), 0.08, 0.025, C.lilac, { at: [0, 0.72, 0.65] });
  k.box([1.1, 0.72, 0.05], 0.03, C.maroon, [0, 0.72, 0.64]);
  for (const x of [-0.27, 0.27]) {
    k.box([0.3, 0.4, 0.07], 0.04, C.navy, [x, 0.8, 0.68]);
    k.box([0.05, 0.2, 0.05], 0.015, C.sun, [x, 0.84, 0.71], undefined, 1);
    k.puck(0.05, 0.05, C.sun, [x, 0.5, 0.66], [Math.PI / 2, 0, 0], 10);
  }
  k.box([3.2, 0.12, 1.5], 0.03, C.sun, [0, 0.08, -0.04], undefined, 1);
  // Meja kendali.
  k.group({ at: [0, 1.8, 0.82], rot: [0.41, 0, 0] }, () => {
    k.box([3.22, 0.16, 0.86], 0.06, C.lilac);
    // Joystick.
    k.lathe([[0, 0], [0.24, 0], [0.24, 0.05], [0.14, 0.09], [0.07, 0.16], [0, 0.16]], C.navy, [-0.9, 0.08, 0]);
    k.puck(0.045, 0.28, C.cream, [-0.9, 0.14, 0], [0.12, 0, 0.16], 10);
    k.ball(0.17, C.maroon, [-0.95, 0.5, 0.04]);
    for (const [x, z, color] of [[0.18, 0.08, C.leaf], [0.64, -0.06, C.sun], [1.1, 0.08, C.maroon]] as [number, number, string][]) {
      k.puck(0.2, 0.05, C.navy, [x, 0.08, z], undefined, 18);
      k.lathe([[0, 0], [0.145, 0], [0.145, 0.07], [0.12, 0.11], [0, 0.125]], color, [x, 0.12, z], undefined, 16);
    }
    for (const x of [-0.42, -0.2]) k.puck(0.055, 0.05, C.cream, [x, 0.08, -0.22], undefined, 10);
  });
  // Bingkai layar 16:9.
  k.group({ at: SCREEN, rot: [TILT, 0, 0] }, () => {
    k.extrude(frameShape(3.22, 1.84, 0.12, 0.17), 0.16, 0.05, C.night, { at: [0, 0, 0.02] });
    k.box([3, 1.7, 0.05], 0.02, C.navy, [0, 0, -0.05], undefined, 1);
  });
  // Kisi pengeras suara di bawah papan nama.
  k.group({ at: [0, 3.86, 0.36], rot: [0.95, 0, 0] }, () => {
    k.box([3.2, 0.06, 0.34], 0.02, C.night);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box([0.07, 0.05, 0.2], 0.02, C.lilac, [s * 0.95 + (i - 2) * 0.14, 0.03, 0], undefined, 1);
  });
  // Papan nama menyala.
  k.extrude(frameShape(3.18, 0.68, 0.1, 0.07), 0.08, 0.025, C.sun, { at: [0, 4.29, 0.4] });
  // Atap dengan lampu bohlam.
  k.box([3.6, 0.1, 1.36], 0.04, C.navy, [0, 4.71, -0.16]);
  k.glow = 1.35;
  for (let i = 0; i < 9; i++) k.ball(0.075, i % 2 ? C.cream : C.sun, [-1.52 + i * 0.38, 4.8, 0.4]);
  k.glow = 1;
  // Hiasan sisi kiri: daun besar dan garis.
  k.group({ at: [-1.815, 0, 0], rot: [0, -Math.PI / 2, 0] }, () => {
    k.extrude(leaf(0.62), 0.05, 0.018, C.sun, { at: [-0.12, 2.75, 0], rot: [0, 0, -0.5] }, 6);
    k.box([0.05, 0.85, 0.05], 0.02, C.blue, [-0.12, 2.75, 0.02], [0, 0, -0.5], 1);
    for (const [y, c] of [[1.0, C.orange], [0.78, C.lilac], [0.56, C.sun]] as [number, string][]) k.box([1.28, 0.12, 0.05], 0.03, c, [-0.06, y, 0]);
  });
});

function leaf(size: number) {
  const s = new Shape();
  s.moveTo(0, -size * 0.8);
  s.bezierCurveTo(size * 0.85, -size * 0.4, size * 0.65, size * 0.55, 0, size);
  s.bezierCurveTo(-size * 0.65, size * 0.55, -size * 0.85, -size * 0.4, 0, -size * 0.8);
  return s;
}

function Arcade({ station }: { station: number }) {
  const image = stations[station].images[0];
  const texture = useScreenTexture(image, C.night, C.sun);
  return (
    <group>
      <Clay geometry={cabinet()} />
      <group position={SCREEN} rotation-x={TILT}>
        <mesh position-z={0.045}>
          <planeGeometry args={[2.88, 1.62]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
      <SignFace text={image.name} size={[3.04, 0.54]} position={[0, 4.29, 0.4]} bg={C.cream} fg={C.maroon} />
    </group>
  );
}

/* ---------- Tempat sampah ---------- */

type BinLook = { x: number; body: () => BufferGeometry; lid: () => BufferGeometry; hinge: V3; label: string; ink: string; labelAt: V3 };
const BIN_Z = 0.55;
/** Tinggi mulut tempat sampah. */
const MOUTH = 1.5;

const LABEL: [number, number] = [1.3, 0.38];
const plate = (k: Kit, z: number, color: string) => k.box([LABEL[0] + 0.12, LABEL[1] + 0.12, 0.08], 0.05, color, [0, 0.98, z - 0.045]);

const BINS: Record<BinId, BinLook> = {
  // Bulat seperti pot, tutupnya kubah dengan pegangan daun.
  organik: {
    x: -3.55,
    hinge: [0, 1.42, -0.6],
    label: C.cream,
    ink: C.green,
    labelAt: [0, 0.98, 0.735],
    body: model((k) => {
      k.lathe([[0, 0.02], [0.5, 0], [0.55, 0.05], [0.6, 0.3], [0.66, 0.8], [0.69, 1.28], [0.75, 1.3], [0.76, 1.38], [0.72, 1.42], [0.63, 1.4], [0.6, 0.9], [0, 0.9]], C.leaf, undefined, undefined, 24);
      k.lathe([[0, 0.92], [0.6, 0.94]], C.navy, undefined, undefined, 16);
      for (const y of [0.16, 0.42]) k.ring(0.575 + y * 0.1, 0.028, C.green, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
      plate(k, 0.73, C.green);
      k.extrude(leaf(0.2), 0.06, 0.02, C.sun, { at: [0, 0.52, 0.63], rot: [-0.1, 0, -0.5] }, 5);
    }),
    lid: model((k) => {
      k.group({ at: [0, 0, 0.6] }, () => {
        k.lathe([[0.77, 0], [0.78, 0.05], [0.72, 0.13], [0.5, 0.27], [0.24, 0.34], [0, 0.35]], C.green, undefined, undefined, 24);
        k.tube([[0, 0.33, 0], [0.02, 0.48, 0], [0, 0.56, 0]], 0.04, C.maroon, {}, 5);
        for (const s of [-1, 1]) k.extrude(leaf(0.2), 0.07, 0.025, C.leaf, { at: [s * 0.16, 0.62, 0], rot: [0, 0, -s * 1] }, 5);
      });
    }),
  },
  // Kotak dengan roda, tutupnya punya lubang bulat untuk botol.
  anorganik: {
    x: -1.75,
    hinge: [0, 1.4, -0.52],
    label: C.cream,
    ink: C.navy,
    labelAt: [0, 0.98, 0.625],
    body: model((k) => {
      k.box([1.4, 1.26, 1.12], 0.13, C.sun, [0, 0.78, 0], undefined, 3);
      k.box([1.54, 0.16, 1.26], 0.07, C.orange, [0, 1.35, 0]);
      k.box([1.2, 0.02, 0.92], 0.01, C.navy, [0, 1.435, 0], undefined, 0);
      for (const x of [-0.5, 0.5]) k.box([0.12, 0.5, 0.06], 0.03, C.orange, [x, 0.42, 0.565]);
      for (const x of [-0.72, 0.72]) k.puck(0.2, 0.14, C.navy, [x - 0.07, 0.2, -0.36], [0, 0, -Math.PI / 2], 16).puck(0.09, 0.17, C.lilac, [x - 0.085, 0.2, -0.36], [0, 0, -Math.PI / 2], 10);
      plate(k, 0.62, C.orange);
      // Lambang botol.
      k.lathe([[0, 0], [0.09, 0], [0.1, 0.03], [0.1, 0.24], [0.045, 0.34], [0.045, 0.4], [0, 0.4]], C.blue, [0, 0.24, 0.57], undefined, 12);
      k.puck(0.055, 0.06, C.cream, [0, 0.62, 0.57], undefined, 10);
    }),
    lid: model((k) => {
      k.group({ at: [0, 0.1, 0.52], rot: [0.09, 0, 0] }, () => {
        k.box([1.5, 0.16, 1.2], 0.07, C.navy, undefined, undefined, 3);
        k.ring(0.32, 0.07, C.cream, { at: [0, 0.09, 0], rot: [Math.PI / 2, 0, 0] });
        k.puck(0.3, 0.02, C.night, [0, 0.075, 0]);
        k.box([0.5, 0.09, 0.12], 0.04, C.orange, [0, 0, 0.62]);
      });
    }),
  },
  // Drum segi enam dengan garis bahaya dan pengunci.
  b3: {
    x: 0.05,
    hinge: [0, 1.4, -0.6],
    label: C.cream,
    ink: C.maroon,
    labelAt: [0, 0.98, 0.695],
    body: model((k) => {
      const hex = (r: number) => roundPoly(Array.from({ length: 6 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 3) * r, Math.sin((i * Math.PI) / 3) * r]), 0.1);
      k.extrude(hex(0.74), 1.36, 0.06, C.maroon, { at: [0, 0.7, 0], rot: FLAT }, 3);
      k.extrude(hex(0.83), 0.16, 0.05, C.sun, { at: [0, 0.12, 0], rot: FLAT }, 3);
      k.extrude(hex(0.83), 0.14, 0.05, C.sun, { at: [0, 1.36, 0], rot: FLAT }, 3);
      k.extrude(hex(0.64), 0.02, 0, C.navy, { at: [0, 1.435, 0], rot: FLAT }, 2);
      for (let i = 0; i < 4; i++) k.box([0.1, 0.17, 0.03], 0.01, C.navy, [-0.3 + i * 0.2, 0.12, 0.72], [0, 0, -0.5], 1);
      plate(k, 0.69, C.sun);
      // Segitiga peringatan.
      k.extrude(roundPoly([[-0.24, -0.16], [0.24, -0.16], [0, 0.26]], 0.06), 0.07, 0.022, C.sun, { at: [0, 0.5, 0.66] }, 4);
      k.box([0.05, 0.15, 0.04], 0.015, C.navy, [0, 0.52, 0.7], undefined, 1).ball(0.03, C.navy, [0, 0.4, 0.705]);
    }),
    lid: model((k) => {
      k.group({ at: [0, 0.08, 0.6] }, () => {
        const hex = (r: number) => roundPoly(Array.from({ length: 6 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 3) * r, Math.sin((i * Math.PI) / 3) * r]), 0.1);
        k.extrude(hex(0.8), 0.16, 0.05, C.maroon, { rot: FLAT }, 3);
        k.extrude(hex(0.5), 0.12, 0.04, C.sun, { at: [0, 0.11, 0], rot: FLAT }, 3);
        k.tube([[-0.24, 0.14, 0], [-0.2, 0.32, 0], [0.2, 0.32, 0], [0.24, 0.14, 0]], 0.045, C.navy, {}, 12);
        k.box([0.2, 0.26, 0.07], 0.03, C.lilac, [0, -0.02, 0.72]);
      });
    }),
  },
};

/** Tombol dan kartu game ada di atas canvas, jadi kliknya tidak boleh ikut menekan tempat sampah. */
const onScene = (e: ThreeEvent<MouseEvent | PointerEvent>) =>
  Math.abs(e.pointer.y) <= 1 && !(e.nativeEvent.target instanceof Element && e.nativeEvent.target.closest("a, button, [data-game]"));
const setCursor = (value: string) => {
  document.documentElement.style.cursor = value;
};

function Bin({ id, station }: { id: BinId; station: number }) {
  const look = BINS[id];
  const lid = useRef<Group>(null);
  const body = useRef<Group>(null);
  const hover = useRef(false);
  const name = sorting.bins.find((b) => b.id === id)?.name ?? "";
  useEffect(() => () => setCursor(""), []);

  useFrame((_, dt) => {
    if (!lid.current || !body.current || Math.abs(travel.current - station) >= 1) return;
    const { motion } = getGame();
    const t = (performance.now() - motion.at) / JUMP_MS;
    const mine = motion.bin === id && t < 1;
    const open = mine && motion.kind === "right" ? 1.25 * (1 - smoothstep(0.72, 0.95, t)) : hover.current ? 0.3 : 0;
    const k = travel.reduced ? 1 : 1 - Math.exp(-16 * dt);
    lid.current.rotation.x += (-open - lid.current.rotation.x) * k;
    // Menggeleng kalau salah, memantul sedikit kalau terisi.
    const shake = mine && motion.kind === "wrong" && !travel.reduced ? Math.sin(t * 26) * 0.07 * smoothstep(0.3, 0.4, t) * (1 - t) : 0;
    const gulp = mine && motion.kind === "right" && !travel.reduced ? Math.sin(clamp((t - 0.68) / 0.32, 0, 1) * Math.PI) * 0.08 : 0;
    body.current.rotation.z = shake;
    body.current.scale.set(1 + gulp, 1 - gulp, 1 + gulp);
  });

  return (
    <group position={[look.x, 0, BIN_Z]} rotation-y={-0.12}>
      <mesh
        visible={false}
        position-y={0.95}
        onClick={(e) => {
          e.stopPropagation();
          // Geseran untuk pindah stasiun bukan pilihan.
          if (e.delta > 8 || !onScene(e) || Math.abs(travel.current - station) > 0.05) return;
          choose(id);
        }}
        onPointerOver={(e) => {
          if (e.nativeEvent.pointerType === "touch" || !onScene(e)) return;
          hover.current = true;
          setCursor("pointer");
        }}
        onPointerOut={() => {
          hover.current = false;
          setCursor("");
        }}
      >
        <boxGeometry args={[1.76, 2.1, 1.5]} />
      </mesh>
      <group ref={body}>
        <Clay geometry={look.body()} />
        <group ref={lid} position={look.hinge}><Clay geometry={look.lid()} /></group>
        <SignFace text={name} size={LABEL} position={look.labelAt} bg={look.label} fg={look.ink} />
      </group>
    </group>
  );
}

/* ---------- Sampah yang harus dipilah ---------- */

const PODIUM: V3 = [-2.55, 0, -1.85];
const HOME: V3 = [PODIUM[0], 2.3, PODIUM[2]];

const podium = model((k) => {
  k.lathe([[0, 0], [1.02, 0], [1.08, 0.05], [1.08, 0.34], [1.02, 0.4], [0.86, 0.42], [0.84, 0.46], [0.84, 0.86], [0.79, 0.92], [0.66, 0.94], [0.64, 0.98], [0.64, 1.38], [0.7, 1.42], [0.7, 1.5], [0.64, 1.55], [0, 1.55]], C.lilac, undefined, undefined, 28);
  k.ring(1.075, 0.035, C.sun, { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0] });
  k.ring(0.84, 0.035, C.maroon, { at: [0, 0.66, 0], rot: [Math.PI / 2, 0, 0] });
  k.glow = 1.3;
  for (let i = 0; i < 14; i++) k.ball(0.06, C.sun, [Math.cos(i * 0.449) * 0.66, 1.2, Math.sin(i * 0.449) * 0.66]);
  k.glow = 1;
  k.puck(0.56, 0.04, C.cream, [0, 1.53, 0]);
});

/** Tinggi lompatan di atas garis lurus antara podium dan tempat sampah. */
const ARC = 1.5;
const backOut = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

function Item({ station }: { station: number }) {
  const game = useGame();
  const ref = useRef<Group>(null);
  const item = game.order[game.index];
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || Math.abs(travel.current - station) >= 1) return;
    const { motion } = getGame();
    const t = clamp((performance.now() - motion.at) / JUMP_MS, 0, 1);
    const [x, y, z] = HOME;
    const still = travel.reduced;
    const bob = still ? 0 : Math.sin(clock.elapsedTime * 1.8) * 0.05;
    g.rotation.set(0, still ? -0.2 : -0.2 + Math.sin(clock.elapsedTime * 0.9) * 0.28, 0);
    g.scale.setScalar(1);
    g.position.set(x, y + bob, z);
    if (motion.kind === "enter") {
      g.scale.setScalar(still ? 1 : Math.max(0.001, backOut(clamp(t / 0.45, 0, 1))));
      return;
    }
    if (!motion.bin) return;
    const to = BINS[motion.bin].x;
    if (motion.kind === "right") {
      // Tanpa gerakan: langsung berada di mulut tempat sampah.
      const u = still ? 1 : smoothstep(0, 0.62, t);
      const drop = still ? 0.25 : smoothstep(0.58, 0.8, t);
      g.position.set(x + (to - x) * u, y + (MOUTH + 0.5 - y) * u + Math.sin(u * Math.PI) * ARC - drop * 0.9, z + (BIN_Z - z) * u);
      g.scale.setScalar(still ? 0.8 : Math.max(0.001, 1 - smoothstep(0.62, 0.84, t)));
      if (!still) g.rotation.z = -u * Math.PI * 2;
      return;
    }
    if (still) return;
    // Salah: sampai di tutup, lalu memantul kembali ke podium.
    const out = t < 0.4 ? smoothstep(0, 0.4, t) : 1 - smoothstep(0.4, 1, t);
    const hop = t < 0.4 ? Math.sin((t / 0.4) * Math.PI) * 0.9 : Math.sin(((t - 0.4) / 0.6) * Math.PI) * ARC;
    g.position.set(x + (to - x) * out, y + (MOUTH + 0.95 - y) * out + hop, z + (BIN_Z - z) * out);
    g.rotation.z = t < 0.4 ? -out * 1.2 : out * 2.2;
  });
  const geometry = TRASH[game.done ? "bintang" : (item?.id ?? "daun")]();
  return <group ref={ref}><Clay geometry={geometry} scale={game.done ? 1.15 : 1.12} /></group>;
}

/* ---------- Pelengkap ---------- */

const token = (k: Kit, at: V3, rot?: V3) => {
  k.group({ at, rot }, () => {
    k.puck(0.46, 0.15, C.sun, undefined, undefined, 24);
    k.ring(0.36, 0.03, C.orange, { at: [0, 0.15, 0], rot: [Math.PI / 2, 0, 0] });
    k.extrude(leaf(0.2), 0.06, 0.02, C.orange, { at: [0, 0.155, 0], rot: [-Math.PI / 2, 0, 0.5] }, 4);
  });
};

const extras = model((k) => {
  // Bangku pemain dan tumpukan koin raksasa di kanan mesin.
  k.group({ at: [4.15, 0, -1.55] }, () => {
    for (let i = 0; i < 6; i++) token(k, [Math.sin(i * 2.1) * 0.06, i * 0.155, Math.cos(i * 1.7) * 0.06], [0, i, 0]);
    token(k, [-0.36, 0.44, 0.62], [1.2, 0, -0.12]);
  });
});

function ground(k: Kit) {
  // Lantai catur di depan mesin.
  const n = 0.86;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    k.box([n - 0.05, 0.05, n - 0.05], 0.022, (i + j) % 2 ? C.cream : C.leaf, [-4.05 + i * n, 0.005, -0.6 + j * n], undefined, 1);
  }
  // Panggung mesin dengan lampu tepi.
  k.group({ at: [ARCADE[0], 0, ARCADE[2]], rot: [0, ARCADE_TURN, 0] }, () => {
    k.extrude(roundRect(4.2, 2.7, 0.3), 0.26, 0.08, C.orange, { at: [0, 0.12, 0.1], rot: FLAT });
    for (let i = 0; i < 9; i++) k.ball(0.06, C.cream, [-1.84 + i * 0.46, 0.13, 1.45]);
  });
  tree(k, -4.45, -2.7, 1.3);
  tree(k, 4.5, -2.85, 1.15);
  tree(k, -3.95, -3.1, 0.85);
  for (const [x, z] of [[-4.75, -1.35], [4.7, -0.4], [4.35, 0.6], [2.1, 0.7]]) tuft(k, x, z, C.leaf, 1.2);
  for (const [x, z, s] of [[-4.7, -1.7, 0.8], [4.75, 0.35, 0.9], [2.9, 0.8, 0.7]]) stone(k, x, z, s);
  // Garis lis di sisi panggung.
  for (const [r, y, c] of [[1.008, -0.32, C.sun]] as [number, number, string][]) {
    const pts = LOW ? 40 : 64;
    for (let i = 0; i < pts; i++) {
      const at = (q: number): [number, number] => {
        const a = (q / pts) * Math.PI * 2;
        const cs = Math.cos(a);
        const sn = Math.sin(a);
        return [SHAPE.a * r * Math.sign(cs) * Math.abs(cs) ** (2 / SHAPE.power), SHAPE.b * r * Math.sign(sn) * Math.abs(sn) ** (2 / SHAPE.power)];
      };
      const [x0, z0] = at(i);
      const [x1, z1] = at(i + 1);
      const len = Math.hypot(x1 - x0, z1 - z0);
      k.box([len + 0.02, 0.13, 0.04], 0.01, c, [(x0 + x1) / 2, y, (z0 + z1) / 2], [0, -Math.atan2(z1 - z0, x1 - x0), 0], 0);
    }
  }
}

const GROUND: Blob[] = [
  [-3.55, BIN_Z, 1.25, 1.25, "o"], [-1.75, BIN_Z, 1.4, 1.15, -0.12], [0.05, BIN_Z, 1.5, 1.35, "o"],
  [PODIUM[0], PODIUM[2], 2.15, 2.15, "o"], [ARCADE[0], ARCADE[2] + 0.1, 4.2, 2.7, ARCADE_TURN, 0.8], [4.1, -1.4, 1.2, 1.4, "o"],
  [-4.45, -2.7, 1, 1, "o"], [4.5, -2.85, 0.9, 0.9, "o"], [-3.95, -3.1, 0.6, 0.6, "o"], [0, 2.6, 9.6, 1.24, 0, 0.6],
];
const ON_STAGE: Blob[] = [[0, -0.05, 3.6, 1.7]];

export function Pilah({ station }: { station: number }) {
  return (
    <group>
      <Island ground={C.green} rock={C.cream} shape={SHAPE} decor={ground} />
      <Contact blobs={GROUND} size={[10.6, 7.8]} position-y={0.034} />
      <Pop station={station} delay={0.05} position={ARCADE} rotation-y={ARCADE_TURN} scale={0.93}>
        <Contact blobs={ON_STAGE} size={[4.4, 2.9]} position-y={0.02} />
        <Arcade station={station} />
      </Pop>
      {sorting.bins.map((b, i) => <Pop key={b.id} station={station} delay={0.25 + i * 0.1}><Bin id={b.id} station={station} /></Pop>)}
      <Pop station={station} delay={0.5}>
        <Clay geometry={podium()} position={PODIUM} />
        <Item station={station} />
      </Pop>
      <Pop station={station} delay={0.6}><Clay geometry={extras()} /></Pop>
    </group>
  );
}
