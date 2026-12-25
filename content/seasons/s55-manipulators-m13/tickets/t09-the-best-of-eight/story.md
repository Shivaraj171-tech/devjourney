**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1309: The bracket the wrong way round

`settle()` works when my guess is within a few dozen degrees. The parts come down a chute. They lie any way they like.
Last night it laid the drawing over a bracket the wrong way round, and the arm closed its fingers beside it. And once a hinge had got into the box. It took the hinge for a bracket.
`find()` in `cloud/find.py` should try guesses all around and keep the best one. And it should say no when nothing fits.
