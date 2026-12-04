import type { Line } from "@/lib/canvas";

/** Render coloured runs as preformatted text. */
export function AsciiLines({ lines }: { lines: Line[] }) {
  return lines.map((runs, i) => (
    <span key={i}>
      {runs.map(([text, tone], j) =>
        tone ? (
          <span key={j} className={`t-${tone}`}>
            {text}
          </span>
        ) : (
          text
        ),
      )}
      {i < lines.length - 1 ? "\n" : null}
    </span>
  ));
}
