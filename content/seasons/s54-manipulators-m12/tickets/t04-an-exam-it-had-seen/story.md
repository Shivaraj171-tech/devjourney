**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1204: An exam with the answers in the book

The test said that the copy's steps are off by a third of a millimetre. I showed the arm one more move the next day and compared. The error was three times as large.
`split()` in `learn/split.py` puts every fifth example aside for the test. The copy never sees those while it learns, so I don't understand how the test can be so wrong.
I never move the same way twice, if that helps.
