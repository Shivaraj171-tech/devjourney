from lab import viz

from ctrl.energy import damper_power, first_climb, stored_energy
from ctrl.gravity_comp import hold_controller
from ctrl.loop import run
from ik.upright import upright_links, upright_tip

START, GOAL = [-0.4, 1.0], [0.8, 0.1]
KP, KD = [60.0, 20.0], [4.0, 1.0]  # weakly damped: it swings past the goal a few times
_run = {}


def healthy():
    if "log" not in _run:
        _run["log"] = run(hold_controller(GOAL, KP, KD, START), START, 3.0, dt=0.001)
    return _run["log"]


def test_draw_the_energy():
    log = healthy()[::40]
    viz.arm3d([upright_links(q) for _, q, _, _ in log], axes=True, name="energy", scale=0.08, target=upright_tip(GOAL),
              labels=["base", "shoulder", "elbow", "gripper"], title="A healthy arm, weakly damped",
              caption="It swings past the goal and back. Nothing is wrong with it.")
    viz.chart("Energy V", [t for t, *_ in log], [stored_energy(q, v, GOAL, KP) for _, q, v, _ in log], label="your V", x_label="time (s)", y_label="joules")
    assert log


def test_a_stretched_spring():
    V = stored_energy([0.3, 0.1], [0.0, 0.0], [0.8, 0.1], KP)
    assert abs(V - 7.5) < 1e-9, f"60 N m/rad stretched by 0.5 rad stores 1/2 * 60 * 0.25 = 7.5 J, got {V}"


def test_zero_on_the_goal():
    assert stored_energy(GOAL, [0.0, 0.0], GOAL, KP) == 0.0


def test_only_the_dampers_change_it():
    log = healthy()
    for k in (100, 400, 900, 1500):
        (t0, q0, v0, _), (t1, q1, v1, _) = log[k - 1], log[k + 1]
        rate = (stored_energy(q1, v1, GOAL, KP) - stored_energy(q0, v0, GOAL, KP)) / (t1 - t0)
        want = damper_power(log[k][2], KD)
        assert abs(rate - want) < 0.5, f"t = {log[k][0]:.1f} s: the dampers take {want:.1f} W, but your V changes by {rate:.1f} W"


def test_no_false_alarm():
    t = first_climb(healthy(), GOAL, KP)
    assert t is None, f"this arm is fine, and the monitor stops it at t = {t:.2f} s because V climbed"


def test_catches_a_push():
    shove = lambda t, q, v: [0.0, 40.0] if 1.5 <= t < 1.6 else [0.0, 0.0]
    t = first_climb(run(hold_controller(GOAL, KP, KD, START), START, 3.0, dt=0.001, push=shove), GOAL, KP)
    assert t is not None and 1.5 <= t < 1.65, f"somebody shoves the gripper at 1.5 s, the monitor says {t}"
