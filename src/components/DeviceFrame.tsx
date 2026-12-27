/* eslint-disable @next/next/no-img-element */
import { imageSize, type ProjectImage } from "@/data/portfolio";

/** Bingkai perangkat 2D, dipakai saat WebGL tidak tersedia. */
export function DeviceFrame({ image }: { image: ProjectImage }) {
  const { width, height } = imageSize[image.device];
  return (
    <div
      className="max-h-full min-w-0 overflow-hidden rounded-2xl border-8 border-[#2b3245] bg-white text-ink"
      style={{ aspectRatio: `${width} / ${height}`, flex: `${width / height} 1 0` }}
    >
      {image.src ? (
        <img src={image.src} alt={image.alt} className="size-full object-cover" />
      ) : (
        <p className="grid size-full place-items-center p-2 text-center text-[16px] leading-tight font-bold">{image.name}</p>
      )}
    </div>
  );
}
