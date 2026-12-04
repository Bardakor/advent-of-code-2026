# Advent of Code 2026

Solutions to [Advent of Code 2026](https://adventofcode.com/2026) in Python, and a Next.js site
that replays each solution as an ASCII animation.

| Day | Puzzle | Part 1 | Part 2 |
| --- | --- | --- | --- |
| 1 | Dusty Shed | ★ | ★ |
| 2 | Fulminating Farmland | ★ | ★ |
| 3 | Foggy Forest | ★ | ★ |
| 4 | Perilous Pier | ★ | ★ |

## How it fits together

```
inputs/dayNN.txt ──> aoc/days/dayNN.py ──> python -m aoc export ──> web/src/data/days.json ──> web/
  (private)             part1, part2           answers, timings,          read at build time      Next.js site
                        trace, stats           demo traces, stats
```

- `aoc/days/dayNN.py` holds one day: `part1` and `part2` solve it; `trace` records the steps the
  site animates, run on a small `DEMO` input written for the site; `stats` summarises the real
  input; the module docstring becomes the notes on the day's page.
- `tests/` checks every day against the puzzle's examples, and days 3 and 4 against brute force
  on random inputs.
- `web/` is a static Next.js 16 site. Each day has a replay player (play, pause, step, scrub,
  speed; space and the arrow keys work too), charts of the real input, and the solution source.

## Running it

Requires [uv](https://docs.astral.sh/uv/) and [pnpm](https://pnpm.io/).

```bash
uv sync
uv run python -m aoc run          # answers for every day with an input
uv run python -m aoc run 3        # one day
uv run pytest
uv run python -m aoc export       # refresh web/src/data/days.json
```

```bash
cd web
pnpm install
pnpm dev                          # http://localhost:3000
pnpm build
```

## Adding a day

1. Save the input as `inputs/dayNN.txt`.
2. Write `aoc/days/dayNN.py` with `TITLE`, `DEMO`, `part1`, `part2`, `trace` and `stats`, and a
   docstring whose first line is `Day N: Title.`
3. Add the examples to `puzzles/examples.json` and run `uv run pytest`.
4. Run `uv run python -m aoc export`.
5. Add `web/src/components/days/DayNReplay.tsx` and a `DayNStats` in `stats.tsx`, then register
   both in `web/src/components/days/registry.tsx`.

## Inputs stay private

Advent of Code asks that puzzle inputs and puzzle text are not shared, so `inputs/` and
`puzzles/` are git-ignored. The site shows only answers and counts derived from the input, and
its animations run on demo inputs written for this repo.
