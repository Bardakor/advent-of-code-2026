"""Run solutions and export results for the site.

uv run python -m aoc run [DAY ...]   print answers for your inputs
uv run python -m aoc export          write web/src/data/days.json for the site
"""

import importlib
import inspect
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INPUTS = ROOT / "inputs"
WEB_DATA = ROOT / "web" / "src" / "data"
YEAR = 2026


def available_days() -> list[int]:
    return sorted(int(p.stem[3:]) for p in (ROOT / "aoc" / "days").glob("day[0-9][0-9].py"))


def solve(day: int) -> dict:
    """Answer every implemented part of a day on the real input, with timings."""
    module = importlib.import_module(f"aoc.days.day{day:02d}")
    text = (INPUTS / f"day{day:02d}.txt").read_text()
    parts = {}
    for part in (1, 2):
        fn = getattr(module, f"part{part}", None)
        if fn is None:
            continue
        start = time.perf_counter()
        answer = fn(text)
        parts[part] = {"answer": answer, "ms": round((time.perf_counter() - start) * 1000, 3)}
    return {"module": module, "text": text, "parts": parts}


def run(days: list[int]) -> None:
    for day in days:
        result = solve(day)
        for part, r in result["parts"].items():
            print(f"day {day:2d} part {part}: {r['answer']}  ({r['ms']} ms)")


def export() -> None:
    """Answers, a demo trace and aggregate stats per day. Raw inputs never leave inputs/."""
    days = []
    for day in available_days():
        if not (INPUTS / f"day{day:02d}.txt").exists():
            print(f"day {day:2d}: no input, skipped")
            continue
        result = solve(day)
        module = result["module"]
        days.append(
            {
                "day": day,
                "title": module.TITLE,
                "url": f"https://adventofcode.com/{YEAR}/day/{day}",
                "notes": inspect.cleandoc(module.__doc__.split("\n", 1)[1]),
                "parts": [
                    {"part": p, "answer": str(r["answer"]), "ms": r["ms"]}
                    for p, r in result["parts"].items()
                ],
                "demo": {"input": module.DEMO, "trace": module.trace(module.DEMO)},
                "stats": module.stats(result["text"]),
                "source": inspect.getsource(module),
            }
        )
        print(f"day {day:2d}: exported")
    WEB_DATA.mkdir(parents=True, exist_ok=True)
    out = WEB_DATA / "days.json"
    out.write_text(json.dumps({"year": YEAR, "days": days}, indent=1) + "\n")
    print(f"wrote {out.relative_to(ROOT)}")


if __name__ == "__main__":
    command, *args = sys.argv[1:] or ["run"]
    if command == "run":
        run([int(a) for a in args] or available_days())
    elif command == "export":
        export()
    else:
        sys.exit(__doc__)
