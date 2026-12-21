/** Sammelalbum: eigene Seite mit Fortschritt, Fallen-Seiten je Eröffnung und Skins-Seite. */
import { ChevronLeft } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { albumPages } from "../../core/album";
import { getCards, getStates } from "../../data/db";
import { loadSkins } from "../../core/skins";
import { skinSvg, type SkinId } from "../skins/art";
import { navigate } from "../router";
import { FallenSiegel, SeitenSiegel } from "../components/Wappen";

export function AlbumScreen() {
  const [pages, setPages] = useState<ReturnType<typeof albumPages> | null>(null);
  useEffect(() => {
    void Promise.all([getCards(), getStates(), loadSkins()]).then(([cards, states, skins]) =>
      setPages(albumPages(cards, states, skins.owned)));
  }, []);

  if (!pages) return <main class="screen album" aria-busy="true" />;

  const total = pages.reduce((s, p) => s + p.total, 0);
  const filled = pages.reduce((s, p) => s + p.filled, 0);

  return (
    <main class="screen album">
      <header class="album__kopf">
        <button type="button" class="icon-btn" aria-label="Zurück zu Fortschritt & Sammlung" onClick={() => navigate("progress")}><ChevronLeft /></button>
        <h1 class="title-xl grow">Sammelalbum</h1>
        <div class="album__gesamt" role="img" aria-label={`${filled} von ${total} gesammelt`}>
          {filled} von {total} gesammelt
        </div>
      </header>
      <div class="album__bar" role="progressbar" aria-label={`Album: ${filled} von ${total}`} aria-valuenow={filled} aria-valuemax={total}>
        <div style={{ transform: `scaleX(${total > 0 ? Math.min(1, filled / total) : 0})` }} />
      </div>
      {pages.map((page, pi) => {
        const voll = page.filled === page.total && page.total > 0;
        const isSkinPage = page.title === "Skins";
        return (
          <section key={pi} class={`album__seite ${voll ? "album__seite--voll" : ""}`}>
            <div class="album__kopf-seite">
              <h2>{page.title}</h2>
              <span class="stand">{page.filled} / {page.total}</span>
              {voll && <span class="album__abzeichen"><SeitenSiegel /> Komplett!</span>}
            </div>
            <div class="album__raster">
              {page.slots.map((slot, si) => {
                const delay = slot.filled ? Math.min(si * 30, 300) : 0;
                return (
                  <div
                    key={si}
                    class={`album__slot ${slot.filled ? "album__slot--filled" : "album__slot--leer"}`}
                    style={{ animationDelay: slot.filled ? `${delay}ms` : undefined }}
                    aria-label={slot.filled ? `Gesammelt: ${slot.label}` : `Nicht gesammelt: ${slot.label}`}
                  >
                    {slot.filled ? (
                      <>
                        {isSkinPage ? (
                          <span class="art" dangerouslySetInnerHTML={{ __html: skinSvg(slot.id as SkinId, "white") }} />
                        ) : (
                          <>
                            <FallenSiegel class="siegel" />
                            <span class="album__slot--name">{slot.label}</span>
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
          </section>
        );
      })}
    </main>
  );
}
