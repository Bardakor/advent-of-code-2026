import type { Metadata, Viewport } from "next";
import { Cascadia_Mono, Doto } from "next/font/google";
import Link from "next/link";
import { REPO, starCount, TOTAL_DAYS, YEAR } from "@/lib/data";
import "./globals.css";

const doto = Doto({ subsets: ["latin"], axes: ["ROND"], variable: "--font-doto" });
// symbols2 carries the box-drawing and block characters the ASCII stages are drawn with.
// Next has no metrics for it to size a fallback with; the CSS stack falls back to plain monospace.
const mono = Cascadia_Mono({ subsets: ["latin", "symbols2"], variable: "--font-mono-face", adjustFontFallback: false });

export const metadata: Metadata = {
  title: { default: `Advent of Code ${YEAR}`, template: `%s | Advent of Code ${YEAR}` },
  description: `Advent of Code ${YEAR} solved in Python, with every solution replayed as an ASCII animation.`,
};

export const viewport: Viewport = { themeColor: "#0e2033", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${doto.variable} ${mono.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-10 focus:bg-lamp focus:px-3 focus:py-2 focus:text-night"
        >
          Skip to content
        </a>
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link href="/" className="display text-2xl text-lamp no-underline">
            AoC {YEAR}
          </Link>
          <nav className="flex items-center gap-5 text-sm text-frost">
            <span className="tabular-nums">
              <span className="text-lamp">{starCount}</span>/{TOTAL_DAYS * 2} stars
            </span>
            <a href={REPO} className="underline hover:text-snow">
              Source
            </a>
          </nav>
        </header>
        <div id="main" className="flex-1">
          {children}
        </div>
        <footer className="mx-auto w-full max-w-6xl px-5 py-10 text-sm text-frost sm:px-8">
          Puzzles by Eric Wastl at{" "}
          <a href="https://adventofcode.com" className="underline hover:text-snow">
            adventofcode.com
          </a>
          . Puzzle inputs and text stay off this site and out of the repo, as the event asks.
        </footer>
      </body>
    </html>
  );
}
