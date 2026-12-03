"""How much battery energy a packing job costs.

The rules (from the hardware spec):
- 1 Wh per whole 100 g lifted. Leftover grams are dropped: 1299 g costs 12 Wh.
- Jobs under 500 g ride the conveyor and cost nothing. Exactly 500 g costs 5 Wh.
- A worn gripper (5000 or more lifts) has to squeeze harder, so it costs double.
"""

MIN_JOB_G = 500
USED_LIFTS = 1000
WORN_LIFTS = 5000


def wear(gripper_lifts):
    """'worn', 'used' or 'new' from how many lifts the gripper has made."""
    if gripper_lifts >= WORN_LIFTS:
        return "worn"
    if gripper_lifts >= USED_LIFTS:
        return "used"
    return "new"


def wh_for_job(total_g, gripper_lifts):
    """Energy (Wh) for a job lifting `total_g` grams, with a gripper that has made `gripper_lifts` lifts."""
    if total_g < MIN_JOB_G:
        return 0
    wh = total_g // 100
    if wear(gripper_lifts) == "worn":
        wh *= 2
    return wh
