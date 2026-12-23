import { useMemo } from "preact/hooks";
import type { Side } from "../../core/types";
import { skinSvg, type SkinId } from "./art";

/** Ein Skin als Bild. Die Zeichnung bleibt über Neuzeichnungen gleich, sonst baut der Browser sie bei jeder Fingerbewegung neu auf. */
export function SkinArt({ id, side = "white", class: cls }: { id: SkinId; side?: Side; class?: string }) {
  const html = useMemo(() => ({ __html: skinSvg(id, side) }), [id, side]);
  return <span class={cls} dangerouslySetInnerHTML={html} />;
}
