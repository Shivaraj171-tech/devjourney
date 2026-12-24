import math

from lab import viz

from grasp.cone import cone_angle, holds, split
from grasp.scene import at, lower_to

UP, DOWN = [0.0, 0.0, 1.0], [0.0, 0.0, -1.0]
MU, PUSH = 0.6, 10.0
SPOT = (0.6, 0.05)  # the top of a carton


def limit(angle):
    """The largest sideways force your rule accepts in this direction, found by trying."""
    lo, hi = 0.0, 4 * PUSH
    for _ in range(40):
        mid = (lo + hi) / 2
        ok = holds([mid * math.cos(angle), mid * math.sin(angle), -PUSH], DOWN, MU)
        lo, hi = (mid, hi) if ok else (lo, mid)
    return lo


def test_draw_the_limit_in_every_direction():
    angles = [2 * math.pi * k / 72 for k in range(73)]
    yours = [limit(a) for a in angles]
    pose = lower_to(SPOT)[-1]
    size = 0.04
    x, y, z = at(SPOT)
    edge = [[x + size * MU * PUSH * math.cos(a), y + size * MU * PUSH * math.sin(a), z] for a in angles[::4]]
    viz.arm3d([pose] * len(angles), axes=True, name="cone", scale=0.07, labels=["base", "shoulder", "elbow", "finger"],
              lines=list(zip(edge, edge[1:])), title="How hard can the finger drag before it slips?",
              arrows=[[{"start": at(SPOT), "vec": [size * f * math.cos(a), size * f * math.sin(a), 0.0], "label": "sideways"}] for a, f in zip(angles, yours)],
              caption="The finger pushes down with 10 N, mu = 0.6. The ring is what the bench measured.")
    deg = [math.degrees(a) for a in angles]
    viz.chart("Largest sideways force", deg, yours, label="your rule", x_label="direction (degrees)", y_label="N")
    viz.chart("Largest sideways force", deg, [MU * PUSH] * len(deg), label="measured")
    viz.chart("Largest sideways force", deg, [PUSH] * len(deg), label="the push itself")
    assert yours


def test_split_adds_up():
    fn, ft = split([3.0, -4.0, -10.0], DOWN)
    assert abs(fn - 10.0) < 1e-12 and max(abs(a - b) for a, b in zip(ft, [3.0, -4.0, 0.0])) < 1e-12, f"10 N into the surface, (3, -4) along it. Got {fn} and {ft}"


def test_a_finger_cannot_pull():
    assert not holds([0.0, 0.0, 10.0], DOWN, MU), "this force pulls the carton up by its top face. A finger isn't a suction cup"
    assert not holds([2.0, 0.0, 10.0], DOWN, MU), "pulling and dragging: no"


def test_straight_ahead():
    assert holds([5.9, 0.0, -10.0], DOWN, MU), "5.9 N sideways on a 10 N push with mu = 0.6 holds"
    assert not holds([6.1, 0.0, -10.0], DOWN, MU), "6.1 N is more than 0.6 * 10"


def test_the_same_limit_in_every_direction():
    limits = [limit(2 * math.pi * k / 16) for k in range(16)]
    assert max(limits) - min(limits) < 1e-6, f"friction has no favourite direction: your limit runs from {min(limits):.1f} to {max(limits):.1f} N"


def test_tilted_surface():
    n = [math.sin(0.5), 0.0, math.cos(0.5)]
    lean = cone_angle(MU)
    for extra, ok in ((-0.01, True), (0.01, False)):
        a = 0.5 + lean + extra
        assert holds([math.sin(a), 0.0, math.cos(a)], n, MU) is ok, f"leaning {math.degrees(lean + extra):.1f} degrees from the normal, the limit is {math.degrees(lean):.1f}"
