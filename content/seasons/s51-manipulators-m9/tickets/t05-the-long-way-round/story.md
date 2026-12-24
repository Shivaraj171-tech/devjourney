**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-905: 106 steps for a 56 step move

`shortest()` in `plan/search.py` finds its way across the map from ticket 2. It never touches black, and it's fast.
But it isn't short. Between the two posts it runs along the first band to the wrong end, turns round and comes back. 106 squares. I found one with 56 by hand, with a pencil.
The name on the function is `shortest`. Make it true.
