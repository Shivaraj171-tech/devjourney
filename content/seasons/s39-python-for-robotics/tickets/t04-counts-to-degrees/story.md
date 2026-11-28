**From:** Rosa (Robotics Engineer)
**Ticket:** PYR-104: The new shoulder encoder logs counts

Rosa. New encoder on the shoulder since Monday. It reports counts, 4000 per full turn. The log viewer now plots 1000 where the shoulder sits at 90°.
Two functions in `armlog/encoder.py`, both still empty. `counts_to_degrees` turns a count log into degrees. `ticks_off_target` lists the ticks where the shoulder was more than 1.0° off plan, ahead or behind.
On Monday's move I count three ticks off by more than 1.0°. I want the code to find the same three before Thursday's retune.
One list comprehension each. The Lab viewer plots the plan next to your converted log.
