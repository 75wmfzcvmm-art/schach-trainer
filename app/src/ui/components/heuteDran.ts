/** Was ansteht, als Satz; Nullen fallen weg. */
export const heuteDran = (due: number, fresh: number) => [
  due > 0 && `${due} ${due === 1 ? "Wiederholung" : "Wiederholungen"}`,
  fresh > 0 && `${fresh} ${fresh === 1 ? "neue Karte" : "neue Karten"}`,
].filter(Boolean).join(" und ");
