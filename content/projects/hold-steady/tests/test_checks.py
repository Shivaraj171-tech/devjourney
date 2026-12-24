"""Checks for the hold steady project."""

import math

import controller
import joint
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


GOAL = math.radians(40)
DT = 0.002


def go(load):
    Controller = need(controller, "Controller")
    return joint.run(Controller(GOAL, DT), load, seconds=5.0, dt=DT)


def test_controller_remembers_its_goal():
    Controller = need(controller, "Controller")
    a, b = Controller(0.2, DT), Controller(0.9, DT)
    assert a is not b, "every call should make a new controller"


def test_pushes_the_right_way():
    Controller = need(controller, "Controller")
    assert hasattr(Controller, "torque"), "Not written yet: the torque method"
    straight_up = math.pi / 2
    up, down = Controller(straight_up + 0.2, DT).torque(straight_up, 0.0), Controller(straight_up - 0.2, DT).torque(straight_up, 0.0)
    assert up is not None and up > 0 > down, f"it should push towards the goal: expected plus and minus, got {up} and {down}"


def test_respects_the_motor():
    Controller = need(controller, "Controller")
    assert hasattr(Controller, "torque"), "Not written yet: the torque method"
    for goal in (50.0, -50.0):
        got = Controller(goal, DT).torque(0.0, 0.0)
        assert got is not None and abs(got) <= joint.MAX_TORQUE + 1e-9, f"the motor gives {joint.MAX_TORQUE} N m at most, got {got}"


def settles(load, name):
    out = go(load)
    worst = max(abs(math.degrees(q - GOAL)) for t, q in out if t >= 3.0)
    viz.arm([[q] for _, q in out[::20]], (joint.LENGTH,), name=name, title=f"Your controller, {name}",
            target=(joint.LENGTH * math.cos(GOAL), joint.LENGTH * math.sin(GOAL)))
    assert worst < 0.5, f"after 3 s it should be within 0.5° of the goal, got {worst:.1f}° off"


def test_empty_gripper_settles():
    settles(0.0, "empty")


def test_full_gripper_settles():
    settles(1.5, "1.5 kg")


def test_no_big_overshoot():
    peaks = {}
    for load in (0.0, 1.5):
        out = go(load)
        viz.chart("angle", [t for t, _ in out], [math.degrees(q) for _, q in out], label=f"{load} kg",
                  hline=40, x_label="s", y_label="degrees", title="Joint angle, empty and full")
        peaks[load] = max(math.degrees(q) for _, q in out)
        arrived = min(abs(math.degrees(q) - 40) for _, q in out)
        assert arrived < 2, f"with {load} kg it never gets near 40°: the closest should be under 2° off, got {arrived:.1f}°"
    for load, peak in peaks.items():
        assert peak < 45, f"with {load} kg it should stay under 45°, got {peak:.1f}°"
