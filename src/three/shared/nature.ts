import { C, type Kit, LOW } from "./kit";

/** Pohon cemara clay bertingkat, digabung ke geometri diorama. */
export function tree(k: Kit, x: number, z: number, s: number, color: string = C.leaf) {
  const seg = LOW ? 10 : 18;
  k.group({ at: [x, 0, z], s, rot: [0, x * 2, 0] }, () => {
    k.lathe([[0, 0], [0.17, 0], [0.11, 0.12], [0.08, 0.6], [0, 0.6]], C.maroon, undefined, undefined, 10);
    k.lathe([[0, 0.4], [0.4, 0.42], [0.53, 0.52], [0.51, 0.66], [0.3, 0.96], [0, 1]], color, undefined, undefined, seg);
    k.lathe([[0, 0.8], [0.32, 0.82], [0.42, 0.92], [0.39, 1.04], [0.22, 1.3], [0, 1.34]], color, undefined, [0.05, 0, 0.04], seg);
    k.lathe([[0, 1.14], [0.2, 1.16], [0.28, 1.25], [0.25, 1.36], [0.1, 1.62], [0, 1.66]], color, undefined, undefined, seg);
  });
}

export function tuft(k: Kit, x: number, z: number, color: string, s = 1) {
  for (const [dx, tilt, h] of [[-0.06, 0.4, 0.13], [0, 0, 0.19], [0.06, -0.4, 0.14]]) {
    k.ball([0.035 * s, h * s, 0.035 * s], color, [x + dx * s, h * 0.7 * s, z], [0, 0, tilt]);
  }
}

export function stone(k: Kit, x: number, z: number, s: number, color: string = C.cream) {
  k.ball([0.24 * s, 0.13 * s, 0.18 * s], color, [x, 0.05 * s, z], [0.1, x * 3, 0.08]);
}

export function flower(k: Kit, x: number, z: number, color: string) {
  k.puck(0.018, 0.22, C.green, [x, 0, z], undefined, 6);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    k.ball([0.045, 0.028, 0.045], color, [x + Math.cos(a) * 0.055, 0.23, z + Math.sin(a) * 0.055]);
  }
  k.ball([0.035, 0.035, 0.035], C.sun, [x, 0.245, z]);
}
