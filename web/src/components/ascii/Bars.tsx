import type { CSSProperties } from "react";
import { FlapText } from "@/components/FlapText";
import { Reveal } from "@/components/Reveal";
import type { Tone } from "@/lib/canvas";

const EIGHTHS = ["", "▏", "▎", "▍", "▌", "▋", "▊", "▉"];

/** A horizontal bar in block characters, to an eighth of a character. */
export function bar(value: number, max: number, width: number): string {
  const eighths = max ? Math.round((value / max) * width * 8) : 0;
  return "█".repeat(Math.floor(eighths / 8)) + EIGHTHS[eighths % 8];
}

export type BarRow = { label: string; value: number; tone?: Tone; note?: string };

/** An ASCII bar chart: one labelled row per value, scaled to the largest, sweeping in when seen. */
export function Bars({ rows, width = 24, title }: { rows: BarRow[]; width?: number; title: string }) {
  const max = Math.max(...rows.map((r) => r.value));
  const labelWidth = Math.max(...rows.map((r) => r.label.length));
  return (
    <Reveal>
      <figure className="grid gap-2">
        <figcaption className="text-frost">{title}</figcaption>
        <pre
          className="ascii overflow-x-auto text-[12px] sm:text-[13px]"
          aria-label={`${title}: ${rows.map((r) => `${r.label} ${r.value}`).join(", ")}`}
        >
          {rows.map((r, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              <span className="t-frost">{r.label.padStart(labelWidth)}</span>
              <span className="t-dim"> │</span>
              <span className={`grow t-${r.tone ?? "snow"}`}>{bar(r.value, max, width).padEnd(width)}</span>
              <span className="appear t-frost"> {r.note ?? r.value}</span>
              {"\n"}
            </span>
          ))}
        </pre>
      </figure>
    </Reveal>
  );
}

/** A labelled number, for the handful of facts each day's input boils down to. */
export function Fact({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="grid">
      <dt className="text-frost">{label}</dt>
      <dd className="text-xl tabular-nums text-snow">
        <FlapText text={String(value)} />
      </dd>
    </div>
  );
}
