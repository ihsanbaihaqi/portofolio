"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LAST_STATION, profile, stations, tones } from "@/data/portfolio";
import { boundary, clamp, jumpTravel, setReducedMotion, setTravelTarget, smoothstep, stepTravel, travel } from "@/lib/travel";
import { DataNav } from "./DataNav";
import { StationPanel } from "./StationPanel";

const World = dynamic(() => import("@/three/World"), { ssr: false });

/** Jeda tanpa event wheel yang dianggap akhir satu gerakan. */
const WHEEL_GAP = 160;
/** Jeda minimal antar pindah stasiun saat roda terus diputar. */
const WHEEL_REPEAT = 850;

function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

export function Journey() {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  /** Tujuan terakhir, supaya beberapa ketukan panah cepat tetap terhitung. */
  const intent = useRef(0);
  const [active, setActive] = useState(0);
  const [show3d, setShow3d] = useState(false);

  const goTo = useCallback((index: number) => {
    const el = scroller.current;
    if (!el) return;
    intent.current = clamp(index, 0, LAST_STATION);
    el.scrollTo({
      left: intent.current * el.clientWidth,
      behavior: travel.reduced ? "instant" : "smooth",
    });
  }, []);

  useEffect(() => {
    const rootEl = root.current;
    const el = scroller.current;
    if (!rootEl || !el) return;

    const panels = [...rootEl.querySelectorAll(".panel")];
    const texts = [...rootEl.querySelectorAll<HTMLElement>("[data-panel-text]")].map((el) => ({ el, i: panels.findIndex((s) => s.contains(el)) }));
    const inks = [...rootEl.querySelectorAll<HTMLElement>(".wipe")];
    const light = rootEl.querySelector<HTMLElement>(".tone-light");
    const bodies = [...rootEl.querySelectorAll<HTMLElement>("[data-panel-body]")];
    let frame = 0;
    let last = 0;
    let settle = 0;

    const paint = () => {
      const p = travel.current;
      const near = Math.round(p);
      rootEl.style.setProperty("--p", p.toFixed(4));
      const { cut, left, right } = boundary();
      const x = cut * rootEl.clientWidth;
      rootEl.style.setProperty("--cut", `${x.toFixed(1)}px`);
      rootEl.style.setProperty("--fg-l", tones[left].fg);
      rootEl.style.setProperty("--fg-r", tones[right].fg);
      if (light) {
        const [from, to] = [left === "light" ? 0 : x, right === "light" ? rootEl.clientWidth : x];
        light.style.clipPath = `inset(0 ${rootEl.clientWidth - to}px 0 ${from}px)`;
      }
      rootEl.style.setProperty("--open", smoothstep(0.02, 0.3, Math.abs(p - near)).toFixed(3));
      rootEl.style.setProperty("--fg", tones[stations[near].tone].fg);
      // Teks memudar di antara dua stasiun, jadi tidak bertabrakan dengan objek 3D yang lewat.
      texts.forEach(({ el: text, i }) => {
        const visible = travel.reduced ? 1 : clamp(1.3 - Math.abs(i - p) * 3.2, 0, 1);
        text.style.opacity = visible.toFixed(3);
      });
      setActive(near);
    };

    const loop = (now: number) => {
      const moving = stepTravel(Math.min((now - last) / 1000, 0.05));
      last = now;
      paint();
      frame = moving ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const progress = () => el.scrollLeft / Math.max(1, el.clientWidth);

    const onSettled = () => {
      const p = progress();
      const i = clamp(Math.round(p), 0, LAST_STATION);
      // Browser tersendat di tengah jalan: belum sampai, tunggu lagi.
      if (Math.abs(p - i) > 0.02) {
        settle = window.setTimeout(onSettled, 160);
        return;
      }
      intent.current = i;
      const hash = `#${stations[i].id}`;
      if (location.hash !== hash && (location.hash || i > 0)) {
        history.replaceState(history.state, "", hash);
      }
    };
    const onScroll = () => {
      setTravelTarget(progress());
      kick();
      clearTimeout(settle);
      settle = window.setTimeout(onSettled, 160);
    };

    const jumpToHash = () => {
      const i = stations.findIndex((s) => `#${s.id}` === location.hash);
      if (i < 0) return;
      el.scrollTo({ left: i * el.clientWidth, behavior: "instant" });
      intent.current = i;
      jumpTravel(i);
      paint();
    };

    const measure = () => inks.forEach((el) => el.style.setProperty("--x", `${el.getBoundingClientRect().left.toFixed(1)}px`));
    measure();
    document.fonts.ready.then(measure);

    // Ukuran layar berubah: tetap di stasiun yang sama, tanpa animasi.
    let width = el.clientWidth;
    const resize = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      measure();
      el.scrollTo({ left: intent.current * width, behavior: "instant" });
      jumpTravel(intent.current);
      paint();
    });
    resize.observe(el);

    /** Mengembalikan true kalau teks panel aktif masih bisa digulir ke arah itu. */
    const canScrollText = (dir: number) => {
      const b = bodies[intent.current];
      const rest = b.scrollHeight - b.clientHeight;
      return dir > 0 ? b.scrollTop < rest - 1 : b.scrollTop > 1;
    };

    let lastWheel = 0;
    let lastDelta = 0;
    let lastJump = 0;
    let readingText = false;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const now = performance.now();
      const size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
      const fresh = now - lastWheel > WHEEL_GAP;
      // Inersia trackpad selalu mengecil; roda mouse yang terus diputar tidak.
      const sustained = size >= 30 && size >= lastDelta;
      lastWheel = now;
      lastDelta = size;
      if (fresh) readingText = false;

      if (canScrollText(e.deltaY)) {
        readingText = true;
        const overText = e.target instanceof Element && e.target.closest("[data-panel-body]");
        if (!overText) bodies[intent.current].scrollTop += e.deltaY;
        return;
      }
      e.preventDefault();
      if (readingText) return;
      if ((fresh && now - lastJump > 250) || (sustained && now - lastJump > WHEEL_REPEAT)) {
        lastJump = now;
        goTo(intent.current + Math.sign(e.deltaY));
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      // Fokus bisa jatuh ke body saat teks dialog diklik, jadi dialognya yang dicek.
      if (document.querySelector("dialog[open]")) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [data-own-keys]")) return;
      const vertical = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      if (vertical) {
        if (canScrollText(vertical)) bodies[intent.current].scrollBy({ top: vertical * 80 });
        else if (!e.repeat) goTo(intent.current + vertical);
      } else if (e.key === "ArrowRight" || e.key === "PageDown") goTo(intent.current + 1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(intent.current - 1);
      else if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(LAST_STATION);
      else return;
      e.preventDefault();
    };

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => {
      setReducedMotion(motion.matches);
      kick();
    };
    setReducedMotion(motion.matches);

    if (location.hash) jumpToHash();
    else {
      jumpTravel(progress());
      intent.current = Math.round(progress());
      paint();
    }
    rootEl.dataset.ready = "";

    // Teks dulu, 3D menyusul begitu browser senggang.
    const load3d = () => {
      if (hasWebGL()) setShow3d(true);
      else rootEl.dataset.webgl = "none";
    };
    const idle = "requestIdleCallback" in window ? requestIdleCallback(load3d, { timeout: 800 }) : 0;
    const timer = idle ? 0 : window.setTimeout(load3d, 200);

    el.addEventListener("scroll", onScroll, { passive: true });
    rootEl.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", jumpToHash);
    motion.addEventListener("change", onMotion);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      clearTimeout(timer);
      if (idle) cancelIdleCallback(idle);
      resize.disconnect();
      el.removeEventListener("scroll", onScroll);
      rootEl.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", jumpToHash);
      motion.removeEventListener("change", onMotion);
    };
  }, [goTo]);

  return (
    <div
      ref={root}
      className="journey"
      style={{ "--tone-bg": tones[stations[0].tone].bg, "--fg": tones[stations[0].tone].fg, "--fg-l": tones[stations[0].tone].fg, "--fg-r": tones[stations[0].tone].fg, "--cut": "100vw" } as React.CSSProperties}
    >
      <div aria-hidden="true">
        <div className="tone tone-dark" />
        <div className="tone tone-light" />
        <div className="tone-edge" />
      </div>
      <div className="journey-canvas" aria-hidden="true">
        {show3d && <World eventSource={root} />}
      </div>
      <main ref={scroller} className="journey-scroller" tabIndex={-1}>
        {stations.map((station) => (
          <StationPanel key={station.id} station={station} onStart={() => goTo(1)} />
        ))}
      </main>
      <header className="pointer-events-none absolute inset-x-0 top-0 h-(--header-h)">
        <div className="wrap-content flex h-full items-center justify-between gap-4 text-[16px] font-semibold *:pointer-events-auto">
          <a href="#pembuka" className="wipe wipe-text py-2 font-bold" onClick={(e) => { e.preventDefault(); goTo(0); }}>
            {profile.shortName}
          </a>
          <div className="flex gap-4 lg:gap-8">
            <a href="#kontak" className="wipe wipe-text py-2 underline decoration-2 underline-offset-4" onClick={(e) => { e.preventDefault(); goTo(LAST_STATION); }}>
              Kontak
            </a>
            <Link href="/ringkas" className="wipe wipe-text py-2 underline decoration-2 underline-offset-4">Versi ringkas</Link>
          </div>
        </div>
      </header>
      <DataNav active={active} onGo={goTo} />
    </div>
  );
}
