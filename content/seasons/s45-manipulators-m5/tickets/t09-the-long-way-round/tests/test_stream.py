import math

from lab import viz

from ik.pose_newton import ur5e_pose
from ik.two_link_ik import wrap
from kin.ur5e import ur5e_frames
from rigid.transform import translation_of
from traj.line import line_joints
from traj.stream import continuous, in_range, set_points

Q_START = [3.0, -1.2, 1.5, -1.87, -1.57, 0.0]
LABELS = ["base", "frame 1", "frame 2", "3", "4", "5", "flange"]
_run = {}


def reported():
    """Belt 4 runs behind the base: a 35 cm line along y. The angles as the IK service reports them, in (-pi, pi]."""
    if "Q" not in _run:
        T1 = [list(row) for row in ur5e_pose(Q_START)]
        T1[1][3] += 0.35
        _run["Q"] = [[wrap(x) for x in q] for q in line_joints(Q_START, T1, 16)[0]]
    return _run["Q"]


def test_draw_what_the_motors_do():
    Q = reported()
    P = set_points(Q, 6)
    goal = ur5e_pose(Q[-1])
    viz.arm3d([ur5e_frames(q)[1:] for q in P], local=False, axes=True, name="stream", target=goal, scale=0.07, labels=LABELS,
              lines=[(translation_of(ur5e_pose(Q[0])), translation_of(goal))], title="Following belt 4, behind the base",
              caption="The set-points YOUR code streams. The flange should stay on the thin line all the way.")
    ticks = list(range(len(P)))
    viz.chart("Joint 1 set-point", ticks, [math.degrees(q[0]) for q in P], label="joint 1 (degrees)", x_label="tick", y_label="degrees")
    assert P


def test_same_poses():
    for q, c in zip(reported(), continuous(reported())):
        assert math.dist(translation_of(ur5e_pose(q)), translation_of(ur5e_pose(c))) < 1e-9, "only whole turns may be added: every pose stays the same"


def test_a_joint_carries_on_past_180():
    deg = [170, 179, -179, -170, -179, 179, 170]
    got = [round(math.degrees(q[0]), 6) for q in continuous([[math.radians(d)] for d in deg])]
    assert got == [170, 179, 181, 190, 181, 179, 170], f"{deg} is a joint turning steadily to 190° and back, got {got}"


def test_no_set_point_jumps():
    P = set_points(reported())
    worst, tick, joint = max((abs(b - a), k + 1, j + 1) for k, (p, q) in enumerate(zip(P, P[1:])) for j, (a, b) in enumerate(zip(p, q)))
    assert worst < math.radians(5), f"tick {tick}: joint {joint} is told to turn {math.degrees(worst):.1f}° in one tick"


def test_the_flange_stays_on_the_belt():
    Q = reported()
    a, b = translation_of(ur5e_pose(Q[0])), translation_of(ur5e_pose(Q[-1]))
    for p in (translation_of(ur5e_pose(q)) for q in set_points(Q)):
        off = math.hypot(p[0] - a[0], p[2] - a[2])  # the belt runs along y: x and z must not change
        assert off < 0.002, f"the flange is {off * 100:.1f} cm off the belt line at {[round(x, 2) for x in p]}"
    assert a[1] < b[1]


def test_still_within_the_joints_range():
    assert in_range(continuous(reported())), "every joint must stay within ±360°"
