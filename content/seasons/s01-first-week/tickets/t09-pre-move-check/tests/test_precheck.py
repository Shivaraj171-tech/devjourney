from grabby.precheck import precheck


def check(weights, distance_mm, temps, expected_lines):
    result = precheck(weights, distance_mm, temps)
    expected = "\n".join(expected_lines)
    assert result == expected, (
        f"precheck({weights}, {distance_mm}, {temps}) should be:\n{expected}\n\ngot:\n{result}"
    )


def test_the_docstring_example():
    check([2500, 2500, 900], 150, [40, 72, 55, 70, 31, 90], [
        "Load: 5900 g (over the limit)",
        "Nearest: 0.15 m (stop)",
        "Hot joints: [1, 3, 5]",
        "Move: no",
    ])


def test_all_clear_means_move():
    check([1200, 800], 500, [40, 41, 42, 43, 44, 45], [
        "Load: 2000 g (ok)",
        "Nearest: 0.5 m (clear)",
        "Hot joints: []",
        "Move: yes",
    ])


def test_one_hot_joint_is_enough_to_stay_still():
    check([1000], 900, [20, 20, 75, 20, 20, 20], [
        "Load: 1000 g (ok)",
        "Nearest: 0.9 m (clear)",
        "Hot joints: [2]",
        "Move: no",
    ])


def test_temperatures_not_read_means_no_move():
    result = precheck([1000], 900)
    assert result.endswith("Hot joints: not read\nMove: no"), (
        f"with no temperatures, precheck([1000], 900) should end with 'Hot joints: not read' and 'Move: no', got:\n{result}"
    )
