export function ProgressRing({ value, label, size = 44, stroke = 5, text }: { value: number; label: string; size?: number; stroke?: number; text?: string }) {
  const v = Math.max(0, Math.min(1, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div class="ring" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={label} style={{ width: `${size}px`, height: `${size}px` }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle class="ring__track" cx={size / 2} cy={size / 2} r={r} fill="none" stroke-width={stroke} />
        <circle class="ring__value" cx={size / 2} cy={size / 2} r={r} fill="none" stroke-width={stroke} stroke-linecap="round"
          stroke-dasharray={c} stroke-dashoffset={c * (1 - v)} />
      </svg>
      {text !== undefined && <span class="ring__text">{text}</span>}
    </div>
  );
}
