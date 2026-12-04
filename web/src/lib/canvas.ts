/** A character grid that draws ASCII frames and flattens them into coloured runs. */

export type Tone =
  | "lamp"
  | "signal"
  | "pine"
  | "frost"
  | "dim"
  | "faint" // decoration only: never for text a reader needs
  | "snow"
  | "r"
  | "o"
  | "y"
  | "g"
  | "b"
  | "v";

export type Run = [text: string, tone?: Tone];
export type Line = Run[];
export type Frame = { lines: Line[]; caption: string };

type Cell = { ch: string; tone?: Tone };

export class Canvas {
  readonly cells: Cell[][];

  constructor(
    readonly rows: number,
    readonly cols: number,
  ) {
    this.cells = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => ({ ch: " " })),
    );
  }

  /** Write text at (row, col); anything outside the grid is clipped. */
  put(row: number, col: number, text: string, tone?: Tone): this {
    if (row < 0 || row >= this.rows) return this;
    [...text].forEach((ch, i) => {
      const c = col + i;
      if (c >= 0 && c < this.cols) this.cells[row][c] = { ch, tone };
    });
    return this;
  }

  /** Recolour a cell without changing its character. */
  tone(row: number, col: number, tone: Tone): this {
    const cell = this.cells[row]?.[col];
    if (cell) cell.tone = tone;
    return this;
  }

  lines(): Line[] {
    return this.cells.map((row) => {
      const runs: Line = [];
      for (const { ch, tone } of row) {
        const last = runs[runs.length - 1];
        if (last && last[1] === tone) last[0] += ch;
        else runs.push([ch, tone]);
      }
      // Trailing spaces only add width.
      const last = runs[runs.length - 1];
      if (last && !last[1]) last[0] = last[0].trimEnd();
      return runs;
    });
  }

  frame(caption: string): Frame {
    return { lines: this.lines(), caption };
  }
}

export const WAYPOINTS = "roygbv";
