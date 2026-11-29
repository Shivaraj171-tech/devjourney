# House style

For everything a learner reads: stories, chat, Byte's pitches, job notes and PR descriptions, lessons, hints, quizzes, season intros and UI copy in `lib/`. The cast and their voices are in `cast.md`; the place and its vocabulary are in `world.md` and the glossary below. `python3 scripts/validate_content.py` runs the automatic part of this guide (the slop check, rules S1 to S5 and W1 to W4 below) on every run.

## The short version

1. Say the specific thing. A number, a name, a file, a time.
2. Write like the person whose name is on the message. Cover the name; you should still know who it is.
3. No emoji in prose. No em or en dashes. Exclamation marks are rare.
4. Feelings show in what people do, not in punctuation.
5. Don't repeat yourself across files. If the same sentence works in ten places, it belongs in the UI once, or nowhere.

## Rules

### Emoji

None in prose: stories, chat text, Byte's lines, PR descriptions, lessons, hints, quizzes, intros. An emoji standing in for a feeling (👋 🎉 😬 🚀) is the main thing that made the old copy sound machine-made.

Icons and avatars in the interface are a design decision, not a writing one, and the visual designer owns them. Season `icon:` fields are icons, not prose.

### Exclamation marks

Rare. A rough budget: one per story, and only from Sam, or inside a quote where a student actually shouted. Lakshmi, Rosa, Senthil, Farah, Dev and the narrator never use them. Byte uses them so rarely that they can't tell you whether it is right. A "!" inside code (`"Welcome back, {name}!"`, `3!`) is code, not tone.

### Dashes

No em dashes (—) and no en dashes (–) in prose. Use a full stop. If that feels abrupt, it is probably right. A hyphen in a compound word ("small-order fee") is fine. A minus sign in maths is fine.

### Colons

The old copy replaced every dash with a colon ("Big week: Grabby is…"). Use a colon when a list or a quote follows. Otherwise use a full stop. Byte may use "cause: fix", because that is how it talks; nobody else should sound like that.

### "Not X, but Y"

The rebuttal shape ("It's not just a bug, it's a lesson") is the strongest single tell. Once in a while it is the clearest way to say a thing. Twice in one file fails the check.

### Banned words and phrases

These fail the check anywhere in prose:

delve, dive in, seamless, leverage, unlock (as a verb in prose), elevate, journey, empower, crucial, vital, game-changer, let's, great job, great work, awesome, you've got this, here's the thing, in this lesson.

"robust" is allowed only as the technical term ("robust IK", "a robust solver").

Watch, and use at most once per file: actually, classic, quietly, simply, honestly, beautiful, lovely, famous, sneaky, superpower, "proud of you".

### Lesson structure

The lessons are good. Keep their substance and their order: a picture first, then the maths, then a worked example that runs, then the trap, then how to check an AI's version.

Do not label sections by their type. "Watch out", "AI check", "Worked example", "The maths" and "Intuition" told the reader nothing about this lesson and appeared in half the files. A heading says what the section is about:

| Old | New, for this lesson |
|---|---|
| **Watch out** | **Rows instead of columns** |
| **AI check** | **Ask Byte's matrix where x goes** |
| **Worked example** | **The box corner at (0.3, 0.2)** |
| **The maths** | **Where each arrow lands** |
| **Intuition** | **Two arrows stuck to the box** |

In short lessons, drop the label where the paragraph already warns, or write a heading that names the trap ("**Test the exact limit**"). The validator checks that a long lesson still has its five sections, a worked example that runs, and a closing section about checking an AI; it does not care what the headings say, and it warns when one heading appears in more than three lessons.

### Season intros and stock lines

Each intro says what this season is about, in its own words. "Optional: it never blocks the main story." appeared on five floors; say it once, in the UI, or say something about this floor instead.

### UI copy

State the fact. "Signed 12:31. +125 XP." beats "Job signed!". Errors say what happened and what to do. Buttons say what they do.

## Glossary

The words Pendant uses. Use these in prose and UI copy. Code, ids, file paths and docs about the content format keep their old names (`ticket`, `season`, `merged`, `solved`).

| Say | Means | Not |
|---|---|---|
| **job** | A Python program someone submitted for one of the lab's machines; one numbered line on a run sheet. A ticket, in the game | ticket (in prose), PR, order |
| **run sheet** | A page of the lab's bound register: the jobs for one module (a season). Columns: Job no., Arm, Submitted by, Sim, Real, Checked by | floor, board |
| **sign**, **sign off** | Put your name on a job's line once every sim check is green. The merge, in the game. Stamp `SIGNED` | merge, ship |
| **countersign** | Lakshmi's second signature: the quiz after you sign | |
| **sim checks** | The tests, run on the farm before a job reaches an arm. Still green and red | CI (in prose) |
| **pre-check** | Byte's note and diff on a job | suggestion (in prose), PR |
| **check**, **checking** | Reviewing a job or Byte's fix line by line. Stamp `CHECKED` | code review (in prose) |
| **the queue** | The night's signed jobs, and the machine log they write | the pager, production |
| **halt** | A job that stopped on an arm. An incident. Stamp `CLEARED` | outage, P1 |
| **handover** | Senthil's 6 a.m. note on the night | |
| **the morning check** | The daily warm-up | |
| **pass**, **pass level** | Your rank: Visitor, Bench Pass, Sim Pass, Arm Pass, Night Signer | Intern, Junior Developer |
| **the lab**, **Pendant** | The whole place | the office, HQ, the startup |
| **room**, **space** | Where a track lives: the bench room, the arm room, the cage, the clutter table, the camera mast, the farm | floor |
| **the farm** | The basement sim rack | the cloud, the servers |
| **the halt tray** | The Bug Bounty board | |
| **#second-floor** | The lab chat | #orbit-team |
| **student** | Whoever booked the job | customer, user |
| **Arm 1**, **Arm 2**, **the UR5e** | The machines. "Grabby" only when someone uses Arm 1's nickname | the robot |

Units: millimetres, degrees with °, radians in code. Times: 24-hour in the queue (`02:14`), "2 a.m." in prose. Money, rarely, in rupees (₹1,200).

Watch for robotics hype as you would any slop: cutting-edge, state-of-the-art, Industry 4.0, AI-powered, "the future of robotics". None of them says anything specific.

## Specific beats generic

| Generic | Specific |
|---|---|
| the arm is off | 6 mm short in z at pose 4 |
| a student | Farah, Thursday 10 a.m. demo |
| the robot | the UR5e, job 2207, joint 5 |
| the whole lab is proud of you | Lakshmi countersigned without a comment |
| the run went badly | gripper closed on air, nine retries, stopped at 02:20 |
| fast | before the morning check, in two seconds, at 2 a.m. |

Never invent facts presented as real: no statistics about the real world, no claims about real companies, and never name a real university, course or lecturer. In-world numbers (41 minutes of queue lost) are fiction and fine.

## Examples from this pass

These come from the Orbit Orders pass. The speakers have changed; what they show has not.

Before (Maya, s01 t01):
> Hey, welcome to the team! 👋 Your first ticket is a small one, but customers see it straight away.

After:
> Welcome. First ticket's small, but every customer sees it the second they open the app.

Before (Byte, chat):
> You were right, my suggestion would have broken it. Noted for my next training run. 📝

After:
> You were right. Mine would have broken it. Writing that down somewhere I'll ignore.

Before (Maya, s03 t06):
> We're live! 🎉 Over 3,000 real orders in week one, and not a single one lost at the night restart.

After:
> Week one live: 3,112 orders, none lost at the 3 a.m. restart.

## The automatic check

`scripts/validate_content.py` reads every prose file under `content/` and the chat lines in `lib/game/teamChat.ts`. It skips fenced code, inline code, maths, quoted strings, Parsons and other code fields in YAML, and files under 30 words.

| Rule | Fails or warns | When |
|---|---|---|
| S1 | fail | any em or en dash in prose |
| S2 | fail | any banned phrase |
| S3 | fail | 2 or more "!" and more than 12 per 1,000 words |
| S4 | fail | 2 or more emoji and more than 15 per 1,000 words |
| S5 | fail | 2 or more "not X, but Y" rebuttals in one file |
| W1 | warn | 3 or more mid-sentence colons and more than 30 per 1,000 words |
| W2 | warn | any emoji in prose |
| W3 | warn | the same 7-word run in 3 or more files |
| W4 | warn | the same lesson heading in more than 3 lessons |

Fails stop the build like any other content error. Warnings are printed under `slop/warnings` and do not.
