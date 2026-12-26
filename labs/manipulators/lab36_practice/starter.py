"""Lab 36: let the copy drive, practise with a teacher, plan ahead, and judge honestly.

A policy is a function: seen (d,) or (N, d) -> action. Lab 35's train makes one from examples. The jobs, the
teacher and PickWorld (look() and move(step), with result None, "lifted" or "too early") are in toolbox.teach.
"""

from __future__ import annotations

from math import comb  # noqa: F401

import numpy as np


def roll_out(policy, hand, box, steps: int, dt: float):
    """(way, seen): the (steps + 1, 2) places of the hand when the policy steers, and what it saw before each
    action, (steps, 4). Each action decides what is seen next: hand + dt * policy(seen)."""
    # TODO: README step 1
    raise NotImplementedError("roll out")


def practise(X, Y, teacher, train, new_job, rounds: int, runs: int, steps: int, dt: float):
    """DAgger. Each round: train a copy on everything so far, let it drive `runs` new jobs, ask the teacher
    what they would have done at every place it saw, and add that. At the end train once more.
    train(X, Y) gives a policy and new_job() gives (hand, box). Returns (policy, X, Y)."""
    # TODO: README step 2
    raise NotImplementedError("practise")


def plans(recording, k: int):
    """(seen, the next k actions in one row): (N, d) and (N, k m). After the end of a recording the hand
    rests, so missing actions are 0."""
    # TODO: README step 3
    raise NotImplementedError("plans")


def run_plans(planner, world, moments: int):
    """Look, plan, carry out the whole plan, look again, until world.result is set or `moments` moves are done.
    planner(seen) is one row of k (2,) moves. Returns world.result, or "stuck" if nothing happened."""
    # TODO: README step 4
    raise NotImplementedError("run plans")


def wilson(wins: int, runs: int, z: float = 1.96):
    """(low, high): the range that probably holds the true success rate. (0, 1) without any runs."""
    # TODO: README step 5
    raise NotImplementedError("wilson")


def paired_p(a, b) -> float:
    """Two copies did the SAME jobs; a and b say which ones each got right. Only the jobs where they differ
    count. If both were equally good, each of those would be a fair coin. Returns the chance that n such
    coins split at least as unevenly as here (both directions counted, at most 1)."""
    # TODO: README step 6
    raise NotImplementedError("paired p")
