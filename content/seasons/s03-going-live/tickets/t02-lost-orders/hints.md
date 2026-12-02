Add `print(job_id, type(job_id))` as the first line inside the loop in `jobs_from_json`, run the tests, and look under the check for "# printed output". Is the id a whole number (`int`) or text (`str`)? Is `1001` the same thing as `'1001'`?
---
JSON only allows text as dictionary keys, so `json.dumps` turns the key `1001` into `"1001"`, and `json.loads` gives you back the string. Saving is fine; the fix belongs in `jobs_from_json`, where each `job_id` comes out of `data.items()`.
---
Inside the loop in `jobs_from_json`, before the `Job(...)` line, turn `job_id` back into a whole number with `int()` and store it under the same name. Now both the dictionary key and the job's `job_id` are whole numbers again.
