import math

from lab import viz

from grasp.antipodal import best_pair, is_antipodal, lean, worst_lean
from grasp.scene import at, fingers, lower_to, outline

MU = 0.45
SLOPE = math.radians(35)  # the right side of the wedge leans in by 35 degrees
CENTRE = (0.6, 0.08)
TOP, BOTTOM = 0.05, -0.05
N1, N2 = (1.0, 0.0), (-math.cos(SLOPE), -math.sin(SLOPE))


def left(h):
    return (-0.04, h)


def right(h):
    return (0.04 - math.tan(SLOPE) * h, h)


SIDE1 = [(left(-0.04 + 0.005 * k), N1) for k in range(17)]
SIDE2 = [(right(-0.04 + 0.005 * k), N2) for k in range(17)]


def slide(p1, n1, p2, n2, squeeze=10.0):
    """How many N are missing to friction when the fingers squeeze along their line (0: it holds)."""
    d = math.dist(p1, p2)
    missing = 0.0
    for a, b, n in ((p1, p2, n1), (p2, p1, n2)):
        f = [squeeze * (y - x) / d for x, y in zip(a, b)]
        fn = f[0] * n[0] + f[1] * n[1]
        ft = math.hypot(f[0] - fn * n[0], f[1] - fn * n[1])
        missing = max(missing, ft - MU * fn)
    return missing


def test_draw_the_wedge():
    (p1, n1), (p2, n2) = best_pair(SIDE1, SIDE2)
    c = lambda p: (CENTRE[0] + p[0], CENTRE[1] + p[1])
    palm = (CENTRE[0], CENTRE[1] + 0.13)
    shape = [c(left(BOTTOM)), c(right(BOTTOM)), c(right(TOP)), c(left(TOP))]
    d = math.dist(p1, p2)
    line = [(b - a) / d for a, b in zip(p1, p2)]
    poses = lower_to(palm)
    arrows = [{"start": at(c(p)), "vec": at((s * 0.08 * line[0], s * 0.08 * line[1])), "label": name} for p, s, name in ((p1, 1, "finger 1"), (p2, -1, "finger 2"))]
    viz.arm3d(poses, axes=True, name="antipodal", scale=0.06, labels=["base", "shoulder", "elbow", "palm"],
              lines=outline(shape) + fingers(palm, [c(p1), c(p2)]), arrows=[arrows] * len(poses),
              title="Picking up a wedge", caption="The two arrows are the squeeze, on the pair your code likes best.")
    tilts, yours, real = [], [], []
    for k in range(17):  # finger 1 climbs, finger 2 goes down
        a, b = SIDE1[k], SIDE2[16 - k]
        tilts.append(math.degrees(math.atan2(b[0][1] - a[0][1], b[0][0] - a[0][0])))
        yours.append(math.degrees(worst_lean(*a, *b)))
        real.append(max(math.degrees(abs(math.radians(tilts[-1]))), math.degrees(abs(SLOPE - math.radians(tilts[-1])))))
    viz.chart("Worst lean", tilts, yours, label="yours", x_label="tilt of the squeeze line (degrees)", y_label="degrees", hline=math.degrees(math.atan(MU)))
    viz.chart("Worst lean", tilts, real, label="measured")
    assert arrows


def test_lean_of_one_finger():
    assert abs(lean((1.0, 1.0), (1.0, 0.0)) - math.pi / 4) < 1e-9


def test_a_box_from_two_sides():
    assert is_antipodal((-0.04, 0.0), (1.0, 0.0), (0.04, 0.0), (-1.0, 0.0), 0.1), "straight across a box works with almost no friction"


def test_a_level_squeeze_on_the_wedge_slips():
    p1, p2 = left(0.0), right(0.0)
    assert not is_antipodal(p1, N1, p2, N2, MU), "level across the wedge: finger 2 meets its side 35 degrees off, friction allows 24"
    assert not is_antipodal(p2, N2, p1, N1, MU), "the same pair with the fingers swapped"


def test_which_finger_comes_first_does_not_matter():
    for a, b in ((SIDE1[3], SIDE2[9]), (SIDE1[12], SIDE2[2])):
        one, two = worst_lean(*a, *b), worst_lean(*b, *a)
        assert abs(one - two) < 1e-9, f"the same two fingers: {math.degrees(one):.0f} degrees in one order, {math.degrees(two):.0f} in the other"


def test_the_best_pair_holds():
    a, b = best_pair(SIDE1, SIDE2)
    missing = slide(*a, *b)
    assert missing <= 0, f"your best pair slips: friction is {missing:.1f} N short on a 10 N squeeze"
    assert abs(math.degrees(worst_lean(*a, *b)) - 17.5) < 1.5, "the best line shares the slope between the fingers, about 17.5 degrees each"
