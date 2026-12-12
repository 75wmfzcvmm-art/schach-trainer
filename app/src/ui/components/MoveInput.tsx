import { useId, useState } from "preact/hooks";
import { parseMoveInput } from "../../core/moveInput";

/** Zug per Tastatur eingeben. Unsichtbar, bis man ihn mit der Tab-Taste erreicht (Rechts-Todo 17). */
export function MoveInput({ fen, dests, onMove }: { fen: string; dests: Map<string, string[]>; onMove: (from: string, to: string) => void }) {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const id = useId();
  const submit = (e: Event) => {
    e.preventDefault();
    const r = parseMoveInput(text, fen, dests);
    if ("error" in r) { setMessage(r.error); return; }
    setText(""); setMessage("");
    onMove(r.from, r.to);
  };
  return (
    <form class="move-input" onSubmit={submit}>
      <label for={id}>Zug eingeben</label>
      <input id={id} class="input" value={text} autoComplete="off" autoCapitalize="off" spellcheck={false} enterKeyHint="go"
        placeholder="z. B. Sf3 oder e2e4" aria-describedby={`${id}-msg`} onInput={e => { setText((e.target as HTMLInputElement).value); setMessage(""); }} />
      <p id={`${id}-msg`} class="move-input__msg" role="status">{message}</p>
    </form>
  );
}
