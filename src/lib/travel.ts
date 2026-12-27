/**
 * Posisi perjalanan, dibagi antara HTML dan canvas tanpa render ulang React.
 * Satuannya nomor stasiun: 0 = Pembuka, 1.5 = di tengah stasiun 2 dan 3.
 */
import { LAST_STATION, stations } from "@/data/portfolio";

const FOLLOW = 5.5;

type Travel = {
  readonly target: number;
  readonly current: number;
  /** Stasiun per detik. */
  readonly velocity: number;
  readonly reduced: boolean;
};

const state = { target: 0, current: 0, velocity: 0, reduced: false };
export const travel: Travel = state;

export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function setTravelTarget(p: number) {
  state.target = clamp(p, 0, LAST_STATION);
}

export function jumpTravel(p: number) {
  setTravelTarget(p);
  state.current = state.target;
  state.velocity = 0;
}

export function setReducedMotion(reduced: boolean) {
  state.reduced = reduced;
}

/** Maju satu frame. Mengembalikan false kalau sudah berhenti. */
export function stepTravel(dt: number): boolean {
  if (state.reduced || dt <= 0) {
    state.current = state.target;
    state.velocity = 0;
    return false;
  }
  const before = state.current;
  state.current += (state.target - before) * (1 - Math.exp(-FOLLOW * dt));
  if (Math.abs(state.target - state.current) < 0.0004) {
    state.current = state.target;
    state.velocity = 0;
    return false;
  }
  state.velocity = (state.current - before) / dt;
  return true;
}

/**
 * Batas terang dan gelap. Letaknya sama dengan tepi panel yang sedang digeser, jadi ikut
 * posisi scroll asli, bukan posisi kamera yang dihaluskan. `cut` 1 = tepi kanan layar.
 */
export function boundary() {
  const i = Math.min(Math.floor(state.target), LAST_STATION);
  const next = Math.min(i + 1, LAST_STATION);
  return { cut: 1 - (state.target - i), left: stations[i].tone, right: stations[next].tone };
}
