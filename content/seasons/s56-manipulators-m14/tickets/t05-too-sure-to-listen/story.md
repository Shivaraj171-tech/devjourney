**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1405: So sure that it stopped listening

A box rides on the belt. The belt tells me how far it moved, the camera tells me where the box is. `track()` in `near/track.py` blends the two.
First ten seconds: better than either. After five minutes the box is 2 cm further back than `track()` says, because the belt slips a little. The camera sees that in every picture. `track()` answers that it's sure to within a tenth of a millimetre.
I know people like that.
