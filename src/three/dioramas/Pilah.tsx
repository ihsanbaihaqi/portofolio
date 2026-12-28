import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { BufferGeometry, Group } from "three";
import { type BinId, sorting, stations } from "@/data/portfolio";
import { choose, getGame, JUMP_MS, useGame } from "@/lib/game";
import { clamp, smoothstep, travel } from "@/lib/travel";
import { TRASH_HOME } from "../robot/poses";
import { frameShape, type Kit, leafShape, roundPoly, solid, type V3 } from "../shared/kit";
import { platform } from "../shared/platform";
import { Pop } from "../shared/Pop";
import { SCREEN as COLORS, useScreenTexture } from "../shared/screen";
import { SignFace } from "../shared/Sign";
import { Solid } from "../shared/surface";
import { TRASH } from "../shared/trash";

/* Mesin arcade di kanan belakang, tiga tempat sampah pintar berjajar di depan, robot membawa sampahnya. */
const FLAT: V3 = [-Math.PI / 2, 0, 0];

/* ---------- Mesin arcade ---------- */

const ARCADE: V3 = [2.75, 0, -1.2];
const ARCADE_TURN = -0.3;
/** Kemiringan bidang layar. */
const TILT = -0.14;
const SCREEN: V3 = [0, 2.96, 0.36];

const profile = (grow = 0) =>
  roundPoly([[-0.85 - grow, 0], [0.72 + grow, 0], [0.72 + grow, 1.32], [1.16 + grow, 1.5], [1.16 + grow, 1.78], [0.5, 2.08], [0.24, 3.84], [0.52 + grow, 4.04], [0.52 + grow, 4.76 + grow], [-0.85 - grow, 4.72 + grow]], 0.18);

const cabinet = solid((k) => {
  const side = { rot: [0, -Math.PI / 2, 0] as V3 };
  for (const x of [-1.74, 1.74]) {
    k.extrude(profile(), 0.24, 0.07, "shell", { ...side, at: [x, 0, 0] }, 5);
    k.extrude(profile(0.035), 0.05, 0.015, "copper", { ...side, at: [x, 0, 0] }, 5);
  }
  // Garis cahaya di sisi luar kiri, yang terlihat dari kamera.
  k.box([0.02, 1.5, 0.05], 0.008, "ledOrange", [-1.87, 3, -0.3], [0.15, 0, 0], 1);
  k.box([0.02, 0.9, 0.05], 0.008, "ledIce", [-1.87, 0.85, 0.1], undefined, 1);
  // Badan, pintu koin, dan kisi.
  k.box([3.3, 1.5, 1.42], 0.05, "shell2", [0, 0.78, -0.08]);
  k.box([3.3, 2.7, 0.9], 0.05, "dark", [0, 3.2, -0.36]);
  k.box([3.3, 0.74, 0.9], 0.05, "shell2", [0, 4.39, -0.1]);
  k.box([1.3, 0.86, 0.06], 0.05, "dark", [0, 0.76, 0.64]);
  for (const x of [-0.3, 0.3]) {
    k.box([0.34, 0.46, 0.06], 0.04, "shell3", [x, 0.82, 0.68]);
    k.box([0.05, 0.22, 0.04], 0.012, "ledOrange", [x, 0.86, 0.71], undefined, 1);
  }
  k.puck(0.06, 0.05, "copper", [0, 0.46, 0.66], [Math.PI / 2, 0, 0], 16);
  k.box([3.24, 0.05, 0.03], 0.01, "ledOrange", [0, 0.1, 0.64], undefined, 1);
  // Meja kendali.
  k.group({ at: [0, 1.8, 0.82], rot: [0.41, 0, 0] }, () => {
    k.box([3.26, 0.16, 0.9], 0.06, "shell", undefined, undefined, 3);
    k.box([3.0, 0.02, 0.68], 0.008, "dark", [0, 0.085, 0], undefined, 1);
    k.lathe([[0, 0], [0.26, 0], [0.26, 0.05], [0.14, 0.1], [0.07, 0.17], [0, 0.17]], "rubber", [-0.92, 0.09, 0], undefined, 28);
    k.puck(0.05, 0.34, "steel", [-0.92, 0.15, 0], [0.12, 0, 0.16], 12);
    k.ball(0.19, "copper", [-0.98, 0.6, 0.05]);
    for (const [x, z, mat] of [[0.12, 0.1, "ledIce"], [0.6, -0.06, "ledOrange"], [1.08, 0.1, "ledIce"]] as const) {
      k.puck(0.215, 0.05, "shell2", [x, 0.09, z], undefined, 28);
      k.puck(0.185, 0.03, mat, [x, 0.125, z], undefined, 28);
      k.lathe([[0, 0], [0.15, 0], [0.15, 0.07], [0.12, 0.11], [0, 0.125]], "white", [x, 0.14, z], undefined, 26);
    }
    for (const x of [-0.42, -0.2]) k.puck(0.06, 0.05, "steel", [x, 0.09, -0.24], undefined, 14);
  });
  // Bingkai layar 16:9 dengan garis cahaya.
  k.group({ at: SCREEN, rot: [TILT, 0, 0] }, () => {
    k.extrude(frameShape(3.28, 1.9, 0.12, 0.15), 0.16, 0.05, "shell2", { at: [0, 0, 0.02] }, 8);
    k.extrude(frameShape(3.0, 1.74, 0.07, 0.028), 0.03, 0.006, "ledOrange", { at: [0, 0, 0.09] }, 6);
  });
  // Pengeras suara di bawah papan nama.
  k.group({ at: [0, 3.96, 0.36], rot: [0.95, 0, 0] }, () => {
    k.box([3.26, 0.06, 0.34], 0.02, "dark");
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box([0.06, 0.04, 0.2], 0.018, "shell3", [s * 0.95 + (i - 2.5) * 0.13, 0.035, 0], undefined, 1);
  });
  // Papan nama.
  k.box([3.1, 0.6, 0.05], 0.03, "glass", [0, 4.39, 0.37]);
  k.extrude(frameShape(3.24, 0.72, 0.1, 0.07), 0.08, 0.015, "copper", { at: [0, 4.39, 0.4] }, 6);
  k.box([3.72, 0.1, 1.4], 0.04, "shell", [0, 4.82, -0.16], undefined, 3);
  k.box([3.4, 0.04, 0.04], 0.015, "ledOrange", [0, 4.88, 0.46], undefined, 1);
});

function Arcade({ station }: { station: number }) {
  const { images, tone } = stations[station];
  const texture = useScreenTexture(images[0], ...COLORS[tone]);
  return (
    <group>
      <Solid geometry={cabinet()} />
      <group position={SCREEN} rotation-x={TILT}>
        <mesh position-z={0.07}>
          <planeGeometry args={[2.96, 1.665]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
      <SignFace text={images[0].name} size={[2.9, 0.5]} position={[0, 4.39, 0.4]} bg="#04060A" fg="#FF7A45" />
    </group>
  );
}

/* ---------- Tempat sampah pintar ---------- */

type BinLook = { x: number; body: () => BufferGeometry; lid: () => BufferGeometry; hinge: V3; labelAt: V3 };
const BIN_Z = 1.35;
/** Tinggi mulut tempat sampah. */
const MOUTH = 1.5;

const LABEL: [number, number] = [1.24, 0.36];
const plate = (k: Kit, z: number) => k.box([LABEL[0] + 0.1, LABEL[1] + 0.1, 0.08], 0.05, "white", [0, 1.0, z - 0.045]);
/** Mata sensor di tutup: kaca hitam dengan cincin LED. */
const sensor = (k: Kit, at: V3, led: string) =>
  k.group({ at, rot: [Math.PI / 2, 0, 0] }, () => {
    k.puck(0.15, 0.06, "dark", undefined, undefined, 26);
    k.lathe([[0.09, 0.06], [0.12, 0.06], [0.12, 0.08], [0.09, 0.08]], led, undefined, undefined, 26);
    k.lathe([[0.085, 0.06], [0.05, 0.09], [0, 0.1]], "glass", undefined, undefined, 20);
  });
const hex = (r: number) => roundPoly(Array.from({ length: 6 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 3) * r, Math.sin((i * Math.PI) / 3) * r]), 0.1);

const BINS: Record<BinId, BinLook> = {
  // Bulat seperti pot, tutupnya kubah dengan dua daun.
  organik: {
    x: -3.5,
    hinge: [0, 1.42, -0.6],
    labelAt: [0, 1.0, 0.735],
    body: solid((k) => {
      k.lathe([[0, 0.02], [0.5, 0], [0.55, 0.05], [0.6, 0.3], [0.66, 0.8], [0.69, 1.28], [0.75, 1.3], [0.76, 1.38], [0.72, 1.42], [0.63, 1.4], [0.6, 0.9], [0, 0.9]], "shell", undefined, undefined, 48);
      k.lathe([[0.615, 0.27], [0.632, 0.28], [0.638, 0.33], [0.62, 0.34]], "ledLeaf", undefined, undefined, 48);
      plate(k, 0.73);
      k.extrude(leafShape(0.21), 0.06, 0.02, "leaf", { at: [0, 0.56, 0.65], rot: [-0.1, 0, -0.5] }, 8);
    }),
    lid: solid((k) => {
      k.group({ at: [0, 0, 0.6] }, () => {
        k.lathe([[0, 0], [0.77, 0], [0.78, 0.05], [0.72, 0.15], [0.5, 0.31], [0.24, 0.39], [0, 0.4]], "leaf", undefined, undefined, 48);
        k.tube([[0, 0.38, 0], [0.02, 0.5, 0], [0, 0.58, 0]], 0.04, "brown", {}, 6);
        for (const s of [-1, 1]) k.extrude(leafShape(0.22), 0.07, 0.025, "leaf", { at: [s * 0.18, 0.66, 0], rot: [0, 0, -s] }, 8);
        sensor(k, [0, 0.13, 0.68], "ledLeaf");
      });
    }),
  },
  // Kotak beroda, tutupnya punya lubang bulat untuk botol.
  anorganik: {
    x: -1.4,
    hinge: [0, 1.4, -0.52],
    labelAt: [0, 1.0, 0.625],
    body: solid((k) => {
      k.box([1.4, 1.26, 1.12], 0.13, "shell", [0, 0.78, 0], undefined, 3);
      k.box([1.42, 0.05, 1.14], 0.02, "ledIce", [0, 0.24, 0], undefined, 1);
      k.box([1.54, 0.16, 1.26], 0.07, "ice", [0, 1.35, 0], undefined, 3);
      k.box([1.2, 0.02, 0.92], 0.01, "glass", [0, 1.435, 0], undefined, 0);
      for (const x of [-0.72, 0.72]) k.puck(0.2, 0.14, "rubber", [x - 0.07, 0.2, -0.36], [0, 0, -Math.PI / 2], 24).puck(0.09, 0.17, "steel", [x - 0.085, 0.2, -0.36], [0, 0, -Math.PI / 2], 14);
      plate(k, 0.62);
      // Lambang botol.
      k.lathe([[0, 0], [0.095, 0], [0.105, 0.03], [0.105, 0.24], [0.05, 0.33], [0.05, 0.38], [0, 0.38]], "ice", [0, 0.31, 0.58], undefined, 18);
      k.puck(0.06, 0.06, "white", [0, 0.67, 0.58], undefined, 14);
    }),
    lid: solid((k) => {
      k.group({ at: [0, 0.1, 0.52], rot: [0.09, 0, 0] }, () => {
        k.box([1.5, 0.18, 1.2], 0.07, "ice", undefined, undefined, 3);
        k.ring(0.32, 0.06, "shell", { at: [0, 0.095, 0], rot: [Math.PI / 2, 0, 0] });
        k.puck(0.3, 0.02, "glass", [0, 0.08, 0], undefined, 30);
        sensor(k, [0, 0.01, 0.6], "ledIce");
      });
    }),
  },
  // Drum segi enam dengan garis bahaya dan pengunci.
  b3: {
    x: 0.7,
    hinge: [0, 1.4, -0.6],
    labelAt: [0, 1.0, 0.695],
    body: solid((k) => {
      k.extrude(hex(0.74), 1.36, 0.06, "shell", { at: [0, 0.7, 0], rot: FLAT }, 5);
      k.extrude(hex(0.83), 0.16, 0.05, "orange", { at: [0, 0.12, 0], rot: FLAT }, 5);
      k.extrude(hex(0.83), 0.14, 0.05, "orange", { at: [0, 1.36, 0], rot: FLAT }, 5);
      k.extrude(hex(0.76), 0.04, 0.01, "ledOrange", { at: [0, 0.27, 0], rot: FLAT }, 5);
      for (let i = 0; i < 4; i++) k.box([0.1, 0.17, 0.03], 0.01, "dark", [-0.3 + i * 0.2, 0.12, 0.72], [0, 0, -0.5], 1);
      k.extrude(hex(0.68), 0.02, 0, "glass", { at: [0, 1.435, 0], rot: FLAT }, 3);
      plate(k, 0.69);
      // Segitiga peringatan.
      k.extrude(roundPoly([[-0.25, -0.16], [0.25, -0.16], [0, 0.27]], 0.06), 0.07, 0.022, "yellow", { at: [0, 0.52, 0.67] }, 6);
      k.box([0.05, 0.15, 0.04], 0.015, "dark", [0, 0.54, 0.71], undefined, 1).ball(0.03, "dark", [0, 0.42, 0.715]);
    }),
    lid: solid((k) => {
      k.group({ at: [0, 0.08, 0.6] }, () => {
        k.extrude(hex(0.8), 0.18, 0.05, "orange", { rot: FLAT }, 5);
        k.extrude(hex(0.5), 0.12, 0.04, "shell2", { at: [0, 0.12, 0], rot: FLAT }, 5);
        k.tube([[-0.24, 0.15, 0], [-0.2, 0.34, 0], [0.2, 0.34, 0], [0.24, 0.15, 0]], 0.045, "steel", {}, 14);
        sensor(k, [0, -0.01, 0.67], "ledOrange");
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
    <group position={[look.x, 0, BIN_Z]} rotation-y={-0.1}>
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
        <Solid geometry={look.body()} />
        <group ref={lid} position={look.hinge}><Solid geometry={look.lid()} castShadow={false} /></group>
        <SignFace text={name} size={LABEL} position={look.labelAt} bg="#F4F6FA" fg="#0B1020" />
      </group>
    </group>
  );
}

/* ---------- Sampah yang harus dipilah ---------- */

/** Tinggi lompatan di atas garis lurus antara telapak tangan robot dan tempat sampah. */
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
    const [x, y, z] = TRASH_HOME;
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
    // Salah: sampai di tutup, lalu memantul kembali ke telapak tangan robot.
    const out = t < 0.4 ? smoothstep(0, 0.4, t) : 1 - smoothstep(0.4, 1, t);
    const hop = t < 0.4 ? Math.sin((t / 0.4) * Math.PI) * 0.9 : Math.sin(((t - 0.4) / 0.6) * Math.PI) * ARC;
    g.position.set(x + (to - x) * out, y + (MOUTH + 0.95 - y) * out + hop, z + (BIN_Z - z) * out);
    g.rotation.z = t < 0.4 ? -out * 1.2 : out * 2.2;
  });
  const geometry = TRASH[game.done ? "bintang" : (item?.id ?? "daun")]();
  return <group ref={ref}><Solid geometry={geometry} scale={0.95} /></group>;
}

const stage = solid((k) => {
  platform(k, 10.9, 5.2, 0.1, 0);
  // Garis di lantai yang menghubungkan mesin dengan ketiga tempat sampah.
  for (const { x } of Object.values(BINS)) k.ring(0.98, 0.018, "copper", { at: [x, 0.004, BIN_Z], rot: [Math.PI / 2, 0, 0] });
});

export function Pilah({ station }: { station: number }) {
  return (
    <group>
      <Pop station={station}><Solid geometry={stage()} castShadow={false} /></Pop>
      <Pop station={station} delay={0.05} position={ARCADE} rotation-y={ARCADE_TURN} scale={1.18}><Arcade station={station} /></Pop>
      {sorting.bins.map((b, i) => <Pop key={b.id} station={station} delay={0.25 + i * 0.1}><Bin id={b.id} station={station} /></Pop>)}
      <Pop station={station} delay={0.5}><Item station={station} /></Pop>
    </group>
  );
}
