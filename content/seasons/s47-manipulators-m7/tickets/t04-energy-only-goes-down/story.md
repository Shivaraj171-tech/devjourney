**From:** Maya (Tech Lead)
**Ticket:** MAN-704: Safety monitor stops a healthy arm

Rosa's controller works in every move we tried. "Every move we tried" is not a sentence I can sign, so I asked for a reason why it always settles.
Rosa's answer fits on a napkin. Take the energy of the moving arm plus the energy in the virtual springs. The motors carry gravity, the dampers only take energy out, so the total can only go down, and it runs out at the goal.
That gives us a monitor for free: if the total ever climbs, somebody is pushing the arm. `ctrl/energy.py` does this.
It also stops a perfectly healthy arm 0.32 s into its first move. The chart shows your V over time. It should never climb.
