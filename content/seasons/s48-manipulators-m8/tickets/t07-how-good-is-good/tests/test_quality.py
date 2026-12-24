import math

from lab import viz

from grasp.quality import epsilon, scaled_wrenches
from grasp.scene import at, fingers, lower_to, outline

W2, H2, MU = 0.03, 0.09, 0.5  # a tall carton: 6 cm wide, 18 cm high
L = 0.09
CENTRE = (0.6, 0.2)
RIGHT, LEFT, UP = (1.0, 0.0), (-1.0, 0.0), (0.0, 1.0)


def spread(s):
    """Two fingers on the left side, s above and s below the middle, and a thumb on the right."""
    return [((-W2, s), RIGHT), ((-W2, -s), RIGHT), ((W2, 0.0), LEFT)]


def tried(contacts, mu, L, steps=90):
    """The same number by trying directions of trouble: how far does the hull reach in the worst one?"""
    P = [[(p[0] * f[1] - p[1] * f[0]) / L, *f] for p, n in contacts for f in ((n[0] - mu * n[1], n[1] + mu * n[0]), (n[0] + mu * n[1], n[1] - mu * n[0]))]
    worst = 1e9
    for i in range(steps + 1):
        a = math.pi * i / steps
        for k in range(2 * steps):
            b = math.pi * k / steps
            u = (math.cos(a), math.sin(a) * math.cos(b), math.sin(a) * math.sin(b))
            worst = min(worst, max(sum(x * y for x, y in zip(u, w)) for w in P))
    return max(0.0, worst)


def test_draw_the_carton():
    c = lambda p: (CENTRE[0] + p[0], CENTRE[1] + p[1])
    palm = (CENTRE[0], CENTRE[1] + 0.17)
    box = [c((-W2, -H2)), c((W2, -H2)), c((W2, H2)), c((-W2, H2))]
    poses = lower_to(palm)
    grips = [spread(0.08 * k / (len(poses) - 1)) for k in range(len(poses))]
    viz.arm3d(poses, axes=True, name="quality", scale=0.06, labels=["base", "shoulder", "elbow", "palm"], lines=outline(box),
              arrows=[[{"start": at(c(p)), "vec": at((0.07 * n[0], 0.07 * n[1])), "label": "finger"} for p, n in g] for g in grips],
              title="A tall carton, and two fingers that spread", caption="Two fingers on the left move apart, the thumb stays in the middle.")
    s = [0.005 * k for k in range(17)]
    viz.chart("Grasp quality", s, [epsilon(spread(x), MU, L) for x in s], label="yours", x_label="fingers off the middle (m)", y_label="epsilon (N per N)")
    viz.chart("Grasp quality", s, [tried(spread(x), MU, L, 40) for x in s], label="by trying directions")
    assert poses


def test_metres_or_millimetres():
    metres = epsilon(spread(0.05), MU, L)
    mm = epsilon([((1000 * p[0], 1000 * p[1]), n) for p, n in spread(0.05)], MU, 1000 * L)
    assert abs(metres - mm) < 1e-9, f"the same grasp, written in millimetres, can't be better or worse: {metres:.4f} and {mm:.4f}"


def test_matches_trying_every_direction():
    for s in (0.02, 0.05, 0.08):
        got, want = epsilon(spread(s), MU, L), tried(spread(s), MU, L)
        assert abs(got - want) < 0.01, f"fingers {100 * s:.0f} cm off the middle: the worst direction gives {want:.3f}, you get {got:.3f}"


def test_spreading_the_fingers_helps():
    near, far = epsilon(spread(0.01), MU, L), epsilon(spread(0.05), MU, L)
    assert far > near + 0.05, f"further apart, the fingers resist a twist better: {near:.3f}, then {far:.3f}"


def test_no_closure_is_zero():
    assert epsilon([((-0.03, 0.09), (0.0, -1.0)), ((0.0, 0.09), (0.0, -1.0)), ((0.03, 0.09), (0.0, -1.0))], MU, L) == 0.0, "three fingers on top: no closure, quality 0"
