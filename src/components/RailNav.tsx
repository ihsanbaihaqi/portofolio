import { stations } from "@/data/portfolio";

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" className={flip ? "-scale-x-100" : undefined}>
      <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MiniRailbus() {
  return (
    <svg viewBox="0 0 48 28" width="48" height="28" aria-hidden="true">
      <rect x="1" y="1" width="46" height="21" rx="7" fill="#FFC93C" stroke="#111111" strokeWidth="2" />
      <path d="M2 15h44v1a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill="#7A1F2B" />
      <rect x="6" y="6" width="8" height="6" rx="2" fill="#111111" />
      <rect x="17" y="6" width="14" height="6" rx="2" fill="#111111" />
      <rect x="34" y="6" width="8" height="6" rx="2" fill="#111111" />
      <circle cx="13" cy="23" r="4" fill="#111111" />
      <circle cx="35" cy="23" r="4" fill="#111111" />
    </svg>
  );
}

type Props = { active: number; onGo: (index: number) => void };

export function RailNav({ active, onGo }: Props) {
  const arrow =
    "grid size-12 shrink-0 place-items-center rounded-xl cursor-pointer hover:bg-(--fg) hover:text-(--bg) aria-disabled:opacity-35 aria-disabled:pointer-events-none";
  return (
    <nav aria-label="Stasiun" className="absolute inset-x-0 bottom-0 h-(--nav-h)">
      <div className="wrap-content flex h-full items-start gap-1 lg:gap-4">
        <button type="button" className={arrow} aria-label="Stasiun sebelumnya" aria-disabled={active === 0} onClick={() => onGo(active - 1)}>
          <Chevron flip />
        </button>
        <div className="relative min-w-0 flex-1" style={{ "--stops": stations.length } as React.CSSProperties}>
          <div className="rail-line absolute inset-x-0 top-[25px]" aria-hidden="true" />
          <ol className="relative flex">
            {stations.map((s, i) => (
              <li key={s.id} className="min-w-0 flex-1">
                <a
                  href={`#${s.id}`}
                  aria-label={s.nav}
                  aria-current={i === active ? "step" : undefined}
                  className="group flex h-20 flex-col items-center pt-6 text-[14px] leading-none font-semibold lg:text-[15px]"
                  onClick={(e) => {
                    e.preventDefault();
                    onGo(i);
                  }}
                >
                  <span className="size-4 rounded-full border-[3px] border-(--fg) bg-(--bg) group-hover:bg-(--fg)" />
                  <span className="mt-4 hidden whitespace-nowrap group-hover:underline group-aria-[current=step]:font-extrabold lg:block">
                    {s.nav}
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <div className="rail-marker pointer-events-none absolute top-[5px] -translate-x-1/2" aria-hidden="true">
            <MiniRailbus />
          </div>
          <p className="pointer-events-none absolute inset-x-0 top-[52px] text-center text-[14px] leading-none font-bold lg:hidden" aria-hidden="true">
            {stations[active].nav}
          </p>
        </div>
        <button type="button" className={arrow} aria-label="Stasiun berikutnya" aria-disabled={active === stations.length - 1} onClick={() => onGo(active + 1)}>
          <Chevron />
        </button>
      </div>
    </nav>
  );
}
