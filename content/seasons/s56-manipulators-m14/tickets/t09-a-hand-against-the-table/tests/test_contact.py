import math

from lab import viz

from near.contact import arm_mass, together, top_speed

SPRING, HAND = 75_000.0, 0.6  # a hand, as in a published table: 75 N per millimetre, 0.6 kg


def bump(speed, arm, body, spring=SPRING):
    """Simulate the touch and return the largest force. body=None: clamped."""
    x_arm, v_arm, x_body, v_body, most, dt = 0.0, speed, 0.0, 0.0, 0.0, 1e-6
    while v_arm > v_body:
        force = spring * (x_arm - x_body)
        most = max(most, force)
        v_arm -= force / arm * dt
        if body is not None:
            v_body += force / body * dt
        x_arm, x_body = x_arm + v_arm * dt, x_body + v_body * dt
    return most


def test_what_counts_as_mass():
    assert abs(together(6.0, 3.0) - 2.0) < 1e-9, f"6 kg against 3 kg count like 2 kg, got {together(6.0, 3.0):.1f}"
    assert abs(together(15.0) - 15.0) < 1e-9, "against a clamped hand the arm counts in full"
    assert together(1000.0, 0.6) < 0.6, "it is never more than the lighter of the two"


def test_a_free_hand():
    speed = top_speed(280.0, SPRING, 15.0, HAND)
    force = bump(speed, 15.0, HAND)
    assert abs(force - 280.0) < 3, f"at {speed:.2f} m/s the hand gets {force:.0f} N instead of 280"


def test_a_clamped_hand():
    speed = top_speed(140.0, SPRING, 15.0)
    force = bump(speed, 15.0, None)
    assert abs(force - 140.0) < 2, f"at {speed:.2f} m/s the clamped hand gets {force:.0f} N instead of 140"


def test_a_heavier_load_means_slower():
    loads = [0, 1, 2, 4, 6, 8, 10]
    free = [top_speed(280.0, SPRING, arm_mass(30.0, m), HAND) for m in loads]
    clamped = [top_speed(140.0, SPRING, arm_mass(30.0, m)) for m in loads]
    viz.chart("speed", loads, free, label="free hand", x_label="load (kg)", y_label="m/s", title="How fast may the arm be?")
    viz.chart("speed", loads, clamped, label="hand against the table")
    assert all(b < a for a, b in zip(clamped, clamped[1:])), "more load, less speed"
    assert free[0] / clamped[0] > 8, f"a clamped hand asks for a far slower arm, got {free[0]:.2f} and {clamped[0]:.2f} m/s"


def test_twice_the_force_twice_the_speed():
    assert math.isclose(top_speed(200.0, SPRING, 10.0), 2 * top_speed(100.0, SPRING, 10.0))
