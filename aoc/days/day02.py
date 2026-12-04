"""Day 2: Fulminating Farmland.

Waypoints repeat r o y g b v forever, and the robot hops to the next waypoint of the colour
it is told. Only the colour it stands on matters, so each hop is (target - here - 1) mod 6 + 1.
Part 2 reorders the program greedily: before each hop, spend the remaining colour that moves
furthest, counting down from a full lap of 6.
"""

from collections import Counter
from itertools import pairwise

TITLE = "Fulminating Farmland"
COLORS = "roygbv"

# Original demo program for the site animation (not the puzzle's example).
DEMO = "gyrvbobgrrvy\n"


def positions(text: str) -> list[int]:
    """Absolute waypoint index after each instruction, starting from red at 0."""
    pos, out = 0, [0]
    for c in text.strip():
        # Distance to the next waypoint of colour c, strictly ahead: 1..6.
        pos += (COLORS.index(c) - pos - 1) % 6 + 1
        out.append(pos)
    return out


def rearrange(text: str) -> str:
    """Greedy reordering: always use the remaining colour that moves the robot furthest."""
    left = Counter(text.strip())
    here, out = 0, []  # index in COLORS of the waypoint the robot stands on
    for _ in range(left.total()):
        # Distance 6 lands on the current colour again, 5 on the one before it, and so on.
        c = next(c for d in range(6, 0, -1) if left[c := COLORS[(here + d) % 6]])
        left[c] -= 1
        here = COLORS.index(c)
        out.append(c)
    return "".join(out)


def part1(text: str) -> int:
    return positions(text)[-1]


def part2(text: str) -> int:
    return positions(rearrange(text))[-1]


def trace(text: str) -> dict:
    program = rearrange(text)
    return {
        "program": text.strip(),
        "positions": positions(text),
        "rearranged": program,
        "rearrangedPositions": positions(program),
    }


def hop_counts(pos: list[int]) -> list[tuple[int, int]]:
    return sorted(Counter(b - a for a, b in pairwise(pos)).items())


def stats(text: str) -> dict:
    before, after = positions(text), positions(rearrange(text))
    return {
        "instructions": len(before) - 1,
        "distance": before[-1],
        "rearrangedDistance": after[-1],
        "hops": hop_counts(before),
        "rearrangedHops": hop_counts(after),
        "colors": [[c, text.count(c)] for c in COLORS],
    }
