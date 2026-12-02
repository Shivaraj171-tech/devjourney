"""Grabby's status line, shown on the screen on its base."""

ROBOT_NAME = "Grabby"


def status_line(battery):
    """Return the status line, for example 'Grabby ready, battery 87%'.

    `battery` is a whole number from 0 to 100.
    """
    return f"{ROBOT_NAME} ready, battery {battery}%"
