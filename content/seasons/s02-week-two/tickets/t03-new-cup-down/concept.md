**Tracebacks**

When Python hits an error it can't handle, it stops and prints a *traceback*: a report of where the program was and what went wrong. It looks scary, but it's the most useful clue you'll get.

Think of it like a trail of footprints leading to the spot where someone tripped. Read it **from the bottom up**: the last line names the error, and the lines above show the chain of function calls that led there, with the deepest call last.

```python
def per_tray(boxes, trays):
    return boxes // trays

print(per_tray(12, 3))  # 4
print(per_tray(12, 0))  # crashes, see below
```

```
Traceback (most recent call last):
  File "split.py", line 5, in <module>
    print(per_tray(12, 0))
  File "split.py", line 2, in per_tray
    return boxes // trays
ZeroDivisionError: integer division or modulo by zero
```

The wording after the colon can vary between Python versions (`division by zero` vs `integer division or modulo by zero`); the error *type* before it is what matters.

**A check that runs too late.** The line that crashes isn't always where the mistake is. Ask *why* that value reached that line: maybe a check exists, but it runs too late to help.
