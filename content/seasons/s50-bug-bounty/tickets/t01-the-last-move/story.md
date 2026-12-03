**From:** Rosa (Robotics Engineer)
**Bounty:** BUG-501

Operators say the "Moves left" list on Grabby's screen never shows the final move, which is putting the box down. One operator thought the job was done and walked over while a box was still hanging in the gripper. Nobody was hurt. The email was still long.
The list comes from `moves_left` in `moves.py`. Find out why the last move goes missing.
