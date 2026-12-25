**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1301: Something at zero centimetres

New camera on Arm 1. Each pixel holds a distance in metres instead of a colour.
`cloud()` in `cloud/points.py` turns the picture into places. The arm stops when anything comes closer than 30 cm to the lens.
Yesterday it ran all day. Today there is a polished lid on the table, 1 m away, and the arm won't move. It says something is 0 cm from the lens. I looked. Nothing there.
