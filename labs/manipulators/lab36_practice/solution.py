"""Lab 36 reference solution: let the copy drive, practise with a teacher, plan ahead, and judge honestly."""

from __future__ import annotations

from math import comb

import numpy as np


def roll_out(policy, hand, box, steps: int, dt: float):
    """(way, seen): the (steps + 1, 2) places of the hand when the policy steers, and what it saw before each
    action, (steps, 4). Each action decides what is seen next: hand + dt * policy(seen)."""
    way, seen = [np.asarray(hand, dtype=float)], []
    for _ in range(steps):
        seen.append(np.concatenate([way[-1], box]))
        way.append(way[-1] + dt * policy(seen[-1]))
    return np.array(way), np.array(seen)


def practise(X, Y, teacher, train, new_job, rounds: int, runs: int, steps: int, dt: float):
    """DAgger. Each round: train a copy on everything so far, let it drive `runs` new jobs, ask the teacher
    what they would have done at every place it saw, and add that. At the end train once more.
    train(X, Y) gives a policy and new_job() gives (hand, box). Returns (policy, X, Y)."""
    for _ in range(rounds):
        policy = train(X, Y)
        seen = np.vstack([roll_out(policy, *new_job(), steps, dt)[1] for _ in range(runs)])
        X, Y = np.vstack([X, seen]), np.vstack([Y, [teacher(s) for s in seen]])
    return train(X, Y), X, Y


def plans(recording, k: int):
    """(seen, the next k actions in one row): (N, d) and (N, k m). After the end of a recording the hand
    rests, so missing actions are 0."""
    did = np.asarray(recording["did"], dtype=float)
    longer = np.vstack([did, np.zeros((k - 1, did.shape[1]))])
    return np.array(recording["seen"], dtype=float), np.array([longer[i:i + k].ravel() for i in range(len(did))])


def run_plans(planner, world, moments: int):
    """Look, plan, carry out the whole plan, look again, until world.result is set or `moments` moves are done.
    planner(seen) is one row of k (2,) moves. Returns world.result, or "stuck" if nothing happened."""
    done = 0
    while done < moments:
        for step in planner(world.look()).reshape(-1, 2):
            world.move(step)
            done += 1
            if world.result:
                return world.result
            if done == moments:
                break
    return "stuck"


def wilson(wins: int, runs: int, z: float = 1.96):
    """(low, high): the range that probably holds the true success rate. (0, 1) without any runs."""
    if runs == 0:
        return 0.0, 1.0
    p, grow = wins / runs, 1 + z**2 / runs
    middle = (p + z**2 / (2 * runs)) / grow
    half = z * np.sqrt(p * (1 - p) / runs + z**2 / (4 * runs**2)) / grow
    return float(middle - half), float(middle + half)


def paired_p(a, b) -> float:
    """Two copies did the SAME jobs; a and b say which ones each got right. Only the jobs where they differ
    count. If both were equally good, each of those would be a fair coin. Returns the chance that n such
    coins split at least as unevenly as here (both directions counted, at most 1)."""
    a, b = np.asarray(a, dtype=bool), np.asarray(b, dtype=bool)
    only_a, only_b = int(np.sum(a & ~b)), int(np.sum(b & ~a))
    n, few = only_a + only_b, min(only_a, only_b)
    return min(1.0, 2 * sum(comb(n, i) for i in range(few + 1)) / 2**n)
