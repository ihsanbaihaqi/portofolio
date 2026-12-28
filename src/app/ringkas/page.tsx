import type { Metadata } from "next";
import Link from "next/link";
import { type Fact, profile, type StationLink, stations } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `Versi ringkas, ${profile.name}`,
  description: `Ringkasan proyek, keahlian, dan kontak ${profile.name}. ${profile.role}.`,
};

/** Baris "label: isi". Baris yang isinya belum ada tidak ditulis. */
function Rows({ role, tech = [], links = [] }: { role?: string | null; tech?: string[]; links?: StationLink[] }) {
  const facts: Fact[] = [];
  if (role) facts.push({ label: "Peran", value: role });
  if (tech.length > 0) facts.push({ label: "Teknologi", value: tech.join(", ") });
  if (facts.length + links.length === 0) return null;
  return (
    <dl className="brief-rows">
      {facts.map((fact) => (
        <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
      ))}
      {links.length > 0 && (
        <div>
          <dt>Tautan</dt>
          {links.map((link) => (
            <dd key={link.href}><a href={link.href}>{link.label}</a> <span className="brief-url">{link.href}</span></dd>
          ))}
        </div>
      )}
    </dl>
  );
}

/** Untuk HRD yang terburu-buru dan perangkat lemah: HTML biasa, tanpa 3D, siap dicetak ke A4. */
export default function Ringkas() {
  const projects = stations.filter((s) => s.id !== "pembuka" && s.id !== "kontak");
  return (
    <main className="brief">
      <header>
        <p className="brief-button"><Link href="/" className="inline-block py-2">Buka versi 3D</Link></p>
        <h1>{profile.name}</h1>
        <p className="brief-role">{profile.role}</p>
        <p className="mt-3 max-w-[60ch]">{profile.summary}</p>
        <div className="brief-button mt-5 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="btn btn-primary px-4">{profile.email}</a>
          <a href={profile.github} className="btn btn-outline px-4">GitHub</a>
          {profile.cvUrl && <a href={profile.cvUrl} download className="btn btn-outline px-4">Unduh CV</a>}
        </div>
        {/* Pengganti tombol di kertas. */}
        <p className="brief-print">Email: {profile.email}<br />GitHub: {profile.github}</p>
      </header>

      {projects.map((s) => (
        <section key={s.id} aria-labelledby={`ringkas-${s.id}`} className="brief-section">
          <h2 id={`ringkas-${s.id}`}>{s.plate}</h2>
          <div>
            {/* Proyek lain langsung ke daftarnya, supaya cepat dibaca. */}
            {s.id !== "proyek-lain" && <p>{s.subtitle}</p>}
            {s.body && <p>{s.body}</p>}
            <Rows role={s.role} tech={s.tech} links={s.links} />
            {s.items.length > 0 && (
              <ul className="brief-items">
                {s.items.map((item) => (
                  <li key={item.name}>
                    <h3>{item.name}</h3><p>{item.description}</p>
                    <Rows role={item.role} tech={item.tech} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ))}

      <section aria-labelledby="ringkas-keahlian" className="brief-section">
        <h2 id="ringkas-keahlian">Keahlian</h2>
        <p>{profile.skills.join(", ")}</p>
      </section>
      <section aria-labelledby="ringkas-organisasi" className="brief-section">
        <h2 id="ringkas-organisasi">Organisasi</h2>
        <p>{profile.organization}</p>
      </section>
    </main>
  );
}
