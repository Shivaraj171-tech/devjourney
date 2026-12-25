import math

from lab import viz

from learn.chunk import drive_plan, plans
from learn.nearest import nearest

BOX = (0.20, 0.0)
# Seen from the side: 20 cm to the box, a wait of 5 moments, then 10 cm up.
SHOWN = {"box": BOX, "hands": [(0.02 * k, 0.0) for k in range(11)] + [BOX] * 5 + [(0.20, 0.02 * k) for k in range(1, 6)]}


def run(k, moments=30):
    asked = []
    examples = plans(SHOWN, k)

    def planner(seen):
        asked.append(seen)
        return nearest(examples, seen)

    return drive_plan(planner, (0.0, 0.0), BOX, moments), len(asked)


def test_the_plans_hold_the_next_steps():
    seen, plan = plans(SHOWN, 3)[9]
    assert [round(x, 6) for x, _ in plan] == [0.02, 0.0, 0.0], "one last step to the box, then the wait"
    assert plans(SHOWN, 3)[-1][1][1:] == [(0.0, 0.0)] * 2, "after the end it rests"


def test_the_hand_gets_past_the_wait():
    way, _ = run(10)
    one, _ = run(1)
    viz.chart("height", range(31), [y * 100 for _, y in way], label="plans of 10", x_label="moment", y_label="cm up", title="Does it lift?")
    viz.chart("height", range(31), [y * 100 for _, y in one], label="plans of 1")
    assert way[-1][1] > 0.09, f"after 30 moments the hand is {way[-1][1] * 100:.0f} cm up, Rosa lifts it 10 cm"


def test_it_looks_once_per_plan():
    _, asked = run(10)
    assert asked == 3, f"30 steps in plans of 10 need 3 looks, it took {asked}"


def test_every_place_is_there():
    for k in (1, 4, 7):
        way, _ = run(k)
        assert len(way) == 31, f"30 steps give 31 places, with plans of {k} we got {len(way)}"
        assert all(math.dist(a, b) < 0.021 for a, b in zip(way, way[1:])), "no jumps"


def test_a_plan_shorter_than_the_wait_is_not_enough():
    assert run(4)[0][-1][1] < 0.001
