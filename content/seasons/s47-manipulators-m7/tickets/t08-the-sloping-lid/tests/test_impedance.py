import math

from lab import viz

from ctrl.impedance import impedance_controller, stiffness, surface_axes
from ctrl.loop import run, tip_jacobian
from ik.two_link_ik import ik_2link
from ik.upright import upright_links, upright_tip
from rigid.mat import mat_vec

TILT = math.radians(-30)
(AX, NX), (AZ, NZ) = surface_axes(TILT)  # along the lid, and out of it
MIDDLE = (0.62, 0.12)                     # a point on the lid
K_ALONG, K_INTO, D = 1500.0, 200.0, 60.0
AIM, K_LID = 0.05, 8000.0                 # aim 5 cm behind the lid; the lid itself gives a little
_run = {}


def on_lid(s, out=0.0):
    return [MIDDLE[0] + s * AX + out * NX, MIDDLE[1] + s * AZ + out * NZ]


def goal_at(t):
    return on_lid(-0.08 + 0.16 * min(1.0, max(0.0, (t - 0.5) / 1.5)), -AIM)


def lid(t, q, qdot):
    """How the lid pushes back on the gripper, in N: only outwards, and only when touched."""
    x, _, z = upright_tip(q)
    depth = (MIDDLE[0] - x) * NX + (MIDDLE[1] - z) * NZ
    if depth <= 0:
        return [0.0, 0.0]
    vx, vz = mat_vec(tip_jacobian(q), qdot)
    f = max(0.0, K_LID * depth - 40.0 * (vx * NX + vz * NZ))
    return [f * NX, f * NZ]


def press():
    if "log" not in _run:
        start = ik_2link(*on_lid(-0.08, 0.03))
        _run["log"] = run(impedance_controller(goal_at, TILT, K_ALONG, K_INTO, D), start, 2.8, dt=0.001, push=lid)
    return _run["log"]


def force(entry):
    fx, fz = lid(*entry[:3])
    return fx * NX + fz * NZ


def off_line(entry):
    """How far the gripper is from its place ALONG the lid, in m."""
    t, q, _, _ = entry
    x, _, z = upright_tip(q)
    gx, gz = goal_at(t)
    return (gx - x) * AX + (gz - z) * AZ


def test_draw_the_label():
    log = press()[::40]
    a, b = on_lid(-0.14), on_lid(0.14)
    viz.arm3d([upright_links(q) for _, q, _, _ in log], axes=True, name="impedance", scale=0.07,
              lines=[((a[0], 0.0, a[1]), (b[0], 0.0, b[1]))], labels=["base", "shoulder", "elbow", "gripper"],
              arrows=[[{"start": upright_tip(e[1]), "vec": [0.015 * NX * force(e), 0.0, 0.015 * NZ * force(e)], "label": "push back"}] for e in log],
              title="Rubbing a label onto a sloping lid", caption="The line is the lid, tilted by 30 degrees.")
    viz.chart("Force on the lid", [e[0] for e in log], [force(e) for e in log], label="force (N)", x_label="time (s)", y_label="N", hline=K_INTO * AIM)
    assert log


def test_a_level_surface():
    K = stiffness(0.0, 1500.0, 200.0)
    assert abs(K[0][0] - 1500) < 1e-9 and abs(K[1][1] - 200) < 1e-9 and abs(K[0][1]) < 1e-9, f"not tilted: stiff along x, soft along z. Got {K}"


def test_soft_into_the_tilted_lid():
    K = stiffness(TILT, K_ALONG, K_INTO)
    Fx, Fz = mat_vec(K, [0.01 * NX, 0.01 * NZ])
    into, along = Fx * NX + Fz * NZ, Fx * AX + Fz * AZ
    assert abs(into - 2.0) < 1e-9 and abs(along) < 1e-9, f"1 cm off, straight out of the lid: 2 N straight back and nothing sideways. Got {into:.1f} N and {along:.1f} N"


def test_the_push_is_what_we_set():
    want = K_INTO * AIM * K_LID / (K_LID + K_INTO)  # two springs in a row: ours and the lid's
    got = [force(e) for e in press() if e[0] > 0.45]
    assert max(abs(f - want) for f in got) < 0.6, f"the push should stay near {want:.1f} N all the way, it runs from {min(got):.1f} to {max(got):.1f} N"


def test_stays_on_its_place_along_the_lid():
    worst = max(abs(off_line(e)) for e in press())
    assert worst < 0.008, f"the label ends up {1000 * worst:.0f} mm out of place along the lid"
