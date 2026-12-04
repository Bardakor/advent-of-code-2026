"""Compare solutions with slow, obviously-correct versions on random inputs."""

import random
from itertools import product

from aoc.days import day03, day04


def random_grid(rng: random.Random, h: int, w: int, density: float) -> str:
    return "\n".join(
        "".join("#" if rng.random() < density else "." for _ in range(w)) for _ in range(h)
    )


def is_tree(rows: list[str], r: int, c: int) -> bool:
    return 0 <= r < len(rows) and 0 <= c < len(rows[0]) and rows[r][c] == "#"


def test_day03_matches_brute_force():
    rng = random.Random(3)
    for _ in range(200):
        h, w = rng.randint(1, 9), rng.randint(1, 9)
        rows = random_grid(rng, h, w, rng.random()).split("\n")
        brute = sum(
            all(is_tree(rows, *p) for p in [(r, c), (r, c + k), (r + k, c), (r + k, c + k)])
            for r in range(h)
            for c in range(w)
            for k in range(1, min(h - r, w - c))
        )
        assert day03.part1("\n".join(rows)) == brute


def test_day03_rotated_matches_brute_force():
    rng = random.Random(33)
    for _ in range(200):
        h, w = rng.randint(1, 8), rng.randint(1, 8)
        rows = random_grid(rng, h, w, rng.random()).split("\n")
        # Every corner and every edge vector, as sets of four cells; a set dedupes the four
        # ways of naming the same square.
        seen = set()
        for r in range(h):
            for c in range(w):
                for dr in range(-h, h + 1):
                    for dc in range(-w, w + 1):
                        corners = [
                            (r, c),
                            (r + dr, c + dc),
                            (r + dr - dc, c + dc + dr),
                            (r - dc, c + dr),
                        ]
                        if (dr, dc) != (0, 0) and all(is_tree(rows, *p) for p in corners):
                            seen.add(frozenset(corners))
        assert day03.part2("\n".join(rows)) == len(seen)


def test_day04_matches_brute_force():
    """Try every instruction list, shortest first, and print it out like the printer does."""
    rng = random.Random(4)
    for _ in range(150):
        code = "".join(rng.choice("rgb??") for _ in range(rng.randint(1, 6)))
        brute = next(
            p
            for p in range(1, len(code) + 1)
            for ins in product("roygbv", repeat=p)
            if all(ch in ("?", ins[i % p]) for i, ch in enumerate(code))
        )
        assert day04.period(code) == brute
