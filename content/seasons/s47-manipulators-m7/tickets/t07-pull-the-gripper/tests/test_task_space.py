import math

from lab import viz

from ctrl.loop import run_arm
from ctrl.task_space import spring_force, task_controller
from dyn.bodies import ARM3
from dyn.terms import gravity
from kin.arm3_dh import arm3_frames
from vel.geometric import geometric_jacobian, origin

START, GOAL = [1.8, 0.5, -0.9], [-0.35, 0.20, 0.55]
LIMITS = [40.0, 40.0, 20.0]
_run = {}


def gripper(q):
    return origin(arm3_frames(q)[-1])


def pulled():
    if "log" not in _run:
        _run["log"] = run_arm(ARM3, task_controller(ARM3, GOAL, 200.0, 30.0), START, 1.6, dt=0.005, limits=LIMITS)
    return _run["log"]


def test_draw_the_pull():
    log = pulled()[::5]
    forces = [spring_force(gripper(q), [0.0] * 3, GOAL, 200.0, 0.0) for _, q, _, _ in log]
    viz.arm3d([arm3_frames(q)[1:] for _, q, _, _ in log], local=False, axes=True, name="task", scale=0.08, target=GOAL,
              arrows=[[{"start": gripper(q), "vec": [0.003 * f for f in F], "label": "spring"}] for (_, q, _, _), F in zip(log, forces)],
              labels=["base", "frame 1", "frame 2", "wrist"], title="Pulled to the box by a spring",
              caption="The arrow is the pull of the virtual spring. No inverse kinematics anywhere.")
    viz.chart("Distance to the box", [t for t, *_ in log], [math.dist(gripper(q), GOAL) for _, q, _, _ in log], label="distance (m)", x_label="time (s)", y_label="m")
    assert log


def test_the_force():
    F = spring_force([0.0, 0.0, 0.0], [0.1, 0.0, 0.0], [0.2, 0.0, -0.1], 100.0, 10.0)
    assert math.dist(F, [19.0, 0.0, -10.0]) < 1e-9, f"100 N/m over (0.2, 0, -0.1) m, minus 10 N s/m at 0.1 m/s: [19, 0, -10] N, got {F}"


def test_power_in_equals_power_out():
    q, qdot = [0.3, 0.7, -1.1], [0.4, -0.6, 0.9]
    tau = [a - g for a, g in zip(task_controller(ARM3, GOAL, 200.0, 0.0)(0.0, q, [0.0] * 3), gravity(ARM3, q))]
    F = spring_force(gripper(q), [0.0] * 3, GOAL, 200.0, 0.0)
    v = [sum(a * b for a, b in zip(row, qdot)) for row in geometric_jacobian(arm3_frames(q))[:3]]
    joints, hand = sum(a * b for a, b in zip(tau, qdot)), sum(a * b for a, b in zip(F, v))
    assert abs(joints - hand) < 1e-9, f"the joints put in {joints:.2f} W, the gripper's pull delivers {hand:.2f} W. They must match"


def test_reaches_the_box():
    left = math.dist(gripper(pulled()[-1][1]), GOAL)
    assert left < 0.002, f"after 1.6 s the gripper is {100 * left:.1f} cm from the box"


def test_stays_put_on_target():
    q = [0.3, 0.7, -1.1]
    tau = task_controller(ARM3, gripper(q), 200.0, 30.0)(0.0, q, [0.0] * 3)
    assert math.dist(tau, gravity(ARM3, q)) < 1e-9, "on target and at rest only gravity is left to hold"
