**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1208: The hand that waits for ever

At the box I wait for half a second until the fingers have closed. Then I lift. The copy comes to the box, waits, and waits. I went for lunch and it was still waiting.
Someone changed the copy so that it plans ten steps at once and not only one, because of a paper about that. `drive_plan()` in `learn/chunk.py` runs it.
It gets the plans. It still waits for ever.
