"""Checks for the simulator project."""

import math

import sim
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def off(t, q, speed):
    return 0.0


def energy(q, speed):
    return 0.5 * (2.0 * 0.36 / 3) * speed**2 + 2.0 * 9.81 * 0.3 * math.sin(q)


def test_gravity_torque():
    gravity_torque = need(sim, "gravity_torque")
    for q, want in ((0, 5.886), (math.pi / 2, 0), (math.pi, -5.886), (-math.pi / 3, 2.943)):
        got = gravity_torque(q)
        assert got is not None and abs(got - want) < 1e-6, f"at {math.degrees(q):.0f}° expected {want} N m, got {got}"


def test_acceleration_of_a_dropped_rod():
    acceleration = need(sim, "acceleration")
    got = acceleration(0, 0, 0, 0)
    assert got is not None and abs(got + 24.525) < 1e-6, f"dropped from straight out: expected -24.525 rad/s², got {got}"
    got = acceleration(math.pi / 2, 0, 1.2, 0)
    assert abs(got - 5.0) < 1e-6, f"1.2 N m on an upright rod: expected 5.0 rad/s², got {got}"


def test_friction_slows_it():
    acceleration = need(sim, "acceleration")
    got = acceleration(math.pi / 2, 2.0, 0, 0.12)
    assert abs(got + 1.0) < 1e-6, f"friction should slow a rod that turns forwards: expected -1.0 rad/s², got {got}"


def test_the_right_torque_holds_it():
    simulate = need(sim, "simulate")
    out = simulate(0.5, 0.0, lambda t, q, v: 5.886 * math.cos(q), 1.0, 0.001, 0.0)
    assert out is not None and len(out) == 1001, f"expected the start and 1000 steps, got {len(out or [])} entries"
    assert abs(out[-1][0] - 1.0) < 1e-9, f"the last time should be 1.0 s, got {out[-1][0]}"
    assert abs(out[-1][1] - 0.5) < 1e-6, f"held by the motor it should stay at 0.5, got {out[-1][1]:.4f}"


def test_it_swings_at_the_right_pace():
    simulate = need(sim, "simulate")
    out = simulate(-math.pi / 2 + 0.05, 0.0, off, 3.0, 0.001, 0.0)
    crossings = [b[0] for a, b in zip(out, out[1:]) if a[1] > -math.pi / 2 >= b[1]]
    assert len(crossings) >= 2, "a rod let go near the bottom should swing to and fro"
    period = crossings[1] - crossings[0]
    assert abs(period - 1.269) < 0.01, f"one small swing should take 1.27 s, got {period:.2f} s"


def test_no_energy_from_nowhere():
    simulate = need(sim, "simulate")
    out = simulate(0.0, 0.0, off, 5.0, 0.001, 0.0)
    es = [energy(q, v) for _, q, v in out]
    viz.chart("energy", [o[0] for o in out], es, y_label="J", x_label="s", label="your arm", hline=es[0], title="Energy without friction")
    drift = max(abs(e - es[0]) for e in es)
    assert drift < 0.1, f"without friction the energy should stay near {es[0]:.2f} J, got {drift:.2f} J of drift"


def test_friction_brings_it_to_rest():
    simulate = need(sim, "simulate")
    out = simulate(0.0, 0.0, off, 10.0, 0.002, 0.6)
    viz.arm([[q] for _, q, _ in out[::25]], (0.6,), title="Motors off, with friction")
    _, q, speed = out[-1]
    assert abs(q + math.pi / 2) < 0.01 and abs(speed) < 0.01, (
        f"it should hang still at -90°, got {math.degrees(q):.1f}° at {speed:.2f} rad/s")
