# Lab 32 · Hand-eye calibration and visual servoing

Module 10 (cameras) · 250 XP · browser twin: Module 10 of the web track (`s52-manipulators-m10`) ·
the last test drives the MuJoCo arm if `mujoco` is installed

## Intuition

The camera sits on the hand, and it sees a box "45 cm ahead, 3 cm to the left". Left of *what*? To use that,
the arm must know where the camera sits on the hand. This transform is called X. You can't measure it with a
ruler, because the camera's centre is inside the lens. But you can move the arm, look at a board that stands
still, and work X out.

There is a second way to use a camera. Don't compute where the box is. Look at the picture, move so that the
picture gets a little closer to the one you want, and look again. That is **visual servoing**. In this lab you
do both, and you see what each does when X is wrong.

## Key maths, step by step

**1. A X = X B.** At stop i the arm knows its hand pose H_i (base to hand), and the camera knows the board pose C_i
(camera to board). The board doesn't move, so H_i X C_i is the same for every i. Take two stops:

    H_i X C_i = H_j X C_j    →    (H_i⁻¹ H_j) X = X (C_i C_j⁻¹)    →    A X = X B

A is how the hand moved, and B is how the camera moved. Use all pairs i < j.

**2. The rotation.** The rotation part is R_A R_X = R_X R_B, so R_A = R_X R_B R_Xᵀ. Turning a rotation like this
turns its axis and keeps its angle: with rotation vectors α = log R_A and β = log R_B (lab 03),

    α = R_X β            for every pair

Find the rotation that fits best: M = Σ α βᵀ, projected onto SO(3) (lab 01). It works if the axes point in at
least two different directions. If every move turns about the same axis, X can't be found.

**3. The translation.** The other part of A X = X B is R_A t + t_A = R_X t_B + t, so

    (R_A − I) t = R_X t_B − t_A

Three equations per pair. Stack them all and use least squares.

**4. Is it any good?** You don't know the true X, but you know that the board stood still. Compute H_i X C_i for every
stop and see how far the board's origin wanders from its mean. That distance is in millimetres, and you can
judge it.

**5. How the picture moves.** With image points x = X/Z, y = Y/Z (focal length 1), a camera that moves with
[v; ω] in its own axes sees every fixed point move. A fixed point has velocity −v − ω × P in the camera frame,
and with the quotient rule this gives

    ẋ = −v_x/Z + x v_z/Z + x y ω_x − (1 + x²) ω_y + y ω_z
    ẏ = −v_y/Z + y v_z/Z + (1 + y²) ω_x − x y ω_y − x ω_z

Two rows per point. The stacked matrix L is called the **interaction matrix**. Note the order [v; ω], as in the
geometric Jacobian and not as in our twists.

**6. The control law.** The error is e = (x, y) − (wanted x, y). We want ė = −gain · e, and ė = L [v; ω], so

    [v; ω] = −gain · L⁺ e

Four points give 8 rows for 6 unknowns, which avoids some poses where three points are not enough.

**7. From the camera to the hand.** Both are on one rigid body. With R = R_base_cam and
r = p_cam − p_hand, in base axes:

    ω_hand = R ω            v_hand = R v − ω_hand × r

**8. The loop.** Every dt: hand pose, look, error, camera velocity, hand velocity, joint speeds from the Jacobian (lab 11).
Here the code uses X, the X that we *believe*.

## What we measured

**Hand-eye.** With exact data X comes out exact. With noise of 0.002 rad and 0.5 mm in the camera's board poses:

| stops | X is off by | board wanders |
|---|---|---|
| 3 | 3.4 mm, 0.38° | 1.6 mm |
| 10 | 0.8 mm, 0.21° | 4.1 mm |
| 20 | 0.6 mm, 0.10° | 3.4 mm |

The first row has the smallest spread and the worst X. With three stops there is little left to disagree. So
trust the spread only with many stops, or check it at stops you didn't use.

**X wrong by 10° and 17 mm.** Two ways to bring the hand back to where a picture was taken:

| | the hand ends off by |
|---|---|
| look once, compute where to go, move | 10.2 mm |
| visual servoing for 4 s | 0.03 mm |

Servoing looks again after every step, so it corrects its own mistakes. A wrong X only makes the way there a
bit crooked. The limit is set by the picture. In these runs the marks were exact, and in a real picture they move by
some tenths of a pixel.

## Task

Implement `relative_motions`, `hand_eye_rotation`, `hand_eye`, `board_spread`, `image_points`,
`interaction_matrix`, `servo_velocity`, `hand_velocity`, `servo`.

    python -m labs.manipulators check lab32
    python -m labs.manipulators visual lab32   # the marks move to their places, with a right and a wrong X
