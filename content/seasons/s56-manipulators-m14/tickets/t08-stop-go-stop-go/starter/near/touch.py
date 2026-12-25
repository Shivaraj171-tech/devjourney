"""Notice when the arm touches something it shouldn't."""


def touched(motor, expected, limit=6.0, in_a_row=3):
    """The first moment at which a touch is certain, or None.

    motor: the torque each moment, in Nm. expected: what the arm's own model says it needs, with its load.
    A touch is certain after `in_a_row` moments above the limit.
    """
    count = 0
    for k, (torque, model) in enumerate(zip(motor, expected)):
        count = count + 1 if abs(torque - model) > limit else 0
        if count == in_a_row:
            return k
    return None
