"""Day 4: Perilous Pier.

The printer repeats its instructions, so a list of length p works exactly when every p-th
character of the barcode agrees, with ? matching anything. Try p = 1, 2, 3 ... and stop at
the first that fits. Part 2 glues every line into one long barcode; wrong lengths clash
within a few characters, so the same search stays fast.
"""

from collections import Counter

TITLE = "Perilous Pier"

# Original demo barcodes for the site animation (not the puzzle's example).
DEMO = "??o?rv\n?o?r\n??ob??g\nobrv\n?o????o\n?rvgo?\n"


def fits(code: str, p: int) -> str | None:
    """The p instructions that reproduce code, or None. '?' marks a free choice."""
    pattern = ["?"] * p
    for i, ch in enumerate(code):
        if ch == "?":
            continue
        if pattern[i % p] not in ("?", ch):
            return None
        pattern[i % p] = ch
    return "".join(pattern)


def period(code: str) -> int:
    return next(p for p in range(1, len(code) + 1) if fits(code, p) is not None)


def part1(text: str) -> int:
    return sum(period(code) for code in text.split())


def part2(text: str) -> int:
    return period("".join(text.split()))


def trace(text: str) -> dict:
    codes = [*text.split(), "".join(text.split())]  # the last one is part 2's joined barcode
    return {
        "codes": [
            {"code": c, "tries": [fits(c, p) for p in range(1, period(c) + 1)]} for c in codes
        ]
    }


def stats(text: str) -> dict:
    codes = text.split()
    joined = "".join(codes)
    p = period(joined)
    return {
        "barcodes": len(codes),
        "total": sum(period(c) for c in codes),
        "byLength": sorted(Counter(len(c) for c in codes).items()),
        "byPeriod": sorted(Counter(period(c) for c in codes).items()),
        "unknownShare": round(joined.count("?") / len(joined), 4),
        "joinedLength": len(joined),
        "joinedPeriod": p,
        # Instructions the long barcode never pins down, so any colour works there.
        "joinedFree": fits(joined, p).count("?"),
    }
