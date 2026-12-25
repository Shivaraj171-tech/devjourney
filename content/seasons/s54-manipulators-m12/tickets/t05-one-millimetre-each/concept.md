**The copy makes its own next view**

A test on recorded views asks: here is where Rosa was, what would you do? The copy answers, and for the next question it is put back to where Rosa was.

Nobody puts the hand back in real life. Each step decides what the camera sees next.

**Small errors add up**

```python
off = 0.0
for step in range(50):
    off += 0.001
print(round(off * 100, 1), "cm")
# 5.0 cm
```

One millimetre per step is 5 cm after 50 steps. Errors in random directions partly cancel. Errors that always lean to one side don't.

**And then the views become strange**

It gets worse. Beside Rosa's way the camera sees things that are in no example. There the copy guesses, its steps get worse, and it moves further away.

In the worst case the total cost grows with the **square** of the number of steps: twice as long, four times as bad. Ross, Gordon and Bagnell proved this in 2011. So a copy is judged by letting it drive.
