There are three problems, one in each of three different functions. For each function, ask: does a secret end up somewhere lots of people can read it? Does the controller believe something the tablet sent? Does text typed by a person become part of a command?
---
Compare `command_log_line` with `screen_line`: one hides the token, one doesn't. In `build_move`, read the docstring, then look where `speed` really comes from (and notice `pick_speed` is imported but never used). In `job_history_query`, imagine a customer whose name contains a `'`.
---
Flag line 19 (the full token is logged), line 27 (the speed is the tablet's number instead of `pick_speed` for the box) and line 42 (the customer's name is glued into the SQL query). `mask_token` and `screen_line` are fine.
