"use client";

import { useEffect, useRef, useState } from "react";
import { AsciiPicture } from "@/components/ascii/AsciiPicture";
import { useCols, useReducedMotion } from "@/components/ascii/useCols";
import { Canvas, type Tone } from "@/lib/canvas";
import { pad2 } from "@/lib/data";
import { clamp, easeOut } from "@/lib/motion";

// Two wagons and an engine, facing right. Every row is the same width.
const TRAIN = [
  " ____   ____   ___||__  ",
  "|    | |    | |  []   \\ ",
  "|____|=|____|=|_______|>",
  " o  o   o  o   (o) (o)  ",
];
const TRAIN_W = TRAIN[0].length;
const CHIMNEY = 18; // where smoke leaves, within the train
const HUBS = [16, 20]; // the engine's wheel hubs, within the bottom row
const SPOKES = "|/-\\"; // a wheel turning clockwise, as the train rolls right

const SKY = 3; // rows of sky above the train, for the smoke
const TRACK = SKY + TRAIN.length;
const ARRIVAL = 3.4; // seconds to pull in
const PUFF_LIFE = 1.8; // seconds a puff of smoke lasts
const IDLE = 5; // seconds the engine keeps steaming at the platform
// Puffs come quickly while the train is moving and lazily once it has stopped.
const PUFFS = [
  ...Array.from({ length: Math.floor(ARRIVAL / 0.2) }, (_, k) => k * 0.2),
  ...Array.from({ length: Math.floor(IDLE / 0.6) }, (_, k) => ARRIVAL + k * 0.6),
];
const END = ARRIVAL + IDLE + PUFF_LIFE;

export type Stop = { day: number; stars: number };

/**
 * The rail line as ASCII: twelve stations, and the train pulling in to the last day solved,
 * lighting each solved station as it passes. Runs once on load; with reduced motion the
 * train is already waiting at the platform.
 */
export function RouteMap({ stops }: { stops: Stop[] }) {
  const box = useRef<HTMLDivElement>(null);
  const cols = useCols(box);
  const reduced = useReducedMotion();
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = (now - start) / 1000;
      setTime(t);
      if (t < END) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  // Whole-column spacing keeps the gaps between stations even; the leftover columns centre the line.
  const spacing = Math.floor((cols - 2) / stops.length);
  const left = Math.floor((cols - spacing * (stops.length - 1)) / 2);
  const stationX = (i: number) => left + spacing * i;
  const latest = Math.max(0, ...stops.filter((s) => s.stars > 0).map((s) => s.day));
  const start = -TRAIN_W;
  const target = latest ? stationX(latest - 1) - (TRAIN_W - 2) : start;
  const at = (t: number) => start + (target - start) * easeOut(clamp(t / ARRIVAL));
  const now = reduced ? ARRIVAL + END : time;
  const x = at(now);

  const c = new Canvas(TRACK + 3, cols);
  c.put(TRACK, 0, "═".repeat(cols), "dim");
  stops.forEach((s, i) => {
    const sx = stationX(i);
    // A solved station lights up once the engine has reached it.
    const tone: Tone = s.stars && x + TRAIN_W - 2 >= sx ? "lamp" : "dim";
    c.put(TRACK, sx, "╤", tone);
    c.put(TRACK + 1, sx - 1, pad2(s.day), tone);
    c.put(TRACK + 2, sx - 1, "*".repeat(s.stars).padEnd(2, "·"), tone);
  });

  // Smoke rises from where the chimney was when it puffed, swelling and thinning as it climbs.
  for (const born of PUFFS) {
    const age = (now - born) / PUFF_LIFE;
    if (age < 0 || age >= 1) continue;
    c.sprite(SKY - 0.6 - age * 2.2, at(born) + CHIMNEY - age * 1.5, age < 0.25 ? "." : age < 0.55 ? "o" : "O", {
      tone: "frost",
      opacity: 1 - age,
      cover: false,
    });
  }
  // The engine's spokes turn with the distance travelled.
  const spoke = SPOKES[Math.floor((x - start) / 1.5) % SPOKES.length];
  const wheels = [...TRAIN[3]].map((ch, i) => (HUBS.includes(i) ? spoke : ch)).join("");
  [...TRAIN.slice(0, 3), wheels].forEach((row, r) => c.sprite(SKY + r, x, row, { tone: r === 3 ? "frost" : "lamp" }));

  return (
    <div ref={box} className="min-w-0 overflow-hidden text-[11px] [--stage:var(--color-night)] sm:text-[14px] lg:text-[16px]">
      <pre
        className="ascii"
        role="img"
        aria-label={`Route map: ${stops.length} stations, the train is at day ${latest} with ${stops.reduce((n, s) => n + s.stars, 0)} stars collected.`}
      >
        <AsciiPicture picture={c.picture()} />
      </pre>
    </div>
  );
}
