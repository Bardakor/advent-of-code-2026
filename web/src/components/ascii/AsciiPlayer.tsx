"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import type { Beat, Scene } from "@/lib/canvas";
import { AsciiPicture } from "./AsciiPicture";
import { useReducedMotion } from "./useCols";

const SPEEDS = [0.5, 1, 2, 4];

/** When each beat ends, in seconds from the start. */
const endsOf = (beats: Beat[]) => beats.reduce<number[]>((ends, b) => [...ends, (ends.at(-1) ?? 0) + b.seconds], []);

/** The beat a moment belongs to (a beat owns its last instant) and how far through it that is. */
function locate(ends: number[], time: number) {
  const beat = Math.max(0, ends.findIndex((end) => time <= end));
  const start = beat ? ends[beat - 1] : 0;
  return { beat, progress: ends[beat] > start ? (time - start) / (ends[beat] - start) : 1 };
}

/**
 * Plays a scene on the animation clock, so motion is drawn every frame rather than
 * once a step. Starts when scrolled into view; with reduced motion it opens on the
 * finished picture and waits for the reader. Stepping plays one beat and stops.
 */
export function AsciiPlayer({ scene, label }: { scene: Scene; label: string }) {
  const reduced = useReducedMotion();
  const ends = useMemo(() => endsOf(scene.beats), [scene]);
  const total = ends[ends.length - 1];
  const [time, setTime] = useState(0);
  // Where playback is heading; null while paused.
  const [target, setTarget] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const [speed, setSpeed] = useState(1);
  const clock = useRef(0); // the same time, for the animation loop to read
  const root = useRef<HTMLDivElement>(null);

  // Reduced motion shows the finished picture until the reader takes the controls.
  const shown = reduced && !touched ? total : time;
  const { beat, progress } = locate(ends, shown);
  const running = target !== null;

  useEffect(() => {
    if (reduced || !root.current) return;
    // Start once, the first time the stage is mostly on screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setTarget(total);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [reduced, total]);

  useEffect(() => {
    if (target === null) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      // Cap the step so a backgrounded tab resumes where it left off rather than skipping ahead.
      const next = Math.min(target, clock.current + Math.min(0.1, (now - last) / 1000) * speed);
      last = now;
      clock.current = next;
      setTime(next);
      if (next < target) frame = requestAnimationFrame(tick);
      else setTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, speed]);

  const seek = (t: number) => {
    clock.current = t;
    setTime(t);
  };
  const jump = (t: number) => {
    setTouched(true);
    setTarget(null);
    seek(Math.min(total, Math.max(0, t)));
  };
  const toggle = () => {
    setTouched(true);
    if (running) return setTarget(null);
    seek(shown >= total ? 0 : shown);
    setTarget(total);
  };
  const step = (direction: 1 | -1) => {
    if (direction < 0) return jump(beat ? ends[beat - 1] : 0);
    // Play the rest of this beat, or all of the next one when this one is finished.
    const to = progress < 1 ? ends[beat] : ends[Math.min(beat + 1, ends.length - 1)];
    setTouched(true);
    seek(shown);
    if (reduced) {
      setTarget(null);
      seek(to);
    } else setTarget(to);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === " " && e.target instanceof HTMLButtonElement) return; // the button's own click
    if (e.key === " " || e.key === "k") toggle();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else return;
    e.preventDefault();
  };

  const playLabel = running ? "❚❚ pause" : shown >= total ? "▶ replay" : "▶ play";

  return (
    <div ref={root} onKeyDown={onKey} className="grid gap-3">
      <div className="overflow-x-auto rounded-sm border border-rail bg-night-2 px-4 py-4 [--stage:var(--color-night-2)] sm:px-6 sm:py-5">
        <pre
          role="img"
          aria-label={`${label}, step ${beat + 1} of ${scene.beats.length}`}
          className="ascii text-[13px] sm:text-[15px]"
        >
          <AsciiPicture picture={scene.draw(beat, progress, shown)} />
        </pre>
      </div>
      <p aria-live={running ? "off" : "polite"} className="min-h-[3.2em] text-frost">
        <span className="text-snow tabular-nums">
          {beat + 1}/{scene.beats.length}
        </span>{" "}
        {scene.beats[beat].caption}
      </p>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm" role="group" aria-label={`${label} controls`}>
        <Control onClick={() => jump(0)} label="Back to the start">|◀</Control>
        <Control onClick={() => step(-1)} label="Previous step">◀</Control>
        <Control onClick={toggle} label={running ? "Pause" : "Play"} wide>
          {playLabel}
        </Control>
        <Control onClick={() => step(1)} label="Next step">▶</Control>
        <Control onClick={() => jump(total)} label="Jump to the end">▶|</Control>
        <input
          type="range"
          min={0}
          max={total}
          step="any"
          value={shown}
          onChange={(e) => jump(Number(e.target.value))}
          aria-label="Position in the replay"
          aria-valuetext={`Step ${beat + 1} of ${scene.beats.length}`}
          className="mx-2 h-6 min-w-24 flex-1 accent-lamp"
        />
        <Control onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} label={`Speed ${speed}x, change`}>
          {speed}×
        </Control>
      </div>
    </div>
  );
}

function Control({
  onClick,
  label,
  wide,
  children,
}: {
  onClick: () => void;
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`h-10 rounded-sm border border-rail px-3 text-frost transition-[color,border-color,background-color,scale] duration-150 ease-out hover:border-frost hover:text-snow active:scale-95 active:bg-rail ${wide ? "min-w-[7.5rem]" : "min-w-10"}`}
    >
      {children}
    </button>
  );
}
