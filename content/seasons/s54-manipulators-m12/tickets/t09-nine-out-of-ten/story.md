**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1209: Nine out of ten, and what that proves

The old copy picked up the box in 7 of 10 runs, the new one in 9 of 10. Sam has ordered cake.
I ran both again and got 8 and 8. So who was right, Sam or the second day?
`better()` in `learn/score.py` compares two scores. It should say "can't tell" when they are too close for the number of runs. For that, `likely()` has to give a range and not a single number.
