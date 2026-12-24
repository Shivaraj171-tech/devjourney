"""Checks for the reach anything project."""

import math

import solver
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


LINKS = [0.4, 0.3, 0.2]
START = [0.3, 0.5, 0.4]


def tip(q):
    x = y = angle = 0.0
    for turn, length in zip(q, LINKS):
        angle += turn
        x, y = x + length * math.cos(angle), y + length * math.sin(angle)
    return x, y


def test_hand_of_three_links():
    hand = need(solver, "hand")
    for q in ([0, 0, 0], [math.pi / 2, -math.pi / 2, 0], START):
        got, want = hand(q), tip(q)
        assert got is not None and math.dist(got, want) < 1e-9, (
            f"hand({q}) should be ({want[0]:.3f}, {want[1]:.3f}), got {got}")


def test_jacobian_matches_small_nudges():
    jacobian = need(solver, "jacobian")
    for q in (START, [1.0, -0.7, 1.9]):
        J = jacobian(q)
        assert J is not None and len(J) == 2 and len(J[0]) == 3, f"expected 2 rows of 3 numbers, got {J!r}"
        for j in range(3):
            up, down = list(q), list(q)
            up[j] += 1e-6
            down[j] -= 1e-6
            for i in range(2):
                want = (tip(up)[i] - tip(down)[i]) / 2e-6
                assert abs(J[i][j] - want) < 1e-5, f"row {i}, column {j} should be {want:.3f}, got {J[i][j]:.3f}"


def test_step_gets_closer():
    step = need(solver, "step")
    target, before = (0.3, 0.5), list(START)
    after = step(before, target)
    assert before == START, "step changed the list it was given: it should return a new one"
    assert after is not None and len(after) == 3, f"expected 3 angles, got {after!r}"
    was, now = math.dist(tip(START), target), math.dist(tip(after), target)
    assert now < was / 2, f"the hand was {was:.3f} m away and should get much closer, got {now:.3f} m"


def test_step_stays_calm_when_stretched():
    step = need(solver, "step")
    after = step([0.0, 0.0, 0.0], (0.5, 0.0))
    assert max(abs(a) for a in after) < 1.0, f"a straight arm should not jump, got {after}"
    after = step([0.0, 0.01, 0.0], (0.5, 0.0))
    assert max(abs(a) for a in after) < 1.0, f"a nearly straight arm should not jump, got {after}. Is the damping in?"


def test_reach_arrives():
    reach, step = need(solver, "reach"), need(solver, "step")
    for target in ((0.3, 0.5), (-0.4, 0.3), (0.2, -0.2), (0.75, 0.3)):
        out = reach(target, list(START))
        assert isinstance(out, tuple) and len(out) == 2, f"expected (angles, True or False), got {out!r}"
        q, ok = out
        assert ok is True and math.dist(tip(q), target) < 0.0011, (
            f"{target} is in reach: expected to arrive, got ok = {ok}, {math.dist(tip(q), target):.4f} m away")
    q, frames = list(START), [list(START)]
    for _ in range(40):
        q = step(q, (-0.4, 0.3))
        frames.append(list(q))
    viz.arm(frames, LINKS, target=(-0.4, 0.3), title="Your solver, step by step")


def test_reach_is_honest_about_far_targets():
    reach = need(solver, "reach")
    q, ok = reach((1.2, 0.0), list(START))
    assert ok is False, f"(1.2, 0) is 0.3 m out of reach: expected False, got {ok}"
    assert all(math.isfinite(a) for a in q) and math.dist(tip(q), (0.9, 0.0)) < 0.1, (
        f"the arm should end stretched towards the target, got the hand at {tip(q)}")
