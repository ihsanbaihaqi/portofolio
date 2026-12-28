"use client";

import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { type Tone, tones } from "@/data/portfolio";

type Props = {
  /** Tulisan tombol pembuka. */
  label: string;
  title: string;
  tone: Tone;
  wide?: boolean;
  children: ReactNode;
};

/**
 * Tombol yang membuka dialog. Dialognya ditaruh di luar halaman 3D, jadi roda mouse, swipe,
 * dan klik di dalamnya tidak sampai ke perjalanan maupun objek 3D.
 */
export function PanelDialog({ label, title, tone, wide, children }: Props) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
  };
  return (
    <>
      <button ref={opener} type="button" className="btn btn-outline" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {label}<span className="sr-only"> {title}</span>
      </button>
      {open && createPortal(<Modal title={title} label={label} tone={tone} wide={wide} onClose={close}>{children}</Modal>, document.body)}
    </>
  );
}

function Modal({ title, label, tone, wide, onClose, children }: Props & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  /** Menyeret pilihan teks sampai keluar dialog bukan klik di luar. */
  const pressedOutside = useRef(false);
  const titleId = useId();
  const { bg, fg, accent } = tones[tone];

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className={`panel-dialog ${wide ? "panel-dialog-wide" : ""}`}
      style={{ "--panel-bg": bg, "--panel-fg": fg, "--panel-accent": accent } as CSSProperties}
      onClose={onClose}
      onPointerDown={(e) => { pressedOutside.current = e.target === e.currentTarget; }}
      onClick={(e) => {
        if (pressedOutside.current && e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div>
        <header className="sticky top-0 z-1 flex items-start justify-between gap-4 bg-(--panel-bg) px-4 pt-4 pb-3 md:px-8 md:pt-8">
          <div>
            <p className="text-[15px] leading-6 font-semibold text-(--panel-accent)">{label}</p>
            <h2 id={titleId} className="text-[26px] leading-8 font-bold tracking-[-0.02em] md:text-[32px] md:leading-10">{title}</h2>
          </div>
          <button type="button" className="btn btn-outline shrink-0 px-4" onClick={() => dialog.current?.close()}>Tutup</button>
        </header>
        <div className="px-4 pt-2 pb-6 md:px-8 md:pb-8">{children}</div>
      </div>
    </dialog>
  );
}
