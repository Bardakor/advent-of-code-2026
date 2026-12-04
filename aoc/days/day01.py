"""Day 1: Dusty Shed.

Count how often each container ID appears. Part 1 multiplies the three most common IDs and
part 2 the three least common. A tie across the cut-off would make the answer ambiguous, so
the solver refuses one rather than guessing.
"""

from collections import Counter
from math import prod

TITLE = "Dusty Shed"

# Original demo list for the site animation (not the puzzle's example).
DEMO = "12\n7\n31\n7\n12\n44\n7\n31\n12\n5\n7\n31\n44\n12\n7\n9\n31\n12\n"


def parse(text: str) -> list[int]:
    return [int(line) for line in text.split()]


def first_three(ranked: list[tuple[int, int]]) -> list[int]:
    """The first three IDs of a ranking, refusing a tie across the cut-off."""
    if len(ranked) > 3 and ranked[2][1] == ranked[3][1]:
        raise ValueError(f"tie for third place: {ranked[2]} and {ranked[3]}")
    return [id_ for id_, _ in ranked[:3]]


def most_common(ids: list[int]) -> list[int]:
    return first_three(Counter(ids).most_common())


def least_common(ids: list[int]) -> list[int]:
    return first_three(Counter(ids).most_common()[::-1])


def part1(text: str) -> int:
    return prod(most_common(parse(text)))


def part2(text: str) -> int:
    return prod(least_common(parse(text)))


def trace(text: str) -> dict:
    """The IDs in reading order; the site replays them as a growing tally."""
    ids = parse(text)
    return {"ids": ids, "most": most_common(ids), "least": least_common(ids)}


def stats(text: str) -> dict:
    ids = parse(text)
    counts = Counter(ids)
    return {
        "total": len(ids),
        "distinct": len(counts),
        "top": [{"id": i, "count": c} for i, c in counts.most_common(8)],
        "bottom": [{"id": i, "count": c} for i, c in counts.most_common()[:-9:-1]],
        # How many IDs occur exactly k times: shows how far both ends stand out.
        "occurrences": sorted(Counter(counts.values()).items()),
    }
