import { useEffect, useRef } from "preact/hooks";

/** Ruft `cb` auf, sobald die App aus dem Hintergrund zurückkommt.
 *  Auf dem iPhone bleibt die PWA oft stundenlang offen – ohne Neuberechnung zeigt „Heute“ alte Zahlen. */
export function useRefreshOnReturn(cb: () => void): void {
  const latest = useRef(cb);
  latest.current = cb;
  useEffect(() => {
    const onChange = () => { if (document.visibilityState === "visible") latest.current(); };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
}
