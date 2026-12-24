import math

from lab import viz

from dyn.gravity import gravity_torques
from dyn.simulate import energy, simulate, step
from ik.upright import upright_links, upright_tip

Q0, SECONDS = [-1.0, 0.2], 10.0
_run = {}


def released():
    """The brake test: let go at Q0 and record 10 seconds with the motors off."""
    if "states" not in _run:
        _run["states"] = simulate(Q0, [0.0, 0.0], SECONDS)
    return _run["states"]


def test_draw_the_released_arm():
    states = released()
    viz.arm3d([upright_links(q) for q, _ in states[-400::5]], axes=True, name="simulate", scale=0.08,
              labels=["base", "shoulder", "elbow", "gripper"], title="The last 2 seconds of the brake test",
              caption="Released from rest 10 seconds ago, motors off, no friction.",
              lines=[((-0.6, 0.0, upright_tip(Q0)[2]), (0.8, 0.0, upright_tip(Q0)[2]))])
    some = states[::10]
    viz.chart("Total energy", [0.05 * k for k in range(len(some))], [energy(q, v) for q, v in some], label="kinetic + potential", x_label="time (s)", y_label="joules", hline=energy(Q0, [0.0, 0.0]))
    lowest = energy([-math.pi / 2, 0.0], [0.0, 0.0])
    viz.chart("Total energy", [0.0, SECONDS], [lowest, lowest], label="lowest possible: hanging still")
    assert states


def test_one_step_from_rest():
    q, v = step([0.0, 0.0], [0.0, 0.0], [0.0, 0.0], 0.01)
    assert v[0] < 0, "let go of a level arm and the shoulder drops"
    assert abs(q[0] - 0.01 * v[0]) < 1e-12, f"the joints move with the speed they have AFTER the update: {0.01 * v[0]:.6f} rad, got {q[0]:.6f}"


def test_no_energy_from_nowhere():
    E = [energy(q, v) for q, v in released()]
    worst = max(E) - E[0]
    assert worst < 0.2, f"motors off, and after {SECONDS:.0f} s the arm has gained {worst:.2f} J"


def test_never_swings_higher_than_released():
    top, start = max(upright_tip(q)[2] for q, _ in released()), upright_tip(Q0)[2]
    assert top < start + 0.03, f"released at z = {start:.3f} m, the gripper later reaches {top:.3f} m"


def test_smaller_steps_agree():
    coarse, fine = simulate(Q0, [0.0, 0.0], 1.0, 0.005)[-1][0], simulate(Q0, [0.0, 0.0], 1.0, 0.001)[-1][0]
    assert math.dist(coarse, fine) < 0.03, f"after 1 s the 5 ms and 1 ms runs are {math.dist(coarse, fine):.3f} rad apart"


def test_holding_torque_holds():
    q, _ = simulate([0.4, 0.5], [0.0, 0.0], 0.5, torque=lambda t, q, v: gravity_torques(q))[-1]
    assert math.dist(q, [0.4, 0.5]) < 1e-6, "with exactly the gravity torques the arm stays put"
