Read the spec in `heavy_report`'s docstring line by line. You need a list of lines and a running total: go through `trips` and keep only the heavy ones.
---
Loop over `trips`, unpacking each one into the job and its foam percent. Work out the counterweight with `heavy_counterweight`; if it's more than 0, append `heavy_line(...)` for that trip to your lines and add the counterweight to a running total. After the loop, handle "nothing was heavy" first, then add the total line and join the lines with newlines.
---
The order of the steps, in words: start an empty list of lines and a total of 0. For each trip, get its counterweight; only when it's above 0, add its `heavy_line` and add the counterweight to the total. After the loop: no lines means the spec's "no heavy trips" message. Otherwise add the "Total counterweight" line (in grams) and return the lines joined by `"\n"`.
