import math

from lab import viz

from ctrl.loop import run_arm
from ctrl.tune import arm_controller, brake_share, joint_gains
from dyn.bodies import ARM3
from dyn.terms import mass_matrix
from kin.arm3_dh import arm3_frames
from vel.geometric import origin

START, GOAL, WN = [0.0, 0.2, -0.3], [0.5, 0.6, -0.8], 20.0
LIMITS = [60.0, 60.0, 30.0]
DT = 0.004  # the controller runs at 250 Hz
_run = {}


def moved():
    if "log" not in _run:
        _run["log"] = run_arm(ARM3, arm_controller(ARM3, GOAL, WN), START, 0.8, dt=DT, limits=LIMITS)
    return _run["log"]


def test_draw_the_move():
    log = moved()[::4]
    viz.arm3d([arm3_frames(q)[1:] for _, q, _, _ in log], local=False, axes=True, name="tune", scale=0.08,
              target=origin(arm3_frames(GOAL)[-1]), labels=["base", "frame 1", "frame 2", "wrist"],
              title="Cell 3 pick, 0.8 seconds", caption="250 torque updates per second, as in the cell.")
    every = moved()[:100]
    viz.chart("Elbow motor", [t for t, *_ in every], [tau[2] for *_, tau in every], label="torque (N m)", x_label="time (s)", y_label="N m")
    assert log


def test_every_joint_gets_its_own_gains():
    M = mass_matrix(ARM3, GOAL)
    kp, kd = joint_gains(ARM3, GOAL, WN)
    for j in range(3):
        assert abs(kp[j] - M[j][j] * WN ** 2) < 1e-9 and abs(kd[j] - 2 * WN * M[j][j]) < 1e-9, \
            f"joint {j + 1} has J = {M[j][j]:.3f} kg m²: kp = {M[j][j] * WN ** 2:.1f}, kd = {2 * WN * M[j][j]:.2f}. Got {kp[j]:.1f} and {kd[j]:.2f}"


def test_no_damper_stops_a_joint_dead_in_one_tick():
    share = brake_share(ARM3, GOAL, joint_gains(ARM3, GOAL, WN)[1], DT)
    worst = max(range(3), key=lambda j: share[j])
    assert share[worst] < 0.5, f"joint {worst + 1}: the damper takes {100 * share[worst]:.0f}% of its speed in one 4 ms tick"


def test_the_elbow_does_not_shake():
    signs = [tau[2] > 0 for *_, tau in moved()[-50:]]
    flips = sum(a != b for a, b in zip(signs, signs[1:]))
    assert flips < 5, f"in the last 0.2 s the elbow motor changes direction {flips} times"


def test_arrives():
    _, q, qdot, _ = moved()[-1]
    assert math.dist(q, GOAL) < 5e-3 and math.hypot(*qdot) < 0.1, f"after 0.8 s: {math.dist(q, GOAL):.3f} rad away, moving at {math.hypot(*qdot):.1f} rad/s"
