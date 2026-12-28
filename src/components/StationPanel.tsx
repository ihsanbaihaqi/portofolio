import Link from "next/link";
import { detailRows, filledImages, profile, type Station, tones } from "@/data/portfolio";
import { CopyEmail } from "./CopyEmail";
import { DeviceFrame } from "./DeviceFrame";
import { FactCards } from "./FactCards";
import { ProjectDialogs } from "./ProjectDialogs";
import { SortGame } from "./SortGame";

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
  return (
    <>
      {station.links.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="btn btn-primary">{link.label}</a>
      ))}
      <ProjectDialogs station={station} />
    </>
  );
}

function Title({ text, accent }: { text: string; accent: string }) {
  const [before, after] = text.split(accent);
  return <>{before}<span className="whitespace-nowrap text-(--panel-accent)">{accent}</span>{after}</>;
}

type Props = { station: Station; onStart: () => void };

export function StationPanel({ station, onStart }: Props) {
  const Heading = station.id === "pembuka" ? "h1" : "h2";
  const titleId = `judul-${station.id}`;
  const hasActions =
    station.id === "pembuka" || station.id === "kontak" || station.links.length + detailRows(station).length + filledImages(station).length > 0;
  const tone = tones[station.tone];
  const hasCards = station.cards.length > 0;
  return (
    <section
      id={station.id}
      aria-labelledby={titleId}
      className="panel"
      style={{ "--panel-bg": tone.bg, "--panel-fg": tone.fg, "--panel-accent": tone.accent } as React.CSSProperties}
    >
      {station.images.length > 0 && (
        <div
          className={`panel-fallback absolute inset-x-(--gutter) top-(--header-h) h-[calc(var(--stage-h)-var(--header-h)-8px)] items-center justify-center gap-4 lg:right-(--gutter) lg:left-[46%] lg:h-auto ${
            station.id === "pilah-yuk" ? "lg:bottom-[calc(var(--nav-h)+224px)]" : "lg:bottom-(--nav-h)"
          }`}
        >
          {station.images.map((image) => <DeviceFrame key={image.file} image={image} />)}
        </div>
      )}
      {hasCards && <FactCards station={station} />}
      <div className="panel-body" data-panel-body>
        <div className="wrap-content grid grid-cols-12 pt-(--title-top) pb-10">
          <div className="col-span-12 flex flex-col items-start lg:col-span-5" data-panel-text>
            <p className="flex items-center gap-2 text-[15px] leading-[34px] font-semibold">
              <span className="size-2 rounded-full bg-ember" aria-hidden="true" />
              {station.plate}
            </p>
            <Heading id={titleId} className="text-title mt-2 lg:mt-4"><Title text={station.title} accent={station.accent} /></Heading>
            {station.id === "pilah-yuk" && <SortGame />}
            <p className="text-subtitle mt-2 lg:mt-6">{station.subtitle}</p>
            {/* Di HP dan layar laptop yang pendek, tombol langsung setelah subjudul supaya terlihat tanpa menggulir. Di Kontak selalu begitu. */}
            {hasActions && (
              <div className={`mt-3 flex flex-wrap gap-3 lg:mt-8 [@media(max-height:760px)]:order-none [@media(max-height:760px)]:mt-4 ${station.id === "kontak" ? "" : "lg:order-last"}`}>
                <Actions station={station} onStart={onStart} />
              </div>
            )}
            {station.body && !station.textInCards && <p className="mt-4 max-w-[55ch] lg:mt-4">{station.body}</p>}
            {station.items.length > 0 && !station.textInCards && (
              <dl className="mt-4 grid gap-3 lg:mt-6">
                {station.items.map((item) => (
                  <div key={item.name}>
                    <dt className="font-bold">{item.name}</dt>
                    <dd className="max-w-[55ch]">{item.description}</dd>
                  </div>
                ))}
              </dl>
            )}
            {hasCards && (
              <dl className="fact-rows mt-4 grid gap-2 lg:hidden">
                {station.cards.map((card) => (
                  <div key={card.label}>
                    <dt className="inline font-bold">{card.label}: </dt>
                    <dd className="inline">{card.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {!hasCards && station.tech.length > 0 && (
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
