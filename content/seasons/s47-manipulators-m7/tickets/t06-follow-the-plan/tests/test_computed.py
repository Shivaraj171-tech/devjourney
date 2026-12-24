import math

from lab import viz

from ctrl.computed import computed_torque_controller, plan
from ctrl.loop import run
from ik.upright import upright_links, upright_tip

Q0, Q1, T, WN = [-1.2, 0.3], [0.8, -0.6], 1.0, 10.0
OFF = [-0.8, 0.3]  # where the arm really is when the move starts
_runs = {}


def follow(start):
    if tuple(start) not in _runs:
        _runs[tuple(start)] = run(computed_torque_controller(plan(Q0, Q1, T), WN), start, 1.6, dt=0.001)
    return _runs[tuple(start)]


def errors(log):
    at = plan(Q0, Q1, T)
    return [[p - x for p, x in zip(at(t)[0], q)] for t, q, _, _ in log]


def promised(e0, t):
    """The solution of e'' + 2 wn e' + wn² e = 0 from e0 at rest."""
    return e0 * (1 + WN * t) * math.exp(-WN * t)


def test_draw_the_tracking():
    log = follow(OFF)
    err, some = errors(log)[::32], log[::32]
    viz.arm3d([upright_links(q) for _, q, _, _ in some], axes=True, name="computed", scale=0.08, target=upright_tip(Q1),
              labels=["base", "shoulder", "elbow", "gripper"], title="Catching up with the plan",
              caption="The arm starts 0.4 rad ahead of its plan at the shoulder. The elbow starts exactly on it.")
    times = [t for t, *_ in some]
    viz.chart("Tracking error", times, [e[0] for e in err], label="shoulder", x_label="time (s)", y_label="rad")
    viz.chart("Tracking error", times, [e[1] for e in err], label="elbow")
    viz.chart("Tracking error", times, [promised(-0.4, t) for t in times], label="promised for the shoulder")
    assert log


def test_follows_the_plan():
    worst = max(math.hypot(*e) for e in errors(follow(Q0)))
    assert worst < 0.005, f"starting on the plan, the arm should stay on it. Worst error {worst:.4f} rad"


def test_the_error_dies_out_as_promised():
    log = follow(OFF)
    for (t, *_), e in list(zip(log, errors(log)))[::100]:
        assert abs(e[0] - promised(-0.4, t)) < 0.01, f"t = {t:.1f} s: the shoulder's error should be {promised(-0.4, t):.3f} rad, it is {e[0]:.3f}"


def test_one_joints_error_leaves_the_other_alone():
    worst = max(abs(e[1]) for e in errors(follow(OFF)))
    assert worst < 0.01, f"only the shoulder started off its plan, but the elbow is pulled {worst:.3f} rad away from its own"


def test_holds_at_the_end():
    _, q, qdot, _ = follow(OFF)[-1]
    assert math.dist(q, Q1) < 1e-3 and math.hypot(*qdot) < 0.01, "after the move the arm rests on the goal"
