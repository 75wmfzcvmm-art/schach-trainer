import { useEffect, useState } from "preact/hooks";
import { Button } from "./Button";
import { Sheet, Skeleton } from "./Feedback";

const DATEIEN = ["LICENSES.txt", "engine/COPYING.txt"] as const;

/** „Lizenzen“ als Blatt: verwendete Werke und der Text der GPL. Ein Link auf die Textdatei hätte in der App keinen Weg zurück. */
export function Lizenzen() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" class="link-btn" onClick={() => setOpen(true)}>Lizenzen</button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Lizenzen"><Texte /></Sheet>
    </>
  );
}

function Texte() {
  const [texte, setTexte] = useState<string[] | null>(null);
  const [error, setError] = useState(false);
  const load = () => {
    setError(false);
    Promise.all(DATEIEN.map(async f => {
      const res = await fetch(`${import.meta.env.BASE_URL}${f}`);
      if (!res.ok) throw new Error(f);
      return res.text();
    })).then(setTexte, () => setError(true));
  };
  useEffect(load, []);
  if (error) return <div class="stack stack--sm"><p class="faint" role="status">Die Lizenztexte lassen sich gerade nicht laden.</p><Button size="sm" onClick={load}>Nochmal versuchen</Button></div>;
  if (!texte) return <Skeleton h={240} r={18} />;
  return <div class="stack">{texte.map((t, i) => <pre key={DATEIEN[i]} class="lizenztext" tabIndex={0} aria-label={i === 0 ? "Verwendete Werke und Lizenzen" : "GNU General Public License, Version 3"}>{t}</pre>)}</div>;
}
