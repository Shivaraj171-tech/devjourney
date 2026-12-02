**Variables and strings**

A variable is a name for a value. A string is text, written between quotes.

```python
robot = "Grabby"      # a string
battery = 87          # a whole number
print(robot)          # Grabby
```

**Putting values into text**

To build a line of text from variables, put an `f` straight before the opening quote. Inside an f-string, a name in curly braces `{}` is replaced by its value.

```python
robot = "Grabby"
battery = 87
print(f"{robot} ready, battery {battery}%")   # Grabby ready, battery 87%
print("{robot} ready, battery {battery}%")    # {robot} ready, battery {battery}%
```

Without the `f`, Python sees ordinary text. The braces and the names inside them are printed as they are, and nothing is filled in. No error appears, which is why this slip is easy to miss.

**Checking Byte's text**

Byte, the bench's coding assistant, writes a lot of these lines. When a screen shows braces or variable names, look first for a missing `f`.
