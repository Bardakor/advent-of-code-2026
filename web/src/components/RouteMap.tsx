"use client";

import { useEffect, useRef, useState } from "react";
import { AsciiLines } from "@/components/ascii/AsciiLines";
import { useCols, useReducedMotion } from "@/components/ascii/useCols";
import { Canvas, type Tone } from "@/lib/canvas";
import { pad2 } from "@/lib/data";

// Two wagons and an engine, facing right. Every row is the same width.
const TRAIN = [
  " ____   ____   ___||__  ",
  "|    | |    | |  []   \\ ",
  "|____|=|____|=|_______|>",
  " o  o   o  o   (o) (o)  ",
];
const TRAIN_W = TRAIN[0].length;
const CHIMNEY = 18;
const SMOKE = ["  .", " o ", "O  ", "   "];

export type Stop = { day: number; stars: number };

/**
 * The rail line as ASCII: twelve stations, the train rolling in to the last day solved.
 * It arrives once on load; with reduced motion it is already waiting at the platform.
 */
export function RouteMap({ stops }: { stops: Stop[] }) {
  const box = useRef<HTMLDivElement>(null);
  const cols = useCols(box);
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);

  // Whole-column spacing keeps the gaps between stations even; the leftover columns centre the line.
  const spacing = Math.floor((cols - 2) / stops.length);
  const left = Math.floor((cols - spacing * (stops.length - 1)) / 2);
  const stationX = (i: number) => left + spacing * i;
  const latest = Math.max(0, ...stops.filter((s) => s.stars > 0).map((s) => s.day));
  const target = latest ? stationX(latest - 1) - (TRAIN_W - 2) : -TRAIN_W;
  const start = -TRAIN_W;
  const travel = target - start;

  // Travel one column per tick, easing into the platform; then puff smoke for a while and stop.
  const limit = travel + 160;
  useEffect(() => {
    if (reduced || tick >= limit) return;
    const timer = setTimeout(() => setTick(tick + 1), 45);
    return () => clearTimeout(timer);
  }, [reduced, tick, limit]);

  const arrived = reduced || tick >= travel;
  const x = arrived ? target : start + Math.round(travel * (1 - (1 - tick / travel) ** 2));
  const puffing = !reduced && tick < limit;

  const c = new Canvas(8, cols);
  if (puffing) {
    const phase = Math.floor(tick / 6) % SMOKE.length;
    c.put(0, x + CHIMNEY - 1, SMOKE[phase], "frost");
  }
  TRAIN.forEach((row, r) => c.put(1 + r, x, row, r === 3 ? "frost" : "lamp"));
  c.put(5, 0, "═".repeat(cols), "dim");
  stops.forEach((s, i) => {
    const sx = stationX(i);
    const tone: Tone = s.stars ? "lamp" : "dim";
    c.put(5, sx, "╤", tone);
    c.put(6, sx - 1, pad2(s.day), tone);
    c.put(7, sx - 1, "*".repeat(s.stars).padEnd(2, "·"), s.stars ? "lamp" : "dim");
  });

  return (
    <div ref={box} className="min-w-0 overflow-hidden text-[11px] sm:text-[14px] lg:text-[16px]">
      <pre
        className="ascii"
        role="img"
        aria-label={`Route map: ${stops.length} stations, the train is at day ${latest} with ${stops.reduce((n, s) => n + s.stars, 0)} stars collected.`}
      >
        <AsciiLines lines={c.lines()} />
      </pre>
    </div>
  );
}
