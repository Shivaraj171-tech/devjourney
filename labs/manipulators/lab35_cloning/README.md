# Lab 35 · A small network that copies a teacher

Module 12 (learning from people) · 250 XP · browser twin: Module 12 of the web track (`s54-manipulators-m12`) ·
the last test drives the MuJoCo arm if `mujoco` is installed

## Intuition

A teacher takes the hand of a UR5e past a post to a box, forty times, and the arm records. In the web track you
copied such recordings with the nearest example, and with a line. Here you do it with what large systems use: a
**neural network**. Ours has about 1300 numbers instead of millions, and you write all of it yourself in numpy: how it computes,
how it learns, and how it steers the arm.

A network isn't magic. It is a formula with many numbers in it, and training means changing the numbers a little, again
and again, so that the error on the examples gets smaller. This way of learning from a teacher is called
**behaviour cloning**.

## Key maths, step by step

The hand moves in a plane. One example is what was seen, (hand x, hand y, box x, box y), and what the
teacher did then, the hand's velocity (vx, vy). A batch X has one example per row.

**1. Examples.** Stack the moments of all recordings. For an honest test, first put **whole recordings** aside (numbers
0, 5, 10, …). Neighbouring moments are nearly equal, so a single moment put aside still has its twin in the learning set.

**2. Scale.** Take away each column's mean and divide by its standard deviation. Do it for what was seen and for
what was done. Then all numbers have about size 1, whatever their unit. A column that never changes has a
standard deviation of 0, so divide it by 1.

**3. Forward.** A layer multiplies and adds: z = x W + b. If you stack two of those, you get one more straight
line. So bend the result in between, with tanh:

    x₁ = tanh(x W₀ + b₀)          x₂ = tanh(x₁ W₁ + b₁)          y = x₂ W₂ + b₂

The last layer has no tanh, because an answer may be larger than 1.

**4. The gradient.** The loss is the mean of (y − Y)² over all n numbers of the batch. We want to know how it changes with every
number in every W and b. Walk **backwards**. Call S the slope of the loss with respect to z of a layer. At the
last layer

    S = 2 (y − Y) / n

Since z = x W + b, for each layer

    dW = xᵀ S            db = the column sums of S

where x is what went *into* that layer. To get S of the layer before, go back through W and then through tanh, whose
derivative is 1 − tanh²:

    S_before = (S Wᵀ) ⊙ (1 − x²)            ⊙ means entry by entry

This is **backpropagation**: the chain rule, done once from the end to the start. The test compares every number
of it with a difference quotient.

**5. Adam.** Going a fixed distance down the gradient works badly if some gradients are a thousand times larger than others.
Adam (Diederik Kingma and Jimmy Ba, 2014) keeps two running means for every number and divides:

    m ← 0.9 m + 0.1 g                 v ← 0.999 v + 0.001 g²
    value ← value − rate · m̂ / (√v̂ + 10⁻⁸)         m̂ = m / (1 − 0.9ᵏ),   v̂ = v / (1 − 0.999ᵏ)

The two hats repair the start, because m and v begin at 0. The first step then has the size `rate`.

**6. Train.** 2000 steps, each on 64 random examples. Let the rate fall along half a cosine from 0.003 to 0,

    rate_k = rate · ½ (1 + cos(π k / steps))

so that it takes big steps first and settles at the end. The finished **policy** scales what it sees, runs the net,
and turns the result back into metres per second.

**7. Drive.** The policy only knows (vx, vy). The other four numbers of the hand's velocity keep the height and the
orientation where they were at the start:

    [vx, vy, 5 (z₀ − z), 5 · log(R₀ Rᵀ)]

and lab 11's damped inverse turns the six numbers into joint speeds.

## What we measured

50 recordings, 40 to learn from and 10 for the test. Training took about 0.3 s. The error is the length of the
velocity error, root mean square:

| | on new recordings |
|---|---|
| always the mean velocity | 123 mm/s |
| the best straight line | 67 mm/s |
| your network | 14 mm/s (10 on its own examples) |

It drove the arm in MuJoCo past the post and to within 1 cm of the box in 10 of 10 new jobs.

**Why whole recordings?** Here the teacher's hand trembles, 20 mm/s in x and in y, so no copy can do better than
about 28 mm/s:

| recordings | test on moments put aside | the truth, on new recordings |
|---|---|---|
| 3 | 29 mm/s | 60 mm/s |
| 5 | 29 mm/s | 49 mm/s |
| 10 | 32 mm/s | 35 mm/s |
| 40 | 31 mm/s | 31 mm/s |

With three recordings the wrong test says "perfect", and the copy is twice as bad as it claims.

**Good to know.**

- 14 mm/s sounds small. Whether the arm arrives is another question, and lab 36 asks it.
- The net answers everywhere, also where it has never seen an example. Look at the right half of the picture that
  `visual` makes. Nothing warns you.
- Real systems see camera pictures, and their networks have millions of numbers. For those people use PyTorch or JAX, which
  do step 4 by themselves.

## Task

Implement `stack`, `split_recordings`, `scaler`, `forward`, `loss_and_gradient`, `adam_step`, `train`, `drive_arm`.
`new_net` is given. The job and the teacher are in `toolbox/teach.py`.

    python -m labs.manipulators check lab35
    python -m labs.manipulators visual lab35   # teacher and copy past the post, and what the net does everywhere
