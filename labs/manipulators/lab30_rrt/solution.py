"""Lab 30 reference solution: RRT-Connect in six dimensions, shortcuts, and a timed path."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab16_time_scaling.solution import quintic_scaling


def steer(q_from, q_to, step: float) -> np.ndarray:
    """q_to if it is within step (Euclidean, radians), else the point step along the way to it."""
    q_from, q_to = np.asarray(q_from, dtype=float), np.asarray(q_to, dtype=float)
    d = np.linalg.norm(q_to - q_from)
    return q_to.copy() if d <= step else q_from + (q_to - q_from) * step / d


def nearest(nodes, q) -> int:
    """Index of the node closest to q."""
    return int(np.argmin(np.linalg.norm(np.asarray(nodes) - q, axis=1)))


def extend(tree, q, step: float, edge_ok):
    """Grow tree = {"q": [...], "parent": [...]} one step from its nearest node towards q.
    Returns the new node's index, or None if that short move isn't free."""
    i = nearest(tree["q"], q)
    new = steer(tree["q"][i], q, step)
    if not edge_ok(tree["q"][i], new):
        return None
    tree["q"].append(new)
    tree["parent"].append(i)
    return len(tree["q"]) - 1


def branch(tree, i) -> list:
    """The nodes from the root to node i."""
    out = []
    while i is not None:
        out.append(tree["q"][i])
        i = tree["parent"][i]
    return out[::-1]


def rrt_connect(q_start, q_goal, edge_ok, q_min, q_max, rng, step: float = 0.4, max_iters: int = 4000):
    """Two trees, one from each end. Each round: extend one towards a random point, then extend the
    other again and again towards that new node until it gets there or is blocked; then swap them.
    Returns (path from start to goal or None, number of nodes)."""
    a = {"q": [np.asarray(q_start, dtype=float)], "parent": [None]}
    b = {"q": [np.asarray(q_goal, dtype=float)], "parent": [None]}
    from_start = True
    for _ in range(max_iters):
        i = extend(a, rng.uniform(q_min, q_max), step, edge_ok)
        if i is not None:
            target = a["q"][i]
            while True:
                j = extend(b, target, step, edge_ok)
                if j is None:
                    break
                if np.linalg.norm(b["q"][j] - target) < 1e-12:
                    one, two = branch(a, i), branch(b, j)
                    path = one + two[::-1][1:] if from_start else two + one[::-1][1:]
                    return path, len(a["q"]) + len(b["q"])
        a, b, from_start = b, a, not from_start
    return None, len(a["q"]) + len(b["q"])


def path_length(path) -> float:
    """Sum of the straight pieces [rad]."""
    return float(sum(np.linalg.norm(np.subtract(q, p)) for p, q in zip(path, path[1:])))


def shortcut(path, edge_ok, rng, iters: int = 150) -> list:
    """Pick two random points on the path (also inside a segment). If the straight move between them
    is free, it replaces everything in between."""
    path = [np.asarray(q, dtype=float) for q in path]
    for _ in range(iters):
        if len(path) < 3:
            break
        i, j = sorted(rng.integers(0, len(path) - 1, size=2))
        if i == j:
            continue
        p = path[i] + rng.uniform() * (path[i + 1] - path[i])
        q = path[j] + rng.uniform() * (path[j + 1] - path[j])
        if edge_ok(p, q):
            path = path[:i + 1] + [p, q] + path[j + 1:]
    return path


def time_path(path, qd_max, qdd_max, dt: float = 0.01) -> np.ndarray:
    """Samples every dt. Each segment is a quintic from rest to rest that takes the shortest time (rounded
    up to a whole number of dt) with every joint within qd_max and qdd_max: a quintic peaks at
    1.875 D / T and at 10 / sqrt(3) D / T^2."""
    out = [np.asarray(path[0], dtype=float)]
    for p, q in zip(path, path[1:]):
        D = np.abs(np.subtract(q, p))
        if D.max() < 1e-12:
            continue
        T = max(np.max(1.875 * D / qd_max), np.sqrt(np.max(10 / np.sqrt(3) * D / qdd_max)))
        n = int(np.ceil(T / dt))
        out += [p + quintic_scaling(k * dt, n * dt)[0] * (q - p) for k in range(1, n + 1)]
    return np.array(out)


def execute(model, Q, dt: float, settle: float = 0.5):
    """Send the samples to the MuJoCo arm's position servos, one every dt, then hold the last one.
    Returns (measured joint angles after every dt (N, n), smallest clearance MuJoCo saw)."""
    import mujoco
    from labs.manipulators.toolbox.scene import mujoco_clearance

    data = mujoco.MjData(model)
    data.qpos[:] = data.ctrl[:] = Q[0]
    steps = int(round(dt / model.opt.timestep))
    seen, worst = [], np.inf
    for target in list(Q[1:]) + [Q[-1]] * int(round(settle / dt)):
        data.ctrl[:] = target
        mujoco.mj_step(model, data, steps)
        mujoco.mj_kinematics(model, data)
        seen.append(data.qpos.copy())
        worst = min(worst, mujoco_clearance(model, data))
    return np.array(seen), float(worst)
