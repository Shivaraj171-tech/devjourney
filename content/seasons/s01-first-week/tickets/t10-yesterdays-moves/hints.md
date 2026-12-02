Run the checks. The first plan is right and the second is six moves long. Where does the second call find the first call's moves?
---
`moves=[]` makes one list when Python reads the `def` line, and every call without `moves` appends to that same list. When a list is passed in, `append` changes the caller's list too.
---
Make the default `None`. Inside the function, start the plan as a new empty list when no moves were given, or as a copy made with `list(...)` when they were. Append to the plan and hand it back.
