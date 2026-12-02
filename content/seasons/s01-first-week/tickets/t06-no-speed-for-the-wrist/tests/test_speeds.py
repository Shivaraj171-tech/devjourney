from grabby.speeds import MAX_SPEED, speed_for


def check(joint, expected):
    result = speed_for(joint)
    assert result == expected, f"speed_for({joint!r}) should be {expected}, got {result!r}"


def test_listed_joints_keep_their_speed():
    check("base", 30)
    check("elbow", 25)


def test_the_new_wrist_moves_at_the_safe_speed():
    check("wrist", 10)


def test_any_unlisted_joint_moves_at_the_safe_speed():
    check("gripper", 10)


def test_the_table_only_holds_measured_joints():
    assert sorted(MAX_SPEED) == ["base", "elbow", "shoulder"], (
        f"MAX_SPEED should still list only the measured joints, it has {sorted(MAX_SPEED)}"
    )
