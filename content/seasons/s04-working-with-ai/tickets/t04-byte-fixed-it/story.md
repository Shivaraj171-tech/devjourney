**From:** Leo (Operator Support)
**Ticket:** BUG-404: "Heavy lift with Softgrip!"

Timeline, for the record. After your review, Byte rewrote the heavy-lift notice with the real `heavy_counterweight`, and Rosa merged it with a few tests. Then I reported that a shift that typed the gripper's name in lowercase got a notice saying "Heavy lift with suction!". Byte fixed that in one line and told everyone.
Now the night shift has sent me a photo of a screen that says "Softgrip". The gripper is called SoftGrip, with a capital G, and that is what is printed on its side and on the tool rack. Two-part names like Soft Jaws are getting squashed too.
Byte's fix made the "suction" test pass, and it never ran the tests we already had. Please fix `display_name` in `grabby/notices.py` so the new test AND all the old ones pass.
