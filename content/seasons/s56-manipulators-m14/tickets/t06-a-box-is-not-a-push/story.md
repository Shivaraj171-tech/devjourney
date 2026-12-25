**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1406: It thinks the box is a person

Arm 1 should notice when it bumps into someone. The motors tell me their torque. `touched()` in `near/touch.py` stops the arm above 6 Nm.
Hanging straight down: works. With a 3 kg box it stops as soon as it lifts. I set the limit to 40. Now it lifts, and I can lean on the arm with my whole hand before it notices.
Leo says that isn't a setting, it's a fault.
