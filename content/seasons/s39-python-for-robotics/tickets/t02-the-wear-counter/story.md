**From:** Rosa (Robotics Engineer)
**Ticket:** PYR-102: The wear counter says the shoulder hasn't moved

Rosa. The shoulder gearbox is serviced every 50,000° of travel. `travel()` in `armlog/log.py` keeps the count from the joint log.
Yesterday Grabby moved 312 boxes, tote to conveyor: 40° out and 40° back, every box. The counter for the day: 0°.
A one-way move, 0° to 30°, counts fine.
If the counter stays like this, the gearbox runs past its service and nobody hears about it until it grinds. Fix `travel()`. The Lab viewer plots this morning's shoulder log, three boxes' worth.
