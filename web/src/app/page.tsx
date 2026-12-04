import Link from "next/link";
import { FlapText } from "@/components/FlapText";
import { RouteMap } from "@/components/RouteMap";
import { Unlock } from "@/components/Unlock";
import { days, getDay, pad2, starCount, TOTAL_DAYS, YEAR } from "@/lib/data";

const ALL_DAYS = Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1);

export default function Home() {
  const stops = ALL_DAYS.map((day) => ({ day, stars: getDay(day)?.parts.length ?? 0 }));
  const nextDay = days.length + 1;

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-16 px-5 pb-10 sm:px-8">
      <section aria-labelledby="title" className="grid gap-8 pt-6">
        <RouteMap stops={stops} />
        <div className="grid gap-5">
          <h1 id="title" className="display text-[clamp(3.25rem,11vw,8rem)] text-snow">
            Advent of Code {YEAR}
          </h1>
          <p className="max-w-[60ch] text-base text-frost sm:text-lg">
            Twelve puzzles along one rail line. Each stop is solved in Python, then replayed here in ASCII so you
            can watch the solution work.
          </p>
          <p className="text-frost">
            <span className="text-lamp tabular-nums">{starCount}</span> of {TOTAL_DAYS * 2} stars collected.
          </p>
        </div>
      </section>

      <section aria-labelledby="departures" className="grid gap-5">
        <h2 id="departures" className="display text-4xl text-snow sm:text-5xl">
          Departures
        </h2>
        <ol className="grid border-y border-rail">
          {ALL_DAYS.map((day) => {
            const data = getDay(day);
            return (
              <li key={day} className="border-b border-rail/60 last:border-b-0">
                {data ? (
                  <Link
                    href={`/day/${day}`}
                    className="group grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 px-1 py-4 no-underline transition-colors hover:bg-night-2 focus-visible:bg-night-2 sm:grid-cols-[4.5rem_1fr_9rem_9rem_3rem] sm:px-3"
                  >
                    <span className="display text-3xl text-lamp">{pad2(day)}</span>
                    <span className="text-snow group-hover:underline">{data.title}</span>
                    <span className="text-right text-lamp sm:order-last" aria-label={`${data.parts.length} stars`}>
                      {"★".repeat(data.parts.length)}
                    </span>
                    {data.parts.map((p, i) => (
                      <span
                        key={p.part}
                        className="display col-start-2 text-2xl tabular-nums text-lamp sm:col-start-auto sm:text-right"
                      >
                        <span className="sr-only">Part {p.part}: </span>
                        <FlapText text={p.answer} delay={day * 120 + i * 60} />
                      </span>
                    ))}
                  </Link>
                ) : (
                  <div className="grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-x-4 px-1 py-4 sm:grid-cols-[4.5rem_1fr_auto] sm:px-3">
                    <span className="display text-3xl text-mute">{pad2(day)}</span>
                    <span className="text-frost">{day === nextDay ? "Next stop" : "Further down the line"}</span>
                    <span className="text-right text-sm text-frost">
                      <Unlock day={day} />
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
