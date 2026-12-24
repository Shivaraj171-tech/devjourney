**From:** Leo (Operator Support)
**Ticket:** BUG-302: "Job not found" after the night restart

Eleven messages before 9 a.m., all from the morning shift. Every Grabby on the line shows **Job not found** for the jobs that were half packed last night, and the arms just stand there. One message just says "arm 3 has forgotten everything".
Rosa says the controllers restart at 3 a.m. for updates, and `grabby/storage.py` (Byte's work) saves all open jobs as JSON first and loads them back afterwards.
The jobs are still in the saved file. I can see the Suction job's three boxes right there. Looking them up by job number fails.
Can you find what changes on the way through JSON and fix the loading, so a restart is invisible to the line?
