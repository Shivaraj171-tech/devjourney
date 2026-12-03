**From:** Rosa (Robotics Engineer)
**Bounty:** BUG-506

Every time we fit a new suction cup on Grabby, the tool screen crashes until that cup has made its first grip. We fit new cups every week. The tool screen is how the shift knows the cup is ready.
A cup with at least one grip and a success rate of 90% or more should be marked reliable. A brand-new cup just shouldn't be. The rule is `is_reliable` in `cups.py`.
