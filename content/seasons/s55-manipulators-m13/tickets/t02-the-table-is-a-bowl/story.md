**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1302: The table is a bowl

The depth camera is away for repair. In its place I mounted a laser scanner that gives the same size of picture. Table 1.00 m below, I measured it twice.
In the middle it reads 1.00. In the corners 1.20. Laid out as points, my flat steel table has corners that hang 20 cm lower than the middle.
`straight_out()` in `cloud/scanner.py` is meant to turn the scanner's numbers into depth. At the moment it hands them through.
