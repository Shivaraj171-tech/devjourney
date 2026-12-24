import math

from lab import viz

from grasp.cone import holds, split
from grasp.internal import finger_forces, grasp_matrix, smallest_forces
from grasp.scene import at, fingers, lower_to, outline
from rigid.mat import mat_vec

HALF, MU, WEIGHT = 0.04, 0.4, 6.0
P1, N1, P2, N2 = (-HALF, 0.0), (1.0, 0.0), (HALF, 0.0), (-1.0, 0.0)
CENTRE = (0.6, 0.15)
OFF = 0.015  # the box's weight sits 1.5 cm to the right of its middle


def load(k, n=40):
    """The box is carried round a corner: weight, plus a sideways push that grows and turns round."""
    return [4.0 * math.sin(2 * math.pi * k / n), -WEIGHT, -WEIGHT * OFF]


def total(f1, f2):
    return mat_vec(grasp_matrix(P1, P2), [*f1, *f2])


def push_and_need(k):
    f1, f2 = finger_forces(P1, N1, P2, N2, MU, load(k))
    fn, ft = split(f2, N2)
    return f1, f2, fn, math.hypot(*ft) / MU


def test_draw_the_corner():
    runs = [push_and_need(k) for k in range(41)]
    palm = (CENTRE[0], CENTRE[1] + 0.1)
    c = lambda p: (CENTRE[0] + p[0], CENTRE[1] + p[1])
    box = [c((-HALF, -HALF)), c((HALF, -HALF)), c((HALF, HALF)), c((-HALF, HALF))]
    pose = lower_to(palm)[-1]
    size = 0.008
    viz.arm3d([pose] * len(runs), axes=True, name="internal", scale=0.06, labels=["base", "shoulder", "elbow", "palm"],
              lines=outline(box) + fingers(palm, [c(P1), c(P2)]),
              arrows=[[{"start": at(c(p)), "vec": at((size * f[0], size * f[1])), "label": name} for p, f, name in ((P1, f1, "finger 1"), (P2, f2, "finger 2"))] for f1, f2, _, _ in runs],
              title="Round the corner with a lopsided box", caption="The arrows are the forces your code asks the fingers for.")
    viz.chart("Finger 2", list(range(41)), [r[2] for r in runs], label="its push", x_label="step", y_label="N")
    viz.chart("Finger 2", list(range(41)), [r[3] for r in runs], label="push it needs against slipping")
    assert runs


def test_the_load_is_balanced():
    for k in range(0, 40, 5):
        w = total(*finger_forces(P1, N1, P2, N2, MU, load(k)))
        assert max(abs(a + b) for a, b in zip(w, load(k))) < 1e-9, f"finger forces plus load must be zero, {[round(a + b, 2) for a, b in zip(w, load(k))]} is left over"


def test_the_smallest_forces_are_smaller():
    a, b = smallest_forces(P1, P2, load(5)), finger_forces(P1, N1, P2, N2, MU, load(5))
    size = lambda fs: math.hypot(*fs[0], *fs[1])
    assert size(a) <= size(b) + 1e-9


def test_every_force_is_inside_its_cone():
    for k in range(40):
        f1, f2 = finger_forces(P1, N1, P2, N2, MU, load(k))
        for name, f, n in (("finger 1", f1, N1), ("finger 2", f2, N2)):
            fn, ft = split(f, n)
            assert holds(f, n, MU, tol=1e-6), f"step {k}, {name}: it pushes with {fn:.1f} N and has to carry {math.hypot(*ft):.1f} N sideways. That slips"


def test_no_more_squeeze_than_needed():
    f1, f2 = finger_forces(P1, N1, P2, N2, MU, [0.0, -WEIGHT, 0.0])
    assert abs(split(f1, N1)[0] - 7.5) < 0.11 and abs(split(f2, N2)[0] - 7.5) < 0.11, f"3 N of weight per finger and mu = 0.4: 7.5 N each, got {split(f1, N1)[0]:.1f} and {split(f2, N2)[0]:.1f}"
