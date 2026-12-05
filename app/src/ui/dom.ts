type Attrs = Record<string, string | number | boolean | ((e: Event) => void) | undefined>;

/** Kleiner DOM-Helfer: h("button", {class: "x", onclick: fn}, "Text") */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: (Node | string | null | undefined | false)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (typeof v === "function") el.addEventListener(k.slice(2), v as EventListener);
    else if (k === "class") el.className = String(v);
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, String(v));
  }
  for (const kid of kids) if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
  return el;
}

export const TYPE_LABEL: Record<string, string> = {
  trap_punish: "Falle bestrafen", trap_avoid: "Falle vermeiden", key_move: "Schlüsselzug", motif: "Motiv", line: "Linie", my_mistake: "Meine Fehler",
};
