import { type Kit, roundRect } from "./kit";

/** Panggung rendah bersudut bulat dengan garis cahaya di kelilingnya. Permukaan atasnya di y = 0. */
export function platform(k: Kit, w: number, d: number, x = 0, z = 0) {
  const rot: [number, number, number] = [-Math.PI / 2, 0, 0];
  k.extrude(roundRect(w, d, 0.9), 0.2, 0.06, "stage", { at: [x, -0.1, z], rot }, 12);
  k.extrude(roundRect(w - 0.06, d - 0.06, 0.88), 0.03, 0.004, "ledOrange", { at: [x, -0.225, z], rot }, 12);
  k.extrude(roundRect(w - 0.3, d - 0.3, 0.8), 0.14, 0.04, "shell2", { at: [x, -0.31, z], rot }, 12);
}
