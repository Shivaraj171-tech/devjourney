**From:** Rosa (Robotics Engineer)
**Ticket:** RPB-105: Tell me which joints to let cool down

Grabby has six joints, numbered 0 to 5 from the base up. Each has a temperature sensor, and the readings come in as a list, one per joint, like `[40, 72, 55, 70, 31, 90]`.

A joint at **70 °C or hotter** needs a rest. Right now I read the list by eye, and twice this week I missed one.

`hot_joints` in `grabby/joints.py` is a stub that always gives back an empty list. Please make it hand back the **numbers** of the hot joints, in order. For the list above that is `[1, 3, 5]`.
