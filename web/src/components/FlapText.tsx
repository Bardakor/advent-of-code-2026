"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/ascii/useCols";

const GLYPHS = "0123456789ABCDEFGHJKLMNPRSTUVWXYZ#*+=";

/**
 * Text that settles into place left to right, like a split-flap departure board.
 * It flips the first time it comes into view.
 */
export function FlapText({ text, delay = 0 }: { text: string; delay?: number }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduced || !ref.current) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      let frame = 0;
      timer = setInterval(() => {
        frame++;
        const settled = Math.max(0, Math.floor((frame - delay / 40) / 2));
        setShown(
          [...text]
            .map((ch, i) => (i < settled || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
            .join(""),
        );
        if (settled >= text.length) clearInterval(timer);
      }, 40);
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [text, delay, reduced]);

  return (
    <>
      <span ref={ref} aria-hidden="true">
        {reduced ? text : shown}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
