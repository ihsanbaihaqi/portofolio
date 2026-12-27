import { solid } from "../shared/kit";
import { LOW } from "../shared/device";
import { Pop } from "../shared/Pop";
import { Solid } from "../shared/surface";

const N = LOW ? 32 : 72;

/** Landasan bundar tempat robot melayang. Permukaan atasnya di y = 0. */
const pad = solid((k) => {
  k.lathe([[0, -0.36], [2.35, -0.36], [2.46, -0.3], [2.46, -0.2], [2.4, -0.16], [0, -0.16]], "shell2", undefined, undefined, N);
  k.lathe([[2.2, -0.17], [2.32, -0.17], [2.32, -0.12], [2.2, -0.12]], "ledOrange", undefined, undefined, N);
  k.lathe([[0, -0.14], [2.16, -0.14], [2.24, -0.1], [2.24, -0.05], [2.16, 0], [0, 0]], "shell", undefined, undefined, N);
  k.ring(1.62, 0.014, "copper", { at: [0, 0.002, 0], rot: [Math.PI / 2, 0, 0] });
  // Tanda ukur di keliling landasan.
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const big = i % 6 === 0;
    k.box([big ? 0.3 : 0.16, 0.012, big ? 0.05 : 0.026], 0.004, big ? "copper" : "shell3", [Math.cos(a) * 1.92, 0.003, Math.sin(a) * 1.92], [0, -a, 0], 0);
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    k.box([0.05, 0.05, 0.34], 0.015, "copper", [Math.cos(a) * 2.45, -0.25, Math.sin(a) * 2.45], [0, -a, 0], 1);
  }
});

/** Pembuka: robot besar di atas landasan, dengan pita data melingkari badannya. */
export function Pembuka({ station }: { station: number }) {
  return <Pop station={station} position={[0.1, 0, 0]}><Solid geometry={pad()} castShadow={false} /></Pop>;
}
