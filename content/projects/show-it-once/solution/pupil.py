"""An arm that learns to pack boxes by watching. This file is yours."""
import math

import table


def matters(seen):
    """The part of a view that decides the step: the way to the next goal, and the fingers."""
    box_x, box_y, bin_x, bin_y, fingers = seen
    return (bin_x, bin_y, fingers) if fingers == 1 else (box_x, box_y, fingers)


def copy(examples):
    """A policy that repeats the step of the most similar example."""
    known = [(matters(seen), step) for seen, step in examples]
    spread = [(max(c) - min(c)) or 1.0 for c in zip(*(seen for seen, _ in known))]

    def policy(seen):
        now = matters(seen)
        return min(known, key=lambda e: sum(((a - b) / s) ** 2 for a, b, s in zip(e[0], now, spread)))[1]

    return policy


def drive(policy, world, moments):
    """Let the policy steer until the box is packed. Returns every view it had."""
    views = []
    while len(views) < moments and not world.packed():
        views.append(world.look())
        world.do(policy(views[-1]))
    return views


def practise(examples, teacher, rounds):
    """rounds: a list of rounds, each one a list of tables to practise on."""
    examples = list(examples)
    for tables in rounds:
        policy = copy(examples)
        for world in tables:
            examples += [(seen, teacher(seen)) for seen in drive(policy, world, 80)]
    return examples


def report(wins, runs):
    """The range the true success rate probably lies in (Wilson, 95 %)."""
    z, p = 1.96, wins / runs
    grow = 1 + z * z / runs
    middle = (p + z * z / (2 * runs)) / grow
    half = z * math.sqrt(p * (1 - p) / runs + z * z / (4 * runs * runs)) / grow
    return middle - half, middle + half
