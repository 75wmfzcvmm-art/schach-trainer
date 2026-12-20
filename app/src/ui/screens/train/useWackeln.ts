import { useEffect, useRef } from "preact/hooks";

/** Brett wackelt nach einem Fehlzug und bekommt einen roten Innenschein; per Klasse erneut auslösbar. */
export function useWackeln(brettRef: { current: HTMLDivElement | null }) {
  const wackelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function wackelnLassen() {
    const el = brettRef.current;
    if (!el) return;
    el.classList.remove("train__brett--falsch");
    void el.offsetWidth;
    el.classList.add("train__brett--falsch");
    if (wackelTimer.current) clearTimeout(wackelTimer.current);
    wackelTimer.current = setTimeout(() => {
      el.classList.remove("train__brett--falsch");
      wackelTimer.current = null;
    }, 420);
  }

  useEffect(() => () => {
    if (wackelTimer.current) clearTimeout(wackelTimer.current);
  }, []);

  return wackelnLassen;
}
