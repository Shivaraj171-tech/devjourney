import math

from lab import viz

from real.arm import URDF
from real.chain import frames, hand
from real.mat import mul, origin, turn
from real.urdf import read_joints

MOVING = [j for j in read_joints(URDF) if j["type"] != "fixed"]
# Module 2's table: a, alpha, d.
DH = [(0, math.pi / 2, 0.1625), (-0.425, 0, 0), (-0.3922, 0, 0), (0, math.pi / 2, 0.1333), (0, -math.pi / 2, 0.0997), (0, 0, 0.0996)]


def by_table(angles):
    T = origin((0, 0, 0), (0, 0, 0))
    for (a, alpha, d), q in zip(DH, angles):
        T = mul(T, mul(turn((0, 0, 1), q), origin((a, 0, d), (alpha, 0, 0))))
    return T


def apart(angles):
    A, B = hand(MOVING, angles), by_table(angles)
    return math.dist([r[3] for r in A[:3]], [r[3] for r in B[:3]]), max(abs(x - y) for a, b in zip(A, B) for x, y in zip(a, b))


def test_at_zero():
    assert apart([0.0] * 6)[1] < 1e-6


def test_draw_the_arm():
    pose = [0.4, -1.9, 1.7, -1.4, -1.57, 0.3]
    where = [r[3] for r in by_table(pose)[:3]]
    viz.arm3d([frames(MOVING, pose)], local=False, target=where, title="The arm from its file", caption="The mark is where the DH table puts the hand")
    off = apart(pose)[0]
    assert off < 1e-6, f"the file and the table are {off * 100:.0f} cm apart"


def test_only_the_elbow():
    off = apart([0, 0, math.pi / 2, 0, 0, 0])[0]
    assert off < 1e-6, f"with only the elbow bent they are {off * 100:.0f} cm apart"


def test_many_poses():
    for k in range(1, 8):
        pose = [math.sin(k * (i + 1)) * 3 for i in range(6)]
        assert apart(pose)[1] < 1e-6, f"they differ at {[round(q, 2) for q in pose]}"
