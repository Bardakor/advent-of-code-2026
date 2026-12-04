"""Day 3: Foggy Forest.

Count squares with a tree on every corner. Every pair of trees is tried as one edge; turning
that edge 90 degrees gives the other two corners. A square is counted once, by its one edge
that points down and to the right. Part 1 keeps the upright squares, whose counted edge
points straight down; part 2 counts them all.
"""

from collections import Counter

TITLE = "Foggy Forest"

# Original demo map for the site animation (not one of the puzzle's examples).
DEMO = """\
#..#..###.
..#.......
.....##.##
#..#......
#...#..#..
.#......#.
......#...
.....#...#
..#....#.#
...#......
"""


def parse(text: str) -> tuple[list[str], set[tuple[int, int]]]:
    rows = text.split()
    return rows, {(r, c) for r, row in enumerate(rows) for c, ch in enumerate(row) if ch == "#"}


def squares(text: str) -> list[tuple[int, int, int, int]]:
    """Every square of trees as (row, col, dr, dc): a corner and the edge leaving it.

    Walking round a square, each edge is the previous one turned 90 degrees, so exactly one
    of the four has dr > 0 and dc >= 0. Listing squares by that edge counts each once.
    Upright squares are the ones whose listed edge points straight down (dc == 0).
    """
    _, trees = parse(text)
    by_row = sorted(trees)
    found = []
    for i, (r, c) in enumerate(by_row):
        for r2, c2 in by_row[i + 1 :]:
            dr, dc = r2 - r, c2 - c
            # Turning (dr, dc) by 90 degrees gives (-dc, dr): the step to the other two corners.
            if dr > 0 and dc >= 0 and (r2 - dc, c2 + dr) in trees and (r - dc, c + dr) in trees:
                found.append((r, c, dr, dc))
    return found


def part1(text: str) -> int:
    return sum(dc == 0 for *_, dc in squares(text))


def part2(text: str) -> int:
    return len(squares(text))


def trace(text: str) -> dict:
    return {"map": text.split(), "squares": squares(text)}


def stats(text: str, cells: int = 24) -> dict:
    rows, trees = parse(text)
    h, w = len(rows), len(rows[0])
    found = squares(text)
    # Where squares sit, pooled into a coarse heat map so the map itself stays private.
    heat = [[0] * cells for _ in range(cells)]
    for r, c, dr, dc in found:
        heat[min(r + (dr - dc) // 2, h - 1) * cells // h][
            min(c + (dr + dc) // 2, w - 1) * cells // w
        ] += 1
    return {
        "size": [h, w],
        "trees": len(trees),
        "upright": sum(dc == 0 for *_, dc in found),
        "squares": len(found),
        # Squared side length dr^2 + dc^2, which also tells tilted shapes apart.
        "bySide2": sorted(Counter(dr * dr + dc * dc for *_, dr, dc in found).items()),
        "heat": heat,
    }
