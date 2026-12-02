**Numbers and units**

Python has whole numbers (`int`, like `400`) and numbers with a decimal point (`float`, like `0.4`). The usual signs do arithmetic: `+`, `-`, `*` and `/`.

```python
mm = 400
print(mm / 1000)    # 0.4
print(mm * 2)       # 800
```

`/` always gives a float, even when the answer is whole: `1000 / 1000` is `1.0`.

**Units hide inside numbers**

A sensor number means nothing without its unit. 400 could be millimetres, centimetres or metres. There are 1000 millimetres in a metre, so millimetres to metres is divide by 1000. Divide by 100 and you get centimetres to metres, and every answer is 10 times too big.

`//` is a different operator. It divides and then throws away everything after the decimal point, so `400 // 1000` is `0`. That is handy for counting whole things, and wrong for distances.

**Checking Byte's arithmetic**

Try one value you can work out in your head, like 1000 mm, which should be exactly 1 m. If Byte's version gives anything else, the conversion is wrong.
