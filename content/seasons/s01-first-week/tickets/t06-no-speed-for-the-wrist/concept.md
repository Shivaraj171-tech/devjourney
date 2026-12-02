**Dictionaries look things up by name**

A dictionary pairs keys with values. You look a value up by its key, in square brackets.

```python
speeds = {"base": 30, "elbow": 25}
print(speeds["base"])      # 30
print("wrist" in speeds)   # False
```

`in` checks whether a key is there.

**A missing key is an error**

Square brackets only work for keys that exist. Ask for one that does not and Python stops with `KeyError`, naming the key it could not find.

```python
speeds = {"base": 30}
# speeds["wrist"]   would stop with KeyError: 'wrist'
```

**get, with a default**

`.get(key, default)` hands back the value when the key is there and the default when it is not. It never raises `KeyError`.

```python
speeds = {"base": 30, "elbow": 25}
print(speeds.get("base", 10))    # 30
print(speeds.get("wrist", 10))   # 10
print(speeds.get("wrist"))       # None
```

Leave out the default and `.get` hands back `None`, Python's value for "nothing here". On a robot, a speed of `None` is a crash waiting to happen further down.

**Checking Byte's lookups**

Test with a key that is not in the dictionary. If Byte's version gives `None` or raises `KeyError`, it does not follow the rule.
