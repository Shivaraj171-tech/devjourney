"""How far away must a person be, so that the arm stands still before they arrive? In metres and seconds."""


def needed_gap(arm_speed, person_speed=1.6, react=0.1, brakes=3.0, extra=0.2):
    """The smallest safe distance at this arm speed.

    react: from the scanner's look to the start of braking. brakes: how fast the arm loses speed, in m/s².
    extra: for the scanner's error and an outstretched hand.
    """
    person = person_speed * (react + arm_speed / brakes)
    arm = arm_speed * react + arm_speed ** 2 / (2 * brakes)
    return person + arm + extra
