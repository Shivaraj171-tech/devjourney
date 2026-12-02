"""Top speed for each joint, in degrees per second."""

MAX_SPEED = {
    "base": 30,
    "shoulder": 20,
    "elbow": 25,
}
SAFE_SPEED = 10  # for any joint that is not in MAX_SPEED yet


def speed_for(joint):
    """The top speed for `joint`. A joint that is not listed gets SAFE_SPEED."""
    return MAX_SPEED.get(joint, SAFE_SPEED)
