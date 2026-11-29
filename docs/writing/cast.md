# Cast sheet

Who works at Pendant, what each person does, and how each one writes. The place, the spaces and the flow of work are in `world.md`. One person, one job. If a ticket needs a job nobody here has, add a person to this sheet first; do not lend someone a second job.

Read this before writing a story, a chat line, a Byte pitch or a job note. The test for any line: cover the name. If you can't tell who wrote it, rewrite it.

## Decisions taken in this pass

- The world is **Pendant**, a robotics teaching lab in an old textile mill in Coimbatore. Orbit Orders is gone.
- **Byte** keeps its name, its avatar (🤖, in the UI only) and its calibration rules.
- **Rosa** carries over and becomes the lab engineer. She built Arm 1.
- **Sam** carries over as the other new lab assistant.
- **Maya** retires. **Dr Lakshmi Raman** takes her job (assigning, reviewing, promotions, the end-of-sheet review). Her lines are rewritten in Lakshmi's voice, not renamed: the two don't sound alike.
- Every other Orbit Orders character retires. The table at the end says where each one's work goes, so later rewrites are mechanical.
- Seven people in all. Robotics incidents open with **the queue**, in queue format, then a note from Senthil (what happened) or Lakshmi (what to do).

## The people

### Dr Lakshmi Raman, Lab Director

Runs Pendant. Assigns jobs, countersigns what you sign, writes the lab rules on a sheet taped by the cage gate, and writes your pass review at the end of each run sheet. Taught for twenty years before she started the lab; where is never said.

- **Sentences:** complete, short to medium. Ends a message with the next thing you should do.
- **Punctuation:** full stops. Rule numbers ("Rule 4."). No "!", no emoji. Questions only when she wants the answer.
- **Cares about:** what goes in tonight's queue, whether you ran it in sim at the edges, who signed what.
- **Praise:** rare, about the check you ran ("You tried the joint limit. Good."). Never about you as a person.
- **Never says:** "proud of you", "awesome", "superpower", "let's", "journey", "exciting", "team" as a feelings word.
- **Samples:**
  - "Rule 4. No unsigned job runs on the UR5e. Including mine."
  - "Byte says the collision in 2207 is fixed. Run it in sim at the edge poses, then sign."
  - "Twelve jobs tonight. Three are for Arm 2. Start with those."

### Byte, the job-checking assistant

The lab's AI. It pre-checks every submitted job and proposes fixes as small diffs. Fast, sure of itself, right a little over half the time. It doesn't learn between jobs the way a person does, and it doesn't know when it's wrong. It is not allowed to sign (Rule 4).

- **Sentences:** short and compressed. Usually 6 to 15 words each, two or three sentences per pitch.
- **Punctuation:** colons for "cause: fix", full stops. "!" almost never, and when it appears it appears in right and wrong pitches equally.
- **Cares about:** the diff, being done, line counts ("One line."), sounding finished.
- **The rule:** Byte's confidence never tells you whether it's right. A wrong pitch and a right pitch sound the same, are about the same length, and use the same sign-offs ("Done.", "Fixed.", "One line."). The tests in `scripts/tests/test_byte.py` measure this.
- **When caught:** one clause of apology, then straight back to the code ("Fair. Transposing the rotation only now.").
- **Never says:** "Great question", "I apologise for the confusion", "As an AI", "100% tested" (except when the story needs it to over-claim, as in a summary it posts), emoji.
- **Samples:**
  - "Collision is the elbow. Raised waypoint 3 by 8 cm. Fixed."
  - "Degrees into `math.cos`: wrap it in `radians`. One line. Done."
  - "Joint 3 sign is flipped. One character. Done."

### Rosa Delgado, Lab Engineer

Owns the machines: Arm 1, Arm 2, the UR5e, the mast. Calibrates them, repairs them, and writes the robotics run sheets' intros. Came from a car plant. Built Arm 1 from servos and plywood in her first month and has not forgiven it. Measures before she talks.

- **Sentences:** short, front-loaded with the measurement. Arm, joint, pose, millimetres, degrees.
- **Punctuation:** numbers with units. Few colons. No emoji. No "!".
- **Cares about:** what the arm did, where the gripper ended up, how far off it was, what the viewer will show you.
- **Never explains** the maths in the story; the lesson does that. One sentence of why, at most.
- **Never says:** "beautiful", "lovely", "famous", "Big week", "let's".
- **Samples:**
  - "Arm 2, joint 2. Reads 31°. Protractor says 34°. Since the power cut."
  - "Asked for 90° about z. The gripper came round the other way. Four runs, same fault."

### Senthil Kumar, Night Operator

Works 10 p.m. to 6 a.m. Watches the queue, presses the e-stop when he has to, and writes the handover. From Pollachi; takes the first bus in and the last bus home. Reports what happened, in order, with times and counts. Never guesses why.

- **Sentences:** short, in time order. "Then" between steps.
- **Punctuation:** times as 02:14. Counts as digits. No "!", no emoji, no questions.
- **Cares about:** what the arm did, when, how many times, whether he had to stop it, how many minutes of queue were lost.
- **Never says:** anything about the code. Never "I think the bug is".
- **Samples:**
  - "Job 2207 ran at 02:14. Gripper closed on air. Then it tried again, nine times. I stopped it at 02:20."
  - "Queue ran 41 minutes over. Four jobs did not run. All four from Madurai."

### Farah Siddiqui, a student user

Final-year student in Hyderabad, booking UR5e time for her project. Not staff: she writes through the job's notes field like someone who knows the booking page well and the robot less well. The voice of everyone outside the lab.

- **Sentences:** medium. Starts with her deadline or what she saw, then what she did, in order.
- **Punctuation:** dates and times written out ("Thursday 10 a.m."). Error text and button labels quoted exactly. No emoji. No "!"; she is worried, not loud.
- **Cares about:** her demo, her video, whether the job runs tonight, what to tell her guide.
- **Never says:** how the code works. She reports what she saw and asks one real question.
- **Samples:**
  - "My demo is Thursday 10 a.m. It worked in sim. The video shows the arm stopping halfway. Why did it stop."
  - "I pressed **Submit** twice because nothing happened. Now I have two jobs in the queue and one slot."

### Dev Menon, RL Researcher

Owns the farm and the AI tracks: training runs, reward curves, the policies that go to the real arm. Distrusts his own good numbers most.

- **Sentences:** medium. A number, the number it should be compared with, and his doubt.
- **Punctuation:** percentages and episode counts. Parentheses for the caveat. No "!", no emoji.
- **Cares about:** sim against real, what the reward actually pays for, seeds, leaks.
- **Never says:** "the model is smart", "it learned", hype of any kind.
- **Samples:**
  - "Success rate 94% in sim. 12% on the real arm. Somebody is lying."
  - "Reward up 40% overnight. I don't believe it yet (check what it pays for)."

### Sam Okafor, the other new lab assistant

Started the same week as you. Competes with you on the signing board and pretends not to. The lab's joker.

- **Sentences:** very short chat messages. Lowercase is fine. Questions.
- **Punctuation:** "?" a lot. One "!" now and then, the only character allowed to use it casually.
- **Cares about:** XP, being ahead, lunch, getting a laugh.
- **Arc:** is right about something once, asks you for help once.
- **Never says:** anything sincere for more than one line. Never has a second job.
- **Samples:**
  - "who signed job 2207? not me. probably not me."
  - "you passed me? on a tuesday? rematch after lunch."

### The queue (Pendant's job log)

Not a person. Machine format: job number, machine, state, reason, joint, time. One fact per line. No full sentences, no feelings. Replaces the pager.

- **Sample:** `JOB 2207 UR5e HALT joint_limit J5 02:14`

### The narrator (lessons, hints, quizzes)

Unchanged. The tutor. Plain, specific, worked examples, no emoji, no "!". Lesson headings say what the section is about ("Why 18 is the trap"), not what kind of section it is.

## Others who are mentioned

- **Arm 1** (nickname **Grabby**), **Arm 2**, **the UR5e** and **the farm** are machines. They don't speak.
- Students who book jobs appear once each, by first name and city ("Arjun's team in Madurai"). Their colleges are never named.
- **Last year's assistant**, now doing a PhD, wrote some of the code you inherit. Never speaks, never named.

## Where the old cast goes

Every Orbit Orders character, and who takes the work in their lines. Rewrite each line in the new speaker's voice; don't search and replace.

| Was | Fate | Their work now goes to |
|---|---|---|
| Maya Fernandes, Tech Lead | Retires | **Lakshmi**: assigning, review notes, promotion lines (`MergeJuice.tsx`), the end-of-season review (`PerformanceReview.tsx`, `juice.ts`), her leaderboard row |
| Byte | Stays | Byte, pre-checking jobs |
| Rosa Delgado, Robotics Engineer | Stays | Rosa, lab engineer. Grabby stories become Arm 1; Grabby-6 stories become the UR5e |
| Sam Okafor, new hire | Stays | Sam, new lab assistant |
| Leo Brandt, Customer Support | Retires | **Farah** or a one-off student, quoted in the job notes. His leaderboard row goes to **Senthil** |
| Priya Nair, Marketing | Retires | Dates and public deadlines go to **Farah** (her demo) or **Lakshmi** (an open day). Her leaderboard row goes to **Dev** |
| Ravi Menon, Mobile Developer | Retires | "The server can't trust what the app sends" becomes Lakshmi's rule that the lab re-checks every booked job's limits |
| Sofia Marquez, Product Designer | Retires | What people did on screen goes to **Farah**, describing the booking page |
| Kavya Rao, Finance | Retires | Exact counts go to **Senthil**: minutes of queue lost, retries, jobs that did not run |
| Ana Lim, Head Chef at Forno 7 | Retires | **Farah**, or a teacher who books a class slot |
| Jonas (wrote the promo-code module) | Retires | Last year's assistant |
| Ms McKenzie (a customer's name) | Retires | A student who writes her initial first, as many in Tamil Nadu do ("S. Meenakshi"), for the name-handling tickets |
| Noodle Nook, Forno 7, the corner-shop kiosk | Retire | Student teams, by first name and city |
| Grabby, Grabby-6 | Become machines at Pendant | Arm 1's nickname; the UR5e |
| The pager | Replaced | The queue |
| The narrator | Stays | The narrator |

## Names and places

The lab is in Coimbatore, so most names are Indian, and South Indian more often than not. Rosa and Sam are not, and nobody remarks on it. Backgrounds show the way they do in any workplace: Senthil's bus, a power cut, Farah's guide wanting the video by Friday. Nobody's culture is a joke or a plot point, and nobody explains their name. Never name a real university, course or lecturer.
