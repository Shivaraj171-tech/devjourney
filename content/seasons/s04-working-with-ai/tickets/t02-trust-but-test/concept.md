**Test-first verification**

When an AI writes a function for you, don't ask "does this code look right?" Ask "does it do what the spec says?" The best way to answer is to write tests from the *spec*, before you look closely at the code. Each rule in the spec becomes one or more examples with an expected answer.

It's like checking an arm's reach against the datasheet instead of against the program that moves it: if you check against the program, you'll agree with its mistakes.

```python
def lift_bonus(kg):        # AI-written
    return 5 if kg >= 10 else 0

# Spec: "MORE than 10 kg gets 5"
print(lift_bonus(11) == 5)   # True
print(lift_bonus(10) == 0)   # False
```

The second check comes from the spec's edge and catches the `>=` slip.

**Tests that agree by definition.** Don't copy the code's logic into your tests (like `expected = 5 if kg >= 10 else 0`). Then the test agrees with the code by definition, mistakes included. Write the expected numbers yourself, from the spec.
