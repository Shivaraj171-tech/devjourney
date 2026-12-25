**Which points are the table?**

You want the plane of the table, but you don't know which points belong to it. The usual fit makes the squared distances of **all** points small. A point 20 cm above the table then counts 1600 times as much as one that is 5 mm off. So the box pulls the plane up.

The box isn't bad data. It just isn't table.

**Let the points vote**

1. Take three points at random and lay a plane through them.
2. Count the points that lie close to it, here within 5 mm. That is its number of votes.
3. Repeat, and keep the plane with the most votes.

A point far away has no vote, whether it is 1 cm or 1 m off. This is **RANSAC**, short for random sample consensus (Fischler and Bolles, 1981).

**How many tries**

A try is good if all three points are table. If the share of table points is w, that happens with a chance of w³.

```python
w, tries = 0.6, 80
print(round(w ** 3, 3), round((1 - w ** 3) ** tries, 9))
# 0.216 4e-09
```

So 80 tries all fail about 4 times in a billion. With w = 0.2 it is more than half of the time.
