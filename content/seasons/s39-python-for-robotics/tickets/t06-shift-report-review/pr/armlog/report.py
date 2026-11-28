"""End-of-shift report for Rosa: which joint worked hardest, and which ticks to look at."""
from armlog.log import travel


def busiest_joint(joints):
    """The name of the joint that turned furthest this shift.

    `joints` is a list of (name, angles) pairs, e.g. [("shoulder", [...]), ("elbow", [...])].
    """
    name, angles = max(joints, key=lambda joint: joint[1])
    return name


def worst_ticks(errors, n):
    """The n ticks with the biggest tracking error either way, worst first."""
    ticks = range(len(errors))
    return sorted(ticks, key=lambda tick: abs(errors[tick]))[:n]


def each_joint(joints, measure):
    """[(name, measure(angles)), ...] for every joint. `measure` is any function of one log."""
    return [(name, measure(angles)) for name, angles in joints]


def shift_summary(joints):
    """One line per joint: its name and how far it travelled, to the nearest degree."""
    return [f"{name}: {total:.0f} deg" for name, total in each_joint(joints, travel())]
