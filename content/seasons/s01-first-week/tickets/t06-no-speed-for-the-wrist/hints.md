Run the checks. The listed joints pass, and the wrist fails with `KeyError`. What do square brackets do when the key is not in the dictionary?
---
Adding `"wrist"` to the table would pass one check and fail the gripper. Dictionaries have a method that looks a key up and hands back a value you choose when the key is missing.
---
In `speed_for`, look the joint up with `.get`, and give it `SAFE_SPEED` as the value for a missing joint.
