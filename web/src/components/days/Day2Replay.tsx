"use client";

import { useCallback } from "react";
import { Replay } from "@/components/ascii/Replay";
import { type Beat, Canvas, type Line, type Scene, type Tone, WAYPOINTS } from "@/lib/canvas";
import { clamp, during, lerp, linear } from "@/lib/motion";

export type Day2Trace = {
  program: string;
  positions: number[];
  rearranged: string;
  rearrangedPositions: number[];
};

const LEFT = 9; // room for row labels
const PROGRAM = 0;
const CARET = 1;
const REST = 5; // the robot stands here, just above the tape
const TAPE = 6;
const DISTANCE = 8;

const NAMES: Record<string, string> = { r: "red", o: "orange", y: "yellow", g: "green", b: "blue", v: "violet" };

/** How many times s[i] has already appeared before position i. */
const occurrence = (s: string, i: number) => [...s.slice(0, i)].filter((ch) => ch === s[i]).length;

/**
 * The robot hops along the repeating rainbow, one arc per instruction, with the tape
 * scrolling to follow it. Part 2 first shuffles the program into its greedy order.
 */
function scene(trace: Day2Trace, part: 1 | 2, cols: number): Scene {
  const program = part === 1 ? trace.program : trace.rearranged;
  const positions = part === 1 ? trace.positions : trace.rearrangedPositions;
  const hops = program.length;
  const total = positions[hops];
  const tapeLen = total + 7;
  const view = Math.max(12, cols - LEFT);
  // Keep the robot in the middle third once the tape outgrows the stage.
  const scrollFor = (pos: number) => (tapeLen <= view ? 0 : clamp(pos - view / 3, 0, tapeLen - view));
  const shuffle = part === 2 ? 1 : 0; // part 2 spends its second beat rearranging
  // Where each letter of the written program ends up: the k-th r goes to the k-th r.
  const moves = [...trace.program].map((ch, i) => {
    const k = occurrence(trace.program, i);
    return [...program].findIndex((x, j) => x === ch && occurrence(program, j) === k);
  });
  const furthest = Math.max(1, ...moves.map((j, i) => Math.abs(j - i)));

  const beats: Beat[] = [
    part === 1
      ? { caption: "The robot starts on a red waypoint.", seconds: 1 }
      : { caption: `The program as written: ${trace.program}.`, seconds: 1 },
    ...(part === 2
      ? [
          {
            caption: `Rearranged greedily to ${program}: each colour is the one that moves furthest at that moment.`,
            seconds: 2,
          },
        ]
      : []),
    ...[...program].map((ch, i) => ({
      caption: `${ch}: hop ${positions[i + 1] - positions[i]} to the next ${NAMES[ch]} waypoint.`,
      seconds: 0.8,
    })),
    { caption: `Program done: the robot travelled ${total}.`, seconds: 1.2 },
  ];

  const draw = (beat: number, p: number) => {
    const c = new Canvas(9, cols);
    const hop = beat - 1 - shuffle; // the instruction run in this beat
    const hopping = hop >= 0 && hop < hops;
    const finished = hopping ? hop : beat <= shuffle ? 0 : hops; // hops completed before this beat
    // Steady across, parabolic up and down; higher for longer hops.
    const t = hopping ? during(p, 0.15, 0.8, linear) : 0;
    const pos = hopping ? lerp(positions[hop], positions[hop + 1], t) : positions[finished];
    const height = hopping ? 1 + Math.min(1.5, (positions[hop + 1] - positions[hop]) / 4) : 0;
    const scroll = scrollFor(pos);
    const x = (q: number) => LEFT + q - scroll;

    c.put(PROGRAM, 0, "program", "dim");
    if (part === 2 && beat <= shuffle) {
      // Each letter dips in an arc as deep as its journey is long (leftward ones a little
      // deeper), so letters crossing each other keep apart.
      [...trace.program].forEach((ch, i) => {
        const e = beat === 0 ? 0 : during(p, 0.05 + i * 0.02, 0.75 + i * 0.02);
        const distance = moves[i] - i;
        const depth = distance ? 0.6 + (2.4 * Math.abs(distance)) / furthest + (distance < 0 ? 0.4 : 0) : 0;
        c.sprite(PROGRAM + depth * Math.sin(Math.PI * e), LEFT + lerp(i, moves[i], e), ch, { tone: ch as Tone, cover: false });
      });
    } else {
      [...program].forEach((ch, i) => c.put(PROGRAM, LEFT + i, ch, i < finished ? "dim" : (ch as Tone)));
      if (hopping) {
        const at = lerp(Math.max(0, hop - 1), hop, during(p, 0, 0.15));
        c.sprite(CARET, LEFT + at, "^", { tone: "lamp", opacity: hop === 0 ? during(p, 0, 0.15) : 1 });
      }
    }

    // The tape is one sprite, so it can scroll by fractions of a character.
    const first = Math.floor(scroll);
    const tape: Line = [];
    for (let q = first; q < Math.min(tapeLen, first + view + 2); q++) {
      const ch = WAYPOINTS[q % 6];
      const landing = hopping && q === positions[hop + 1] && p >= 0.8;
      const edge = x(q) > cols - 3; // fade into the right edge rather than stop dead
      tape.push([ch, landing ? "snow" : edge ? "faint" : (ch as Tone)]);
    }
    c.sprite(TAPE, x(first), tape);
    c.sprite(TAPE, 0, "tape".padEnd(LEFT), { tone: "dim" }); // covers the tape scrolling off the left

    // A dotted trail behind the robot, one dot per column travelled.
    if (hopping) {
      const from = positions[hop];
      const span = positions[hop + 1] - from;
      for (let d = 1; d < span * t; d++) {
        const u = d / span;
        c.sprite(REST - height * 4 * u * (1 - u), x(from + d), "·", { tone: "frost", cover: false });
      }
    }
    c.sprite(REST - height * 4 * t * (1 - t), x(pos), "@", { tone: "snow", cover: false });

    c.put(DISTANCE, 0, "distance", "dim");
    c.put(DISTANCE, LEFT, String(Math.round(pos)), "lamp");
    if (hopping && p >= 0.8) {
      c.put(DISTANCE, LEFT + String(Math.round(pos)).length + 1, `(+${positions[hop + 1] - positions[hop]})`, "frost");
    }
    return c.picture();
  };

  return { beats, draw };
}

export function Day2Replay({ trace }: { trace: Day2Trace }) {
  const build = useCallback((part: 1 | 2, cols: number) => scene(trace, part, cols), [trace]);
  return <Replay label="Robot hopping along waypoints" build={build} />;
}
