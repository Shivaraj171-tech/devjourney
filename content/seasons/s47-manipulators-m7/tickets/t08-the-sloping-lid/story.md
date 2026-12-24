**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-708: Labels go on crooked, on sloping lids

New job for the two-link arm: press a label onto a lid and rub along it. Stiff along the lid, so the label ends up in its place. Soft into the lid, so we push with about 10 N and don't crack it.
`ctrl/impedance.py` does this well on flat lids. The new boxes have a lid that slopes by 30 degrees. On those the label ends up 30 mm out of place, and the push wanders between 9 and 13 N.
The two stiffnesses are the right numbers. I think the arm is still stiff along the table, when it should be stiff along the lid.
In the 3D view the line is the lid and the arrow is the lid pushing back. The chart shows the push, with a line at 10 N.
