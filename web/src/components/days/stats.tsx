import type { CSSProperties } from "react";
import { Bars, Fact } from "@/components/ascii/Bars";
import { Reveal } from "@/components/Reveal";
import type { Tone } from "@/lib/canvas";

const n = (x: number) => x.toLocaleString("en-US");

type Pairs = [number, number][];

export type Day1Stats = {
  total: number;
  distinct: number;
  top: { id: number; count: number }[];
  bottom: { id: number; count: number }[];
  occurrences: Pairs;
};

export function Day1Stats({ s }: { s: Day1Stats }) {
  return (
    <>
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <Fact label="IDs in the list" value={n(s.total)} />
        <Fact label="Different IDs" value={n(s.distinct)} />
      </dl>
      <div className="grid gap-8 md:grid-cols-2">
        <Bars
          title="Most common IDs"
          rows={s.top.map((t, i) => ({ label: String(t.id), value: t.count, tone: i < 3 ? "lamp" : "frost" }))}
        />
        <Bars
          title="Least common IDs"
          rows={s.bottom.map((t, i) => ({ label: String(t.id), value: t.count, tone: i < 3 ? "pine" : "frost" }))}
        />
      </div>
      <Bars
        title="How many IDs appear exactly k times"
        rows={s.occurrences.map(([k, count]) => ({ label: `k=${k}`, value: count }))}
      />
    </>
  );
}

export type Day2Stats = {
  instructions: number;
  distance: number;
  rearrangedDistance: number;
  hops: Pairs;
  rearrangedHops: Pairs;
  colors: [string, number][];
};

export function Day2Stats({ s }: { s: Day2Stats }) {
  const hopRows = (pairs: Pairs, tone: Tone) =>
    [1, 2, 3, 4, 5, 6].map((h) => ({ label: `+${h}`, value: pairs.find(([k]) => k === h)?.[1] ?? 0, tone }));
  return (
    <>
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <Fact label="Instructions" value={n(s.instructions)} />
        <Fact label="Distance as written" value={n(s.distance)} />
        <Fact label="Distance rearranged" value={n(s.rearrangedDistance)} />
      </dl>
      <div className="grid gap-8 md:grid-cols-2">
        <Bars title="Hop lengths as written" rows={hopRows(s.hops, "frost")} />
        <Bars title="Hop lengths rearranged" rows={hopRows(s.rearrangedHops, "lamp")} />
      </div>
      <Bars
        title="Instructions by colour"
        rows={s.colors.map(([c, count]) => ({ label: c, value: count, tone: c as Tone }))}
      />
    </>
  );
}

export type Day3Stats = {
  size: [number, number];
  trees: number;
  upright: number;
  squares: number;
  bySide2: Pairs;
  heat: number[][];
};

const SHADES = " ·░▒▓█";

export function Day3Stats({ s }: { s: Day3Stats }) {
  const max = Math.max(...s.heat.flat());
  const centre = (s.heat.length - 1) / 2;
  const common = [...s.bySide2].sort((a, b) => b[1] - a[1]).slice(0, 10).sort((a, b) => a[0] - b[0]);
  return (
    <>
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <Fact label="Map" value={`${s.size[0]}×${s.size[1]}`} />
        <Fact label="Trees" value={n(s.trees)} />
        <Fact label="Upright squares" value={n(s.upright)} />
        <Fact label="All squares" value={n(s.squares)} />
      </dl>
      <div className="grid gap-8 md:grid-cols-2">
        <Reveal>
          <figure className="grid gap-2">
            <figcaption className="text-frost">Where the squares are centred</figcaption>
            <pre className="ascii t-lamp text-[12px] leading-[1] sm:text-[13px]" aria-label="Heat map of square centres across the map">
              {s.heat.map((row, y) => (
                <span key={y}>
                  {row.map((v, x) =>
                    // Cells bloom outwards from the middle of the map.
                    v ? (
                      <span key={x} className="bloom" style={{ "--d": `${Math.hypot(x - centre, y - centre) * 30}ms` } as CSSProperties}>
                        {SHADES[Math.ceil((v / max) * (SHADES.length - 1))].repeat(2)}
                      </span>
                    ) : (
                      "  "
                    ),
                  )}
                  {"\n"}
                </span>
              ))}
            </pre>
          </figure>
        </Reveal>
        <Bars
          title="Most frequent side lengths"
          rows={common.map(([side2, count]) => ({
            label: Number.isInteger(Math.sqrt(side2)) ? String(Math.sqrt(side2)) : `√${side2}`,
            value: count,
            tone: "frost",
          }))}
          width={20}
        />
      </div>
    </>
  );
}

export type Day4Stats = {
  barcodes: number;
  total: number;
  byLength: Pairs;
  byPeriod: Pairs;
  unknownShare: number;
  joinedLength: number;
  joinedPeriod: number;
  joinedFree: number;
};

export function Day4Stats({ s }: { s: Day4Stats }) {
  return (
    <>
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <Fact label="Barcodes" value={n(s.barcodes)} />
        <Fact label="Unreadable" value={`${(s.unknownShare * 100).toFixed(1)}%`} />
        <Fact label="Joined length" value={n(s.joinedLength)} />
        <Fact label="Joined loop" value={n(s.joinedPeriod)} />
      </dl>
      <div className="grid gap-8 md:grid-cols-2">
        <Bars title="Barcodes by length" rows={s.byLength.map(([len, c]) => ({ label: String(len), value: c, tone: "frost" }))} />
        <Bars
          title="Barcodes by shortest loop"
          rows={s.byPeriod.map(([p, c]) => ({ label: String(p), value: c, tone: "lamp" }))}
        />
      </div>
      <p className="max-w-[68ch] text-frost">
        Joined together, the barcode repeats every {n(s.joinedPeriod)} colours, and {n(s.joinedFree)} of those{" "}
        {n(s.joinedPeriod)} instructions are never pinned down: any colour works there.
      </p>
    </>
  );
}
