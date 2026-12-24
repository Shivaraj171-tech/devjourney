"""Pick and place as a list of phases, and the rule for going from one to the next.

    down -> close -> lift -> carry -> lower -> open -> away

The arm moves in down, lift, carry, lower and away, and those phases end when it has arrived.
In close and open it stands still and waits for the FINGERS. They need time, and how much
depends on the gripper, the air pressure and the box. So ask the force sensor, never the clock.
"""
ORDER = ["down", "close", "lift", "carry", "lower", "open", "away"]
FINGERS_CLOSED = ("close", "lift", "carry", "lower")
RELEASED = 0.2  # N: below this the fingers have let go


def next_phase(phase, arrived, force, needed):
    """The phase for the next tick. force: what each finger presses with now; needed: what the box takes."""
    if phase == "close":
        done = force >= needed
    elif phase == "open":
        done = force <= RELEASED
    else:
        done = arrived
    if done and phase != ORDER[-1]:
        return ORDER[ORDER.index(phase) + 1]
    return phase


def grip_command(phase, needed, reserve=1.5):
    """The force the fingers are told to press with, in N."""
    return reserve * needed if phase in FINGERS_CLOSED else 0.0
