**From:** Rosa (Robotics Engineer)
**Ticket:** BOT-109: One screen that says whether Grabby may move

Before every move, someone checks four things by hand: the tray load, the nearest obstacle, the joint temperatures and the final yes or no. I want Grabby's screen to show all four.

Right now `precheck` in `grabby/precheck.py` shows zeros and "no" on every line.

You've already fixed every piece it needs this week: `tray_weight`, `overloaded`, `mm_to_m`, `must_stop` and `hot_joints`. Please finish `precheck` so it calls those helpers. The docstring has a worked example. Byte's autocomplete will happily guess for you. A wrong "Move: yes" means an arm swinging into someone, so check its guesses against that example.
