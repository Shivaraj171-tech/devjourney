**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-902: Show me every pose at once

I keep asking "is this pose free?", one pose at a time. I want the whole answer on one sheet.
Shoulder angle along the bottom, elbow angle up the side, and every square black where the arm would touch a post. On that sheet the arm is one single dot.
`pose_map()` in `plan/cspace.py` has the loops and the right size. It says every pose is free, which I don't believe.
