from lab import viz

from dyn.gravity import gravity_torques
from dyn.inverse2 import move_torques, retimed, slow_down
from ik.upright import upright_links, upright_tip

Q0, Q1, T = [-0.4, 0.3], [1.1, -0.6], 0.5
LIMITS = [20.0, 6.0]  # N m


def test_draw_the_slowed_move():
    k = slow_down(Q0, Q1, T, LIMITS)
    fast, slow = move_torques(Q0, Q1, T), move_torques(Q0, Q1, k * T)
    viz.arm3d([upright_links(q) for q, _ in slow], axes=True, name="inverse", target=upright_tip(Q1), scale=0.08,
              labels=["base", "shoulder", "elbow", "gripper"], title=f"The same path, {k:.2f} times slower",
              caption="The move YOUR slow_down picked for the shoulder's 20 N m motor.")
    share = [i / (len(fast) - 1) for i in range(len(fast))]
    viz.chart("Shoulder torque", share, [tau[0] for _, tau in fast], label="0.5 s move", x_label="share of the move", y_label="N m", hline=LIMITS[0])
    viz.chart("Shoulder torque", share, [tau[0] for _, tau in slow], label="slowed down")
    assert slow


def test_no_change_when_nothing_is_slowed():
    q, tau = move_torques(Q0, Q1, T)[10]
    assert max(abs(a - b) for a, b in zip(retimed(q, tau, 1.0), tau)) < 1e-9, "k = 1 is the same move"


def test_very_slow_means_just_holding():
    q, tau = move_torques(Q0, Q1, T)[10]
    got, hold = retimed(q, tau, 1000.0), gravity_torques(q)
    assert max(abs(a - b) for a, b in zip(got, hold)) < 1e-3, f"1000 times slower the arm is all but still: it needs {[round(x, 2) for x in hold]} N m, you predict {[round(x, 2) for x in got]}"


def test_prediction_matches_a_real_slow_move():
    for k in (1.5, 2.0, 3.0):
        for (q, tau), (_, real) in zip(move_torques(Q0, Q1, T), move_torques(Q0, Q1, k * T)):
            got = retimed(q, tau, k)
            assert max(abs(a - b) for a, b in zip(got, real)) < 1e-6, f"{k} times slower, at q1 = {q[0]:.2f}: really {[round(x, 2) for x in real]} N m, predicted {[round(x, 2) for x in got]}"


def test_the_slowed_move_respects_the_motors():
    k = slow_down(Q0, Q1, T, LIMITS)
    peaks = [max(abs(tau[j]) for _, tau in move_torques(Q0, Q1, k * T)) for j in (0, 1)]
    assert peaks[0] <= 20.001 and peaks[1] <= 6.001, f"slowed by {k}: peaks {[round(p, 2) for p in peaks]} N m, limits {LIMITS}"
    assert peaks[0] > 19.7, f"slower than needed: the shoulder only reaches {peaks[0]:.2f} of 20 N m"


def test_a_motor_too_weak_to_hold_the_arm():
    try:
        k = slow_down(Q0, Q1, T, [14.0, 6.0])
    except ValueError:
        return
    raise AssertionError(f"holding the arm level already takes 15.2 N m, so no slowdown helps a 14 N m motor. Got k = {k}")
