"""Lab 35 reference solution: a small neural network, written in numpy, that copies a teacher."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab11_resolved_rate.solution import dls_inverse
from labs.manipulators.lab24_task_space.solution import orientation_error

# A net is a list of layers [(W, b), ...]: W is (numbers in, numbers out), b is (numbers out,).


def stack(recordings):
    """(seen, did): the moments of all recordings below each other, (N, 4) and (N, 2)."""
    return np.vstack([r["seen"] for r in recordings]), np.vstack([r["did"] for r in recordings])


def split_recordings(recordings, every: int = 5):
    """(to learn from, to test with): recordings 0, every, 2 every, ... are for the test. Whole ones only."""
    return ([r for i, r in enumerate(recordings) if i % every], list(recordings[::every]))


def scaler(X):
    """(mean, spread) of each column, spread = standard deviation. A column that never changes gets 1."""
    spread = np.std(X, axis=0)
    return np.mean(X, axis=0), np.where(spread < 1e-9, 1.0, spread)


def new_net(sizes, rng):
    """Random layers for sizes such as [4, 32, 32, 2]. Dividing by sqrt(numbers in) keeps the signals near 1."""
    return [(rng.standard_normal((a, b)) / np.sqrt(a), np.zeros(b)) for a, b in zip(sizes, sizes[1:])]


def forward(net, X) -> list:
    """[X, output of layer 1, ..., output of the last layer], for a batch X of shape (N, numbers in).
    Every layer is z = x W + b, followed by tanh except in the last one."""
    out = [np.asarray(X, dtype=float)]
    for i, (W, b) in enumerate(net):
        z = out[-1] @ W + b
        out.append(np.tanh(z) if i < len(net) - 1 else z)
    return out


def loss_and_gradient(net, X, Y):
    """(mean of all squared errors, [(dW, db), ...]): how the loss changes with every number of the net."""
    out = forward(net, X)
    error = out[-1] - Y
    slope = 2 * error / error.size                    # d loss / d z of the last layer
    grads = []
    for i in reversed(range(len(net))):
        grads.append((out[i].T @ slope, slope.sum(axis=0)))
        if i:
            slope = (slope @ net[i][0].T) * (1 - out[i] ** 2)
    return float(np.mean(error**2)), grads[::-1]


def adam_step(value, grad, m, v, k: int, rate: float):
    """One step of Adam for one array: (new value, new m, new v). k counts the steps from 1."""
    m = 0.9 * m + 0.1 * grad
    v = 0.999 * v + 0.001 * grad**2
    return value - rate * (m / (1 - 0.9**k)) / (np.sqrt(v / (1 - 0.999**k)) + 1e-8), m, v


def train(X, Y, rng, hidden: int = 32, steps: int = 2000, rate: float = 3e-3, batch: int = 64):
    """A policy: a function from seen, (4,) or (N, 4), to action, (2,) or (N, 2), both in real units.

    Scale X and Y, start with new_net([in, hidden, hidden, out], rng), and take `steps` Adam steps, each on
    `batch` random rows, rng.integers(0, len(X), batch). The rate falls along half a cosine, from `rate` to 0."""
    (mx, sx), (my, sy) = scaler(X), scaler(Y)
    P, Q = (X - mx) / sx, (Y - my) / sy
    net = new_net([X.shape[1], hidden, hidden, Y.shape[1]], rng)
    memory = [[(np.zeros_like(a), np.zeros_like(a)) for a in layer] for layer in net]
    for k in range(1, steps + 1):
        rows = rng.integers(0, len(P), batch)
        _, grads = loss_and_gradient(net, P[rows], Q[rows])
        now = rate * 0.5 * (1 + np.cos(np.pi * k / steps))
        for i in range(len(net)):
            new = [adam_step(net[i][j], grads[i][j], *memory[i][j], k, now) for j in range(2)]
            net[i] = (new[0][0], new[1][0])
            memory[i] = [new[0][1:], new[1][1:]]
    return lambda seen: forward(net, (np.asarray(seen, dtype=float) - mx) / sx)[-1] * sy + my


def drive_arm(sim, policy, box, steps: int, dt: float, pull: float = 5.0) -> np.ndarray:
    """Let the policy steer the hand of an arm (toolbox.sim) in a horizontal plane. Every dt: look, ask the
    policy for (vx, vy), and turn it into joint speeds with dls_inverse(J, 0.01). Height and orientation are
    pulled back to those of the start, `pull` times the error per second. Returns the (steps + 1, 2) places."""
    T0 = sim.ee_pose()
    way = [T0[:2, 3].copy()]
    for _ in range(steps):
        T = sim.ee_pose()
        vx, vy = policy(np.concatenate([T[:2, 3], box]))
        V = np.concatenate([[vx, vy, pull * (T0[2, 3] - T[2, 3])], pull * orientation_error(T[:3, :3], T0[:3, :3])])
        sim.step(dls_inverse(sim.jacobian(), 0.01) @ V, dt)
        way.append(sim.ee_pose()[:2, 3].copy())
    return np.array(way)
