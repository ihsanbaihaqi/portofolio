"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { type BinId, sorting } from "@/data/portfolio";
import { choose, score, startGame, useGame } from "@/lib/game";

/** Lambang yang sama dengan di tempat sampah 3D: daun, botol, dan segitiga peringatan. */
const ICONS: Record<BinId, ReactNode> = {
  organik: <path d="M5 19C4 9 10 4 20 4c0 10-5 16-15 15Zm0 0 8-8" />,
  anorganik: <path d="M10 3h4v3l2 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9l2-3zM8 13h8" />,
  b3: <path d="M12 4 21 20H3zM12 10v5M12 17.4v.2" />,
};

export function SortGame() {
  const game = useGame();
  const first = useRef<HTMLButtonElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  /** Fokus hanya dipindah kalau pemain memakai tombol, bukan tempat sampah 3D. */
  const byButton = useRef(false);

  useEffect(() => startGame(), []);
  useEffect(() => {
    if (!byButton.current) return;
    byButton.current = false;
    (game.done ? again : first).current?.focus({ preventScroll: true });
  }, [game.done]);

  const item = game.order[game.index];
  const { feedback } = game;
  return (
    <section
      data-game
      aria-label="Game Pilah Yuk! versi mini"
      className="mt-2 w-full lg:absolute lg:right-(--gutter) lg:bottom-9 lg:left-[47%] lg:mx-auto lg:mt-0 lg:w-auto lg:max-w-[640px] lg:rounded-xl lg:bg-white lg:px-6 lg:py-4"
    >
      <p className="flex justify-between gap-4 text-[14px] leading-[18px] font-semibold">
        <span>{sorting.note}</span>
        {!game.done && <span>{game.index + 1} dari {sorting.trash.length}</span>}
      </p>
      {game.done ? (
        <>
          <p className="mt-1 text-[20px] leading-7 font-bold lg:text-[24px]">Selesai, {score(game)} benar</p>
          <p className="text-[15px] leading-5">Dihitung dari percobaan pertama.</p>
          <button
            ref={again}
            type="button"
            className="btn mt-2 bg-ink text-white hover:bg-[#2b3245]"
            onClick={() => {
              byButton.current = true;
              startGame(true);
            }}
          >
            Main lagi
          </button>
        </>
      ) : (
        <>
          <p id="nama-sampah" className="min-h-7 text-[22px] leading-7 font-bold lg:text-[26px] lg:leading-9">{item?.name}</p>
          <div role="group" aria-labelledby="nama-sampah" className="mt-1.5 grid grid-cols-3 gap-2 lg:mt-2 lg:gap-3">
            {sorting.bins.map((bin, i) => (
              <button
                key={bin.id}
                ref={i === 0 ? first : undefined}
                type="button"
                className="flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl border-2 border-ink bg-white px-1 text-[14px] leading-none font-bold text-ink hover:bg-ember lg:min-h-12 lg:gap-2 lg:text-[17px]"
                onClick={() => {
                  byButton.current = true;
                  choose(bin.id);
                }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  {ICONS[bin.id]}
                </svg>
                {bin.name}
              </button>
            ))}
          </div>
          {/* Pembaca layar mendapat kalimat yang lebih lengkap dari wilayah aria-live di bawah. */}
          <p className="mt-1.5 min-h-10 text-[15px] leading-5 lg:mt-2 lg:min-h-5" aria-hidden={feedback ? true : undefined}>
            {feedback ? <><strong>{feedback.ok ? "Benar." : "Belum tepat."}</strong> {feedback.text}</> : sorting.intro}
          </p>
        </>
      )}
      <p className="sr-only" aria-live="polite">{game.announce}</p>
    </section>
  );
}
