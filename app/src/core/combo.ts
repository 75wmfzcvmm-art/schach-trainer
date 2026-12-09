/** „Karten in Folge richtig“ über Sitzungen hinweg: zählt weiter, bis ein Fehler kommt. */
import { getMeta, putMeta } from "../data/db";

const KEY = "combo";

export async function loadCombo(): Promise<number> {
  return (await getMeta<number>(KEY)) ?? 0;
}

export async function saveCombo(combo: number): Promise<void> {
  await putMeta(KEY, combo);
}
