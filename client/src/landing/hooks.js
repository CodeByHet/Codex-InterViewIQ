import { useEffect, useState } from "react";

export function useMedia(query) {
  const get = () => typeof window !== "undefined" && window.matchMedia(query).matches;
  const [match, setMatch] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

// Moves a countdown arc drawn by <Arc> to a value between 0 and 1
export function setArc(el, value) {
  if (!el) return;
  const c = parseFloat(el.dataset.circ);
  el.setAttribute("stroke-dashoffset", c * (1 - Math.min(1, Math.max(0, value))));
}
