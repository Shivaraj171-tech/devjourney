**Decisions with if**

An `if` statement runs its indented lines only when its condition is `True`. Conditions usually compare two numbers.

```python
distance = 150
if distance < 200:
    print("stop")      # runs: 150 is less than 200
```

**The comparison operators**

`<` less than, `<=` less than or equal to, `>` greater than, `>=` greater than or equal to, `==` equal to, `!=` not equal to.

```python
print(200 < 200)     # False
print(200 <= 200)    # True
```

**The edge of a rule**

Rules written in words often include their edge: "200 mm or closer", "18 or older". The words "or closer" mean the edge counts, which is `<=`. Writing `<` leaves out exactly one value, the edge itself, so the code is right almost everywhere and wrong on the line.

**Checking Byte's conditions**

Always test the exact edge value, here 200. Test one value just inside and one just outside it too. A condition from Byte that passes 150 and 500 can still be wrong at 200.
