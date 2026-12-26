"""Lab 35: a small neural network, written in numpy, that copies a teacher.

Toolbox: dls_inverse (lab 11), orientation_error (lab 24). The job and the teacher are in toolbox.teach.
A recording is {"seen": (N, 4), "did": (N, 2)}. A net is a list of layers [(W, b), ...], where W is
(numbers in, numbers out) and b is (numbers out,). A batch X has one example per row.
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import dls_inverse, orientation_error  # noqa: F401


def stack(recordings):
    """(seen, did): the moments of all recordings below each other, (N, 4) and (N, 2)."""
    # TODO: README step 1
    raise NotImplementedError("stack")


def split_recordings(recordings, every: int = 5):
    """(to learn from, to test with): recordings 0, every, 2 every, ... are for the test. Whole ones only."""
    # TODO: README step 1
    raise NotImplementedError("split recordings")


def scaler(X):
    """(mean, spread) of each column, spread = standard deviation. A column that never changes gets 1."""
    # TODO: README step 2
    raise NotImplementedError("scaler")


def new_net(sizes, rng):
    """Random layers for sizes such as [4, 32, 32, 2]. Dividing by sqrt(numbers in) keeps the signals near 1."""
    return [(rng.standard_normal((a, b)) / np.sqrt(a), np.zeros(b)) for a, b in zip(sizes, sizes[1:])]


def forward(net, X) -> list:
    """[X, output of layer 1, ..., output of the last layer], for a batch X of shape (N, numbers in).
    Every layer is z = x W + b, followed by tanh except in the last one."""
    # TODO: README step 3
    raise NotImplementedError("forward")


def loss_and_gradient(net, X, Y):
    """(mean of all squared errors, [(dW, db), ...]): how the loss changes with every number of the net."""
    # TODO: README step 4
    raise NotImplementedError("loss and gradient")


def adam_step(value, grad, m, v, k: int, rate: float):
    """One step of Adam for one array: (new value, new m, new v). k counts the steps from 1."""
    # TODO: README step 5
    raise NotImplementedError("adam step")


def train(X, Y, rng, hidden: int = 32, steps: int = 2000, rate: float = 3e-3, batch: int = 64):
    """A policy: a function from seen, (4,) or (N, 4), to action, (2,) or (N, 2), both in real units.

    Scale X and Y, start with new_net([in, hidden, hidden, out], rng), and take `steps` Adam steps, each on
    `batch` random rows, rng.integers(0, len(X), batch). The rate falls along half a cosine, from `rate` to 0."""
    # TODO: README step 6
    raise NotImplementedError("train")


def drive_arm(sim, policy, box, steps: int, dt: float, pull: float = 5.0) -> np.ndarray:
    """Let the policy steer the hand of an arm (toolbox.sim) in a horizontal plane. Every dt: look, ask the
    policy for (vx, vy), and turn it into joint speeds with dls_inverse(J, 0.01). Height and orientation are
    pulled back to those of the start, `pull` times the error per second. Returns the (steps + 1, 2) places."""
    # TODO: README step 7
    raise NotImplementedError("drive arm")
