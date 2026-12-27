/** Perangkat kecil memakai geometri dan material yang lebih ringan, tanpa bayangan real-time. */
export const LOW =
  typeof window !== "undefined" && (window.innerWidth < 1024 || window.matchMedia("(pointer: coarse)").matches);
