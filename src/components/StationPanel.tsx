import Link from "next/link";
import { profile, type Station } from "@/data/portfolio";
import { CopyEmail } from "./CopyEmail";
import { DeviceFrame } from "./DeviceFrame";

function Actions({ station, onStart }: { station: Station; onStart: () => void }) {
  if (station.id === "pembuka") {
    return (
      <>
        <button type="button" className="btn btn-primary" onClick={onStart}>Lihat proyek</button>
        <Link href="/ringkas" className="btn btn-outline">Versi ringkas</Link>
        {profile.cvUrl && <a href={profile.cvUrl} download className="btn btn-outline">Unduh CV</a>}
      </>
    );
  }
  if (station.id === "kontak") {
    return (
      <>
        <a href={`mailto:${profile.email}`} className="btn btn-primary">{profile.email}</a>
        <CopyEmail />
        <a href={profile.github} target="_blank" rel="noreferrer" className="btn btn-outline">GitHub</a>
      </>
    );
  }
  return station.links.map((link) => (
    <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="btn btn-primary">{link.label}</a>
  ));
}

type Props = { station: Station; onStart: () => void };

export function StationPanel({ station, onStart }: Props) {
  const Heading = station.id === "pembuka" ? "h1" : "h2";
  const titleId = `judul-${station.id}`;
  const hasActions = station.links.length > 0 || station.id === "pembuka" || station.id === "kontak";
  return (
    <section
      id={station.id}
      aria-labelledby={titleId}
      className="panel"
      style={{ "--panel-bg": station.theme.bg, "--panel-fg": station.theme.fg } as React.CSSProperties}
    >
      {station.images.length > 0 && (
        <div className="panel-fallback absolute inset-x-(--gutter) top-(--header-h) h-[calc(var(--stage-h)-var(--header-h)-8px)] items-center justify-center gap-4 lg:right-(--gutter) lg:bottom-(--nav-h) lg:left-[46%] lg:h-auto">
          {station.images.map((image) => <DeviceFrame key={image.file} image={image} />)}
        </div>
      )}
      <div className="panel-body" data-panel-body>
        <div className="wrap-content grid grid-cols-12 pt-(--title-top) pb-10">
          <div className="col-span-12 flex flex-col items-start lg:col-span-5" data-panel-text>
            <p className="inline-block rounded-lg border-2 border-current px-3 py-1 text-[15px] leading-tight font-bold">
              {station.plate}
            </p>
            <Heading id={titleId} className="text-title mt-2 lg:mt-4">{station.title}</Heading>
            <p className="text-subtitle mt-2 lg:mt-6">{station.subtitle}</p>
            {/* Di HP tombol langsung setelah subjudul supaya terlihat tanpa menggulir. */}
            {hasActions && (
              <div className="mt-3 flex flex-wrap gap-3 lg:order-last lg:mt-8">
                <Actions station={station} onStart={onStart} />
              </div>
            )}
            {station.body && <p className="mt-4 max-w-[55ch] lg:mt-4">{station.body}</p>}
            {station.items.length > 0 && (
              <dl className="mt-4 grid gap-3 lg:mt-6">
                {station.items.map((item) => (
                  <div key={item.name}>
                    <dt className="font-bold">{item.name}</dt>
                    <dd className="max-w-[55ch]">{item.description}</dd>
                  </div>
                ))}
              </dl>
            )}
            {station.tech.length > 0 && (
              <p className="mt-3 max-w-[55ch] lg:mt-4">
                <span className="font-bold">Teknologi:</span> {station.tech.join(", ")}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
