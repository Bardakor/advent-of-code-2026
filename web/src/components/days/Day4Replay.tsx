"use client";

import { useCallback } from "react";
import { Replay } from "@/components/ascii/Replay";
import { type Beat, Canvas, type Scene, type Tone } from "@/lib/canvas";
import { during, easeOut, lerp, linear } from "@/lib/motion";

/** For each barcode, the instruction list tried at each length (null when it clashed). */
export type Day4Trace = { codes: { code: string; tries: (string | null)[] }[] };

const LEFT = 9; // room for row labels
const CODE = 0;
const MARKS = 1;
const PRINTER = 2;
const CLASH = 3;
const LOOP = 5;
const VERDICT = 6;
const DONE = 8;

/**
 * Run the printer with p instructions the way fits() does: each instruction is learned from
 * the first colour it meets, and the run stops at the first colour it gets wrong.
 * printed[i] is what comes out at position i; slots[i] the instructions known by then.
 */
function run(code: string, p: number) {
  const known = Array<string>(p).fill("?");
  const printed: string[] = [];
  const slots: string[] = [];
  for (const [i, ch] of [...code].entries()) {
    const s = i % p;
    if (ch !== "?" && known[s] !== "?" && known[s] !== ch) return { printed, slots, clash: i, wrong: known[s] };
    if (ch !== "?") known[s] = ch;
    printed.push(known[s]);
    slots.push(known.join(""));
  }
  return { printed, slots, clash: -1, wrong: "" };
}

const tone = (ch: string): Tone => (ch === "?" ? "dim" : (ch as Tone));
const glyph = (ch: string) => (ch === "?" ? "·" : ch);

function scene(trace: Day4Trace, part: 1 | 2, cols: number): Scene {
  const codes = part === 1 ? trace.codes.slice(0, -1) : trace.codes.slice(-1);
  const longest = Math.max(...codes.map((c) => c.code.length));
  const gap = LEFT + longest * 2 <= cols ? 2 : 1; // space letters out when there is room
  const width = Math.max(cols, LEFT + longest * gap);
  const attempts = codes.flatMap(({ code, tries }) =>
    tries.map((fit, k) => ({ code, p: k + 1, fit, last: k === tries.length - 1, ...run(code, k + 1) })),
  );
  // Each attempt sweeps the head along (longer for longer runs), then holds on the verdict.
  const timing = attempts.map((t) => {
    const sweep = 0.2 + 0.07 * (t.clash >= 0 ? t.clash + 1 : t.code.length);
    const seconds = sweep + (t.fit ? 1.1 : 0.6);
    return { seconds, sweep: sweep / seconds };
  });
  const total = attempts.filter((t) => t.last).reduce((s, t) => s + t.p, 0);

  const beats: Beat[] = [
    {
      caption:
        part === 1
          ? "Each line is printed by a loop of instructions. Try a loop of 1, then 2, and so on, until every colour matches."
          : "Every line glued into one barcode, searched the same way.",
      seconds: 1.2,
    },
    ...attempts.map((t, j) => ({
      caption: t.fit
        ? `${t.p} instructions fit: ${t.fit.replaceAll("?", "·")}${t.fit.includes("?") ? " (· can be any colour)" : ""}.`
        : `${t.p} instruction${t.p === 1 ? "" : "s"}: position ${t.clash + 1} needs ${t.code[t.clash]}, but the loop already prints ${t.wrong} there.`,
      seconds: timing[j].seconds,
    })),
    {
      caption:
        part === 1
          ? `Every barcode reprinted with ${total} instructions in total.`
          : `Glued into one barcode, the lines need only ${total} instructions: the pattern repeats.`,
      seconds: 1.6,
    },
  ];

  const draw = (beat: number, progress: number) => {
    const c = new Canvas(part === 1 ? DONE + codes.length + 1 : VERDICT + 1, width);
    // The intro shows the first barcode untouched; the last beat holds the final attempt.
    const j = Math.min(beat - 1, attempts.length - 1);
    const p = beat > attempts.length ? 1 : progress;
    const t = attempts[Math.max(0, j)];
    const a = j >= 0 ? timing[j].sweep : 1;
    const length = t.clash >= 0 ? t.clash + 1 : t.code.length;
    const head = j >= 0 ? length * during(p, 0, a, linear) : 0; // positions read, fractional
    const printed = Math.floor(head);
    const x = (i: number) => LEFT + i * gap;

    c.put(CODE, 0, "barcode", "dim");
    c.put(PRINTER, 0, "printer", "dim");
    [...t.code].forEach((ch, i) => c.put(CODE, x(i), ch, tone(ch)));

    if (j >= 0) {
      c.put(MARKS, 0, `p = ${t.p}`, "frost");
      for (let i = 0; i < t.code.length; i += t.p) c.put(MARKS, x(i), "┊", "dim");
      for (let i = 0; i < Math.min(printed, t.printed.length); i++) c.put(PRINTER, x(i), glyph(t.printed[i]), tone(t.printed[i]));
      if (head < length) c.sprite(PRINTER, x(head), "▌", { tone: "lamp", opacity: 0.9 });

      const settled = during(p, a, a + (1 - a) * 0.35, linear);
      if (t.fit) {
        // With the whole loop known, positions printed before their instruction was learned fill in.
        for (let i = 0; i < settled * t.code.length; i++) {
          const ch = t.fit[i % t.p];
          c.put(PRINTER, x(i), glyph(ch), tone(ch));
        }
      } else if (p >= a) {
        // The wrong colour shudders and stops the run.
        c.sprite(PRINTER, x(t.clash) + Math.sin(settled * Math.PI * 6) * 0.3 * (1 - settled), t.wrong, { tone: "signal" });
        c.put(CLASH, x(t.clash), "×", "signal");
      }

      c.put(LOOP, 0, "loop", "dim");
      const slots = t.fit && p >= a ? t.fit : printed > 0 ? t.slots[Math.min(printed, t.slots.length) - 1] : "?".repeat(t.p);
      [...slots].forEach((ch, s) => c.put(LOOP, x(s), glyph(ch), tone(ch)));
      const verdict = t.fit ? `fits with ${t.p}: ${t.fit.replaceAll("?", "·")}` : `× ${t.p} is too short`;
      c.sprite(VERDICT, 0, verdict, { tone: t.fit ? "pine" : "signal", opacity: during(p, a, Math.min(1, a + 0.15)) });
    }

    if (part === 1) {
      const finished = attempts.filter((u, k) => u.last && (k < j || (k === j && p >= a)));
      finished.forEach((u, k) => c.put(DONE + k, 0, `${u.code.padEnd(longest)}  ${u.p}`, "frost"));
      const before = finished.reduce((s, u) => s + u.p, 0) - (t.last && j >= 0 && p >= a ? t.p : 0);
      const after = finished.reduce((s, u) => s + u.p, 0);
      c.put(DONE + codes.length, 0, `total ${Math.round(lerp(before, after, during(p, a, 1, easeOut)))}`, "lamp");
    }
    return c.picture();
  };

  return { beats, draw };
}

export function Day4Replay({ trace }: { trace: Day4Trace }) {
  const build = useCallback((part: 1 | 2, cols: number) => scene(trace, part, cols), [trace]);
  return <Replay label="Searching for the shortest printer loop" build={build} />;
}
