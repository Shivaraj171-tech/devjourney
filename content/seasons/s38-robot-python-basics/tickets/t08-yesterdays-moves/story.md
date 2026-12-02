**From:** Rosa (Robotics Engineer)
**Ticket:** RPB-108: Each new pick plan is longer than the last

A pick plan is a list of moves Grabby runs in order: reach, close the gripper, lift. `plan_pick` in `grabby/plan.py` builds one for a box.

The first plan of the day is fine. The second plan has **six** moves: the first box's three, then its own. By the tenth box, Grabby reaches for boxes that are already packed.

There is a second problem. When I pass in a plan that starts with `"open gripper"`, my list changes too, and I use that list again later.

Please make each call give a fresh plan, and leave the list I pass in alone.
