**A picture made of distances**

A **depth camera** gives a number of metres for each pixel. In Module 10 you had to know the height of a thing before a pixel became a place. Now the camera brings that number along:

```text
x = (u - cx) · z / f        y = (v - cy) · z / f
```

Do that for every pixel and you get a **point cloud**: a list of places on the surfaces the camera sees.

**Zero means: I don't know**

Many depth cameras work like two eyes. They look for the same spot in two pictures. On a polished lid or a glass there is no spot that looks alike in both, so there is no answer. Many cameras then write **0**.

```python
row = [1.0, 0.0, 0.85]
print(min(row), min(z for z in row if z > 0))
# 0.0 0.85
```

Used as a number, 0 puts a point right into the lens.

**A hole is news too**

Leave the empty pixels out of the cloud, but count them. A table that is suddenly full of holes may mean glass, sunlight or a dirty lens. An arm that sees nothing must not conclude that nothing is there.
