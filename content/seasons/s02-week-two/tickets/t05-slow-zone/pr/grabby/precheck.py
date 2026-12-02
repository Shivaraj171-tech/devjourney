"""The pre-move check shown on Grabby's screen."""

from grabby.joints import hot_joints
from grabby.safety import must_stop, slow_down
from grabby.sensors import mm_to_m
from grabby.tray import overloaded, tray_weight


def precheck(weights, distance_mm, temps=None):
    """Return the pre-move check, one line per item.

    weights: the boxes on the tray, in grams.
    distance_mm: the nearest obstacle, from the distance sensor.
    temps: one temperature per joint, or None if the sensors were not read.
    Speed is slow under 500 mm, full otherwise.
    Grabby may move only when the tray is not overloaded, it doesn't have to stop,
    and the temperatures were read and no joint is hot.

    Example for [2500, 2500, 900], 150, [40, 72, 55, 70, 31, 90]:
        Load: 5900 g (over the limit)
        Nearest: 0.15 m (stop)
        Hot joints: [1, 3, 5]
        Speed: slow
        Move: no
    """
    load = tray_weight(weights)
    too_heavy = overloaded(weights)
    load_note = "over the limit" if too_heavy else "ok"
    nearest = mm_to_m(distance_mm)
    stop = must_stop(distance_mm)
    nearest_note = "stop" if stop else "clear"
    speed = "slow" if slow_down(distance_mm) else "full"
    if temps is None:
        hot = "not read"
        any_hot = True
    else:
        hot = hot_joints(temps)
        any_hot = len(hot) > 0
    move = "no" if too_heavy or stop or any_hot else "yes"

    return (
        f"Load: {load} g ({load_note})\n"
        f"Nearest: {nearest} m ({nearest_note})\n"
        f"Hot joints: {hot}\n"
        f"Speed: {speed}\n"
        f"Move: {move}"
    )
