import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import {
  Euler, type Group, InstancedBufferAttribute, type InstancedMesh, MathUtils, Matrix4, type Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Quaternion, Shape, Vector3,
} from "three";
import { LAST_STATION } from "@/data/portfolio";
import { clamp, smoothstep, travel } from "@/lib/travel";
import { type Blob, clayMaterial, Contact } from "./shared/clay";
import { C, frameShape, type Kit, LOW, model, roundRect, type V3, withHoles } from "./shared/kit";
import { busX, RAIL_TOP, SPACING, trackPoint } from "./railPath";
import { GAUGE } from "./Track";

/*
 * Dua gerbong kembar yang saling membelakangi, disambung bellow. Tiap gerbong mengikuti rel
 * sendiri-sendiri, jadi badannya menekuk saat naik turun. Koordinat gerbong: hidung ke +x,
 * y = 0 di permukaan rel.
 */
const SCALE = 0.92;
const AXLE = 0.5;
const WHEEL_R = 0.19;
const CAR = 1;
const REAR = -0.88;
const NOSE = 1.02;
const HALF = 0.46;

/* ---------- Bentuk badan ---------- */

const N1: [number, number] = [0.84, HALF];
const N2: [number, number] = [NOSE, HALF * 0.8];
/** Denah gerbong dilihat dari atas: belakang persegi, hidung membulat. */
function plan(inset = 0) {
  const h = HALF - inset;
  const nose = NOSE - inset;
  const s = new Shape();
  const r = 0.05;
  s.moveTo(REAR + r, -h);
  s.lineTo(0.55, -h);
  s.bezierCurveTo(N1[0] - inset, -h, nose, -N2[1] + inset, nose, 0);
  s.bezierCurveTo(nose, N2[1] - inset, N1[0] - inset, h, 0.55, h);
  s.lineTo(REAR + r, h);
  s.quadraticCurveTo(REAR, h, REAR, h - r);
  s.lineTo(REAR, -h + r);
  s.quadraticCurveTo(REAR, -h, REAR + r, -h);
  return s;
}
/** Posisi x permukaan hidung pada jarak samping z. */
function noseX(z: number) {
  let lo = 0;
  let hi = 1;
  const at = (t: number, a: number, b: number, c: number, d: number) =>
    (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (at(m, HALF, N1[1], N2[1], 0) > Math.abs(z)) lo = m;
    else hi = m;
  }
  return at(lo, 0.55, N1[0], N2[0], NOSE);
}
/** Kaca depan landai: makin ke atas makin mundur. */
const rake = (v: Vector3) => {
  v.x -= 0.5 * Math.max(0, v.y - 0.72) * smoothstep(0.3, 1, v.x);
};

const SILL = 0.72;
const HEAD = 1.1;
const WINDOWS = [-0.66, -0.32, 0.42];
const DOOR = 0.05;
const layer = (k: Kit, y0: number, y1: number, bevel: number, inset: number, color: string) =>
  k.extrude(plan(inset), y1 - y0, bevel, color, { at: [0, (y0 + y1) / 2, 0], rot: [-Math.PI / 2, 0, 0] }, 5);

const body = model((k) => {
  k.deform(rake, () => {
    layer(k, 0.25, 0.42, 0.03, 0.02, C.maroon);
    layer(k, 0.38, SILL + 0.01, 0.025, 0, C.sun);
    layer(k, 0.6, 0.645, 0.012, -0.014, C.cream);
    layer(k, 0.41, 0.435, 0.01, -0.01, C.navy);
    // Atap: talang kuning, lalu kubah krem.
    layer(k, HEAD - 0.02, HEAD + 0.09, 0.03, -0.012, C.sun);
    layer(k, HEAD + 0.05, HEAD + 0.22, LOW ? 0.07 : 0.085, 0.03, C.cream);

    for (const s of [-1, 1]) {
      // Dinding samping dengan lubang jendela sungguhan.
      const wall = withHoles(roundRect(1.5, HEAD - SILL + 0.04, 0.02, -0.13, (HEAD + SILL) / 2), [
        ...WINDOWS.map((x): [number, number, number, number, number] => [0.25, 0.29, 0.05, x, 0.91]),
        [0.32, 0.36, 0.02, DOOR, 0.91],
      ]);
      k.extrude(wall, 0.05, 0.006, C.sun, { at: [0, 0, s * (HALF - 0.026)] }, 2);
      for (const x of WINDOWS) {
        k.extrude(frameShape(0.29, 0.33, 0.065, 0.026), 0.035, 0.008, C.navy, { at: [x, 0.91, s * HALF] }, 2);
        // Kisi jendela geser.
        k.box([0.24, 0.016, 0.02], 0.006, C.navy, [x, 0.98, s * (HALF - 0.012)], undefined, 0);
      }

      // Pintu lipat dua daun.
      const door = withHoles(roundRect(0.36, 0.78, 0.04, 0, 0), [[0.105, 0.34, 0.035, -0.08, 0.16], [0.105, 0.34, 0.035, 0.08, 0.16]]);
      k.extrude(door, 0.04, 0.008, C.cream, { at: [DOOR, 0.73, s * (HALF + 0.004)] }, 2);
      k.extrude(frameShape(0.42, 0.84, 0.06, 0.028), 0.05, 0.01, C.navy, { at: [DOOR, 0.73, s * (HALF + 0.004)] }, 2);
      k.box([0.014, 0.74, 0.05], 0.005, C.navy, [DOOR, 0.73, s * (HALF + 0.006)], undefined, 0);
      for (const dx of [-0.035, 0.035]) k.box([0.016, 0.2, 0.02], 0.007, C.orange, [DOOR + dx, 0.64, s * (HALF + 0.035)], undefined, 0);
      k.box([0.46, 0.035, 0.14], 0.015, C.navy, [DOOR, 0.26, s * (HALF + 0.02)], undefined, 1);

      // Garis sambungan panel dan baut kecil.
      for (const x of [-0.5, -0.16, 0.27]) k.box([0.01, 0.15, 0.01], 0.004, C.orange, [x, 0.515, s * (HALF + 0.001)], undefined, 0);
      // Kaca spion.
      k.tube([[0.63, 1.06, s * 0.44], [0.72, 1.08, s * 0.53], [0.74, 1.03, s * 0.55]], 0.011, C.navy, {}, 8);
      k.box([0.03, 0.14, 0.07], 0.014, C.navy, [0.74, 0.96, s * 0.55], undefined, 1);
      // Tiang kaca depan di sudut.
      k.box([0.045, HEAD - SILL + 0.04, 0.05], 0.015, C.sun, [0.6, 0.91, s * (HALF - 0.02)], undefined, 0);
      // Wiper.
      const z0 = s * 0.06;
      const z1 = s * 0.25;
      k.tube([[noseX(z0) - 0.01, 0.735, z0], [noseX(s * 0.15) - 0.015, 0.8, s * 0.15], [noseX(z1) - 0.02, 0.87, z1]], 0.01, C.navy, {}, 6);
      k.tube([[noseX(s * 0.12) - 0.018, 0.83, s * 0.12], [noseX(z1) - 0.02, 0.87, z1], [noseX(s * 0.36) - 0.02, 0.91, s * 0.36]], 0.015, C.navy, {}, 6);
      k.ball(0.026, C.navy, [noseX(z0) + 0.015, 0.735, z0]);
      // Rumah lampu.
      k.puck(0.1, 0.05, C.cream, [noseX(0.25) - 0.035, 0.53, s * 0.25], [0, s * -0.42, -Math.PI / 2], LOW ? 10 : 16);
    }
    // Tiang tengah kaca depan, papan rute, dan garis panel hidung.
    k.box([0.03, HEAD - SILL + 0.02, 0.03], 0.01, C.navy, [NOSE - 0.02, 0.91, 0], undefined, 0);
    k.box([0.05, 0.1, 0.46], 0.02, C.navy, [NOSE + 0.012, HEAD + 0.035, 0], undefined, 2);
  });

  // Dinding belakang dengan lubang lorong.
  k.extrude(withHoles(roundRect(0.86, 0.46, 0.04), [[0.36, 0.34, 0.04, 0, -0.04]]), 0.05, 0.01, C.sun, { at: [REAR + 0.025, 0.91, 0], rot: [0, Math.PI / 2, 0] }, 2);

  // Atap: AC, ventilasi, knalpot, dan rusuk.
  k.box([0.56, 0.1, 0.44], 0.04, C.lilac, [-0.38, HEAD + 0.25, 0]);
  for (const x of [-0.52, -0.38, -0.24]) k.box([0.06, 0.02, 0.32], 0.01, C.navy, [x, HEAD + 0.3, 0], undefined, 0);
  k.puck(0.09, 0.07, C.orange, [0.2, HEAD + 0.2, 0], undefined, 14);
  k.puck(0.045, 0.14, C.navy, [-0.76, HEAD + 0.18, 0.2], undefined, 10);
  for (const x of [0.02, 0.38]) k.box([0.03, 0.03, 0.72], 0.012, C.lilac, [x, HEAD + 0.215, 0], undefined, 0);

  // Bemper dan alat perangkai.
  k.box([0.12, 0.1, 0.74], 0.04, C.navy, [0.9, 0.3, 0]);
  k.box([0.2, 0.07, 0.12], 0.025, C.navy, [1.02, 0.27, 0]);
  k.puck(0.055, 0.1, C.orange, [1.1, 0.22, 0], undefined, 12);

  // Rangka bawah: balok, kotak gandar, pegas, tangki.
  for (const s of [-1, 1]) {
    k.box([1.5, 0.06, 0.05], 0.02, C.navy, [0, 0.21, s * 0.22], undefined, 0);
    for (const x of [-AXLE, AXLE]) {
      // Pegas dan lengan di kedua sisi roda, bukan di depannya, supaya jari-jari terlihat berputar.
      for (const dx of [-0.245, 0.245]) {
        k.puck(0.032, 0.13, C.orange, [x + dx, 0.12, s * 0.39], undefined, 6);
        k.box([0.09, 0.035, 0.1], 0.012, C.navy, [x + dx, 0.115, s * 0.39], undefined, 0);
      }
    }
  }
  k.box([0.46, 0.16, 0.7], 0.06, C.maroon, [0, 0.17, 0]);
  for (const x of [-0.13, 0.13]) k.box([0.04, 0.17, 0.72], 0.015, C.navy, [x, 0.17, 0], undefined, 0);
});

/** Bentuk sederhana yang hanya dipakai untuk bayangan, supaya badan detail tidak digambar dua kali. */
const shadowBody = model((k) => {
  k.box([1.86, 1.02, 0.92], 0.12, C.navy, [0.06, 0.78, 0]);
  for (const x of [-AXLE, AXLE]) k.puck(WHEEL_R, 0.76, C.navy, [x, WHEEL_R, -0.38], [Math.PI / 2, 0, 0], 12);
});

const interior = model((k) => {
  k.box([1.4, 0.03, 0.8], 0.01, C.maroon, [-0.15, SILL + 0.005, 0], undefined, 1);
  const seat = (x: number, z: number, color: string) => {
    k.box([0.17, 0.07, 0.28], 0.03, color, [x, SILL + 0.05, z], undefined, 1);
    k.box([0.06, 0.25, 0.28], 0.03, color, [x - 0.09, SILL + 0.14, z], [0, 0, 0.12], 2);
    k.box([0.05, 0.08, 0.17], 0.025, C.cream, [x - 0.105, SILL + 0.265, z], [0, 0, 0.12], 1);
  };
  for (const s of [-1, 1]) {
    seat(-0.62, s * 0.24, C.blue);
    seat(-0.28, s * 0.24, C.blue);
    seat(0.42, s * 0.24, C.orange);
    for (const x of [-0.14, 0.25]) k.box([0.022, 0.4, 0.022], 0.01, C.sun, [x, 0.92, s * 0.2], undefined, 0);
  }
  // Meja masinis.
  k.box([0.14, 0.09, 0.62], 0.03, C.lilac, [0.76, SILL + 0.05, 0], undefined, 1);
  k.box([1.3, 0.02, 0.3], 0.008, C.white, [-0.15, HEAD - 0.02, 0], undefined, 1);
});

const glassPane = model((k) => {
  k.deform(rake, () => {
    k.extrude(plan(0.04), HEAD - SILL + 0.04, 0, C.white, { at: [0, (HEAD + SILL) / 2, 0], rot: [-Math.PI / 2, 0, 0] });
  });
});

const lamps = model((k) => {
  k.deform(rake, () => {
    for (const s of [-1, 1]) k.ball([0.035, 0.068, 0.068], C.cream, [noseX(0.25) + 0.012, 0.53, s * 0.25]);
    k.box([0.02, 0.055, 0.36], 0.008, C.sun, [NOSE + 0.034, HEAD + 0.035, 0], undefined, 1);
  });
});

const axle = model((k) => {
  k.puck(0.035, GAUGE * 2, C.navy, [0, 0, -GAUGE], [Math.PI / 2, 0, 0], 8);
  for (const s of [-1, 1]) {
    k.group({ at: [0, 0, s * GAUGE], rot: [s * Math.PI / 2, 0, 0] }, () => {
      // Flens di sisi dalam, tapak di sisi luar, pelek cekung.
      k.lathe([[0, -0.05], [0.21, -0.05], [0.22, -0.035], [0.21, -0.02], [WHEEL_R, -0.015], [WHEEL_R, 0.045], [0.175, 0.055], [0.15, 0.05], [0.14, 0.03], [0, 0.03]], C.navy, undefined, undefined, LOW ? 12 : 18);
      k.puck(0.045, 0.035, C.cream, [0, 0.03, 0], undefined, 10);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        k.box([0.1, 0.024, 0.034], 0.008, C.lilac, [Math.cos(a) * 0.09, 0.036, Math.sin(a) * 0.09], [0, -a, 0], 1);
      }
    });
  }
});

/** Sambungan akordeon di antara dua gerbong. */
const bellows = model((k) => {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const big = i % 2 === 0;
    k.extrude(roundRect(big ? 0.82 : 0.72, big ? 0.82 : 0.72, 0.1), 0.055, 0.02, big ? C.night : C.navy, {
      at: [(i - (n - 1) / 2) * 0.052, 0.78, 0], rot: [0, Math.PI / 2, 0],
    });
  }
  k.box([0.5, 0.06, 0.16], 0.02, C.navy, [0, 0.27, 0], undefined, 1);
});

/* ---------- Material dan suasana ---------- */

const glass = new MeshStandardMaterial({ color: C.lilac, roughness: 0.12, transparent: true, opacity: 0.32, depthWrite: false, emissive: C.sun, emissiveIntensity: 0 });
const inside = new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: "#FFB02E", emissiveIntensity: 0 });
const shadowOnly = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const lamp = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: C.sun, emissiveIntensity: 0 });

/** Seberapa gelap suasana di tiap stasiun, untuk menyalakan lampu. */
const DARKNESS = [0, 0, 0, 1, 0, 0, 1];
function darkness(p: number) {
  const i = Math.min(Math.floor(p), DARKNESS.length - 2);
  return MathUtils.lerp(DARKNESS[i], DARKNESS[i + 1], p - i);
}
function setLights(d: number) {
  glass.emissiveIntensity = d * 0.95;
  glass.opacity = 0.32 + d * 0.3;
  inside.emissiveIntensity = d * 0.6;
  lamp.emissiveIntensity = 0.12 + d * 2.4;
}

/* ---------- Gerak ---------- */

/** Matriks kedua gerbong, dipakai bersama oleh badan, interior, lampu, dan kaca. */
const cars = new InstancedBufferAttribute(new Float32Array(32), 16);
/** Lewat ref, karena sebagai prop fiber akan menyalin isinya, bukan memakai atribut yang sama. */
const shareCars = (mesh: InstancedMesh | null) => {
  if (mesh) mesh.instanceMatrix = cars;
};
const back = new Vector3();
const front = new Vector3();
const place = new Matrix4();
const local = new Matrix4();
const quat = new Quaternion();
const euler = new Euler();
const one = new Vector3(SCALE, SCALE, SCALE);

/** Matriks dunia gerbong yang pusatnya di x, mengikuti rel di kedua gandarnya. */
function onTrack(x: number, out: Matrix4) {
  trackPoint(x - AXLE * SCALE, back);
  trackPoint(x + AXLE * SCALE, front);
  const mid = back.clone().add(front).multiplyScalar(0.5);
  mid.y += RAIL_TOP;
  front.sub(back);
  euler.set(0, Math.atan2(-front.z, front.x), Math.atan2(front.y, Math.hypot(front.x, front.z)), "YZX");
  return out.compose(mid, quat.setFromEuler(euler), one);
}

const BLOBS: Blob[] = [[0, 0, 3.55, 0.72, 0, 1.15]];
const CONTACT: [number, number] = [4.6, 1.7];

export function Railbus() {
  const axles = useRef<InstancedMesh>(null);
  const joint = useRef<Mesh>(null);
  const ground = useRef<Group>(null);
  const beam = useRef<Mesh>(null);
  const lean = useRef({ pitch: 0, roll: 0 });

  useFrame((_, dt) => {
    const wheels = axles.current;
    if (!wheels || !joint.current || !ground.current || !beam.current) return;
    const x = busX(travel.current);
    const speed = travel.velocity * SPACING;
    const l = lean.current;
    const ease = 1 - Math.exp(-6 * dt);
    l.pitch += (clamp(speed * 0.0025, -0.045, 0.045) - l.pitch) * ease;
    l.roll += (clamp(speed * 0.004, -0.07, 0.07) - l.roll) * ease;
    const shake = Math.sin(x * 5) * clamp(Math.abs(speed) * 0.0012, 0, 0.014);

    const spin = -(x / (WHEEL_R * SCALE)) % (Math.PI * 2);
    [-1, 1].forEach((side, i) => {
      onTrack(x + side * CAR * SCALE, place);
      [-AXLE, AXLE].forEach((ax, j) => {
        local.makeRotationZ(spin).setPosition(ax, WHEEL_R, 0);
        wheels.setMatrixAt(i * 2 + j, local.premultiply(place));
      });
      euler.set(l.roll, 0, l.pitch, "XYZ");
      local.makeRotationFromEuler(euler).setPosition(0, shake, 0);
      place.multiply(local);
      if (side < 0) place.multiply(local.makeRotationY(Math.PI));
      place.toArray(cars.array, i * 16);
    });
    cars.needsUpdate = true;
    wheels.instanceMatrix.needsUpdate = true;

    onTrack(x, place);
    joint.current.matrix.copy(place);
    ground.current.matrix.copy(place);
    const dark = smoothstep(0.35, 1, darkness(travel.current));
    // Padam menjelang stasiun terakhir, karena ada penahan rel tepat di depannya.
    const shine = dark * (1 - smoothstep(LAST_STATION - 0.4, LAST_STATION - 0.05, travel.current));
    beam.current.visible = shine > 0;
    beam.current.scale.setScalar(0.6 + shine * 0.4);
    setLights(dark);
  });

  const shared = { frustumCulled: false, ref: shareCars };
  return (
    <group>
      <instancedMesh args={[body(), clayMaterial, 2]} {...shared} receiveShadow />
      {!LOW && <instancedMesh args={[shadowBody(), shadowOnly, 2]} {...shared} castShadow />}
      <instancedMesh args={[interior(), inside, 2]} {...shared} />
      <instancedMesh args={[lamps(), lamp, 2]} {...shared} />
      <instancedMesh args={[glassPane(), glass, 2]} {...shared} renderOrder={3} />
      <instancedMesh ref={axles} args={[axle(), clayMaterial, 4]} frustumCulled={false} />
      <mesh ref={joint} geometry={bellows()} material={clayMaterial} matrixAutoUpdate={false} castShadow receiveShadow />
      <group ref={ground} matrixAutoUpdate={false}>
        <Contact blobs={BLOBS} size={CONTACT} position={[0, -0.115, 0]} />
        <Beam ref={beam} position={[2.86, -0.1, 0]} />
      </group>
    </group>
  );
}

/** Genangan cahaya lampu depan di atas rel, hanya di panel gelap. */
function Beam({ ref, position }: { ref: React.Ref<Mesh>; position: V3 }) {
  return (
    <mesh ref={ref} position={position} rotation-x={-Math.PI / 2} renderOrder={2} visible={false}>
      <planeGeometry args={[1.95, 1.4]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
        fragmentShader="varying vec2 vUv; void main(){ float w = 0.18 + vUv.x * 0.32; float side = 1.0 - smoothstep(w * 0.3, w, abs(vUv.y - 0.5)); float a = side * smoothstep(1.0, 0.1, vUv.x) * smoothstep(0.0, 0.06, vUv.x); gl_FragColor = vec4(1.0, 0.8, 0.42, a * 0.9); }"
      />
    </mesh>
  );
}
