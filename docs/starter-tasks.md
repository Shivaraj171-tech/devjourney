# Starter tasks

Small jobs for a first contribution. Each says where to start and how you know it is done. Set up with [CONTRIBUTING.md](../CONTRIBUTING.md), then [open an issue](https://github.com/Shivaraj171-tech/devjourney/issues/new/choose) that names the task, so two people don't do the same one. When a task is done, remove it from this page in the same pull request.

## No code needed

### Try the zip on a Windows or Mac computer

The zips are tested by machines on every change, but not yet by many people on their own computers.

- Follow the [download page](https://shivaraj171-tech.github.io/devjourney/download/) exactly as written.
- Report each warning you saw, word for word, and each step that was unclear.

### Take one lesson as a beginner

- Pick a lesson on something you don't know yet, and note every sentence you had to read twice.
- Report the sentences, or rewrite one in a pull request. The [style guide](writing/style-guide.md) has the writing rules.

## A little Python

### Write a daily warm-up

Many robot arm lessons have no warm-up question yet. For example: rotation in 2D (`s41-t01`, concept `rotation-2d`), DH tables (`s42-t05`, `dh-tables`), singularities (`s43-t06`, `singularities`), the pinhole camera (`s52-t01`, `pinhole-camera`) and joint names (`s53-t01`, `joint-names`).

- Copy a file in `content/warmups/`, give it the next free number, and set `concept` and `after` to the lesson it belongs to.
- Keep the code between 3 and 10 lines. Run it before you write down the answer.
- Done when `npm run validate-content` passes.

## A little TypeScript

### Tell the practice cards apart for screen readers

A lesson can have several cards of one kind (`s41-t11` has two), and each says only "Predict the output" to a screen reader.

- Start in `components/formats/shared.tsx`: `FormatCard` uses its title as the label.
- Done when cards of the same kind on one page have different labels, such as "Predict the output, 1 of 2", and a test in `e2e/` checks it.

### Stop the jump on the exam room page

On a 1280 px wide window, `/exam-room/` moves down a little just after it opens (a layout shift of about 0.10, measured on 25 December 2026).

- Start in `components/ExamRoom.tsx`: part of the page is drawn only after the saved progress is read.
- Done when Chrome's Performance panel shows a layout shift under 0.02 for that page.

### Try the setup on Windows without WSL

Some npm scripts call `python3`, a name that many Windows computers don't have.

- Start with `start` and `validate-content` in `package.json`.
- Done when both work on Windows, Mac and Linux, and CONTRIBUTING.md says so.
