# Lab 39 · A Kalman filter for a nervous sensor

Module 14 (next to people) · 220 XP · browser twin: Module 14 of the web track (`s56-manipulators-m14`) ·
the last test drives the MuJoCo arm if `mujoco` is installed

## Intuition

Computed torque (lab 23) needs the speed of every joint. Most arms measure only the angle. So take the difference of two readings and divide by
the time between them. At 500 readings per second, a tiny error of 0.0005 rad in the angle becomes 0.35 rad/s in the speed, and
the motors rattle.

Smoothing helps, but it makes the speed late. The **Kalman filter** (Rudolf Kálmán, 1960) does better because it knows something: a joint has inertia, so in
the next moment it moves almost as it moved just now. The filter predicts, looks, and blends the two. It also keeps an account of
its own doubt, and that decides how much a reading counts.

In the web track you did this with one number and one spread. Here the state has two numbers, angle **and** speed, and the doubt is a matrix.

## Key maths, step by step

**1. The simple ways.** Difference: (z_k − z_{k−1}) / dt. Low-pass: value += dt / (τ + dt) · (new − value). You will need both to compare.

**2. The model.** The state is x = (angle, speed). Say that in each step the acceleration is some random number a with
standard deviation σ_a, and that it stays the same during the step:

    angle' = angle + dt · speed + ½ dt² a
    speed' = speed + dt · a

In matrices, x' = F x + g a with F = [[1, dt], [0, 1]] and g = (½ dt², dt). The random part has the covariance Q = σ_a² g gᵀ.

**3. Predict.** One step ahead without looking. P is the covariance of the error, so it is turned by F from both sides, and doubt is added:

    x ← F x            P ← F P Fᵀ + Q

**4. Correct.** A reading is z = H x + noise with covariance R. For an angle sensor H = [1 0]. Then

    y = z − H x                     what the reading says beyond the prediction
    S = H P Hᵀ + R                  how large y should be
    K = P Hᵀ S⁻¹                    the gain: how much of y to believe
    x ← x + K y                     P ← (I − K H) P

K has two rows. So the **speed** is corrected although nobody measured it. The filter knows through P that a joint which is further
than expected was probably faster as well.

**The surprise** is yᵀ S⁻¹ y: how large y is, compared with how large the filter expected it to be.

**5. Track.** Start at the first reading with speed 0, and with P = diag(σ_z², 1²) because you know the angle well and the speed badly. Then predict and correct
for each reading. A **gate** throws out wild readings: if the surprise is above 16 (four standard deviations), keep the prediction and don't correct.

**6. Is it honest?** σ_z is in the data sheet, or you measure it while the arm rests. σ_a you must choose. If the filter's idea of its own error is right, the surprise is **1 on average**
(for m sensors, m). Far above 1 means that it is too sure of itself. Below 1 means that it doubts too much. So try some σ_a and take the one whose
mean surprise is nearest to 1. You don't need the truth for this, so it also works on a real arm.

**7. In the loop.** All joints have the same dt and noise, so they share P and K. Only x differs: make it a 2 × n matrix, and every formula above still holds. The controller
gets the filter's angle and speed instead of the true ones.

## What we measured

One joint turns 1.7 rad in 2 s and rests. 500 readings per second, noise 0.0005 rad:

| speed from | error (rms) |
|---|---|
| differences | 0.35 rad/s |
| low-pass, τ = 5 ms | 0.077 |
| low-pass, τ = 20 ms (the best one) | 0.038 |
| low-pass, τ = 100 ms | 0.143, far too late |
| your filter, σ_a = 10 | 0.025 |

**The choice of σ_a:**

| σ_a [rad/s²] | speed error | mean surprise | truth within its own 2 sd |
|---|---|---|---|
| 0.1 | 0.146 | 221 | 26 % of the time |
| 1 | 0.044 | 3.0 | 43 % |
| 3 | 0.026 | 1.16 | 77 % |
| 10 | 0.025 | 0.91 | 100 % |
| 100 | 0.121 | 0.69 | 100 % |

The first row is the dangerous one. That filter is wrong, and its own account says that all is well. Only the surprise gives it away.

**Wild readings.** 15 readings that were off by 0.05 rad made the speed wrong by up to 1.9 rad/s. With the gate it was 0.09 rad/s.

**The UR5e with computed torque** (1.5 s move, the same noise on all joints). How much the shoulder torque jumps from one step to the next:

| speed from | jump (rms) | largest shoulder torque |
|---|---|---|
| the true state | 0.02 Nm | 43 Nm |
| differences | 72 Nm | 176 Nm, above the real arm's 150 Nm |
| low-pass, 20 ms | 4.6 Nm | 52 Nm |
| your filter, σ_a = 10 | 2.5 Nm | 53 Nm |

All of them reached the goal. The arm's inertia hides the rattling from the hand. A real gearbox would not forgive it.

**Good to know.**

- The acceleration of a planned move isn't random. We only pretend so. That is why the mean surprise doesn't reach exactly 1 for the best σ_a.
- A Kalman filter is the best possible one if the model is linear and the noise is as described. Neither is ever quite true.
- After a hard bump the gate can lock the filter out: every reading is surprising, so none is used. Real filters start again after several
  rejected readings in a row.

## Task

Implement `difference_speed`, `low_pass`, `motion_model`, `predict`, `correct`, `track`, `choose_sigma_a`, `calm_controller`.

    python -m labs.manipulators check lab39
    python -m labs.manipulators visual lab39   # the speed three ways, and a filter that is too sure
