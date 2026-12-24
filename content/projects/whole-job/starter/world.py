"""Plays a plan for a two-link arm and says what happened. Read only."""
import math

DT = 0.02          # seconds per tick
MAX_SPEED = 2.0    # rad/s, each joint
GRIP_TIME = 0.3    # seconds to close or open the gripper


def hand(q1, q2):
    return 0.5 * math.cos(q1) + 0.4 * math.cos(q1 + q2), 0.5 * math.sin(q1) + 0.4 * math.sin(q1 + q2)


def play(ticks, box):
    """ticks: a list of (q1, q2, closed). Returns {"boxes": where the box is at every
    tick, "problem": what went wrong first, or None}."""
    boxes, problem = [], None
    grip, holding, before = 0.0, False, None  # grip: 0 is open, 1 is closed

    def oops(k, text):
        return problem or f"At {k * DT:.2f} s: {text}"

    for k, (q1, q2, closed) in enumerate(ticks):
        here = hand(q1, q2)
        still = before is None or math.dist(here, hand(*before)) < 0.0005
        if before is not None and max(abs(q1 - before[0]), abs(q2 - before[1])) > MAX_SPEED * DT * 1.001:
            problem = oops(k, "a joint moved faster than MAX_SPEED.")
        was = grip
        grip = min(1.0, grip + DT / GRIP_TIME) if closed else max(0.0, grip - DT / GRIP_TIME)
        if grip > 0.999:
            grip = 1.0
        if grip != was and not still:
            problem = oops(k, "the hand moved while the gripper was still closing or opening.")
        if grip == 1.0 and was < 1.0 and still:
            if math.dist(here, box) < 0.005:
                holding = True
            else:
                problem = oops(k, f"the gripper closed on air, {math.dist(here, box) * 100:.1f} cm from the box.")
        if holding and grip < 1.0:
            holding = False
        if holding:
            box = here
        boxes.append(box)
        before = (q1, q2)
    return {"boxes": boxes, "problem": problem}
