"use client";

import { useMemo, useRef, useState } from "react";
import type { Frame } from "@/lib/canvas";
import { AsciiPlayer } from "./AsciiPlayer";
import { useCols } from "./useCols";

/**
 * A replay with a part 1 / part 2 switch. `build` turns a part and the available width
 * (in characters) into frames, so stages can reflow on narrow screens.
 */
export function Replay({
  label,
  build,
  fps,
}: {
  label: string;
  build: (part: 1 | 2, cols: number) => Frame[];
  fps?: number;
}) {
  const [part, setPart] = useState<1 | 2>(1);
  const box = useRef<HTMLDivElement>(null);
  const cols = useCols(box);
  // The stage has 1-1.5rem of padding a side; leave room for it.
  const frames = useMemo(() => build(part, cols - 5), [build, part, cols]);

  return (
    <div ref={box} className="grid min-w-0 gap-4 text-[13px] sm:text-[15px]">
      <div role="radiogroup" aria-label="Which part to replay" className="flex gap-2 font-mono text-sm">
        {([1, 2] as const).map((p) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={part === p}
            onClick={() => setPart(p)}
            className={`h-10 rounded-sm border px-4 transition-colors ${
              part === p ? "border-lamp text-lamp" : "border-rail text-frost hover:border-frost hover:text-snow"
            }`}
          >
            Part {p}
          </button>
        ))}
      </div>
      {/* Keyed so a new part or width starts a fresh replay. */}
      <AsciiPlayer key={`${part}:${cols}`} frames={frames} fps={fps} label={`${label}, part ${part}`} />
    </div>
  );
}
