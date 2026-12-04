"""Check every solution against the worked examples from the puzzle text.

The examples live in puzzles/examples.json, which is gitignored because Advent of Code
asks that puzzle text is not redistributed. Without that file these tests are skipped.
"""

import importlib
import json
from pathlib import Path

import pytest

EXAMPLES = Path(__file__).resolve().parent.parent / "puzzles" / "examples.json"


def cases():
    if not EXAMPLES.exists():
        return []
    data = json.loads(EXAMPLES.read_text())
    return [
        pytest.param(
            int(day), ex["part"], ex["input"], ex["answer"], id=f"day{day}-p{ex['part']}-{i}"
        )
        for day, examples in data.items()
        for i, ex in enumerate(examples)
    ]


@pytest.mark.skipif(not EXAMPLES.exists(), reason="puzzles/examples.json not present")
@pytest.mark.parametrize(("day", "part", "text", "answer"), cases())
def test_example(day, part, text, answer):
    module = importlib.import_module(f"aoc.days.day{day:02d}")
    assert getattr(module, f"part{part}")(text) == answer
