**Who moves how far until it stands still**

The scanner sees a person. From then until the arm stands still, **both** move. Add up all the ways:

```text
person    person_speed · (react + stopping time)
arm       arm_speed · react + braking distance
extra     errors of the scanner, an outstretched hand
```

This is the idea of **speed and separation monitoring**: the closer somebody is, the slower the arm may be.

**How long the arm takes**

With brakes that take off b metres per second in every second, an arm at speed v needs v / b seconds and v² / (2b) metres.

```python
v, b, react, walk = 1.5, 3.0, 0.1, 1.6
print(v / b, v * v / (2 * b), round(walk * (react + v / b), 2))
# 0.5 0.375 0.96
```

In the half second the arm brakes, the person walks 80 cm. That is more than twice the way the arm needs.

**What this sum isn't**

1.6 m/s for a walking person is a common assumption, and people can be faster. A paper from NIST, the US measurement institute, says that 2 m/s may be the wiser choice.

The real rules are in a standard, ISO 10218. They ask for a risk assessment, for tested scanners, and for stopping times **measured** on your arm with its load. This lesson shows the idea. It doesn't clear a table for people.
