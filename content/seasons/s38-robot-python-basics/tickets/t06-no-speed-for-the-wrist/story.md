**From:** Rosa (Robotics Engineer)
**Ticket:** RPB-106: Grabby crashes as soon as the wrist moves

We fitted Grabby's new wrist this morning. The first time it tried to turn, the program stopped with `KeyError: 'wrist'`.

Each joint has a top speed, and `speed_for` in `grabby/speeds.py` looks it up. The wrist is not in the table yet because we have not measured it. The rule we agreed: a joint that is not listed moves at the **safe speed**, 10 degrees per second, until it is measured.

Please make `speed_for` follow that rule. Don't just add the wrist to the table. The gripper motor arrives next week and it should be safe too.
