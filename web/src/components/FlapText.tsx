"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/components/ascii/useCols";

const GLYPHS = "0123456789ABCDEFGHJKLMNPRSTUVWXYZ#*+=";

/** Text that settles into place left to right, like a split-flap departure board. */
export function FlapText({ text, delay = 0 }: { text: string; delay?: number }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const timer = setInterval(() => {
      frame++;
      const settled = Math.max(0, Math.floor((frame - delay / 40) / 2));
      setShown(
        [...text]
          .map((ch, i) => (i < settled || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (settled >= text.length) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [text, delay, reduced]);

  return (
    <>
      <span aria-hidden="true">{reduced ? text : shown}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}
