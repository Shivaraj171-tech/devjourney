**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1304: A box that tilts the table

To pick up a part I need everything that stands **on** the table. So first I have to find the table itself, as a plane.
`find_table()` in `cloud/plane.py` tries many planes and takes the one that lies best for all points. Empty table: perfect. With a 20 cm box on the right, the plane rises to the right by more than ten degrees and cuts through the box.
The table didn't move. I checked with a level.
