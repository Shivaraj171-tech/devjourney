**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1002: Flat parts fine, tall boxes missed

The camera hangs 1.2 m above the table and looks straight down. `to_table()` in `see/table.py` turns a pixel into a place on the table, and the gripper goes there.
Sheet metal gets picked perfectly. With a box 20 cm tall the gripper lands several centimetres too far out, and always away from the middle of the picture.
The box sends its height along. I don't think anybody reads it.
