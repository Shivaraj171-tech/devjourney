"""Jobs for the seven-joint arm of labs 41 and 42."""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox.robots import ARM7_DH, ARM7_Q_MAX, ARM7_RADII

Q_HOME = np.array([0.0, 0.5, 0.0, 1.4, 0.0, 1.2, 0.0])     # the hand looks down, the elbow is up
PIPE = (np.array([0.17, 0.10, 0.66]), np.array([0.17, 0.10, 1.20]), 0.03)   # hangs from above, beside the elbow


def circle_plan(T_start, radius: float, lap: float):
    """plan(t) -> (T, V): laps on a level circle that begins at T_start. The hand keeps its orientation."""
    turn = 2 * np.pi / lap

    def plan(t):
        T, a = T_start.copy(), turn * t
        T[:3, 3] += radius * np.array([np.cos(a) - 1, np.sin(a), 0.0])
        return T, np.concatenate([radius * turn * np.array([-np.sin(a), np.cos(a), 0.0]), np.zeros(3)])

    return plan


def hand_line(n: int, start: float = -0.3, end: float = 0.24) -> list:
    """n poses of a hand that looks straight down and moves sideways from y = start to y = end."""
    out = []
    for y in np.linspace(start, end, n):
        T = np.diag([1.0, -1.0, -1.0, 1.0])
        T[:3, 3] = [0.50, y, 0.42]
        out.append(T)
    return out


def pipe_gap(q) -> float:
    """Smallest gap between the seven-joint arm and the pipe [m], with lab 29's capsules."""
    from labs.manipulators.lab29_collision.solution import arm_capsules, capsule_distance

    return min(capsule_distance(c, PIPE) for c in arm_capsules(ARM7_DH, q, ARM7_RADII))


def inside_limits(q) -> bool:
    return bool(np.all(np.abs(q) <= ARM7_Q_MAX))


def ride(Q, seconds: float):
    """The MuJoCo arm's servos follow the joint path Q, evenly in time. Returns (measured angles, hand poses, the
    smallest gap to the pipe that MuJoCo's arm really had)."""
    from labs.manipulators.toolbox.sim import MujocoSim

    sim, dt = MujocoSim(ARM7_DH, Q[0]), seconds / (len(Q) - 1)
    seen, hands = [sim.q], [sim.ee_pose()]
    for a, b in zip(Q, Q[1:]):
        sim.step((b - a) / dt, dt)
        seen.append(sim.q)
        hands.append(sim.ee_pose())
    return np.array(seen), np.array(hands), min(pipe_gap(q) for q in seen)
