import math

from lab import viz

from grasp.scene import at, fingers, outline
from grasp.wrench import G, left_over, wrench
from ik.two_link_ik import ik_2link
from ik.upright import upright_links

MASS, HALF, SQUEEZE, Z = 0.4, 0.04, 12.0, 0.25


def pinch(x, lift=0.0):
    """Two fingers on the sides of a box at (x, Z). `lift`: how much higher the right one sits."""
    half = MASS * G / 2
    return [([x - HALF, 0.0, Z], [SQUEEZE, 0.0, half]), ([x + HALF, 0.0, Z + lift], [-SQUEEZE, 0.0, half])]


def measured_moment(contacts, c, h=1e-5):
    """Turn the object by a tiny angle about c and see how much work the forces do. No cross product."""
    work = 0.0
    for p, f in contacts:
        x, z = p[0] - c[0], p[2] - c[2]
        dx = x * math.cos(h) + z * math.sin(h) - x
        dz = -x * math.sin(h) + z * math.cos(h) - z
        work += f[0] * dx + f[2] * dz
    return work / h


def test_draw_the_same_grasp_further_out():
    xs = [0.35 + 0.01 * k for k in range(46)]
    end = xs[-1]
    box = [(end - HALF, Z - HALF), (end + HALF, Z - HALF), (end + HALF, Z + HALF), (end - HALF, Z + HALF)]
    lift = 0.02
    viz.arm3d([upright_links(ik_2link(x, Z + 0.1)) for x in xs], axes=True, name="wrench", scale=0.07,
              labels=["base", "shoulder", "elbow", "palm"], lines=outline(box) + fingers((end, Z + 0.1), [(end - HALF, Z), (end + HALF, Z + lift)]),
              arrows=[[{"start": p, "vec": [0.008 * v for v in f], "label": "finger"} for p, f in pinch(x, lift)] + [{"start": at((x, Z)), "vec": [0.0, 0.0, -0.02 * MASS * G], "label": "weight"}] for x in xs],
              title="One grasp, carried outwards", caption="The right finger sits 2 cm higher. That turns the box, by the same amount everywhere.")
    yours = [left_over(pinch(x, lift), MASS, [x, 0.0, Z])[1] for x in xs]
    true = [measured_moment(pinch(x, lift), [x, 0.0, Z]) for x in xs]
    viz.chart("Moment about the box's middle", xs, yours, label="yours", x_label="box position x (m)", y_label="N m")
    viz.chart("Moment about the box's middle", xs, true, label="measured")
    assert xs


def test_a_push_through_the_middle_does_not_turn():
    w = wrench([0.46, 0.0, 0.25], [12.0, 0.0, 0.0], [0.5, 0.0, 0.25])
    assert max(abs(x) for x in w[:3]) < 1e-9, f"this push points straight at the centre of mass, so its moment is zero. Got {[round(x, 2) for x in w[:3]]} N m"
    assert w[3:] == [12.0, 0.0, 0.0], "the force itself goes into the wrench unchanged"


def test_a_good_pinch_leaves_nothing_over():
    for x in (0.0, 0.4, 0.8):
        w = left_over(pinch(x), MASS, [x, 0.0, Z])
        assert max(abs(v) for v in w) < 1e-9, f"box at x = {x}: this pinch holds it, but you find {[round(v, 2) for v in w[:3]]} N m left over"


def test_matches_the_measured_moment():
    c = [0.6, 0.0, 0.25]
    got, want = left_over(pinch(0.6, 0.02), MASS, c)[1], measured_moment(pinch(0.6, 0.02), c)
    assert abs(got - want) < 1e-4, f"turning the box by a hair gives {want:.3f} N m about y, you get {got:.3f}"


def test_sideways_too():
    w = wrench([0.5, 0.03, 0.25], [0.0, 0.0, 2.0], [0.5, 0.0, 0.25])
    assert abs(w[0] - 0.06) < 1e-12 and abs(w[1]) < 1e-12, f"2 N up, 3 cm to the side: 0.06 N m about x and nothing about y. Got {[round(v, 3) for v in w[:3]]}"
