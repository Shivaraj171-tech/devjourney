"""The job of labs 35 and 36: bring the hand past a post to a box, and a teacher who shows how.

Everything happens in a plane 25 cm above the table, so a place is (x, y) in the arm's base frame [m].
What is seen at one moment is (hand x, hand y, box x, box y), and an action is the hand's velocity [m/s].
A recording is {"seen": (N, 4), "did": (N, 2)}: what was seen at each moment, and what the teacher did then.
"""

from __future__ import annotations

import numpy as np

POST = np.array([-0.50, 0.0])   # where the post stands
KEEP = 0.05                     # the hand touches the post when its centre is closer than this [m]
DT = 0.05                       # one action lasts this long [s]
STEPS = 120                     # a run is this many actions: 6 s
TOP_SPEED = 0.25                # [m/s]
HEIGHT = 0.25                   # of the plane [m]


def new_job(rng):
    """(hand, box): a start on one side of the post and a box on the other."""
    return (np.array([-0.50, -0.28]) + rng.uniform(-0.03, 0.03, 2),
            np.array([-0.50, 0.26]) + rng.uniform([-0.06, -0.03], [0.06, 0.03]))


def teacher(seen) -> np.ndarray:
    """What the teacher does: towards the box, slower near it, and around the post on the robot's side."""
    seen = np.asarray(seen, dtype=float)
    hand, box = seen[:2], seen[2:4]
    way = box - hand
    far = np.linalg.norm(way)
    if far < 1e-9:
        return np.zeros(2)
    from_post = hand - POST
    side = np.exp(-(from_post @ from_post) / 0.11**2)          # 1 at the post, 0 far away from it
    aim = way / far + 2.2 * side * np.array([1.0, 0.0]) * (1 if from_post[1] < 0.05 else 0.4)
    return min(TOP_SPEED, 2.0 * far) * aim / np.linalg.norm(aim)


def record(rng, runs: int, shake: float = 0.0) -> list:
    """The teacher does the job `runs` times. shake: how much their hand trembles [m/s]."""
    out = []
    for _ in range(runs):
        hand, box = new_job(rng)
        seen, did = [], []
        for _ in range(STEPS):
            seen.append(np.concatenate([hand, box]))
            did.append(teacher(seen[-1]) + shake * rng.standard_normal(2))
            hand = hand + DT * did[-1]
        out.append({"seen": np.array(seen), "did": np.array(did)})
    return out


def succeeded(way, box) -> bool:
    """way: (N, 2) places of the hand. It never touched the post, and it ended within 1 cm of the box."""
    way = np.asarray(way, dtype=float)
    return bool(np.min(np.linalg.norm(way - POST, axis=1)) > KEEP and np.linalg.norm(way[-1] - box) < 0.01)



def arm_at(hand) -> np.ndarray:
    """Joint angles of the UR5e with the hand at (x, y), HEIGHT above the table, pointing down."""
    from labs.manipulators.lab07_poe.solution import body_screws, screws_from_dh
    from labs.manipulators.lab14_dls_ik.solution import ik_lm
    from labs.manipulators.toolbox.robots import UR5E_DH

    M, S = screws_from_dh(UR5E_DH)
    T = np.diag([1.0, -1.0, -1.0, 1.0])
    T[:3, 3] = [*hand, HEIGHT]
    q, ok, _ = ik_lm(M, body_screws(M, S), T, np.array([0.4, -1.2, 1.8, -2.2, -np.pi / 2, 1.8]))
    assert ok
    return q

# ---------------------------------------------------------------- a job with a pause (lab 36)

CLOSING = 10     # the gripper needs this many moments at rest on the box to close
WAIT = 16        # the teacher waits a little longer than that
PACE = 0.01      # the hand moves at most this far in one moment [m]


def record_pick(rng, runs: int) -> list:
    """The hand slides to the box, waits while the gripper closes, and lifts it 10 cm. Seen: (distance to
    the box, height) [m]. Did: how far it moved along both. Nothing that is seen says how long it waited."""
    out = []
    for _ in range(runs):
        far, seen, did = rng.uniform(0.10, 0.16), [], []
        while far > 1e-9:
            step = min(PACE, far / 3 if far > 0.002 else far)
            seen.append((far, 0.0))
            did.append((-step, 0.0))
            far -= step
        seen += [(0.0, 0.0)] * WAIT
        did += [(0.0, 0.0)] * WAIT
        for k in range(10):
            seen.append((0.0, PACE * k))
            did.append((0.0, PACE))
        out.append({"seen": np.array(seen), "did": np.array(did)})
    return out


class PickWorld:
    """The box and the gripper. look() -> (distance, height); move(step). result is None while the run goes on,
    then "lifted", or "too early" if the hand rose before the gripper had closed."""

    def __init__(self, far: float):
        self.far, self.height, self.rest, self.closed, self.result = far, 0.0, 0, False, None

    def look(self) -> np.ndarray:
        return np.array([self.far, self.height])

    def move(self, step) -> None:
        if self.result:
            return
        self.rest = self.rest + 1 if abs(self.far) < 0.006 and self.height < 0.006 else 0
        self.closed = self.closed or self.rest >= CLOSING
        self.far, self.height = self.far + step[0], self.height + step[1]
        if self.height > 0.01 and not self.closed:
            self.result = "too early"
        elif self.height > 0.09:
            self.result = "lifted"
