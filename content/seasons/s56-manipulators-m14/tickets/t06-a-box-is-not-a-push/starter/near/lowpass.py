"""Smooth with a single number of memory."""


def low_pass(readings, dt, tau):
    """Smoothed readings. dt: seconds between two readings. tau: the time constant in seconds."""
    share = dt / (tau + dt)
    out, value = [], None
    for reading in readings:
        value = reading if value is None else value + share * (reading - value)
        out.append(value)
    return out
