import type { CSSProperties } from "react";
import type { Line, Picture } from "@/lib/canvas";

function Runs({ runs }: { runs: Line }) {
  return runs.map(([text, tone], i) =>
    tone ? (
      <span key={i} className={`t-${tone}`}>
        {text}
      </span>
    ) : (
      text
    ),
  );
}

/**
 * The grid as preformatted text, with sprites laid over it at fractional cells
 * (one cell is 1ch by 1lh). Place it inside an `.ascii` element.
 */
export function AsciiPicture({ picture }: { picture: Picture }) {
  return (
    <span className="ascii-picture">
      {picture.lines.map((runs, i) => (
        <span key={i}>
          <Runs runs={runs} />
          {/* A final space keeps an empty last row from collapsing, so sprites can sit on it. */}
          {i < picture.lines.length - 1 ? "\n" : " "}
        </span>
      ))}
      {picture.sprites.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="sprite"
          data-cover={s.cover || undefined}
          style={{ "--x": s.col, "--y": s.row, opacity: s.opacity } as CSSProperties}
        >
          <Runs runs={s.runs} />
        </span>
      ))}
    </span>
  );
}
