**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1202: Two hundred grams beat ten centimetres

I slow down before I touch a box, and I take heavy boxes slowly all the way. So each example now holds two numbers, the distance in metres and the reading of the scale in grams.
`nearest()` in `learn/nearest.py` looks for the most similar moment and repeats its step. It sounds simple. But the hand races at the box and crawls when it's still far away.
The scale wobbles by a gram or two, as every scale does. Could that matter?
