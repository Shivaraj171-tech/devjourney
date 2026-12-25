import math

from lab import viz

from learn.nearest import nearest, scales

WOBBLE = [round(2 * math.sin(7 * k), 2) for k in range(31)]  # grams


def rosa_step(distance, grams):
    """How she does it: 1 cm per moment with a heavy box or close to it, else 3 cm."""
    return 0.01 if grams > 700 or distance < 0.1 else 0.03


def shown():
    out = []
    for grams in (200, 1200):
        for k in range(31):
            distance = 0.60 - 0.02 * k
            out.append(((distance, grams + WOBBLE[k]), rosa_step(distance, grams)))
    return out


EXAMPLES = shown()


def test_far_from_a_light_box_it_is_fast():
    for grams in (198.5, 199.5, 200.5, 201.5):
        for d in (0.55, 0.41, 0.27, 0.15):
            got = nearest(EXAMPLES, (d, grams))
            assert got == 0.03, f"{d * 100:.0f} cm away with {grams} g: she takes 3 cm, the copy {got * 100:.0f} cm"


def test_close_to_the_box_it_is_slow():
    ds = [0.01 * k for k in range(1, 60)]
    got = [nearest(EXAMPLES, (d, 201)) for d in ds]
    viz.chart("steps", [d * 100 for d in ds], [g * 100 for g in got], label="the copy", x_label="cm to the box", y_label="cm per moment", title="A light box: how big is the step?")
    viz.chart("steps", [d * 100 for d in ds], [rosa_step(d, 201) * 100 for d in ds], label="Rosa")
    wrong = [(d, w) for d in (0.02, 0.04, 0.06, 0.08) for w in (198.5, 199.5, 200.5, 201.5) if nearest(EXAMPLES, (d, w)) != 0.01]
    assert not wrong, f"{wrong[0][0] * 100:.0f} cm before the box with {wrong[0][1]} g it still takes 3 cm (and {len(wrong) - 1} more like this)"


def test_a_heavy_box_is_always_slow():
    assert all(nearest(EXAMPLES, (d, 1150)) == 0.01 for d in (0.5, 0.3, 0.05))


def test_the_unit_does_not_matter():
    in_mm = [((d * 1000, g), step) for (d, g), step in EXAMPLES]
    for d in (0.45, 0.2, 0.06):
        a, b = nearest(EXAMPLES, (d, 201)), nearest(in_mm, (d * 1000, 201))
        assert a == b, f"{d} m gives {a}, and {d * 1000:.0f} mm gives {b}"


def test_a_number_that_never_changes():
    same = [((0.1, 5.0), "a"), ((0.3, 5.0), "b")]
    assert all(s > 0 for s in scales(same)), "a spread of 0 can't be divided by"
    assert nearest(same, (0.28, 5.0)) == "b"
