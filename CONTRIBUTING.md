# Contributing to DevJourney

Thank you for helping people learn. Fixes to a confusing sentence are as welcome as code.

## Report a problem

Every lesson and every notes page ends with a "Report a mistake" link that opens the right form. Or open an issue yourself, with the page address, what you did, what you expected and what happened. For a maths or robotics error, add the calculation or a source that shows it.

## Set up

You need Node 20 or newer and Python 3.

```bash
npm install
pip install -r requirements-dev.txt
npm run dev
```

Then open http://localhost:3000. How the parts fit together is in the [README](README.md).

## Change a lesson

Each lesson is a folder in `content/seasons/<season>/tickets/<ticket>/`: the story, the concept, the steps, the starter code, the tests, the solution, the hints and the quiz. The format is described in [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md), section 4.

- Use short sentences and common words. Explain a new term where it first appears.
- Check every number by running code. Never invent a source, a quote or a library function.
- The same fact often appears in `concept.md`, `lesson.yaml` and `questions.yaml`. Change all of them together.
- The starter code must fail its tests and the solution must pass them. `npm run validate-content` checks both.

## Change the site

- Read the matching guide in `node_modules/next/dist/docs/` before you use a Next.js feature. This version differs from older ones.
- Everything must work with a keyboard, on a 360 px wide phone, and with reduced motion.
- If a feature saves something new in the browser, start its key with a prefix listed in `lib/progress/extras.ts`, or add the prefix there. Otherwise backups and "reset" will miss it.

## Before you open a pull request

```bash
npm run validate-content
python3 -m unittest discover -s scripts/tests
npm run test:unit
npx next typegen && npx tsc --noEmit
npm run lint
npm run build
E2E_SKIP_BUILD=1 npm run e2e
```

The last command plays every ticket in a real browser and takes a long time. You can run only the files you touched, for example `npm run e2e -- e2e/smooth.spec.ts`. The same checks run on every pull request.

Keep one topic per pull request, and say what a learner will notice. A merge to `main` publishes the site.

## Licence of your contribution

By opening a pull request you agree that your code is released under the [MIT License](LICENSE) and your lesson text under [CC BY 4.0](LICENSE-CONTENT). Only add text, pictures or code that you made or that a compatible licence allows, and name the source.
