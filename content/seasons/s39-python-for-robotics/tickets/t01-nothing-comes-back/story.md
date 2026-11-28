**From:** Rosa (Robotics Engineer)
**Ticket:** PYR-101: The reach check stops on every box

Rosa. Before Grabby picks a box, `can_reach` in `armlog/arm.py` checks that the box is inside the arm's 1.8 m ring.
This morning, box #12 at 1.5 m. The console printed `max reach: 1.8`, then the check stopped with a `TypeError`. Grabby didn't move. Boxes #13 and #14, same.
The 1.8 is on the screen. The check still can't use it.
Fix `arm.py` so the check answers for all three boxes. The Lab viewer draws Grabby, its reach ring and the three boxes.
