/** Sammelalbum: eigene Seite mit Fortschritt, Fallen-Seiten je Eröffnung und Skins-Seite. */
import { ChevronLeft } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { albumPages, albumStand, naechste } from "../../core/album";
import { germanName } from "../../core/names";
import { getCards, getStates } from "../../data/db";
import { loadSkins } from "../../core/skins";
import type { SkinId } from "../skins/art";
import { SkinArt } from "../skins/SkinArt";
import { navigate } from "../router";
import { ErfolgWappen, FallenSiegel, SeitenSiegel } from "../components/Wappen";
import { erfolgeListe, pruefeErfolge, type ErfolgEintrag } from "../../core/erfolge";
import { zeigeErfolge } from "../components/ErfolgFeier";
import { zahl } from "../components/Blitz";
import { Button } from "../components/Button";

/** So viele offene Plätze je Seite, der Rest erst auf Wunsch. */
const OFFEN = 4, OFFEN_ERFOLGE = 3;

/** Name im Feld: nur die Variante, die Eröffnung steht schon über der Seite. */
const kurzName = (label: string) => { const n = germanName(label); return n.slice(n.indexOf(":") + 1).trim(); };

export function AlbumScreen() {
  const [pages, setPages] = useState<ReturnType<typeof albumPages> | null>(null);
  const [erfolge, setErfolge] = useState<ErfolgEintrag[]>([]);
  const [ganz, setGanz] = useState<string[]>([]);
  useEffect(() => {
    void pruefeErfolge().then(neu => { zeigeErfolge(neu); return erfolgeListe(); }).then(setErfolge).catch(() => undefined);
    void Promise.all([getCards(), getStates(), loadSkins()]).then(([cards, states, skins]) =>
      setPages(albumPages(cards, states, skins.owned)));
  }, []);

  if (!pages) return <main class="screen album" aria-busy="true" />;

  const { filled, total } = albumStand(pages, erfolge);
  const mehr = (seite: string, rest: number) => rest > 0 &&
    <Button variant="ghost" size="sm" class="album__mehr" aria-label={`${seite}: noch ${rest} zeigen`} onClick={() => setGanz(g => [...g, seite])}>Noch {rest} zeigen</Button>;
  const alleErfolge = ganz.includes("Errungenschaften");
  // offene nach Nähe zum Ziel, damit die nächsten oben stehen
  const sortiert = [...erfolge.filter(e => e.am !== undefined), ...erfolge.filter(e => e.am === undefined).sort((a, b) => b.wert / b.def.ziel - a.wert / a.def.ziel)];
  const e = naechste(sortiert, x => x.am !== undefined, alleErfolge ? Infinity : OFFEN_ERFOLGE);

  return (
    <main class="screen album">
      <header class="album__kopf">
        <button type="button" class="icon-btn" aria-label="Zurück zu Fortschritt & Sammlung" onClick={() => navigate("progress")}><ChevronLeft /></button>
        <h1 class="title-lg grow">Sammelalbum</h1>
        <div class="album__gesamt" role="img" aria-label={`${filled} von ${total} gesammelt`}>
          {filled} von {total} gesammelt
        </div>
      </header>
      <div class="album__bar" role="progressbar" aria-label={`Album: ${filled} von ${total}`} aria-valuenow={filled} aria-valuemax={total}>
        <div style={{ transform: `scaleX(${total > 0 ? Math.min(1, filled / total) : 0})` }} />
      </div>
      {erfolge.length > 0 && (
        <section class="album__seite">
          <div class="album__kopf-seite">
            <h2>Errungenschaften</h2>
            <span class="stand">{erfolge.filter(e => e.am !== undefined).length} / {erfolge.length}</span>
          </div>
          <div class="erfolge__raster">
            {e.zeigen.map(({ def, am, wert }) => {
              const da = am !== undefined;
              const inhalt = <>
                <ErfolgWappen familie={def.familie} stufe={def.stufe} ziel={def.ziel} gesperrt={!da} />
                <span class="erfolg__name" aria-hidden="true">{def.name}</span>
                <span class="erfolg__stand num" aria-hidden="true">{da ? def.text : `${zahl(Math.min(wert, def.ziel))} / ${zahl(def.ziel)}`}</span>
              </>;
              return da
                ? <button key={def.id} type="button" class="erfolg" onClick={() => zeigeErfolge([def])} aria-label={`${def.name}, erreicht – ${def.text}. Feier nochmal zeigen`}>{inhalt}</button>
                : <div key={def.id} class="erfolg erfolg--gesperrt" role="img" aria-label={`Noch nicht erreicht: ${def.name} – ${def.text}, ${Math.min(wert, def.ziel)} von ${def.ziel}`}>{inhalt}</div>;
            })}
          </div>
          {mehr("Errungenschaften", e.rest)}
        </section>
      )}
      {pages.map((page, pi) => {
        const voll = page.filled === page.total && page.total > 0;
        const isSkinPage = page.title === "Skins";
        const s = naechste(page.slots, x => x.filled, ganz.includes(page.title) ? Infinity : OFFEN);
        return (
          <section key={pi} class={`album__seite ${voll ? "album__seite--voll" : ""}`}>
            <div class="album__kopf-seite">
              <h2>{page.title}</h2>
              <span class="stand">{page.filled} / {page.total}</span>
              {voll && <span class="album__abzeichen"><SeitenSiegel /> Komplett!</span>}
            </div>
            <div class="album__raster">
              {s.zeigen.map((slot, si) => {
                const delay = slot.filled ? Math.min(si * 30, 300) : 0;
                return (
                  <div
                    key={si}
                    class={`album__slot ${slot.filled ? "album__slot--filled" : "album__slot--leer"}${slot.filled && !isSkinPage ? " album__slot--falle" : ""}`}
                    role="img"
                    style={{ animationDelay: slot.filled ? `${delay}ms` : undefined }}
                    aria-label={`${slot.filled ? "Gesammelt" : "Nicht gesammelt"}: ${germanName(slot.label)}`}
                  >
                    {slot.filled ? (
                      <>
                        {isSkinPage ? (
                          <SkinArt class="art" id={slot.id as SkinId} />
                        ) : (
                          <>
                            <FallenSiegel class="siegel" />
                            <span class="album__slot--name">{kurzName(slot.label)}</span>
                          </>
                        )}
                      </>
                    ) : (
                      <span aria-hidden="true">?</span>
                    )}
                  </div>
                );
              })}
            </div>
            {mehr(page.title, s.rest)}
          </section>
        );
      })}
    </main>
  );
}
