"use client";

import { useCallback } from "react";
import { Replay } from "@/components/ascii/Replay";
import { Canvas, type Frame, type Tone } from "@/lib/canvas";

/** Squares are (row, col, dr, dc): a corner and the edge leaving it, as in the Python. */
export type Day3Trace = { map: string[]; squares: [number, number, number, number][] };

const SX = 4; // canvas columns per map column
const SY = 2; // canvas rows per map row

function corners([r, c, dr, dc]: Day3Trace["squares"][number]): [number, number][] {
  return [
    [r, c],
    [r + dr, c + dc],
    [r + dr - dc, c + dc + dr],
    [r - dc, c + dr],
  ];
}

/** The stroke that best matches a line's angle on screen (a character is about twice as tall as wide). */
function stroke(dy: number, dx: number): string {
  const angle = (Math.atan2(dy * 2, dx) * 180) / Math.PI;
  const a = ((angle % 180) + 180) % 180;
  if (a < 22.5 || a >= 157.5) return "─";
  if (a < 67.5) return "╲";
  if (a < 112.5) return "│";
  return "╱";
}

/** A straight edge between two map cells, drawn in canvas coordinates. */
function edge(c: Canvas, [r1, c1]: [number, number], [r2, c2]: [number, number], tone: Tone) {
  const [y1, x1, y2, x2] = [r1 * SY, c1 * SX, r2 * SY, c2 * SX];
  const steps = Math.max(Math.abs(y2 - y1), Math.abs(x2 - x1));
  const ch = stroke(y2 - y1, x2 - x1);
  for (let s = 1; s < steps; s++) {
    const y = Math.round(y1 + ((y2 - y1) * s) / steps);
    const x = Math.round(x1 + ((x2 - x1) * s) / steps);
    if (c.cells[y]?.[x]?.ch !== "#") c.put(y, x, ch, tone);
  }
}

function frames(trace: Day3Trace, part: 1 | 2): Frame[] {
  const { map } = trace;
  const squares = trace.squares.filter(([, , , dc]) => part === 2 || dc === 0);
  const h = map.length;
  const w = map[0].length;
  const trees = map.join("").split("#").length - 1;

  const draw = (current: number) => {
    const c = new Canvas((h - 1) * SY + 3, (w - 1) * SX + 1);
    map.forEach((row, r) =>
      [...row].forEach((ch, col) => c.put(r * SY, col * SX, ch === "#" ? "#" : "·", ch === "#" ? "pine" : "faint")),
    );
    squares.slice(0, current + 1).forEach((sq, i) => {
      const live = i === current;
      const pts = corners(sq);
      pts.forEach((p, k) => edge(c, p, pts[(k + 1) % 4], live ? "lamp" : "dim"));
      if (live) pts.forEach(([r, col]) => c.tone(r * SY, col * SX, "lamp"));
    });
    const found = Math.min(current + 1, squares.length);
    c.put((h - 1) * SY + 2, 0, `squares ${found}`, found ? "lamp" : "dim");
    return c;
  };

  const out = [
    draw(-1).frame(
      `A ${h}×${w} demo forest with ${trees} trees. Each pair of trees is tried as one edge of a square.`,
    ),
  ];
  squares.forEach((sq, i) => {
    const [, , dr, dc] = sq;
    const shape = dc === 0 ? `upright, side ${dr}` : `tilted, side √${dr * dr + dc * dc}`;
    const pts = corners(sq)
      .map(([r, c]) => `${r},${c}`)
      .join("  ");
    out.push(draw(i).frame(`Square ${i + 1} (${shape}). Corners at ${pts}.`));
  });
  out.push(
    draw(squares.length).frame(
      part === 1
        ? `${squares.length} upright squares. Tilted ones only count in part 2.`
        : `${squares.length} squares at any angle, each counted once by its down-and-right edge.`,
    ),
  );
  return out;
}

export function Day3Replay({ trace }: { trace: Day3Trace }) {
  const build = useCallback((part: 1 | 2) => frames(trace, part), [trace]);
  return <Replay label="Finding squares of trees" build={build} fps={1.5} />;
}
