/**
 * Keadaan game mini Pilah Yuk!. Disimpan di luar React supaya tombol HTML dan
 * tempat sampah 3D memakai permainan yang sama, dan game tetap jalan tanpa WebGL.
 */
import { useSyncExternalStore } from "react";
import { type BinId, sorting, type Trash } from "@/data/portfolio";

/** Lama sampah melompat masuk sebelum sampah berikutnya muncul. */
export const JUMP_MS = 950;

type Motion = { kind: "enter" | "right" | "wrong"; bin: BinId | null; at: number };

export type Game = {
  /** Kosong sampai diacak di browser. */
  order: Trash[];
  index: number;
  /** Jumlah yang benar pada percobaan pertama. */
  firstTry: number;
  /** Sampah sekarang sudah pernah salah. */
  missed: boolean;
  /** Sampah sedang melompat masuk, pilihan lain diabaikan. */
  busy: boolean;
  done: boolean;
  feedback: { ok: boolean; text: string } | null;
  /** Kalimat lengkap untuk pembaca layar. */
  announce: string;
  motion: Motion;
};

const EMPTY: Game = {
  order: [], index: 0, firstTry: 0, missed: false, busy: false, done: false, feedback: null, announce: "",
  motion: { kind: "enter", bin: null, at: 0 },
};

let state = EMPTY;
let timer = 0;
const listeners = new Set<() => void>();
const set = (next: Partial<Game>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};

export const getGame = () => state;
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useGame = () => useSyncExternalStore(subscribe, getGame, () => EMPTY);

export const score = (g: Game) => `${g.firstTry} dari ${g.order.length}`;

function shuffled() {
  const list = [...sorting.trash];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function startGame(replay = false) {
  clearTimeout(timer);
  const order = shuffled();
  set({
    ...EMPTY,
    order,
    announce: replay ? `Permainan diulang. Sampah pertama: ${order[0].name}.` : "",
    motion: { kind: "enter", bin: null, at: performance.now() },
  });
}

function advance() {
  const index = state.index + 1;
  set({
    index,
    missed: false,
    busy: false,
    done: index >= state.order.length,
    motion: { kind: "enter", bin: null, at: performance.now() },
  });
}

export function choose(bin: BinId) {
  const item = state.order[state.index];
  if (!item || state.busy || state.done) return;
  const at = performance.now();
  const binName = sorting.bins.find((b) => b.id === bin)?.name;

  if (bin !== item.bin) {
    // Spasi tak terlihat berselang-seling supaya petunjuk yang sama tetap dibacakan ulang.
    const again = state.announce.endsWith("\u00a0") ? "" : "\u00a0";
    set({
      missed: true,
      feedback: { ok: false, text: item.hint },
      announce: `Belum tepat, bukan ${binName}. ${item.hint} Coba lagi.${again}`,
      motion: { kind: "wrong", bin, at },
    });
    return;
  }

  const firstTry = state.firstTry + (state.missed ? 0 : 1);
  const next = state.order[state.index + 1];
  set({
    firstTry,
    busy: true,
    feedback: { ok: true, text: `${item.name} masuk ${binName}.` },
    announce: `Benar. ${item.name} masuk ${binName}. ${
      next ? `Berikutnya: ${next.name}.` : `Selesai. ${firstTry} dari ${state.order.length} benar pada percobaan pertama.`
    }`,
    motion: { kind: "right", bin, at },
  });
  timer = window.setTimeout(advance, JUMP_MS);
}
