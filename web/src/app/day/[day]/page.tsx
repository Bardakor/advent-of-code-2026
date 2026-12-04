import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VIEWS } from "@/components/days/registry";
import { FlapText } from "@/components/FlapText";
import { days, getDay, pad2, REPO } from "@/lib/data";
import { highlightPython } from "@/lib/highlight";

export function generateStaticParams() {
  return days.map((d) => ({ day: String(d.day) }));
}

export async function generateMetadata({ params }: PageProps<"/day/[day]">): Promise<Metadata> {
  const data = getDay(Number((await params).day));
  return data ? { title: `Day ${data.day}: ${data.title}`, description: data.notes.split(". ")[0] + "." } : {};
}

/** The shell renders straight away; the day itself resolves inside Suspense, so one prefetch serves every day link. */
export default function DayPage({ params }: PageProps<"/day/[day]">) {
  return (
    <main className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-16 px-5 pb-10 sm:px-8">
      <Suspense fallback={<p className="pt-4 text-frost">Pulling into the station…</p>}>
        <Day params={params} />
      </Suspense>
    </main>
  );
}

async function Day({ params }: { params: PageProps<"/day/[day]">["params"] }) {
  const data = getDay(Number((await params).day));
  const view = data && VIEWS[data.day];
  if (!data || !view) notFound();

  const prev = getDay(data.day - 1);
  const next = getDay(data.day + 1);
  const file = `aoc/days/day${pad2(data.day)}.py`;
  const code = await highlightPython(data.source);

  return (
    <>
      <nav aria-label="Days" className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-frost">
        <Link href="/" className="underline hover:text-snow">
          All stops
        </Link>
        <span className="flex gap-5">
          {prev && (
            <Link href={`/day/${prev.day}`} className="underline hover:text-snow">
              Day {prev.day}: {prev.title}
            </Link>
          )}
          {next && (
            <Link href={`/day/${next.day}`} className="underline hover:text-snow">
              Day {next.day}: {next.title}
            </Link>
          )}
        </span>
      </nav>

      <header className="grid gap-6">
        <p className="display text-3xl text-lamp">Day {pad2(data.day)}</p>
        <h1 className="display text-[clamp(2.75rem,9vw,6.5rem)] text-snow">{data.title}</h1>
        <p className="max-w-[68ch] text-base text-frost sm:text-lg">{data.notes}</p>
        <dl className="flex flex-wrap gap-x-14 gap-y-6">
          {data.parts.map((p, i) => (
            <div key={p.part} className="grid gap-1">
              <dt className="text-frost">Part {p.part}</dt>
              <dd className="display text-4xl tabular-nums text-lamp sm:text-5xl">
                <FlapText text={p.answer} delay={i * 240} />
              </dd>
              <dd className="text-sm text-frost">ran in {p.ms < 1 ? p.ms.toFixed(2) : p.ms.toFixed(1)} ms</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm">
          <a href={data.url} className="text-frost underline hover:text-snow">
            Read the puzzle on adventofcode.com
          </a>
        </p>
      </header>

      <section aria-labelledby="replay" className="grid gap-5">
        <div className="grid gap-2">
          <h2 id="replay" className="display text-4xl text-snow">
            Replay
          </h2>
          <p className="max-w-[68ch] text-frost">
            The solver run step by step on a small demo input made for this page. Press space to pause, and the
            arrow keys to step.
          </p>
        </div>
        {view.replay(data)}
      </section>

      <section aria-labelledby="input" className="grid gap-8">
        <div className="grid gap-2">
          <h2 id="input" className="display text-4xl text-snow">
            The real input
          </h2>
          <p className="max-w-[68ch] text-frost">
            Counts derived from the actual puzzle input. The input itself stays private.
          </p>
        </div>
        {view.stats(data)}
      </section>

      <section aria-labelledby="solution" className="grid gap-2">
        <h2 id="solution" className="display text-4xl text-snow">
          Solution
        </h2>
        <p className="text-frost">
          <a href={`${REPO}/blob/main/${file}`} className="underline hover:text-snow">
            {file}
          </a>
        </p>
        <div className="code min-w-0 border-y border-rail" dangerouslySetInnerHTML={{ __html: code }} />
      </section>
    </>
  );
}
