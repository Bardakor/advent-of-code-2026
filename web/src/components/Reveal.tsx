"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/ascii/useCols";

/**
 * Holds back its children's entrance until they scroll into view; the motion itself is CSS
 * keyed on data-reveal (see globals.css). Anything already on screen at load is left as it
 * is, so nothing the reader has seen ever disappears.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [state, setState] = useState<"still" | "waiting" | "shown">("still");

  useEffect(() => {
    if (reduced || !ref.current) return;
    let first = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false;
          if (entry.isIntersecting) observer.disconnect();
          else setState("waiting");
        } else if (entry.isIntersecting) {
          setState("shown");
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div ref={ref} data-reveal={state}>
      {children}
    </div>
  );
}
