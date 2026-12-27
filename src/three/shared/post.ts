import { C, model } from "./kit";

/** Papan nama stasiun, dipakai di Pembuka dan Kontak. */
export const stationPost = model((k) => {
  for (const x of [-0.42, 0.42]) {
    k.puck(0.055, 1.05, C.navy, [x, 0, 0], undefined, 12);
    k.ball(0.08, C.sun, [x, 1.08, 0]);
  }
  k.box([1.24, 0.46, 0.12], 0.06, C.navy, [0, 0.82, 0.02]);
});
