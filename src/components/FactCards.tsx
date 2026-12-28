import type { Station, StationId } from "@/data/portfolio";

/** Letak kartu di area diorama (persen dari sisi kiri atau kanan, dan dari atas atau bawah), diatur supaya tidak menutupi layar atau wajah robot. */
const SPOTS: Partial<Record<StationId, [side: "left" | "right", x: number, y: number, edge?: "bottom"][]>> = {
  "klinik-mediva": [["left", 28, 82], ["right", 3, 82], ["left", 4, 82]],
  gamelab: [["left", 22, 85], ["right", 3, 85], ["left", 8, 4]],
  skripsi: [["left", 14, 85], ["right", 1, 5]],
  "pilah-yuk": [["left", 28.5, 0]],
  "proyek-lain": [["left", 1, 1, "bottom"], ["right", 1, 1, "bottom"], ["left", 34, 1, "bottom"]],
};

/**
 * Kartu keterangan di laptop. Garisnya digambar oleh Callouts di canvas 3D,
 * yang tahu letak bagian objek yang ditunjuk. Tanpa WebGL kartunya tidak dipakai.
 */
export function FactCards({ station }: { station: Station }) {
  const spots = SPOTS[station.id] ?? [];
  const place = (i: number) => {
    const [side, x, y, edge = "top"] = spots[i] ?? ["left", 0, 0];
    return { [side]: `${x}%`, [edge]: `${y}%` };
  };
  return (
    <div className="pointer-events-none absolute top-(--header-h) right-0 bottom-(--nav-h) left-[45%] hidden lg:block" data-cards={station.id} data-panel-text>
      <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        {station.cards.map((card) => (
          <g key={card.label}>
            <path fill="none" stroke="var(--panel-accent)" strokeWidth="1.500" />
            <circle r="4" fill="var(--panel-accent)" stroke="var(--panel-bg)" strokeWidth="2" cx="-20" cy="-20" />
          </g>
        ))}
      </svg>
      <dl>
        {station.cards.map((card, i) => (
          <div key={card.label} className="fact-card" style={place(i)}>
            <dt>{card.label}</dt>
            <dd>{card.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
