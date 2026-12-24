**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-904: Magnet goal, magnet post

The night shift wants something that reacts at once. So the goal pulls the hand like a spring, and each post pushes it away when it gets close. Add the arrows, take a small step, repeat. That is `plan/field.py`.
The goal part works. The post part does the opposite. The hand speeds up and dives into the post.
When you have fixed it, look at the last check. There is a start from which the hand gets stuck, and that one is no bug.
