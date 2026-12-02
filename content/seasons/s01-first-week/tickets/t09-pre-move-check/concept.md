**Functions: inputs in, return out**

A function takes values in through the names in its `def` brackets and hands one value back with `return`. You've fixed or read one function per ticket this week.

```python
def double(n):
    return n * 2

x = double(4)   # x is 8
```

**Functions built from other functions**

Big functions are usually small ones put together. To use a function from another file, `import` it at the top, then call it like any other.

```python
from grabby.tray import tray_weight

load = tray_weight([1200, 800])   # 2000
```

Each helper already handles its own details (like `<=` on the safety line), so a function built from them gets those right too. Copying the maths in by hand is how those details get lost.

**An optional argument**

`temps=None` in the `def` line means the caller may leave `temps` out, and then it is `None`. Check for it before using it: `if temps is None:`. A one-line choice can be written `"stop" if stop else "clear"`.

**Checking Byte's version**

Work the docstring example through by hand, then run Byte's function on it. Every line must match, the units included.
