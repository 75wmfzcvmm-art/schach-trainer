import { useEffect, useRef, useState } from "preact/hooks";
import { MIN_RESCUE_COMBO } from "../../../core/config";
import type { TrainDeps } from "./types";

/** Serienschutz rund um das Rettungs-Banner: Serie reißen, Schild einsetzen, per Video verdienen. */
export function useRescue(
  deps: TrainDeps,
  setCombo: (value: number) => void,
  token: { current: number },
  serieVorher: { current: number },
) {
  const [shieldCount, setShieldCount] = useState(deps.shields?.count ?? 0);
  const [canShieldVideo, setCanShieldVideo] = useState(deps.shields?.canVideo ?? false);
  const [rescue, setRescue] = useState<{ lost: number; saved?: boolean } | null>(null);
  const [shieldVideo, setShieldVideo] = useState(false);
  const rescueTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rescuing = useRef(false);

  function clearRescue() {
    if (rescueTimer.current) { clearTimeout(rescueTimer.current); rescueTimer.current = null; }
    setRescue(null);
  }

  /** Serie wiederherstellen: Combo zurück auf den verlorenen Stand und kurz „Serie gerettet!“ zeigen. */
  function completeRescue(lost: number) {
    serieVorher.current = lost;
    setCombo(lost);
    deps.onCombo?.(lost);
    setRescue({ lost, saved: true });
    if (rescueTimer.current) clearTimeout(rescueTimer.current);
    rescueTimer.current = setTimeout(() => {
      rescueTimer.current = null;
      setRescue(r => (r && r.lost === lost ? null : r));
    }, 1200);
  }

  async function useRescueShield() {
    if (!rescue || rescue.saved || rescuing.current || !deps.shields) return;
    rescuing.current = true;
    const t = token.current;
    const lost = rescue.lost;
    try {
      const used = await deps.shields.use().catch(() => false);
      if (!used) { setShieldCount(0); return; }
      setShieldCount(c => Math.max(0, c - 1));
      if (t === token.current) completeRescue(lost);
    } finally {
      rescuing.current = false;
    }
  }

  async function rescueByVideo() {
    if (!deps.shields) return;
    const t = token.current;
    const lost = rescue?.lost;
    const earned = await deps.shields.earnByVideo().catch(() => 0);
    setCanShieldVideo(false);
    const used = await deps.shields.use().catch(() => false);
    setShieldVideo(false);
    if (!used) { setShieldCount(0); return; }
    setShieldCount(Math.max(0, earned - 1));
    if (lost !== undefined && t === token.current) completeRescue(lost);
  }

  /** Serie gerissen: Zähler auf 0 und bei genug Verlust das Rettungs-Banner zeigen. */
  function breakSeries(lost: number) {
    setCombo(0);
    deps.onCombo?.(0);
    if (rescueTimer.current) { clearTimeout(rescueTimer.current); rescueTimer.current = null; }
    // Ohne Serienschutz (deps.shields fehlt) kein Rettungs-Banner
    setRescue(deps.shields && lost >= MIN_RESCUE_COMBO ? { lost } : null);
  }

  useEffect(() => () => {
    if (rescueTimer.current) clearTimeout(rescueTimer.current);
  }, []);

  return { rescue, shieldCount, canShieldVideo, shieldVideo, setShieldVideo, clearRescue, breakSeries, useRescueShield, rescueByVideo };
}
