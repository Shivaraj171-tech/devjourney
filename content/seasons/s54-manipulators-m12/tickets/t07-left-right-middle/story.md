**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1207: Left is right, right is right, the middle is not

There's a post between the hand and the box. I go round it on the left, Sam goes round it on the right. Both are fine.
One example alone is shaky, so `choose()` in `learn/two_ways.py` takes the average of the four most similar ones. It smooths my trembling nicely.
With both our recordings in the list, the hand drives straight into the post. Neither of us ever did that.
