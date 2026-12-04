"use client";

import { useSyncExternalStore } from "react";
import { pad2, unlockTime } from "@/lib/data";

/** The current second, as an external store; null while prerendering. */
function useNow(): number | null {
  return useSyncExternalStore(
    (onTick) => {
      const timer = setInterval(onTick, 1000);
      return () => clearInterval(timer);
    },
    () => Math.floor(Date.now() / 1000) * 1000,
    () => null,
  );
}

/**
 * When a locked day opens. The static page shows the date; once running in the browser
 * it counts down for the next puzzle, or says the day is open.
 */
export function Unlock({ day }: { day: number }) {
  const now = useNow();
  const at = unlockTime(day);
  if (now === null) return <>Dec {day}</>;
  const left = at - now;
  if (left <= 0) return <span className="text-snow">Open, not solved yet</span>;
  if (left > 24 * 3600 * 1000) return <>Dec {day}</>;
  const s = Math.floor(left / 1000);
  return (
    <span className="tabular-nums text-frost">
      Opens in {pad2(Math.floor(s / 3600))}:{pad2(Math.floor(s / 60) % 60)}:{pad2(s % 60)}
    </span>
  );
}
