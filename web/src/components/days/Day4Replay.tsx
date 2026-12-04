"use client";

import { useCallback } from "react";
import { Replay } from "@/components/ascii/Replay";
import { Canvas, type Frame, type Tone } from "@/lib/canvas";

/** For each barcode, the instruction list tried at each length (null when it clashed). */
export type Day4Trace = { codes: { code: string; tries: (string | null)[] }[] };

/** Run the printer with p instructions: each one is taken from the first known colour it covers. */
function attempt(code: string, p: number) {
  const pattern: string[] = Array(p).fill("?");
  [...code].forEach((ch, i) => {
    if (ch !== "?" && pattern[i % p] === "?") pattern[i % p] = ch;
  });
  const clashes = [...code].flatMap((ch, i) => (ch !== "?" && ch !== pattern[i % p] ? [i] : []));
  return { pattern: pattern.join(""), clashes };
}

const tone = (ch: string): Tone => (ch === "?" ? "dim" : (ch as Tone));

function frames(trace: Day4Trace, part: 1 | 2, cols: number): Frame[] {
  const codes = part === 1 ? trace.codes.slice(0, -1) : trace.codes.slice(-1);
  const longest = Math.max(...codes.map((c) => c.code.length));
  const left = 9;
  const gap = left + longest * 2 <= cols ? 2 : 1; // space letters out when there is room
  const out: Frame[] = [];
  const done: [string, number][] = [];

  for (const { code, tries } of codes) {
    tries.forEach((fit, k) => {
      const p = k + 1;
      const { pattern, clashes } = attempt(code, p);
      const c = new Canvas(8 + (part === 1 ? codes.length : 0), Math.max(cols, left + code.length * gap));
      c.put(0, 0, "barcode", "dim");
      c.put(1, 0, `p = ${p}`, "frost");
      c.put(2, 0, "printer", "dim");
      [...code].forEach((ch, i) => {
        const x = left + i * gap;
        c.put(0, x, ch, tone(ch));
        if (i % p === 0) c.put(1, x, "┊", "dim");
        const printed = pattern[i % p];
        c.put(2, x, printed === "?" ? "·" : printed, clashes.includes(i) ? "signal" : tone(printed));
        if (clashes.includes(i)) c.put(3, x, "×", "signal");
      });

      let caption: string;
      if (fit === null) {
        const i = clashes[0];
        caption = `${p} instruction${p === 1 ? "" : "s"}: position ${i + 1} needs ${code[i]}, but this loop already prints ${pattern[i % p]} there.`;
        c.put(5, 0, `× ${p} is too short`, "signal");
      } else {
        caption = `${p} instructions fit: ${fit.replaceAll("?", "·")} (· can be any colour).`;
        c.put(5, 0, `fits with ${p}: ${fit.replaceAll("?", "·")}`, "pine");
        done.push([code, p]);
      }
      if (part === 1) {
        done.forEach(([d, n], j) => c.put(7 + j, 0, `${d.padEnd(longest)}  ${n}`, "frost"));
        c.put(7 + codes.length, 0, `total ${done.reduce((s, [, n]) => s + n, 0)}`, "lamp");
      }
      out.push(c.frame(caption));
    });
  }
  const total = done.reduce((s, [, n]) => s + n, 0);
  out.push({
    ...out[out.length - 1],
    caption:
      part === 1
        ? `Every barcode reprinted with ${total} instructions in total.`
        : `Glued into one barcode, the lines need only ${total} instructions: the pattern repeats.`,
  });
  return out;
}

export function Day4Replay({ trace }: { trace: Day4Trace }) {
  const build = useCallback((part: 1 | 2, cols: number) => frames(trace, part, cols), [trace]);
  return <Replay label="Searching for the shortest printer loop" build={build} fps={2} />;
}
