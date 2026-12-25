import math

from lab import viz

from near.noise import trembling
from near.touch import touched

G = 9.81


def lift(load, moments=200):
    """The torque a 0.8 m arm of 2 kg needs while it swings up from 60 degrees below to level."""
    out = []
    for k in range(moments):
        angle = math.radians(-60 + 60 * k / (moments - 1))
        out.append((2.0 * 0.4 + load * 0.8) * G * math.cos(angle))
    return out


def push(torques, start, newton):
    """Somebody holds against it, 0.7 m from the joint."""
    return [t + (0.7 * newton if k >= start else 0.0) for k, t in enumerate(torques)]


def test_lifting_a_box_is_no_touch():
    model = lift(3.0)
    motor = trembling(model, 0.8, seed=3)
    viz.chart("torque", range(200), motor, label="motor", x_label="moment", y_label="Nm", title="Lifting 3 kg. Nobody is near")
    viz.chart("torque", range(200), model, label="expected")
    viz.chart("torque", range(200), [a - b for a, b in zip(motor, model)], label="motor minus expected")
    at = touched(motor, model)
    assert at is None, f"it stops at moment {at}, and nobody touched it"


def test_a_hand_is_noticed_with_and_without_a_box():
    for load in (0.0, 3.0):
        motor = trembling(push(lift(load), 120, 20.0), 0.8, seed=4)
        at = touched(motor, lift(load))
        assert at is not None and 120 <= at <= 124, f"with {load:.0f} kg, a push of 20 N at moment 120 was reported at {at}"


def test_a_push_in_the_direction_of_the_move():
    motor = trembling(push(lift(3.0), 60, -20.0), 0.8, seed=5)
    at = touched(motor, lift(3.0))
    assert at is not None and 60 <= at <= 64, f"a push that helps the motor counts too, got {at}"


def test_one_spike_is_no_touch():
    motor = lift(1.0)
    motor[50] += 90
    assert touched(motor, lift(1.0)) is None


def test_a_wrong_load_looks_like_a_touch():
    assert touched(lift(3.0), lift(0.0)) is not None, "if the model doesn't know about the box, it can't tell"
