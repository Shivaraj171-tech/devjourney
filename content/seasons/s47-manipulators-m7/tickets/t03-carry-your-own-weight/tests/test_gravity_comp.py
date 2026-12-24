import math

from lab import viz

from ctrl.gravity_comp import hold_controller
from ctrl.loop import run
from ik.upright import upright_links, upright_tip

START, GOAL = [1.3, -0.9], [0.2, 0.2]
KP, KD = [60.0, 20.0], [10.0, 3.0]
_run = {}


def moved():
    if "log" not in _run:
        _run["log"] = run(hold_controller(GOAL, KP, KD, START), START, 3.0)
    return _run["log"]


def test_draw_the_move():
    log = moved()[::25]
    viz.arm3d([upright_links(q) for _, q, _, _ in log], axes=True, name="gravity-comp", scale=0.08, target=upright_tip(GOAL),
              labels=["base", "shoulder", "elbow", "gripper"], title="From high up to nearly level",
              caption="Soft springs, and a model that carries the weight.")
    viz.chart("Shoulder error", [t for t, *_ in log], [GOAL[0] - q[0] for _, q, _, _ in log], label="goal - angle (rad)", x_label="time (s)", y_label="rad", hline=0.0)
    assert log


def test_arrives_exactly():
    q = moved()[-1][1]
    off = [g - x for g, x in zip(GOAL, q)]
    assert max(abs(x) for x in off) < 1e-3, f"after 3 s both joints must be on the goal, they are off by {[round(x, 3) for x in off]} rad"


def test_arrives_from_anywhere():
    for start, goal in (([-0.6, 0.9], [0.9, -0.5]), ([0.2, 0.2], [1.3, -0.9])):
        q = run(hold_controller(goal, KP, KD, start), start, 3.0)[-1][1]
        assert math.dist(q, goal) < 1e-3, f"from {start} to {goal}: ends {math.dist(q, goal):.3f} rad away"


def test_float_mode():
    controller = hold_controller(GOAL, [0.0, 0.0], [0.5, 0.2], START)
    for pose in (START, [0.0, 0.0], [0.7, 0.6]):
        q = run(controller, pose, 1.0)[-1][1]
        assert math.dist(q, pose) < 1e-6, f"kp = 0 is float mode: left at {pose} the arm must stay there, it drifts {math.dist(q, pose):.2f} rad in 1 s"


def test_damps_a_moving_arm():
    tau = hold_controller(GOAL, KP, KD, START)(0.0, GOAL, [1.0, 0.0])
    still = hold_controller(GOAL, KP, KD, START)(0.0, GOAL, [0.0, 0.0])
    assert abs(still[0] - tau[0] - 10.0) < 1e-9, "at 1 rad/s the shoulder's damper takes 10 N m"
