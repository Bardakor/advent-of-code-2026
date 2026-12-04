"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { Frame } from "@/lib/canvas";
import { AsciiLines } from "./AsciiLines";
import { useReducedMotion } from "./useCols";

const SPEEDS = [0.5, 1, 2, 4];

/**
 * Plays a list of ASCII frames with step controls. Starts when scrolled into view;
 * with reduced motion it opens on the final frame and waits for the reader.
 */
export function AsciiPlayer({ frames, fps = 3, label }: { frames: Frame[]; fps?: number; label: string }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [touched, setTouched] = useState(false);
  const [speed, setSpeed] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const last = frames.length - 1;
  // Reduced motion shows the finished state until the reader starts stepping.
  const shown = reduced && !touched ? last : Math.min(index, last);
  const running = playing && shown < last;

  useEffect(() => {
    if (reduced || !root.current) return;
    // Start once, the first time the stage is mostly on screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlaying(true);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex(shown + 1), 1000 / (fps * speed));
    return () => clearTimeout(timer);
  }, [running, shown, fps, speed]);

  const go = (i: number) => {
    setTouched(true);
    setPlaying(false);
    setIndex(Math.min(last, Math.max(0, i)));
  };
  const toggle = () => {
    setTouched(true);
    if (running) return setPlaying(false);
    setIndex(shown >= last ? 0 : shown);
    setPlaying(true);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === " " || e.key === "k") toggle();
    else if (e.key === "ArrowRight") go(shown + 1);
    else if (e.key === "ArrowLeft") go(shown - 1);
    else return;
    e.preventDefault();
  };

  const frame = frames[shown];

  return (
    <div ref={root} onKeyDown={onKey} className="grid gap-3">
      <div className="overflow-x-auto rounded-sm border border-rail bg-night-2 px-4 py-4 sm:px-6 sm:py-5">
        <pre role="img" aria-label={`${label}, step ${shown + 1} of ${frames.length}`} className="ascii text-[13px] sm:text-[15px]">
          <AsciiLines lines={frame.lines} />
        </pre>
      </div>
      <p aria-live={running ? "off" : "polite"} className="min-h-[3.2em] text-frost">
        <span className="text-snow tabular-nums">
          {shown + 1}/{frames.length}
        </span>{" "}
        {frame.caption}
      </p>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm" role="group" aria-label={`${label} controls`}>
        <Control onClick={() => go(0)} label="Back to the start">|◀</Control>
        <Control onClick={() => go(shown - 1)} label="Previous step">◀</Control>
        <Control onClick={toggle} label={running ? "Pause" : "Play"} wide>
          {running ? "❚❚ pause" : "▶ play"}
        </Control>
        <Control onClick={() => go(shown + 1)} label="Next step">▶</Control>
        <Control onClick={() => go(last)} label="Jump to the end">▶|</Control>
        <input
          type="range"
          min={0}
          max={last}
          value={shown}
          onChange={(e) => go(Number(e.target.value))}
          aria-label="Step"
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
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`h-10 rounded-sm border border-rail px-3 text-frost transition-colors hover:border-frost hover:text-snow active:bg-rail ${wide ? "min-w-[7.5rem]" : "min-w-10"}`}
    >
      {children}
    </button>
  );
}
