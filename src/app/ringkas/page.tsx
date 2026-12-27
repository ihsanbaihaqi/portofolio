import type { Metadata } from "next";
import Link from "next/link";
import { profile, stations } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `Versi ringkas, ${profile.name}`,
};

/** Kerangka awal. Tata letak dan gaya cetaknya diselesaikan di tahap 5. */
export default function Ringkas() {
  const projects = stations.filter((s) => s.id !== "pembuka" && s.id !== "kontak");
  return (
    <main className="mx-auto max-w-[720px] px-4 py-12">
      <h1 className="text-title">{profile.name}</h1>
      <p className="text-subtitle mt-4">{profile.role}</p>
      <p className="mt-4">{profile.summary}</p>
      <p className="mt-4">
        <a className="underline" href={`mailto:${profile.email}`}>{profile.email}</a>
        {", "}
        <a className="underline" href={profile.github}>{profile.github.replace("https://", "")}</a>
      </p>
      {projects.map((s) => (
        <section key={s.id} className="mt-8 border-t border-ink/20 pt-8">
          <h2 className="text-subtitle">{s.plate}</h2>
          <p className="mt-2">{s.subtitle}</p>
          {s.body && <p className="mt-2">{s.body}</p>}
          {s.items.map((it) => (
            <p key={it.name} className="mt-2"><strong>{it.name}.</strong> {it.description}</p>
          ))}
          {s.tech.length > 0 && <p className="mt-2">Teknologi: {s.tech.join(", ")}</p>}
          {s.links.map((l) => (
            <p key={l.href} className="mt-2"><a className="underline" href={l.href}>{l.href}</a></p>
          ))}
        </section>
      ))}
      <section className="mt-8 border-t border-ink/20 pt-8">
        <h2 className="text-subtitle">Keahlian dan organisasi</h2>
        <p className="mt-2">{profile.skills.join(", ")}</p>
        <p className="mt-2">{profile.organization}</p>
      </section>
      <p className="mt-8"><Link className="underline" href="/">Buka versi 3D</Link></p>
    </main>
  );
}
