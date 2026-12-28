"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { detailRows, filledImages, imageSize, type Station } from "@/data/portfolio";
import { PanelDialog } from "./PanelDialog";

/** Tombol "Detail" dan "Lihat gambar". Masing-masing hanya muncul kalau isinya sudah ada. */
export function ProjectDialogs({ station }: { station: Station }) {
  const rows = detailRows(station);
  const images = filledImages(station);
  return (
    <>
      {rows.length > 0 && (
        <PanelDialog label="Detail" title={station.plate} tone={station.tone}>
          <dl className="grid gap-5">
            {rows.map((row) => (
              <div key={row.label}>
                <dt className="text-[17px] font-bold">{row.label}</dt>
                <dd className="mt-1 max-w-[55ch]">{row.value}</dd>
              </div>
            ))}
          </dl>
        </PanelDialog>
      )}
      {images.length > 0 && (
        <PanelDialog label="Lihat gambar" title={station.plate} tone={station.tone} wide>
          <Gallery images={images} />
        </PanelDialog>
      )}
    </>
  );
}

function Gallery({ images }: { images: ReturnType<typeof filledImages> }) {
  const [index, setIndex] = useState(0);
  const image = images[index];
  const { width, height } = imageSize[image.device];
  return (
    <>
      {images.length > 1 && (
        <div role="group" aria-label="Pilih gambar" className="mb-4 flex flex-wrap gap-2">
          {images.map((it, i) => (
            <button key={it.file} type="button" aria-pressed={i === index} className={`btn px-4 ${i === index ? "btn-primary" : "btn-outline"}`} onClick={() => setIndex(i)}>
              {it.name}
            </button>
          ))}
        </div>
      )}
      <img
        key={image.src}
        src={image.src}
        alt={image.alt}
        width={width}
        height={height}
        className="mx-auto h-auto max-h-[max(320px,calc(90dvh-264px))] w-auto max-w-full rounded-lg"
      />
      <p className="mt-4">
        <a href={image.src} target="_blank" rel="noreferrer" className="inline-block py-2 font-semibold underline underline-offset-4">Buka ukuran penuh</a>
      </p>
    </>
  );
}
