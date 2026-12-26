# Lab 36 · Let the copy drive, then judge it honestly

Module 12 (learning from people) · 250 XP · browser twin: Module 12 of the web track (`s54-manipulators-m12`) ·
the last test drives the MuJoCo arm if `mujoco` is installed

## Intuition

In lab 35 your copy had 40 recordings, and everything went well. Now give it five. Its error on the recordings is still small.
Then it drives, and most of its runs hit the post or miss the box.

The reason is that a copy makes its own next view. One step that is a little off leads to a place that is in no
recording. There the copy guesses, and the next step is worse. You will let it drive, watch it fail, and cure it in the way
that Stéphane Ross, Geoffrey Gordon and Drew Bagnell described in 2011: the copy drives, and the teacher says at every place
what **they** would have done.

Then come two more problems from the web track: a pause that looks like nothing, and the question of how much ten runs prove.

## Key maths, step by step

**1. Drive.** Every action lasts dt, and the place it leads to is what the copy sees next:

    seen_k = (hand_k, box)            hand_{k+1} = hand_k + dt · policy(seen_k)

Keep the places, one more than the actions, and everything that was seen.

**2. Practise.** One round of **DAgger** (dataset aggregation):

1. Train a copy on all examples so far.
2. Let it drive some new jobs. Keep what it saw.
3. For each of these views, write down the **teacher's** action. Not the copy's own: then it would only learn to do what
   it does already.
4. Put the new examples below the old ones.

After the last round, train once more.

**3. Plans.** The teacher's hand rests on the box while the gripper closes. In this time nothing changes in the view, so a single view
can't say whether to wait or to lift. Let the answer be the next k actions instead. For moment i that is

    (did_i, did_{i+1}, …, did_{i+k−1})        in one row, step by step

and after the end of the recording the hand rests, so those actions are 0. This is called **action chunking**.

**4. Carry them out.** Look, plan, do **all** k steps, look again. A plan of which you do only the first step is no plan.
Stop as soon as the world says how it ended.

**5. How sure is a score?** With p = wins / runs and z = 1.96, Wilson's range is

    grow = 1 + z²/n        middle = (p + z²/(2n)) / grow        half = z √(p(1−p)/n + z²/(4n²)) / grow

9 of 10 means "somewhere between 60 % and 98 %".

**6. Two copies on the same jobs.** Give both the same starts and boxes. Then the jobs where both win or both fail say nothing about
which is better. Look at the n jobs where only one of them won. If they were equally good, each of these would be a
fair coin. With `few` = the smaller of the two counts:

    p = min(1,  2 · Σ_{i=0..few} C(n, i) / 2ⁿ)

A small p says that luck alone would rarely split them like this. It's an exact version of McNemar's test. Because it compares job by job, it
can often see a difference earlier than two separate ranges.

## What we measured

**Practice.** Five recordings first, then rounds of five runs each. Six trainings from different random numbers, each tested on
the same 200 new jobs:

| | teacher's answers | success, mean of six | worst and best |
|---|---|---|---|
| 5 recordings | 600 | 22 % | 12 and 36 % |
| 1 round | 1200 | 35 % | 17 and 66 % |
| 2 rounds | 1800 | 61 % | 45 and 85 % |
| 3 rounds | 2400 | 81 % | 61 and 99 % |
| 5 rounds | 3600 | 95 % | 81 and 100 % |
| 30 recordings, no practice | 3600 | 97 % | 93 and 100 % |

Look at the last two rows. With the same number of answers, **more recordings did just as well here**. Practice isn't magic. In this
job the starts differ a lot, so thirty recordings already show most places that a copy can get to. It pays off if good recordings never
show how to get out of a bad place, or if you can't get many of them.

On the MuJoCo arm, 12 new jobs: 2 done before practice, 12 after it.

**Plans.** The job with a pause: the gripper needs 10 moments, the teacher waits 16. Six trainings, 50 runs each:

| steps in a plan | 1 | 5 | 10 | 20 | 30 | 40 | 50 |
|---|---|---|---|---|---|---|---|
| box lifted | 0 % | 26 % | 80 % | 73 % | 55 % | 27 % | 28 % |

One step at a time, the copy takes the mean of "wait" and "lift". It creeps up at once, or it hangs there. Very long plans fail for another
reason: the hand is blind for so long that small errors add up, and it doesn't rest close enough to the box. The best length
belongs to this job. Measure it for yours.

**Good to know.**

- The six trainings differ only in their random numbers, and still one gives 12 % and another 36 %. So one training proves little. Train several times
  before you say that one method is better.
- DAgger needs a teacher who can answer at any place. Ours is a formula. A person finds this hard, so in practice
  they often take over the arm when it goes wrong, and those moments are recorded.
- While a copy practises, it does wrong things on a real arm. Keep the limits, the collision checks and the stop button on.

## Task

Implement `roll_out`, `practise`, `plans`, `run_plans`, `wilson`, `paired_p`. Lab 35's `train` is in the toolbox.

    python -m labs.manipulators check lab36
    python -m labs.manipulators visual lab36   # before and after practice, and the best length of a plan
