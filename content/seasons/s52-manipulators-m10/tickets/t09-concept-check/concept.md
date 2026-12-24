**Module 10 on one page: cameras**

**From the world to the picture**

```text
pixel        u = cx + f · x / z,  v = cy + f · y / z
lens         bent = straight · (1 + k1 · r²),  r² = (x / z)² + (y / z)²
```

Dividing by z loses the distance. One pixel is a whole line of sight.

**From the picture to the world**

```text
find it      threshold, then the average of the bright pixels
straighten   guess r², improve, repeat
place it     x = (u - cx) · z / f,  z up to what you see
```

**Know your camera**

Measure f with a board of dots: sum of a · b over sum of a · a. The reprojection error says how good that is.

**From the camera to the arm**

```text
on the wrist   base point = hand + R(wrist) · (offset + p)
the offset     look at one still mark, with the wrist turned
steer          v = k · (u - cx) · z / f, picture after picture
```

**What broke, ticket by ticket**

A missing division. A box height nobody read. One guess where twenty were needed. An offset that didn't turn with the hand. A sign that sent the arm away.

**Checking camera code from an AI**

Test off the middle, at two distances, with a tall box and a turned wrist. In the middle, at 1 m, flat and straight, nearly every mistake hides.
