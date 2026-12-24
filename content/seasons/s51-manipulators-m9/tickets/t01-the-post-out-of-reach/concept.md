**A link is a line with a thickness**

Treat a link as a line from joint a to joint b. It touches a round post when the distance from the post's centre to that line is less than the post's radius plus half the link's thickness.

**The nearest point on the link**

Walk from a to b and call the share of the way t. The dot product finds the share where the post is square to the link:

```text
t = (p - a) · (b - a) / |b - a|²       nearest = a + t (b - a)
```

**A link has ends**

The formula describes a line that never stops. If t = 1.3, the nearest point lies 30 % beyond the hand, where there is no metal. So hold t between 0 and 1. Below 0 the nearest point is a, above 1 it is b.

```python
t = 1.3
print(max(0.0, min(1.0, t)))   # 1.0
```

**Check every link**

The hand can be free while the elbow is in a post. The pose is free only if all links are free of all posts.

**Three posts to test with**

Beside the link, beyond its end, and behind its start. The first passes with or without the limit on t. The other two don't.
