from lab import viz

from near.gap import needed_gap


def left_over(gap, arm_speed, person_speed=1.6, react=0.1, brakes=3.0):
    """Both move towards each other. How much room is left when the arm stands still?"""
    dt, t, speed, room = 0.0005, 0.0, arm_speed, [gap]
    while speed > 0:
        if t >= react:
            speed = max(0.0, speed - brakes * dt)
        gap -= (speed + person_speed) * dt
        t += dt
        room.append(gap)
    return gap, room


def test_the_arm_stands_before_anybody_arrives():
    for speed in (1.5, 1.0, 0.5, 0.25):
        rest, room = left_over(needed_gap(speed), speed)
        if speed == 1.5:
            viz.chart("room", [k * 0.0005 for k in range(0, len(room), 20)], room[::20], label="room between them", hline=0.2, x_label="s", y_label="m", title="The arm brakes from 1.5 m/s, the person walks on")
        assert rest > 0.19, f"at {speed} m/s, {rest * 100:.0f} cm are left when the arm stands still. It should be 20 cm"


def test_no_more_than_needed():
    rest, _ = left_over(needed_gap(1.0), 1.0)
    assert rest < 0.21, f"{rest * 100:.0f} cm are left. With such a gap the arm stands still far too often"


def test_an_arm_at_rest():
    assert abs(needed_gap(0.0) - 0.36) < 1e-9, "at rest: 0.1 s of walking, and the extra"


def test_better_brakes_help_twice():
    soft, hard = needed_gap(1.0, brakes=2.0), needed_gap(1.0, brakes=4.0)
    assert abs((soft - hard) - (0.4 + 0.125)) < 1e-9, "the arm rolls less far, and the person has less time to walk"
