import { Minus, Plus } from "lucide-preact";

export function Stepper({ label, hint, value, min, max, step = 1, format = String, onChange, wide }: {
  label: string; hint?: string; value: number; min: number; max: number; step?: number; format?: (v: number) => string; onChange: (v: number) => void;
  /** Breiter, fester Wert (für Text wie „Sehr langsam“), damit die Knöpfe nicht springen. */
  wide?: boolean;
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v * 1000) / 1000)));
  return (
    <div class="setting">
      <span class="setting__label">{label}{hint && <small class="faint">{hint}</small>}</span>
      <div class="stepper">
        <button class="stepper__btn" aria-label={`${label}: weniger`} disabled={value <= min} onClick={() => set(value - step)}><Minus /></button>
        <span class={`stepper__value num${wide ? " stepper__value--wide" : ""}`}>{format(value)}</span>
        <button class="stepper__btn" aria-label={`${label}: mehr`} disabled={value >= max} onClick={() => set(value + step)}><Plus /></button>
      </div>
    </div>
  );
}

export function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div class="setting">
      <span class="setting__label">{label}{hint && <small class="faint">{hint}</small>}</span>
      <button class={`switch ${checked ? "switch--on" : ""}`} role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}>
        <span class="switch__knob" />
      </button>
    </div>
  );
}
