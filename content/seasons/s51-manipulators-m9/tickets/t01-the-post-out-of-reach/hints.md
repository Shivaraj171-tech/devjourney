The failing checks have the post in line with a link, beyond one of its ends. What is t for such a post?
---
A t above 1 means a point past the end of the link. The nearest point that really exists is the end itself.
---
In `distance_to_link`, limit `t` to the range 0 to 1 before the nearest point is worked out. `max` and `min` together do it.
