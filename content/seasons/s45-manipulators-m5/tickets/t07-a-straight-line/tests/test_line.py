import math

from lab import viz

from ik.pose_newton import ur5e_pose
from kin.ur5e import ur5e_frames
from rigid.axis_angle import to_axis_angle
from rigid.mat import identity, matmul, transpose
from rigid.transform import rotation_of, translation_of
from traj.line import line_joints, line_pose

QA = [0.0, -1.2, 1.5, -1.9, -1.57, 0.0]
QB = [0.9, -1.7, 1.9, -1.6, -1.2, 2.6]
TA, TB = ur5e_pose(QA), ur5e_pose(QB)
LABELS = ["base", "frame 1", "frame 2", "3", "4", "5", "flange"]
_run = {}


def solved():
    """The IK along the line is the slow part: do it once per run."""
    if "Q" not in _run:
        try:
            _run["Q"] = line_joints(QA, TB, 20)
        except (ValueError, OverflowError, ZeroDivisionError) as e:
            _run["Q"] = ([QA], math.inf)
            _run["why"] = e
    return _run["Q"]


def off_the_line(p):
    a, b = translation_of(TA), translation_of(TB)
    d = [y - x for x, y in zip(a, b)]
    n = math.sqrt(sum(x * x for x in d))
    r = [x - y for x, y in zip(p, a)]
    along = sum(x * y for x, y in zip(r, d)) / n
    return math.sqrt(max(0.0, sum(x * x for x in r) - along * along))


def test_draw_the_straight_line():
    Q, _ = solved()
    n = len(Q) - 1 or 1
    direct = [[a + (b - a) * k / n for a, b in zip(QA, QB)] for k in range(n + 1)]
    viz.arm3d([ur5e_frames(q)[1:] for q in Q], local=False, axes=True, name="line", target=TB, scale=0.07, labels=LABELS,
              lines=[(translation_of(TA), translation_of(TB))], title="A straight line for the flange",
              caption="YOUR line_joints(): the trail should lie on the thin line while the flange turns steadily.")
    xs = [k / n for k in range(n + 1)]
    viz.chart("Distance from the straight line", xs, [100 * off_the_line(translation_of(ur5e_pose(q))) for q in Q],
              label="straight-line move (yours)", x_label="fraction of the time", y_label="cm")
    viz.chart("Distance from the straight line", xs, [100 * off_the_line(translation_of(ur5e_pose(q))) for q in direct], label="joint-space move")
    assert Q


def test_every_pose_on_the_way_is_a_real_pose():
    for s in (0.0, 0.25, 0.5, 0.9, 1.0):
        R = rotation_of(line_pose(TA, TB, s))
        RtR = matmul(transpose(R), R)
        worst = max(abs(RtR[i][j] - identity(3)[i][j]) for i in range(3) for j in range(3))
        assert worst < 1e-9, f"at s = {s} the orientation isn't a rotation: RᵀR is off from the identity by {worst:.3f}"


def test_the_turn_is_steady():
    total = to_axis_angle(matmul(transpose(rotation_of(TA)), rotation_of(TB)))[1]
    for s in (0.25, 0.5, 0.75):
        done = to_axis_angle(matmul(transpose(rotation_of(TA)), rotation_of(line_pose(TA, TB, s))))[1]
        assert abs(done - s * total) < 1e-7, f"at s = {s} the flange should have turned {s * total:.3f} rad, the matrix reads as {done:.3f}"


def test_ends_where_it_should():
    for s, T in ((0.0, TA), (1.0, TB)):
        got = line_pose(TA, TB, s)
        assert max(abs(got[i][j] - T[i][j]) for i in range(4) for j in range(4)) < 1e-9, f"line_pose at s = {s} must be the {'start' if s == 0 else 'goal'} pose"


def test_ik_follows_the_line():
    Q, worst = solved()
    assert worst < 1e-6, f"IK must reach every pose on the line, the worst error left is {worst:.3g} {_run.get('why', '')}"
    miss = max(off_the_line(translation_of(ur5e_pose(q))) for q in Q)
    assert miss < 1e-6, f"the flange leaves the line by {miss * 100:.2f} cm"
    step = max(abs(a - b) for q1, q2 in zip(Q, Q[1:]) for a, b in zip(q1, q2))
    assert step < 0.3, f"a joint jumps {step:.2f} rad between samples: the arm changed branch"
