**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1003: Which pixel is the box?

So far somebody clicked on the box for us. Now the program has to find it.
The boxes are bright and the table is dark. `middle()` in `see/blob.py` gets the picture as rows of numbers from 0 (black) to 255 (white) and should return the middle of the bright patch, to a fraction of a pixel.
Right now it returns None for everything.
