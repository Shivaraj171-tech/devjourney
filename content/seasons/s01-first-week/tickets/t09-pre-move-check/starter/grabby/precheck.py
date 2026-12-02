"""The pre-move check shown on Grabby's screen."""

from grabby.joints import hot_joints
from grabby.safety import must_stop
from grabby.sensors import mm_to_m
from grabby.tray import overloaded, tray_weight


def precheck(weights, distance_mm, temps=None):
    """Return the pre-move check, one line per item.

    weights: the boxes on the tray, in grams.
    distance_mm: the nearest obstacle, from the distance sensor.
    temps: one temperature per joint, or None if the sensors were not read.
    Grabby may move only when the tray is not overloaded, it doesn't have to stop,
    and the temperatures were read and no joint is hot.

    Example for [2500, 2500, 900], 150, [40, 72, 55, 70, 31, 90]:
        Load: 5900 g (over the limit)
        Nearest: 0.15 m (stop)
        Hot joints: [1, 3, 5]
        Move: no
    """
    # TODO: use the helper functions imported above instead of these placeholders.
    load = 0
    load_note = "ok"
    nearest = 0
    nearest_note = "clear"
    hot = "not read"
    move = "no"

    return (
        f"Load: {load} g ({load_note})\n"
        f"Nearest: {nearest} m ({nearest_note})\n"
        f"Hot joints: {hot}\n"
        f"Move: {move}"
    )
