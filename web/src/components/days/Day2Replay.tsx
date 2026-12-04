"use client";

import { useCallback } from "react";
import { Replay } from "@/components/ascii/Replay";
import { Canvas, type Frame, type Tone, WAYPOINTS } from "@/lib/canvas";

export type Day2Trace = {
  program: string;
  positions: number[];
  rearranged: string;
  rearrangedPositions: number[];
};

/** The robot hops along the repeating rainbow; each hop is drawn as an arc. */
function frames(trace: Day2Trace, part: 1 | 2, cols: number): Frame[] {
  const program = part === 1 ? trace.program : trace.rearranged;
  const positions = part === 1 ? trace.positions : trace.rearrangedPositions;
  const tapeLen = positions[positions.length - 1] + 7;
  const left = 9; // room for row labels
  const view = Math.max(12, cols - left);
  const out: Frame[] = [];

  const draw = (step: number) => {
    const c = new Canvas(9, cols);
    const here = positions[step];
    // Scroll the tape so the robot stays in the middle third once it outgrows the screen.
    const offset = tapeLen <= view ? 0 : Math.max(0, Math.min(here - Math.floor(view / 3), tapeLen - view));
    const x = (pos: number) => left + pos - offset;

    c.put(0, 0, "program", "dim");
    // Instructions already used are dimmed; the caret marks the one just run.
    [...program].forEach((ch, i) => {
      c.put(0, left + i, ch, (i < step - 1 ? "dim" : ch) as Tone);
    });
    if (step > 0) c.put(1, left + step - 1, "^", "lamp");

    if (step > 0) {
      const from = x(positions[step - 1]);
      const to = x(here);
      c.put(3, from, "╭" + "─".repeat(Math.max(0, to - from - 1)) + "╮", "lamp");
    }
    c.put(4, 0, "tape", "dim");
    for (let p = offset; p < offset + view && p < tapeLen; p++) {
      const ch = WAYPOINTS[p % 6];
      c.put(4, x(p), ch, ch as Tone);
    }
    c.put(5, x(here), "@", "snow");
    c.put(7, 0, "distance", "dim");
    c.put(7, left, String(here), "lamp");
    if (step > 0) c.put(7, left + String(here).length + 1, `(+${here - positions[step - 1]})`, "frost");
    return c;
  };

  if (part === 2) {
    out.push(
      draw(0).frame(
        `Rearranged greedily from ${trace.program} to ${program}: each colour is the one that moves furthest at that moment.`,
      ),
    );
  } else {
    out.push(draw(0).frame("The robot starts on a red waypoint."));
  }
  for (let step = 1; step < positions.length; step++) {
    const hop = positions[step] - positions[step - 1];
    out.push(draw(step).frame(`${program[step - 1]}: hop ${hop} to the next ${name(program[step - 1])} waypoint.`));
  }
  const total = positions[positions.length - 1];
  out.push(draw(positions.length - 1).frame(`Program done: the robot travelled ${total}.`));
  return out;
}

const NAMES: Record<string, string> = { r: "red", o: "orange", y: "yellow", g: "green", b: "blue", v: "violet" };
const name = (ch: string) => NAMES[ch];

export function Day2Replay({ trace }: { trace: Day2Trace }) {
  const build = useCallback((part: 1 | 2, cols: number) => frames(trace, part, cols), [trace]);
  return <Replay label="Robot hopping along waypoints" build={build} fps={2.5} />;
}
