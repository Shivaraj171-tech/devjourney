**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1307: Right at home, wrong at work

I have a drawing of the bracket, as points. The camera sees the same bracket somewhere on the table. How far is it turned, and where is it?
`fit()` in `cloud/fit.py` works that out from pairs of points. Bracket near the corner of the table where I count from: 30 degrees, correct. Same bracket, same turn, 60 cm further along: minus 27 degrees.
The bracket can't know where I put it.
