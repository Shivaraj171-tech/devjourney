"""Joint temperatures. Grabby has six joints, numbered 0 to 5 from the base up."""

TOO_HOT = 70  # degrees Celsius


def hot_joints(temps):
    """The numbers of the joints at TOO_HOT or above, in order.

    `temps` has one reading per joint: temps[0] is joint 0, and so on.
    For example, hot_joints([40, 72, 55, 70, 31, 90]) gives [1, 3, 5].
    """
    hot = []
    for joint in range(len(temps)):
        if temps[joint] >= TOO_HOT:
            hot.append(joint)
    return hot
