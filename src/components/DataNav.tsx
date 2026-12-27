import { stations } from "@/data/portfolio";

/** Kepala robot pemandu, penanda posisi di garis data. */
function MiniRobot() {
  return (
    <svg viewBox="0 0 48 34" width="48" height="34" aria-hidden="true">
      <path d="M40 9 45 2" stroke="#FF5A1F" strokeWidth="3" strokeLinecap="round" />
      <rect x="1" y="12" width="6" height="12" rx="3" fill="#FF5A1F" />
      <rect x="41" y="12" width="6" height="12" rx="3" fill="#FF5A1F" />
      <rect x="4" y="4" width="40" height="28" rx="13" fill="#FFFFFF" stroke="#0B1020" strokeWidth="2" />
      <rect x="9" y="10" width="30" height="16" rx="8" fill="#0B1020" />
      <rect x="16" y="13" width="5" height="10" rx="2.500" fill="#FF7A45" />
      <rect x="27" y="13" width="5" height="10" rx="2.500" fill="#FF7A45" />
    </svg>
  );
}

type Props = { active: number; onGo: (index: number) => void };

export function DataNav({ active, onGo }: Props) {
  const arrow =
    "grid size-12 shrink-0 place-items-center rounded-xl cursor-pointer hover:bg-ember/25 aria-disabled:opacity-35 aria-disabled:pointer-events-none";
  return (
    <nav aria-label="Stasiun" className="absolute inset-x-0 bottom-0 h-(--nav-h)">
      <div className="wrap-content flex h-full items-start gap-1 lg:gap-4">
        <button type="button" className={arrow} aria-label="Stasiun sebelumnya" aria-disabled={active === 0} onClick={() => onGo(active - 1)}>
          <span className="wipe chevron chevron-back" />
        </button>
        <div className="relative min-w-0 flex-1" style={{ "--stops": stations.length } as React.CSSProperties}>
          <div className="wipe data-line absolute inset-x-0 top-[31px]" aria-hidden="true" />
          <div className="data-done absolute top-[30px] left-0" aria-hidden="true" />
          <ol className="relative flex">
            {stations.map((s, i) => (
              <li key={s.id} className="min-w-0 flex-1">
                <a
                  href={`#${s.id}`}
                  aria-label={s.nav}
                  aria-current={i === active ? "step" : undefined}
                  className="group flex h-20 flex-col items-center pt-[26px] text-[14px] leading-none font-medium lg:text-[15px]"
                  onClick={(e) => {
                    e.preventDefault();
                    onGo(i);
                  }}
                >
                  <span className="wipe data-node" />
                  <span className="wipe wipe-text mt-3 hidden whitespace-nowrap pb-1 group-hover:underline group-aria-[current=step]:font-bold lg:block">
                    {s.nav}
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <div className="data-marker pointer-events-none absolute top-[13px] -translate-x-1/2" aria-hidden="true">
            <MiniRobot />
          </div>
          <p className="wipe wipe-text pointer-events-none absolute inset-x-0 top-[54px] pb-1 text-center text-[14px] leading-none font-bold lg:hidden" aria-hidden="true">
            {stations[active].nav}
          </p>
        </div>
        <button type="button" className={arrow} aria-label="Stasiun berikutnya" aria-disabled={active === stations.length - 1} onClick={() => onGo(active + 1)}>
          <span className="wipe chevron" />
        </button>
      </div>
    </nav>
  );
}
