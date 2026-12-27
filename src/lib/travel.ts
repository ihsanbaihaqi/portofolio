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

const channels = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function backgroundAt(p: number): string {
  const i = Math.min(Math.floor(p), LAST_STATION - 1);
  const t = smoothstep(0.2, 0.8, p - i);
  const a = channels(stations[i].theme.bg);
  const b = channels(stations[i + 1].theme.bg);
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(" ")})`;
}
