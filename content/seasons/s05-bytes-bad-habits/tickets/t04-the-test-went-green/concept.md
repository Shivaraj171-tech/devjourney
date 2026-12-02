**Nested data**

Real data is often a container inside a container: a dictionary of shelves, where each shelf holds a *list* of boxes, and each box is itself a *dictionary*. You reach inside one level at a time, from the outside in.

Think of a filing cabinet: the cabinet has drawers (shelves), each drawer holds folders (boxes), and each folder has labelled pages (`"label"`, `"weight"`). "The label of the first box on the top shelf" means: drawer `"top"`, first folder, page `"label"`.

```python
shelves = {"top": [{"label": "glass_jars", "fragile": True}],
           "bottom": [{"label": "bulbs", "fragile": True}]}
print(shelves["top"][0]["label"])  # glass_jars
for shelf in shelves:
    for box in shelves[shelf]:
        print(shelf, box["label"])  # top glass_jars, then bottom bulbs
```

The outer loop gives you each *key* of the dictionary (a shelf name, a string). The inner loop gives you each *box dictionary* on that shelf's list. Before you use a variable, say out loud which level it is: "shelf is a string, box is a dictionary".

**Shelf or box?** Mixing up the levels is the usual nested-data bug: saving `shelf` when you meant `box["label"]` runs without any error and gives the wrong answer.

When an AI "fixes" a red test, look at which file its diff changes. If it changed the test's expected value to match the code's output, the bug is still there and the test can't catch it any more.
