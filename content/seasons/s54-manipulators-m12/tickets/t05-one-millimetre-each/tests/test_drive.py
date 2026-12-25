import math

from lab import viz

from learn.drive import drift, drive
from learn.nearest import nearest
from learn.pairs import pairs
from learn.table import rosa

BOX = (0.5, 0.0)
SHOWN = {"box": BOX, "hands": drive(rosa, (0.0, 0.0), BOX, 50)}
EXAMPLES = pairs(SHOWN)


def copy(seen):
    """Rosa's step at the same distance from the box."""
    return nearest([((view[0],), step) for view, step in EXAMPLES], (seen[0],))


def sideways(seen):
    """The copy, and every step one millimetre too far to the left."""
    x, y = copy(seen)
    return (x, y + 0.001)


def test_a_perfect_copy_does_not_drift():
    assert drift(copy, SHOWN) < 1e-9


def test_a_millimetre_adds_up():
    way = drive(sideways, (0.0, 0.0), BOX, 50)
    viz.points("way", way + SHOWN["hands"], labels=[0] * 51 + [1] * 51, classes=("the copy", "Rosa"), x_label="m", y_label="m", title="Seen from above")
    got = drift(sideways, SHOWN)
    assert abs(got - 0.05) < 0.002, f"50 steps, each 1 mm off, end 5 cm away. drift() says {got * 100:.1f} cm"


def test_twice_as_long_is_twice_as_far():
    far = {"box": (1.0, 0.0), "hands": [(0.01 * k, 0.0) for k in range(101)]}
    near = {"box": (1.0, 0.0), "hands": far["hands"][:51]}
    lean = lambda seen: (0.01, 0.001)
    a, b = drift(lean, near), drift(lean, far)
    assert math.isclose(b, 2 * a), f"{a * 100:.1f} cm after 50 steps and {b * 100:.1f} cm after 100"


def test_errors_that_cancel():
    """One step leans left, the next one right."""
    flat = {"box": (0.5, 0.0), "hands": [(0.01 * k, 0.0) for k in range(51)]}
    sway = lambda seen: (0.01, 0.001 if round(seen[0] * 100) % 2 else -0.001)
    got = drift(sway, flat)
    assert got < 0.003, f"the hand sways by a millimetre, drift() says {got * 100:.1f} cm"


def test_a_copy_that_finds_back():
    """Rosa herself corrects, so a push at the start fades."""
    pushed = {"box": BOX, "hands": [(0.0, 0.02)] + SHOWN["hands"][1:]}
    assert drift(rosa, pushed) < 0.021
