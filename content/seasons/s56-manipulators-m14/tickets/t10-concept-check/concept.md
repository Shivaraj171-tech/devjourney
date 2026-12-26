**Module 14 on one page: calm readings, safe distances**

**One sensor**

```text
average       the last n readings, trembling / √n, (n - 1) / 2 readings late
low-pass      value += dt / (τ + dt) · (reading - value)
median        sort, take the middle, survives single wild readings
```

**Two sources**

```text
blend         share of b = sa² / (sa² + sb²)
Kalman        predict: the doubt grows. correct: blend, and it shrinks
```

**People**

```text
touch         |measured - expected| above a limit, several moments in a row
gap           person · (react + v/b) + v · react + v²/(2b) + extra
two limits    stop below one, go on above the other, else stay as you are
touch speed   v = F / √(k · m), with m = 1/(1/arm + 1/body), or the whole arm if clamped
```

**What broke, ticket by ticket**

A filter that looked into the future. A share per reading where seconds were meant. A spike that an average made longer. A bad sensor with half the say. A filter too sure to listen. A box taken for a person. A person who was expected to stop. An arm that couldn't decide.

**What stays with people**

None of this makes an arm safe by itself. That takes a risk assessment, tested safety parts and measurements, under ISO 10218 and the rules of your country. Standards change, so look up the current edition. The formulas help you to understand what those people ask for, and to ask good questions.

**On your own computer**

Labs 39 and 40 have the filter and the touch on an arm in a physics simulator.
