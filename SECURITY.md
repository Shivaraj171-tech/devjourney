# Security

Please don't report a security problem in a public issue. Use the private form instead: [Report a vulnerability](https://github.com/Shivaraj171-tech/devjourney/security/advisories/new). Only the maintainer can read it. If that page doesn't open for you, open a normal issue that says only that you want to report something in private, with no details, and the maintainer will arrange a private way.

Say which page or file it is, how to make it happen, and what someone could do with it. This is a small volunteer project, so an answer can take some days.

## What to know about the design

- The site is static. It has no server of its own, no accounts and no tracking, and progress stays in the learner's browser.
- The learner's Python runs in their own browser, inside Pyodide.
- Backup codes and class report codes are text that people paste in. A code that makes the page run something is a security problem, so please report it.

Only the newest version is supported: the live site and the latest zips.
