"""Checks for the show-it-once project."""

import math
import random

import pupil
import table
from lab import viz

BIN = (0.3, -0.3)
SHOWN = table.show((0.27, 0.18), BIN)


def need(name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(pupil, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def new_boxes(seed, n):
    r = random.Random(seed)
    return [table.Table((r.uniform(0.2, 0.5), r.uniform(-0.1, 0.3)), BIN) for _ in range(n)]


def practised():
    return need("practise")(SHOWN, table.rosa, [new_boxes(10 + r, 3) for r in range(3)])


def test_matters_while_reaching():
    matters = need("matters")
    a, b = matters((0.1, 0.2, 0.5, 0.5, 0.0)), matters((0.1, 0.2, -0.3, 0.1, 0.0))
    assert a == b, f"with open fingers the bin doesn't matter, yet {a} and {b} differ"
    assert a != matters((0.1, 0.1, 0.5, 0.5, 0.0)), "the way to the box matters"


def test_matters_while_carrying():
    matters = need("matters")
    a = matters((0.0, 0.0, 0.3, 0.1, 1.0))
    assert a != matters((0.0, 0.0, 0.2, 0.1, 1.0)), "with closed fingers the way to the bin matters"
    assert a != matters((0.3, 0.1, 0.0, 0.0, 0.0)), "reaching and carrying must not look the same"


def test_copy_repeats_what_it_saw():
    policy = need("copy")(SHOWN)
    wrong = [i for i, (seen, step) in enumerate(SHOWN) if math.dist(policy(seen), step) > 1e-9]
    assert not wrong, f"at moment {wrong[0]} of the recording the copy takes another step than Rosa"


def test_drive_packs_the_box_it_was_shown():
    copy, drive = need("copy"), need("drive")
    world = table.Table((0.27, 0.18), BIN)
    views = drive(copy(SHOWN), world, 80)
    assert views[0] == SHOWN[0][0], "the first view is the one before the first step"
    assert world.packed(), "the box it was shown should end up in the bin"
    assert len(views) == len(SHOWN), f"stop when the box is packed: Rosa needs {len(SHOWN)} moments, got {len(views)} views"
    still = drive(lambda seen: (0.0, 0.0, 0.0), table.Table((0.3, 0.1), BIN), 12)
    assert len(still) == 12, f"a hand that never moves gets 12 moments here, got {len(still)} views"


def test_practise_asks_the_teacher():
    asked = []

    def teacher(seen):
        asked.append(seen)
        return table.rosa(seen)

    got = need("practise")(SHOWN, teacher, [new_boxes(1, 2)])
    assert len(asked) >= 40, f"two boxes take at least 40 moments, and the teacher was asked {len(asked)} times"
    assert got[: len(SHOWN)] == SHOWN and len(got) == len(SHOWN) + len(asked), "keep the old examples and add one for each question"


def test_new_boxes():
    copy, drive, examples = need("copy"), need("drive"), practised()

    def packed(policy):
        worlds = new_boxes(99, 10)
        for world in worlds:
            drive(policy, world, 80)
        return sum(world.packed() for world in worlds)

    before, after = packed(copy(SHOWN)), packed(copy(examples))
    viz.chart("boxes", [0, 3], [before, after], label="boxes packed", x_label="rounds of practice", y_label="of 10", title="Ten boxes it has never seen")
    assert after >= 6, f"{before} of 10 before the practice, {after} of 10 after it. At least 6 should work"


def test_report():
    low, high = need("report")(9, 10)
    assert abs(low - 0.596) < 0.001 and abs(high - 0.982) < 0.001, f"9 of 10 is between 60 % and 98 %, got {low:.1%} to {high:.1%}"
