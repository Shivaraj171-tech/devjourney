import math

from lab import viz

from grasp.closure import force_closure, primitive_wrenches
from grasp.scene import at, fingers, lower_to, outline

H, MU, L = 0.04, 0.4, 0.04
CENTRE = (0.6, 0.12)
RIGHT, LEFT, DOWN, UP = (1.0, 0.0), (-1.0, 0.0), (0.0, -1.0), (0.0, 1.0)
PINCH = [((-H, 0.0), RIGHT), ((H, 0.0), LEFT)]
TOP3 = [((-0.03, H), DOWN), ((0.0, H), DOWN), ((0.03, H), DOWN)]
CORNER = [((-H, 0.0), RIGHT), ((0.0, H), DOWN)]
OFFSET = [((-H, 0.025), RIGHT), ((H, -0.025), LEFT)]
CLAW = [((-H, 0.02), RIGHT), ((H, 0.02), LEFT), ((0.0, -H), UP)]
GRASPS = [("two sides", PINCH), ("top, three", TOP3), ("corner", CORNER), ("offset sides", OFFSET), ("sides and below", CLAW)]


def weakest_push(contacts, mu=MU, steps=60):
    """Try many directions of trouble. How well can the best wrench answer the worst one? < 0: not at all."""
    W = primitive_wrenches(contacts, mu, L)
    worst = 1e9
    for i in range(steps + 1):
        a = math.pi * i / steps
        for k in range(2 * steps):
            b = math.pi * k / steps
            u = (math.cos(a), math.sin(a) * math.cos(b), math.sin(a) * math.sin(b))
            worst = min(worst, max(sum(x * y for x, y in zip(u, w)) for w in W))
    return worst


def test_draw_three_on_top():
    c = lambda p: (CENTRE[0] + p[0], CENTRE[1] + p[1])
    palm = (CENTRE[0], CENTRE[1] + 0.12)
    box = [c((-H, -H)), c((H, -H)), c((H, H)), c((-H, H))]
    poses = lower_to(palm)
    arrows = [{"start": at(c(p)), "vec": at((0.06 * n[0], 0.06 * n[1])), "label": f"finger {i + 1}"} for i, (p, n) in enumerate(TOP3)]
    viz.arm3d(poses, axes=True, name="closure", scale=0.06, labels=["base", "shoulder", "elbow", "palm"],
              lines=outline(box) + fingers(palm, [c(p) for p, _ in TOP3]), arrows=[arrows] * len(poses),
              title="Three fingers on the lid", caption="Three contacts, pressing hard. Now lift.")
    names = list(range(1, len(GRASPS) + 1))
    viz.chart("Five grasps", names, [1.0 if force_closure(g, MU) else 0.0 for _, g in GRASPS], label="your verdict (1 = closure)", x_label="grasp 1 to 5: sides, top, corner, offset, sides + below", y_label="", hline=0.0)
    viz.chart("Five grasps", names, [weakest_push(g, steps=24) for _, g in GRASPS], label="answer to the worst push")
    assert poses


def test_two_sides_of_a_box():
    assert force_closure(PINCH, MU), "two fingers on opposite sides, with friction: closure (in the flat world)"


def test_no_friction_no_closure():
    assert not force_closure(PINCH, 0.0), "without friction two fingers can't carry anything up or down"


def test_three_fingers_on_top():
    assert not force_closure(TOP3, MU), "all three press down on the lid. Pull the box down, away from them: nobody can answer"


def test_a_corner():
    assert not force_closure(CORNER, MU), "one finger pushes right, one down. Shove the box to the right and down at once, and nobody holds it"


def test_matches_trying_every_direction():
    for name, g in GRASPS:
        for mu in (0.2, 0.4, 0.8, 1.5):
            w = weakest_push(g, mu)
            if abs(w) < 0.02:
                continue  # right on the edge, the sampling can't tell
            assert force_closure(g, mu) == (w > 0), f"{name}, mu = {mu}: against the worst push the fingers give {w:.2f}, you say closure = {force_closure(g, mu)}"
