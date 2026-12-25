import random

from lab import viz

from learn.score import better, likely


def test_nine_out_of_ten():
    low, high = likely(9, 10)
    assert abs(low - 0.596) < 0.001 and abs(high - 0.982) < 0.001, f"9 of 10 is between 60 % and 98 %, got {low:.0%} to {high:.0%}"


def test_more_runs_say_more():
    runs = [10, 20, 40, 80, 160, 320, 640]
    lows, highs = zip(*(likely(round(0.9 * n), n) for n in runs))
    viz.chart("range", runs, [100 * v for v in highs], label="high", hline=90, x_label="runs", y_label="%", title="Nine out of ten, with more and more runs")
    viz.chart("range", runs, [100 * v for v in lows], label="low")
    widths = [h - l for l, h in zip(lows, highs)]
    assert all(b < a for a, b in zip(widths, widths[1:])), f"the range should shrink, got the widths {[round(w, 2) for w in widths]}"


def test_a_perfect_score_is_no_promise():
    low, high = likely(10, 10)
    assert 0.70 < low < 0.75 and high > 0.999, f"10 of 10 is at least about 72 %, got {low:.0%} to {high:.0%}"
    assert likely(0, 0) == (0, 1), "without a run we know nothing"


def test_cake_or_no_cake():
    assert better((9, 10), (7, 10)) == "can't tell"
    assert better((180, 200), (140, 200)) == "first"
    assert better((2, 20), (19, 20)) == "second"


def test_the_range_is_right_most_of_the_time():
    rng = random.Random(4)
    hits = 0
    for _ in range(1000):
        low, high = likely(sum(rng.random() < 0.8 for _ in range(20)), 20)
        hits += low <= 0.8 <= high
    assert hits > 920, f"a copy that works in 80 % of cases was inside the range in only {hits / 10:.0f} % of 1000 tries"
