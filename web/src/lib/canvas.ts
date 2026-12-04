/** A character grid that draws ASCII pictures and flattens them into coloured runs. */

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

/**
 * Text laid over the grid at a fractional cell, so it can glide between cells instead of
 * jumping. Sprites stack in the order they were added; a covering sprite hides what is
 * under it, a clear one (a trail, smoke) lets it show through.
 */
export type Sprite = { row: number; col: number; runs: Line; opacity: number; cover: boolean };
export type SpriteStyle = { tone?: Tone; opacity?: number; cover?: boolean };
export type Picture = { lines: Line[]; sprites: Sprite[] };

/** One step of a replay: its caption, and how long its motion takes at 1× speed. */
export type Beat = { caption: string; seconds: number };

/**
 * A replay as a function of time. `draw` gets the beat, how far through it the replay is
 * (0 to 1), and the seconds played so far, for motion that runs across beats.
 */
export type Scene = { beats: Beat[]; draw: (beat: number, progress: number, time: number) => Picture };

type Cell = { ch: string; tone?: Tone };

export class Canvas {
  readonly cells: Cell[][];
  readonly sprites: Sprite[] = [];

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

  /** Lay text over the grid at a fractional position; fully transparent sprites are skipped. */
  sprite(row: number, col: number, text: string | Line, { tone, opacity = 1, cover = true }: SpriteStyle = {}): this {
    if (opacity > 0) {
      const runs: Line = typeof text === "string" ? [[text, tone]] : text;
      this.sprites.push({ row, col, runs, opacity, cover });
    }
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

  picture(): Picture {
    return { lines: this.lines(), sprites: this.sprites };
  }
}

export const WAYPOINTS = "roygbv";
