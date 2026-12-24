from lab import viz

from ctrl.loop import run
from ctrl.pid import pid_controller
from ik.upright import upright_links, upright_tip

START, GOAL = [-0.8, 0.6], [0.8, -0.4]
KP, KD, KI = [80.0, 30.0], [14.0, 4.0], [120.0, 40.0]
LIMITS = [30.0, 12.0]  # N m
DT = 0.002
_runs = {}


def box(t, q, qdot):
    """1 kg in the gripper. The controller doesn't know about it."""
    return [0.0, -9.81]


def lift(ki=tuple(KI)):
    if ki not in _runs:
        _runs[ki] = run(pid_controller(GOAL, KP, KD, list(ki), LIMITS, DT), START, 5.0, dt=DT, push=box)
    return _runs[ki]


def test_draw_the_lift():
    log = lift()[::40]
    viz.arm3d([upright_links(q) for _, q, _, _ in log], axes=True, name="pid", scale=0.08, target=upright_tip(GOAL),
              labels=["base", "shoulder", "elbow", "gripper"], title="Lifting a box nobody mentioned",
              caption="1 kg in the gripper. The model says the gripper is empty.")
    viz.chart("Shoulder angle", [t for t, *_ in log], [q[0] for _, q, _, _ in log], label="shoulder (rad)", x_label="time (s)", y_label="rad", hline=GOAL[0])
    assert log


def test_the_integral_removes_the_error():
    q = lift()[-1][1]
    off = [g - x for g, x in zip(GOAL, q)]
    assert max(abs(x) for x in off) < 2e-3, f"after 5 s the sum has learned the box's weight, but the joints are off by {[round(x, 3) for x in off]} rad"


def test_without_it_the_arm_stays_low():
    q = lift((0.0, 0.0))[-1][1]
    assert GOAL[0] - q[0] > 0.05, "with ki = 0 the box holds the shoulder below its goal"


def test_no_big_overshoot_after_saturation():
    log = lift()
    past = max(q[0] for _, q, _, _ in log) - GOAL[0]
    assert past < 0.15, f"the shoulder swings {past:.2f} rad past its goal: the sum grew while the motor was already at {LIMITS[0]:.0f} N m"


def test_the_sum_waits_while_the_motor_is_stuck():
    c = pid_controller([1.0, 0.0], KP, [0.0, 0.0], KI, LIMITS, DT)
    for _ in range(1000):
        c(0.0, [0.0, 0.0], [0.0, 0.0])  # far below the goal: the shoulder motor is at its limit
    tau = c(0.0, [1.0, 0.0], [0.0, 0.0])[0]  # now on the goal
    assert tau < 15.0, f"2 s against the limit must leave nothing behind: on the goal the shoulder still pushes with {tau:.1f} N m"


def test_never_over_the_limits():
    assert all(abs(t) <= lim + 1e-9 for _, _, _, tau in lift() for t, lim in zip(tau, LIMITS))
