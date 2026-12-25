**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1308: Partners for life

`fit()` needs to know which point belongs to which. The camera doesn't tell me. So `settle()` in `cloud/settle.py` gives every seen point the nearest point of the drawing as its partner and fits. Twenty rounds of that.
The drawing takes one good step towards the bracket. Then it stops, more than a centimetre and 12 degrees off, and the other nineteen rounds change nothing at all.
