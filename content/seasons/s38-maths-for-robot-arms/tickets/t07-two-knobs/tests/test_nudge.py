from lab import viz

from basics.nudge import height, predict_rise, slopes


def test_slopes_of_a_straight_arm():
    s1, s2 = slopes(0.0, 0.0)
    assert abs(s1 - 0.9) < 1e-6 and abs(s2 - 0.4) < 1e-6, f"straight out, expected slopes 0.9 and 0.4, got {s1:.3f} and {s2:.3f}"


def test_slopes_with_a_bent_elbow():
    s1, s2 = slopes(0.5, 1.0)
    assert abs(s1 - 0.467086) < 1e-5 and abs(s2 - 0.028295) < 1e-5, f"expected slopes 0.467 and 0.028, got {s1:.3f} and {s2:.3f}"


def test_only_the_elbow_turns():
    got = predict_rise(0.0, 0.0, 0.0, 0.02)
    assert abs(got - 0.008) < 1e-6, f"expected a rise of 0.008 m, got {got:.4f}"


def test_both_joints_turn():
    real = height(0.31, 0.88) - height(0.3, 0.9)
    got = predict_rise(0.3, 0.9, 0.01, -0.02)
    assert abs(got - real) < 1e-4, f"the hand really rises {real:.4f} m, got {got:.4f}"


def test_chart_small_and_big_turns():
    turns = [k / 20 for k in range(21)]
    real = [height(0.2 + t, 0.5) - height(0.2, 0.5) for t in turns]
    got = [predict_rise(0.2, 0.5, t, 0.0) for t in turns]
    viz.chart("rise", turns, real, label="real rise", x_label="shoulder turn (rad)", y_label="m", title="Good for small turns, less so for big ones")
    viz.chart("rise", turns, got, label="your prediction")
    assert abs(got[1] - real[1]) < 0.001, f"for a turn of 0.05 rad expected {real[1]:.4f} m, got {got[1]:.4f}"
