Look at the timings in the logs: 600 jobs took 310ms, 1200 took 1240ms, 2400 took 4960ms. Doubling the jobs makes it four times slower. The profiler points at line 17: what does `in` have to do with a *list* to answer "is this id in there?"
---
`job.job_id not in packed_ids` walks through `packed_ids` item by item, and it does that once for every job. A `set` answers the same question instantly. Turn `packed_ids` into a set once, before the loop, and check against the set instead.
---
Just before `to_pack = []`, make a set from `packed_ids` once and give it a name. Then change the `if` line to check the job's id against that set instead of the list. Keep looping over `jobs` so the result stays oldest first, and don't change either list.
