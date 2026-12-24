**Security basics**

Security bugs aren't crashes: the code "works", but someone can misuse it. Three habits catch most beginner mistakes:

1. **Don't trust input.** Anything a user, app or tablet sends can be changed. The controller works out speeds and permissions itself.
2. **Keep secrets out of logs.** Access tokens and passwords never go into logs, error messages or screens.
3. **Never glue user input into commands.** A query built from text can be hijacked (*SQL injection*).

Think of a crane: it weighs the load itself, it doesn't take a passer-by's word for it.

```python
def token_for_logs(token):
    return "**** " + token[-4:]

print(token_for_logs("tok_9f8e7d6c5b4a"))  # **** 5b4a

name = "x' OR '1'='1"
print(f"WHERE gripper = '{name}'")  # WHERE gripper = 'x' OR '1'='1'
```

`token[-4:]` means "the last 4 characters" of the text. *SQL* is the language programs use to ask a database questions: `SELECT * FROM jobs WHERE gripper = 'Suction'` means "give me the Suction jobs". The name in the last line ends the quotes early, so the query now matches *every* gripper. The safe way is a placeholder, like `WHERE gripper = ?`, with the name passed separately so it is always treated as data.

"The app already checks it" is not security. Anyone can skip your app and send requests to the controller directly.
