import functools

import numpy as np
import pytest

from labs.manipulators.toolbox import drive_arm, stack, train
from labs.manipulators.toolbox.robots import UR5E_DH
from labs.manipulators.toolbox.sim import MujocoSim, mujoco_available
from labs.manipulators.toolbox.teach import (
    DT, STEPS, PickWorld, arm_at, new_job, record, record_pick, succeeded, teacher,
)

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")


def seeded_train(X, Y):
    return train(X, Y, np.random.default_rng(0))


@pytest.fixture(scope="module")
def copies(impl):
    """copies() -> (a copy of 5 recordings, the same copy after 5 rounds of practice), made once."""
    @functools.cache
    def once():
        X, Y = stack(record(np.random.default_rng(0), 5))
        rng = np.random.default_rng(50)
        after, X2, _ = impl.practise(X, Y, teacher, seeded_train, lambda: new_job(rng), 5, 5, STEPS, DT)
        assert len(X2) == 30 * STEPS, "5 recordings, and 5 rounds of 5 runs"
        return seeded_train(X, Y), after
    return once


def test_roll_out(impl):
    way, seen = impl.roll_out(lambda s: s[2:] - s[:2], [0.0, 0.0], np.array([1.0, 2.0]), 3, 0.5)
    np.testing.assert_allclose(way, [[0, 0], [0.5, 1], [0.75, 1.5], [0.875, 1.75]], err_msg="each action starts where the last one ended")
    np.testing.assert_allclose(seen, [[0, 0, 1, 2], [0.5, 1, 1, 2], [0.75, 1.5, 1, 2]], err_msg="what was seen BEFORE each action")


def test_practise_asks_the_teacher(impl):
    sizes = []

    def fake_train(X, Y):
        sizes.append(len(X))
        return lambda s: np.array([0.1, 0.0])          # a copy that always goes the same wrong way

    X0, Y0 = np.zeros((2, 4)), np.zeros((2, 2))
    policy, X, Y = impl.practise(X0, Y0, lambda s: np.array([0.0, s[0]]), fake_train, lambda: (np.array([1.0, 0.0]), np.array([5.0, 5.0])),
                                 rounds=2, runs=3, steps=4, dt=1.0)
    assert sizes == [2, 14, 26], "train on everything so far in each round, and once more at the end"
    assert len(X) == len(Y) == 26 and callable(policy)
    np.testing.assert_allclose(X[:2], X0, err_msg="the old examples stay, in front")
    np.testing.assert_allclose(X[2:6, 0], [1.0, 1.1, 1.2, 1.3], err_msg="the places come from the copy's own run")
    np.testing.assert_allclose(Y[2:, 1], X[2:, 0], err_msg="the answers come from the teacher")
    assert np.all(Y[2:, 0] == 0), "never write down the copy's own action as the right one"


def test_plans(impl):
    seen, did = np.arange(4.0)[:, None], np.array([[1.0, 10], [2, 20], [3, 30], [4, 40]])
    S, P = impl.plans({"seen": seen, "did": did}, 3)
    np.testing.assert_allclose(S, seen)
    np.testing.assert_allclose(P[0], [1, 10, 2, 20, 3, 30], err_msg="step by step: x1 y1 x2 y2 x3 y3")
    np.testing.assert_allclose(P[3], [4, 40, 0, 0, 0, 0], err_msg="after the end the hand rests")
    np.testing.assert_allclose(impl.plans({"seen": seen, "did": did}, 1)[1], did)


def test_run_plans(impl):
    class World:
        def __init__(self, end):
            self.moves, self.looks, self.end, self.result = [], 0, end, None

        def look(self):
            self.looks += 1
            return np.array([float(self.looks), 0.0])

        def move(self, step):
            self.moves.append(tuple(step))
            if len(self.moves) == self.end:
                self.result = "lifted"

    def planner(seen):
        return np.array([seen[0], 1, seen[0], 2, seen[0], 3])

    world = World(end=5)
    assert impl.run_plans(planner, world, 20) == "lifted"
    assert world.moves == [(1, 1), (1, 2), (1, 3), (2, 1), (2, 2)], "carry out the whole plan, look again, stop when it is over"
    world = World(end=99)
    assert impl.run_plans(planner, world, 7) == "stuck" and len(world.moves) == 7, "never more than `moments` moves"


def test_wilson(impl):
    assert impl.wilson(9, 10) == pytest.approx((0.5958, 0.9821), abs=1e-4)
    assert impl.wilson(0, 0) == (0.0, 1.0)
    low, high = impl.wilson(10, 10)
    assert high == pytest.approx(1.0) and low == pytest.approx(0.7225, abs=1e-4), "10 of 10 doesn't prove 100 %"


def test_paired_p(impl):
    a = np.array([1] * 12 + [0] * 4 + [1] * 1 + [0] * 3, dtype=bool)
    b = np.array([1] * 12 + [0] * 4 + [0] * 1 + [1] * 3, dtype=bool)
    assert impl.paired_p(a, b) == pytest.approx(0.625), "1 against 3: 2 (1 + 4) / 16"
    assert impl.paired_p(b, a) == pytest.approx(0.625), "the order doesn't matter"
    assert impl.paired_p(a, a) == 1.0, "no difference at all, and never above 1"
    assert impl.paired_p([1] * 6, [0] * 6) == pytest.approx(2 / 64)


def test_practice_cures_the_drift(impl, copies):
    rng, wins = np.random.default_rng(99), []
    jobs = [new_job(rng) for _ in range(40)]
    for policy in copies():
        wins.append([succeeded(impl.roll_out(policy, hand, box, STEPS, DT)[0], box) for hand, box in jobs])
    before, after = (int(np.sum(w)) for w in wins)
    assert before <= 25 and after >= 32, f"{before} of 40 before practice and {after} after it"
    assert impl.paired_p(*wins) < 0.01 and impl.wilson(before, 40)[1] < impl.wilson(after, 40)[0]


def test_a_plan_survives_the_pause(impl):
    wins = {}
    for k in (1, 10):
        rng = np.random.default_rng(1)
        S, P = zip(*(impl.plans(r, k) for r in record_pick(rng, 30)))
        planner = train(np.vstack(S), np.vstack(P), rng)
        wins[k] = sum(impl.run_plans(planner, PickWorld(far), 90) == "lifted" for far in rng.uniform(0.10, 0.16, 25))
    assert wins[1] <= 5 and wins[10] >= 15, f"lifted {wins[1]} of 25 one step at a time, {wins[10]} of 25 with plans of ten"


@needs_mujoco
def test_before_and_after_on_the_mujoco_arm(impl, copies):
    rng = np.random.default_rng(7)
    jobs = [new_job(rng) for _ in range(12)]
    before, after = ([succeeded(drive_arm(MujocoSim(UR5E_DH, arm_at(hand)), policy, box, STEPS, DT), box)
                      for hand, box in jobs] for policy in copies())
    assert sum(after) >= 9 and sum(after) >= sum(before) + 4, f"{sum(before)} of 12 before practice, {sum(after)} after it"
