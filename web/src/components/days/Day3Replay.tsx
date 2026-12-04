"use client";

import { useCallback } from "react";
import { Replay } from "@/components/ascii/Replay";
import { type Beat, Canvas, type Scene, type Tone } from "@/lib/canvas";
import { during, lerp } from "@/lib/motion";

/** Squares are (row, col, dr, dc): a corner and the edge leaving it, as in the Python. */
export type Day3Trace = { map: string[]; squares: [number, number, number, number][] };
type Square = Day3Trace["squares"][number];
type Point = [row: number, col: number]; // in map cells, fractions allowed

const SX = 4; // canvas columns per map column
const SY = 2; // canvas rows per map row

/** The corners in the order the solver finds them: the pair, then the pair turned a quarter. */
function corners([r, c, dr, dc]: Square): [Point, Point, Point, Point] {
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

/** A straight line from p towards q, drawn as far as `reach` (0 to 1) of the way. Trees stay on top. */
function segment(c: Canvas, p: Point, q: Point, tone: Tone, reach = 1) {
  const [y1, x1] = [p[0] * SY, p[1] * SX];
  const [y2, x2] = [lerp(y1, q[0] * SY, reach), lerp(x1, q[1] * SX, reach)];
  const steps = Math.ceil(Math.max(Math.abs(y2 - y1), Math.abs(x2 - x1)));
  const ch = stroke((q[0] - p[0]) * SY, (q[1] - p[1]) * SX);
  for (let s = 1; s <= steps; s++) {
    const y = Math.round(lerp(y1, y2, s / steps));
    const x = Math.round(lerp(x1, x2, s / steps));
    if (c.cells[y]?.[x] && c.cells[y][x].ch !== "#") c.put(y, x, ch, tone);
  }
}

/** Banks of fog drifting slowly east; true where a cell of open ground is fogged. */
function fogged(y: number, x: number, time: number) {
  const v = Math.sin(x * 0.21 - time * 0.8 + Math.sin(y * 0.6 + time * 0.3) * 1.4) + Math.sin(y * 0.45 + x * 0.06 - time * 0.3);
  return v > 1.2;
}

/** One square being found, at progress p through its beat. */
function search(c: Canvas, square: Square, p: number) {
  const [a, b, cc, d] = corners(square);
  const [, , dr, dc] = square;
  // The edge between the pair swings a quarter turn about both ends, towards the other corners.
  if (p >= 0.3 && p < 0.74) {
    const turn = (during(p, 0.3, 0.62) * Math.PI) / 2;
    const v: Point = [dr * Math.cos(turn) - dc * Math.sin(turn), dc * Math.cos(turn) + dr * Math.sin(turn)];
    segment(c, a, [a[0] + v[0], a[1] + v[1]], "frost");
    segment(c, b, [b[0] + v[0], b[1] + v[1]], "frost");
  }
  segment(c, a, b, "lamp", during(p, 0.05, 0.25));
  segment(c, b, cc, "lamp", during(p, 0.72, 0.82));
  segment(c, a, d, "lamp", during(p, 0.72, 0.82));
  segment(c, d, cc, "lamp", during(p, 0.82, 0.94));
  // Each corner flashes as it is reached, then stays lit.
  const light = (pt: Point, at: number) => {
    if (p >= at) c.tone(pt[0] * SY, pt[1] * SX, p < at + 0.08 ? "snow" : "lamp");
  };
  light(a, 0.03);
  light(b, 0.25);
  light(cc, 0.62);
  light(d, 0.62);
}

function scene(trace: Day3Trace, part: 1 | 2): Scene {
  const { map } = trace;
  const squares = trace.squares.filter(([, , , dc]) => part === 2 || dc === 0);
  const h = map.length;
  const w = map[0].length;
  const trees = map.join("").split("#").length - 1;
  const rows = (h - 1) * SY + 3;
  const cols = (w - 1) * SX + 1;

  const beats: Beat[] = [
    {
      caption: `A ${h}×${w} demo forest with ${trees} trees. Each pair of trees is tried as one edge of a square.`,
      seconds: 1.2,
    },
    ...squares.map(([, , dr, dc], i) => {
      const shape = dc === 0 ? `upright, side ${dr}` : `tilted, side √${dr * dr + dc * dc}`;
      return { caption: `Square ${i + 1} (${shape}): turned a quarter, the first edge lands on two more trees.`, seconds: 2.6 };
    }),
    {
      caption:
        part === 1
          ? `${squares.length} upright squares. Tilted ones only count in part 2.`
          : `${squares.length} squares at any angle, each counted once by its down-and-right edge.`,
      seconds: 1.6,
    },
  ];

  const draw = (beat: number, p: number, time: number) => {
    const c = new Canvas(rows, cols);
    for (let y = 0; y < rows - 2; y++) {
      for (let x = 0; x < cols; x++) if (fogged(y, x, time)) c.put(y, x, "░", "faint");
    }
    map.forEach((row, r) =>
      [...row].forEach((ch, col) => c.put(r * SY, col * SX, ch === "#" ? "#" : "·", ch === "#" ? "pine" : "faint")),
    );
    const current = beat - 1; // the square found in this beat
    const finale = current >= squares.length;
    squares.forEach((sq, i) => {
      if (i >= current && !finale) return;
      // Squares already found rest in the dark; the finale lights them all, one after another.
      const tone = finale && p >= (i / squares.length) * 0.6 ? "lamp" : "dim";
      const [a, b, cc, d] = corners(sq);
      [[a, b], [b, cc], [cc, d], [d, a]].forEach(([from, to]) => segment(c, from, to, tone));
    });
    if (current >= 0 && !finale) search(c, squares[current], p);

    const found = finale ? squares.length : Math.max(0, current) + (current >= 0 && p >= 0.82 ? 1 : 0);
    c.put(rows - 1, 0, `squares ${found}`, found ? "lamp" : "dim");
    return c.picture();
  };

  return { beats, draw };
}

export function Day3Replay({ trace }: { trace: Day3Trace }) {
  const build = useCallback((part: 1 | 2) => scene(trace, part), [trace]);
  return <Replay label="Finding squares of trees" build={build} />;
}
