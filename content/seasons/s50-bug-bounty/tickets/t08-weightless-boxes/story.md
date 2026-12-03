**From:** Rosa (Robotics Engineer)
**Bounty:** BUG-508

When an operator types a box weight at the bench as `2,50` or `two`, Grabby saves the box as 0 g instead of asking them to fix it. Then it plans the lift for an empty box and the gripper slips on a heavy one.
The bench form shows an error whenever `parse_kg` in `bench_weight.py` raises a `ValueError`. It never sees one.
